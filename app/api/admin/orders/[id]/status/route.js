import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import OrderItem from "@/models/OrderItem";
import Inventory from "@/models/Inventory";
import Notification from "@/models/Notification";

const statusOrder = {
  "Pending": 0,
  "Accepted": 1,
  "Packed": 2,
  "Delivered": 3,
  "Cancelled": -1,
  "Returned": -2
};

export async function PATCH(req, { params }) {
  try {
    const { id } = params;
    const session = await getSession();
    if (!session || session.user.role !== "Admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { status } = await req.json();
    if (statusOrder[status] === undefined) {
      return NextResponse.json({ message: "Invalid status" }, { status: 400 });
    }

    await connectDB();
    const order = await Order.findById(id);
    if (!order) return NextResponse.json({ message: "Not found" }, { status: 404 });

    const currentIdx = statusOrder[order.status];
    const newIdx = statusOrder[status];

    // Forward transition rule
    if (newIdx >= 0 && newIdx <= currentIdx) {
      return NextResponse.json({ message: "Cannot move status backward" }, { status: 400 });
    }
    
    // Cannot alter terminal status
    if (currentIdx < 0) {
      return NextResponse.json({ message: "Cannot change terminal status" }, { status: 400 });
    }

    // Deduct inventory when order is Accepted
    if (status === "Accepted" && order.status === "Pending") {
      const items = await OrderItem.find({ orderId: id });
      for (const item of items) {
        await Inventory.findOneAndUpdate(
          { medicineId: item.medicineId },
          { $inc: { quantity: -item.quantity } }
        );
      }
    }

    // Restore inventory if marked Returned
    if (status === "Returned") {
      const items = await OrderItem.find({ orderId: id });
      for (const item of items) {
        await Inventory.findOneAndUpdate(
          { medicineId: item.medicineId },
          { $inc: { quantity: item.quantity } }
        );
      }
    }

    order.status = status;
    await order.save();

    let notifType = "status_update";
    let notifMsg = `Your order #${order._id.toString().slice(-8).toUpperCase()} is now ${status}.`;
    if (status === "Delivered") {
      notifType = "delivered";
      notifMsg = `Your order #${order._id.toString().slice(-8).toUpperCase()} has been delivered. Thank you!`;
    }

    await Notification.create({
      userId: order.userId,
      message: notifMsg,
      type: notifType
    });

    return NextResponse.json({ message: "Status updated", status: order.status }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ message: "Server Error" }, { status: 500 });
  }
}
