import mongoose, { Schema, models } from "mongoose";

const pharmacySchema = new Schema({
  ownerId: { type: Schema.Types.ObjectId, ref: "User" },
  name: { type: String, required: true },
  licenseNo: { type: String },
  address: { type: String },
  status: { type: String, default: "Approved" }
});

const Pharmacy = models.Pharmacy || mongoose.model("Pharmacy", pharmacySchema, "pharmacies");
export default Pharmacy;
