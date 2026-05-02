"use client";

import { useState, useEffect } from "react";
import { useToast } from "@/components/Toast";

const DAYS_60 = 60 * 24 * 60 * 60 * 1000;

export default function AdminInventoryPage() {
  const addToast = useToast();
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState("name");
  const [editTarget, setEditTarget] = useState(null);
  const [editForm, setEditForm] = useState({ quantity: "", sellingPrice: "", purchasePrice: "" });
  const [saving, setSaving] = useState(false);

  const fetchInventory = () => {
    setLoading(true);
    fetch(`/api/admin/reports/inventory?sort=${sort}`)
      .then(r => r.json())
      .then(d => setInventory(Array.isArray(d) ? d : []))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchInventory(); }, [sort]);

  const openEdit = (item) => {
    setEditTarget(item);
    setEditForm({ quantity: item.quantity, sellingPrice: item.sellingPrice, purchasePrice: item.purchasePrice });
  };

  const handleSave = async () => {
    if (!editTarget?.medicineId) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/medicines/${editTarget.medicineId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editTarget.medicineName,
          batchNo: editTarget.batchNo,
          expiryDate: editTarget.expiryDate,
          sellingPrice: parseFloat(editForm.sellingPrice),
          purchasePrice: parseFloat(editForm.purchasePrice),
          quantity: parseInt(editForm.quantity),
        }),
      });
      if (!res.ok) throw new Error("Save failed");
      addToast("Inventory updated", "success");
      setEditTarget(null);
      fetchInventory();
    } catch (err) {
      addToast(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (d) =>
    d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "N/A";

  const now_ts = Date.now();

  return (
    <div className="animate-in fade-in duration-500">
      {/* Edit Modal */}
      {editTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 className="text-xl font-black text-white mb-1">{editTarget.medicineName}</h3>
            <p className="text-gray-400 text-sm mb-6">Batch: <span className="font-mono text-white">{editTarget.batchNo || "N/A"}</span></p>
            <div className="space-y-4">
              <div>
                <label className="block text-gray-300 text-sm font-bold mb-1.5">Stock Quantity</label>
                <input type="number" min="0" value={editForm.quantity} onChange={e => setEditForm(p => ({ ...p, quantity: e.target.value }))}
                  className="w-full bg-gray-950 border border-gray-700 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-teal-500 text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-300 text-sm font-bold mb-1.5">Selling Price ৳</label>
                  <input type="number" step="0.01" min="0" value={editForm.sellingPrice} onChange={e => setEditForm(p => ({ ...p, sellingPrice: e.target.value }))}
                    className="w-full bg-gray-950 border border-gray-700 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-teal-500 text-sm" />
                </div>
                <div>
                  <label className="block text-gray-300 text-sm font-bold mb-1.5">Purchase Price ৳</label>
                  <input type="number" step="0.01" min="0" value={editForm.purchasePrice} onChange={e => setEditForm(p => ({ ...p, purchasePrice: e.target.value }))}
                    className="w-full bg-gray-950 border border-gray-700 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-teal-500 text-sm" />
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setEditTarget(null)} className="flex-1 bg-gray-800 hover:bg-gray-700 text-white font-bold py-2.5 rounded-xl transition-colors border border-gray-700">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="flex-1 bg-teal-600 hover:bg-teal-500 text-white font-bold py-2.5 rounded-xl transition-colors disabled:opacity-60">
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-black text-white border-l-4 border-teal-500 pl-4">Inventory</h1>
          <p className="text-gray-400 text-sm mt-1 pl-5">{inventory.length} records</p>
        </div>
        <div className="flex gap-3">
          <select value={sort} onChange={e => setSort(e.target.value)} className="bg-gray-900 border border-gray-700 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-teal-500 text-sm">
            <option value="name">Sort: Name</option>
            <option value="stock">Sort: Stock (asc)</option>
            <option value="expiry">Sort: Expiry (soonest)</option>
          </select>
          <button onClick={() => window.print()} className="bg-gray-800 hover:bg-gray-700 text-white font-bold px-4 py-2.5 rounded-xl transition-colors border border-gray-700 text-sm">🖨 Print</button>
        </div>
      </div>

      <div className="bg-gray-900 border border-gray-700 rounded-2xl overflow-hidden shadow-xl">
        {loading ? (
          <div className="flex justify-center py-24"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-teal-500"></div></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[950px]">
              <thead className="bg-gray-950 border-b border-gray-800">
                <tr>
                  {["Medicine", "Category", "Batch No", "Expiry", "Stock", "Sell ৳", "Buy ৳", "Status", "Action"].map(h => (
                    <th key={h} className="px-5 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {inventory.map(item => {
                  const exp = item.expiryDate ? new Date(item.expiryDate).getTime() : null;
                  const expired = exp && exp < now_ts;
                  const nearExpiry = exp && !expired && exp - now_ts < DAYS_60;
                  const outOfStock = item.quantity <= 0;
                  const lowStock = !outOfStock && item.quantity < 20;
                  return (
                    <tr key={item._id} className="hover:bg-gray-800/30 transition-colors">
                      <td className="px-5 py-4"><div className="text-white font-bold">{item.medicineName}</div><div className="text-gray-500 text-xs">{item.genericName}</div></td>
                      <td className="px-5 py-4"><span className="bg-teal-900/50 text-teal-300 text-xs rounded-full px-2 py-0.5">{item.categoryName || "—"}</span></td>
                      <td className="px-5 py-4 text-gray-400 text-xs font-mono">{item.batchNo || "—"}</td>
                      <td className="px-5 py-4">
                        <span className={expired ? "text-red-400" : nearExpiry ? "text-orange-400 font-bold" : "text-gray-300"}>
                          {formatDate(item.expiryDate)} {nearExpiry && !expired ? "⚠️" : ""}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-white font-black text-lg">{item.quantity}</td>
                      <td className="px-5 py-4 text-teal-400 font-black">৳ {item.sellingPrice?.toFixed(2)}</td>
                      <td className="px-5 py-4 text-gray-400">৳ {item.purchasePrice?.toFixed(2)}</td>
                      <td className="px-5 py-4">
                        <span className={`text-xs font-bold border rounded-full px-2.5 py-1 ${
                          expired ? "bg-red-900/50 text-red-400 border-red-800" :
                          outOfStock ? "bg-red-900/50 text-red-400 border-red-800" :
                          lowStock ? "bg-yellow-900/50 text-yellow-400 border-yellow-800" :
                          "bg-green-900/50 text-green-400 border-green-800"
                        }`}>
                          {expired ? "Expired" : outOfStock ? "Out of Stock" : lowStock ? "Low Stock" : "In Stock"}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <button onClick={() => openEdit(item)} className="p-2 rounded-lg bg-teal-900/40 text-teal-400 hover:bg-teal-800 hover:text-teal-300 transition-colors" title="Edit stock/price">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
