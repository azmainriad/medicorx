"use client";

import Link from "next/link";
import MedicineForm from "@/components/MedicineForm";

export default function AddMedicinePage() {
  return (
    <div className="animate-in fade-in duration-500">
      <div className="mb-8">
        <Link href="/medicines" className="text-teal-400 hover:text-teal-300 text-sm font-bold inline-flex items-center mb-3 transition-colors">
          ← Back to Catalog
        </Link>
        <h1 className="text-3xl font-black text-white border-l-4 border-teal-500 pl-4">Add New Medicine</h1>
        <p className="text-gray-400 text-sm mt-1 pl-5">Fill in both medicine and inventory details below.</p>
      </div>
      <MedicineForm />
    </div>
  );
}
