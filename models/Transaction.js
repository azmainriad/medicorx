import mongoose, { Schema, models } from "mongoose";

const transactionSchema = new Schema({
  orderId: { type: Schema.Types.ObjectId, ref: "Order" },
  paymentMethod: { type: String, default: "Cash on Delivery" },
  paymentStatus: { 
    type: String, 
    default: "Pending", 
    enum: ["Pending", "Paid", "Failed"] 
  },
  transactionDate: { type: Date, default: Date.now },
  amount: { type: Number }
});

const Transaction = models.Transaction || mongoose.model("Transaction", transactionSchema, "transactions");
export default Transaction;
