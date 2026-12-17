"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Calendar,
  CalendarRange,
  Clock,
  MapPin,
  Plus,
  Edit,
  Trash2,
  Search,
  Loader2,
  RefreshCw,
  X,
  CheckCircle,
} from "lucide-react";
import { adminFetch, formatDate, formatTime } from "@/app/lib/admin-api";
import DeleteModal from "@/components/admin/DeleteModal";
import TimePicker from "@/components/admin/TimePicker";
import DatePicker from "@/components/admin/DatePicker";

const DEFAULT_VENUE = "Address - 32470 Haida Dr, Abbotsford, BC V2T 5A6";

const WEEKDAY_OPTIONS = [
  { dow: 0, label: "Sun" },
  { dow: 1, label: "Mon" },
  { dow: 2, label: "Tue" },
  { dow: 3, label: "Wed" },
  { dow: 4, label: "Thu" },
  { dow: 5, label: "Fri" },
  { dow: 6, label: "Sat" },
];

type EventFilterTab = "UPCOMING" | "PAST" | "ALL";

function getUtcYmd(dateVal: string | Date): string {
  try {
    const d = new Date(dateVal);
    return isNaN(d.getTime()) ? "" : d.toISOString().slice(0, 10);
  } catch {
    return "";
  }
}

function getTodayYmd(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate()
  ).padStart(2, "0")}`;
}

function getUtcWeekdayShort(dateVal: string | Date): string {
  try {
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return "";
    return d.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });
  } catch {
    return "";
  }
}

export default function EventsManagementPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<EventFilterTab>("UPCOMING");

  // Single event modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<any | null>(null);
  const [deleteEvent, setDeleteEvent] = useState<any | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Recurring bulk schedule modal states
  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const [isBulkSubmitting, setIsBulkSubmitting] = useState(false);
  const [bulkError, setBulkError] = useState<string | null>(null);
  const [bulkForm, setBulkForm] = useState({
    startDate: getTodayYmd(),
    endDate: getTodayYmd(),
    daysOfWeek: [3, 6] as number[],
    location: DEFAULT_VENUE,
    startTime: "18:00:00",
    endTime: "21:00:00",
  });

  // Single form fields
  const [formData, setFormData] = useState({
    date: "",
    location: "",
    startTime: "09:00:00",
    endTime: "12:00:00",
  });

  const fetchEvents = async () => {
    setIsLoading(true);
    try {
      const res = await adminFetch("/api/event");
      setEvents(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error("Failed to load events", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    if (isFormOpen || isBulkOpen || deleteEvent) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isFormOpen, isBulkOpen, deleteEvent]);

  const showSuccess = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(null), 4500);
  };

  const handleOpenCreate = () => {
    setEditingEvent(null);
    setFormData({
      date: getTodayYmd(),
      location: DEFAULT_VENUE,
      startTime: "18:00:00",
      endTime: "21:00:00",
    });
    setFormError(null);
    setIsFormOpen(true);
  };

  const handleOpenBulk = () => {
    const today = getTodayYmd();
    setBulkForm({
      startDate: today,
      endDate: today,
      daysOfWeek: [3, 6],
      location: DEFAULT_VENUE,
      startTime: "18:00:00",
      endTime: "21:00:00",
    });
    setBulkError(null);
    setIsBulkOpen(true);
  };

  const handleOpenEdit = (event: any) => {
    setEditingEvent(event);
    const eventDate = event.date ? new Date(event.date).toISOString().slice(0, 10) : "";

    const parseTimeStr = (t: string | Date) => {
      if (!t) return "09:00:00";
      const d = new Date(t);
      if (!isNaN(d.getTime())) {
        return d.toISOString().slice(11, 19);
      }
      return String(t);
    };

    setFormData({
      date: eventDate,
      location: event.location || "",
      startTime: parseTimeStr(event.startTime),
      endTime: parseTimeStr(event.endTime),
    });
    setFormError(null);
    setIsFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formData.date || !formData.location.trim()) {
      setFormError("Date and location are required.");
      return;
    }

    if (formData.startTime >= formData.endTime) {
      setFormError("End time must be later than start time.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = editingEvent
        ? await adminFetch(`/api/event/${editingEvent.id}`, {
            method: "PUT",
            body: JSON.stringify(formData),
          })
        : await adminFetch("/api/event", {
            method: "POST",
            body: JSON.stringify(formData),
          });

      if (!res.success) {
        setFormError(res.message || "Failed to save event.");
        setIsSubmitting(false);
        return;
      }

      showSuccess(editingEvent ? "Event updated successfully!" : "Event created successfully!");
      setIsFormOpen(false);
      fetchEvents();
    } catch (error: any) {
      setFormError(error.message || "Failed to save event.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const previewBulkDates = useMemo(() => {
    if (!bulkForm.startDate || !bulkForm.endDate || bulkForm.daysOfWeek.length === 0) {
      return [];
    }
    const start = new Date(`${bulkForm.startDate}T00:00:00.000Z`);
    const end = new Date(`${bulkForm.endDate}T00:00:00.000Z`);
    if (isNaN(start.getTime()) || isNaN(end.getTime()) || start > end) {
      return [];
    }

    const dates: string[] = [];
    for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
      if (bulkForm.daysOfWeek.includes(d.getUTCDay())) {
        dates.push(d.toISOString().slice(0, 10));
      }
      if (dates.length >= 200) break;
    }
    return dates;
  }, [bulkForm.startDate, bulkForm.endDate, bulkForm.daysOfWeek]);

  const toggleBulkDay = (dow: number) => {
    setBulkForm((prev) => ({
      ...prev,
      daysOfWeek: prev.daysOfWeek.includes(dow)
        ? prev.daysOfWeek.filter((d) => d !== dow)
        : [...prev.daysOfWeek, dow].sort((a, b) => a - b),
    }));
  };

  const handleBulkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBulkError(null);

    if (!bulkForm.location.trim()) {
      setBulkError("Venue / location is required.");
      return;
    }
    if (bulkForm.daysOfWeek.length === 0) {
      setBulkError("Select at least one day of the week.");
      return;
    }
    if (previewBulkDates.length === 0) {
      setBulkError("No dates matched within the selected date range.");
      return;
    }
    if (bulkForm.startTime >= bulkForm.endTime) {
      setBulkError("End time must be later than start time.");
      return;
    }

    setIsBulkSubmitting(true);
    try {
      const payload = {
        skipDuplicates: true,
        events: previewBulkDates.map((dateStr) => ({
          date: dateStr,
          location: bulkForm.location.trim(),
          startTime: bulkForm.startTime,
          endTime: bulkForm.endTime,
        })),
      };

      const res = await adminFetch("/api/event/bulk", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      if (!res.success) {
        setBulkError(res.message || "Failed to create schedule.");
        return;
      }

      showSuccess(res.message || `${previewBulkDates.length} training session(s) added!`);
      setIsBulkOpen(false);
      fetchEvents();
    } catch (error: any) {
      setBulkError(error.message || "Failed to create schedule.");
    } finally {
      setIsBulkSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteEvent) return;
    setIsDeleting(true);

    try {
      const res = await adminFetch(`/api/event/${deleteEvent.id}`, {
        method: "DELETE",
      });

      if (!res.success) {
        alert(res.message || "Failed to delete event.");
        setIsDeleting(false);
        return;
      }

      showSuccess("Event deleted successfully!");
      setDeleteEvent(null);
      fetchEvents();
    } catch (error: any) {
      alert(error.message || "Failed to delete event.");
    } finally {
      setIsDeleting(false);
    }
  };

  const todayYmd = useMemo(() => getTodayYmd(), []);

  const upcomingCount = useMemo(
    () => events.filter((ev) => getUtcYmd(ev.date) >= todayYmd).length,
    [events, todayYmd]
  );

  const pastCount = useMemo(
    () => events.filter((ev) => getUtcYmd(ev.date) < todayYmd).length,
    [events, todayYmd]
  );

  const filteredEvents = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return events
      .filter((ev) => {
        const ymd = getUtcYmd(ev.date);
        if (activeTab === "UPCOMING" && ymd < todayYmd) return false;
        if (activeTab === "PAST" && ymd >= todayYmd) return false;
        if (!q) return true;
        return (
          ev.location?.toLowerCase().includes(q) ||
          formatDate(ev.date).toLowerCase().includes(q) ||
          getUtcWeekdayShort(ev.date).toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const ymdA = getUtcYmd(a.date);
        const ymdB = getUtcYmd(b.date);
        return activeTab === "PAST"
          ? ymdB.localeCompare(ymdA)
          : ymdA.localeCompare(ymdB);
      });
  }, [events, activeTab, searchQuery, todayYmd]);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Toast Notification */}
      {successToast && (
        <div className="fixed top-6 right-6 z-50 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold shadow-lg flex items-center gap-2 animate-in slide-in-from-top-4">
          <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0" />
          {successToast}
        </div>
      )}

      {/* Top Header & Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
          {/* Tabs */}
          <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-neutral-100 border border-neutral-200 self-start">
            <button
              type="button"
              onClick={() => setActiveTab("UPCOMING")}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "UPCOMING"
                  ? "bg-[#D32F2F] text-white shadow-sm"
                  : "text-neutral-600 hover:text-neutral-900"
              }`}
            >
              Upcoming ({upcomingCount})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("PAST")}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "PAST"
                  ? "bg-white text-neutral-900 shadow-sm border border-neutral-200/80"
                  : "text-neutral-600 hover:text-neutral-900"
              }`}
            >
              Past ({pastCount})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("ALL")}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "ALL"
                  ? "bg-white text-neutral-900 shadow-sm border border-neutral-200/80"
                  : "text-neutral-600 hover:text-neutral-900"
              }`}
            >
              All ({events.length})
            </button>
          </div>

          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by day, date, or location..."
              className="w-full pl-11 pr-4 py-2.5 rounded-2xl bg-white border border-neutral-200 text-neutral-900 placeholder-neutral-400 text-sm focus:outline-none focus:border-[#D32F2F] focus:ring-1 focus:ring-[#D32F2F] shadow-xs transition-all"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={fetchEvents}
            disabled={isLoading}
            className="p-2.5 rounded-xl bg-white border border-neutral-200 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50 shadow-xs transition-colors cursor-pointer"
            title="Refresh events"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          </button>

          <button
            onClick={handleOpenBulk}
            className="px-4 py-2.5 rounded-xl bg-red-50 border border-red-200 text-[#D32F2F] hover:bg-red-100 hover:text-red-700 text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer"
          >
            <CalendarRange className="h-4 w-4" />
            Add Recurring Schedule
          </button>

          <button
            onClick={handleOpenCreate}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#D32F2F] to-[#b91c1c] text-white text-xs font-bold uppercase tracking-wider shadow-md shadow-red-600/20 hover:brightness-110 flex items-center gap-2 transition-all cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add New Event
          </button>
        </div>
      </div>

      {/* Events Grid */}
      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center text-neutral-500">
          <Loader2 className="h-8 w-8 animate-spin text-[#D32F2F] mb-3" />
          <p className="text-xs uppercase tracking-wider font-semibold">Loading events...</p>
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="py-20 rounded-3xl bg-white border border-neutral-200 text-center text-neutral-500 shadow-sm">
          <Calendar className="h-12 w-12 mx-auto text-neutral-300 mb-3" />
          <h3 className="text-base font-bold text-neutral-900">No Events Found</h3>
          <p className="text-xs text-neutral-500 mt-1 max-w-sm mx-auto">
            {searchQuery
              ? "No events match your search term."
              : "No sessions in this category. Click 'Add New Event' or 'Add Recurring Schedule' to add dates."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((ev) => {
            const weekday = getUtcWeekdayShort(ev.date);
            const isPast = getUtcYmd(ev.date) < todayYmd;

            return (
              <div
                key={ev.id}
                className={`relative overflow-hidden rounded-3xl bg-white border p-6 shadow-sm hover:border-neutral-300 hover:shadow-md transition-all flex flex-col justify-between group ${
                  isPast ? "border-neutral-200 opacity-75" : "border-neutral-200"
                }`}
              >
                <div className="space-y-4">
                  {/* Date Badge */}
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                        isPast
                          ? "bg-neutral-100 border-neutral-200 text-neutral-500"
                          : "bg-red-50 border-red-200 text-[#D32F2F]"
                      }`}
                    >
                      <Calendar className="h-3.5 w-3.5" />
                      <span>
                        {weekday ? `${weekday}, ` : ""}
                        {formatDate(ev.date)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEdit(ev)}
                        title="Edit event"
                        className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors cursor-pointer"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setDeleteEvent(ev)}
                        title="Delete event"
                        className="p-1.5 rounded-lg text-neutral-500 hover:text-[#D32F2F] hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Location */}
                  <div>
                    <h4 className="text-base font-bold text-neutral-900 flex items-start gap-2">
                      <MapPin className="h-4 w-4 text-[#D32F2F] shrink-0 mt-1" />
                      <span>{ev.location}</span>
                    </h4>
                  </div>

                  {/* Times */}
                  <div className="pt-3 border-t border-neutral-100 flex items-center justify-between text-xs text-neutral-600">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Clock className="h-3.5 w-3.5 text-neutral-400" />
                      Start: {formatTime(ev.startTime)}
                    </span>
                    <span className="flex items-center gap-1.5 font-medium">
                      <Clock className="h-3.5 w-3.5 text-neutral-400" />
                      End: {formatTime(ev.endTime)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Single Event Modal */}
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
              {editingEvent ? "Edit Event" : "Create New Event"}
            </h3>
            <p className="text-xs text-neutral-500 mt-1">
              Fill in the date, venue location, and session schedule times.
            </p>

            {formError && (
              <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <DatePicker
                label="Event Date"
                value={formData.date}
                onChange={(val) => setFormData({ ...formData, date: val })}
                required
              />

              <div>
                <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-2">
                  Venue / Location
                </label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="e.g. Address - 32470 Haida Dr, Abbotsford, BC V2T 5A6"
                  required
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-200 text-neutral-900 text-sm focus:bg-white focus:outline-none focus:border-[#D32F2F] transition-all"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TimePicker
                  label="Start Time"
                  value={formData.startTime}
                  onChange={(val) => setFormData({ ...formData, startTime: val })}
                  placement="top"
                  align="left"
                  required
                />

                <TimePicker
                  label="End Time"
                  value={formData.endTime}
                  onChange={(val) => setFormData({ ...formData, endTime: val })}
                  placement="top"
                  align="right"
                  required
                />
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
                  {editingEvent ? "Save Changes" : "Create Event"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Recurring Schedule Modal */}
      {isBulkOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px] animate-in fade-in">
          <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white border border-neutral-200 p-6 sm:p-8 shadow-2xl shadow-neutral-900/15">
            <button
              onClick={() => setIsBulkOpen(false)}
              className="absolute top-5 right-5 p-1.5 rounded-xl text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-xl font-bold text-neutral-900 tracking-tight flex items-center gap-2">
              <CalendarRange className="h-5 w-5 text-[#D32F2F]" />
              <span>Add Recurring Training Schedule</span>
            </h3>
            <p className="text-xs text-neutral-500 mt-1">
              Select a date range, training days, venue, and timing to schedule multiple sessions at once (duplicates are automatically skipped).
            </p>

            {bulkError && (
              <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                {bulkError}
              </div>
            )}

            <form onSubmit={handleBulkSubmit} className="mt-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <DatePicker
                  label="Start Date"
                  value={bulkForm.startDate}
                  onChange={(val) => setBulkForm({ ...bulkForm, startDate: val })}
                  required
                />
                <DatePicker
                  label="End Date"
                  value={bulkForm.endDate}
                  onChange={(val) => setBulkForm({ ...bulkForm, endDate: val })}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-2">
                  Training Days
                </label>
                <div className="flex flex-wrap gap-2">
                  {WEEKDAY_OPTIONS.map((d) => {
                    const active = bulkForm.daysOfWeek.includes(d.dow);
                    return (
                      <button
                        key={d.dow}
                        type="button"
                        onClick={() => toggleBulkDay(d.dow)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                          active
                            ? "bg-[#D32F2F] text-white border-[#D32F2F] shadow-sm"
                            : "bg-neutral-50 text-neutral-600 border-neutral-200 hover:bg-neutral-100 hover:text-neutral-900"
                        }`}
                      >
                        {d.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-2">
                  Venue / Location
                </label>
                <input
                  type="text"
                  value={bulkForm.location}
                  onChange={(e) => setBulkForm({ ...bulkForm, location: e.target.value })}
                  placeholder={DEFAULT_VENUE}
                  required
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-200 text-neutral-900 text-sm focus:bg-white focus:outline-none focus:border-[#D32F2F] transition-all"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TimePicker
                  label="Start Time"
                  value={bulkForm.startTime}
                  onChange={(val) => setBulkForm({ ...bulkForm, startTime: val })}
                  placement="top"
                  align="left"
                  required
                />
                <TimePicker
                  label="End Time"
                  value={bulkForm.endTime}
                  onChange={(val) => setBulkForm({ ...bulkForm, endTime: val })}
                  placement="top"
                  align="right"
                  required
                />
              </div>

              {/* Date Preview */}
              <div className="rounded-2xl bg-neutral-50 border border-neutral-200 p-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-neutral-700 uppercase tracking-wider">
                    Matching Dates Preview
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-red-50 text-[#D32F2F] border border-red-200 font-bold">
                    {previewBulkDates.length} session(s)
                  </span>
                </div>
                {previewBulkDates.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pt-1">
                    {previewBulkDates.map((dStr) => (
                      <span
                        key={dStr}
                        className="px-2.5 py-1 rounded-lg bg-white border border-neutral-200 text-[11px] font-mono text-neutral-700"
                      >
                        {getUtcWeekdayShort(`${dStr}T00:00:00Z`)} {dStr}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-neutral-500">
                    Select valid start/end dates and at least one weekday to preview sessions.
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-neutral-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsBulkOpen(false)}
                  disabled={isBulkSubmitting}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 border border-neutral-200 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isBulkSubmitting || previewBulkDates.length === 0}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D32F2F] to-[#b91c1c] text-white text-xs font-bold uppercase tracking-wider shadow-md shadow-red-600/20 hover:brightness-110 flex items-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
                >
                  {isBulkSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  Add {previewBulkDates.length} Session(s)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteEvent && (
        <DeleteModal
          isOpen={!!deleteEvent}
          title="Delete Event"
          itemTitle={deleteEvent.location}
          description={`Are you sure you want to delete this event on ${formatDate(deleteEvent.date)}?`}
          isLoading={isDeleting}
          onConfirm={handleDelete}
          onClose={() => setDeleteEvent(null)}
        />
      )}
    </div>
  );
}
