"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

export default function SuccessPage() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center animate-in zoom-in duration-500">
      <div className="w-28 h-28 bg-teal-500/10 text-teal-400 rounded-full flex items-center justify-center mb-8 ring-4 ring-teal-500/30 shadow-[0_0_30px_rgba(20,184,166,0.2)]">
        <svg className="w-14 h-14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
      </div>
      <h1 className="text-4xl md:text-5xl font-black text-white mb-4 text-center tracking-tight">Order Placed Successfully!</h1>
      <p className="text-gray-400 text-lg mb-10 text-center max-w-lg leading-relaxed">
        Thank you for trusting MedicoRx. Your order <span className="text-teal-400 font-mono font-bold px-2 py-0.5 bg-teal-500/10 rounded">#{orderId?.slice(-8).toUpperCase()}</span> has been confirmed. You will receive it shortly via Cash on Delivery.
      </p>
      <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-6">
        <Link href="/" className="px-8 py-4 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors font-bold border border-gray-800 text-center">
          Continue Shopping
        </Link>
        <Link href={`/orders/${orderId}`} className="px-8 py-4 bg-teal-500 text-gray-950 rounded-xl hover:bg-teal-400 transition-all font-black shadow-[0_0_20px_rgba(20,184,166,0.3)] text-center transform hover:-translate-y-0.5">
          View Order Status
        </Link>
      </div>
    </div>
  );
}
