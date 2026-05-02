"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/components/Toast";


function MedicineCard({ medicine }) {
  const { addToCart } = useCart();
  const addToast = useToast();
  const [quantity, setQuantity] = useState(1);
  const [editing, setEditing] = useState(false);
  const [inputVal, setInputVal] = useState("1");
  const [added, setAdded] = useState(false);

  const outOfStock = medicine.stock <= 0;
  const lowStock = medicine.stock > 0 && medicine.stock < 20;
  const maxQty = Math.min(99, medicine.stock);

  const handleMinus = (e) => {
    e.preventDefault();
    setQuantity(q => Math.max(1, q - 1));
  };

  const handlePlus = (e) => {
    e.preventDefault();
    setQuantity(q => Math.min(maxQty, q + 1));
  };

  // Double-click on the number → switch to text input
  const handleDblClick = (e) => {
    e.preventDefault();
    setInputVal(String(quantity));
    setEditing(true);
  };

  const commitInput = () => {
    const parsed = parseInt(inputVal, 10);
    if (!isNaN(parsed)) {
      setQuantity(Math.max(1, Math.min(maxQty, parsed)));
    }
    setEditing(false);
  };

  const handleInputKey = (e) => {
    if (e.key === "Enter") commitInput();
    if (e.key === "Escape") setEditing(false);
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (outOfStock) return;
    addToCart(medicine, quantity);
    setAdded(true);
    addToast(`${quantity}× ${medicine.name} added to cart`, "success");
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <Link href={`/shop/${medicine._id}`} className="block group">
      <div className={`relative bg-gray-900 border rounded-2xl p-5 flex flex-col transition-all duration-200 ${
        outOfStock
          ? "border-gray-800/60 opacity-60"
          : "border-gray-700/60 hover:border-teal-600/50 hover:shadow-[0_6px_28px_rgba(20,184,166,0.08)] hover:-translate-y-0.5"
      }`} style={{ minHeight: "260px" }}>

        {/* Out of Stock pill — absolute, top-right, only when needed */}
        {outOfStock && (
          <span className="absolute top-4 right-4 text-[9px] font-black uppercase tracking-widest text-red-400 bg-red-400/10 border border-red-400/20 rounded-full px-2 py-0.5">
            Out of Stock
          </span>
        )}

        {/* ── TOP SECTION ── */}
        <div className="flex-1 flex flex-col">

          {/* Category — uniform muted chip, all same colour */}
          <span className="self-start text-[10px] font-semibold uppercase tracking-widest text-gray-500 bg-gray-800 border border-gray-700 rounded-md px-2 py-0.5 mb-3">
            {medicine.categoryName}
          </span>

          {/* PRIMARY — Medicine name, largest, first focus */}
          <h3 className={`font-black text-lg leading-tight mb-1 transition-colors ${
            outOfStock ? "text-gray-600" : "text-white group-hover:text-teal-400"
          }`}>
            {medicine.name}
          </h3>

          {/* SECONDARY — Generic name, clearly subordinate */}
          <p className="text-gray-500 text-xs leading-relaxed mb-3">
            {medicine.genericName || <span className="italic text-gray-600">—</span>}
          </p>

          {/* Low stock notice — inline, no badge */}
          {lowStock && (
            <p className="text-yellow-600/70 text-[11px] font-medium mb-3">
              Only {medicine.stock} left
            </p>
          )}
        </div>

        {/* ── BOTTOM SECTION ── */}
        <div className="mt-auto">

          {/* Price — smaller, secondary, sits above CTA */}
          <p className={`text-sm font-bold mb-3 ${outOfStock ? "text-gray-600" : "text-teal-500"}`}>
            ৳ {medicine.price?.toFixed(2)}
            <span className="text-gray-600 text-[10px] font-normal ml-1">/ unit</span>
          </p>

          <div onClick={e => e.preventDefault()} className="space-y-2">
            {/* Qty selector — only when in stock */}
            {!outOfStock && (
              <div className="flex items-center bg-gray-950 border border-gray-800 rounded-xl overflow-hidden">
                <button
                  onClick={handleMinus}
                  disabled={quantity <= 1}
                  className="w-10 h-9 flex items-center justify-center text-gray-300 hover:text-white hover:bg-gray-800 disabled:opacity-25 transition-colors text-lg font-bold flex-shrink-0"
                >−</button>

                <div className="flex-1 flex items-center justify-center h-9">
                  {editing ? (
                    <input
                      autoFocus
                      type="number"
                      min={1}
                      max={maxQty}
                      value={inputVal}
                      onChange={e => setInputVal(e.target.value)}
                      onBlur={commitInput}
                      onKeyDown={handleInputKey}
                      className="w-full h-full text-center bg-transparent text-white font-bold text-sm focus:outline-none tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                    />
                  ) : (
                    <span
                      onDoubleClick={handleDblClick}
                      title="Double-click to type quantity"
                      className="text-white font-bold text-sm tabular-nums cursor-text select-none hover:text-teal-300 transition-colors"
                    >
                      {quantity}
                    </span>
                  )}
                </div>

                <button
                  onClick={handlePlus}
                  disabled={quantity >= maxQty}
                  className="w-10 h-9 flex items-center justify-center text-gray-300 hover:text-white hover:bg-gray-800 disabled:opacity-25 transition-colors text-lg font-bold flex-shrink-0"
                >+</button>
              </div>
            )}

            {/* Add to Cart CTA */}
            <button
              onClick={handleAdd}
              disabled={outOfStock}
              className={`w-full h-10 rounded-xl text-sm font-bold tracking-wide transition-all duration-200 ${
                outOfStock
                  ? "bg-gray-800/40 text-gray-600 cursor-not-allowed"
                  : added
                    ? "bg-green-600 text-white shadow-[0_0_14px_rgba(34,197,94,0.3)]"
                    : "bg-teal-600 hover:bg-teal-500 text-white shadow-[0_0_14px_rgba(20,184,166,0.2)] hover:shadow-[0_0_20px_rgba(20,184,166,0.35)]"
              }`}
            >
              {added ? "✓ Added" : outOfStock ? "Unavailable" : "Add to Cart"}
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}


function SkeletonCard() {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4 animate-pulse space-y-3">
      <div className="flex justify-between">
        <div className="h-4 bg-gray-800 rounded-full w-20"></div>
        <div className="h-4 bg-gray-800 rounded-full w-14"></div>
      </div>
      <div className="h-5 bg-gray-800 rounded w-3/4"></div>
      <div className="h-3 bg-gray-800 rounded w-1/2"></div>
      <div className="h-6 bg-gray-800 rounded w-1/3"></div>
      <div className="h-8 bg-gray-800 rounded-xl"></div>
      <div className="h-9 bg-gray-800 rounded-xl"></div>
    </div>
  );
}

function ShopInner() {
  const searchParams = useSearchParams();
  const [medicines, setMedicines] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("category") || "");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchTerm), 300);
    return () => clearTimeout(t);
  }, [searchTerm]);

  // Fetch categories
  useEffect(() => {
    fetch("/api/categories")
      .then(r => r.json())
      .then(d => setCategories(Array.isArray(d) ? d : []))
      .catch(console.error);
  }, []);

  // Fetch medicines
  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (debouncedSearch) params.set("search", debouncedSearch);
    if (selectedCategory) params.set("category", selectedCategory);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (inStockOnly) params.set("inStock", "true");

    fetch(`/api/shop/medicines?${params}`)
      .then(r => r.json())
      .then(d => setMedicines(Array.isArray(d) ? d : []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [debouncedSearch, selectedCategory, minPrice, maxPrice, inStockOnly]);

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedCategory("");
    setMinPrice("");
    setMaxPrice("");
    setInStockOnly(false);
  };

  const hasFilters = searchTerm || selectedCategory || minPrice || maxPrice || inStockOnly;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-500">
      {/* ── PAGE HEADER + TOP SEARCH ── */}
      <div className="mb-8">
        <h1 className="text-3xl font-black text-white tracking-tight border-l-4 border-teal-500 pl-4 mb-6">
          Medicine Shop
        </h1>
        {/* Prominent search bar */}
        <div className="relative">
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Search by medicine name or generic name..."
            className="w-full bg-gray-900 border border-gray-700 text-white rounded-2xl pl-12 pr-4 py-4 text-base focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/30 transition-all shadow-md placeholder:text-gray-500"
          />
          <svg className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          {searchTerm && (
            <button onClick={() => setSearchTerm("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* ── FILTERS SIDEBAR ── */}
        <aside className="w-full md:w-60 shrink-0">
          <div className="bg-gray-900 rounded-2xl p-5 border border-gray-700 sticky top-24 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-black text-white uppercase tracking-wider">Filters</h2>
              {hasFilters && (
                <button onClick={clearFilters} className="text-xs text-teal-400 hover:text-teal-300 font-bold transition-colors">
                  Clear all
                </button>
              )}
            </div>

            {/* Categories */}
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Category</label>
              <div className="space-y-1 max-h-52 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
                {/* All option */}
                <label className={`flex items-center gap-2.5 px-3 py-2 rounded-xl cursor-pointer transition-colors text-sm font-medium ${selectedCategory === "" ? "bg-teal-600/20 text-teal-300" : "text-gray-400 hover:bg-gray-800 hover:text-white"}`}>
                  <input type="radio" name="category" className="hidden" checked={selectedCategory === ""} onChange={() => setSelectedCategory("")} />
                  <span className={`w-3.5 h-3.5 rounded-full border-2 flex-shrink-0 transition-colors ${selectedCategory === "" ? "border-teal-400 bg-teal-400" : "border-gray-600"}`}></span>
                  All Categories
                </label>
                {categories.map((cat) => {
                  const isSelected = selectedCategory === cat._id;
                  return (
                    <label key={cat._id} className={`flex items-center gap-2.5 px-3 py-2 rounded-xl cursor-pointer transition-colors text-sm font-medium ${isSelected ? "bg-gray-800 text-teal-300" : "text-gray-400 hover:bg-gray-800 hover:text-white"}`}>
                      <input type="radio" name="category" className="hidden" checked={isSelected} onChange={() => setSelectedCategory(cat._id)} />
                      <span className={`w-3 h-3 rounded-full border-2 flex-shrink-0 transition-colors ${isSelected ? "border-teal-400 bg-teal-400" : "border-gray-600"}`}></span>
                      <span>{cat.categoryName}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Price Range */}
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Price Range (৳)</label>
              <div className="flex items-center gap-2">
                <input
                  type="number" value={minPrice} onChange={e => setMinPrice(e.target.value)} placeholder="Min"
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-teal-500 transition-colors"
                />
                <span className="text-gray-600 font-bold">–</span>
                <input
                  type="number" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} placeholder="Max"
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-teal-500 transition-colors"
                />
              </div>
            </div>

            {/* In Stock toggle */}
            <label className="flex items-center justify-between cursor-pointer select-none">
              <span className="text-sm font-bold text-gray-300">In Stock Only</span>
              <div className="relative">
                <input type="checkbox" className="sr-only" checked={inStockOnly} onChange={e => setInStockOnly(e.target.checked)} />
                <div className={`w-11 h-6 rounded-full transition-colors duration-200 ${inStockOnly ? "bg-teal-600" : "bg-gray-700"}`}></div>
                <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200 ${inStockOnly ? "translate-x-5" : "translate-x-0"}`}></div>
              </div>
            </label>
          </div>
        </aside>

        {/* ── MEDICINE GRID ── */}
        <div className="flex-1 min-w-0">
          {/* Results count */}
          {!loading && (
            <div className="flex items-center justify-between mb-5">
              <p className="text-gray-400 text-sm">
                {medicines.length === 0 ? "No results" : `${medicines.length} medicine${medicines.length !== 1 ? "s" : ""} found`}
                {hasFilters && <span className="text-teal-400 font-bold"> (filtered)</span>}
              </p>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {[...Array(8)].map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : medicines.length === 0 ? (
            <div className="bg-gray-900 border border-gray-700 rounded-2xl p-16 text-center">
              <svg className="w-14 h-14 text-gray-700 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="text-lg font-bold text-white mb-2">No medicines found</h3>
              <p className="text-gray-500 text-sm mb-6">Try a different search or adjust your filters.</p>
              <button onClick={clearFilters} className="bg-teal-600 hover:bg-teal-500 text-white font-bold py-2.5 px-8 rounded-xl transition-colors">
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {medicines.map((med) => (
                <MedicineCard key={med._id} medicine={med} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="h-10 bg-gray-800 rounded w-48 mb-8 animate-pulse"></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-gray-900 border border-gray-800 rounded-2xl p-4 animate-pulse h-64"></div>
          ))}
        </div>
      </div>
    }>
      <ShopInner />
    </Suspense>
  );
}
