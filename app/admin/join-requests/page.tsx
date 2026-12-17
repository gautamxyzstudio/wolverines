"use client";

import { useEffect, useState, useMemo } from "react";
import {
  Search,
  Eye,
  Mail,
  Phone,
  MapPin,
  RefreshCw,
  Loader2,
  Trash2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { adminFetch, formatDate, formatDateTime } from "@/app/lib/admin-api";
import DetailModal from "@/components/admin/DetailModal";
import DeleteModal from "@/components/admin/DeleteModal";

export default function JoinRequestsPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRequest, setSelectedRequest] = useState<any | null>(null);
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

  const fetchJoinRequests = async () => {
    setIsLoading(true);
    try {
      const res = await adminFetch("/api/join-our-club");
      setRequests(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error("Failed to load join club requests", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!itemToDelete) return;
    setIsDeleting(true);
    try {
      const res = await adminFetch(`/api/join-our-club/${itemToDelete.id}`, {
        method: "DELETE",
      });

      if (res.success) {
        showSuccess(
          `Join request for "${itemToDelete.childName}" deleted successfully.`
        );
        setItemToDelete(null);
        await fetchJoinRequests();
      } else {
        alert(res.message || "Failed to delete join request.");
      }
    } catch (err: any) {
      console.error("Delete join request error:", err);
      alert(err.message || "Failed to delete join request.");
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
    const pageIds = paginatedRequests.map((item) => item.id);
    const allPageSelected =
      pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));
    if (allPageSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const handleSelectAllFiltered = () => {
    const allIds = filteredRequests.map((item) => item.id);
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
      const res = await adminFetch("/api/join-our-club", {
        method: "DELETE",
        body: JSON.stringify({ ids: selectedIds }),
      });

      if (res.success) {
        showSuccess(
          `${selectedIds.length} join request(s) deleted successfully.`
        );
        setSelectedIds([]);
        setIsBulkDeleteModalOpen(false);
        await fetchJoinRequests();
      } else {
        alert(res.message || "Failed to delete join requests.");
      }
    } catch (err: any) {
      console.error("Bulk delete error:", err);
      alert(err.message || "Failed to delete join requests.");
    } finally {
      setIsBulkDeleting(false);
    }
  };

  useEffect(() => {
    fetchJoinRequests();
  }, []);

  const filteredRequests = requests.filter((r) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      r.childName?.toLowerCase().includes(q) ||
      r.parentGuardianName?.toLowerCase().includes(q) ||
      r.email?.toLowerCase().includes(q) ||
      r.contactNumber?.includes(q) ||
      r.city?.toLowerCase().includes(q)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filteredRequests.length / ITEMS_PER_PAGE));
  const validCurrentPage = Math.min(Math.max(currentPage, 1), totalPages);

  const paginatedRequests = useMemo(() => {
    const startIdx = (validCurrentPage - 1) * ITEMS_PER_PAGE;
    return filteredRequests.slice(startIdx, startIdx + ITEMS_PER_PAGE);
  }, [filteredRequests, validCurrentPage]);

  const startIndex =
    filteredRequests.length === 0 ? 0 : (validCurrentPage - 1) * ITEMS_PER_PAGE + 1;
  const endIndex = Math.min(
    validCurrentPage * ITEMS_PER_PAGE,
    filteredRequests.length,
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

      {/* Top Header & Search & Select All */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row items-center gap-3 flex-1 max-w-xl">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search applicants by child, parent, email, city..."
              className="w-full pl-11 pr-4 py-2.5 rounded-2xl bg-white border border-neutral-200 text-neutral-900 placeholder-neutral-400 text-sm focus:outline-none focus:border-[#D32F2F] focus:ring-1 focus:ring-[#D32F2F] shadow-xs transition-all"
            />
          </div>

          {filteredRequests.length > 0 && (
            <button
              type="button"
              onClick={handleSelectAllFiltered}
              className="px-3.5 py-2.5 rounded-2xl border border-neutral-200 bg-white hover:bg-neutral-50 text-xs font-semibold text-neutral-700 hover:text-neutral-900 shadow-xs transition cursor-pointer whitespace-nowrap self-stretch sm:self-auto flex items-center justify-center"
            >
              {selectedIds.length === filteredRequests.length && filteredRequests.length > 0
                ? "Deselect All"
                : `Select All (${filteredRequests.length})`}
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchJoinRequests}
            disabled={isLoading}
            className="p-2.5 rounded-xl bg-white border border-neutral-200 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50 shadow-xs transition-colors cursor-pointer"
            title="Refresh requests"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          </button>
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
              {selectedIds.length} request(s) selected
            </span>
            <span className="text-neutral-300">|</span>
            <button
              type="button"
              onClick={handleSelectAllFiltered}
              className="text-xs text-[#D9001B] hover:text-red-800 font-semibold underline cursor-pointer"
            >
              {selectedIds.length === filteredRequests.length
                ? "Deselect all"
                : `Select all ${filteredRequests.length} filtered`}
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

      {/* Requests Table */}
      <div className="rounded-3xl bg-white border border-neutral-200 overflow-hidden shadow-sm">
        {isLoading ? (
          <div className="py-20 flex flex-col items-center justify-center text-neutral-500">
            <Loader2 className="h-8 w-8 animate-spin text-[#D32F2F] mb-3" />
            <p className="text-xs uppercase tracking-wider font-semibold">Loading join requests...</p>
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="py-16 text-center text-neutral-500 text-sm">
            No club join requests found.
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
                        paginatedRequests.length > 0 &&
                        paginatedRequests.every((r) => selectedIds.includes(r.id))
                      }
                      onChange={handleSelectPage}
                      className="w-4 h-4 rounded border-neutral-300 bg-white accent-[#D9001B] cursor-pointer align-middle"
                      title={
                        paginatedRequests.every((r) => selectedIds.includes(r.id))
                          ? "Deselect page"
                          : "Select current page"
                      }
                    />
                  </th>
                  <th className="py-4 px-6">Child Applicant</th>
                  <th className="py-4 px-6">Parent / Guardian</th>
                  <th className="py-4 px-6">Contact Info</th>
                  <th className="py-4 px-6">Location</th>
                  <th className="py-4 px-6">Submitted</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {paginatedRequests.map((r) => {
                  const isSelected = selectedIds.includes(r.id);

                  return (
                    <tr
                      key={r.id}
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
                          onChange={() => toggleSelect(r.id)}
                          className="w-4 h-4 rounded border-neutral-300 bg-white accent-[#D9001B] cursor-pointer align-middle"
                        />
                      </td>
                    {/* Child Name */}
                    <td className="py-4 px-6">
                      <div className="font-bold text-neutral-900 text-sm">
                        {r.childName}
                      </div>
                      {r.gender && (
                        <div className="text-[11px] text-neutral-500 mt-0.5">
                          <span className="px-1.5 py-0.5 rounded bg-neutral-100 border border-neutral-200 text-neutral-600 uppercase text-[10px]">
                            {r.gender}
                          </span>
                        </div>
                      )}
                    </td>

                    {/* Parent Name */}
                    <td className="py-4 px-6">
                      <div className="font-semibold text-neutral-800">
                        {r.parentGuardianName}
                      </div>
                      <div className="text-[11px] text-neutral-500">
                        {r.relationToChild || "Parent"}
                      </div>
                    </td>

                    {/* Contact */}
                    <td className="py-4 px-6 text-neutral-700 space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <Mail className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
                        <span>{r.email}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-neutral-500 text-[11px]">
                        <Phone className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
                        <span>
                          {r.countryCode} {r.contactNumber}
                        </span>
                      </div>
                    </td>

                    {/* Location */}
                    <td className="py-4 px-6 text-neutral-600">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
                        <span>{r.city || "Abbotsford"}, {r.country || "Canada"}</span>
                      </div>
                    </td>

                    {/* Date */}
                    <td className="py-4 px-6 text-neutral-600">
                      {formatDate(r.createdAt)}
                    </td>

                    {/* Action */}
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedRequest(r)}
                          className="px-3.5 py-1.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-700 hover:text-neutral-900 border border-neutral-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                          title="View Details"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => setItemToDelete(r)}
                          className="px-3.5 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-[#D32F2F] hover:text-red-700 border border-red-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                          title="Delete Join Request"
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
                <span className="font-bold text-neutral-900">{filteredRequests.length}</span> requests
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

      {/* Detailed Modal */}
      {selectedRequest && (
        <DetailModal
          isOpen={!!selectedRequest}
          title="Club Membership Application"
          subtitle={`Applicant: ${selectedRequest.childName}`}
          onClose={() => setSelectedRequest(null)}
          maxWidth="max-w-2xl"
        >
          <div className="space-y-6">
            {/* Child Profile */}
            <div>
              <h4 className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-3">
                Child / Player Profile
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-neutral-50 border border-neutral-200">
                <div>
                  <p className="text-[10px] text-neutral-500 uppercase font-semibold">Child Full Name</p>
                  <p className="text-sm font-bold text-neutral-900 mt-0.5">{selectedRequest.childName}</p>
                </div>
                <div>
                  <p className="text-[10px] text-neutral-500 uppercase font-semibold">Date of Birth</p>
                  <p className="text-sm text-neutral-700 mt-0.5">{formatDate(selectedRequest.dateOfBirth)}</p>
                </div>
                <div>
                  <p className="text-[10px] text-neutral-500 uppercase font-semibold">Gender</p>
                  <p className="text-sm text-neutral-700 mt-0.5 capitalize">{selectedRequest.gender || "Not specified"}</p>
                </div>
              </div>
            </div>

            {/* Parent & Contact Details */}
            <div>
              <h4 className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-3">
                Parent / Guardian Contact
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-neutral-50 border border-neutral-200">
                <div>
                  <p className="text-[10px] text-neutral-500 uppercase font-semibold">Guardian Name</p>
                  <p className="text-sm font-bold text-neutral-900 mt-0.5">{selectedRequest.parentGuardianName}</p>
                </div>
                <div>
                  <p className="text-[10px] text-neutral-500 uppercase font-semibold">Relation</p>
                  <p className="text-sm text-neutral-700 mt-0.5">{selectedRequest.relationToChild || "Parent"}</p>
                </div>
                <div>
                  <p className="text-[10px] text-neutral-500 uppercase font-semibold">Email Address</p>
                  <p className="text-sm text-neutral-700 mt-0.5">{selectedRequest.email}</p>
                </div>
                <div>
                  <p className="text-[10px] text-neutral-500 uppercase font-semibold">Phone Number</p>
                  <p className="text-sm text-neutral-700 mt-0.5">
                    {selectedRequest.countryCode} {selectedRequest.contactNumber}
                  </p>
                </div>
                {selectedRequest.secondaryContactNumber && (
                  <>
                    <div>
                      <p className="text-[10px] text-neutral-500 uppercase font-semibold">Secondary Contact</p>
                      <p className="text-sm text-neutral-700 mt-0.5">
                        {selectedRequest.secondaryCountryCode} {selectedRequest.secondaryContactNumber}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-neutral-500 uppercase font-semibold">Secondary Relation</p>
                      <p className="text-sm text-neutral-700 mt-0.5">{selectedRequest.secondaryRelationToChild || "N/A"}</p>
                    </div>
                  </>
                )}
                <div className="sm:col-span-2">
                  <p className="text-[10px] text-neutral-500 uppercase font-semibold">Residential Address</p>
                  <p className="text-sm text-neutral-700 mt-0.5">
                    {[selectedRequest.address, selectedRequest.city, selectedRequest.postalCode, selectedRequest.country]
                      .filter(Boolean)
                      .join(", ") || "N/A"}
                  </p>
                </div>
              </div>
            </div>

            {/* Notes / Message */}
            {selectedRequest.message && (
              <div>
                <h4 className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-2">
                  Applicant Message / Notes
                </h4>
                <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200 text-xs text-neutral-700 leading-relaxed whitespace-pre-wrap">
                  {selectedRequest.message}
                </div>
              </div>
            )}

            <div className="pt-2 text-[11px] text-neutral-500 flex items-center justify-between">
              <span>Application ID: {selectedRequest.id}</span>
              <span>Submitted: {formatDateTime(selectedRequest.createdAt)}</span>
            </div>

            {/* Delete button inside modal */}
            <div className="pt-4 border-t border-neutral-200 flex items-center justify-between">
              <span className="text-xs text-neutral-500">Delete this application?</span>
              <button
                type="button"
                onClick={() => {
                  const target = selectedRequest;
                  setSelectedRequest(null);
                  setItemToDelete(target);
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-[#D32F2F] hover:text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 transition cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Application</span>
              </button>
            </div>
          </div>
        </DetailModal>
      )}

      {/* Delete Confirmation Modal */}
      {itemToDelete && (
        <DeleteModal
          isOpen={!!itemToDelete}
          title="Delete Join Club Request"
          itemTitle={`${itemToDelete.childName} (Parent: ${itemToDelete.parentGuardianName})`}
          description={`Are you sure you want to delete this join request for "${itemToDelete.childName}" (${itemToDelete.email})? This action cannot be undone.`}
          isLoading={isDeleting}
          onConfirm={handleDeleteConfirm}
          onClose={() => setItemToDelete(null)}
        />
      )}

      {/* Bulk Delete Confirmation Modal */}
      {isBulkDeleteModalOpen && (
        <DeleteModal
          isOpen={isBulkDeleteModalOpen}
          title={`Delete ${selectedIds.length} Join Club Requests`}
          itemTitle={`${selectedIds.length} request(s) selected`}
          description={`Are you sure you want to permanently delete all ${selectedIds.length} selected join club request(s)? This action cannot be undone.`}
          confirmText={`Delete ${selectedIds.length} Requests`}
          isLoading={isBulkDeleting}
          onConfirm={handleBulkDeleteConfirm}
          onClose={() => setIsBulkDeleteModalOpen(false)}
        />
      )}
    </div>
  );
}
