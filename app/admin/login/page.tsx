"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  Loader2,
  ArrowRight,
} from "lucide-react";
import { setAdminSession } from "@/app/lib/admin-api";
import Link from "next/link";
import { API_ENDPOINTS } from "@/constants/endpoints";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!email.trim() || !password.trim()) {
      setErrorMessage("Please enter both email and password.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(API_ENDPOINTS.LOGIN, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          password: password.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.jwt) {
        setErrorMessage(
          data.message || "Invalid credentials. Please try again.",
        );
        setIsLoading(false);
        return;
      }

      if (data.data?.role !== "ADMIN" && data.data?.role !== "SUPER_ADMIN") {
        setErrorMessage("Access denied. Admin privileges required.");
        setIsLoading(false);
        return;
      }

      // Save token and user details
      setAdminSession(data.jwt, data.data);

      // Redirect to admin dashboard
      router.push("/admin");
    } catch (error: any) {
      console.error("Login failed:", error);
      setErrorMessage(
        "An unexpected error occurred. Please check your network and try again.",
      );
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 bg-white relative overflow-hidden">
      {/* Background Decorative Gradients */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-red-100/50 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-red-50/70 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Logo and Heading */}
        <div className="text-center mb-8">
          <div className="inline-flex h-16 w-16 items-center justify-center mb-4">
            <Image
              src="/icon.png"
              alt="The Wolverines Logo"
              width={64}
              height={64}
              className="h-16 w-16 object-contain"
              priority
            />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-wider text-neutral-900">
            The Wolverines
          </h1>
          <p className="text-xs font-semibold text-[#D32F2F] uppercase tracking-widest mt-1">
            Admin Control Center
          </p>
        </div>

        {/* Login Card */}
        <div className="rounded-3xl bg-white border border-neutral-200 p-6 sm:p-8 shadow-xl shadow-neutral-900/10 backdrop-blur-xl">
          {errorMessage && (
            <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2 animate-in fade-in">
              <span className="h-2 w-2 rounded-full bg-red-500 shrink-0" />
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            {/* Email Field */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-2">
                Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-400">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@thewolverines.ca"
                  required
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-neutral-50 border border-neutral-200 text-neutral-900 placeholder-neutral-400 text-sm focus:outline-none focus:bg-white focus:border-[#D32F2F] focus:ring-1 focus:ring-[#D32F2F] transition-all"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700">
                  Password
                </label>
                <Link
                  href={email.trim() ? `/admin/forgot-password?email=${encodeURIComponent(email.trim())}` : "/admin/forgot-password"}
                  className="text-xs text-neutral-500 hover:text-[#D32F2F] transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  className="w-full pl-10 pr-11 py-3 rounded-xl bg-neutral-50 border border-neutral-200 text-neutral-900 placeholder-neutral-400 text-sm focus:outline-none focus:bg-white focus:border-[#D32F2F] focus:ring-1 focus:ring-[#D32F2F] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-neutral-400 hover:text-neutral-700 transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-3.5 px-4 rounded-xl bg-[#D32F2F] hover:bg-[#b71c1c] text-white font-bold text-sm tracking-wider uppercase shadow-md hover:shadow-lg flex items-center justify-center gap-2 transition-all duration-150 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed group cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Authenticating...
                </>
              ) : (
                <>
                  Sign In to Dashboard
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-neutral-200 text-center">
            <Link
              href="/"
              className="text-xs text-neutral-500 hover:text-neutral-900 transition-colors"
            >
              ← Back to Wolverines Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
