import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { User } from "@/lib/models";
import { setSession } from "@/lib/session";

export async function POST(req) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ message: "Email and password are required" }, { status: 400 });
    }

    // Special hardcoded admin case
    if (email === "admin" && password === "admin123") {
      const adminData = {
        id: "admin-system",
        name: "Super Admin",
        email: "admin@medicorx.com",
        role: "Admin"
      };
      setSession(adminData);
      return NextResponse.json({ success: true, user: adminData }, { status: 200 });
    }

    await connectDB();

    // Standard user flow (plain text password per rules)
    const user = await User.findOne({ 
      $or: [{ email }, { name: email }] 
    });

    if (!user || user.password !== password) {
      return NextResponse.json({ message: "Invalid credentials" }, { status: 401 });
    }

    const userData = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role
    };

    setSession(userData);
    return NextResponse.json({ success: true, user: userData }, { status: 200 });
  } catch (error) {
    console.error("Login Error:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
