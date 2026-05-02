import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { setSession } from "@/lib/session";

export async function POST(req) {
  try {
    const { name, email, phone, address, password } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ message: "Name, email, and password are required" }, { status: 400 });
    }

    await connectDB();

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json({ message: "User already exists" }, { status: 400 });
    }

    const newUser = await User.create({
      name,
      email,
      phone,
      address,
      password, // Plain text per requirements
      role: "Customer"
    });

    const userData = {
      id: newUser._id.toString(),
      name: newUser.name,
      email: newUser.email,
      role: newUser.role
    };

    setSession(userData);

    return NextResponse.json({ success: true, user: userData }, { status: 201 });
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
