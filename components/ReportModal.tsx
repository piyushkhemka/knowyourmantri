"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X, AlertTriangle, CheckCircle } from "lucide-react";
import type { Representative } from "@/lib/types";

interface ReportModalProps {
  representative: Representative | null;
  locationQuery: string;
  onClose: () => void;
}

const ISSUE_TYPES = [
  { value: "wrong_person", label: "Wrong person" },
  { value: "wrong_party", label: "Wrong party" },
  { value: "wrong_contact", label: "Wrong contact info" },
  { value: "outdated_info", label: "Outdated information" },
  { value: "other", label: "Other" },
];

interface FormState {
  issue_type: string;
  description: string;
  reporter_email: string;
}

export default function ReportModal({ representative, locationQuery, onClose }: ReportModalProps) {
  const [form, setForm] = useState<FormState>({
    issue_type: "",
    description: "",
    reporter_email: "",
  });
  const [errors, setErrors] = useState<Partial<FormState>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const isOpen = representative !== null;

  function handleClose() {
    setForm({ issue_type: "", description: "", reporter_email: "" });
    setErrors({});
    setSubmitted(false);
    setSubmitError(null);
    onClose();
  }

  function validate(): boolean {
    const newErrors: Partial<FormState> = {};
    if (!form.issue_type) newErrors.issue_type = "Please select an issue type.";
    if (!form.description.trim()) {
      newErrors.description = "Description is required.";
    } else if (form.description.trim().length < 10) {
      newErrors.description = "Description must be at least 10 characters.";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          representative_id: representative?.id,
          location_query: locationQuery,
          issue_type: form.issue_type,
          description: form.description.trim(),
          reporter_email: form.reporter_email.trim() || undefined,
        }),
      });

      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        throw new Error(data.error ?? "Failed to submit report.");
      }

      setSubmitted(true);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => { if (!open) handleClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-40 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content
          className={[
            "fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50",
            "w-[calc(100vw-2rem)] max-w-md",
            "bg-white rounded-2xl shadow-2xl p-6",
            "focus:outline-none",
            "data-[state=open]:animate-in data-[state=closed]:animate-out",
            "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
            "data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
            "data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%]",
            "data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%]",
          ].join(" ")}
          aria-describedby="report-dialog-description"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <Dialog.Title className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <AlertTriangle size={18} className="text-orange-500 flex-shrink-0" aria-hidden="true" />
                Report Incorrect Data
              </Dialog.Title>
              {representative && (
                <p id="report-dialog-description" className="text-sm text-gray-500 mt-0.5">
                  For: <span className="font-medium text-gray-700">{representative.full_name}</span>
                </p>
              )}
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                className="flex-shrink-0 text-gray-400 hover:text-gray-700 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-300"
                aria-label="Close dialog"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>

          {submitted ? (
            /* Success state */
            <div className="text-center py-6">
              <CheckCircle size={48} className="text-green-500 mx-auto mb-3" aria-hidden="true" />
              <h3 className="text-lg font-bold text-gray-900 mb-2">Thank you!</h3>
              <p className="text-gray-600 text-sm mb-5">
                {"Thank you for your report. We'll review it shortly."}
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="px-6 py-2.5 bg-orange-600 text-white rounded-lg font-semibold hover:bg-orange-700 transition-colors min-h-[44px] focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
              >
                Close
              </button>
            </div>
          ) : (
            /* Form state */
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {/* Issue type */}
              <div>
                <label
                  htmlFor="issue_type"
                  className="block text-sm font-medium text-gray-700 mb-1.5"
                >
                  Issue type <span className="text-red-500" aria-hidden="true">*</span>
                </label>
                <select
                  id="issue_type"
                  value={form.issue_type}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, issue_type: e.target.value }));
                    setErrors((er) => ({ ...er, issue_type: undefined }));
                  }}
                  aria-invalid={!!errors.issue_type}
                  aria-describedby={errors.issue_type ? "issue_type-error" : undefined}
                  className={[
                    "w-full h-11 px-3 rounded-lg border text-sm bg-white text-gray-900",
                    "focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500",
                    "transition-colors",
                    errors.issue_type ? "border-red-400" : "border-gray-300",
                  ].join(" ")}
                >
                  <option value="">Select an issue…</option>
                  {ISSUE_TYPES.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                {errors.issue_type && (
                  <p id="issue_type-error" role="alert" className="mt-1 text-sm text-red-600">
                    {errors.issue_type}
                  </p>
                )}
              </div>

              {/* Description */}
              <div>
                <label
                  htmlFor="description"
                  className="block text-sm font-medium text-gray-700 mb-1.5"
                >
                  Description <span className="text-red-500" aria-hidden="true">*</span>
                </label>
                <textarea
                  id="description"
                  value={form.description}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, description: e.target.value }));
                    setErrors((er) => ({ ...er, description: undefined }));
                  }}
                  rows={4}
                  placeholder="Please describe what is incorrect (min. 10 characters)"
                  aria-invalid={!!errors.description}
                  aria-describedby={errors.description ? "description-error" : undefined}
                  className={[
                    "w-full px-3 py-2 rounded-lg border text-sm bg-white text-gray-900 resize-none",
                    "placeholder:text-gray-400",
                    "focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500",
                    "transition-colors",
                    errors.description ? "border-red-400" : "border-gray-300",
                  ].join(" ")}
                />
                {errors.description && (
                  <p id="description-error" role="alert" className="mt-1 text-sm text-red-600">
                    {errors.description}
                  </p>
                )}
              </div>

              {/* Email (optional) */}
              <div>
                <label
                  htmlFor="reporter_email"
                  className="block text-sm font-medium text-gray-700 mb-1.5"
                >
                  Your email{" "}
                  <span className="text-gray-400 font-normal">(optional)</span>
                </label>
                <input
                  id="reporter_email"
                  type="email"
                  value={form.reporter_email}
                  onChange={(e) => setForm((f) => ({ ...f, reporter_email: e.target.value }))}
                  placeholder="you@example.com"
                  className="w-full h-11 px-3 rounded-lg border border-gray-300 text-sm bg-white text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors"
                />
              </div>

              {/* Submit error */}
              {submitError && (
                <div
                  role="alert"
                  className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
                >
                  {submitError}
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleClose}
                  className="flex-1 h-11 rounded-lg border border-gray-300 text-gray-700 font-medium text-sm hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 h-11 rounded-lg bg-orange-600 text-white font-semibold text-sm hover:bg-orange-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <svg
                        className="animate-spin h-4 w-4 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Submitting…
                    </>
                  ) : (
                    "Submit Report"
                  )}
                </button>
              </div>
            </form>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
