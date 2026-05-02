import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import OrderItem from "@/models/OrderItem";
import Transaction from "@/models/Transaction";
import User from "@/models/User";
import Medicine from "@/models/Medicine";

export async function GET(req, { params }) {
  try {
    const { id } = params;
    const session = await getSession();
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    await connectDB();
    const order = await Order.findById(id).lean();
    if (!order) return NextResponse.json({ message: "Not found" }, { status: 404 });

    if (session.user.role !== "Admin" && order.userId.toString() !== session.user.id) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const items = await OrderItem.find({ orderId: id }).populate("medicineId").lean();
    const transaction = await Transaction.findOne({ orderId: id }).lean();

    return NextResponse.json({ order, items, transaction }, { status: 200 });
  } catch (error) {
    console.error("Get Order Error:", error);
    return NextResponse.json({ message: "Error fetching order" }, { status: 500 });
  }
}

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

    const { status } = await req.json();
    const allowedTransitions = {
      Customer: ["Cancelled"],
      Admin: ["Accepted", "Packed", "Delivered", "Cancelled", "Returned"],
    };

    const role = session.user.role === "Admin" ? "Admin" : "Customer";
    if (!allowedTransitions[role].includes(status)) {
      return NextResponse.json({ message: "Invalid status transition" }, { status: 400 });
    }

    order.status = status;
    await order.save();

    return NextResponse.json({ success: true, status: order.status });
  } catch (error) {
    console.error("PATCH Order Error:", error);
    return NextResponse.json({ message: "Error updating order" }, { status: 500 });
  }
}
