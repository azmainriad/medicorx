"use client";

import { useAuth } from "@/lib/useAuth";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function AuthGuard({ requireAuth = false, requireAdmin = false, children }) {
  const { user, loading, isAdmin, isLoggedIn } = useAuth();
  const [showLogin, setShowLogin] = useState(true);
  const router = useRouter();

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-950">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500"></div>
      </div>
    );
  }

  if (requireAuth && !isLoggedIn) {
    if (!showLogin) return null;
    
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-300">
          <h2 className="text-2xl font-bold text-white mb-2">Authentication Required</h2>
          <p className="text-slate-400 mb-6">You must be signed in to access this feature.</p>
          
          <div className="space-y-4">
            <Link 
              href="/login" 
              className="block w-full py-3 bg-teal-500 hover:bg-teal-400 text-gray-950 font-bold rounded-xl text-center transition-colors"
            >
              Sign In
            </Link>
            <Link 
              href="/register" 
              className="block w-full py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-center border border-slate-700 transition-colors"
            >
              Create an Account
            </Link>
            <button 
              onClick={() => { setShowLogin(false); router.push("/"); }}
              className="block w-full py-2 text-slate-500 hover:text-white transition-colors mt-4"
            >
              Cancel and go home
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (requireAdmin && !isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-4">
        <div className="w-20 h-20 bg-red-900/20 text-red-500 rounded-full flex items-center justify-center mb-6">
          <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
          </svg>
        </div>
        <h1 className="text-3xl font-black text-white mb-3">Access Denied</h1>
        <p className="text-slate-400 max-w-md mx-auto mb-8">
          You do not have administrative privileges to view this area.
        </p>
        <Link href="/" className="px-6 py-3 bg-teal-500 hover:bg-teal-400 text-gray-950 font-bold rounded-xl transition-colors">
          Return to Storefront
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}
