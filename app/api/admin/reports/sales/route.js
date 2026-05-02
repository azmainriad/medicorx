import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import OrderItem from "@/models/OrderItem";

export async function GET(req) {
  try {
    const session = await getSession();
    if (!session || session.user.role !== "Admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    await connectDB();

    const { searchParams } = new URL(req.url);
    const TZ = "Asia/Dhaka"; // BST = UTC+6

    // Parse from/to as local Bangladesh dates
    const now = new Date();
    const fromStr = searchParams.get("from");
    const toStr   = searchParams.get("to");

    // Build UTC boundaries that correspond to midnight–23:59 in Bangladesh
    // "from" param is YYYY-MM-DD local — treat as midnight BST = UTC-6h
    const fromLocal = fromStr ? new Date(fromStr) : new Date(now.getFullYear(), now.getMonth(), 1);
    const toLocal   = toStr   ? new Date(toStr)   : now;

    // Shift: BST midnight = UTC 18:00 previous day. So subtract 6 hours for 'from', add 18h for 'to'
    const from = new Date(fromLocal.getTime() - 6 * 60 * 60 * 1000);
    const to   = new Date(toLocal.getTime()   + 18 * 60 * 60 * 1000 - 1);

    const match = { orderDate: { $gte: from, $lte: to }, status: { $ne: "Cancelled" } };

    const [summary, dailySales, topMedicines] = await Promise.all([
      // Summary
      Order.aggregate([
        { $match: match },
        {
          $group: {
            _id: null,
            totalOrders: { $sum: 1 },
            totalRevenue: { $sum: "$totalAmount" },
            avgOrder: { $avg: "$totalAmount" },
          },
        },
      ]),

      // Daily sales — group by Bangladesh local date
      Order.aggregate([
        { $match: match },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$orderDate", timezone: TZ } },
            orders: { $sum: 1 },
            revenue: { $sum: "$totalAmount" },
          },
        },
        { $sort: { _id: 1 } },
      ]),

      // Top 10 medicines by units sold
      OrderItem.aggregate([
        {
          $lookup: {
            from: "orders",
            localField: "orderId",
            foreignField: "_id",
            as: "orderDoc",
          },
        },
        { $unwind: "$orderDoc" },
        {
          $match: {
            "orderDoc.orderDate": { $gte: from, $lte: to },
            "orderDoc.status": { $ne: "Cancelled" },
          },
        },
        {
          $group: {
            _id: "$medicineId",
            unitsSold: { $sum: "$quantity" },
            revenue: { $sum: "$subtotal" },
          },
        },
        { $sort: { unitsSold: -1 } },
        { $limit: 10 },
        {
          $lookup: {
            from: "medicines",
            localField: "_id",
            foreignField: "_id",
            as: "medicine",
          },
        },
        { $unwind: { path: "$medicine", preserveNullAndEmptyArrays: true } },
        {
          $project: {
            name: "$medicine.name",
            genericName: "$medicine.genericName",
            unitsSold: 1,
            revenue: 1,
          },
        },
      ]),
    ]);

    return NextResponse.json({
      summary: summary[0] || { totalOrders: 0, totalRevenue: 0, avgOrder: 0 },
      dailySales,
      topMedicines,
      from: from.toISOString(),
      to: to.toISOString(),
    }, { status: 200 });
  } catch (err) {
    console.error("Sales Report Error:", err);
    return NextResponse.json({ message: "Failed" }, { status: 500 });
  }
}
