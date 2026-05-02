"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/components/Toast";

export default function MedicineDetail() {
  const params = useParams();
  const router = useRouter();
  const [medicine, setMedicine] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [editing, setEditing] = useState(false);
  const [inputVal, setInputVal] = useState("1");
  const [added, setAdded] = useState(false);
  
  const { addToCart } = useCart();
  const addToast = useToast();

  useEffect(() => {
    fetch(`/api/shop/medicines/${params.id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Medicine not found");
        return res.json();
      })
      .then((data) => setMedicine(data))
      .catch((err) => {
        console.error(err);
        addToast("Medicine not found", "error");
        router.push("/shop");
      })
      .finally(() => setLoading(false));
  }, [params.id, router, addToast]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500"></div>
      </div>
    );
  }

  if (!medicine) return null;

  const outOfStock = medicine.stock <= 0;
  const lowStock = medicine.stock > 0 && medicine.stock < 20;

  const maxQty = Math.min(99, medicine?.stock ?? 0);

  const handleMinus = () => {
    if (quantity > 1) setQuantity(q => q - 1);
  };

  const handlePlus = () => {
    if (quantity < maxQty) setQuantity(q => q + 1);
  };

  const handleDblClick = () => {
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

  const handleAdd = () => {
    if (outOfStock) return;
    addToCart(medicine, quantity);
    setAdded(true);
    addToast(`${quantity}× ${medicine.name} added to cart`, "success");
    setTimeout(() => setAdded(false), 2000);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-in fade-in duration-500">
      <Link href="/shop" className="inline-flex items-center text-teal-400 hover:text-teal-300 font-bold mb-8 transition-colors">
        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
        Back to Shop
      </Link>

      <div className="bg-gray-900 border border-gray-700 rounded-3xl p-6 lg:p-10 shadow-xl flex flex-col lg:flex-row gap-10">
        
        {/* Left Column - Details */}
        <div className="flex-1">
          <div className="flex items-center space-x-3 mb-4">
            <span className="bg-teal-900 text-teal-300 text-xs font-bold uppercase tracking-wider rounded-full px-3 py-1.5">
              {medicine.categoryName}
            </span>
            <span className={`text-xs font-bold uppercase tracking-wider rounded-full px-3 py-1.5 ${
              outOfStock ? "bg-red-900 text-red-400" : 
              lowStock ? "bg-yellow-900 text-yellow-400" : 
              "bg-green-900 text-green-400"
            }`}>
              {outOfStock ? "Out of Stock" : lowStock ? "Low Stock" : "In Stock"}
            </span>
          </div>

          <h1 className="text-4xl lg:text-5xl font-black text-white mb-2 tracking-tight">{medicine.name}</h1>
          <p className="text-xl text-gray-400 font-medium mb-8">{medicine.genericName}</p>

          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Description</h3>
              <p className="text-gray-300 leading-relaxed bg-gray-950 p-4 rounded-xl border border-gray-800">
                {medicine.description || "No description available for this medicine."}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-950 p-4 rounded-xl border border-gray-800">
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Batch Number</h3>
                <p className="text-white font-medium">{medicine.batchNo || "N/A"}</p>
              </div>
              <div className="bg-gray-950 p-4 rounded-xl border border-gray-800">
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Expiry Date</h3>
                <p className="text-white font-medium">{formatDate(medicine.expiryDate)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Add to Cart Panel */}
        <div className="w-full lg:w-[400px] shrink-0">
          <div className="bg-gray-950 border border-gray-800 rounded-2xl p-8 sticky top-24 shadow-2xl">
            <div className="text-gray-400 font-bold uppercase tracking-wider text-xs mb-2">Price</div>
            <div className="text-5xl font-black text-teal-400 mb-8 flex items-baseline">
              <span className="text-2xl mr-2">৳</span>
              {medicine.price.toFixed(2)}
            </div>

            <div className="mb-6">
              <div className="flex justify-between text-sm font-bold mb-3">
                <span className="text-gray-400">Quantity</span>
                <span className={outOfStock ? "text-red-400" : "text-green-400"}>
                  {medicine.stock} available
                </span>
              </div>
              
              <div className="flex items-center justify-between border border-gray-700 rounded-xl overflow-hidden bg-gray-900">
                <button
                  onClick={handleMinus}
                  disabled={outOfStock || quantity <= 1}
                  className="bg-gray-800 hover:bg-gray-700 text-white w-14 h-14 flex items-center justify-center disabled:opacity-40 transition-colors font-bold text-2xl flex-shrink-0"
                >
                  −
                </button>

                <div className="flex-1 flex items-center justify-center h-14">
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
                      className="w-full h-full text-center bg-transparent text-white font-black text-2xl focus:outline-none tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                    />
                  ) : (
                    <span
                      onDoubleClick={handleDblClick}
                      title="Double-click to type quantity"
                      className="text-white font-black text-2xl tabular-nums cursor-text select-none hover:text-teal-300 transition-colors"
                    >
                      {outOfStock ? 0 : quantity}
                    </span>
                  )}
                </div>

                <button
                  onClick={handlePlus}
                  disabled={outOfStock || quantity >= maxQty}
                  className="bg-gray-800 hover:bg-gray-700 text-white w-14 h-14 flex items-center justify-center disabled:opacity-40 transition-colors font-bold text-2xl flex-shrink-0"
                >
                  +
                </button>
              </div>
            </div>

            <button 
              onClick={handleAdd}
              disabled={outOfStock}
              className={`w-full rounded-xl py-4 font-black text-lg transition-all duration-300 flex justify-center items-center ${
                outOfStock 
                  ? "bg-gray-800 text-gray-500 cursor-not-allowed border border-gray-700" 
                  : added
                    ? "bg-green-600 text-white shadow-[0_0_30px_rgba(22,163,74,0.4)] transform scale-[1.02]"
                    : "bg-teal-600 hover:bg-teal-500 text-white shadow-[0_0_30px_rgba(20,184,166,0.4)] hover:shadow-[0_0_40px_rgba(20,184,166,0.6)] transform hover:-translate-y-1"
              }`}
            >
              {added ? (
                <>
                  <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                  Added to Cart
                </>
              ) : outOfStock ? (
                "Currently Unavailable"
              ) : (
                <>
                  <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                  Add to Cart
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
