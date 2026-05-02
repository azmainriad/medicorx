"use client";

import { useState, useEffect } from "react";
import {
  LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell
} from "recharts";

export default function AdminReportsPage() {
  const now = new Date();
  const defaultFrom = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split("T")[0];
  const defaultTo = now.toISOString().split("T")[0];

  const [from, setFrom] = useState(defaultFrom);
  const [to, setTo] = useState(defaultTo);
  const [salesData, setSalesData] = useState(null);
  const [inventoryData, setInventoryData] = useState([]);
  const [loadingSales, setLoadingSales] = useState(true);
  const [loadingInv, setLoadingInv] = useState(true);
  const [sortInv, setSortInv] = useState("name");

  const fetchSales = () => {
    setLoadingSales(true);
    fetch(`/api/admin/reports/sales?from=${from}&to=${to}`)
      .then(r => r.json())
      .then(setSalesData)
      .catch(console.error)
      .finally(() => setLoadingSales(false));
  };

  const fetchInventory = () => {
    setLoadingInv(true);
    fetch(`/api/admin/reports/inventory?sort=${sortInv}`)
      .then(r => r.json())
      .then(d => setInventoryData(Array.isArray(d) ? d : []))
      .catch(console.error)
      .finally(() => setLoadingInv(false));
  };

  useEffect(() => { fetchSales(); }, [from, to]);
  useEffect(() => { fetchInventory(); }, [sortInv]);

  const formatDate = (d) => d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "N/A";

  const DAYS_60 = 60 * 24 * 60 * 60 * 1000;
  const now_ts = Date.now();

  return (
    <div className="animate-in fade-in duration-500 space-y-8">
      <h1 className="text-3xl font-black text-white border-l-4 border-teal-500 pl-4">Reports</h1>

      {/* Date Range */}
      <div className="bg-gray-900 border border-gray-700 rounded-2xl p-5 flex flex-wrap items-end gap-4">
        <div>
          <label className="block text-gray-400 text-xs font-bold uppercase tracking-wider mb-1.5">From</label>
          <input type="date" value={from} onChange={e => setFrom(e.target.value)} className="bg-gray-950 border border-gray-700 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-teal-500 text-sm [color-scheme:dark]" />
        </div>
        <div>
          <label className="block text-gray-400 text-xs font-bold uppercase tracking-wider mb-1.5">To</label>
          <input type="date" value={to} onChange={e => setTo(e.target.value)} className="bg-gray-950 border border-gray-700 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-teal-500 text-sm [color-scheme:dark]" />
        </div>
        <button onClick={fetchSales} className="bg-teal-600 hover:bg-teal-500 text-white font-bold px-5 py-2.5 rounded-xl transition-colors">Apply</button>
        <button onClick={() => window.print()} className="bg-gray-800 hover:bg-gray-700 text-white font-bold px-5 py-2.5 rounded-xl transition-colors border border-gray-700">🖨 Print All</button>
      </div>

      {/* Sales Summary */}
      {loadingSales ? (
        <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-teal-500"></div></div>
      ) : salesData && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: "Total Orders", value: salesData.summary?.totalOrders || 0 },
              { label: "Total Revenue", value: `৳ ${(salesData.summary?.totalRevenue || 0).toFixed(2)}` },
              { label: "Avg Order Value", value: `৳ ${(salesData.summary?.avgOrder || 0).toFixed(2)}` },
            ].map(s => (
              <div key={s.label} className="bg-gray-900 border border-gray-700 rounded-2xl p-6 text-center">
                <div className="text-gray-400 text-sm font-bold uppercase tracking-wider mb-2">{s.label}</div>
                <div className="text-3xl font-black text-teal-400">{s.value}</div>
              </div>
            ))}
          </div>

          {/* ── CHARTS ── */}
          {salesData.dailySales?.length > 0 && (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6">
                <h2 className="text-lg font-bold text-white mb-4">Revenue Trend</h2>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={salesData.dailySales.map(d => ({ date: d._id, Revenue: d.revenue, Orders: d.orders }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="date" tick={{ fill: "#9ca3af", fontSize: 10 }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fill: "#9ca3af", fontSize: 10 }} tickLine={false} axisLine={false} tickFormatter={v => `৳${v}`} />
                    <Tooltip contentStyle={{ background: "#1f2937", border: "1px solid #374151", borderRadius: "8px", color: "#f9fafb" }} />
                    <Line type="monotone" dataKey="Revenue" stroke="#14b8a6" strokeWidth={2.5} dot={{ r: 3, fill: "#14b8a6" }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6">
                <h2 className="text-lg font-bold text-white mb-4">Daily Order Count</h2>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={salesData.dailySales.map(d => ({ date: d._id, Orders: d.orders }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="date" tick={{ fill: "#9ca3af", fontSize: 10 }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fill: "#9ca3af", fontSize: 10 }} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip contentStyle={{ background: "#1f2937", border: "1px solid #374151", borderRadius: "8px", color: "#f9fafb" }} />
                    <Bar dataKey="Orders" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Daily Sales Table */}
          <div className="bg-gray-900 border border-gray-700 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-800 flex justify-between items-center">
              <h2 className="text-lg font-bold text-white">Daily Sales</h2>
              <button onClick={() => window.print()} className="text-teal-400 hover:text-teal-300 text-sm font-bold">🖨 Print</button>
            </div>
            {!salesData.dailySales?.length ? (
              <div className="text-center py-10 text-gray-500">No sales data for this period.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-950 border-b border-gray-800">
                    <tr>
                      <th className="px-5 py-3 text-left text-xs text-gray-400 uppercase">Date</th>
                      <th className="px-5 py-3 text-center text-xs text-gray-400 uppercase">Orders</th>
                      <th className="px-5 py-3 text-right text-xs text-gray-400 uppercase">Revenue ৳</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    {salesData.dailySales.map(day => (
                      <tr key={day._id} className="hover:bg-gray-800/30">
                        <td className="px-5 py-3 text-white font-medium">{day._id}</td>
                        <td className="px-5 py-3 text-center text-gray-300">{day.orders}</td>
                        <td className="px-5 py-3 text-right text-teal-400 font-black">৳ {day.revenue.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Top Medicines */}
          {salesData.topMedicines?.length > 0 && (
            <div className="bg-gray-900 border border-gray-700 rounded-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-800 flex justify-between items-center">
                <h2 className="text-lg font-bold text-white">Top 10 Medicines (by units sold)</h2>
                <button onClick={() => window.print()} className="text-teal-400 hover:text-teal-300 text-sm font-bold">🖨 Print</button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-950 border-b border-gray-800">
                    <tr>
                      <th className="px-5 py-3 text-left text-xs text-gray-400 uppercase">#</th>
                      <th className="px-5 py-3 text-left text-xs text-gray-400 uppercase">Medicine</th>
                      <th className="px-5 py-3 text-center text-xs text-gray-400 uppercase">Units Sold</th>
                      <th className="px-5 py-3 text-right text-xs text-gray-400 uppercase">Revenue ৳</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    {salesData.topMedicines.map((med, idx) => (
                      <tr key={med._id} className="hover:bg-gray-800/30">
                        <td className="px-5 py-3">
                          <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black ${idx < 3 ? "bg-teal-600 text-white" : "bg-gray-800 text-gray-400"}`}>{idx + 1}</span>
                        </td>
                        <td className="px-5 py-3"><div className="text-white font-bold">{med.name || "—"}</div><div className="text-gray-500 text-xs">{med.genericName}</div></td>
                        <td className="px-5 py-3 text-center text-white font-bold">{med.unitsSold}</td>
                        <td className="px-5 py-3 text-right text-teal-400 font-black">৳ {med.revenue?.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* Inventory Table */}
      <div className="bg-gray-900 border border-gray-700 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-800 flex flex-wrap justify-between items-center gap-3">
          <h2 className="text-lg font-bold text-white">Full Inventory Report</h2>
          <div className="flex gap-2 items-center">
            <select value={sortInv} onChange={e => setSortInv(e.target.value)} className="bg-gray-950 border border-gray-700 text-white rounded-lg px-3 py-1.5 text-xs focus:outline-none">
              <option value="name">Sort: Name</option>
              <option value="stock">Sort: Stock (asc)</option>
              <option value="expiry">Sort: Expiry (soonest)</option>
            </select>
            <button onClick={() => window.print()} className="text-teal-400 hover:text-teal-300 text-sm font-bold">🖨 Print</button>
          </div>
        </div>
        {loadingInv ? (
          <div className="flex justify-center py-10"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-500"></div></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[900px]">
              <thead className="bg-gray-950 border-b border-gray-800">
                <tr>
                  {["Medicine", "Category", "Batch", "Expiry", "Stock", "Sell ৳", "Buy ৳", "Status"].map(h => (
                    <th key={h} className="px-5 py-3 text-left text-xs text-gray-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {inventoryData.map(item => {
                  const exp = item.expiryDate ? new Date(item.expiryDate).getTime() : null;
                  const expired = exp && exp < now_ts;
                  const nearExpiry = exp && !expired && exp - now_ts < DAYS_60;
                  const outOfStock = item.quantity <= 0;
                  const lowStock = !outOfStock && item.quantity < 20;
                  return (
                    <tr key={item._id} className="hover:bg-gray-800/30">
                      <td className="px-5 py-3"><div className="text-white font-bold">{item.medicineName}</div><div className="text-gray-500 text-xs">{item.genericName}</div></td>
                      <td className="px-5 py-3"><span className="bg-teal-900/50 text-teal-300 text-xs rounded-full px-2 py-0.5">{item.categoryName || "—"}</span></td>
                      <td className="px-5 py-3 text-gray-400 text-xs font-mono">{item.batchNo || "—"}</td>
                      <td className="px-5 py-3">
                        <span className={expired ? "text-red-400" : nearExpiry ? "text-orange-400" : "text-gray-300"}>
                          {formatDate(item.expiryDate)} {nearExpiry && !expired ? "⚠️" : ""}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-white font-bold">{item.quantity}</td>
                      <td className="px-5 py-3 text-teal-400 font-black">৳ {item.sellingPrice?.toFixed(2)}</td>
                      <td className="px-5 py-3 text-gray-400">৳ {item.purchasePrice?.toFixed(2)}</td>
                      <td className="px-5 py-3">
                        <span className={`text-xs font-bold border rounded-full px-2.5 py-1 ${
                          expired ? "bg-red-900/50 text-red-400 border-red-800" :
                          outOfStock ? "bg-red-900/50 text-red-400 border-red-800" :
                          lowStock ? "bg-yellow-900/50 text-yellow-400 border-yellow-800" :
                          "bg-green-900/50 text-green-400 border-green-800"
                        }`}>
                          {expired ? "Expired" : outOfStock ? "Out of Stock" : lowStock ? "Low Stock" : "In Stock"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
