"use client";

import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import LoginModal from "@/components/LoginModal";

export default function CartPage() {
  const { cart, removeItem, updateQuantity, itemCount, grandTotal, clearCart } = useCart();
  const { isLoggedIn } = useAuth();
  const router = useRouter();
  const [showLoginModal, setShowLoginModal] = useState(false);

  const handleCheckout = () => {
    if (!isLoggedIn) {
      setShowLoginModal(true);
    } else {
      router.push("/checkout");
    }
  };

  const handleLoginSuccess = () => {
    setShowLoginModal(false);
    router.push("/checkout");
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center animate-in fade-in duration-500">
        <div className="w-24 h-24 rounded-full bg-gray-900 border border-gray-700 flex items-center justify-center mx-auto mb-6">
          <svg className="w-12 h-12 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path>
          </svg>
        </div>
        <h2 className="text-3xl font-black text-white mb-3">Your cart is empty</h2>
        <p className="text-gray-400 mb-8 text-lg">Looks like you haven&apos;t added anything yet.</p>
        <Link href="/shop" className="inline-flex items-center bg-teal-600 hover:bg-teal-500 text-white font-bold py-3 px-8 rounded-xl transition-colors shadow-[0_0_20px_rgba(20,184,166,0.3)]">
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
          Browse Shop
        </Link>
      </div>
    );
  }

  return (
    <>
      <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} onSuccess={handleLoginSuccess} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-in fade-in duration-500">
        <h1 className="text-3xl font-black text-white mb-8 border-l-4 border-teal-500 pl-4">Shopping Cart</h1>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Cart Items */}
          <div className="flex-1 space-y-3">
            {cart.map((item) => (
              <div key={item.medicineId} className="bg-gray-900 border border-gray-700 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex-1">
                  <h3 className="text-white font-bold text-lg leading-tight">{item.name}</h3>
                  <p className="text-gray-400 text-sm mt-0.5">{item.genericName}</p>
                  <p className="text-gray-500 text-sm mt-1">Unit price: <span className="text-white font-medium">৳ {item.price.toFixed(2)}</span></p>
                </div>

                <div className="flex items-center gap-4">
                  {/* Quantity Control */}
                  <div className="flex items-center border border-gray-700 rounded-lg overflow-hidden bg-gray-950">
                    <button
                      onClick={() => item.quantity > 1 ? updateQuantity(item.medicineId, item.quantity - 1) : null}
                      className="px-3 py-2 bg-gray-800 hover:bg-gray-700 text-white font-bold transition-colors"
                    >−</button>
                    <span className="px-4 py-2 text-white font-bold text-sm w-12 text-center">{item.quantity}</span>
                    <button
                      onClick={() => item.quantity < item.maxStock ? updateQuantity(item.medicineId, item.quantity + 1) : null}
                      className="px-3 py-2 bg-gray-800 hover:bg-gray-700 text-white font-bold transition-colors"
                    >+</button>
                  </div>

                  {/* Subtotal */}
                  <div className="text-teal-400 font-black text-lg w-24 text-right">
                    ৳ {(item.price * item.quantity).toFixed(2)}
                  </div>

                  {/* Remove */}
                  <button
                    onClick={() => removeItem(item.medicineId)}
                    className="p-2 rounded-lg bg-red-900/30 text-red-400 hover:bg-red-800 hover:text-red-300 transition-colors border border-red-900/50"
                    title="Remove item"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="w-full lg:w-96 shrink-0">
            <div className="bg-gray-800 rounded-xl p-6 sticky top-24 border border-gray-700">
              <h2 className="text-xl font-black text-white mb-5">Order Summary</h2>

              <div className="space-y-3 mb-5">
                {cart.map((item) => (
                  <div key={item.medicineId} className="flex justify-between text-sm">
                    <span className="text-gray-400 truncate mr-2">{item.name} × {item.quantity}</span>
                    <span className="text-white font-medium shrink-0">৳ {(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-700 pt-4 mb-5">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400 font-medium">{itemCount} item{itemCount !== 1 ? "s" : ""}</span>
                </div>
                <div className="flex justify-between items-center mt-2">
                  <span className="text-white font-bold text-lg">Grand Total</span>
                  <span className="text-teal-400 font-black text-2xl">৳ {grandTotal.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex items-center justify-center bg-gray-900 border border-gray-700 rounded-lg py-2.5 px-4 mb-5">
                <span className="text-2xl mr-2">💵</span>
                <span className="text-gray-300 font-bold text-sm">Cash on Delivery</span>
              </div>

              <button
                onClick={handleCheckout}
                className="w-full bg-teal-600 hover:bg-teal-500 text-white font-black py-4 rounded-xl transition-all shadow-[0_0_20px_rgba(20,184,166,0.3)] hover:shadow-[0_0_30px_rgba(20,184,166,0.5)] transform hover:-translate-y-0.5"
              >
                Proceed to Order →
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
