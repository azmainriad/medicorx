import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import connectDB from "@/lib/db";
import Notification from "@/models/Notification";

export async function PATCH(req) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    await connectDB();
    await Notification.updateMany(
      { userId: session.user.id, isRead: false },
      { isRead: true }
    );

    return NextResponse.json({ message: "All marked as read" }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ message: "Error" }, { status: 500 });
  }
}

