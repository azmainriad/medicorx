import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import AdminSidebar from "@/components/AdminSidebar";

export default async function AdminLayout({ children }) {
  const session = await getSession();

  if (!session || session.user.role !== "Admin") {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-gray-950 text-gray-300 flex">
      <AdminSidebar user={session.user} />
      
      {/* Main Content */}
      <main className="flex-1 ml-64 flex flex-col min-h-screen bg-gray-950">
        <div className="flex-1 p-6 overflow-y-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
