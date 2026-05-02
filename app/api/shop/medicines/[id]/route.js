import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Medicine from "@/models/Medicine";
import mongoose from "mongoose";

export async function GET(request, { params }) {
  try {
    const { id } = params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ message: "Invalid medicine ID" }, { status: 400 });
    }

    await connectDB();

    const pipeline = [
      { $match: { _id: new mongoose.Types.ObjectId(id) } },
      {
        $lookup: {
          from: "categories",
          localField: "categoryId",
          foreignField: "_id",
          as: "categoryDoc"
        }
      },
      {
        $unwind: {
          path: "$categoryDoc",
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $lookup: {
          from: "inventories",
          localField: "_id",
          foreignField: "medicineId",
          as: "inventoryDoc"
        }
      },
      {
        $unwind: {
          path: "$inventoryDoc",
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $addFields: {
          price: { $ifNull: ["$inventoryDoc.sellingPrice", 0] },
          stock: { $ifNull: ["$inventoryDoc.quantity", 0] },
          categoryName: { $ifNull: ["$categoryDoc.categoryName", "Uncategorized"] },
          batchNo: "$inventoryDoc.batchNo",
          expiryDate: "$inventoryDoc.expiryDate"
        }
      }
    ];

    const result = await Medicine.aggregate(pipeline);

    if (!result || result.length === 0) {
      return NextResponse.json({ message: "Medicine not found" }, { status: 404 });
    }

    return NextResponse.json(result[0], { status: 200 });
  } catch (error) {
    console.error("GET Shop Medicine Details Error:", error);
    return NextResponse.json({ message: "Failed to fetch medicine details" }, { status: 500 });
  }
}
