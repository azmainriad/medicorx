import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import Transaction from "@/models/Transaction";
import Notification from "@/models/Notification";
import mongoose from "mongoose";

export async function GET(req, { params }) {
  try {
    const session = await getSession();
    if (!session || session.user.role !== "Admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    const { id } = params;
    await connectDB();

    const OrderItem = (await import("@/models/OrderItem")).default;
    const User = (await import("@/models/User")).default;

    const order = await Order.findById(id).lean();
    if (!order) return NextResponse.json({ message: "Not found" }, { status: 404 });

    const [items, transaction, user] = await Promise.all([
      OrderItem.find({ orderId: id }).populate("medicineId").lean(),
      Transaction.findOne({ orderId: id }).lean(),
      User.findById(order.userId).lean(),
    ]);

    return NextResponse.json({ order, items, transaction, user }, { status: 200 });
  } catch (err) {
    console.error("Admin Order Detail Error:", err);
    return NextResponse.json({ message: "Error" }, { status: 500 });
  }
}

export async function PATCH(req, { params }) {
  try {
    const session = await getSession();
    if (!session || session.user.role !== "Admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    const { id } = params;
    await connectDB();

    const body = await req.json();
    const order = await Order.findById(id);
    if (!order) return NextResponse.json({ message: "Not found" }, { status: 404 });

    if (body.status) {
      const ALLOWED = ["Accepted", "Packed", "Delivered", "Cancelled", "Returned"];
      if (!ALLOWED.includes(body.status)) {
        return NextResponse.json({ message: "Invalid status" }, { status: 400 });
      }
      order.status = body.status;
      await order.save();

      // Notify customer
      const msgs = {
        Accepted: "Your order has been accepted and is being prepared.",
        Packed: "Your order has been packed and is ready for dispatch.",
        Delivered: "Your order has been delivered. Thank you!",
        Cancelled: "Your order has been cancelled.",
      };
      if (msgs[body.status] && order.userId) {
        await Notification.create({
          userId: order.userId,
          message: `Order #${id.toString().slice(-8).toUpperCase()}: ${msgs[body.status]}`,
          type: "status_update",
        });
      }
    }

    if (body.paymentStatus) {
      await Transaction.findOneAndUpdate(
        { orderId: new mongoose.Types.ObjectId(id) },
        { paymentStatus: body.paymentStatus },
        { upsert: true }
      );
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err) {
    console.error("Admin PATCH Order Error:", err);
    return NextResponse.json({ message: "Error" }, { status: 500 });
  }
}
