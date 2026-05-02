"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useToast } from "@/components/Toast";

export default function MedicineForm({ initialData = {}, isEdit = false, medicineId = null }) {
  const router = useRouter();
  const addToast = useToast();
  const [categories, setCategories] = useState([]);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: initialData.name || "",
    genericName: initialData.genericName || "",
    categoryId: initialData.categoryId?.toString() || "",
    description: initialData.description || "",
    batchNo: initialData.batchNo || "",
    expiryDate: initialData.expiryDate
      ? new Date(initialData.expiryDate).toISOString().split("T")[0]
      : "",
    sellingPrice: initialData.sellingPrice || "",
    purchasePrice: initialData.purchasePrice || "",
    quantity: initialData.quantity ?? "",
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetch("/api/categories").then(r => r.json()).then(setCategories).catch(console.error);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: null }));
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = "Medicine name is required";
    if (!form.sellingPrice) errs.sellingPrice = "Selling price is required";
    if (form.sellingPrice && isNaN(parseFloat(form.sellingPrice))) errs.sellingPrice = "Must be a valid number";
    if (!form.batchNo.trim()) errs.batchNo = "Batch number is required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);

    try {
      const url = isEdit ? `/api/admin/medicines/${medicineId}` : "/api/admin/medicines";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          sellingPrice: parseFloat(form.sellingPrice),
          purchasePrice: parseFloat(form.purchasePrice) || 0,
          quantity: parseInt(form.quantity) || 0,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Save failed");

      addToast(isEdit ? "Medicine updated successfully" : "Medicine added to catalog", "success");
      router.push("/medicines");
      router.refresh();
    } catch (err) {
      addToast(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const inputCls = (field) =>
    `w-full bg-gray-950 border ${errors[field] ? "border-red-500 focus:ring-red-500" : "border-gray-700 focus:border-teal-500 focus:ring-teal-500"} text-white rounded-xl px-4 py-3 focus:outline-none focus:ring-1 transition-colors text-sm`;

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* LEFT — Medicine Info */}
        <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 space-y-5">
          <h2 className="text-lg font-black text-white flex items-center gap-2 mb-2">
            <span className="w-6 h-6 rounded-full bg-teal-600 text-white flex items-center justify-center text-xs font-black">1</span>
            Medicine Info
          </h2>

          <div>
            <label className="block text-gray-300 text-sm font-bold mb-1.5">Medicine Name <span className="text-red-400">*</span></label>
            <input type="text" name="name" value={form.name} onChange={handleChange} className={inputCls("name")} placeholder="e.g. Paracetamol 500mg" />
            {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-gray-300 text-sm font-bold mb-1.5">Generic Name</label>
            <input type="text" name="genericName" value={form.genericName} onChange={handleChange} className={inputCls("genericName")} placeholder="e.g. Acetaminophen" />
          </div>

          <div>
            <label className="block text-gray-300 text-sm font-bold mb-1.5">Category</label>
            <select name="categoryId" value={form.categoryId} onChange={handleChange} className={inputCls("categoryId")}>
              <option value="">Select category...</option>
              {categories.map(c => <option key={c._id} value={c._id}>{c.categoryName}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-gray-300 text-sm font-bold mb-1.5">Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows="4"
              className={`${inputCls("description")} resize-none`}
              placeholder="Usage, dosage, indications..."
            ></textarea>
          </div>
        </div>

        {/* RIGHT — Inventory Info */}
        <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 space-y-5">
          <h2 className="text-lg font-black text-white flex items-center gap-2 mb-2">
            <span className="w-6 h-6 rounded-full bg-teal-600 text-white flex items-center justify-center text-xs font-black">2</span>
            Inventory Info
          </h2>

          <div>
            <label className="block text-gray-300 text-sm font-bold mb-1.5">Batch Number <span className="text-red-400">*</span></label>
            <input type="text" name="batchNo" value={form.batchNo} onChange={handleChange} className={inputCls("batchNo")} placeholder="e.g. BATCH-2024-001" />
            {errors.batchNo && <p className="text-red-400 text-xs mt-1">{errors.batchNo}</p>}
          </div>

          <div>
            <label className="block text-gray-300 text-sm font-bold mb-1.5">Expiry Date</label>
            <input
              type="date"
              name="expiryDate"
              value={form.expiryDate}
              onChange={handleChange}
              className={`${inputCls("expiryDate")} [color-scheme:dark]`}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-300 text-sm font-bold mb-1.5">Selling Price ৳ <span className="text-red-400">*</span></label>
              <input type="number" step="0.01" min="0" name="sellingPrice" value={form.sellingPrice} onChange={handleChange} className={inputCls("sellingPrice")} placeholder="0.00" />
              {errors.sellingPrice && <p className="text-red-400 text-xs mt-1">{errors.sellingPrice}</p>}
            </div>
            <div>
              <label className="block text-gray-300 text-sm font-bold mb-1.5">Purchase Price ৳</label>
              <input type="number" step="0.01" min="0" name="purchasePrice" value={form.purchasePrice} onChange={handleChange} className={inputCls("purchasePrice")} placeholder="0.00" />
            </div>
          </div>

          <div>
            <label className="block text-gray-300 text-sm font-bold mb-1.5">Initial Stock Quantity</label>
            <input type="number" min="0" name="quantity" value={form.quantity} onChange={handleChange} className={inputCls("quantity")} placeholder="0" />
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between mt-6 gap-4">
        <Link href="/medicines" className="bg-gray-900 hover:bg-gray-800 text-gray-300 font-bold py-3 px-6 rounded-xl transition-colors border border-gray-700">
          ← Cancel
        </Link>
        <button
          type="submit"
          disabled={saving}
          className="bg-teal-600 hover:bg-teal-500 text-white font-black py-3 px-8 rounded-xl transition-all shadow-[0_0_20px_rgba(20,184,166,0.3)] hover:shadow-[0_0_30px_rgba(20,184,166,0.5)] flex items-center disabled:opacity-70"
        >
          {saving ? (
            <>
              <svg className="animate-spin h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path></svg>
              Saving...
            </>
          ) : (isEdit ? "Update Medicine" : "Save Medicine")}
        </button>
      </div>
    </form>
  );
}
