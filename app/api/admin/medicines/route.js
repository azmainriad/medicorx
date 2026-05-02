import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import connectDB from "@/lib/db";
import Medicine from "@/models/Medicine";
import Inventory from "@/models/Inventory";
import mongoose from "mongoose";

// GET /api/admin/medicines — aggregated list with inventory + category
export async function GET(req) {
  try {
    const session = await getSession();
    if (!session || session.user.role !== "Admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    await connectDB();

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || "";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = 20;
    const skip = (page - 1) * limit;

    const matchStage = { active: { $ne: false } };
    if (search) {
      matchStage.$or = [
        { name: { $regex: search, $options: "i" } },
        { genericName: { $regex: search, $options: "i" } },
      ];
    }
    if (category && mongoose.Types.ObjectId.isValid(category)) {
      matchStage.categoryId = new mongoose.Types.ObjectId(category);
    }

    const pipeline = [
      { $match: matchStage },
      {
        $lookup: {
          from: "categories",
          localField: "categoryId",
          foreignField: "_id",
          as: "categoryDoc",
        },
      },
      { $unwind: { path: "$categoryDoc", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "inventories",
          localField: "_id",
          foreignField: "medicineId",
          as: "inventoryDoc",
        },
      },
      { $unwind: { path: "$inventoryDoc", preserveNullAndEmptyArrays: true } },
      {
        $addFields: {
          categoryName: { $ifNull: ["$categoryDoc.categoryName", "Uncategorized"] },
          stock: { $ifNull: ["$inventoryDoc.quantity", 0] },
          sellingPrice: { $ifNull: ["$inventoryDoc.sellingPrice", 0] },
          purchasePrice: { $ifNull: ["$inventoryDoc.purchasePrice", 0] },
          expiryDate: "$inventoryDoc.expiryDate",
          batchNo: "$inventoryDoc.batchNo",
          inventoryId: "$inventoryDoc._id",
        },
      },
      { $sort: { name: 1 } },
    ];

    const countPipeline = [...pipeline, { $count: "total" }];
    const [medicines, countResult] = await Promise.all([
      Medicine.aggregate([...pipeline, { $skip: skip }, { $limit: limit }]),
      Medicine.aggregate(countPipeline),
    ]);

    const total = countResult[0]?.total || 0;

    return NextResponse.json({ medicines, total, page, pages: Math.ceil(total / limit) }, { status: 200 });
  } catch (err) {
    console.error("Admin GET Medicines Error:", err);
    return NextResponse.json({ message: "Failed to fetch medicines" }, { status: 500 });
  }
}

// POST /api/admin/medicines — create medicine + inventory
export async function POST(req) {
  try {
    const session = await getSession();
    if (!session || session.user.role !== "Admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    await connectDB();

    const {
      name, genericName, categoryId, description,
      batchNo, expiryDate, sellingPrice, purchasePrice, quantity,
    } = await req.json();

    if (!name || !sellingPrice) {
      return NextResponse.json({ message: "Name and selling price are required" }, { status: 400 });
    }

    const Pharmacy = (await import("@/models/Pharmacy")).default;
    const pharmacy = await Pharmacy.findOne().lean();

    const medicine = await Medicine.create({
      name,
      genericName: genericName || "",
      categoryId: categoryId && mongoose.Types.ObjectId.isValid(categoryId)
        ? new mongoose.Types.ObjectId(categoryId)
        : undefined,
      description: description || "",
      active: true,
    });

    await Inventory.create({
      pharmacyId: pharmacy?._id,
      medicineId: medicine._id,
      batchNo: batchNo || "",
      expiryDate: expiryDate ? new Date(expiryDate) : undefined,
      sellingPrice: parseFloat(sellingPrice) || 0,
      purchasePrice: parseFloat(purchasePrice) || 0,
      quantity: parseInt(quantity) || 0,
    });

    return NextResponse.json({ success: true, medicineId: medicine._id }, { status: 201 });
  } catch (err) {
    console.error("Admin POST Medicine Error:", err);
    return NextResponse.json({ message: "Failed to create medicine" }, { status: 500 });
  }
}
