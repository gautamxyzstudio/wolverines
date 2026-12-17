"use client";

import { useEffect, useState } from "react";
import {
  DollarSign,
  Sun,
  Snowflake,
  Check,
  X,
  Edit,
  Plus,
  RefreshCw,
  Loader2,
  CheckCircle,
  ToggleLeft,
  ToggleRight,
  Percent,
  Users,
} from "lucide-react";
import { adminFetch, formatCurrency } from "@/app/lib/admin-api";

export default function CampPricingPage() {
  const [summerPricing, setSummerPricing] = useState<any | null>(null);
  const [winterPricing, setWinterPricing] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [togglingCamp, setTogglingCamp] = useState<"summer" | "winter" | null>(
    null,
  );

  // Form modal state
  const [activeCampType, setActiveCampType] = useState<
    "summer" | "winter" | null
  >(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Form Fields
  const [formData, setFormData] = useState({
    minAge: "6",
    maxAge: "16",
    youngerAgePrice: "250",
    olderAgePrice: "350",
    siblingDiscount: "40",
    processingFeePercent: "3",
    isEnabled: true,
  });

  const fetchPricing = async (showFullLoader = false) => {
    if (showFullLoader) {
      setIsLoading(true);
    }
    try {
      const [summerRes, winterRes] = await Promise.all([
        adminFetch("/api/summer-camp-pricing"),
        adminFetch("/api/winter-camp-pricing"),
      ]);

      const summerArr = Array.isArray(summerRes.data) ? summerRes.data : [];
      const winterArr = Array.isArray(winterRes.data) ? winterRes.data : [];

      setSummerPricing(summerArr.length > 0 ? summerArr[0] : null);
      setWinterPricing(winterArr.length > 0 ? winterArr[0] : null);
    } catch (error) {
      console.error("Failed to load camp pricing", error);
    } finally {
      if (showFullLoader) {
        setIsLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchPricing(true);
  }, []);

  const showSuccess = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(null), 4000);
  };

  const handleOpenForm = (type: "summer" | "winter", currentData?: any) => {
    setActiveCampType(type);
    if (currentData) {
      setFormData({
        minAge:
          currentData.minAge !== undefined ? String(currentData.minAge) : "6",
        maxAge:
          currentData.maxAge !== undefined ? String(currentData.maxAge) : "16",
        youngerAgePrice:
          currentData.youngerAgePrice !== undefined
            ? String(currentData.youngerAgePrice)
            : "250",
        olderAgePrice:
          currentData.olderAgePrice !== undefined
            ? String(currentData.olderAgePrice)
            : "350",
        siblingDiscount:
          currentData.siblingDiscount !== undefined
            ? String(currentData.siblingDiscount)
            : "40",
        processingFeePercent:
          currentData.processingFeePercent !== undefined
            ? String(currentData.processingFeePercent)
            : "3",
        isEnabled: currentData.isEnabled ?? true,
      });
    } else {
      setFormData({
        minAge: "6",
        maxAge: "16",
        youngerAgePrice: "250",
        olderAgePrice: "350",
        siblingDiscount: "40",
        processingFeePercent: "3",
        isEnabled: true,
      });
    }
    setFormError(null);
    setIsFormOpen(true);
  };

  const handleToggleStatus = async (type: "summer" | "winter", item: any) => {
    if (togglingCamp) return;
    setTogglingCamp(type);
    try {
      const endpoint =
        type === "summer"
          ? `/api/summer-camp-pricing/${item.id}`
          : `/api/winter-camp-pricing/${item.id}`;

      const res = await adminFetch(endpoint, {
        method: "PUT",
        body: JSON.stringify({ isEnabled: !item.isEnabled }),
      });

      if (!res.success) {
        alert(res.message || "Failed to toggle pricing status.");
        return;
      }

      showSuccess(
        `${type === "summer" ? "Summer" : "Winter"} camp pricing ${
          !item.isEnabled ? "enabled" : "disabled"
        }!`,
      );
      await fetchPricing(false);
    } catch (error: any) {
      alert(error.message || "Failed to update status.");
    } finally {
      setTogglingCamp(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const minAge = parseInt(String(formData.minAge));
    const maxAge = parseInt(String(formData.maxAge));
    const youngerAgePrice = parseFloat(String(formData.youngerAgePrice));
    const olderAgePrice = parseFloat(String(formData.olderAgePrice));
    const siblingDiscount = parseFloat(String(formData.siblingDiscount));
    const processingFeePercent = parseFloat(
      String(formData.processingFeePercent),
    );

    if (isNaN(minAge) || isNaN(maxAge) || minAge >= maxAge) {
      setFormError("Max Age must be greater than Min Age.");
      return;
    }

    if (
      isNaN(youngerAgePrice) ||
      youngerAgePrice < 0 ||
      isNaN(olderAgePrice) ||
      olderAgePrice < 0
    ) {
      setFormError("Prices must be valid non-negative numbers.");
      return;
    }

    if (isNaN(siblingDiscount) || siblingDiscount < 0) {
      setFormError("Sibling discount must be a valid non-negative number.");
      return;
    }

    if (isNaN(processingFeePercent) || processingFeePercent < 0) {
      setFormError("Processing fee must be a valid non-negative number.");
      return;
    }

    setIsSubmitting(true);

    try {
      const isSummer = activeCampType === "summer";
      const existing = isSummer ? summerPricing : winterPricing;
      const baseRoute = isSummer
        ? "/api/summer-camp-pricing"
        : "/api/winter-camp-pricing";

      const payload = {
        minAge,
        maxAge,
        youngerAgePrice,
        olderAgePrice,
        siblingDiscount,
        processingFeePercent,
        isEnabled: formData.isEnabled,
      };

      let res;
      if (existing) {
        res = await adminFetch(`${baseRoute}/${existing.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        res = await adminFetch(baseRoute, {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      if (!res.success) {
        setFormError(res.message || "Failed to save pricing.");
        setIsSubmitting(false);
        return;
      }

      // Keep saving state active while refetching so the page updates seamlessly
      await fetchPricing(false);
      showSuccess(`${isSummer ? "Summer" : "Winter"} camp pricing saved!`);
      setIsFormOpen(false);
    } catch (error: any) {
      setFormError(error.message || "Failed to save pricing.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Toast Notification */}
      {successToast && (
        <div className="fixed top-6 right-6 z-50 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold shadow-lg flex items-center gap-2 animate-in slide-in-from-top-4">
          <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0" />
          {successToast}
        </div>
      )}

      {/* Header Info */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-neutral-900 tracking-tight">
            Camp Pricing & Tier Rules
          </h2>
          <p className="text-xs text-neutral-500 mt-1">
            Configure registration fees, younger vs older age tier cutoffs,
            sibling discounts, and registration availability.
          </p>
        </div>

        <button
          onClick={() => fetchPricing(true)}
          disabled={isLoading || togglingCamp !== null}
          className="p-2.5 rounded-xl bg-white border border-neutral-200 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50 shadow-xs transition-colors cursor-pointer disabled:opacity-50"
          title="Refresh pricing"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
        </button>
      </div>

      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center text-neutral-500">
          <Loader2 className="h-8 w-8 animate-spin text-[#D32F2F] mb-3" />
          <p className="text-xs uppercase tracking-wider font-semibold">
            Loading pricing configurations...
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* ================= Summer Camp Pricing Card ================= */}
          <div className="relative overflow-hidden rounded-3xl bg-white border border-neutral-200 p-6 sm:p-8 shadow-sm flex flex-col justify-between group">
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-md shadow-orange-500/20 text-white">
                    <Sun className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-neutral-900">
                      Summer Camp
                    </h3>
                    <p className="text-xs text-neutral-500">
                      Summer program fee structure
                    </p>
                  </div>
                </div>

                {summerPricing && (
                  <button
                    onClick={() => handleToggleStatus("summer", summerPricing)}
                    disabled={togglingCamp !== null}
                    className="flex items-center gap-2 transition-transform active:scale-95 cursor-pointer disabled:cursor-not-allowed"
                    title={
                      summerPricing.isEnabled
                        ? "Click to Disable"
                        : "Click to Enable"
                    }
                  >
                    {togglingCamp === "summer" ? (
                      <span className="flex items-center gap-1.5 text-neutral-700 bg-neutral-100 border border-neutral-200 px-3 py-1 rounded-full text-xs font-bold animate-pulse">
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-[#D32F2F]" />{" "}
                        Updating...
                      </span>
                    ) : summerPricing.isEnabled ? (
                      <span className="flex items-center gap-1.5 text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full text-xs font-bold hover:bg-emerald-100 transition-colors">
                        <ToggleRight className="h-4 w-4" /> Enabled
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-neutral-600 bg-neutral-100 border border-neutral-200 px-3 py-1 rounded-full text-xs font-bold hover:bg-neutral-200/70 transition-colors">
                        <ToggleLeft className="h-4 w-4 text-neutral-500" />{" "}
                        Disabled
                      </span>
                    )}
                  </button>
                )}
              </div>

              {/* Pricing Grid */}
              {summerPricing ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-neutral-50 border border-neutral-200">
                  <div className="p-3 rounded-xl bg-white border border-neutral-100 shadow-2xs">
                    <p className="text-[10px] text-neutral-500 uppercase font-semibold">
                      Age Range
                    </p>
                    <p className="text-base font-extrabold text-neutral-900 mt-0.5">
                      {summerPricing.minAge} – {summerPricing.maxAge} yrs
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-white border border-neutral-100 shadow-2xs">
                    <p className="text-[10px] text-neutral-500 uppercase font-semibold">
                      Younger Tier Fee
                    </p>
                    <p className="text-base font-extrabold text-emerald-600 mt-0.5">
                      {formatCurrency(summerPricing.youngerAgePrice)}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-white border border-neutral-100 shadow-2xs">
                    <p className="text-[10px] text-neutral-500 uppercase font-semibold">
                      Older Tier Fee
                    </p>
                    <p className="text-base font-extrabold text-emerald-600 mt-0.5">
                      {formatCurrency(summerPricing.olderAgePrice)}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-white border border-neutral-100 shadow-2xs">
                    <p className="text-[10px] text-neutral-500 uppercase font-semibold">
                      Sibling Discount
                    </p>
                    <p className="text-base font-extrabold text-amber-600 mt-0.5">
                      {formatCurrency(summerPricing.siblingDiscount)} OFF
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-white border border-neutral-100 shadow-2xs">
                    <p className="text-[10px] text-neutral-500 uppercase font-semibold">
                      Processing Fee
                    </p>
                    <p className="text-base font-extrabold text-neutral-800 mt-0.5">
                      {summerPricing.processingFeePercent}%
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-white border border-neutral-100 shadow-2xs">
                    <p className="text-[10px] text-neutral-500 uppercase font-semibold">
                      Status
                    </p>
                    <p
                      className={`text-xs font-bold mt-1 ${summerPricing.isEnabled ? "text-emerald-600" : "text-neutral-500"}`}
                    >
                      {summerPricing.isEnabled ? "Enabled" : "Disabled"}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="py-8 text-center text-neutral-500 border border-dashed border-neutral-200 rounded-2xl p-6">
                  <p className="text-xs">
                    No Summer Camp pricing tier created yet.
                  </p>
                </div>
              )}
            </div>

            {/* Action */}
            <div className="mt-6 pt-4 border-t border-neutral-200 flex items-center justify-end">
              <button
                onClick={() => handleOpenForm("summer", summerPricing)}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 text-white text-xs font-bold uppercase tracking-wider shadow-md shadow-orange-600/20 hover:brightness-110 flex items-center gap-2 transition-all cursor-pointer"
              >
                {summerPricing ? (
                  <Edit className="h-4 w-4" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                {summerPricing
                  ? "Edit Summer Pricing"
                  : "Create Summer Pricing"}
              </button>
            </div>
          </div>

          {/* ================= Winter Camp Pricing Card ================= */}
          <div className="relative overflow-hidden rounded-3xl bg-white border border-neutral-200 p-6 sm:p-8 shadow-sm flex flex-col justify-between group">
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-md shadow-blue-500/20 text-white">
                    <Snowflake className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-neutral-900">
                      Winter Development Program 2026–2027
                    </h3>
                    <p className="text-xs text-neutral-500">
                      3-tier age pricing &amp; percentage sibling discounts
                    </p>
                  </div>
                </div>

                {winterPricing && (
                  <button
                    onClick={() => handleToggleStatus("winter", winterPricing)}
                    disabled={togglingCamp !== null}
                    className="flex items-center gap-2 transition-transform active:scale-95 cursor-pointer disabled:cursor-not-allowed"
                    title={
                      winterPricing.isEnabled
                        ? "Click to Disable"
                        : "Click to Enable"
                    }
                  >
                    {togglingCamp === "winter" ? (
                      <span className="flex items-center gap-1.5 text-neutral-700 bg-neutral-100 border border-neutral-200 px-3 py-1 rounded-full text-xs font-bold animate-pulse">
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-[#D32F2F]" />{" "}
                        Updating...
                      </span>
                    ) : winterPricing.isEnabled ? (
                      <span className="flex items-center gap-1.5 text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full text-xs font-bold hover:bg-emerald-100 transition-colors">
                        <ToggleRight className="h-4 w-4" /> Enabled
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-neutral-600 bg-neutral-100 border border-neutral-200 px-3 py-1 rounded-full text-xs font-bold hover:bg-neutral-200/70 transition-colors">
                        <ToggleLeft className="h-4 w-4 text-neutral-500" />{" "}
                        Disabled
                      </span>
                    )}
                  </button>
                )}
              </div>

              {/* Pricing Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-neutral-50 border border-neutral-200">
                <div className="p-3 rounded-xl bg-white border border-neutral-100 shadow-2xs">
                  <p className="text-[10px] text-neutral-500 uppercase font-semibold">
                    Under 5
                  </p>
                  <p className="text-base font-extrabold text-emerald-600 mt-0.5">
                    $195.00
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-white border border-neutral-100 shadow-2xs">
                  <p className="text-[10px] text-neutral-500 uppercase font-semibold">
                    Ages 5–7
                  </p>
                  <p className="text-base font-extrabold text-emerald-600 mt-0.5">
                    $220.00
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-white border border-neutral-100 shadow-2xs">
                  <p className="text-[10px] text-neutral-500 uppercase font-semibold">
                    Ages 8 &amp; Above
                  </p>
                  <p className="text-base font-extrabold text-emerald-600 mt-0.5">
                    $260.00
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-white border border-neutral-100 shadow-2xs col-span-2 sm:col-span-2">
                  <p className="text-[10px] text-neutral-500 uppercase font-semibold">
                    Sibling Discount (Highest Price First)
                  </p>
                  <p className="text-xs font-bold text-amber-600 mt-1">
                    1st: Full Fee &bull; 2nd: 10% Off &bull; 3rd+: 15% Off
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-white border border-neutral-100 shadow-2xs">
                  <p className="text-[10px] text-neutral-500 uppercase font-semibold">
                    Processing Fee
                  </p>
                  <p className="text-base font-extrabold text-neutral-800 mt-0.5">
                    {winterPricing?.processingFeePercent ?? 3}%
                  </p>
                </div>
              </div>
            </div>

            {/* Action */}
            <div className="mt-6 pt-4 border-t border-neutral-200 flex items-center justify-between gap-3">
              <span className="text-[11px] text-neutral-500">
                2026–2027 schedule rates active
              </span>
              {winterPricing && (
                <button
                  onClick={() => handleToggleStatus("winter", winterPricing)}
                  disabled={togglingCamp !== null}
                  className="px-4 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 border border-neutral-200 text-neutral-800 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer disabled:opacity-50"
                >
                  {winterPricing.isEnabled ? "Pause Registration" : "Enable Registration"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Pricing Edit / Create Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px] animate-in fade-in">
          <div className="relative w-full max-w-lg rounded-3xl bg-white border border-neutral-200 p-6 sm:p-8 shadow-2xl shadow-neutral-900/15">
            <button
              onClick={() => setIsFormOpen(false)}
              className="absolute top-5 right-5 p-1.5 rounded-xl text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-xl font-bold text-neutral-900 tracking-tight">
              {activeCampType === "summer" ? "Summer" : "Winter"} Camp Pricing
              Configuration
            </h3>
            <p className="text-xs text-neutral-500 mt-1">
              Adjust registration fees, age boundaries, sibling discounts, and
              status.
            </p>

            {formError && (
              <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-2">
                    Min Age (yrs)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    value={formData.minAge}
                    onChange={(e) =>
                      setFormData({ ...formData, minAge: e.target.value })
                    }
                    required
                    className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-200 text-neutral-900 text-sm focus:bg-white focus:outline-none focus:border-[#D32F2F] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-2">
                    Max Age (yrs)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={formData.maxAge}
                    onChange={(e) =>
                      setFormData({ ...formData, maxAge: e.target.value })
                    }
                    required
                    className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-200 text-neutral-900 text-sm focus:bg-white focus:outline-none focus:border-[#D32F2F] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-2">
                    Younger Tier Fee ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.youngerAgePrice}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        youngerAgePrice: e.target.value,
                      })
                    }
                    required
                    className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-200 text-neutral-900 text-sm focus:bg-white focus:outline-none focus:border-[#D32F2F] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-2">
                    Older Tier Fee ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.olderAgePrice}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        olderAgePrice: e.target.value,
                      })
                    }
                    required
                    className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-200 text-neutral-900 text-sm focus:bg-white focus:outline-none focus:border-[#D32F2F] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-2">
                    Sibling Discount ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.siblingDiscount}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        siblingDiscount: e.target.value,
                      })
                    }
                    required
                    className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-200 text-neutral-900 text-sm focus:bg-white focus:outline-none focus:border-[#D32F2F] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-2">
                    Processing Fee (%)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="50"
                    value={formData.processingFeePercent}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        processingFeePercent: e.target.value,
                      })
                    }
                    required
                    className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-200 text-neutral-900 text-sm focus:bg-white focus:outline-none focus:border-[#D32F2F] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>
              </div>

              <div className="pt-2">
                <div
                  onClick={() =>
                    setFormData({ ...formData, isEnabled: !formData.isEnabled })
                  }
                  className="flex items-center justify-between p-3.5 rounded-2xl bg-neutral-50 border border-neutral-200 cursor-pointer hover:bg-neutral-100/70 transition-colors select-none"
                >
                  <div>
                    <span className="text-xs font-bold text-neutral-900 block">
                      Status
                    </span>
                    <span className="text-[11px] text-neutral-500 block">
                      {formData.isEnabled
                        ? "Enabled (Accepting registrations)"
                        : "Disabled (Registrations paused)"}
                    </span>
                  </div>
                  <div
                    className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                      formData.isEnabled ? "bg-emerald-600" : "bg-neutral-300"
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        formData.isEnabled ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-neutral-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  disabled={isSubmitting}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 border border-neutral-200 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D32F2F] to-[#b91c1c] text-white text-xs font-bold uppercase tracking-wider shadow-md shadow-red-600/20 hover:brightness-110 flex items-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save Pricing Rules
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
