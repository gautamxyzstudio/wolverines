"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  HeartHandshake,
  Calendar,
  FileText,
  DollarSign,
  UserPlus,
  Mail,
  MessageSquare,
  ArrowRight,
  TrendingUp,
  RefreshCw,
  Clock,
  Sparkles,
  Plus,
  Sun,
  Snowflake,
} from "lucide-react";
import StatCard from "@/components/admin/StatCard";
import { adminFetch, formatCurrency, formatDate } from "@/app/lib/admin-api";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({
    summerCampCount: 0,
    summerRevenue: 0,
    winterCampCount: 0,
    winterRevenue: 0,
    donationCount: 0,
    donationTotal: 0,
    inquiryCount: 0,
    eventsCount: 0,
    blogsCount: 0,
    joinRequestsCount: 0,
  });

  const [recentSummer, setRecentSummer] = useState<any[]>([]);
  const [recentDonations, setRecentDonations] = useState<any[]>([]);
  const [recentJoinRequests, setRecentJoinRequests] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      const [
        summerRes,
        winterRes,
        donationsRes,
        inquiriesRes,
        eventsRes,
        blogsRes,
        joinRes,
      ] = await Promise.all([
        adminFetch("/api/summer-camp"),
        adminFetch("/api/winter-camp"),
        adminFetch("/api/donation"),
        adminFetch("/api/contact-us"),
        adminFetch("/api/event"),
        adminFetch("/api/blog"),
        adminFetch("/api/join-our-club"),
      ]);

      const summerData = Array.isArray(summerRes.data) ? summerRes.data : [];
      const winterData = Array.isArray(winterRes.data) ? winterRes.data : [];
      const donationData = Array.isArray(donationsRes.data)
        ? donationsRes.data
        : [];
      const inquiryData = Array.isArray(inquiriesRes.data)
        ? inquiriesRes.data
        : [];
      const eventsData = Array.isArray(eventsRes.data) ? eventsRes.data : [];
      const blogsData = Array.isArray(blogsRes.data) ? blogsRes.data : [];
      const joinData = Array.isArray(joinRes.data) ? joinRes.data : [];

      const summerTotal = summerData.reduce(
        (sum: number, item: any) => sum + parseFloat(item.totalAmount || 0),
        0,
      );
      const winterTotal = winterData.reduce(
        (sum: number, item: any) => sum + parseFloat(item.totalAmount || 0),
        0,
      );
      const donationTotal = donationData.reduce(
        (sum: number, item: any) => sum + parseFloat(item.amount || 0),
        0,
      );

      setStats({
        summerCampCount: summerData.length,
        summerRevenue: summerTotal,
        winterCampCount: winterData.length,
        winterRevenue: winterTotal,
        donationCount: donationData.length,
        donationTotal: donationTotal,
        inquiryCount: inquiryData.length,
        eventsCount: eventsData.length,
        blogsCount: blogsData.length,
        joinRequestsCount: joinData.length,
      });

      setRecentSummer(summerData.slice(0, 5));
      setRecentDonations(donationData.slice(0, 5));
      setRecentJoinRequests(joinData.slice(0, 5));
    } catch (error) {
      console.error("Failed to load dashboard statistics:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Welcome Banner & Quick Actions */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-red-50 via-white to-neutral-50 border border-red-200/80 p-6 sm:p-8 shadow-sm">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 border border-red-200 text-xs font-semibold text-[#D32F2F] mb-3">
              <Sparkles className="h-3.5 w-3.5" />
              Live Operations Control
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight">
              Wolverines Overview
            </h2>
            <p className="mt-1 text-sm text-neutral-600 max-w-xl">
              Monitor camp registrations, revenue, donor contributions, schedule
              events, publish blogs, and review enquiries.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={fetchDashboardData}
              disabled={isLoading}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-neutral-50 border border-neutral-200 text-xs font-semibold text-neutral-700 hover:text-neutral-900 shadow-xs flex items-center gap-2 transition-colors cursor-pointer"
            >
              <RefreshCw
                className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
              />
              Refresh Data
            </button>
            <Link
              href="/admin/events"
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#D32F2F] to-[#b91c1c] text-white text-xs font-bold uppercase tracking-wider shadow-md shadow-red-600/20 hover:brightness-110 flex items-center gap-2 transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              New Event
            </Link>
          </div>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <StatCard
          title="Summer Camp"
          value={stats.summerCampCount}
          subtitle={`Revenue: ${formatCurrency(stats.summerRevenue)}`}
          icon={Sun}
          gradient="from-amber-600 to-orange-700"
          trend="Paid registrations"
          trendUp={true}
          isLoading={isLoading}
        />

        <StatCard
          title="Winter Camp"
          value={stats.winterCampCount}
          subtitle={`Revenue: ${formatCurrency(stats.winterRevenue)}`}
          icon={Snowflake}
          gradient="from-cyan-600 to-blue-700"
          trend="Paid registrations"
          trendUp={true}
          isLoading={isLoading}
        />

        <StatCard
          title="Donations"
          value={formatCurrency(stats.donationTotal)}
          subtitle={`${stats.donationCount} total donors`}
          icon={HeartHandshake}
          gradient="from-emerald-600 to-teal-800"
          trend="Total funds raised"
          trendUp={true}
          isLoading={isLoading}
        />

        <StatCard
          title="Club Join Requests"
          value={stats.joinRequestsCount}
          subtitle={`${stats.inquiryCount} general inquiries`}
          icon={UserPlus}
          gradient="from-purple-600 to-indigo-800"
          trend="New membership leads"
          trendUp={true}
          isLoading={isLoading}
        />
      </div>

      {/* Secondary Quick Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {isLoading ? (
          <>
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="p-4 rounded-2xl bg-white border border-neutral-200 shadow-sm flex items-center gap-3 animate-pulse"
              >
                <div className="h-10 w-10 rounded-xl bg-neutral-200 shrink-0" />
                <div className="space-y-2 flex-1">
                  <div className="h-3 w-16 bg-neutral-200 rounded" />
                  <div className="h-5 w-12 bg-neutral-200 rounded" />
                </div>
              </div>
            ))}
          </>
        ) : (
          <>
            <Link
              href="/admin/inquiries"
              className="p-4 rounded-2xl bg-white hover:bg-neutral-50 border border-neutral-200 hover:border-neutral-300 shadow-sm flex items-center gap-3 transition-all group"
            >
              <div className="h-10 w-10 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center text-[#D32F2F] group-hover:scale-110 transition-transform">
                <MessageSquare className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-neutral-500 font-medium">
                  Enquiries
                </p>
                <p className="text-lg font-bold text-neutral-900">
                  {stats.inquiryCount}
                </p>
              </div>
            </Link>

            <Link
              href="/admin/events"
              className="p-4 rounded-2xl bg-white hover:bg-neutral-50 border border-neutral-200 hover:border-neutral-300 shadow-sm flex items-center gap-3 transition-all group"
            >
              <div className="h-10 w-10 rounded-xl bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-600 group-hover:scale-110 transition-transform">
                <Calendar className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-neutral-500 font-medium">Events</p>
                <p className="text-lg font-bold text-neutral-900">
                  {stats.eventsCount}
                </p>
              </div>
            </Link>

            <Link
              href="/admin/blogs"
              className="p-4 rounded-2xl bg-white hover:bg-neutral-50 border border-neutral-200 hover:border-neutral-300 shadow-sm flex items-center gap-3 transition-all group"
            >
              <div className="h-10 w-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 group-hover:scale-110 transition-transform">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-neutral-500 font-medium">Blogs</p>
                <p className="text-lg font-bold text-neutral-900">
                  {stats.blogsCount}
                </p>
              </div>
            </Link>

            <div className="p-4 rounded-2xl bg-white border border-neutral-200 shadow-sm flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                <DollarSign className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-neutral-500 font-medium">
                  Total Revenue
                </p>
                <p className="text-sm sm:text-base font-bold text-emerald-600 truncate">
                  {formatCurrency(
                    stats.summerRevenue +
                      stats.winterRevenue +
                      stats.donationTotal,
                  )}
                </p>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Recent Activity Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Summer Camp Registrations */}
        <div className="rounded-3xl bg-white border border-neutral-200 p-6 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <Sun className="h-5 w-5 text-amber-500" />
              <h3 className="font-bold text-base text-neutral-900">
                Recent Summer Camp Registrations
              </h3>
            </div>
            <Link
              href="/admin/registrations"
              className="text-xs font-semibold text-[#D32F2F] hover:text-red-700 flex items-center gap-1 transition-colors"
            >
              View All <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="flex-1 overflow-x-auto">
            {isLoading ? (
              <div className="space-y-3 py-3">
                {[...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between py-2 border-b border-neutral-100 animate-pulse"
                  >
                    <div className="space-y-1.5 flex-1 pr-4">
                      <div className="h-3.5 w-32 bg-neutral-200 rounded" />
                      <div className="h-2.5 w-20 bg-neutral-100 rounded" />
                    </div>
                    <div className="h-3 w-36 bg-neutral-100 rounded hidden sm:block mr-4" />
                    <div className="h-3.5 w-16 bg-neutral-200 rounded mr-4" />
                    <div className="h-3 w-16 bg-neutral-100 rounded" />
                  </div>
                ))}
              </div>
            ) : recentSummer.length === 0 ? (
              <p className="py-8 text-center text-xs text-neutral-500">
                No summer camp registrations recorded yet.
              </p>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-neutral-200 text-neutral-500 font-semibold">
                    <th className="pb-3">ID / Parent</th>
                    <th className="pb-3">Email</th>
                    <th className="pb-3 text-right">Amount</th>
                    <th className="pb-3 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {recentSummer.map((item) => (
                    <tr key={item.id} className="hover:bg-neutral-50">
                      <td className="py-3 font-medium text-neutral-900">
                        <div>{item.parentGuardianName}</div>
                        <div className="text-[10px] font-mono text-neutral-500">
                          {item.registrationId}
                        </div>
                      </td>
                      <td className="py-3 text-neutral-600">{item.email}</td>
                      <td className="py-3 text-right font-semibold text-emerald-600">
                        {formatCurrency(item.totalAmount)}
                      </td>
                      <td className="py-3 text-right text-neutral-500">
                        {formatDate(item.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Recent Donations */}
        <div className="rounded-3xl bg-white border border-neutral-200 p-6 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <HeartHandshake className="h-5 w-5 text-emerald-600" />
              <h3 className="font-bold text-base text-neutral-900">
                Recent Contributions
              </h3>
            </div>
            <Link
              href="/admin/donations"
              className="text-xs font-semibold text-[#D32F2F] hover:text-red-700 flex items-center gap-1 transition-colors"
            >
              View All <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="flex-1 overflow-x-auto">
            {isLoading ? (
              <div className="space-y-3 py-3">
                {[...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between py-2 border-b border-neutral-100 animate-pulse"
                  >
                    <div className="space-y-1.5 flex-1 pr-4">
                      <div className="h-3.5 w-28 bg-neutral-200 rounded" />
                      <div className="h-2.5 w-16 bg-neutral-100 rounded" />
                    </div>
                    <div className="h-3 w-36 bg-neutral-100 rounded hidden sm:block mr-4" />
                    <div className="h-3.5 w-16 bg-neutral-200 rounded mr-4" />
                    <div className="h-5 w-14 bg-neutral-200 rounded-full" />
                  </div>
                ))}
              </div>
            ) : recentDonations.length === 0 ? (
              <p className="py-8 text-center text-xs text-neutral-500">
                No donations recorded yet.
              </p>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-neutral-200 text-neutral-500 font-semibold">
                    <th className="pb-3">Donor</th>
                    <th className="pb-3">Email</th>
                    <th className="pb-3 text-right">Amount</th>
                    <th className="pb-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {recentDonations.map((item) => (
                    <tr key={item.id} className="hover:bg-neutral-50">
                      <td className="py-3 font-medium text-neutral-900">
                        {item.donorName}
                      </td>
                      <td className="py-3 text-neutral-600">{item.email}</td>
                      <td className="py-3 text-right font-semibold text-emerald-600">
                        {formatCurrency(item.amount)}
                      </td>
                      <td className="py-3 text-right">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {item.paymentStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
