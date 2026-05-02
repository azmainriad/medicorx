import mongoose, { Schema, models } from "mongoose";

const orderSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User" },
  pharmacyId: { type: Schema.Types.ObjectId, ref: "Pharmacy" },
  customerName: { type: String },
  customerPhone: { type: String },
  customerAddress: { type: String },
  specialInstructions: { type: String, default: "" },
  totalAmount: { type: Number },
  orderDate: { type: Date, default: Date.now },
  status: { 
    type: String, 
    default: "Pending", 
    enum: ["Pending", "Accepted", "Packed", "Delivered", "Cancelled", "Returned"] 
  }
});

const Order = models.Order || mongoose.model("Order", orderSchema, "orders");
export default Order;
