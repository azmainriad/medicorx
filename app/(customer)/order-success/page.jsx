"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useCart } from "@/context/CartContext";
import Link from "next/link";

export default function OrderSuccessPage() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");
  const shortId = orderId ? orderId.slice(-8).toUpperCase() : "XXXXXXXX";
  const { clearCart } = useCart();

  useEffect(() => {
    clearCart();
  }, []);

  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center animate-in fade-in zoom-in-95 duration-700">
      {/* Animated Checkmark */}
      <div className="relative w-32 h-32 mx-auto mb-8">
        <div className="absolute inset-0 rounded-full bg-green-900/30 animate-ping"></div>
        <div className="relative w-32 h-32 rounded-full bg-green-900/50 border-2 border-green-600 flex items-center justify-center shadow-[0_0_40px_rgba(22,163,74,0.4)]">
          <svg className="w-16 h-16 text-green-400 checkmark-draw" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5">
            <path d="M5 13l4 4L19 7" className="checkmark-path" />
          </svg>
        </div>
      </div>

      <h1 className="text-4xl font-black text-white mb-3">Order Placed Successfully!</h1>
      <p className="text-gray-400 text-lg mb-8">Thank you for your purchase. Your order is being processed.</p>

      <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 mb-8 text-left space-y-4">
        <div className="flex justify-between items-center py-3 border-b border-gray-800">
          <span className="text-gray-400 font-medium">Order ID</span>
          <span className="text-white font-black text-lg tracking-widest font-mono">#{shortId}</span>
        </div>
        <div className="flex justify-between items-center py-3 border-b border-gray-800">
          <span className="text-gray-400 font-medium">Payment Method</span>
          <div className="flex items-center">
            <span className="mr-2">💵</span>
            <span className="text-white font-bold">Cash on Delivery</span>
          </div>
        </div>
        <div className="flex justify-between items-center py-3">
          <span className="text-gray-400 font-medium">Order Status</span>
          <span className="bg-yellow-900/50 text-yellow-400 border border-yellow-800 font-bold text-sm rounded-full px-3 py-1">Pending</span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        {orderId && (
          <Link
            href={`/orders/${orderId}`}
            className="flex-1 sm:flex-none bg-teal-600 hover:bg-teal-500 text-white font-black py-4 px-8 rounded-xl transition-all shadow-[0_0_20px_rgba(20,184,166,0.3)] hover:shadow-[0_0_30px_rgba(20,184,166,0.5)] flex items-center justify-center"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path></svg>
            Track My Order
          </Link>
        )}
        <Link
          href="/shop"
          className="flex-1 sm:flex-none bg-gray-800 hover:bg-gray-700 text-white font-black py-4 px-8 rounded-xl transition-colors border border-gray-700 flex items-center justify-center"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
          Continue Shopping
        </Link>
      </div>

      <style jsx>{`
        .checkmark-path {
          stroke-dasharray: 30;
          stroke-dashoffset: 30;
          animation: draw 0.6s ease forwards 0.4s;
        }
        @keyframes draw {
          to { stroke-dashoffset: 0; }
        }
      `}</style>
    </div>
  );
}
