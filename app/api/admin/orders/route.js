import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import User from "@/models/User";

export async function GET(req) {
  try {
    const session = await getSession();
    if (!session || session.user.role !== "Admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    await connectDB();

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") || "";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = 25;

    const filter = {};
    if (status && status !== "All") filter.status = status;

    const [orders, total] = await Promise.all([
      Order.find(filter).sort({ orderDate: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Order.countDocuments(filter),
    ]);

    // Attach user info
    const userIds = [...new Set(orders.map(o => o.userId?.toString()).filter(Boolean))];
    const users = await User.find({ _id: { $in: userIds } }).lean();
    const userMap = Object.fromEntries(users.map(u => [u._id.toString(), u]));

    const enriched = orders.map(o => ({
      ...o,
      user: userMap[o.userId?.toString()] || null,
    }));

    return NextResponse.json({ orders: enriched, total, pages: Math.ceil(total / limit), page }, { status: 200 });
  } catch (err) {
    console.error("Admin GET Orders Error:", err);
    return NextResponse.json({ message: "Failed" }, { status: 500 });
  }
}
