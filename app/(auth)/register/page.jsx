"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/Toast";

export default function Register() {
  const [formData, setFormData] = useState({ name: "", email: "", phone: "", address: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  const router = useRouter();
  const { setUser, user, loading } = useAuth();
  const addToast = useToast();

  useEffect(() => {
    if (!loading && user) router.replace("/shop");
  }, [user, loading, router]);

  if (loading) return null;

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Full name is required";
    if (!formData.email.trim()) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = "Email is invalid";
    if (!formData.phone.trim()) newErrors.phone = "Phone number is required";
    if (!formData.address.trim()) newErrors.address = "Address is required";
    if (!formData.password) newErrors.password = "Password is required";
    else if (formData.password.length < 6) newErrors.password = "Password must be at least 6 characters";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    
    setServerError("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        setServerError(data.message || "Registration failed. Email might already exist.");
      } else {
        setUser(data.user);
        addToast("Account created successfully!", "success");
        router.push("/shop");
        router.refresh();
      }
    } catch (err) {
      setServerError("An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: null });
    }
  };

  return (
    <>
      <div className="bg-gray-900 border border-gray-700 rounded-2xl p-8 max-w-md mx-auto shadow-2xl relative z-10 my-8">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center justify-center mb-4">
            <span className="text-4xl font-black text-teal-400 tracking-tight">💊 MedicoRx</span>
          </Link>
          <h1 className="text-2xl font-bold text-white">Create Account</h1>
          <p className="text-gray-400 mt-2 text-sm">Join us to start ordering medicines</p>
        </div>
        
        {serverError && (
          <div className="bg-red-800/20 border border-red-700 text-red-400 p-3 rounded-lg text-sm mb-6 font-medium text-center">
            {serverError}
          </div>
        )}
        
        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-gray-300 text-sm font-bold mb-1">Full Name</label>
            <input 
              type="text" name="name" value={formData.name} onChange={handleChange} 
              className={`w-full bg-gray-950 border ${errors.name ? 'border-red-500' : 'border-gray-700'} text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-1 ${errors.name ? 'focus:ring-red-500' : 'focus:border-teal-500 focus:ring-teal-500'} transition-colors`} 
              placeholder="John Doe" 
            />
            {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
          </div>
          
          <div>
            <label className="block text-gray-300 text-sm font-bold mb-1">Email Address</label>
            <input 
              type="email" name="email" value={formData.email} onChange={handleChange} 
              className={`w-full bg-gray-950 border ${errors.email ? 'border-red-500' : 'border-gray-700'} text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-1 ${errors.email ? 'focus:ring-red-500' : 'focus:border-teal-500 focus:ring-teal-500'} transition-colors`} 
              placeholder="you@example.com" 
            />
            {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
          </div>
          
          <div>
            <label className="block text-gray-300 text-sm font-bold mb-1">Phone Number</label>
            <input 
              type="tel" name="phone" value={formData.phone} onChange={handleChange} 
              className={`w-full bg-gray-950 border ${errors.phone ? 'border-red-500' : 'border-gray-700'} text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-1 ${errors.phone ? 'focus:ring-red-500' : 'focus:border-teal-500 focus:ring-teal-500'} transition-colors`} 
              placeholder="017xxxxxxxx" 
            />
            {errors.phone && <p className="text-red-400 text-xs mt-1">{errors.phone}</p>}
          </div>
          
          <div>
            <label className="block text-gray-300 text-sm font-bold mb-1">Delivery Address</label>
            <textarea 
              name="address" value={formData.address} onChange={handleChange} rows="3"
              className={`w-full bg-gray-950 border ${errors.address ? 'border-red-500' : 'border-gray-700'} text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-1 ${errors.address ? 'focus:ring-red-500' : 'focus:border-teal-500 focus:ring-teal-500'} transition-colors resize-none`} 
              placeholder="123 Main St, Dhaka..." 
            ></textarea>
            {errors.address && <p className="text-red-400 text-xs mt-1">{errors.address}</p>}
          </div>
          
          <div>
            <label className="block text-gray-300 text-sm font-bold mb-1">Password</label>
            <input 
              type="password" name="password" value={formData.password} onChange={handleChange} 
              className={`w-full bg-gray-950 border ${errors.password ? 'border-red-500' : 'border-gray-700'} text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-1 ${errors.password ? 'focus:ring-red-500' : 'focus:border-teal-500 focus:ring-teal-500'} transition-colors`} 
              placeholder="••••••••" 
            />
            {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full bg-teal-600 hover:bg-teal-500 text-white font-bold py-3.5 rounded-lg transition-colors mt-6 flex justify-center items-center disabled:opacity-70"
          >
            {isLoading ? (
              <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
            ) : "Create Account"}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-400">
          Already have an account? <Link href="/login" className="text-teal-400 hover:text-teal-300 font-bold transition-colors">Login</Link>
        </div>
      </div>
    </>
  );
}
