import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import OrderItem from "@/models/OrderItem";
import Transaction from "@/models/Transaction";
import Inventory from "@/models/Inventory";
import Notification from "@/models/Notification";
import mongoose from "mongoose";

export async function POST(req) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { customerName, customerPhone, customerAddress, specialInstructions, items, totalAmount } = body;

    if (!items || items.length === 0) {
      return NextResponse.json({ message: "Cart is empty" }, { status: 400 });
    }
    if (!customerName || !customerPhone || !customerAddress) {
      return NextResponse.json({ message: "Delivery details are required" }, { status: 400 });
    }

    await connectDB();

    const Pharmacy = (await import("@/models/Pharmacy")).default;
    const pharmacy = await Pharmacy.findOne().lean();

    // Create the Order
    const order = await Order.create({
      userId: new mongoose.Types.ObjectId(session.user.id),
      pharmacyId: pharmacy ? pharmacy._id : null,
      customerName,
      customerPhone,
      customerAddress,
      specialInstructions: specialInstructions || "",
      totalAmount,
      status: "Pending",
    });

    // Create OrderItems
    await OrderItem.insertMany(
      items.map((item) => ({
        orderId: order._id,
        medicineId: new mongoose.Types.ObjectId(item.medicineId),
        quantity: item.quantity,
        price: item.price,
        subtotal: item.price * item.quantity,
      }))
    );

    // FIFO Inventory Deduction — sorted by expiryDate ascending (nearest expiry first)
    for (const item of items) {
      let remaining = item.quantity;
      const medicineId = new mongoose.Types.ObjectId(item.medicineId);

      // Get all batches for this medicine with stock, sorted by soonest expiry
      const batches = await Inventory.find({
        medicineId,
        quantity: { $gt: 0 },
      }).sort({ expiryDate: 1 }); // FIFO: soonest expiry deducted first

      for (const batch of batches) {
        if (remaining <= 0) break;

        const deduct = Math.min(batch.quantity, remaining);
        batch.quantity -= deduct;
        remaining -= deduct;
        await batch.save();
      }

      if (remaining > 0) {
        // Stock ran out mid-order — log but don't fail (order still created)
        console.warn(`Insufficient stock for medicineId ${item.medicineId} — short by ${remaining}`);
      }
    }

    // Create Transaction
    await Transaction.create({
      orderId: order._id,
      paymentMethod: "Cash on Delivery",
      paymentStatus: "Pending",
      amount: totalAmount,
    });

    // Create Notification
    await Notification.create({
      userId: new mongoose.Types.ObjectId(session.user.id),
      message: `Your order #${order._id.toString().slice(-8).toUpperCase()} has been confirmed. Expected delivery: Cash on Delivery.`,
      type: "order_confirmed",
    });

    return NextResponse.json({ orderId: order._id }, { status: 201 });
  } catch (error) {
    console.error("Order Creation Error:", error);
    return NextResponse.json({ message: "Order creation failed" }, { status: 500 });
  }
}

export async function GET(req) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    await connectDB();
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    const filterUserId =
      session.user.role === "Admin" && userId ? userId : session.user.id;

    const orders = await Order.find({ userId: filterUserId })
      .sort({ orderDate: -1 })
      .lean();

    return NextResponse.json(orders, { status: 200 });
  } catch (error) {
    console.error("Fetch Orders Error:", error);
    return NextResponse.json({ message: "Fetch failed" }, { status: 500 });
  }
}
