"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import LogoutButton from "./LogoutButton";

export default function AdminSidebar({ user }) {
  const pathname = usePathname();

  const links = [
    { name: "Dashboard", path: "/dashboard", icon: "🏠" },
    { name: "Medicines", path: "/medicines", icon: "💊" },
    { name: "Orders", path: "/admin-orders", icon: "📦" },
    { name: "Reports", path: "/reports", icon: "📊" },
    { name: "Inventory", path: "/inventory", icon: "🔖" },
  ];

  return (
    <aside className="w-64 bg-gray-900 border-r border-gray-700 flex flex-col fixed h-screen top-0 left-0">
      <div className="p-6 border-b border-gray-700">
        <h2 className="text-2xl font-bold text-teal-400 tracking-tight">MedicoRx Admin</h2>
      </div>
      
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {links.map((link) => {
          const isActive = pathname === link.path || pathname.startsWith(`${link.path}/`);
          return (
            <Link
              key={link.path}
              href={link.path}
              className={`flex items-center px-4 py-3 rounded-lg transition-all duration-150 font-medium ${
                isActive
                  ? "bg-teal-600/20 text-teal-400 border-l-2 border-teal-500"
                  : "text-gray-400 hover:bg-gray-800 hover:text-white border-l-2 border-transparent"
              }`}
            >
              <span className="mr-3 text-lg">{link.icon}</span>
              {link.name}
            </Link>
          );
        })}
      </nav>
      
      <div className="p-4 border-t border-gray-700 bg-gray-900">
        <div className="flex items-center justify-between mb-4 px-2">
          <div className="flex flex-col">
            <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Logged In</span>
            <span className="text-sm font-bold text-white truncate max-w-[150px]">{user?.name}</span>
          </div>
        </div>
        <LogoutButton className="w-full bg-red-800 hover:bg-red-700 text-red-400 hover:text-red-300 font-bold py-2 rounded-lg transition-colors border border-red-700">
          Logout
        </LogoutButton>
      </div>
    </aside>
  );
}
