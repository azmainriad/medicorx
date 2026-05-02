"use client";

import { useState, useEffect } from "react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/Toast";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function CheckoutPage() {
  const { cart, grandTotal, clearCart } = useCart();
  const { user, isLoggedIn, loading } = useAuth();
  const addToast = useToast();
  const router = useRouter();

  const [formData, setFormData] = useState({
    customerName: "",
    customerPhone: "",
    customerAddress: "",
    specialInstructions: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && !isLoggedIn) {
      router.push("/login");
    }
    if (user) {
      setFormData((prev) => ({
        ...prev,
        customerName: user.name || "",
        customerPhone: user.phone || "",
        customerAddress: user.address || "",
      }));
    }
  }, [user, isLoggedIn, loading, router]);

  useEffect(() => {
    if (!loading && cart.length === 0) {
      router.push("/shop");
    }
  }, [cart, loading, router]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePlaceOrder = async () => {
    if (!formData.customerName || !formData.customerPhone || !formData.customerAddress) {
      addToast("Please fill in all delivery details", "error");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: formData.customerName,
          customerPhone: formData.customerPhone,
          customerAddress: formData.customerAddress,
          specialInstructions: formData.specialInstructions,
          items: cart.map((item) => ({
            medicineId: item.medicineId,
            quantity: item.quantity,
            price: item.price,
            subtotal: item.price * item.quantity,
          })),
          totalAmount: grandTotal,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Order failed");

      clearCart();
      router.push(`/order-success?orderId=${data.orderId}`);
    } catch (err) {
      addToast(err.message, "error");
      setIsSubmitting(false);
    }
  };

  if (loading || !isLoggedIn) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-in fade-in duration-500">
      <h1 className="text-3xl font-black text-white mb-8 border-l-4 border-teal-500 pl-4">Checkout</h1>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Left — Delivery Details */}
        <div className="flex-1">
          <div className="bg-gray-900 rounded-xl p-6 border border-gray-700">
            <h2 className="text-xl font-black text-white mb-6 flex items-center">
              <span className="w-7 h-7 rounded-full bg-teal-600 text-white flex items-center justify-center text-sm font-black mr-3">1</span>
              Delivery Details
            </h2>

            <div className="space-y-5">
              <div>
                <label className="block text-gray-300 text-sm font-bold mb-2">Full Name <span className="text-red-400">*</span></label>
                <input
                  type="text"
                  name="customerName"
                  value={formData.customerName}
                  onChange={handleChange}
                  required
                  className="w-full bg-gray-950 border border-gray-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-colors"
                  placeholder="Your full name"
                />
              </div>

              <div>
                <label className="block text-gray-300 text-sm font-bold mb-2">Phone Number <span className="text-red-400">*</span></label>
                <input
                  type="tel"
                  name="customerPhone"
                  value={formData.customerPhone}
                  onChange={handleChange}
                  required
                  className="w-full bg-gray-950 border border-gray-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-colors"
                  placeholder="017xxxxxxxx"
                />
              </div>

              <div>
                <label className="block text-gray-300 text-sm font-bold mb-2">Delivery Address <span className="text-red-400">*</span></label>
                <textarea
                  name="customerAddress"
                  value={formData.customerAddress}
                  onChange={handleChange}
                  required
                  rows="3"
                  className="w-full bg-gray-950 border border-gray-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-colors resize-none"
                  placeholder="Full delivery address..."
                ></textarea>
              </div>

              <div>
                <label className="block text-gray-300 text-sm font-bold mb-2">Special Instructions <span className="text-gray-500 font-normal">(Optional)</span></label>
                <textarea
                  name="specialInstructions"
                  value={formData.specialInstructions}
                  onChange={handleChange}
                  rows="2"
                  className="w-full bg-gray-950 border border-gray-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-colors resize-none"
                  placeholder="e.g. Ring the bell twice, leave at door..."
                ></textarea>
              </div>
            </div>
          </div>
        </div>

        {/* Right — Order Summary */}
        <div className="w-full lg:w-[440px] shrink-0">
          <div className="bg-gray-900 rounded-xl p-6 border border-gray-700 sticky top-24">
            <h2 className="text-xl font-black text-white mb-6 flex items-center">
              <span className="w-7 h-7 rounded-full bg-teal-600 text-white flex items-center justify-center text-sm font-black mr-3">2</span>
              Order Summary
            </h2>

            <div className="space-y-3 mb-5">
              {cart.map((item) => (
                <div key={item.medicineId} className="flex justify-between items-start text-sm bg-gray-950 rounded-lg px-3 py-2.5 border border-gray-800">
                  <div>
                    <div className="text-white font-bold">{item.name}</div>
                    <div className="text-gray-500 text-xs">{item.quantity} × ৳ {item.price.toFixed(2)}</div>
                  </div>
                  <div className="text-teal-400 font-black shrink-0 ml-4">৳ {(item.price * item.quantity).toFixed(2)}</div>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-700 pt-4 mb-5">
              <div className="flex justify-between items-center">
                <span className="text-white font-black text-xl">Grand Total</span>
                <span className="text-teal-400 font-black text-3xl">৳ {grandTotal.toFixed(2)}</span>
              </div>
            </div>

            <div className="flex items-center justify-center bg-gray-950 border border-gray-800 rounded-xl py-3 px-4 mb-6">
              <span className="text-2xl mr-2">💵</span>
              <div>
                <div className="text-white font-bold text-sm">Cash on Delivery</div>
                <div className="text-gray-500 text-xs">Pay when your order arrives</div>
              </div>
            </div>

            <button
              onClick={handlePlaceOrder}
              disabled={isSubmitting}
              className="w-full bg-teal-600 hover:bg-teal-500 text-white font-black py-4 rounded-xl transition-all shadow-[0_0_20px_rgba(20,184,166,0.3)] hover:shadow-[0_0_30px_rgba(20,184,166,0.5)] flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <svg className="animate-spin h-5 w-5 mr-3" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  Placing Order...
                </>
              ) : (
                "Place Order →"
              )}
            </button>

            <p className="text-center text-xs text-gray-500 mt-4">
              By placing your order, you agree to pay on delivery.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
