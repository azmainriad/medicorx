"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/components/Toast";

function MedicineCard({ medicine }) {
  const { addItem } = useCart();
  const addToast = useToast();
  const [added, setAdded] = useState(false);
  const outOfStock = medicine.stock <= 0;

  const handleAdd = (e) => {
    e.preventDefault();
    if (outOfStock) return;
    addItem(medicine, 1);
    addToast(`${medicine.name} added to cart`, "success");
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <Link href={`/shop/${medicine._id}`} className="block group">
      <div className="bg-gray-900 border border-gray-700 rounded-2xl p-5 h-full flex flex-col hover:border-teal-600 hover:shadow-[0_0_20px_rgba(20,184,166,0.1)] transition-all duration-200">
        <div className="flex justify-between items-start mb-3">
          <span className="bg-teal-900/60 text-teal-300 text-[10px] font-bold uppercase tracking-wider rounded-full px-2.5 py-1">{medicine.categoryName}</span>
          <span className={`text-[10px] font-bold rounded-full px-2.5 py-1 border ${medicine.stock < 20 ? "bg-yellow-900/50 text-yellow-400 border-yellow-800" : "bg-green-900/50 text-green-400 border-green-800"}`}>
            {medicine.stock < 20 ? "Low Stock" : "In Stock"}
          </span>
        </div>
        <h3 className="text-white font-bold text-base leading-tight mb-1 group-hover:text-teal-400 transition-colors">{medicine.name}</h3>
        <p className="text-gray-500 text-xs mb-4 flex-1">{medicine.genericName}</p>
        <div className="text-teal-400 font-black text-xl mb-3">৳ {medicine.price.toFixed(2)}</div>
        <button onClick={handleAdd} disabled={outOfStock}
          className={`w-full rounded-xl py-2 text-sm font-bold transition-all duration-200 ${added ? "bg-green-600 text-white" : "bg-teal-600 hover:bg-teal-500 text-white"} disabled:bg-gray-800 disabled:text-gray-500`}>
          {added ? "✓ Added!" : outOfStock ? "Out of Stock" : "Add to Cart"}
        </button>
      </div>
    </Link>
  );
}

function SkeletonCard() {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 animate-pulse">
      <div className="h-4 bg-gray-800 rounded-full w-20 mb-4"></div>
      <div className="h-5 bg-gray-800 rounded w-3/4 mb-2"></div>
      <div className="h-3 bg-gray-800 rounded w-1/2 mb-6"></div>
      <div className="h-7 bg-gray-800 rounded w-1/3 mb-4"></div>
      <div className="h-9 bg-gray-800 rounded-xl"></div>
    </div>
  );
}

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loadingMeds, setLoadingMeds] = useState(true);
  const [loadingCats, setLoadingCats] = useState(true);
  const [error, setError] = useState(null);

  const fetchFeatured = () => {
    setLoadingMeds(true);
    setError(null);
    fetch("/api/shop/medicines?inStock=true")
      .then(r => { if (!r.ok) throw new Error("Failed to load"); return r.json(); })
      .then(data => setFeatured(Array.isArray(data) ? data.slice(0, 8) : []))
      .catch(err => setError(err.message))
      .finally(() => setLoadingMeds(false));
  };

  useEffect(() => {
    fetchFeatured();
    fetch("/api/categories")
      .then(r => r.json())
      .then(d => setCategories(Array.isArray(d) ? d.slice(0, 8) : []))
      .catch(console.error)
      .finally(() => setLoadingCats(false));
  }, []);

  return (
    <div className="min-h-screen">
      {/* ─── HERO ─── */}
      <section className="relative overflow-hidden bg-gray-950 py-24 px-4">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-teal-500/10 blur-[120px] rounded-full"></div>
          <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-cyan-500/5 blur-[80px] rounded-full"></div>
        </div>
        <div className="relative max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center bg-teal-900/40 border border-teal-800 rounded-full px-4 py-1.5 text-teal-300 text-sm font-bold mb-8">
            <span className="w-2 h-2 bg-teal-400 rounded-full mr-2 animate-pulse"></span>
            Fast & Reliable Medicine Delivery
          </div>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white mb-6 leading-tight tracking-tight">
            Your Trusted<br />
            <span className="bg-gradient-to-r from-teal-400 to-cyan-400 bg-clip-text text-transparent">
              Online Pharmacy
            </span>
          </h1>
          <p className="text-gray-400 text-xl mb-10 max-w-2xl mx-auto leading-relaxed">
            Browse 100+ medicines, place your order, and pay on delivery. No hassle, no waiting.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/shop" className="bg-teal-600 hover:bg-teal-500 text-white font-black py-4 px-10 rounded-2xl transition-all shadow-[0_0_30px_rgba(20,184,166,0.4)] hover:shadow-[0_0_50px_rgba(20,184,166,0.6)] transform hover:-translate-y-1 text-lg">
              Browse Medicines →
            </Link>
            <Link href="/register" className="bg-gray-900 hover:bg-gray-800 text-white font-bold py-4 px-10 rounded-2xl transition-all border border-gray-700 hover:border-gray-600 text-lg">
              Create Account
            </Link>
          </div>
        </div>
      </section>

      {/* ─── CATEGORIES ─── */}
      <section className="py-16 px-4 bg-gray-950">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-black text-white">Shop by Category</h2>
            <Link href="/shop" className="text-teal-400 hover:text-teal-300 font-bold text-sm transition-colors">See All →</Link>
          </div>
          {loadingCats ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
              {[...Array(8)].map((_, i) => <div key={i} className="bg-gray-900 animate-pulse rounded-2xl h-20"></div>)}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
              {categories.map(cat => (
                <Link key={cat._id} href={`/shop?category=${cat._id}`}
                  className="bg-gray-900 border border-gray-700 hover:border-teal-600 hover:bg-gray-800 rounded-2xl p-4 text-center transition-all group">
                  <div className="text-white text-sm font-bold group-hover:text-teal-400 transition-colors leading-tight">{cat.categoryName}</div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ─── FEATURED MEDICINES ─── */}
      <section className="py-16 px-4 bg-gray-950 border-t border-gray-900">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-black text-white">Featured Medicines</h2>
              <p className="text-gray-500 text-sm mt-1">In-stock and ready to order</p>
            </div>
            <Link href="/shop" className="text-teal-400 hover:text-teal-300 font-bold text-sm transition-colors">View All →</Link>
          </div>

          {error ? (
            <div className="bg-red-900/20 border border-red-800 rounded-2xl p-10 text-center">
              <p className="text-red-400 mb-4 font-bold">{error}</p>
              <button onClick={fetchFeatured} className="bg-teal-600 hover:bg-teal-500 text-white font-bold py-2 px-6 rounded-xl transition-colors">Try Again</button>
            </div>
          ) : loadingMeds ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : featured.length === 0 ? (
            <div className="text-center py-16 text-gray-500">
              <p className="text-lg mb-4">No medicines available right now.</p>
              <Link href="/shop" className="text-teal-400 font-bold">Browse shop →</Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featured.map(med => <MedicineCard key={med._id} medicine={med} />)}
            </div>
          )}
        </div>
      </section>

      {/* ─── HOW IT WORKS ─── */}
      <section className="py-20 px-4 bg-gray-900 border-t border-gray-800">
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="text-3xl font-black text-white mb-3">How It Works</h2>
          <p className="text-gray-400 mb-14">Order your medicines in 3 simple steps</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            <div className="hidden md:block absolute top-12 left-1/3 right-1/3 h-0.5 bg-gradient-to-r from-teal-600/50 to-teal-600/50"></div>
            {[
              { step: "01", icon: "🔍", title: "Browse Medicines", desc: "Search and filter from our catalog of 100+ medicines across all categories." },
              { step: "02", icon: "🛒", title: "Add to Cart", desc: "Select your medicines, choose quantity, and review your order before checkout." },
              { step: "03", icon: "🚚", title: "Cash on Delivery", desc: "Fill in your address and place the order. Pay when it arrives at your door." },
            ].map(s => (
              <div key={s.step} className="bg-gray-950 border border-gray-800 rounded-2xl p-8 relative group hover:border-teal-700 transition-colors">
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 bg-teal-600 rounded-full flex items-center justify-center text-white text-xs font-black shadow-[0_0_15px_rgba(20,184,166,0.5)]">{s.step}</div>
                <div className="text-5xl mb-5 mt-2">{s.icon}</div>
                <h3 className="text-white font-black text-xl mb-3 group-hover:text-teal-400 transition-colors">{s.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA BANNER ─── */}
      <section className="py-20 px-4 bg-gray-950 border-t border-gray-900">
        <div className="max-w-3xl mx-auto text-center">
          <div className="bg-gradient-to-br from-teal-900/40 to-cyan-900/20 border border-teal-800/50 rounded-3xl p-12 shadow-[0_0_60px_rgba(20,184,166,0.1)]">
            <h2 className="text-4xl font-black text-white mb-4">Ready to get started?</h2>
            <p className="text-gray-400 mb-8 text-lg">Browse our complete medicine catalog and place your first order today.</p>
            <Link href="/shop" className="inline-block bg-teal-600 hover:bg-teal-500 text-white font-black py-4 px-12 rounded-2xl transition-all shadow-[0_0_30px_rgba(20,184,166,0.4)] hover:shadow-[0_0_50px_rgba(20,184,166,0.6)] transform hover:-translate-y-1 text-lg">
              Browse All Medicines →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
