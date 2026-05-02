import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Medicine from "@/models/Medicine";
import Inventory from "@/models/Inventory";
import Category from "@/models/Category";

export async function GET(req, { params }) {
  try {
    const { id } = params;
    await connectDB();
    
    const medicine = await Medicine.findById(id).populate("categoryId").lean();
    if (!medicine || !medicine.active) {
      return NextResponse.json({ message: "Medicine not found" }, { status: 404 });
    }
    
    const inventory = await Inventory.findOne({ medicineId: id }).lean();
    
    // Fetch related items from the same category
    const related = await Medicine.aggregate([
      { $match: { categoryId: medicine.categoryId._id, _id: { $ne: medicine._id }, active: true } },
      { $limit: 4 },
      {
        $lookup: {
          from: "inventories",
          localField: "_id",
          foreignField: "medicineId",
          as: "inventory"
        }
      },
      { $unwind: { path: "$inventory", preserveNullAndEmptyArrays: true } }
    ]);
    
    return NextResponse.json({ ...medicine, inventory, related }, { status: 200 });
  } catch (error) {
    console.error("GET Public Medicine Error:", error);
    return NextResponse.json({ message: "Failed to fetch medicine details" }, { status: 500 });
  }
}
