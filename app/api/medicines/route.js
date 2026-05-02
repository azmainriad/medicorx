import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Medicine from "@/models/Medicine";
import Inventory from "@/models/Inventory";
import Category from "@/models/Category";

export async function GET(req) {
  try {
    await connectDB();
    
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const minPrice = parseFloat(searchParams.get('minPrice')) || 0;
    const maxPrice = parseFloat(searchParams.get('maxPrice')) || 999999;

    const pipeline = [
      { $match: { active: true } },
      {
        $lookup: {
          from: "categories",
          localField: "categoryId",
          foreignField: "_id",
          as: "category"
        }
      },
      { $unwind: { path: "$category", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "inventories",
          localField: "_id",
          foreignField: "medicineId",
          as: "inventory"
        }
      },
      { $unwind: { path: "$inventory", preserveNullAndEmptyArrays: true } },
    ];

    if (search) {
      const regex = new RegExp(search, 'i');
      pipeline.push({
        $match: {
          $or: [
            { name: { $regex: regex } },
            { genericName: { $regex: regex } }
          ]
        }
      });
    }

    if (category && mongoose.Types.ObjectId.isValid(category)) {
      pipeline.push({
        $match: { categoryId: new mongoose.Types.ObjectId(category) }
      });
    }

    const medicines = await Medicine.aggregate(pipeline);

    const filtered = medicines.filter(m => {
      const price = m.inventory?.sellingPrice || 0;
      return price >= minPrice && price <= maxPrice;
    });

    return NextResponse.json(filtered, { status: 200 });
  } catch (error) {
    console.error("GET Public Medicines Error:", error);
    return NextResponse.json({ message: "Failed to fetch medicines" }, { status: 500 });
  }
}
