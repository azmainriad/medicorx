import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import connectDB from "@/lib/db";
import Medicine from "@/models/Medicine";
import Inventory from "@/models/Inventory";
import mongoose from "mongoose";

// PUT /api/admin/medicines/[id] — update medicine + inventory
export async function PUT(req, { params }) {
  try {
    const session = await getSession();
    if (!session || session.user.role !== "Admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    const { id } = params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ message: "Invalid ID" }, { status: 400 });
    }
    await connectDB();

    const {
      name, genericName, categoryId, description,
      batchNo, expiryDate, sellingPrice, purchasePrice, quantity,
    } = await req.json();

    const medicine = await Medicine.findByIdAndUpdate(
      id,
      {
        name,
        genericName: genericName || "",
        categoryId: categoryId && mongoose.Types.ObjectId.isValid(categoryId)
          ? new mongoose.Types.ObjectId(categoryId)
          : undefined,
        description: description || "",
      },
      { new: true }
    );

    if (!medicine) {
      return NextResponse.json({ message: "Medicine not found" }, { status: 404 });
    }

    // Upsert inventory — find by medicineId, update or create
    await Inventory.findOneAndUpdate(
      { medicineId: new mongoose.Types.ObjectId(id) },
      {
        batchNo: batchNo || "",
        expiryDate: expiryDate ? new Date(expiryDate) : undefined,
        sellingPrice: parseFloat(sellingPrice) || 0,
        purchasePrice: parseFloat(purchasePrice) || 0,
        quantity: parseInt(quantity) || 0,
      },
      { upsert: true, new: true }
    );

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err) {
    console.error("Admin PUT Medicine Error:", err);
    return NextResponse.json({ message: "Failed to update medicine" }, { status: 500 });
  }
}

// DELETE /api/admin/medicines/[id] — soft delete
export async function DELETE(req, { params }) {
  try {
    const session = await getSession();
    if (!session || session.user.role !== "Admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    const { id } = params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ message: "Invalid ID" }, { status: 400 });
    }
    await connectDB();

    await Medicine.findByIdAndUpdate(id, { active: false });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err) {
    console.error("Admin DELETE Medicine Error:", err);
    return NextResponse.json({ message: "Failed to delete medicine" }, { status: 500 });
  }
}

// GET /api/admin/medicines/[id] — single medicine for edit form
export async function GET(req, { params }) {
  try {
    const session = await getSession();
    if (!session || session.user.role !== "Admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    const { id } = params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ message: "Invalid ID" }, { status: 400 });
    }
    await connectDB();

    const pipeline = [
      { $match: { _id: new mongoose.Types.ObjectId(id) } },
      { $lookup: { from: "inventories", localField: "_id", foreignField: "medicineId", as: "inv" } },
      { $unwind: { path: "$inv", preserveNullAndEmptyArrays: true } },
      {
        $addFields: {
          batchNo: "$inv.batchNo",
          expiryDate: "$inv.expiryDate",
          sellingPrice: "$inv.sellingPrice",
          purchasePrice: "$inv.purchasePrice",
          quantity: "$inv.quantity",
          inventoryId: "$inv._id",
        },
      },
    ];

    const result = await Medicine.aggregate(pipeline);
    if (!result.length) return NextResponse.json({ message: "Not found" }, { status: 404 });

    return NextResponse.json(result[0], { status: 200 });
  } catch (err) {
    return NextResponse.json({ message: "Error" }, { status: 500 });
  }
}
