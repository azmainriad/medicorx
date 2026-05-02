import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import Medicine from "@/models/Medicine";
import Inventory from "@/models/Inventory";

export async function GET(req) {
  try {
    const session = await getSession();
    if (!session || session.user.role !== "Admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    await connectDB();

    const now = new Date();
    // Bangladesh Standard Time = UTC+6. Compute local midnight in UTC.
    const BST_OFFSET_MS = 6 * 60 * 60 * 1000;
    const localNow = new Date(now.getTime() + BST_OFFSET_MS);
    const todayStart = new Date(Date.UTC(localNow.getUTCFullYear(), localNow.getUTCMonth(), localNow.getUTCDate()) - BST_OFFSET_MS);
    const monthStart = new Date(Date.UTC(localNow.getUTCFullYear(), localNow.getUTCMonth(), 1) - BST_OFFSET_MS);
    const days60 = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000);

    const [
      todayOrders,
      todayRevenue,
      monthRevenue,
      pendingCount,
      recentOrders,
      lowStockItems,
      nearExpiryItems,
    ] = await Promise.all([
      // Today's order count
      Order.countDocuments({ orderDate: { $gte: todayStart } }),

      // Today's revenue
      Order.aggregate([
        { $match: { orderDate: { $gte: todayStart }, status: { $ne: "Cancelled" } } },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } },
      ]),

      // This month's revenue
      Order.aggregate([
        { $match: { orderDate: { $gte: monthStart }, status: { $ne: "Cancelled" } } },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } },
      ]),

      // Pending orders
      Order.countDocuments({ status: "Pending" }),

      // Recent 10 orders
      Order.find().sort({ orderDate: -1 }).limit(10).lean(),

      // Low stock — inventory qty < 20 and > 0
      Inventory.find({ quantity: { $gt: 0, $lt: 20 } })
        .populate("medicineId")
        .lean(),

      // Near expiry — within 60 days, not yet expired
      Inventory.find({
        expiryDate: { $gte: now, $lte: days60 },
        quantity: { $gt: 0 },
      })
        .populate("medicineId")
        .lean(),
    ]);

    return NextResponse.json({
      stats: {
        todayOrders,
        todayRevenue: todayRevenue[0]?.total || 0,
        monthRevenue: monthRevenue[0]?.total || 0,
        pendingCount,
      },
      recentOrders,
      alerts: {
        lowStock: lowStockItems.map(i => ({
          inventoryId: i._id,
          medicineId: i.medicineId?._id,
          medicineName: i.medicineId?.name || "Unknown",
          quantity: i.quantity,
        })),
        nearExpiry: nearExpiryItems.map(i => ({
          inventoryId: i._id,
          medicineId: i.medicineId?._id,
          medicineName: i.medicineId?.name || "Unknown",
          expiryDate: i.expiryDate,
          quantity: i.quantity,
        })),
      },
    }, { status: 200 });
  } catch (err) {
    console.error("Dashboard Error:", err);
    return NextResponse.json({ message: "Failed" }, { status: 500 });
  }
}
