"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useToast } from "@/components/Toast";

const DAYS_60 = 60 * 24 * 60 * 60 * 1000;

function StockBadge({ stock, expiryDate }) {
  const now = Date.now();
  const expiry = expiryDate ? new Date(expiryDate).getTime() : null;
  const isExpired = expiry && expiry < now;

  if (isExpired) return <span className="text-xs font-bold border rounded-full px-2.5 py-1 bg-red-900/50 text-red-400 border-red-800">Expired</span>;
  if (stock <= 0) return <span className="text-xs font-bold border rounded-full px-2.5 py-1 bg-red-900/50 text-red-400 border-red-800">Out of Stock</span>;
  if (stock < 20) return <span className="text-xs font-bold border rounded-full px-2.5 py-1 bg-yellow-900/50 text-yellow-400 border-yellow-800">Low Stock</span>;
  return <span className="text-xs font-bold border rounded-full px-2.5 py-1 bg-green-900/50 text-green-400 border-green-800">In Stock</span>;
}

function ExpiryCell({ expiryDate }) {
  if (!expiryDate) return <span className="text-gray-500">N/A</span>;
  const now = Date.now();
  const expiry = new Date(expiryDate);
  const diff = expiry.getTime() - now;
  const isNearExpiry = diff > 0 && diff < DAYS_60;
  const isExpired = diff < 0;

  const formatted = expiry.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

  return (
    <span className={`flex items-center gap-1.5 ${isExpired ? "text-red-400" : isNearExpiry ? "text-orange-400" : "text-gray-300"}`}>
      {formatted}
      {isNearExpiry && !isExpired && (
        <span title="Expiring within 60 days" className="text-orange-400 text-base">⚠️</span>
      )}
    </span>
  );
}

export default function AdminMedicinesPage() {
  const addToast = useToast();
  const [medicines, setMedicines] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  // Fetch categories
  useEffect(() => {
    fetch("/api/categories").then(r => r.json()).then(setCategories).catch(console.error);
  }, []);

  // Fetch medicines
  const fetchMedicines = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams({ page });
    if (debouncedSearch) params.set("search", debouncedSearch);
    if (selectedCategory) params.set("category", selectedCategory);

    fetch(`/api/admin/medicines?${params}`)
      .then(r => r.json())
      .then(data => {
        setMedicines(data.medicines || []);
        setTotalPages(data.pages || 1);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [debouncedSearch, selectedCategory, page]);

  useEffect(() => { fetchMedicines(); }, [fetchMedicines]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/medicines/${deleteTarget._id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      addToast(`${deleteTarget.name} removed from catalog`, "success");
      setDeleteTarget(null);
      fetchMedicines();
    } catch (err) {
      addToast(err.message, "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="animate-in fade-in duration-500">
      {/* Delete Confirm Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="w-14 h-14 rounded-full bg-red-900/40 flex items-center justify-center mx-auto mb-4">
              <svg className="w-7 h-7 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
            </div>
            <h3 className="text-xl font-black text-white text-center mb-2">Delete Medicine?</h3>
            <p className="text-gray-400 text-center mb-6 text-sm">
              <span className="text-white font-bold">{deleteTarget.name}</span> will be marked inactive and removed from the shop.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteTarget(null)} className="flex-1 bg-gray-800 hover:bg-gray-700 text-white font-bold py-2.5 rounded-xl transition-colors border border-gray-700">Cancel</button>
              <button onClick={handleDelete} disabled={deleting} className="flex-1 bg-red-700 hover:bg-red-600 text-white font-bold py-2.5 rounded-xl transition-colors disabled:opacity-60">
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-black text-white border-l-4 border-teal-500 pl-4">Medicine Catalog</h1>
          <p className="text-gray-400 text-sm mt-1 pl-5">{loading ? "Loading..." : `${medicines.length} medicines shown`}</p>
        </div>
        <Link href="/medicines/add" className="inline-flex items-center bg-teal-600 hover:bg-teal-500 text-white font-bold py-2.5 px-5 rounded-xl transition-colors shadow-[0_0_15px_rgba(20,184,166,0.3)] shrink-0">
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
          Add Medicine
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <input
            type="text"
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by name or generic name..."
            className="w-full bg-gray-900 border border-gray-700 text-white rounded-xl pl-10 pr-4 py-2.5 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-colors text-sm"
          />
          <svg className="w-4 h-4 text-gray-500 absolute left-3.5 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
        </div>
        <select
          value={selectedCategory}
          onChange={e => { setSelectedCategory(e.target.value); setPage(1); }}
          className="bg-gray-900 border border-gray-700 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-teal-500 text-sm min-w-[180px]"
        >
          <option value="">All Categories</option>
          {categories.map(c => <option key={c._id} value={c._id}>{c.categoryName}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-gray-900 border border-gray-700 rounded-2xl overflow-hidden shadow-xl">
        {loading ? (
          <div className="flex justify-center items-center py-24">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-teal-500"></div>
          </div>
        ) : medicines.length === 0 ? (
          <div className="text-center py-24 text-gray-400">
            <svg className="w-14 h-14 mx-auto mb-4 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            No medicines found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm min-w-[900px]">
              <thead className="bg-gray-950 border-b border-gray-800">
                <tr>
                  {["Name", "Generic", "Category", "Stock", "Price ৳", "Expiry", "Status", "Actions"].map(h => (
                    <th key={h} className="px-5 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {medicines.map(med => (
                  <tr key={med._id} className="hover:bg-gray-800/40 transition-colors">
                    <td className="px-5 py-4">
                      <div className="text-white font-bold">{med.name}</div>
                    </td>
                    <td className="px-5 py-4 text-gray-400">{med.genericName || "—"}</td>
                    <td className="px-5 py-4">
                      <span className="bg-teal-900/50 text-teal-300 text-xs font-bold rounded-full px-2.5 py-1">
                        {med.categoryName}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-white font-bold">{med.stock ?? 0}</td>
                    <td className="px-5 py-4 text-teal-400 font-black">৳ {med.sellingPrice?.toFixed(2) || "0.00"}</td>
                    <td className="px-5 py-4"><ExpiryCell expiryDate={med.expiryDate} /></td>
                    <td className="px-5 py-4"><StockBadge stock={med.stock} expiryDate={med.expiryDate} /></td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/medicines/${med._id}/edit`}
                          className="p-2 rounded-lg bg-teal-900/40 text-teal-400 hover:bg-teal-800 hover:text-teal-300 transition-colors"
                          title="Edit"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                        </Link>
                        <button
                          onClick={() => setDeleteTarget(med)}
                          className="p-2 rounded-lg bg-red-900/40 text-red-400 hover:bg-red-800 hover:text-red-300 transition-colors"
                          title="Delete"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-6">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-40 text-sm font-bold"
          >
            ← Prev
          </button>
          <div className="flex gap-1">
            {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => i + 1).map(p => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`w-9 h-9 rounded-lg text-sm font-bold transition-colors ${p === page ? "bg-teal-600 text-white" : "bg-gray-900 border border-gray-700 text-gray-400 hover:bg-gray-800"}`}
              >
                {p}
              </button>
            ))}
          </div>
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-4 py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-40 text-sm font-bold"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
