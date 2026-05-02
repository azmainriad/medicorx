import connectDB from "./db";
import Pharmacy from "@/models/Pharmacy";

export async function getPharmacy() {
  await connectDB();
  const pharmacy = await Pharmacy.findOne();
  
  if (!pharmacy) {
    throw new Error("No pharmacy document found in the database. Please ensure 'pharmacies' collection has exactly one document.");
  }
  
  return pharmacy;
}
