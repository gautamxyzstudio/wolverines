"use client";

import { useEffect, useState, useMemo } from "react";
import {
  Search,
  Sun,
  Snowflake,
  Eye,
  Calendar,
  Phone,
  Mail,
  MapPin,
  Users,
  CreditCard,
  RefreshCw,
  Loader2,
  Trash2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  adminFetch,
  formatCurrency,
  formatDate,
  formatDateTime,
} from "@/app/lib/admin-api";
import DetailModal from "@/components/admin/DetailModal";
import DeleteModal from "@/components/admin/DeleteModal";

type TabType = "summer" | "winter";

export default function CampRegistrationsPage() {
  const [activeTab, setActiveTab] = useState<TabType>("summer");
  const [summerList, setSummerList] = useState<any[]>([]);
  const [winterList, setWinterList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedItem, setSelectedItem] = useState<any | null>(null);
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
    setSelectedIds([]);
  }, [activeTab, searchQuery]);

  const fetchRegistrations = async () => {
    setIsLoading(true);
    try {
      const [summerRes, winterRes] = await Promise.all([
        adminFetch("/api/summer-camp"),
        adminFetch("/api/winter-camp"),
      ]);

      setSummerList(Array.isArray(summerRes.data) ? summerRes.data : []);
      setWinterList(Array.isArray(winterRes.data) ? winterRes.data : []);
    } catch (error) {
      console.error("Failed to fetch registrations", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!itemToDelete) return;
    setIsDeleting(true);
    try {
      const endpoint =
        activeTab === "summer"
          ? `/api/summer-camp/${itemToDelete.id}`
          : `/api/winter-camp/${itemToDelete.id}`;
      const res = await adminFetch(endpoint, { method: "DELETE" });

      if (res.success) {
        showSuccess(
          `Registration "${itemToDelete.registrationId}" deleted successfully.`
        );
        setItemToDelete(null);
        await fetchRegistrations();
      } else {
        alert(res.message || "Failed to delete registration.");
      }
    } catch (err: any) {
      console.error("Delete registration error:", err);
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
    const allIds = filteredList.map((item) => item.id);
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
      const endpoint =
        activeTab === "summer" ? "/api/summer-camp" : "/api/winter-camp";
      const res = await adminFetch(endpoint, {
        method: "DELETE",
        body: JSON.stringify({ ids: selectedIds }),
      });

      if (res.success) {
        showSuccess(
          `${selectedIds.length} ${activeTab === "summer" ? "Summer" : "Winter"} camp registration(s) deleted successfully.`
        );
        setSelectedIds([]);
        setIsBulkDeleteModalOpen(false);
        await fetchRegistrations();
      } else {
        alert(res.message || "Failed to delete registrations.");
      }
    } catch (err: any) {
      console.error("Bulk delete error:", err);
      alert(err.message || "Failed to delete registrations.");
    } finally {
      setIsBulkDeleting(false);
    }
  };

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const currentList = activeTab === "summer" ? summerList : winterList;

  const filteredList = currentList.filter((item) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;

    return (
      item.registrationId?.toLowerCase().includes(q) ||
      item.parentGuardianName?.toLowerCase().includes(q) ||
      item.email?.toLowerCase().includes(q) ||
      item.contactNumber?.includes(q) ||
      item.city?.toLowerCase().includes(q)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filteredList.length / ITEMS_PER_PAGE));
  const validCurrentPage = Math.min(Math.max(currentPage, 1), totalPages);

  const paginatedList = useMemo(() => {
    const startIdx = (validCurrentPage - 1) * ITEMS_PER_PAGE;
    return filteredList.slice(startIdx, startIdx + ITEMS_PER_PAGE);
  }, [filteredList, validCurrentPage]);

  const startIndex =
    filteredList.length === 0 ? 0 : (validCurrentPage - 1) * ITEMS_PER_PAGE + 1;
  const endIndex = Math.min(
    validCurrentPage * ITEMS_PER_PAGE,
    filteredList.length,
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

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Toast Notification */}
      {successToast && (
        <div className="fixed top-6 right-6 z-50 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold shadow-lg flex items-center gap-2 animate-in slide-in-from-top-4">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>{successToast}</span>
        </div>
      )}

      {/* Top Header & Navigation Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Module Switcher Tabs */}
        <div className="inline-flex p-1.5 rounded-2xl bg-neutral-100 border border-neutral-200">
          <button
            onClick={() => {
              setActiveTab("summer");
              setSearchQuery("");
            }}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "summer"
                ? "bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-md shadow-orange-600/20"
                : "text-neutral-600 hover:text-neutral-900"
            }`}
          >
            <Sun className="h-4 w-4" />
            Summer Camp ({summerList.length})
          </button>

          <button
            onClick={() => {
              setActiveTab("winter");
              setSearchQuery("");
            }}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "winter"
                ? "bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-md shadow-blue-600/20"
                : "text-neutral-600 hover:text-neutral-900"
            }`}
          >
            <Snowflake className="h-4 w-4" />
            Winter Camp ({winterList.length})
          </button>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={fetchRegistrations}
            disabled={isLoading}
            className="p-2.5 rounded-xl bg-white border border-neutral-200 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50 shadow-xs transition-colors cursor-pointer"
            title="Refresh list"
          >
            <RefreshCw
              className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
            />
          </button>
        </div>
      </div>

      {/* Search Bar & Select All */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search ${activeTab === "summer" ? "Summer" : "Winter"} camp registrations by ID, parent name, email, city...`}
            className="w-full pl-11 pr-4 py-3 rounded-2xl bg-white border border-neutral-200 text-neutral-900 placeholder-neutral-400 text-sm focus:outline-none focus:border-[#D32F2F] focus:ring-1 focus:ring-[#D32F2F] shadow-xs transition-all"
          />
        </div>

        {filteredList.length > 0 && (
          <button
            type="button"
            onClick={handleSelectAllFiltered}
            className="px-4 py-3 rounded-2xl border border-neutral-200 bg-white hover:bg-neutral-50 text-xs font-semibold text-neutral-700 hover:text-neutral-900 shadow-xs transition cursor-pointer whitespace-nowrap self-stretch sm:self-auto flex items-center justify-center"
          >
            {selectedIds.length === filteredList.length && filteredList.length > 0
              ? "Deselect All"
              : `Select All (${filteredList.length})`}
          </button>
        )}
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
              {selectedIds.length === filteredList.length
                ? "Deselect all"
                : `Select all ${filteredList.length} filtered`}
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
      <div className="rounded-3xl bg-white border border-neutral-200 overflow-hidden shadow-sm">
        {isLoading ? (
          <div className="py-20 flex flex-col items-center justify-center text-neutral-500">
            <Loader2 className="h-8 w-8 animate-spin text-[#D32F2F] mb-3" />
            <p className="text-xs uppercase tracking-wider font-semibold">
              Loading registrations...
            </p>
          </div>
        ) : filteredList.length === 0 ? (
          <div className="py-16 text-center text-neutral-500 text-sm">
            No {activeTab} camp registrations match your search criteria.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50 text-neutral-600 uppercase tracking-wider text-[11px] font-bold">
                  <th className="py-4 px-4 w-10 text-center">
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
                  <th className="py-4 px-6">Registration ID &amp; Parent</th>
                  <th className="py-4 px-6">Contact Info</th>
                  <th className="py-4 px-6">Children</th>
                  <th className="py-4 px-6 text-right">Total Paid</th>
                  <th className="py-4 px-6">Date</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {paginatedList.map((item) => {
                  const children = Array.isArray(item.children)
                    ? item.children
                    : typeof item.children === "string"
                      ? JSON.parse(item.children || "[]")
                      : [];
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
                      <td className="py-4 px-4 text-center align-middle">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelect(item.id)}
                          className="w-4 h-4 rounded border-neutral-300 bg-white accent-[#D9001B] cursor-pointer align-middle"
                        />
                      </td>
                      {/* Name / ID */}
                      <td className="py-4 px-6">
                        <div>
                          <div className="font-bold text-neutral-900 text-sm">
                            {item.parentGuardianName}
                          </div>
                          <div className="text-[11px] font-mono text-neutral-500 mt-0.5">
                            {item.registrationId}
                          </div>
                        </div>
                      </td>

                      {/* Contact */}
                      <td className="py-4 px-6 text-neutral-700 space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <Mail className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
                          <span>{item.email}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-neutral-500 text-[11px]">
                          <Phone className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
                          <span>
                            {item.countryCode} {item.contactNumber}
                          </span>
                        </div>
                      </td>

                      {/* Children Count */}
                      <td className="py-4 px-6">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-neutral-100 border border-neutral-200 text-neutral-700">
                          <Users className="h-3.5 w-3.5 text-neutral-500" />
                          {children.length}{" "}
                          {children.length === 1 ? "Child" : "Children"}
                        </span>
                      </td>

                      {/* Total Amount */}
                      <td className="py-4 px-6 text-right font-extrabold text-emerald-600 text-sm">
                        {formatCurrency(item.totalAmount)}
                      </td>

                      {/* Date */}
                      <td className="py-4 px-6 text-neutral-600 font-medium text-xs">
                        {formatDate(item.createdAt)}
                      </td>

                      {/* Action View & Delete */}
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setSelectedItem(item)}
                            className="px-3 py-1.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-700 hover:text-neutral-900 border border-neutral-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                            title="View Details"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => setItemToDelete(item)}
                            className="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-[#D32F2F] hover:text-red-700 border border-red-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                            title="Delete Registration"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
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
                <span className="font-bold text-neutral-900">{filteredList.length}</span> registrations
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

      {/* Details Modal */}
      {selectedItem && (
        <DetailModal
          isOpen={!!selectedItem}
          title={`${activeTab === "summer" ? "Summer" : "Winter"} Camp Registration`}
          subtitle={`Registration ID: ${selectedItem.registrationId}`}
          onClose={() => setSelectedItem(null)}
          maxWidth="max-w-3xl"
        >
          <div className="space-y-6">
            {/* Parent & Contact Grid */}
            <div>
              <h4 className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-3">
                Parent / Guardian Information
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4 rounded-2xl bg-neutral-50 border border-neutral-200">
                <div>
                  <p className="text-[10px] text-neutral-500 uppercase font-semibold">
                    Parent Name
                  </p>
                  <p className="text-sm font-bold text-neutral-900 mt-0.5">
                    {selectedItem.parentGuardianName}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-neutral-500 uppercase font-semibold">
                    Relation
                  </p>
                  <p className="text-sm text-neutral-700 mt-0.5">
                    {selectedItem.relationToChild || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-neutral-500 uppercase font-semibold">
                    Email
                  </p>
                  <p className="text-sm text-neutral-700 mt-0.5">
                    {selectedItem.email}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-neutral-500 uppercase font-semibold">
                    Primary Contact
                  </p>
                  <p className="text-sm text-neutral-700 mt-0.5">
                    {selectedItem.countryCode} {selectedItem.contactNumber}
                  </p>
                </div>
                {selectedItem.secondaryContactNumber && (
                  <div>
                    <p className="text-[10px] text-neutral-500 uppercase font-semibold">
                      Secondary Contact
                    </p>
                    <p className="text-sm text-neutral-700 mt-0.5">
                      {selectedItem.secondaryCountryCode}{" "}
                      {selectedItem.secondaryContactNumber}
                    </p>
                  </div>
                )}
                <div>
                  <p className="text-[10px] text-neutral-500 uppercase font-semibold">
                    Location
                  </p>
                  <p className="text-sm text-neutral-700 mt-0.5">
                    {[
                      selectedItem.address,
                      selectedItem.city,
                      selectedItem.postalCode,
                      selectedItem.country,
                    ]
                      .filter(Boolean)
                      .join(", ") || "N/A"}
                  </p>
                </div>
              </div>
            </div>

            {/* Children List */}
            <div>
              <h4 className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-3">
                Registered Children
              </h4>
              <div className="space-y-3">
                {(() => {
                  const children = Array.isArray(selectedItem.children)
                    ? selectedItem.children
                    : typeof selectedItem.children === "string"
                      ? JSON.parse(selectedItem.children || "[]")
                      : [];

                  if (children.length === 0) {
                    return (
                      <p className="text-xs text-neutral-500">
                        No child details found.
                      </p>
                    );
                  }

                  return children.map((c: any, index: number) => (
                    <div
                      key={index}
                      className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="h-6 w-6 rounded-full bg-red-50 border border-red-200 text-[#D32F2F] font-bold text-xs flex items-center justify-center">
                            {index + 1}
                          </span>
                          <span className="font-bold text-neutral-900 text-sm">
                            {c.name || c.childName || `Child ${index + 1}`}
                          </span>
                          {c.gender && (
                            <span className="text-[10px] px-2 py-0.5 rounded bg-white border border-neutral-200 text-neutral-600 uppercase">
                              {c.gender}
                            </span>
                          )}
                        </div>
                        <div className="mt-1 text-xs text-neutral-500 flex flex-wrap gap-x-4 gap-y-1">
                          {c.dateOfBirth && (
                            <span>DOB: {formatDate(c.dateOfBirth)}</span>
                          )}
                          {c.age !== undefined && c.age !== null && (
                            <span>Age: {c.age} yrs</span>
                          )}
                          {c.tierLabel && (
                            <span className="text-neutral-700 font-medium">
                              Tier: {c.tierLabel}
                            </span>
                          )}
                          {c.discountLabel && c.discountPercent > 0 && (
                            <span className="text-amber-600 font-medium">
                              {c.discountLabel}
                            </span>
                          )}
                          {c.experienceLevel && (
                            <span>Exp: {c.experienceLevel}</span>
                          )}
                        </div>
                        {c.medicalConditions && (
                          <p className="mt-1.5 text-xs text-amber-700 font-medium">
                            Medical notes: {c.medicalConditions}
                          </p>
                        )}
                      </div>

                      {c.fee !== undefined && (
                        <div className="text-right">
                          <p className="text-[10px] text-neutral-500 uppercase font-semibold">
                            Tier Fee
                          </p>
                          <p className="text-sm font-bold text-emerald-600">
                            {formatCurrency(c.fee)}
                          </p>
                        </div>
                      )}
                    </div>
                  ));
                })()}
              </div>
            </div>

            {/* Payment Breakdown */}
            <div>
              <h4 className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-3">
                Payment &amp; Transaction Breakdown
              </h4>
              <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-2 text-xs">
                <div className="flex justify-between text-neutral-700">
                  <span>Subtotal</span>
                  <span>{formatCurrency(selectedItem.subtotal)}</span>
                </div>
                {parseFloat(selectedItem.siblingDiscount || 0) > 0 && (
                  <div className="flex justify-between text-amber-600">
                    <span>Sibling Discount</span>
                    <span>-{formatCurrency(selectedItem.siblingDiscount)}</span>
                  </div>
                )}
                {parseFloat(selectedItem.processingFee || 0) > 0 && (
                  <div className="flex justify-between text-neutral-500">
                    <span>Processing Fee</span>
                    <span>+{formatCurrency(selectedItem.processingFee)}</span>
                  </div>
                )}
                <div className="pt-2 border-t border-neutral-200 flex justify-between font-extrabold text-sm text-neutral-900">
                  <span>Total Paid</span>
                  <span className="text-emerald-600">
                    {formatCurrency(selectedItem.totalAmount)}
                  </span>
                </div>
                {selectedItem.stripeCheckoutSessionId && (
                  <div className="pt-2 border-t border-neutral-200 flex justify-between text-[11px] text-neutral-500 font-mono">
                    <span>Stripe Session ID</span>
                    <span className="truncate max-w-[200px]">
                      {selectedItem.stripeCheckoutSessionId}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {selectedItem.message && (
              <div>
                <h4 className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-2">
                  Parent Message / Notes
                </h4>
                <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200 text-xs text-neutral-700 leading-relaxed">
                  {selectedItem.message}
                </div>
              </div>
            )}

            {/* Delete button inside modal */}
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
          title={`Delete ${activeTab === "summer" ? "Summer" : "Winter"} Camp Registration`}
          itemTitle={`${itemToDelete.registrationId} - ${itemToDelete.parentGuardianName}`}
          description={`Are you sure you want to delete this camp registration for "${itemToDelete.email}"? This action will permanently remove the record and cannot be undone.`}
          isLoading={isDeleting}
          onConfirm={handleDeleteConfirm}
          onClose={() => setItemToDelete(null)}
        />
      )}

      {/* Bulk Delete Confirmation Modal */}
      {isBulkDeleteModalOpen && (
        <DeleteModal
          isOpen={isBulkDeleteModalOpen}
          title={`Delete ${selectedIds.length} ${activeTab === "summer" ? "Summer" : "Winter"} Camp Registrations`}
          itemTitle={`${selectedIds.length} registration(s) selected`}
          description={`Are you sure you want to permanently delete all ${selectedIds.length} selected camp registration(s)? This action cannot be undone.`}
          confirmText={`Delete ${selectedIds.length} Records`}
          isLoading={isBulkDeleting}
          onConfirm={handleBulkDeleteConfirm}
          onClose={() => setIsBulkDeleteModalOpen(false)}
        />
      )}
    </div>
  );
}
