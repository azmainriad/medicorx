import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import connectDB from "@/lib/db";
import Inventory from "@/models/Inventory";

export async function GET(req) {
  try {
    const session = await getSession();
    if (!session || session.user.role !== "Admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    await connectDB();

    const { searchParams } = new URL(req.url);
    const sortBy = searchParams.get("sort") || "name"; // name | stock | expiry

    const pipeline = [
      {
        $lookup: {
          from: "medicines",
          localField: "medicineId",
          foreignField: "_id",
          as: "medicine",
        },
      },
      { $unwind: { path: "$medicine", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "categories",
          localField: "medicine.categoryId",
          foreignField: "_id",
          as: "category",
        },
      },
      { $unwind: { path: "$category", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          medicineName: "$medicine.name",
          genericName: "$medicine.genericName",
          categoryName: "$category.categoryName",
          batchNo: 1,
          expiryDate: 1,
          quantity: 1,
          sellingPrice: 1,
          purchasePrice: 1,
          medicineId: "$medicine._id",
        },
      },
      {
        $sort: sortBy === "stock"
          ? { quantity: 1 }
          : sortBy === "expiry"
            ? { expiryDate: 1 }
            : { medicineName: 1 },
      },
    ];

    const inventory = await Inventory.aggregate(pipeline);
    return NextResponse.json(inventory, { status: 200 });
  } catch (err) {
    console.error("Inventory Report Error:", err);
    return NextResponse.json({ message: "Failed" }, { status: 500 });
  }
}
