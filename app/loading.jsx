export default function Loading() {
  return (
    <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center">
      <div className="relative w-24 h-24">
        {/* Outer glowing ring */}
        <div className="absolute inset-0 rounded-full border-t-4 border-teal-500 animate-spin shadow-[0_0_20px_rgba(20,184,166,0.5)]"></div>
        {/* Inner ring */}
        <div className="absolute inset-2 rounded-full border-b-4 border-cyan-500 animate-spin animation-delay-200"></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <svg className="w-6 h-6 text-teal-400 animate-pulse" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5zm0 14.5l-10-5V17l10 5 10-5v-5.5l-10 5z"></path></svg>
        </div>
      </div>
      <h2 className="mt-6 text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-400 tracking-widest animate-pulse">LOADING</h2>
    </div>
  );
}
