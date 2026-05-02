import mongoose, { Schema, models } from "mongoose";

const orderItemSchema = new Schema({
  orderId: { type: Schema.Types.ObjectId, ref: "Order" },
  medicineId: { type: Schema.Types.ObjectId, ref: "Medicine" },
  quantity: { type: Number },
  price: { type: Number },
  subtotal: { type: Number }
});

const OrderItem = models.OrderItem || mongoose.model("OrderItem", orderItemSchema, "orderitems");
export default OrderItem;
