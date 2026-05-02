import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Medicine from "@/models/Medicine";
import mongoose from "mongoose";

export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || "";
    const minPrice = parseFloat(searchParams.get("minPrice"));
    const maxPrice = parseFloat(searchParams.get("maxPrice"));
    const inStock = searchParams.get("inStock") === "true";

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
          price: { $ifNull: ["$inventoryDoc.sellingPrice", 0] },
          stock: { $ifNull: ["$inventoryDoc.quantity", 0] },
          categoryName: { $ifNull: ["$categoryDoc.categoryName", "Uncategorized"] },
        },
      },
    ];

    // Post-lookup filters (price & stock)
    const postMatch = {};
    if (!isNaN(minPrice)) postMatch.price = { ...postMatch.price, $gte: minPrice };
    if (!isNaN(maxPrice)) postMatch.price = { ...postMatch.price, $lte: maxPrice };
    if (inStock) postMatch.stock = { $gt: 0 };

    if (Object.keys(postMatch).length > 0) {
      pipeline.push({ $match: postMatch });
    }

    pipeline.push({ $sort: { name: 1 } });

    const medicines = await Medicine.aggregate(pipeline);
    return NextResponse.json(medicines, { status: 200 });
  } catch (error) {
    console.error("GET Shop Medicines Error:", error);
    return NextResponse.json({ message: "Failed to fetch medicines" }, { status: 500 });
  }
}
