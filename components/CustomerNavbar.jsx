"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/lib/useAuth";
import { useState } from "react";
import LogoutButton from "./LogoutButton";

export default function CustomerNavbar() {
  const pathname = usePathname();
  const { cartTotal } = useCart();
  const { user, isLoggedIn } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Shop", path: "/shop" },
    { name: "My Orders", path: "/orders" },
  ];

  return (
    <nav className="bg-gray-900 border-b border-gray-700 sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          
          {/* Logo */}
          <Link href="/" className="flex items-center group">
            <span className="text-2xl font-black text-teal-400 group-hover:text-teal-300 transition-colors tracking-tight">MedicoRx</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex space-x-8">
            {navLinks.map((link) => {
              const isActive = pathname === link.path;
              return (
                <Link
                  key={link.path}
                  href={link.path}
                  className={`relative px-1 py-2 text-sm font-medium transition-colors ${
                    isActive ? "text-white" : "text-gray-300 hover:text-white"
                  }`}
                >
                  {link.name}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 w-full h-0.5 bg-teal-500 rounded-t-md animate-in slide-in-from-left-2"></span>
                  )}
                </Link>
              );
            })}
          </div>

          {/* Right Section */}
          <div className="hidden md:flex items-center space-x-6">
            <Link href="/cart" className="relative flex items-center text-gray-300 hover:text-white transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
              {cartTotal > 0 && (
                <span className="absolute -top-2 -right-2 bg-teal-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full border border-gray-900">
                  {cartTotal}
                </span>
              )}
            </Link>

            {isLoggedIn ? (
              <div className="relative">
                <button 
                  onClick={() => setDropdownOpen(!dropdownOpen)} 
                  className="flex items-center space-x-2 focus:outline-none"
                >
                  <div className="w-8 h-8 rounded-full bg-teal-600/20 border border-teal-500/50 flex items-center justify-center text-teal-400 font-bold">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <svg className={`w-4 h-4 text-gray-400 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-3 w-48 bg-gray-800 border border-gray-700 rounded-xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-2 z-50">
                    <div className="px-4 py-3 border-b border-gray-700 bg-gray-800/50">
                      <p className="text-sm font-bold text-white truncate">{user.name}</p>
                      <p className="text-xs text-gray-400 truncate">{user.email}</p>
                    </div>
                    <div className="py-1">
                      <Link href="/orders" className="block px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors">My Orders</Link>
                      {user.role === "Admin" && (
                        <Link href="/dashboard" className="block px-4 py-2 text-sm text-teal-400 hover:bg-gray-700 transition-colors">Admin Portal</Link>
                      )}
                      <LogoutButton className="block w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-gray-700 transition-colors">Logout</LogoutButton>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link href="/login" className="bg-teal-600 hover:bg-teal-500 text-white font-bold px-5 py-2 rounded-lg transition-colors text-sm shadow-[0_0_15px_rgba(20,184,166,0.3)]">
                Login / Register
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center space-x-4">
            <Link href="/cart" className="relative text-gray-300">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
              {cartTotal > 0 && <span className="absolute -top-2 -right-2 bg-teal-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{cartTotal}</span>}
            </Link>
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-gray-300 hover:text-white">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-gray-900 border-b border-gray-700 animate-in slide-in-from-top-4 duration-200">
          <div className="px-4 pt-2 pb-4 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                href={link.path}
                className="block px-3 py-2 rounded-md text-base font-medium text-gray-300 hover:text-white hover:bg-gray-800 transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.name}
              </Link>
            ))}
            {!isLoggedIn && (
              <Link href="/login" className="block px-3 py-2 rounded-md text-base font-medium text-teal-400 hover:bg-gray-800 transition-colors">
                Login / Register
              </Link>
            )}
            {isLoggedIn && (
              <>
                {user.role === "Admin" && (
                  <Link href="/dashboard" className="block px-3 py-2 rounded-md text-base font-medium text-teal-400 hover:bg-gray-800 transition-colors">
                    Admin Portal
                  </Link>
                )}
                <div className="pt-2 mt-2 border-t border-gray-800">
                  <div className="flex items-center px-3 mb-3">
                    <div className="w-8 h-8 rounded-full bg-teal-600/20 border border-teal-500/50 flex items-center justify-center text-teal-400 font-bold mr-3">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="text-base font-medium text-white">{user.name}</div>
                      <div className="text-sm font-medium text-gray-500">{user.email}</div>
                    </div>
                  </div>
                  <LogoutButton className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-red-400 hover:bg-gray-800 transition-colors">
                    Logout
                  </LogoutButton>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
