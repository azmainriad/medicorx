"use client";
import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function CheckoutClient({ user }) {
  const { cart, cartSubtotal, clearCart } = useCart();
  const router = useRouter();
  const [address, setAddress] = useState(user.address || "");
  const [phone, setPhone] = useState(user.phone || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (cart.length === 0 && !loading) {
    return (
      <div className="py-20 text-center">
        <h2 className="text-xl text-white mb-4">Cart is empty</h2>
        <Link href="/" className="text-teal-400 hover:underline">Go back to shop</Link>
      </div>
    );
  }

  const handlePlaceOrder = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cart, address, phone, totalAmount: cartSubtotal })
      });
      const data = await res.json();
      if (res.ok) {
        clearCart();
        router.push(`/checkout/success?orderId=${data.orderId}`);
      } else {
        setError(data.message || "Failed to place order.");
        setLoading(false);
      }
    } catch (err) {
      setError("An error occurred during checkout.");
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto animate-in fade-in duration-500">
      <h1 className="text-3xl font-bold text-white mb-8 border-l-4 border-teal-500 pl-4">Checkout</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-8">
          <div className="bg-gray-900 border border-gray-800 p-8 rounded-xl shadow-lg">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center">
              <svg className="w-5 h-5 mr-2 text-teal-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
              Delivery Details
            </h2>
            {error && <div className="text-red-400 bg-red-950/50 border border-red-900/50 p-4 rounded-lg mb-6 font-medium">{error}</div>}
            
            <div className="space-y-5">
              <div>
                <label className="block text-gray-400 text-sm mb-2 font-medium">Recipient Name</label>
                <input type="text" value={user.name} disabled className="w-full bg-gray-950 border border-gray-800 text-gray-500 rounded-lg p-3.5 cursor-not-allowed font-medium" />
              </div>
              <div>
                <label className="block text-gray-400 text-sm mb-2 font-medium">Contact Phone</label>
                <input type="text" value={phone} onChange={(e)=>setPhone(e.target.value)} required className="w-full bg-gray-950 border border-gray-700 text-white rounded-lg p-3.5 focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500 outline-none transition-all" />
              </div>
              <div>
                <label className="block text-gray-400 text-sm mb-2 font-medium">Full Delivery Address</label>
                <textarea rows="4" value={address} onChange={(e)=>setAddress(e.target.value)} required className="w-full bg-gray-950 border border-gray-700 text-white rounded-lg p-3.5 focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500 outline-none transition-all resize-none"></textarea>
              </div>
            </div>
          </div>
        </div>

        <div>
          <div className="bg-gray-900 border border-gray-800 p-8 rounded-xl shadow-lg sticky top-24">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center">
              <svg className="w-5 h-5 mr-2 text-teal-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"></path></svg>
              Order Summary
            </h2>
            
            <div className="space-y-4 mb-8 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar">
              {cart.map(item => (
                <div key={item.id} className="flex justify-between items-start border-b border-gray-800 pb-4">
                  <div className="flex-1 pr-4">
                    <div className="text-white font-bold leading-tight">{item.name}</div>
                    <div className="text-gray-500 text-xs mt-1">Qty: {item.quantity} × ৳{item.price.toFixed(2)}</div>
                  </div>
                  <div className="text-teal-400 font-extrabold whitespace-nowrap">৳{(item.price * item.quantity).toFixed(2)}</div>
                </div>
              ))}
            </div>
            
            <div className="bg-gray-950 p-5 rounded-xl border border-gray-800 mb-6">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-400">Subtotal</span>
                <span className="text-gray-300 font-medium">৳{cartSubtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center mb-4 pb-4 border-b border-gray-800">
                <span className="text-gray-400">Delivery Fee</span>
                <span className="text-emerald-400 font-medium">Free</span>
              </div>
              <div className="flex justify-between items-end">
                <span className="text-gray-300 text-lg font-bold">Total to Pay</span>
                <span className="text-4xl font-black text-white"><span className="text-teal-500 text-2xl mr-1">৳</span>{cartSubtotal.toFixed(2)}</span>
              </div>
            </div>

            <div className="mb-8 flex items-center justify-between p-4 bg-teal-500/10 border border-teal-500/20 rounded-xl">
              <div className="flex items-center">
                <svg className="w-6 h-6 text-teal-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                <span className="text-gray-300 font-medium">Payment Method</span>
              </div>
              <span className="text-teal-400 font-bold bg-teal-500/10 px-3 py-1 rounded-md">Cash on Delivery</span>
            </div>

            <button onClick={handlePlaceOrder} disabled={loading || !address || !phone} className="w-full bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-gray-950 font-black text-lg py-5 rounded-xl transition-all shadow-[0_0_20px_rgba(20,184,166,0.3)] disabled:opacity-50 disabled:shadow-none disabled:cursor-not-allowed transform hover:-translate-y-0.5">
              {loading ? "Processing Securely..." : "Confirm & Place Order"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
