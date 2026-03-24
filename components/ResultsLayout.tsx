"use client";

import { useState, useCallback } from "react";
import { Share2, MapPin, Calendar, CheckCircle, AlertCircle, XCircle } from "lucide-react";
import RepresentativeCard from "./RepresentativeCard";
import ReportModal from "./ReportModal";
import { formatDate } from "@/lib/utils";
import type { LookupResponse, Representative } from "@/lib/types";

interface ResultsLayoutProps {
  response: LookupResponse;
}

const ROLE_ORDER: Record<string, number> = {
  mp: 0,
  mla: 1,
  dm: 2,
  mayor: 3,
  corporator: 4,
  ward_member: 5,
};

const CONFIDENCE_CONFIG = {
  complete: {
    label: "Complete data",
    classes: "bg-green-100 text-green-800 border border-green-200",
    Icon: CheckCircle,
  },
  partial: {
    label: "Partial data",
    classes: "bg-yellow-100 text-yellow-800 border border-yellow-200",
    Icon: AlertCircle,
  },
  none: {
    label: "No data",
    classes: "bg-red-100 text-red-800 border border-red-200",
    Icon: XCircle,
  },
};

function InternalResults({ response }: { response: LookupResponse }) {
  const [reportingRep, setReportingRep] = useState<Representative | null>(null);
  const [copied, setCopied] = useState(false);

  const sorted = [...response.representatives].sort(
    (a, b) => (ROLE_ORDER[a.role] ?? 99) - (ROLE_ORDER[b.role] ?? 99)
  );

  const confidence = CONFIDENCE_CONFIG[response.data_confidence];

  const handleShare = useCallback(async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback: select a dummy input
    }
  }, []);

  const handleCloseModal = useCallback(() => setReportingRep(null), []);

  return (
    <>
      <section aria-label="Representatives results" className="w-full max-w-3xl mx-auto px-4 py-6">
        {/* Location header */}
        <div className="mb-5">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-3">
            <div>
              <h1 className="text-xl font-bold text-gray-900 flex items-start gap-2">
                <MapPin size={20} className="text-orange-500 flex-shrink-0 mt-0.5" aria-hidden="true" />
                <span>{response.location.formatted_address}</span>
              </h1>
              {response.location.lok_sabha_constituency && (
                <p className="text-sm text-gray-500 mt-1 ml-7">
                  Lok Sabha: {response.location.lok_sabha_constituency}
                  {response.location.vidhan_sabha_constituency &&
                    ` · Vidhan Sabha: ${response.location.vidhan_sabha_constituency}`}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleShare}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors min-h-[44px] focus:outline-none focus:ring-2 focus:ring-gray-300 flex-shrink-0 self-start"
              aria-label="Copy page URL to clipboard"
            >
              <Share2 size={15} aria-hidden="true" />
              {copied ? "Copied!" : "Share"}
            </button>
          </div>

          {/* Meta badges */}
          <div className="flex items-center gap-3 flex-wrap ml-0 sm:ml-0">
            <span
              className={[
                "inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full",
                confidence.classes,
              ].join(" ")}
            >
              <confidence.Icon size={13} aria-hidden="true" />
              {confidence.label}
            </span>
            {response.last_updated && (
              <span className="inline-flex items-center gap-1.5 text-xs text-gray-500">
                <Calendar size={13} aria-hidden="true" />
                Last updated: {formatDate(response.last_updated)}
              </span>
            )}
          </div>
        </div>

        {/* Representatives grid */}
        {sorted.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-1 lg:grid-cols-2">
            {sorted.map((rep) => (
              <RepresentativeCard
                key={rep.id}
                representative={rep}
                onReportError={setReportingRep}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <XCircle size={40} className="mx-auto mb-3 text-gray-300" aria-hidden="true" />
            <p className="text-base font-medium text-gray-700 mb-1">
              No data available for this pincode yet.
            </p>
            <p className="text-sm">
              Help us improve by{" "}
              <a
                href="mailto:data@knowyourmantri.in"
                className="text-orange-600 hover:underline"
              >
                reporting missing data
              </a>
              .
            </p>
          </div>
        )}
      </section>

      <ReportModal
        representative={reportingRep}
        locationQuery={response.location.formatted_address}
        onClose={handleCloseModal}
      />
    </>
  );
}

export default function ResultsLayout({ response }: ResultsLayoutProps) {
  return <InternalResults response={response} />;
}
