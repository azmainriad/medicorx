"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function OrderDetailPage() {
  const params = useParams();
  const { isLoggedIn, loading } = useAuth();
  const [data, setData] = useState(null);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!isLoggedIn) return;
    fetch(`/api/orders/${params.id}`)
      .then((r) => r.json())
      .then(setData)
      .catch(console.error)
      .finally(() => setFetching(false));
  }, [params.id, isLoggedIn]);

  if (loading || fetching) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500"></div>
      </div>
    );
  }

  if (!data) return <div className="text-center text-gray-400 py-20">Order not found.</div>;

  const { order, items, transaction } = data;
  const STATUSES = ["Pending", "Accepted", "Packed", "Delivered"];
  const activeIdx = STATUSES.indexOf(order.status);
  const isCancelled = ["Cancelled", "Returned"].includes(order.status);

  const STATUS_STYLES = {
    Pending: "bg-yellow-900/50 text-yellow-400 border-yellow-800",
    Accepted: "bg-blue-900/50 text-blue-400 border-blue-800",
    Packed: "bg-purple-900/50 text-purple-400 border-purple-800",
    Delivered: "bg-green-900/50 text-green-400 border-green-800",
    Cancelled: "bg-red-900/50 text-red-400 border-red-800",
    Returned: "bg-gray-700 text-gray-400 border-gray-600",
  };

  const formatDate = (d) =>
    d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "N/A";

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between mb-8 gap-4">
        <div>
          <a href="/orders" className="text-teal-400 hover:text-teal-300 text-sm font-bold mb-2 inline-flex items-center">
            ← My Orders
          </a>
          <h1 className="text-3xl font-black text-white">
            Order <span className="font-mono text-teal-400">#{order._id.toString().slice(-8).toUpperCase()}</span>
          </h1>
          <p className="text-gray-400 text-sm mt-1">Placed on {formatDate(order.orderDate)}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className={`text-sm font-bold border rounded-full px-4 py-1.5 ${STATUS_STYLES[order.status] || ""}`}>
            {order.status}
          </span>
          <a href={`/orders/${order._id}/invoice`} target="_blank"
            className="bg-gray-800 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition-colors text-sm border border-gray-700">
            Print Invoice
          </a>
        </div>
      </div>

      {/* Timeline */}
      {!isCancelled && (
        <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 mb-6">
          <h2 className="text-lg font-bold text-white mb-6">Order Progress</h2>
          <div className="flex items-center">
            {STATUSES.map((status, idx) => {
              const done = idx <= activeIdx;
              const active = idx === activeIdx;
              return (
                <div key={status} className="flex-1 flex items-center">
                  <div className="flex flex-col items-center">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 font-bold text-sm ${
                      done ? "bg-teal-600 border-teal-500 text-white shadow-[0_0_15px_rgba(20,184,166,0.4)]" : "bg-gray-800 border-gray-700 text-gray-600"
                    } ${active ? "ring-4 ring-teal-500/30" : ""}`}>
                      {done && !active ? "✓" : idx + 1}
                    </div>
                    <span className={`text-xs mt-2 font-bold whitespace-nowrap ${done ? "text-teal-400" : "text-gray-600"}`}>
                      {status}
                    </span>
                  </div>
                  {idx < STATUSES.length - 1 && (
                    <div className={`flex-1 h-0.5 mx-2 ${idx < activeIdx ? "bg-teal-600" : "bg-gray-800"}`}></div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-gray-900 border border-gray-700 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-800">
              <h2 className="text-lg font-bold text-white">Order Items</h2>
            </div>
            {items.map((item) => (
              <div key={item._id} className="px-6 py-4 flex justify-between items-center border-b border-gray-800">
                <div>
                  <div className="text-white font-bold">{item.medicineId?.name || "Medicine"}</div>
                  <div className="text-gray-400 text-sm">{item.quantity} × ৳ {item.price?.toFixed(2)}</div>
                </div>
                <div className="text-teal-400 font-black">৳ {item.subtotal?.toFixed(2)}</div>
              </div>
            ))}
            <div className="px-6 py-4 bg-gray-950 flex justify-between">
              <span className="text-white font-black text-lg">Grand Total</span>
              <span className="text-teal-400 font-black text-2xl">৳ {order.totalAmount?.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-5">
            <h2 className="text-base font-bold text-white mb-4">Delivery Info</h2>
            <div className="space-y-3 text-sm">
              <div><span className="text-gray-500 text-xs uppercase">Name</span><div className="text-white">{order.customerName}</div></div>
              <div><span className="text-gray-500 text-xs uppercase">Phone</span><div className="text-white">{order.customerPhone}</div></div>
              <div><span className="text-gray-500 text-xs uppercase">Address</span><div className="text-white">{order.customerAddress}</div></div>
              {order.specialInstructions && (
                <div><span className="text-gray-500 text-xs uppercase">Instructions</span><div className="text-white">{order.specialInstructions}</div></div>
              )}
            </div>
          </div>
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-5">
            <h2 className="text-base font-bold text-white mb-3">Payment</h2>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-400">Method</span>
              <span className="text-white">💵 {transaction?.paymentMethod || "COD"}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Status</span>
              <span className={`font-bold ${transaction?.paymentStatus === "Paid" ? "text-green-400" : "text-yellow-400"}`}>
                {transaction?.paymentStatus || "Pending"}
              </span>
            </div>
          </div>
          {order.status === "Pending" && (
            <a href={`/api/orders/${order._id}/cancel`} className="block w-full text-center bg-red-900/30 hover:bg-red-800 text-red-400 hover:text-white font-bold py-3 rounded-xl transition-colors border border-red-800">
              Cancel Order
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
