"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function LogoutButton({ className, children }) {
  const router = useRouter();
  const { setUser } = useAuth();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    // Immediately clear the client-side auth state — no page reload needed
    setUser(null);
    // Replace current history entry so back-button won't return to protected page
    router.replace("/login");
  };

  return (
    <button onClick={handleLogout} className={className}>
      {children}
    </button>
  );
}
