"use client";

import { useEffect, useState, useMemo } from "react";
import {
  Search,
  MessageSquare,
  Eye,
  Mail,
  Phone,
  RefreshCw,
  Loader2,
  ExternalLink,
  Trash2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { adminFetch, formatDate } from "@/app/lib/admin-api";
import DetailModal from "@/components/admin/DetailModal";
import DeleteModal from "@/components/admin/DeleteModal";

export default function GeneralEnquiriesPage() {
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedInquiry, setSelectedInquiry] = useState<any | null>(null);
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
  }, [searchQuery]);

  const fetchInquiries = async () => {
    setIsLoading(true);
    try {
      const res = await adminFetch("/api/contact-us");
      setInquiries(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error("Failed to fetch general enquiries", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!itemToDelete) return;
    setIsDeleting(true);
    try {
      const res = await adminFetch(`/api/contact-us/${itemToDelete.id}`, {
        method: "DELETE",
      });

      if (res.success) {
        showSuccess(
          `Enquiry from "${itemToDelete.fullName}" deleted successfully.`
        );
        setItemToDelete(null);
        await fetchInquiries();
      } else {
        alert(res.message || "Failed to delete enquiry.");
      }
    } catch (err: any) {
      console.error("Delete enquiry error:", err);
      alert(err.message || "Failed to delete enquiry.");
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
      const res = await adminFetch("/api/contact-us", {
        method: "DELETE",
        body: JSON.stringify({ ids: selectedIds }),
      });

      if (res.success) {
        showSuccess(
          `${selectedIds.length} enquiry/enquiries deleted successfully.`
        );
        setSelectedIds([]);
        setIsBulkDeleteModalOpen(false);
        await fetchInquiries();
      } else {
        alert(res.message || "Failed to delete enquiries.");
      }
    } catch (err: any) {
      console.error("Bulk delete error:", err);
      alert(err.message || "Failed to delete enquiries.");
    } finally {
      setIsBulkDeleting(false);
    }
  };

  useEffect(() => {
    fetchInquiries();
  }, []);

  const filteredList = inquiries.filter((item) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      item.fullName?.toLowerCase().includes(q) ||
      item.email?.toLowerCase().includes(q) ||
      item.contactNumber?.includes(q) ||
      item.message?.toLowerCase().includes(q)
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

      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-neutral-900 flex items-center gap-2.5">
            <MessageSquare className="h-5 w-5 text-[#D32F2F]" />
            General Enquiries ({inquiries.length})
          </h2>
          <p className="text-xs text-neutral-500 mt-1">
            Incoming contact messages, website inquiries, and player questions
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchInquiries}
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
            placeholder="Search enquiries by name, email, phone number, or message text..."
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
              {selectedIds.length} enquiry/enquiries selected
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

      {/* Enquiries Table */}
      <div className="rounded-3xl bg-white border border-neutral-200 overflow-hidden shadow-sm">
        {isLoading ? (
          <div className="py-20 flex flex-col items-center justify-center text-neutral-500">
            <Loader2 className="h-8 w-8 animate-spin text-[#D32F2F] mb-3" />
            <p className="text-xs uppercase tracking-wider font-semibold">
              Loading enquiries...
            </p>
          </div>
        ) : filteredList.length === 0 ? (
          <div className="py-16 text-center text-neutral-500 text-sm">
            No enquiries match your search criteria.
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
                  <th className="py-4 px-6">Sender Details</th>
                  <th className="py-4 px-6">Contact Info</th>
                  <th className="py-4 px-6">Message Preview</th>
                  <th className="py-4 px-6">Date Received</th>
                  <th className="py-4 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {paginatedList.map((item) => {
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
                    {/* Full Name */}
                    <td className="py-4 px-6">
                      <div className="font-bold text-neutral-900 text-sm">
                        {item.fullName}
                      </div>
                      <div className="text-[11px] font-mono text-neutral-500 mt-0.5">
                        Ref: {item.id.slice(0, 10)}...
                      </div>
                    </td>

                    {/* Contact */}
                    <td className="py-4 px-6 text-neutral-700 space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <Mail className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
                        <a
                          href={`mailto:${item.email}`}
                          className="hover:text-neutral-950 transition-colors"
                        >
                          {item.email}
                        </a>
                      </div>
                      <div className="flex items-center gap-1.5 text-neutral-500 text-[11px]">
                        <Phone className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
                        <span>
                          {item.countryCode} {item.contactNumber}
                        </span>
                      </div>
                    </td>

                    {/* Message Preview */}
                    <td className="py-4 px-6 max-w-xs">
                      <p className="text-neutral-600 text-xs line-clamp-2 leading-relaxed">
                        {item.message || "No message provided."}
                      </p>
                    </td>

                    {/* Date */}
                    <td className="py-4 px-6">
                      <div className="text-xs text-neutral-600 font-medium">
                        {formatDate(item.createdAt)}
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedInquiry(item)}
                          className="px-3.5 py-1.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-700 hover:text-neutral-900 border border-neutral-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                          title="View Details"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => setItemToDelete(item)}
                          className="px-3.5 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-[#D32F2F] hover:text-red-700 border border-red-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                          title="Delete Enquiry"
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
                <span className="font-bold text-neutral-900">{filteredList.length}</span> enquiries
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

      {/* View Detail Modal */}
      {selectedInquiry && (
        <DetailModal
          isOpen={!!selectedInquiry}
          title="General Enquiry Details"
          subtitle={selectedInquiry.fullName}
          badge={
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-[#D32F2F] border border-red-200">
              Inquiry
            </span>
          }
          onClose={() => setSelectedInquiry(null)}
          maxWidth="max-w-2xl"
        >
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-neutral-50 border border-neutral-200">
              <div>
                <p className="text-[11px] text-neutral-500 uppercase tracking-wider font-semibold">
                  Sender Name
                </p>
                <p className="text-sm font-bold text-neutral-900 mt-1">
                  {selectedInquiry.fullName}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-neutral-500 uppercase tracking-wider font-semibold">
                  Date Received
                </p>
                <p className="text-sm text-neutral-700 mt-1">
                  {formatDate(selectedInquiry.createdAt)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-neutral-500 uppercase tracking-wider font-semibold">
                  Email Address
                </p>
                <p className="text-sm text-neutral-700 mt-1">
                  {selectedInquiry.email}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-neutral-500 uppercase tracking-wider font-semibold">
                  Contact Number
                </p>
                <p className="text-sm text-neutral-700 mt-1">
                  <a
                    href={`tel:${selectedInquiry.countryCode}${selectedInquiry.contactNumber}`}
                    className="hover:text-neutral-950 transition-colors"
                  >
                    {selectedInquiry.countryCode}{" "}
                    {selectedInquiry.contactNumber}
                  </a>
                </p>
              </div>
            </div>

            <div>
              <p className="text-xs font-bold text-neutral-600 uppercase tracking-wider mb-2">
                Inquiry Message
              </p>
              <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200 text-sm text-neutral-800 leading-relaxed whitespace-pre-wrap">
                {selectedInquiry.message || "No message provided."}
              </div>
            </div>

            {/* Delete button inside modal */}
            <div className="pt-4 border-t border-neutral-200 flex items-center justify-between">
              <span className="text-xs text-neutral-500">Delete this enquiry?</span>
              <button
                type="button"
                onClick={() => {
                  const target = selectedInquiry;
                  setSelectedInquiry(null);
                  setItemToDelete(target);
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-[#D32F2F] hover:text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 transition cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Enquiry</span>
              </button>
            </div>
          </div>
        </DetailModal>
      )}

      {/* Delete Confirmation Modal */}
      {itemToDelete && (
        <DeleteModal
          isOpen={!!itemToDelete}
          title="Delete General Enquiry"
          itemTitle={itemToDelete.fullName}
          description={`Are you sure you want to delete this enquiry from "${itemToDelete.email}"? This action will permanently remove the record.`}
          isLoading={isDeleting}
          onConfirm={handleDeleteConfirm}
          onClose={() => setItemToDelete(null)}
        />
      )}

      {/* Bulk Delete Confirmation Modal */}
      {isBulkDeleteModalOpen && (
        <DeleteModal
          isOpen={isBulkDeleteModalOpen}
          title={`Delete ${selectedIds.length} General Enquiries`}
          itemTitle={`${selectedIds.length} enquiry/enquiries selected`}
          description={`Are you sure you want to permanently delete all ${selectedIds.length} selected enquiry/enquiries? This action cannot be undone.`}
          confirmText={`Delete ${selectedIds.length} Enquiries`}
          isLoading={isBulkDeleting}
          onConfirm={handleBulkDeleteConfirm}
          onClose={() => setIsBulkDeleteModalOpen(false)}
        />
      )}
    </div>
  );
}
