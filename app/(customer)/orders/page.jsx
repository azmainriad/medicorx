"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import Link from "next/link";

const STATUS_STYLES = {
  Pending:   "bg-yellow-900/50 text-yellow-400 border-yellow-800",
  Accepted:  "bg-blue-900/50 text-blue-400 border-blue-800",
  Packed:    "bg-purple-900/50 text-purple-400 border-purple-800",
  Delivered: "bg-green-900/50 text-green-400 border-green-800",
  Cancelled: "bg-red-900/50 text-red-400 border-red-800",
  Returned:  "bg-gray-700 text-gray-400 border-gray-600",
};

export default function OrdersPage() {
  const { isLoggedIn, loading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!loading && !isLoggedIn) router.push("/login");
  }, [isLoggedIn, loading, router]);

  useEffect(() => {
    if (!isLoggedIn) return;
    fetch("/api/orders")
      .then((r) => r.json())
      .then((data) => setOrders(Array.isArray(data) ? data : []))
      .catch(console.error)
      .finally(() => setFetching(false));
  }, [isLoggedIn]);

  if (loading || fetching) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500"></div>
      </div>
    );
  }

  const formatDate = (d) =>
    new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-in fade-in duration-500">
      <h1 className="text-3xl font-black text-white mb-8 border-l-4 border-teal-500 pl-4">My Orders</h1>

      {orders.length === 0 ? (
        <div className="bg-gray-900 border border-gray-700 rounded-2xl p-16 text-center">
          <div className="w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-10 h-10 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">No orders yet</h2>
          <p className="text-gray-400 mb-6">You haven&apos;t placed any orders with us.</p>
          <Link href="/shop" className="bg-teal-600 hover:bg-teal-500 text-white font-bold py-3 px-8 rounded-xl transition-colors shadow-[0_0_15px_rgba(20,184,166,0.3)] inline-block">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="bg-gray-900 border border-gray-700 rounded-2xl overflow-hidden shadow-xl">
          <table className="w-full text-left">
            <thead className="bg-gray-950 border-b border-gray-800">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Order ID</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Total</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {orders.map((order) => (
                <tr key={order._id} className="hover:bg-gray-800/40 transition-colors">
                  <td className="px-6 py-4">
                    <span className="text-white font-bold font-mono text-sm">#{order._id.toString().slice(-8).toUpperCase()}</span>
                  </td>
                  <td className="px-6 py-4 text-gray-300 text-sm">{formatDate(order.orderDate)}</td>
                  <td className="px-6 py-4 text-teal-400 font-black">৳ {order.totalAmount?.toFixed(2) || "0.00"}</td>
                  <td className="px-6 py-4">
                    <span className={`text-xs font-bold border rounded-full px-3 py-1 ${STATUS_STYLES[order.status] || STATUS_STYLES.Pending}`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/orders/${order._id}`}
                        className="text-teal-400 hover:text-teal-300 text-sm font-bold transition-colors"
                      >
                        View Details
                      </Link>
                      <Link
                        href={`/orders/${order._id}/invoice`}
                        className="text-gray-400 hover:text-white text-sm font-bold transition-colors"
                        target="_blank"
                      >
                        Print Invoice
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
