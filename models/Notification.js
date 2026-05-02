import mongoose, { Schema, models } from "mongoose";

const notificationSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User" },
  message: { type: String },
  type: { 
    type: String, 
    enum: ["order_confirmed", "status_update", "delivered"] 
  },
  isRead: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const Notification = models.Notification || mongoose.model("Notification", notificationSchema, "notifications");
export default Notification;
