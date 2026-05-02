import mongoose, { Schema, models } from "mongoose";

const medicineSchema = new Schema({
  name: { type: String, required: true },
  genericName: { type: String },
  categoryId: { type: Schema.Types.ObjectId, ref: "Category" },
  description: { type: String },
  active: { type: Boolean, default: true }
});

const Medicine = models.Medicine || mongoose.model("Medicine", medicineSchema, "medicines");
export default Medicine;
