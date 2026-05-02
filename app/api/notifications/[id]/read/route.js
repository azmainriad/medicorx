import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import connectDB from "@/lib/db";
import Notification from "@/models/Notification";

export async function PATCH(req, { params }) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    await connectDB();
    await Notification.findOneAndUpdate(
      { _id: params.id, userId: session.user.id },
      { isRead: true }
    );

    return NextResponse.json({ message: "Marked as read" }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ message: "Error" }, { status: 500 });
  }
}
