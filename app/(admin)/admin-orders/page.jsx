"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

const TABS = ["All", "Pending", "Accepted", "Packed", "Delivered", "Cancelled"];

const STATUS_STYLES = {
  Pending:   "bg-yellow-900/50 text-yellow-400 border-yellow-800",
  Accepted:  "bg-blue-900/50 text-blue-400 border-blue-800",
  Packed:    "bg-purple-900/50 text-purple-400 border-purple-800",
  Delivered: "bg-green-900/50 text-green-400 border-green-800",
  Cancelled: "bg-red-900/50 text-red-400 border-red-800",
  Returned:  "bg-gray-700 text-gray-400 border-gray-600",
};

const PAYMENT_STYLES = {
  Pending: "text-yellow-400",
  Paid:    "text-green-400",
  Failed:  "text-red-400",
};

export default function AdminOrdersPage() {
  const [activeTab, setActiveTab] = useState("All");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchOrders = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams({ page });
    if (activeTab !== "All") params.set("status", activeTab);

    fetch(`/api/admin/orders?${params}`)
      .then(r => r.json())
      .then(data => {
        setOrders(data.orders || []);
        setTotal(data.total || 0);
        setTotalPages(data.pages || 1);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [activeTab, page]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const formatDate = (d) =>
    new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-white border-l-4 border-teal-500 pl-4">Order Management</h1>
          <p className="text-gray-400 text-sm mt-1 pl-5">{total} total orders</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex overflow-x-auto gap-1 mb-6 bg-gray-900 border border-gray-700 rounded-xl p-1">
        {TABS.map(tab => (
          <button
            key={tab}
            onClick={() => { setActiveTab(tab); setPage(1); }}
            className={`flex-shrink-0 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
              activeTab === tab
                ? "bg-teal-600 text-white shadow-[0_0_10px_rgba(20,184,166,0.3)]"
                : "text-gray-400 hover:text-white hover:bg-gray-800"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-gray-900 border border-gray-700 rounded-2xl overflow-hidden shadow-xl">
        {loading ? (
          <div className="flex justify-center items-center py-24">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-teal-500"></div>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-24">
            <p className="text-gray-500 text-lg">No orders found for this filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm min-w-[900px]">
              <thead className="bg-gray-950 border-b border-gray-800">
                <tr>
                  {["Order ID", "Customer", "Phone", "Date", "Total ৳", "Status", "Payment", "Actions"].map(h => (
                    <th key={h} className="px-5 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {orders.map(order => (
                  <tr
                    key={order._id}
                    className="hover:bg-gray-800/40 transition-colors cursor-pointer"
                    onClick={() => window.location.href = `/admin-orders/${order._id}`}
                  >
                    <td className="px-5 py-4">
                      <span className="font-mono text-white font-bold text-xs">
                        #{order._id.toString().slice(-8).toUpperCase()}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="text-white font-bold">{order.customerName || order.user?.name || "—"}</div>
                    </td>
                    <td className="px-5 py-4 text-gray-400">{order.customerPhone || "—"}</td>
                    <td className="px-5 py-4 text-gray-400 text-xs">{formatDate(order.orderDate)}</td>
                    <td className="px-5 py-4 text-teal-400 font-black">৳ {order.totalAmount?.toFixed(2)}</td>
                    <td className="px-5 py-4">
                      <span className={`text-xs font-bold border rounded-full px-2.5 py-1 ${STATUS_STYLES[order.status] || ""}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`text-xs font-bold ${PAYMENT_STYLES[order.paymentStatus] || "text-yellow-400"}`}>
                        COD
                      </span>
                    </td>
                    <td className="px-5 py-4" onClick={e => e.stopPropagation()}>
                      <Link
                        href={`/admin-orders/${order._id}`}
                        className="text-teal-400 hover:text-teal-300 font-bold text-sm transition-colors"
                      >
                        Manage →
                      </Link>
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
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
            className="px-4 py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-40 text-sm font-bold">
            ← Prev
          </button>
          <span className="text-gray-400 text-sm font-bold px-4">Page {page} of {totalPages}</span>
          <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
            className="px-4 py-2 bg-gray-900 border border-gray-700 text-gray-300 rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-40 text-sm font-bold">
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
