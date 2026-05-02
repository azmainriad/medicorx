import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center p-4">
      <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 p-10 rounded-2xl shadow-[0_0_50px_rgba(20,184,166,0.1)] text-center max-w-md w-full">
        <h1 className="text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-500 mb-4">404</h1>
        <h2 className="text-2xl font-bold text-slate-100 mb-4">Page Not Found</h2>
        <p className="text-slate-400 mb-8 leading-relaxed">
          The requested page could not be located. It might have been removed, or the link may be broken.
        </p>
        <Link href="/" className="inline-block w-full bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-black font-extrabold py-3 px-6 rounded-xl transition-all shadow-[0_0_20px_rgba(20,184,166,0.3)]">
          RETURN TO SAFETY
        </Link>
      </div>
    </div>
  );
}
