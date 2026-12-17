"use client";

import { useEffect, useState, useMemo } from "react";
import {
  Search,
  Eye,
  RefreshCw,
  Loader2,
  Calendar,
  Phone,
  Mail,
  Users,
  CreditCard,
  Download,
  CheckCircle2,
  Clock,
  Sparkles,
  Ticket,
  FileSpreadsheet,
  AlertCircle,
  ShieldCheck,
  User,
  DollarSign,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  adminFetch,
  formatCurrency,
  formatDate,
  formatDateTime,
} from "@/app/lib/admin-api";
import { YEAR_END_EVENT_CONFIG } from "@/app/lib/year-end-constants";
import { capitalizeWords } from "@/app/lib/year-end-fee";
import DetailModal from "@/components/admin/DetailModal";
import DeleteModal from "@/components/admin/DeleteModal";

type FilterTab = "ALL" | "PAID" | "PENDING";

interface AttendeeDetail {
  name: string;
  dateOfBirth?: string;
  age?: number;
  categoryLabel?: string;
  price?: number;
}

function getAttendeesFromItem(item: any): AttendeeDetail[] {
  const details = item?.ticketDetails || {};

  // 1. Structured attendees array (from new registration flow)
  if (Array.isArray(details.attendees) && details.attendees.length > 0) {
    return details.attendees.map((att: any) => ({
      name: capitalizeWords(att.name) || "Unnamed Attendee",
      dateOfBirth: att.dateOfBirth || "",
      age: typeof att.age === "number" ? att.age : undefined,
      categoryLabel: att.categoryLabel || "",
      price: typeof att.price === "number" ? att.price : undefined,
    }));
  }

  // 2. Family members array (strings e.g. "Name (DOB, Age: X)" or objects)
  if (Array.isArray(details.familyMembers) && details.familyMembers.length > 0) {
    return details.familyMembers.map((m: any) => {
      if (typeof m === "string") {
        const match = m.match(/^(.*?)(?:\s*\(([\d\-]+)(?:,\s*Age:\s*(\d+))?\))?$/);
        if (match) {
          return {
            name: capitalizeWords(match[1]?.trim() || m),
            dateOfBirth: match[2]?.trim() || "",
            age: match[3] ? parseInt(match[3], 10) : undefined,
          };
        }
        return { name: capitalizeWords(m), dateOfBirth: "" };
      }
      return {
        name: capitalizeWords(m.name) || "Family Member",
        dateOfBirth: m.dateOfBirth || "",
        age: m.age,
        categoryLabel: m.categoryLabel,
        price: m.price,
      };
    });
  }

  // 3. Fallback to primary contact if no attendees recorded
  if (item?.primaryContactName) {
    return [
      {
        name: capitalizeWords(item.primaryContactName),
        dateOfBirth: "",
      },
    ];
  }

  return [];
}

export default function EventRegistrationsAdminPage() {
  const [confirmedList, setConfirmedList] = useState<any[]>([]);
  const [pendingList, setPendingList] = useState<any[]>([]);
  const [stats, setStats] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<FilterTab>("ALL");
  const [selectedItem, setSelectedItem] = useState<any | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<any | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);
  const [isBulkDeleteModalOpen, setIsBulkDeleteModalOpen] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 15;

  const showSuccess = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(null), 4000);
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchQuery]);

  const fetchRegistrations = async () => {
    setIsLoading(true);
    try {
      const res = await adminFetch("/api/year-end-celebration/admin");
      if (res.success && res.data) {
        setConfirmedList(res.data.confirmed || []);
        setPendingList(res.data.pending || []);
        setStats(res.data.stats || null);
      }
    } catch (error) {
      console.error("Failed to fetch event registrations:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!itemToDelete) return;
    setIsDeleting(true);
    try {
      const type = itemToDelete.isPendingRecord ? "pending" : "confirmed";
      const res = await adminFetch(
        `/api/year-end-celebration/admin?id=${encodeURIComponent(itemToDelete.id)}&type=${type}`,
        { method: "DELETE" }
      );

      if (res.success) {
        showSuccess(`Registration "${itemToDelete.registrationId}" deleted successfully.`);
        setItemToDelete(null);
        await fetchRegistrations();
      } else {
        alert(res.message || "Failed to delete registration.");
      }
    } catch (err: any) {
      console.error("Delete error:", err);
      alert(err.message || "Failed to delete registration.");
    } finally {
      setIsDeleting(false);
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleSelectPage = () => {
    const pageIds = paginatedList.map((item) => item.id);
    const allPageSelected =
      pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));
    if (allPageSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const handleSelectAllFiltered = () => {
    const allIds = combinedList.map((item) => item.id);
    const allSelected =
      allIds.length > 0 && allIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(allIds);
    }
  };

  const handleBulkDeleteConfirm = async () => {
    if (selectedIds.length === 0) return;
    setIsBulkDeleting(true);
    try {
      const res = await adminFetch("/api/year-end-celebration/admin", {
        method: "DELETE",
        body: JSON.stringify({ ids: selectedIds }),
      });

      if (res.success) {
        showSuccess(`${selectedIds.length} registration(s) deleted successfully.`);
        setSelectedIds([]);
        setIsBulkDeleteModalOpen(false);
        await fetchRegistrations();
      } else {
        alert(res.message || "Failed to delete selected registrations.");
      }
    } catch (err: any) {
      console.error("Bulk delete error:", err);
      alert(err.message || "Failed to delete selected registrations.");
    } finally {
      setIsBulkDeleting(false);
    }
  };

  useEffect(() => {
    fetchRegistrations();
  }, []);

  // Combined and filtered data
  const combinedList = useMemo(() => {
    const list = [
      ...confirmedList.map((item) => ({ ...item, isPendingRecord: false })),
      ...pendingList.map((item) => ({ ...item, isPendingRecord: true })),
    ];

    return list.filter((item) => {
      // Tab filter
      if (activeTab === "PAID" && item.paymentStatus !== "PAID") return false;
      if (activeTab === "PENDING" && item.paymentStatus !== "PENDING") return false;

      // Search query filter
      const q = searchQuery.toLowerCase().trim();
      if (!q) return true;

      const attendees = getAttendeesFromItem(item);
      const matchesAttendee = attendees.some((att) =>
        att.name.toLowerCase().includes(q) || (att.dateOfBirth && att.dateOfBirth.includes(q))
      );

      return (
        item.registrationId?.toLowerCase().includes(q) ||
        item.primaryContactName?.toLowerCase().includes(q) ||
        item.email?.toLowerCase().includes(q) ||
        item.contactNumber?.includes(q) ||
        matchesAttendee
      );
    });
  }, [confirmedList, pendingList, activeTab, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(combinedList.length / ITEMS_PER_PAGE));
  const validCurrentPage = Math.min(Math.max(currentPage, 1), totalPages);

  const paginatedList = useMemo(() => {
    const startIdx = (validCurrentPage - 1) * ITEMS_PER_PAGE;
    return combinedList.slice(startIdx, startIdx + ITEMS_PER_PAGE);
  }, [combinedList, validCurrentPage]);

  const startIndex =
    combinedList.length === 0 ? 0 : (validCurrentPage - 1) * ITEMS_PER_PAGE + 1;
  const endIndex = Math.min(
    validCurrentPage * ITEMS_PER_PAGE,
    combinedList.length,
  );

  const getPageNumbers = () => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    if (validCurrentPage <= 4) {
      return [1, 2, 3, 4, 5, "...", totalPages];
    }
    if (validCurrentPage >= totalPages - 3) {
      return [
        1,
        "...",
        totalPages - 4,
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages,
      ];
    }
    return [
      1,
      "...",
      validCurrentPage - 1,
      validCurrentPage,
      validCurrentPage + 1,
      "...",
      totalPages,
    ];
  };

  const selectedAttendees = useMemo(() => {
    return selectedItem ? getAttendeesFromItem(selectedItem) : [];
  }, [selectedItem]);

  // CSV Export Function
  const handleExportCSV = () => {
    setIsExporting(true);
    try {
      const headers = [
        "Registration ID",
        "Registration Type",
        "Contact Name",
        "Email",
        "Phone",
        "Secondary Phone",
        "Total Attendees",
        "Attendees List (Full Name, DOB & Age)",
        "Under 5 Kids",
        "Children 5-10",
        "Ages 11+",
        "Subtotal (CAD)",
        "3% Processing Fee (CAD)",
        "Total Amount (CAD)",
        "Payment Status",
        "Stripe Session ID",
        "Payment Intent ID",
        "Registration Date",
        "Special Notes / Dietary",
      ];

      const rows = confirmedList.map((item) => {
        const details = item.ticketDetails || {};
        const under5Qty = details.under5?.quantity || 0;
        const child5to10Qty = details.child5to10?.quantity || 0;
        const ages11PlusQty =
          (details.ages11Plus?.quantity || 0) + (details.individual?.quantity || 0);

        const attendees = getAttendeesFromItem(item);
        const attendeesStr = attendees
          .map((a, i) => {
            const dobPart = a.dateOfBirth ? ` [DOB: ${a.dateOfBirth}${typeof a.age === "number" ? `, Age: ${a.age}` : ""}]` : "";
            const catPart = a.categoryLabel ? ` (${a.categoryLabel})` : "";
            return `${i + 1}. ${a.name}${dobPart}${catPart}`;
          })
          .join(" | ");

        const regType = details.registrationType || (attendees.length > 1 ? "FAMILY" : "INDIVIDUAL");

        return [
          `"${item.registrationId || ""}"`,
          `"${regType}"`,
          `"${(capitalizeWords(item.primaryContactName) || "").replace(/"/g, '""')}"`,
          `"${item.email || ""}"`,
          `"${item.countryCode || ""}${item.contactNumber || ""}"`,
          `"${item.secondaryCountryCode || ""}${item.secondaryContactNumber || ""}"`,
          item.totalAttendees || 0,
          `"${attendeesStr.replace(/"/g, '""')}"`,
          under5Qty,
          child5to10Qty,
          ages11PlusQty,
          Number(item.subtotal || 0).toFixed(2),
          Number(item.processingFee || 0).toFixed(2),
          Number(item.totalAmount || 0).toFixed(2),
          `"${item.paymentStatus || ""}"`,
          `"${item.stripeCheckoutSessionId || ""}"`,
          `"${item.stripePaymentIntentId || ""}"`,
          `"${new Date(item.createdAt).toLocaleString("en-CA")}"`,
          `"${(item.notes || "").replace(/"/g, '""')}"`,
        ].join(",");
      });

      const csvContent = "\uFEFF" + [headers.join(","), ...rows].join("\r\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute(
        "download",
        `Wolverines_Year_End_${YEAR_END_EVENT_CONFIG.eventYear}_Registrations_${new Date().toISOString().slice(0, 10)}.csv`,
      );
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error("Export failed:", err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Toast Notification */}
      {successToast && (
        <div className="fixed top-6 right-6 z-50 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold shadow-lg flex items-center gap-2 animate-in slide-in-from-top-4">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>{successToast}</span>
        </div>
      )}

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-red-50 border border-red-200 text-[#D32F2F]">
              <Sparkles className="w-5 h-5" />
            </span>
            <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">
              {YEAR_END_EVENT_CONFIG.eventName}
            </h1>
          </div>
          <p className="text-sm text-neutral-500 mt-1">
            Manage registrations, attendee tickets, Stripe payment verification, and export attendee lists.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchRegistrations}
            disabled={isLoading}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-neutral-50 text-neutral-700 hover:text-neutral-900 text-sm font-medium border border-neutral-200 shadow-xs transition cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>

          <button
            onClick={handleExportCSV}
            disabled={isExporting || confirmedList.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#D9001B] hover:bg-[#b90017] text-white text-sm font-bold shadow-sm shadow-red-600/20 transition disabled:opacity-50 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Revenue */}
        <div className="p-5 rounded-2xl bg-white border border-neutral-200 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase font-bold text-neutral-500 tracking-wider">
              Total Revenue
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-neutral-900">
            ${(stats?.totalRevenue || 0).toLocaleString("en-CA", { minimumFractionDigits: 2 })}
            <span className="text-xs text-neutral-500 ml-1 font-normal">CAD</span>
          </div>
          <div className="text-xs text-neutral-500 mt-2">
            Includes 3% processing fees (${(stats?.totalProcessingFees || 0).toFixed(2)})
          </div>
        </div>

        {/* Confirmed Registrations */}
        <div className="p-5 rounded-2xl bg-white border border-neutral-200 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase font-bold text-neutral-500 tracking-wider">
              Paid Registrations
            </span>
            <div className="w-8 h-8 rounded-lg bg-red-50 border border-red-200 flex items-center justify-center text-[#D32F2F]">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-neutral-900">
            {stats?.totalConfirmed || 0}
          </div>
          <div className="text-xs text-neutral-500 mt-2">
            {stats?.totalPending || 0} pending in checkout
          </div>
        </div>

        {/* Total Attendees */}
        <div className="p-5 rounded-2xl bg-white border border-neutral-200 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase font-bold text-neutral-500 tracking-wider">
              Total Attendees
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-neutral-900">
            {stats?.totalAttendees || 0}
          </div>
          <div className="text-xs text-neutral-500 mt-2">
            Across all confirmed submissions
          </div>
        </div>

        {/* Ticket Breakdown */}
        <div className="p-5 rounded-2xl bg-white border border-neutral-200 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase font-bold text-neutral-500 tracking-wider">
              Ticket Categories
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
              <Ticket className="w-4 h-4" />
            </div>
          </div>
          <div className="space-y-1 text-xs text-neutral-600 font-medium">
            <div className="flex justify-between text-emerald-600">
              <span>Under 5 (Free):</span>
              <span className="font-bold">{stats?.ticketBreakdown?.under5 || 0}</span>
            </div>
            <div className="flex justify-between">
              <span>Kids (5–10):</span>
              <span className="font-bold text-neutral-900">{stats?.ticketBreakdown?.child5to10 || 0}</span>
            </div>
            <div className="flex justify-between">
              <span>Ages 11+:</span>
              <span className="font-bold text-neutral-900">{stats?.ticketBreakdown?.ages11Plus || 0}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-neutral-200 shadow-xs">
        {/* Tabs */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-neutral-100 border border-neutral-200 w-full sm:w-auto">
          <button
            onClick={() => {
              setActiveTab("ALL");
              setSelectedIds([]);
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${activeTab === "ALL"
              ? "bg-[#D9001B] text-white shadow-sm"
              : "text-neutral-600 hover:text-neutral-900"
              }`}
          >
            All ({confirmedList.length + pendingList.length})
          </button>
          <button
            onClick={() => {
              setActiveTab("PAID");
              setSelectedIds([]);
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${activeTab === "PAID"
              ? "bg-[#D9001B] text-white shadow-sm"
              : "text-neutral-600 hover:text-neutral-900"
              }`}
          >
            Paid ({confirmedList.length})
          </button>
          <button
            onClick={() => {
              setActiveTab("PENDING");
              setSelectedIds([]);
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${activeTab === "PENDING"
              ? "bg-[#D9001B] text-white shadow-sm"
              : "text-neutral-600 hover:text-neutral-900"
              }`}
          >
            Pending ({pendingList.length})
          </button>
        </div>

        {/* Right side controls: Select All button + Search */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          {combinedList.length > 0 && (
            <button
              type="button"
              onClick={handleSelectAllFiltered}
              className="px-3 py-1.5 rounded-xl border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-xs font-semibold text-neutral-700 hover:text-neutral-900 transition cursor-pointer whitespace-nowrap"
            >
              {selectedIds.length === combinedList.length && combinedList.length > 0
                ? "Deselect All"
                : `Select All (${combinedList.length})`}
            </button>
          )}

          {/* Search */}
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by ID, name, email, phone..."
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl bg-neutral-50 border border-neutral-200 text-neutral-900 placeholder:text-neutral-400 focus:bg-white focus:outline-none focus:border-[#D32F2F] transition"
            />
          </div>
        </div>
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-red-50 border border-red-200 text-neutral-900 shadow-sm animate-in slide-in-from-top-2">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="inline-flex items-center justify-center min-w-[28px] h-7 px-2 rounded-lg bg-[#D9001B] text-xs font-bold text-white shadow-sm">
              {selectedIds.length}
            </span>
            <span className="text-xs font-bold text-neutral-900">
              {selectedIds.length} registration{selectedIds.length > 1 ? "s" : ""} selected
            </span>
            <span className="text-neutral-300">|</span>
            <button
              type="button"
              onClick={handleSelectAllFiltered}
              className="text-xs text-[#D9001B] hover:text-red-800 font-semibold underline cursor-pointer"
            >
              {selectedIds.length === combinedList.length
                ? "Deselect all"
                : `Select all ${combinedList.length} filtered`}
            </button>
            <span className="text-neutral-300">|</span>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="text-xs text-neutral-600 hover:text-neutral-900 transition cursor-pointer"
            >
              Clear selection
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsBulkDeleteModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#D9001B] hover:bg-[#b90017] text-white text-xs font-bold shadow-sm transition cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete Selected ({selectedIds.length})</span>
          </button>
        </div>
      )}

      {/* Registrations Table */}
      <div className="rounded-2xl bg-white border border-neutral-200 overflow-hidden shadow-sm">
        {isLoading ? (
          <div className="py-20 flex flex-col items-center justify-center text-neutral-500">
            <Loader2 className="w-8 h-8 text-[#D9001B] animate-spin mb-3" />
            <span className="text-sm">Loading registrations...</span>
          </div>
        ) : combinedList.length === 0 ? (
          <div className="py-20 text-center text-neutral-500 space-y-2">
            <Ticket className="w-10 h-10 mx-auto text-neutral-300 mb-2" />
            <p className="text-base font-bold text-neutral-900">No registrations found</p>
            <p className="text-xs text-neutral-500 max-w-sm mx-auto">
              {searchQuery
                ? `No submissions matched "${searchQuery}".`
                : "No registrations have been submitted yet."}
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-3 w-10 text-center">
                    <input
                      type="checkbox"
                      checked={
                        paginatedList.length > 0 &&
                        paginatedList.every((item) => selectedIds.includes(item.id))
                      }
                      onChange={handleSelectPage}
                      className="w-4 h-4 rounded border-neutral-300 bg-white accent-[#D9001B] cursor-pointer align-middle"
                      title={
                        paginatedList.every((item) => selectedIds.includes(item.id))
                          ? "Deselect page"
                          : "Select current page"
                      }
                    />
                  </th>
                  <th className="py-3.5 px-4">Reg ID</th>
                  <th className="py-3.5 px-4">Primary Contact</th>
                  <th className="py-3.5 px-4">Attendees & DOB</th>
                  <th className="py-3.5 px-4">Pricing</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 text-neutral-700">
                {paginatedList.map((item) => {
                  const details = item.ticketDetails || {};
                  const under5 = details.under5?.quantity || 0;
                  const child5to10 = details.child5to10?.quantity || 0;
                  const ages11 =
                    (details.ages11Plus?.quantity || 0) + (details.individual?.quantity || 0);
                  const isPaid = item.paymentStatus === "PAID";
                  const attendees = getAttendeesFromItem(item);
                  const regType =
                    details.registrationType || (attendees.length > 1 ? "FAMILY" : "INDIVIDUAL");
                  const isSelected = selectedIds.includes(item.id);

                  return (
                    <tr
                      key={item.id}
                      className={`transition-colors ${
                        isSelected
                          ? "bg-red-50/80 hover:bg-red-100/60"
                          : "hover:bg-neutral-50"
                      }`}
                    >
                      {/* Checkbox */}
                      <td className="py-4 px-3 text-center align-top">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelect(item.id)}
                          className="w-4 h-4 rounded border-neutral-300 bg-white accent-[#D9001B] cursor-pointer align-middle mt-1"
                        />
                      </td>
                      {/* Registration ID */}
                      <td className="py-4 px-4 font-mono font-bold text-neutral-900 align-top">
                        <span className="px-2.5 py-1 rounded-md bg-red-50 border border-red-200 text-[#D32F2F] inline-block">
                          {item.registrationId}
                        </span>
                        <div className="mt-1.5">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-block ${
                              regType === "FAMILY"
                                ? "bg-purple-50 text-purple-700 border border-purple-200"
                                : "bg-blue-50 text-blue-700 border border-blue-200"
                            }`}
                          >
                            {regType === "FAMILY" ? "Family Package" : "Individual"}
                          </span>
                        </div>
                      </td>

                      {/* Contact Info */}
                      <td className="py-4 px-4 align-top">
                        <div className="font-bold text-neutral-900 text-sm capitalize">
                          {capitalizeWords(item.primaryContactName)}
                        </div>
                        <div className="text-neutral-600 text-[11px] mt-0.5 flex items-center gap-1">
                          <Mail className="w-3 h-3 text-neutral-400" />
                          <span>{item.email}</span>
                        </div>
                        <div className="text-neutral-500 text-[11px] mt-0.5 flex items-center gap-1">
                          <Phone className="w-3 h-3 text-neutral-400" />
                          <span>
                            {item.countryCode} {item.contactNumber}
                          </span>
                        </div>
                      </td>

                      {/* Attendees with Name & DOB */}
                      <td className="py-4 px-4 align-top min-w-[240px] max-w-sm">
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className="font-bold text-neutral-900 flex items-center gap-1">
                            <Users className="w-3.5 h-3.5 text-neutral-500" />
                            {item.totalAttendees} {item.totalAttendees === 1 ? "Attendee" : "Attendees"}
                          </span>
                          <div className="text-[10px] text-neutral-500 flex flex-wrap gap-1">
                            {under5 > 0 && (
                              <span className="px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
                                Under 5: {under5}
                              </span>
                            )}
                            {child5to10 > 0 && (
                              <span className="px-1.5 py-0.2 rounded bg-blue-50 text-blue-700 font-semibold border border-blue-200">
                                Kids: {child5to10}
                              </span>
                            )}
                            {ages11 > 0 && (
                              <span className="px-1.5 py-0.2 rounded bg-neutral-100 text-neutral-700 font-semibold border border-neutral-200">
                                11+: {ages11}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Attendee Name & DOB Pills */}
                      
                      </td>

                      {/* Total Amount */}
                      <td className="py-4 px-4 align-top">
                        <div className="font-bold text-neutral-900 text-sm">
                          ${Number(item.totalAmount || 0).toFixed(2)} CAD
                        </div>
                        <div className="text-[10px] text-neutral-500">
                          Fee (3%): ${Number(item.processingFee || 0).toFixed(2)}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-4 px-4 align-top">
                        {isPaid ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3" />
                            PAID
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                            <Clock className="w-3 h-3" />
                            PENDING
                          </span>
                        )}
                      </td>

                      {/* Date */}
                      <td className="py-4 px-4 text-neutral-600 align-top">
                        {new Date(item.createdAt).toLocaleDateString("en-CA", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </td>

                      {/* Action */}
                      <td className="py-4 px-4 text-right align-top">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedItem(item)}
                            className="p-2 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-neutral-700 hover:text-neutral-900 border border-neutral-200 transition cursor-pointer"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setItemToDelete(item)}
                            className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-[#D32F2F] hover:text-red-700 border border-red-200 transition cursor-pointer"
                            title="Delete Registration"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          <div className="px-6 py-4 border-t border-neutral-200 bg-neutral-50 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="text-neutral-600">
              Showing <span className="font-bold text-neutral-900">{startIndex}</span> to{" "}
              <span className="font-bold text-neutral-900">{endIndex}</span> of{" "}
              <span className="font-bold text-neutral-900">{combinedList.length}</span> registrations
            </div>

            {totalPages > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={validCurrentPage === 1}
                  className="p-2 rounded-xl border border-neutral-200 bg-white text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                  title="Previous Page"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {getPageNumbers().map((pageNum, idx) => {
                  if (pageNum === "...") {
                    return (
                      <span key={`ellipsis-${idx}`} className="px-2 text-neutral-400 font-bold">
                        ...
                      </span>
                    );
                  }

                  const page = Number(pageNum);
                  const isActive = page === validCurrentPage;

                  return (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setCurrentPage(page)}
                      className={`min-w-8 h-8 px-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                        isActive
                          ? "bg-[#D9001B] text-white shadow-sm font-bold"
                          : "bg-white hover:bg-neutral-100 text-neutral-700 hover:text-neutral-900 border border-neutral-200"
                      }`}
                    >
                      {page}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={validCurrentPage === totalPages}
                  className="p-2 rounded-xl border border-neutral-200 bg-white text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                  title="Next Page"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </>
        )}
      </div>

      {/* Detail Modal */}
      {selectedItem && (
        <DetailModal
          isOpen={!!selectedItem}
          onClose={() => setSelectedItem(null)}
          title={`Registration: ${selectedItem.registrationId}`}
          subtitle={`Submitted on ${new Date(selectedItem.createdAt).toLocaleString("en-CA")}`}
          badge={
            selectedItem.paymentStatus === "PAID" ? (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                PAID
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                PENDING CHECKOUT
              </span>
            )
          }
        >
          <div className="p-6 space-y-6 text-sm text-neutral-700">
            {/* Contact Person Details */}
            <div className="bg-neutral-50 rounded-xl p-4 border border-neutral-200 space-y-3">
              <h4 className="text-xs font-bold uppercase text-neutral-500 tracking-wider flex items-center gap-2">
                <User className="w-4 h-4 text-[#D32F2F]" />
                Contact Information
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-neutral-500 block">Full Name:</span>
                  <span className="font-bold text-neutral-900 text-sm capitalize">
                    {capitalizeWords(selectedItem.primaryContactName)}
                  </span>
                </div>
                <div>
                  <span className="text-neutral-500 block">Email Address:</span>
                  <span className="font-bold text-neutral-900">{selectedItem.email}</span>
                </div>
                <div>
                  <span className="text-neutral-500 block">Phone Number:</span>
                  <span className="font-bold text-neutral-900">
                    {selectedItem.countryCode} {selectedItem.contactNumber}
                  </span>
                </div>
                {selectedItem.secondaryContactNumber && (
                  <div>
                    <span className="text-neutral-500 block">Secondary Phone:</span>
                    <span className="font-bold text-neutral-900">
                      {selectedItem.secondaryCountryCode} {selectedItem.secondaryContactNumber}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Family Members & Attendees */}
            {selectedAttendees.length > 0 && (
              <div className="bg-neutral-50 rounded-xl p-4 border border-neutral-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase text-neutral-500 tracking-wider flex items-center gap-2">
                    <Users className="w-4 h-4 text-blue-600" />
                    Family Members & Attendees ({selectedAttendees.length})
                  </h4>
                  <span className="text-xs text-neutral-500">
                    Registration Type:{" "}
                    <strong className="text-neutral-900 font-bold">
                      {selectedItem.ticketDetails?.registrationType === "FAMILY"
                        ? "Family Package"
                        : "Individual"}
                    </strong>
                  </span>
                </div>

                <div className="divide-y divide-neutral-200 rounded-lg overflow-hidden border border-neutral-200 bg-white">
                  {selectedAttendees.map((att, idx) => (
                    <div
                      key={idx}
                      className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-6 h-6 rounded-full bg-red-50 border border-red-200 text-[#D32F2F] text-xs font-bold flex items-center justify-center flex-shrink-0">
                          {idx + 1}
                        </div>
                        <div>
                          <div className="font-bold text-neutral-900 text-sm flex items-center gap-2">
                            {att.name}
                            {idx === 0 && (
                              <span className="text-[10px] font-normal px-1.5 py-0.5 rounded bg-neutral-100 text-neutral-600 border border-neutral-200">
                                Primary Contact
                              </span>
                            )}
                          </div>
                          {att.categoryLabel && (
                            <div className="text-[11px] text-neutral-500">
                              {att.categoryLabel}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-3 text-xs pl-9 sm:pl-0">
                        {att.dateOfBirth ? (
                          <div className="flex items-center gap-1.5 text-neutral-700 bg-neutral-50 px-2.5 py-1 rounded-md border border-neutral-200">
                            <Calendar className="w-3.5 h-3.5 text-[#D32F2F]" />
                            <span>
                              DOB:{" "}
                              <strong className="font-mono text-neutral-900">
                                {att.dateOfBirth}
                              </strong>
                            </span>
                            {typeof att.age === "number" && (
                              <span className="text-[11px] text-neutral-500">
                                (Age: {att.age} yrs)
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-neutral-400 italic text-xs">
                            DOB not recorded
                          </span>
                        )}

                        {typeof att.price === "number" && (
                          <span
                            className={`font-bold ${
                              att.price === 0 ? "text-emerald-600" : "text-neutral-900"
                            }`}
                          >
                            {att.price === 0 ? "FREE" : `$${att.price.toFixed(2)} CAD`}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Ticket Breakdown */}
            <div className="bg-neutral-50 rounded-xl p-4 border border-neutral-200 space-y-3">
              <h4 className="text-xs font-bold uppercase text-neutral-500 tracking-wider flex items-center gap-2">
                <Ticket className="w-4 h-4 text-amber-600" />
                Ticket Breakdown
              </h4>

              <div className="space-y-2 text-xs">
                {selectedItem.ticketDetails?.under5?.quantity > 0 && (
                  <div className="flex justify-between py-1 border-b border-neutral-200 text-emerald-600">
                    <span>
                      Children Under 5 &times; {selectedItem.ticketDetails.under5.quantity}
                    </span>
                    <span className="font-bold">FREE ($0.00)</span>
                  </div>
                )}

                {selectedItem.ticketDetails?.child5to10?.quantity > 0 && (
                  <div className="flex justify-between py-1 border-b border-neutral-200">
                    <span>
                      Children (5–10) &times; {selectedItem.ticketDetails.child5to10.quantity}
                    </span>
                    <span className="font-bold text-neutral-900">
                      ${Number(selectedItem.ticketDetails.child5to10.subtotal).toFixed(2)} CAD
                    </span>
                  </div>
                )}

                {selectedItem.ticketDetails?.ages11Plus?.quantity > 0 && (
                  <div className="flex justify-between py-1 border-b border-neutral-200">
                    <span>
                      Ages 11+ &times; {selectedItem.ticketDetails.ages11Plus.quantity}
                    </span>
                    <span className="font-bold text-neutral-900">
                      ${Number(selectedItem.ticketDetails.ages11Plus.subtotal).toFixed(2)} CAD
                    </span>
                  </div>
                )}

                {selectedItem.ticketDetails?.familyOf4?.quantity > 0 && (
                  <div className="flex justify-between py-1 border-b border-neutral-200">
                    <span>
                      Family of 4 &times; {selectedItem.ticketDetails.familyOf4.quantity}
                    </span>
                    <span className="font-bold text-neutral-900">
                      ${Number(selectedItem.ticketDetails.familyOf4.subtotal).toFixed(2)} CAD
                    </span>
                  </div>
                )}

                {selectedItem.ticketDetails?.familyOf5?.quantity > 0 && (
                  <div className="flex justify-between py-1 border-b border-neutral-200">
                    <span>
                      Family of 5 &times; {selectedItem.ticketDetails.familyOf5.quantity}
                    </span>
                    <span className="font-bold text-neutral-900">
                      ${Number(selectedItem.ticketDetails.familyOf5.subtotal).toFixed(2)} CAD
                    </span>
                  </div>
                )}

                {selectedItem.ticketDetails?.individual?.quantity > 0 && (
                  <div className="flex justify-between py-1 border-b border-neutral-200">
                    <span>
                      Individual Ticket &times; {selectedItem.ticketDetails.individual.quantity}
                    </span>
                    <span className="font-bold text-neutral-900">
                      ${Number(selectedItem.ticketDetails.individual.subtotal).toFixed(2)} CAD
                    </span>
                  </div>
                )}

                {selectedItem.ticketDetails?.family?.quantity > 0 && (
                  <div className="flex justify-between py-1 border-b border-neutral-200">
                    <span>
                      Family Package &times; {selectedItem.ticketDetails.family.quantity}
                    </span>
                    <span className="font-bold text-neutral-900">
                      ${Number(selectedItem.ticketDetails.family.subtotal).toFixed(2)} CAD
                    </span>
                  </div>
                )}

                <div className="flex justify-between pt-2 text-neutral-600">
                  <span>Tickets Subtotal</span>
                  <span>${Number(selectedItem.subtotal).toFixed(2)} CAD</span>
                </div>

                <div className="flex justify-between text-neutral-600">
                  <span>Processing Fee (3%)</span>
                  <span>${Number(selectedItem.processingFee).toFixed(2)} CAD</span>
                </div>

                <div className="flex justify-between pt-2 border-t border-neutral-200 text-sm font-bold text-neutral-900">
                  <span>Total Payable Amount</span>
                  <span className="text-[#D32F2F]">
                    ${Number(selectedItem.totalAmount).toFixed(2)} CAD
                  </span>
                </div>
              </div>
            </div>

            {/* Special Notes */}
            {selectedItem.notes && (
              <div className="bg-neutral-50 rounded-xl p-4 border border-neutral-200 space-y-1">
                <span className="text-xs font-bold uppercase text-neutral-500 tracking-wider">
                  Special Notes / Dietary Requirements:
                </span>
                <p className="text-xs text-neutral-800 leading-relaxed">{selectedItem.notes}</p>
              </div>
            )}

            {/* Payment & Stripe Identifiers */}
            <div className="bg-neutral-50 rounded-xl p-4 border border-neutral-200 space-y-2 text-[11px] font-mono text-neutral-600">
              <div className="flex items-center gap-1.5 text-neutral-800 font-bold mb-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Payment Identifiers</span>
              </div>
              <div className="break-all">
                <span className="text-neutral-500">Stripe Session:</span>{" "}
                {selectedItem.stripeCheckoutSessionId || "N/A (Complimentary)"}
              </div>
              {selectedItem.stripePaymentIntentId && (
                <div className="break-all">
                  <span className="text-neutral-500">Payment Intent:</span>{" "}
                  {selectedItem.stripePaymentIntentId}
                </div>
              )}
            </div>

            {/* Delete button in modal footer */}
            <div className="pt-4 border-t border-neutral-200 flex items-center justify-between">
              <span className="text-xs text-neutral-500">Delete this record?</span>
              <button
                type="button"
                onClick={() => {
                  const target = selectedItem;
                  setSelectedItem(null);
                  setItemToDelete(target);
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-[#D32F2F] hover:text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 transition cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Registration</span>
              </button>
            </div>
          </div>
        </DetailModal>
      )}

      {/* Delete Confirmation Modal */}
      {itemToDelete && (
        <DeleteModal
          isOpen={!!itemToDelete}
          title="Delete Registration"
          itemTitle={`${itemToDelete.registrationId} - ${capitalizeWords(itemToDelete.primaryContactName)}`}
          description={`Are you sure you want to delete this ${itemToDelete.isPendingRecord ? "pending" : "confirmed"} registration for "${itemToDelete.email}"? This action will permanently remove the record and cannot be undone.`}
          isLoading={isDeleting}
          onConfirm={handleDeleteConfirm}
          onClose={() => setItemToDelete(null)}
        />
      )}

      {/* Bulk Delete Confirmation Modal */}
      {isBulkDeleteModalOpen && (
        <DeleteModal
          isOpen={isBulkDeleteModalOpen}
          title={`Delete ${selectedIds.length} Selected Registrations`}
          itemTitle={`${selectedIds.length} registration(s) selected`}
          description={`Are you sure you want to permanently delete all ${selectedIds.length} selected registration(s)? This action will remove both pending and confirmed registrations from the database and cannot be undone.`}
          confirmText={`Delete ${selectedIds.length} Records`}
          isLoading={isBulkDeleting}
          onConfirm={handleBulkDeleteConfirm}
          onClose={() => setIsBulkDeleteModalOpen(false)}
        />
      )}
    </div>
  );
}
