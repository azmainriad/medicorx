import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import OrderItem from "@/models/OrderItem";
import Inventory from "@/models/Inventory";

export async function PATCH(req, { params }) {
  try {
    const { id } = params;
    const session = await getSession();
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    await connectDB();
    const order = await Order.findById(id);
    if (!order) return NextResponse.json({ message: "Not found" }, { status: 404 });

    if (session.user.role !== "Admin" && order.userId.toString() !== session.user.id) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    if (order.status !== "Pending") {
      return NextResponse.json({ message: "Only Pending orders can be cancelled" }, { status: 400 });
    }

    order.status = "Cancelled";
    await order.save();

    const items = await OrderItem.find({ orderId: id });
    for (const item of items) {
      await Inventory.findOneAndUpdate(
        { medicineId: item.medicineId },
        { $inc: { quantity: item.quantity } }
      );
    }

    return NextResponse.json({ message: "Order cancelled successfully" }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ message: "Error cancelling order" }, { status: 500 });
  }
}
