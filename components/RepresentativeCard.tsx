"use client";

import { Phone, Mail, ExternalLink, AlertTriangle } from "lucide-react";
import { formatDate, getRoleLabel, getRoleShortLabel, getRoleTier, getPartyColor } from "@/lib/utils";
import type { Representative } from "@/lib/types";

interface RepresentativeCardProps {
  representative: Representative;
  onReportError: (rep: Representative) => void;
}

const TIER_ACCENT: Record<string, string> = {
  mp: "border-l-orange-500",
  mla: "border-l-blue-500",
  dm: "border-l-green-600",
  mayor: "border-l-purple-500",
  corporator: "border-l-pink-500",
  ward_member: "border-l-teal-500",
};

const CONFIDENCE_BADGE: Record<string, { label: string; classes: string }> = {
  verified: { label: "Verified", classes: "bg-green-100 text-green-800 border border-green-200" },
  manual: { label: "Manual", classes: "bg-yellow-100 text-yellow-800 border border-yellow-200" },
  scraped: { label: "Scraped", classes: "bg-gray-100 text-gray-700 border border-gray-200" },
};

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

const AVATAR_COLORS: Record<string, string> = {
  mp: "bg-orange-100 text-orange-700",
  mla: "bg-blue-100 text-blue-700",
  dm: "bg-green-100 text-green-700",
  mayor: "bg-purple-100 text-purple-700",
  corporator: "bg-pink-100 text-pink-700",
  ward_member: "bg-teal-100 text-teal-700",
};

export default function RepresentativeCard({
  representative: rep,
  onReportError,
}: RepresentativeCardProps) {
  const accentClass = TIER_ACCENT[rep.role] ?? "border-l-gray-400";
  const confidenceBadge = CONFIDENCE_BADGE[rep.confidence] ?? CONFIDENCE_BADGE.scraped;
  const avatarColor = AVATAR_COLORS[rep.role] ?? "bg-gray-100 text-gray-700";
  const partyColor = getPartyColor(rep.party ?? "");
  const tier = getRoleTier(rep.role);
  const shortLabel = getRoleShortLabel(rep.role);

  return (
    <article
      className={[
        "bg-white rounded-xl shadow-sm border border-gray-100",
        "border-l-4",
        accentClass,
        "p-4 sm:p-5 flex flex-col gap-3",
      ].join(" ")}
      aria-label={`${rep.full_name}, ${getRoleLabel(rep.role)}`}
    >
      {/* Top row: tier badge + confidence badge */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
          {tier} &bull; {shortLabel}
        </span>
        <span
          className={[
            "text-xs font-medium px-2 py-0.5 rounded-full",
            confidenceBadge.classes,
          ].join(" ")}
        >
          {confidenceBadge.label}
        </span>
      </div>

      {/* Center: avatar + name + party */}
      <div className="flex items-center gap-3">
        {rep.photo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={rep.photo_url}
            alt={rep.full_name}
            className="w-14 h-14 rounded-full object-cover flex-shrink-0 border border-gray-200"
          />
        ) : (
          <div
            className={[
              "w-14 h-14 rounded-full flex items-center justify-center",
              "text-lg font-bold flex-shrink-0",
              avatarColor,
            ].join(" ")}
            aria-hidden="true"
          >
            {getInitials(rep.full_name)}
          </div>
        )}

        <div className="min-w-0">
          <h3 className="text-lg font-bold text-gray-900 leading-tight truncate">
            {rep.full_name}
          </h3>
          {rep.party && (
            <span
              className={[
                "inline-block mt-1 text-xs font-medium px-2 py-0.5 rounded border",
                partyColor,
              ].join(" ")}
            >
              {rep.party}
            </span>
          )}
        </div>
      </div>

      {/* Details: constituency / district / state */}
      <div className="text-sm text-gray-600 space-y-1">
        {rep.constituency && (
          <p>
            <span className="font-medium text-gray-700">Constituency:</span>{" "}
            {rep.constituency}
          </p>
        )}
        {(rep.district || rep.state) && (
          <p>
            <span className="font-medium text-gray-700">Location:</span>{" "}
            {[rep.district, rep.state].filter(Boolean).join(", ")}
          </p>
        )}
      </div>

      {/* Contact row */}
      {(rep.phone || rep.email) && (
        <div className="flex flex-wrap gap-3 text-sm">
          {rep.phone && (
            <a
              href={`tel:${rep.phone}`}
              className="flex items-center gap-1.5 text-gray-700 hover:text-orange-600 transition-colors min-h-[44px] py-2"
              aria-label={`Call ${rep.full_name} at ${rep.phone}`}
            >
              <Phone size={15} aria-hidden="true" />
              <span>{rep.phone}</span>
            </a>
          )}
          {rep.email && (
            <a
              href={`mailto:${rep.email}`}
              className="flex items-center gap-1.5 text-gray-700 hover:text-orange-600 transition-colors min-h-[44px] py-2 break-all"
              aria-label={`Email ${rep.full_name}`}
            >
              <Mail size={15} aria-hidden="true" />
              <span>{rep.email}</span>
            </a>
          )}
        </div>
      )}

      {/* Links row */}
      {(rep.official_profile_url || rep.myneta_url) && (
        <div className="flex flex-wrap gap-3 text-sm">
          {rep.official_profile_url && (
            <a
              href={rep.official_profile_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-blue-600 hover:text-blue-800 font-medium transition-colors min-h-[44px] py-2"
              aria-label={`Official profile of ${rep.full_name} (opens in new tab)`}
            >
              <ExternalLink size={14} aria-hidden="true" />
              Official Profile
            </a>
          )}
          {rep.myneta_url && (
            <a
              href={rep.myneta_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-indigo-600 hover:text-indigo-800 font-medium transition-colors min-h-[44px] py-2"
              aria-label={`MyNeta profile of ${rep.full_name} (opens in new tab)`}
            >
              <ExternalLink size={14} aria-hidden="true" />
              MyNeta Profile
            </a>
          )}
        </div>
      )}

      {/* Footer: last updated + report */}
      <div className="flex items-center justify-between gap-2 flex-wrap pt-1 border-t border-gray-100 mt-1">
        <span className="text-xs text-gray-400">
          Data last updated: {formatDate(rep.updated_at)}
        </span>
        <button
          type="button"
          onClick={() => onReportError(rep)}
          className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700 font-medium transition-colors min-h-[44px] py-2 focus:outline-none focus:underline"
          aria-label={`Report incorrect data for ${rep.full_name}`}
        >
          <AlertTriangle size={13} aria-hidden="true" />
          Report incorrect data
        </button>
      </div>
    </article>
  );
}
