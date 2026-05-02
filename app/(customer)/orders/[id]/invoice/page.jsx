"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";

export default function InvoicePage() {
  const params = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/orders/${params.id}`)
      .then((r) => r.json())
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [params.id]);

  useEffect(() => {
    if (data) setTimeout(() => window.print(), 600);
  }, [data]);

  const formatDate = (d) =>
    d ? new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" }) : "N/A";

  if (loading) {
    return <div className="flex justify-center items-center min-h-screen bg-gray-950">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500"></div>
    </div>;
  }
  if (!data) return <div className="text-center py-20 text-gray-400">Order not found</div>;

  const { order, items, transaction } = data;
  const shortId = order._id.toString().slice(-8).toUpperCase();
  const invoiceNo = `INV-${new Date(order.orderDate).getFullYear()}-${shortId}`;

  return (
    <>
      <style jsx global>{`
        @page { size: A4; margin: 20mm; }
        @media print {
          body { background: white !important; color: black !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .no-print { display: none !important; }
          .invoice-wrapper { box-shadow: none !important; }
          * { color-adjust: exact !important; }
        }
        body { font-family: 'Segoe UI', Arial, sans-serif; }
      `}</style>

      {/* Print button — hidden when printing */}
      <div className="no-print bg-gray-950 py-4 px-8 flex justify-between items-center border-b border-gray-800">
        <a href={`/orders/${order._id}`} className="text-teal-400 hover:text-teal-300 font-bold text-sm">← Back to Order</a>
        <button onClick={() => window.print()} className="bg-teal-600 hover:bg-teal-500 text-white font-bold py-2.5 px-6 rounded-lg text-sm transition-colors">
          🖨 Print / Save PDF
        </button>
      </div>

      {/* Invoice */}
      <div className="min-h-screen bg-white py-10 px-6 flex justify-center">
        <div className="invoice-wrapper w-full max-w-3xl bg-white text-gray-900" style={{ fontFamily: "'Segoe UI', Arial, sans-serif" }}>

          {/* ── HEADER ── */}
          <div style={{ background: "linear-gradient(135deg, #0f766e, #134e4a)", borderRadius: "12px 12px 0 0", padding: "32px 40px", color: "white" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <div style={{ fontSize: "32px", fontWeight: "900", letterSpacing: "2px", marginBottom: "4px" }}>NOOR PHARMA</div>
                <div style={{ fontSize: "13px", opacity: 0.85 }}>Your Trusted Pharmacy Partner</div>
                <div style={{ fontSize: "11px", opacity: 0.7, marginTop: "4px" }}>Powered by MedicoRx Platform</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: "22px", fontWeight: "800", letterSpacing: "1px" }}>INVOICE</div>
                <div style={{ fontSize: "14px", fontWeight: "700", opacity: 0.9, marginTop: "4px", fontFamily: "monospace" }}>{invoiceNo}</div>
                <div style={{ fontSize: "11px", opacity: 0.75, marginTop: "4px" }}>{formatDate(order.orderDate)}</div>
              </div>
            </div>
          </div>

          {/* ── BILL TO + PAYMENT INFO ── */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0", border: "1px solid #e5e7eb", borderTop: "none" }}>
            <div style={{ padding: "24px 32px", borderRight: "1px solid #e5e7eb" }}>
              <div style={{ fontSize: "10px", fontWeight: "700", color: "#6b7280", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "10px" }}>Bill To</div>
              <div style={{ fontSize: "17px", fontWeight: "800", color: "#111827", marginBottom: "6px" }}>{order.customerName}</div>
              <div style={{ fontSize: "13px", color: "#374151", marginBottom: "4px" }}>📞 {order.customerPhone}</div>
              <div style={{ fontSize: "13px", color: "#374151", lineHeight: "1.5" }}>📍 {order.customerAddress}</div>
              {order.specialInstructions && (
                <div style={{ fontSize: "11px", color: "#6b7280", marginTop: "8px", fontStyle: "italic" }}>Note: {order.specialInstructions}</div>
              )}
            </div>
            <div style={{ padding: "24px 32px" }}>
              <div style={{ fontSize: "10px", fontWeight: "700", color: "#6b7280", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "10px" }}>Order Details</div>
              <div style={{ fontSize: "13px", color: "#374151", marginBottom: "6px" }}>
                <span style={{ fontWeight: "600" }}>Order ID:</span> <span style={{ fontFamily: "monospace", fontWeight: "700", color: "#0f766e" }}>#{shortId}</span>
              </div>
              <div style={{ fontSize: "13px", color: "#374151", marginBottom: "6px" }}>
                <span style={{ fontWeight: "600" }}>Order Date:</span> {formatDate(order.orderDate)}
              </div>
              <div style={{ fontSize: "13px", color: "#374151", marginBottom: "6px" }}>
                <span style={{ fontWeight: "600" }}>Status:</span>{" "}
                <span style={{ background: "#d1fae5", color: "#065f46", padding: "2px 8px", borderRadius: "20px", fontSize: "11px", fontWeight: "700" }}>{order.status}</span>
              </div>
              <div style={{ fontSize: "13px", color: "#374151" }}>
                <span style={{ fontWeight: "600" }}>Payment:</span> 💵 {transaction?.paymentMethod || "Cash on Delivery"}
                {" — "}
                <span style={{ fontWeight: "700", color: transaction?.paymentStatus === "Paid" ? "#059669" : "#d97706" }}>
                  {transaction?.paymentStatus || "Pending"}
                </span>
              </div>
            </div>
          </div>

          {/* ── ITEMS TABLE ── */}
          <table style={{ width: "100%", borderCollapse: "collapse", border: "1px solid #e5e7eb", borderTop: "none" }}>
            <thead>
              <tr style={{ background: "#f9fafb" }}>
                <th style={{ padding: "12px 20px", textAlign: "left", fontSize: "11px", fontWeight: "700", color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.8px", borderBottom: "2px solid #e5e7eb" }}>#</th>
                <th style={{ padding: "12px 20px", textAlign: "left", fontSize: "11px", fontWeight: "700", color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.8px", borderBottom: "2px solid #e5e7eb" }}>Medicine</th>
                <th style={{ padding: "12px 20px", textAlign: "center", fontSize: "11px", fontWeight: "700", color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.8px", borderBottom: "2px solid #e5e7eb" }}>Qty</th>
                <th style={{ padding: "12px 20px", textAlign: "right", fontSize: "11px", fontWeight: "700", color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.8px", borderBottom: "2px solid #e5e7eb" }}>Unit Price</th>
                <th style={{ padding: "12px 20px", textAlign: "right", fontSize: "11px", fontWeight: "700", color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.8px", borderBottom: "2px solid #e5e7eb" }}>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {items?.map((item, idx) => (
                <tr key={item._id} style={{ borderBottom: "1px solid #f3f4f6", background: idx % 2 === 0 ? "#fff" : "#fafafa" }}>
                  <td style={{ padding: "14px 20px", fontSize: "13px", color: "#9ca3af", fontWeight: "600" }}>{idx + 1}</td>
                  <td style={{ padding: "14px 20px" }}>
                    <div style={{ fontSize: "14px", fontWeight: "700", color: "#111827" }}>{item.medicineId?.name || "Medicine"}</div>
                    <div style={{ fontSize: "11px", color: "#6b7280" }}>{item.medicineId?.genericName}</div>
                  </td>
                  <td style={{ padding: "14px 20px", textAlign: "center", fontSize: "14px", fontWeight: "700", color: "#374151" }}>{item.quantity}</td>
                  <td style={{ padding: "14px 20px", textAlign: "right", fontSize: "13px", color: "#374151" }}>৳ {item.price?.toFixed(2)}</td>
                  <td style={{ padding: "14px 20px", textAlign: "right", fontSize: "14px", fontWeight: "800", color: "#0f766e" }}>৳ {item.subtotal?.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* ── TOTALS ── */}
          <div style={{ border: "1px solid #e5e7eb", borderTop: "none", padding: "0 20px 20px" }}>
            <div style={{ maxWidth: "280px", marginLeft: "auto", marginTop: "16px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", fontSize: "13px", color: "#6b7280", borderBottom: "1px solid #f3f4f6" }}>
                <span>Subtotal</span>
                <span>৳ {order.totalAmount?.toFixed(2)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", fontSize: "13px", color: "#059669", borderBottom: "1px solid #f3f4f6" }}>
                <span>Delivery Charge</span>
                <span>Free</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "14px 0 8px", background: "linear-gradient(135deg, #0f766e, #134e4a)", margin: "8px -8px -8px", padding: "14px 16px", borderRadius: "8px" }}>
                <span style={{ fontSize: "16px", fontWeight: "800", color: "white" }}>TOTAL</span>
                <span style={{ fontSize: "20px", fontWeight: "900", color: "white" }}>৳ {order.totalAmount?.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* ── FOOTER ── */}
          <div style={{ marginTop: "32px", padding: "20px 0", borderTop: "2px solid #e5e7eb", textAlign: "center" }}>
            <div style={{ fontSize: "16px", fontWeight: "800", color: "#0f766e", letterSpacing: "1px", marginBottom: "6px" }}>NOOR PHARMA</div>
            <div style={{ fontSize: "12px", color: "#6b7280" }}>Thank you for your trust. This is a computer-generated invoice.</div>
            <div style={{ fontSize: "11px", color: "#9ca3af", marginTop: "4px" }}>For queries contact us through our pharmacy portal.</div>
          </div>
        </div>
      </div>
    </>
  );
}
