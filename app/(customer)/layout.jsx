import CustomerNavbar from "@/components/CustomerNavbar";

export default function CustomerLayout({ children }) {
  return (
    <div className="min-h-screen bg-gray-950 flex flex-col text-slate-300 selection:bg-teal-500/30 selection:text-white">
      <CustomerNavbar />
      <main className="flex-1">
        {children}
      </main>
    </div>
  );
}
