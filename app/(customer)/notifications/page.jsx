"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifs = () => {
    fetch('/api/notifications')
      .then(res => res.json())
      .then(d => { 
        if (Array.isArray(d)) {
          setNotifications(d); 
        } else {
          setNotifications([]);
        }
        setLoading(false); 
      })
      .catch(() => {
        setNotifications([]);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchNotifs();
  }, []);

  const markAsRead = async (id) => {
    await fetch(`/api/notifications/${id}/read`, { method: "PATCH" });
    fetchNotifs();
  };

  const markAllRead = async () => {
    await fetch(`/api/notifications/read-all`, { method: "PATCH" });
    fetchNotifs();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500 py-10 px-4">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-black text-white flex items-center">
          <svg className="w-8 h-8 mr-3 text-teal-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path></svg>
          Notifications
        </h1>
        {notifications.some(n => !n.isRead) && (
          <button onClick={markAllRead} className="text-sm font-bold text-teal-400 hover:text-teal-300 bg-teal-900/20 px-4 py-2 rounded-full border border-teal-900/50 transition-colors">
            Mark all as read
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin shadow-[0_0_15px_rgba(20,184,166,0.5)]"></div></div>
      ) : notifications.length === 0 ? (
        <div className="text-center py-20 bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl">
          <svg className="w-16 h-16 text-slate-800 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"></path></svg>
          <p className="text-slate-500 font-medium tracking-wide">You have no new notifications.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {notifications.map((notif) => (
            <div key={notif._id} onClick={() => !notif.isRead && markAsRead(notif._id)} className={`p-5 rounded-2xl border transition-all cursor-pointer flex gap-5 items-start ${notif.isRead ? 'bg-slate-900/30 border-slate-800/50 opacity-60' : 'bg-slate-900/80 backdrop-blur-lg border-teal-900/50 shadow-[0_0_20px_rgba(20,184,166,0.05)] hover:bg-slate-800'}`}>
              <div className={`p-3 rounded-full mt-1 ${notif.isRead ? 'bg-slate-900 text-slate-600' : 'bg-teal-900/40 text-teal-400 border border-teal-800/50'}`}>
                {notif.type === 'order_confirmed' && <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>}
                {notif.type === 'status_update' && <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>}
                {notif.type === 'delivered' && <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"></path></svg>}
              </div>
              <div className="flex-1">
                <p className={`text-lg font-medium tracking-wide ${notif.isRead ? 'text-slate-400' : 'text-slate-100'}`}>{notif.message}</p>
                <p className="text-sm text-slate-500 mt-2 font-mono uppercase tracking-widest">{new Date(notif.createdAt).toLocaleString()}</p>
              </div>
              {!notif.isRead && <div className="w-3 h-3 bg-teal-400 rounded-full mt-3 shadow-[0_0_10px_#2dd4bf]"></div>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
