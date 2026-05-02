"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";

const STATUS_STYLES = {
  Pending:   "bg-yellow-900/50 text-yellow-400 border-yellow-800",
  Accepted:  "bg-blue-900/50 text-blue-400 border-blue-800",
  Packed:    "bg-purple-900/50 text-purple-400 border-purple-800",
  Delivered: "bg-green-900/50 text-green-400 border-green-800",
  Cancelled: "bg-red-900/50 text-red-400 border-red-800",
};

const CHART_COLORS = ["#14b8a6","#06b6d4","#8b5cf6","#f59e0b","#ef4444","#10b981","#f97316","#6366f1"];

// ── Build a complete day-by-day array for the current month up to today ─────
function buildMonthDays() {
  const now   = new Date();
  const year  = now.getFullYear();
  const month = now.getMonth();
  const today = now.getDate();
  const days  = [];
  for (let d = 1; d <= today; d++) {
    const dd = String(d).padStart(2, "0");
    const mm = String(month + 1).padStart(2, "0");
    days.push(`${year}-${mm}-${dd}`);
  }
  return days;
}

function StatCard({ label, value, icon, sub, accentColor }) {
  return (
    <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-28 h-28 rounded-full opacity-10 -mr-6 -mt-6" style={{ background: accentColor }}></div>
      <div className="text-3xl mb-3">{icon}</div>
      <div className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-1">{label}</div>
      <div className="text-2xl font-black text-white">{value}</div>
      {sub && <div className="text-gray-500 text-xs mt-1">{sub}</div>}
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-gray-800 border border-gray-700 rounded-xl p-3 shadow-xl text-sm">
        <p className="text-gray-400 mb-1 font-medium">{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }} className="font-black">
            {p.name}: {p.name === "Revenue" ? `৳ ${Number(p.value).toFixed(2)}` : p.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function AdminDashboardPage() {
  const [dashData,  setDashData]  = useState(null);
  const [salesData, setSalesData] = useState(null);
  const [loading,   setLoading]   = useState(true);

  useEffect(() => {
    // ── Compute dates fresh on every mount/navigation ────────────────────
    const now   = new Date();
    const from  = new Date(now.getFullYear(), now.getMonth(), 1)
                    .toISOString().split("T")[0];
    const to    = now.toISOString().split("T")[0];

    Promise.all([
      fetch("/api/admin/dashboard").then(r => r.json()),
      fetch(`/api/admin/reports/sales?from=${from}&to=${to}`).then(r => r.json()),
    ])
      .then(([dash, sales]) => {
        setDashData(dash);
        setSalesData(sales);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []); // runs fresh on every page visit

  const formatDate = (d) =>
    d ? new Date(d).toLocaleDateString("en-GB", { day:"numeric", month:"short", year:"numeric" }) : "N/A";

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 bg-gray-800 rounded w-48"></div>
        <div className="grid grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="h-32 bg-gray-800 rounded-2xl"></div>)}
        </div>
        <div className="h-72 bg-gray-800 rounded-2xl"></div>
      </div>
    );
  }

  const { stats, recentOrders, alerts } = dashData || {};

  // ── Zero-fill chart: every day from 1st to today gets an entry ──────────
  const allDays    = buildMonthDays();
  const salesByDay = Object.fromEntries(
    (salesData?.dailySales || []).map(d => [d._id, d])
  );
  const dailySalesChart = allDays.map(day => ({
    date:    day.slice(5),           // "MM-DD" for compact x-axis label
    Revenue: salesByDay[day]?.revenue ?? 0,
    Orders:  salesByDay[day]?.orders  ?? 0,
  }));

  const topMedsChart = (salesData?.topMedicines || []).slice(0, 8).map(m => ({
    name:         m.name?.slice(0, 14) || "Unknown",
    "Units Sold": m.unitsSold,
    Revenue:      m.revenue,
  }));

  const pieData = topMedsChart
    .filter(m => m["Units Sold"] > 0)
    .map((m, i) => ({ name: m.name, value: m["Units Sold"], fill: CHART_COLORS[i % CHART_COLORS.length] }));

  return (
    <div className="animate-in fade-in duration-500 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-white border-l-4 border-teal-500 pl-4">Dashboard</h1>
        <p className="text-gray-400 text-sm mt-1 pl-5">Welcome back, Admin. Here is today&apos;s overview.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Today's Orders"  value={stats?.todayOrders ?? 0}                              icon="📋" sub="New orders today"        accentColor="#14b8a6" />
        <StatCard label="Today's Revenue" value={`৳ ${(stats?.todayRevenue ?? 0).toFixed(2)}`}        icon="💰" sub="Excl. cancellations"     accentColor="#10b981" />
        <StatCard label="Month Revenue"   value={`৳ ${(stats?.monthRevenue ?? 0).toFixed(2)}`}        icon="📈" sub="This calendar month"     accentColor="#3b82f6" />
        <StatCard label="Pending Orders"  value={stats?.pendingCount ?? 0}                             icon="⏳" sub="Awaiting action"         accentColor="#f59e0b" />
      </div>

      {/* ── ALERTS ── */}
      {((alerts?.lowStock?.length > 0) || (alerts?.nearExpiry?.length > 0)) && (
        <div className="space-y-4">
          <h2 className="text-xl font-black text-white">⚠️ Alerts Requiring Attention</h2>
          {alerts?.lowStock?.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-red-400 uppercase tracking-wider mb-3">🔴 Low Stock ({alerts.lowStock.length})</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {alerts.lowStock.map(item => (
                  <Link key={item.inventoryId} href={`/medicines/${item.medicineId}/edit`}
                    className="bg-red-900/20 border border-red-800 rounded-xl p-4 hover:bg-red-900/40 transition-colors group">
                    <div className="text-white font-bold text-sm group-hover:text-red-300">{item.medicineName}</div>
                    <div className="text-red-400 text-xs mt-1">{item.quantity} units left</div>
                    <div className="text-gray-500 text-xs mt-1">Click to restock →</div>
                  </Link>
                ))}
              </div>
            </div>
          )}
          {alerts?.nearExpiry?.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-orange-400 uppercase tracking-wider mb-3">🟠 Near Expiry ({alerts.nearExpiry.length})</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {alerts.nearExpiry.map(item => (
                  <Link key={item.inventoryId} href={`/medicines/${item.medicineId}/edit`}
                    className="bg-orange-900/20 border border-orange-800 rounded-xl p-4 hover:bg-orange-900/40 transition-colors group">
                    <div className="text-white font-bold text-sm group-hover:text-orange-300">{item.medicineName}</div>
                    <div className="text-orange-400 text-xs mt-1">Expires: {formatDate(item.expiryDate)}</div>
                    <div className="text-gray-500 text-xs mt-1">{item.quantity} units</div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── CHARTS ROW 1: Revenue Line + Daily Orders Bar ── */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Revenue This Month */}
        <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6">
          <h2 className="text-lg font-black text-white mb-1">Revenue This Month</h2>
          <p className="text-gray-500 text-xs mb-4">Daily revenue — zero on days with no orders</p>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={dailySalesChart} margin={{ top:5, right:10, left:0, bottom:5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="date" tick={{ fill:"#9ca3af", fontSize:10 }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
              <YAxis tick={{ fill:"#9ca3af", fontSize:10 }} tickLine={false} axisLine={false} tickFormatter={v => `৳${v}`} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="Revenue" stroke="#14b8a6" strokeWidth={2.5}
                dot={{ fill:"#14b8a6", r:3 }} activeDot={{ r:5, fill:"#14b8a6" }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Daily Orders */}
        <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6">
          <h2 className="text-lg font-black text-white mb-1">Daily Orders</h2>
          <p className="text-gray-500 text-xs mb-4">Order count per day — updates automatically each day</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={dailySalesChart} margin={{ top:5, right:10, left:0, bottom:5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="date" tick={{ fill:"#9ca3af", fontSize:10 }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
              <YAxis tick={{ fill:"#9ca3af", fontSize:10 }} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="Orders" fill="#8b5cf6" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── CHARTS ROW 2: Top Medicines + Pie ── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Top Medicines */}
        <div className="xl:col-span-2 bg-gray-900 border border-gray-700 rounded-2xl p-6">
          <h2 className="text-lg font-black text-white mb-1">Top Medicines by Units Sold</h2>
          <p className="text-gray-500 text-xs mb-4">This month — based on completed orders</p>
          {topMedsChart.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-gray-500 text-sm">No sales this month yet.</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={topMedsChart} layout="vertical" margin={{ top:0, right:20, left:10, bottom:0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" horizontal={false} />
                <XAxis type="number" tick={{ fill:"#9ca3af", fontSize:10 }} tickLine={false} axisLine={false} allowDecimals={false} />
                <YAxis type="category" dataKey="name" tick={{ fill:"#d1d5db", fontSize:11 }} tickLine={false} axisLine={false} width={90} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="Units Sold" radius={[0,4,4,0]}>
                  {topMedsChart.map((_, idx) => (
                    <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Sales Distribution Pie */}
        <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6">
          <h2 className="text-lg font-black text-white mb-1">Sales Mix</h2>
          <p className="text-gray-500 text-xs mb-4">Units sold by medicine this month</p>
          {pieData.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-gray-500 text-sm">No data yet.</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} innerRadius={40}>
                  {pieData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize:10, color:"#9ca3af" }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* ── RECENT ORDERS (last 10) ── */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-black text-white">Recent Orders</h2>
            <p className="text-gray-500 text-xs mt-0.5">Last 10 orders · <Link href="/admin-orders" className="text-teal-400 hover:text-teal-300 font-bold">View all →</Link></p>
          </div>
        </div>
        <div className="bg-gray-900 border border-gray-700 rounded-2xl overflow-hidden">
          {!recentOrders?.length ? (
            <div className="text-center py-12 text-gray-500">No orders yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[700px]">
                <thead className="bg-gray-950 border-b border-gray-800">
                  <tr>
                    {["Order ID","Customer","Date","Total ৳","Status"].map(h => (
                      <th key={h} className="px-5 py-3 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {recentOrders.slice(0, 10).map(order => (
                    <tr key={order._id} className="hover:bg-gray-800/40 transition-colors cursor-pointer"
                      onClick={() => window.location.href = `/admin-orders/${order._id}`}>
                      <td className="px-5 py-3"><span className="font-mono text-white text-xs font-bold">#{order._id.toString().slice(-8).toUpperCase()}</span></td>
                      <td className="px-5 py-3 text-gray-300 font-medium">{order.customerName || "—"}</td>
                      <td className="px-5 py-3 text-gray-400 text-xs">{formatDate(order.orderDate)}</td>
                      <td className="px-5 py-3 text-teal-400 font-black">৳ {order.totalAmount?.toFixed(2)}</td>
                      <td className="px-5 py-3">
                        <span className={`text-xs font-bold border rounded-full px-2.5 py-1 ${STATUS_STYLES[order.status] || ""}`}>{order.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
