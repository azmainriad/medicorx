import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import connectDB from "@/lib/db";
import Transaction from "@/models/Transaction";

export async function PATCH(req, { params }) {
  try {
    const { id } = params;
    const session = await getSession();
    if (!session || session.user.role !== "Admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const tx = await Transaction.findOne({ orderId: id });
    if (!tx) return NextResponse.json({ message: "Transaction not found" }, { status: 404 });

    tx.paymentStatus = "Paid";
    await tx.save();

    return NextResponse.json({ message: "Payment marked as Paid", paymentStatus: tx.paymentStatus }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ message: "Server Error" }, { status: 500 });
  }
}
