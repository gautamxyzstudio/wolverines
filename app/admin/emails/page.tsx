"use client";

import { useEffect, useState } from "react";
import {
  Mail,
  Send,
  Users,
  FileSpreadsheet,
  AtSign,
  Clock,
  CheckCircle2,
  AlertCircle,
  Eye,
  RefreshCw,
  Loader2,
  FileText,
  Code,
  Sparkles,
  Search,
  Copy,
  Check,
} from "lucide-react";
import { adminFetch, formatDate, formatDateTime } from "@/app/lib/admin-api";
import DetailModal from "@/components/admin/DetailModal";

type RecipientMode = "database" | "csv" | "direct";

export default function EmailMarketingPage() {
  const [history, setHistory] = useState<any[]>([]);
  const [contactsCount, setContactsCount] = useState<number>(0);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [selectedEmail, setSelectedEmail] = useState<any | null>(null);
  const [copiedRecipients, setCopiedRecipients] = useState(false);

  // Compose State
  const [mode, setMode] = useState<RecipientMode>("database");
  const [subject, setSubject] = useState("");
  const [htmlContent, setHtmlContent] = useState("");
  const [directEmail, setDirectEmail] = useState("");
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvFileName, setCsvFileName] = useState<string>("");
  const [previewTab, setPreviewTab] = useState<"write" | "preview">("write");

  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [sendSuccess, setSendSuccess] = useState<string | null>(null);

  const showSuccessToast = (msg: string) => {
    setSendSuccess(msg);
    setTimeout(() => {
      setSendSuccess(null);
    }, 4000);
  };

  const fetchEmailData = async () => {
    setIsLoadingHistory(true);
    try {
      const [historyRes, contactsRes] = await Promise.all([
        adminFetch("/api/email-history"),
        adminFetch("/api/email-contact"),
      ]);

      setHistory(Array.isArray(historyRes.data) ? historyRes.data : []);
      const contacts = Array.isArray(contactsRes.data) ? contactsRes.data : [];
      setContactsCount(contacts.length);
    } catch (error) {
      console.error("Failed to load email history", error);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  useEffect(() => {
    fetchEmailData();
  }, []);

  const handleCsvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCsvFile(file);
      setCsvFileName(file.name);
    }
  };

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendError(null);
    setSendSuccess(null);

    if (!subject.trim()) {
      setSendError("Email subject is required.");
      return;
    }

    if (!htmlContent.trim()) {
      setSendError("Email content is required.");
      return;
    }

    if (mode === "direct" && !directEmail.trim()) {
      setSendError("Recipient email address is required.");
      return;
    }

    if (mode === "csv" && !csvFile) {
      setSendError(
        "Please select a valid CSV file containing email addresses.",
      );
      return;
    }

    setIsSending(true);

    try {
      const formData = new FormData();
      formData.append("subject", subject.trim());
      formData.append("htmlContent", htmlContent.trim());

      if (mode === "database") {
        formData.append("sendToAll", "true");
      } else if (mode === "direct") {
        formData.append("email", directEmail.trim());
      } else if (mode === "csv" && csvFile) {
        formData.append("file", csvFile);
      }

      const res = await adminFetch("/api/send-email", {
        method: "POST",
        body: formData,
      });

      if (!res.success) {
        setSendError(res.message || "Failed to dispatch email campaign.");
        setIsSending(false);
        return;
      }

      showSuccessToast(
        `Campaign dispatched successfully! ${
          res.data?.sentCount !== undefined
            ? `Sent to ${res.data.sentCount} recipient(s).`
            : ""
        }`,
      );

      // Reset form
      setSubject("");
      setHtmlContent("");
      setDirectEmail("");
      setCsvFile(null);
      setCsvFileName("");

      fetchEmailData();
    } catch (error: any) {
      setSendError(
        error.message || "An unexpected error occurred while sending.",
      );
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-300">
      {/* Toast Notification */}
      {sendSuccess && (
        <div className="fixed top-6 right-6 z-50 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold shadow-lg flex items-center gap-2 animate-in slide-in-from-top-4">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          {sendSuccess}
        </div>
      )}

      {/* ================= SECTION 1: COMPOSE & SEND ================= */}
      <div className="rounded-3xl bg-white border border-neutral-200 p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-[#D32F2F] to-[#991b1b] flex items-center justify-center text-white shadow-md shadow-red-600/20">
            <Send className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-neutral-900 tracking-tight">
              Broadcast Email
            </h2>
            <p className="text-xs text-neutral-500">
              Send notifications, camp newsletters, match schedules, and donor
              thank yous via Brevo.
            </p>
          </div>
        </div>

        {sendError && (
          <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-[#D32F2F] shrink-0" />
            {sendError}
          </div>
        )}

        <form onSubmit={handleSendEmail} className="space-y-6">
          {/* Recipient Source Selector */}
          <div>
            <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-3">
              1. Select Recipient Audience
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Option 1: All Database Contacts */}
              <button
                type="button"
                onClick={() => setMode("database")}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  mode === "database"
                    ? "bg-red-50 border-[#D32F2F] text-neutral-900 shadow-sm"
                    : "bg-neutral-50 border-neutral-200 text-neutral-600 hover:border-neutral-300 hover:bg-neutral-100/70"
                }`}
              >
                <div className="flex items-center justify-between">
                  <Users
                    className={`h-5 w-5 ${mode === "database" ? "text-[#D32F2F]" : "text-neutral-500"}`}
                  />
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white border border-neutral-200 font-mono text-neutral-700">
                    {contactsCount} saved
                  </span>
                </div>
                <h4 className="font-bold text-sm text-neutral-900 mt-3">
                  All Club Contacts
                </h4>
                <p className="text-[11px] text-neutral-500 mt-0.5">
                  Broadcast to all saved emails in database
                </p>
              </button>

              {/* Option 2: Upload CSV */}
              <button
                type="button"
                onClick={() => setMode("csv")}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  mode === "csv"
                    ? "bg-red-50 border-[#D32F2F] text-neutral-900 shadow-sm"
                    : "bg-neutral-50 border-neutral-200 text-neutral-600 hover:border-neutral-300 hover:bg-neutral-100/70"
                }`}
              >
                <FileSpreadsheet
                  className={`h-5 w-5 ${mode === "csv" ? "text-[#D32F2F]" : "text-neutral-500"}`}
                />
                <h4 className="font-bold text-sm text-neutral-900 mt-3">
                  Upload CSV File
                </h4>
                <p className="text-[11px] text-neutral-500 mt-0.5">
                  Import a CSV containing email addresses
                </p>
              </button>

              {/* Option 3: Direct Email */}
              <button
                type="button"
                onClick={() => setMode("direct")}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  mode === "direct"
                    ? "bg-red-50 border-[#D32F2F] text-neutral-900 shadow-sm"
                    : "bg-neutral-50 border-neutral-200 text-neutral-600 hover:border-neutral-300 hover:bg-neutral-100/70"
                }`}
              >
                <AtSign
                  className={`h-5 w-5 ${mode === "direct" ? "text-[#D32F2F]" : "text-neutral-500"}`}
                />
                <h4 className="font-bold text-sm text-neutral-900 mt-3">
                  Single Recipient
                </h4>
                <p className="text-[11px] text-neutral-500 mt-0.5">
                  Send a test or direct targeted email
                </p>
              </button>
            </div>
          </div>

          {/* Conditional Recipient Inputs */}
          {mode === "direct" && (
            <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200 animate-in fade-in">
              <label className="block text-xs font-semibold text-neutral-700 mb-2">
                Recipient Email Address *
              </label>
              <input
                type="email"
                value={directEmail}
                onChange={(e) => setDirectEmail(e.target.value)}
                placeholder="parent@example.com"
                required
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-neutral-200 text-neutral-900 text-sm focus:outline-none focus:border-[#D32F2F]"
              />
            </div>
          )}

          {mode === "csv" && (
            <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200 animate-in fade-in">
              <label className="block text-xs font-semibold text-neutral-700 mb-2">
                Select CSV Spreadsheet *
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="file"
                  id="csvFileInput"
                  accept=".csv"
                  onChange={handleCsvChange}
                  className="hidden"
                />
                <label
                  htmlFor="csvFileInput"
                  className="px-4 py-2 rounded-xl bg-white hover:bg-neutral-100 text-neutral-800 border border-neutral-300 shadow-xs text-xs font-semibold cursor-pointer transition-colors"
                >
                  Choose CSV File
                </label>
                <span className="text-xs text-neutral-500">
                  {csvFileName ||
                    "No file selected (must contain an email column)"}
                </span>
              </div>
            </div>
          )}

          {/* Subject Line */}
          <div>
            <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-2">
              2. Email Subject Line *
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Wolverines Field Hockey Club - Summer Camp Schedule"
              required
              className="w-full px-4 py-3 rounded-2xl bg-neutral-50 border border-neutral-200 text-neutral-900 placeholder-neutral-400 text-sm focus:bg-white focus:outline-none focus:border-[#D32F2F] transition-all"
            />
          </div>

          {/* Content Composer & Preview Tabs */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider">
                3. Email HTML Content *
              </label>
              <div className="inline-flex p-1 rounded-xl bg-neutral-100 border border-neutral-200">
                <button
                  type="button"
                  onClick={() => setPreviewTab("write")}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    previewTab === "write"
                      ? "bg-white text-neutral-900 shadow-xs"
                      : "text-neutral-600 hover:text-neutral-900"
                  }`}
                >
                  <Code className="h-3.5 w-3.5 inline mr-1" />
                  Code / HTML
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTab("preview")}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    previewTab === "preview"
                      ? "bg-white text-neutral-900 shadow-xs"
                      : "text-neutral-600 hover:text-neutral-900"
                  }`}
                >
                  <Eye className="h-3.5 w-3.5 inline mr-1" />
                  Live Preview
                </button>
              </div>
            </div>

            {previewTab === "write" ? (
              <textarea
                rows={10}
                value={htmlContent}
                onChange={(e) => setHtmlContent(e.target.value)}
                placeholder="<h2>Dear Wolverines Parents & Athletes,</h2><p>We are excited to announce our upcoming schedule...</p>"
                required
                className="w-full p-4 rounded-2xl bg-neutral-50 border border-neutral-200 text-neutral-900 font-mono text-xs placeholder-neutral-400 focus:bg-white focus:outline-none focus:border-[#D32F2F] leading-relaxed transition-all"
              />
            ) : (
              <div className="min-h-[220px] p-6 rounded-2xl bg-white text-neutral-900 border border-neutral-200 overflow-auto shadow-inner">
                {htmlContent ? (
                  <div dangerouslySetInnerHTML={{ __html: htmlContent }} />
                ) : (
                  <p className="text-neutral-400 text-xs italic">
                    Type HTML content in the editor to see the live rendering
                    here.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Dispatch Button */}
          <div className="pt-4 border-t border-neutral-200 flex items-center justify-between">
            <span className="text-xs text-neutral-500">
              Emails are sent with sender identity:{" "}
              <span className="text-neutral-800 font-semibold">
                The Wolverines
              </span>
            </span>

            <button
              type="submit"
              disabled={isSending}
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-[#D32F2F] to-[#b91c1c] text-white text-xs font-bold uppercase tracking-wider shadow-md shadow-red-600/20 hover:brightness-110 flex items-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
            >
              {isSending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Dispatching Campaign...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Send Broadcast
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* ================= SECTION 2: SENT CAMPAIGNS HISTORY ================= */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Clock className="h-5 w-5 text-neutral-500" />
            <h3 className="text-lg font-bold text-neutral-900 tracking-tight">
              Campaign Delivery History
            </h3>
          </div>

          <button
            onClick={fetchEmailData}
            disabled={isLoadingHistory}
            className="p-2.5 rounded-xl bg-white border border-neutral-200 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50 shadow-xs transition-colors cursor-pointer"
            title="Refresh history"
          >
            <RefreshCw
              className={`h-4 w-4 ${isLoadingHistory ? "animate-spin" : ""}`}
            />
          </button>
        </div>

        <div className="rounded-3xl bg-white border border-neutral-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            {isLoadingHistory ? (
              <div className="py-16 flex flex-col items-center justify-center text-neutral-500">
                <Loader2 className="h-8 w-8 animate-spin text-[#D32F2F] mb-3" />
                <p className="text-xs uppercase tracking-wider font-semibold">
                  Loading campaign logs...
                </p>
              </div>
            ) : history.length === 0 ? (
              <div className="py-16 text-center text-neutral-500 text-sm">
                No email broadcasts sent yet.
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-neutral-200 bg-neutral-50 text-neutral-600 uppercase tracking-wider text-[11px] font-bold">
                    <th className="py-4 px-6">Subject</th>
                    <th className="py-4 px-6">Source</th>
                    <th className="py-4 px-6 text-center">Recipients</th>
                    <th className="py-4 px-6 text-center">Sent / Failed</th>
                    <th className="py-4 px-6">Date</th>
                    <th className="py-4 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {history.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-neutral-50 transition-colors"
                    >
                      <td className="py-4 px-6">
                        <div className="font-bold text-neutral-900 text-sm max-w-xs truncate">
                          {item.subject}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-neutral-100 border border-neutral-200 text-neutral-700 uppercase">
                          {item.source}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-center font-bold text-neutral-900">
                        {item.totalRecipients}
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span className="text-emerald-600 font-bold">
                          {item.sentCount}
                        </span>
                        {item.failedCount > 0 && (
                          <span className="text-[#D32F2F] font-bold ml-1">
                            / {item.failedCount} failed
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6">
                        <div className="text-xs text-neutral-600 font-medium">
                          {formatDate(item.sentAt || item.createdAt)}
                        </div>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <button
                          onClick={() => setSelectedEmail(item)}
                          className="px-3.5 py-1.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-700 hover:text-neutral-900 border border-neutral-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                          title="View Log"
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
      </div>

      {/* Campaign Details Modal */}
      {selectedEmail && (() => {
        const recipientsList: string[] = Array.isArray(selectedEmail.recipients)
          ? selectedEmail.recipients
          : typeof selectedEmail.recipients === "string"
            ? JSON.parse(selectedEmail.recipients || "[]")
            : [];

        const failedList: string[] = Array.isArray(selectedEmail.failedRecipients)
          ? selectedEmail.failedRecipients
          : typeof selectedEmail.failedRecipients === "string"
            ? JSON.parse(selectedEmail.failedRecipients || "[]")
            : [];

        return (
          <DetailModal
            isOpen={!!selectedEmail}
            title="Campaign Delivery Details"
            subtitle={selectedEmail.subject}
            badge={
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                  selectedEmail.status === "SENT"
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-amber-50 text-amber-700 border border-amber-200"
                }`}
              >
                {selectedEmail.status}
              </span>
            }
            onClose={() => {
              setSelectedEmail(null);
              setCopiedRecipients(false);
            }}
            maxWidth="max-w-2xl"
          >
            <div className="space-y-6">
              {/* Delivery Stats Bar */}
              <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-neutral-50 border border-neutral-200 text-center">
                <div>
                  <p className="text-[10px] text-neutral-500 uppercase font-semibold">
                    Total Target
                  </p>
                  <p className="text-lg font-bold text-neutral-900 mt-0.5">
                    {selectedEmail.totalRecipients}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-neutral-500 uppercase font-semibold">
                    Delivered
                  </p>
                  <p className="text-lg font-bold text-emerald-600 mt-0.5">
                    {selectedEmail.sentCount}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-neutral-500 uppercase font-semibold">
                    Failed
                  </p>
                  <p className="text-lg font-bold text-[#D32F2F] mt-0.5">
                    {selectedEmail.failedCount}
                  </p>
                </div>
              </div>

              {/* Targeted Recipients List */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-bold text-neutral-600 uppercase tracking-wider flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-neutral-500" />
                    Targeted Recipients ({recipientsList.length})
                  </h4>
                  {recipientsList.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(recipientsList.join(", "));
                        setCopiedRecipients(true);
                        setTimeout(() => setCopiedRecipients(false), 2000);
                      }}
                      className="text-[11px] font-semibold text-neutral-600 hover:text-neutral-900 flex items-center gap-1 transition-colors cursor-pointer px-2 py-1 rounded-lg bg-neutral-100 hover:bg-neutral-200 border border-neutral-200"
                      title="Copy all email addresses"
                    >
                      {copiedRecipients ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-600" />
                          <span className="text-emerald-600">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>Copy All</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                {recipientsList.length === 0 ? (
                  <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200 text-xs text-neutral-500 text-center">
                    No recipient logs recorded.
                  </div>
                ) : (
                  <div className="p-3.5 rounded-2xl bg-neutral-50 border border-neutral-200 max-h-36 overflow-y-auto custom-scrollbar flex flex-wrap gap-1.5">
                    {recipientsList.map((email: string, idx: number) => {
                      const isFailed = failedList.includes(email);
                      return (
                        <span
                          key={idx}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-mono transition-colors ${
                            isFailed
                              ? "bg-red-50 text-red-700 border border-red-200"
                              : "bg-white text-neutral-700 border border-neutral-200 hover:border-neutral-300"
                          }`}
                        >
                          <Mail className="h-3 w-3 opacity-60 shrink-0" />
                          <span>{email}</span>
                          {isFailed && (
                            <span className="text-[10px] font-bold uppercase text-[#D32F2F] ml-1">
                              (Failed)
                            </span>
                          )}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Rendered HTML Preview */}
              <div>
                <h4 className="text-xs font-bold text-neutral-600 uppercase tracking-wider mb-2">
                  Rendered HTML Message
                </h4>
                <div className="p-6 rounded-2xl bg-white text-neutral-900 border border-neutral-200 max-h-72 overflow-y-auto custom-scrollbar">
                  <div
                    dangerouslySetInnerHTML={{
                      __html: selectedEmail.htmlContent,
                    }}
                  />
                </div>
              </div>

              {/* Error Message if present */}
              {selectedEmail.errorMessage && (
                <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-700">
                  <p className="font-bold uppercase tracking-wider text-[10px] mb-1">
                    Failure Log
                  </p>
                  <p>{selectedEmail.errorMessage}</p>
                </div>
              )}

              <div className="text-[11px] text-neutral-500 flex items-center justify-between">
                <span>Source: {selectedEmail.source}</span>
                <span>
                  Dispatched:{" "}
                  {formatDateTime(
                    selectedEmail.sentAt || selectedEmail.createdAt,
                  )}
                </span>
              </div>
            </div>
          </DetailModal>
        );
      })()}
    </div>
  );
}
