import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import connectDB from "@/lib/db";
import OrderItem from "@/models/OrderItem";
import Order from "@/models/Order";
import Medicine from "@/models/Medicine"; // Ensure Schema is registered

export async function GET(req) {
  try {
    const session = await getSession();
    if (!session || session.user.role !== "Admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    
    const { searchParams } = new URL(req.url);
    const fromStr = searchParams.get('from');
    const toStr = searchParams.get('to');

    await connectDB();

    let orderFilter = {};
    if (fromStr && toStr) {
      const fromD = new Date(fromStr);
      fromD.setHours(0,0,0,0);
      const toD = new Date(toStr);
      toD.setHours(23,59,59,999);
      orderFilter.orderDate = { $gte: fromD, $lte: toD };
    }

    const orders = await Order.find(orderFilter).select('_id').lean();
    const orderIds = orders.map(o => o._id);

    const topMedicines = await OrderItem.aggregate([
      { $match: { orderId: { $in: orderIds } } },
      { $group: {
          _id: "$medicineId",
          unitsSold: { $sum: "$quantity" },
          revenue: { $sum: "$subtotal" }
      }},
      { $sort: { unitsSold: -1 } },
      { $limit: 10 },
      { $lookup: {
          from: "medicines",
          localField: "_id",
          foreignField: "_id",
          as: "medicine"
      }},
      { $unwind: { path: "$medicine", preserveNullAndEmptyArrays: true } },
      { $project: {
          name: { $ifNull: ["$medicine.name", "Unknown Medicine"] },
          unitsSold: 1,
          revenue: 1
      }}
    ]);

    return NextResponse.json(topMedicines, { status: 200 });

  } catch (error) {
    return NextResponse.json({ message: "Error" }, { status: 500 });
  }
}

