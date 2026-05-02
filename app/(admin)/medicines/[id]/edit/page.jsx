"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import MedicineForm from "@/components/MedicineForm";

export default function EditMedicinePage() {
  const params = useParams();
  const [medicine, setMedicine] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`/api/admin/medicines/${params.id}`)
      .then(r => {
        if (!r.ok) throw new Error("Medicine not found");
        return r.json();
      })
      .then(setMedicine)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20">
        <p className="text-red-400 font-bold mb-4">{error}</p>
        <Link href="/medicines" className="text-teal-400 hover:text-teal-300 font-bold">← Back to Catalog</Link>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in duration-500">
      <div className="mb-8">
        <Link href="/medicines" className="text-teal-400 hover:text-teal-300 text-sm font-bold inline-flex items-center mb-3 transition-colors">
          ← Back to Catalog
        </Link>
        <h1 className="text-3xl font-black text-white border-l-4 border-teal-500 pl-4">Edit Medicine</h1>
        <p className="text-gray-400 text-sm mt-1 pl-5">
          Editing: <span className="text-white font-bold">{medicine?.name}</span>
        </p>
      </div>
      <MedicineForm initialData={medicine} isEdit={true} medicineId={params.id} />
    </div>
  );
}
