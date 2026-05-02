import mongoose, { Schema, models } from "mongoose";

const categorySchema = new Schema({
  categoryName: { type: String, required: true }
});

const Category = models.Category || mongoose.model("Category", categorySchema, "categories");
export default Category;
