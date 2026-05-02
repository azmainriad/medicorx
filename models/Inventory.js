import mongoose, { Schema, models } from "mongoose";

const inventorySchema = new Schema({
  pharmacyId: { type: Schema.Types.ObjectId, ref: "Pharmacy" },
  medicineId: { type: Schema.Types.ObjectId, ref: "Medicine" },
  batchNo: { type: String },
  expiryDate: { type: Date },
  purchasePrice: { type: Number },
  sellingPrice: { type: Number },
  quantity: { type: Number, default: 0 }
});

const Inventory = models.Inventory || mongoose.model("Inventory", inventorySchema, "inventories");
export default Inventory;
