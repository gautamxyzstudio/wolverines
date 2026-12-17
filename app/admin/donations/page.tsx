"use client";

import { useEffect, useState } from "react";
import {
  Search,
  Eye,
  Mail,
  Phone,
  RefreshCw,
  Loader2,
  UserCheck,
} from "lucide-react";
import {
  adminFetch,
  formatCurrency,
  formatDate,
  formatDateTime,
} from "@/app/lib/admin-api";
import DetailModal from "@/components/admin/DetailModal";

export default function DonationsPage() {
  const [donations, setDonations] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDonation, setSelectedDonation] = useState<any | null>(null);

  const fetchDonations = async () => {
    setIsLoading(true);
    try {
      const res = await adminFetch("/api/donation");
      setDonations(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error("Failed to fetch donations", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDonations();
  }, []);

  const totalAmount = donations.reduce(
    (acc, d) => acc + parseFloat(d.amount || 0),
    0,
  );
  const averageDonation =
    donations.length > 0 ? totalAmount / donations.length : 0;
  const acknowledgedCount = donations.filter(
    (d) => d.acknowledgement === "ACKNOWLEDGE",
  ).length;

  const filteredDonations = donations.filter((d) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      d.donorName?.toLowerCase().includes(q) ||
      d.email?.toLowerCase().includes(q) ||
      d.contactNumber?.includes(q) ||
      d.acknowledgement?.toLowerCase().includes(q) ||
      d.paymentStatus?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Metrics Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-white border border-neutral-200 shadow-sm">
          <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">
            Total Raised
          </p>
          <h3 className="text-2xl font-extrabold text-emerald-600 mt-1">
            {formatCurrency(totalAmount)}
          </h3>
          <p className="text-[11px] text-neutral-500 mt-1">
            From all donor payments
          </p>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-neutral-200 shadow-sm">
          <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">
            Total Donors
          </p>
          <h3 className="text-2xl font-extrabold text-neutral-900 mt-1">
            {donations.length}
          </h3>
          <p className="text-[11px] text-neutral-500 mt-1">
            Successful contributions
          </p>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-neutral-200 shadow-sm">
          <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">
            Average Donation
          </p>
          <h3 className="text-2xl font-extrabold text-neutral-900 mt-1">
            {formatCurrency(averageDonation)}
          </h3>
          <p className="text-[11px] text-neutral-500 mt-1">Per contributor</p>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-neutral-200 shadow-sm">
          <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">
            Public Recognition
          </p>
          <h3 className="text-2xl font-extrabold text-neutral-900 mt-1">
            {acknowledgedCount}{" "}
            <span className="text-xs font-normal text-neutral-500">
              / {donations.length}
            </span>
          </h3>
          <p className="text-[11px] text-neutral-500 mt-1">
            Opted for recognition
          </p>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search donors by name, email, phone..."
            className="w-full pl-11 pr-4 py-2.5 rounded-2xl bg-white border border-neutral-200 text-neutral-900 placeholder-neutral-400 text-sm focus:outline-none focus:border-[#D32F2F] focus:ring-1 focus:ring-[#D32F2F] shadow-xs transition-all"
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchDonations}
            disabled={isLoading}
            className="p-2.5 rounded-xl bg-white border border-neutral-200 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50 shadow-xs transition-colors cursor-pointer"
            title="Refresh donations"
          >
            <RefreshCw
              className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
            />
          </button>
        </div>
      </div>

      {/* Donations Table */}
      <div className="rounded-3xl bg-white border border-neutral-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="py-20 flex flex-col items-center justify-center text-neutral-500">
              <Loader2 className="h-8 w-8 animate-spin text-[#D32F2F] mb-3" />
              <p className="text-xs uppercase tracking-wider font-semibold">
                Loading donations...
              </p>
            </div>
          ) : filteredDonations.length === 0 ? (
            <div className="py-16 text-center text-neutral-500 text-sm">
              No donation records found.
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50 text-neutral-600 uppercase tracking-wider text-[11px] font-bold">
                  <th className="py-4 px-6">Donor</th>
                  <th className="py-4 px-6">Contact Info</th>
                  <th className="py-4 px-6 text-right">Amount</th>
                  <th className="py-4 px-6">Acknowledgement</th>
                  <th className="py-4 px-6">Date</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filteredDonations.map((d) => (
                  <tr
                    key={d.id}
                    className="hover:bg-neutral-50 transition-colors"
                  >
                    <td className="py-4 px-6">
                      <div className="font-bold text-neutral-900 text-sm">
                        {d.donorName}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-neutral-700 space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <Mail className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
                        <span>{d.email}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-neutral-500 text-[11px]">
                        <Phone className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
                        <span>
                          {d.countryCode} {d.contactNumber}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-right font-extrabold text-emerald-600 text-sm">
                      {formatCurrency(d.amount)}
                      <span className="text-[10px] text-neutral-500 ml-1 uppercase">
                        {d.currency || "CAD"}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      {d.acknowledgement === "ACKNOWLEDGE" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                          <UserCheck className="h-3 w-3" />
                          Public Recognition
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-neutral-100 text-neutral-600 border border-neutral-200">
                          Anonymous
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6">
                      <div className="text-xs text-neutral-600 font-medium">
                        {formatDate(d.createdAt)}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => setSelectedDonation(d)}
                        className="px-3.5 py-1.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-700 hover:text-neutral-900 border border-neutral-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                        title="View Details"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Donation Detail Modal */}
      {selectedDonation && (
        <DetailModal
          isOpen={!!selectedDonation}
          title="Donation Contribution Record"
          subtitle={`Donor: ${selectedDonation.donorName}`}
          badge={
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
              {selectedDonation.paymentStatus || "PAID"}
            </span>
          }
          onClose={() => setSelectedDonation(null)}
          maxWidth="max-w-xl"
        >
          <div className="space-y-5">
            {/* Amount Banner */}
            <div className="p-6 rounded-2xl bg-gradient-to-br from-emerald-50 via-white to-neutral-50 border border-emerald-200 text-center">
              <p className="text-xs font-semibold text-emerald-700 uppercase tracking-widest">
                Contribution Amount
              </p>
              <h2 className="text-4xl font-extrabold text-neutral-900 mt-1">
                {formatCurrency(selectedDonation.amount)}
              </h2>
              <p className="text-xs text-neutral-500 mt-1 font-mono">
                Currency: {selectedDonation.currency || "CAD"}
              </p>
            </div>

            {/* Donor Information */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-neutral-50 border border-neutral-200">
              <div>
                <p className="text-[10px] text-neutral-500 uppercase font-semibold">
                  Donor Name
                </p>
                <p className="text-sm font-bold text-neutral-900 mt-0.5">
                  {selectedDonation.donorName}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-neutral-500 uppercase font-semibold">
                  Email Address
                </p>
                <p className="text-sm text-neutral-700 mt-0.5">
                  {selectedDonation.email}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-neutral-500 uppercase font-semibold">
                  Contact Number
                </p>
                <p className="text-sm text-neutral-700 mt-0.5">
                  {selectedDonation.countryCode}{" "}
                  {selectedDonation.contactNumber}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-neutral-500 uppercase font-semibold">
                  Date & Time
                </p>
                <p className="text-sm text-neutral-700 mt-0.5">
                  {formatDateTime(selectedDonation.createdAt)}
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-[10px] text-neutral-500 uppercase font-semibold">
                  Recognition Status
                </p>
                <p className="text-sm font-semibold text-neutral-900 mt-0.5">
                  {selectedDonation.acknowledgement === "ACKNOWLEDGE"
                    ? "Public Recognition Accepted"
                    : "Anonymous Donor"}
                </p>
              </div>
            </div>

            {/* Transaction Metadata */}
            {selectedDonation.stripeCheckoutSessionId && (
              <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-1">
                <p className="text-[10px] text-neutral-500 uppercase font-semibold">
                  Stripe Checkout Session
                </p>
                <p className="text-xs font-mono text-neutral-700 break-all">
                  {selectedDonation.stripeCheckoutSessionId}
                </p>
              </div>
            )}
          </div>
        </DetailModal>
      )}
    </div>
  );
}
