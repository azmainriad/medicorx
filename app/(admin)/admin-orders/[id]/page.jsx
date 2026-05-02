"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { useToast } from "@/components/Toast";
import Link from "next/link";

const STATUS_ORDER = ["Pending", "Accepted", "Packed", "Delivered"];
const STATUS_OPTIONS = ["Accepted", "Packed", "Delivered", "Cancelled", "Returned"];
const STATUS_STYLES = {
  Pending: "bg-yellow-900/50 text-yellow-400 border-yellow-800",
  Accepted: "bg-blue-900/50 text-blue-400 border-blue-800",
  Packed: "bg-purple-900/50 text-purple-400 border-purple-800",
  Delivered: "bg-green-900/50 text-green-400 border-green-800",
  Cancelled: "bg-red-900/50 text-red-400 border-red-800",
  Returned: "bg-gray-700 text-gray-400 border-gray-600",
};

export default function AdminOrderDetailPage() {
  const params = useParams();
  const addToast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [updatingPayment, setUpdatingPayment] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("");

  useEffect(() => {
    fetch(`/api/admin/orders/${params.id}`)
      .then(r => r.json())
      .then(d => { setData(d); setSelectedStatus(d.order?.status || ""); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [params.id]);

  const handleStatusUpdate = async () => {
    if (!selectedStatus || selectedStatus === data.order.status) return;
    setUpdatingStatus(true);
    try {
      const res = await fetch(`/api/admin/orders/${params.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: selectedStatus }),
      });
      if (!res.ok) throw new Error("Update failed");
      setData(prev => ({ ...prev, order: { ...prev.order, status: selectedStatus } }));
      addToast(`Status updated to ${selectedStatus}`, "success");
    } catch (err) {
      addToast(err.message, "error");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleMarkPaid = async () => {
    setUpdatingPayment(true);
    try {
      const res = await fetch(`/api/admin/orders/${params.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentStatus: "Paid" }),
      });
      if (!res.ok) throw new Error("Failed");
      setData(prev => ({ ...prev, transaction: { ...prev.transaction, paymentStatus: "Paid" } }));
      addToast("Marked as Paid", "success");
    } catch (err) {
      addToast(err.message, "error");
    } finally {
      setUpdatingPayment(false);
    }
  };

  const formatDate = (d) =>
    d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "N/A";

  if (loading) return <div className="flex justify-center items-center min-h-[60vh]"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500"></div></div>;
  if (!data) return <div className="text-center py-20 text-gray-400">Order not found.</div>;

  const { order, items, transaction, user } = data;
  const activeIdx = STATUS_ORDER.indexOf(order.status);
  const isCancelled = ["Cancelled", "Returned"].includes(order.status);
  const allowedNext = STATUS_OPTIONS.filter(s => {
    if (isCancelled) return false;
    if (s === "Cancelled" || s === "Returned") return true;
    return STATUS_ORDER.indexOf(s) > STATUS_ORDER.indexOf(order.status);
  });

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
        <div>
          <Link href="/admin-orders" className="text-teal-400 hover:text-teal-300 text-sm font-bold inline-flex items-center mb-2">← Orders</Link>
          <h1 className="text-3xl font-black text-white">Order <span className="font-mono text-teal-400">#{order._id.toString().slice(-8).toUpperCase()}</span></h1>
          <p className="text-gray-400 text-sm mt-1">{formatDate(order.orderDate)}</p>
        </div>
        <div className="flex gap-3 items-center">
          <span className={`text-sm font-bold border rounded-full px-4 py-1.5 ${STATUS_STYLES[order.status] || ""}`}>{order.status}</span>
          <Link href={`/admin/orders/${order._id}/invoice`} target="_blank" className="bg-gray-800 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition-colors text-sm border border-gray-700">🖨 Invoice</Link>
        </div>
      </div>

      {/* Timeline */}
      {!isCancelled && (
        <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 mb-6">
          <div className="flex items-center">
            {STATUS_ORDER.map((s, idx) => {
              const done = idx <= activeIdx;
              const active = idx === activeIdx;
              return (
                <div key={s} className="flex-1 flex items-center">
                  <div className="flex flex-col items-center">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 font-bold text-sm ${done ? "bg-teal-600 border-teal-500 text-white" : "bg-gray-800 border-gray-700 text-gray-600"} ${active ? "ring-4 ring-teal-500/30" : ""}`}>
                      {done && !active ? "✓" : idx + 1}
                    </div>
                    <span className={`text-xs mt-2 font-bold ${done ? "text-teal-400" : "text-gray-600"}`}>{s}</span>
                  </div>
                  {idx < STATUS_ORDER.length - 1 && <div className={`flex-1 h-0.5 mx-2 ${idx < activeIdx ? "bg-teal-600" : "bg-gray-800"}`}></div>}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-gray-900 border border-gray-700 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-800"><h2 className="text-lg font-bold text-white">Order Items</h2></div>
            <table className="w-full text-sm">
              <thead className="bg-gray-950 border-b border-gray-800">
                <tr>
                  <th className="px-6 py-3 text-left text-xs text-gray-400 uppercase">Medicine</th>
                  <th className="px-6 py-3 text-center text-xs text-gray-400 uppercase">Qty</th>
                  <th className="px-6 py-3 text-right text-xs text-gray-400 uppercase">Price</th>
                  <th className="px-6 py-3 text-right text-xs text-gray-400 uppercase">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {items?.map(item => (
                  <tr key={item._id}>
                    <td className="px-6 py-4"><div className="text-white font-bold">{item.medicineId?.name || "Medicine"}</div><div className="text-gray-500 text-xs">{item.medicineId?.genericName}</div></td>
                    <td className="px-6 py-4 text-center text-gray-300">{item.quantity}</td>
                    <td className="px-6 py-4 text-right text-gray-300">৳ {item.price?.toFixed(2)}</td>
                    <td className="px-6 py-4 text-right text-teal-400 font-black">৳ {item.subtotal?.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t border-gray-700 bg-gray-950">
                <tr>
                  <td colSpan="3" className="px-6 py-4 text-right text-white font-black text-lg">Grand Total</td>
                  <td className="px-6 py-4 text-right text-teal-400 font-black text-2xl">৳ {order.totalAmount?.toFixed(2)}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6">
            <h2 className="text-lg font-bold text-white mb-4">Customer Info</h2>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-gray-500 text-xs uppercase block">Name</span><span className="text-white">{order.customerName}</span></div>
              <div><span className="text-gray-500 text-xs uppercase block">Phone</span><span className="text-white">{order.customerPhone}</span></div>
              <div className="col-span-2"><span className="text-gray-500 text-xs uppercase block">Address</span><span className="text-white">{order.customerAddress}</span></div>
              {order.specialInstructions && <div className="col-span-2"><span className="text-gray-500 text-xs uppercase block">Instructions</span><span className="text-white">{order.specialInstructions}</span></div>}
              {user && <div><span className="text-gray-500 text-xs uppercase block">Email</span><span className="text-gray-300 text-xs">{user.email}</span></div>}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-5">
            <h2 className="text-base font-bold text-white mb-4">Update Status</h2>
            {isCancelled ? (
              <p className="text-gray-500 text-sm">Order is {order.status.toLowerCase()}.</p>
            ) : (
              <>
                <select value={selectedStatus} onChange={e => setSelectedStatus(e.target.value)} className="w-full bg-gray-950 border border-gray-700 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-teal-500 text-sm mb-3">
                  <option value={order.status}>{order.status} (current)</option>
                  {allowedNext.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <button onClick={handleStatusUpdate} disabled={updatingStatus || selectedStatus === order.status} className="w-full bg-teal-600 hover:bg-teal-500 text-white font-bold py-2.5 rounded-xl transition-colors disabled:opacity-50">
                  {updatingStatus ? "Updating..." : "Update Status"}
                </button>
              </>
            )}
          </div>

          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-5">
            <h2 className="text-base font-bold text-white mb-3">Payment</h2>
            <div className="space-y-2 text-sm mb-4">
              <div className="flex justify-between"><span className="text-gray-400">Method</span><span className="text-white">💵 {transaction?.paymentMethod || "COD"}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Status</span><span className={`font-black ${transaction?.paymentStatus === "Paid" ? "text-green-400" : "text-yellow-400"}`}>{transaction?.paymentStatus || "Pending"}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Amount</span><span className="text-teal-400 font-black">৳ {order.totalAmount?.toFixed(2)}</span></div>
            </div>
            {transaction?.paymentStatus !== "Paid" && (
              <button onClick={handleMarkPaid} disabled={updatingPayment} className="w-full bg-green-700 hover:bg-green-600 text-white font-bold py-2.5 rounded-xl transition-colors disabled:opacity-50">
                {updatingPayment ? "Updating..." : "✓ Mark as Paid"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
