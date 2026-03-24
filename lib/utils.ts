import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function isValidPincode(pin: string): boolean {
  return /^[1-9][0-9]{5}$/.test(pin);
}

export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "Unknown";
  return new Date(dateStr).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function getRoleLabel(role: string): string {
  const labels: Record<string, string> = {
    mp: "Member of Parliament (Lok Sabha)",
    mla: "Member of Legislative Assembly",
    dm: "District Magistrate / Collector",
    mayor: "Mayor",
    corporator: "Corporator",
    ward_member: "Ward Member",
  };
  return labels[role] || role.toUpperCase();
}

export function getRoleShortLabel(role: string): string {
  const labels: Record<string, string> = {
    mp: "MP",
    mla: "MLA",
    dm: "DM / Collector",
    mayor: "Mayor",
    corporator: "Corporator",
    ward_member: "Ward Member",
  };
  return labels[role] || role.toUpperCase();
}

export function getRoleTier(role: string): string {
  const tiers: Record<string, string> = {
    mp: "National",
    mla: "State",
    dm: "District",
    mayor: "City",
    corporator: "Ward",
    ward_member: "Ward",
  };
  return tiers[role] || "Unknown";
}

export function getPartyColor(party: string): string {
  const colors: Record<string, string> = {
    BJP: "bg-orange-100 text-orange-800 border-orange-200",
    INC: "bg-blue-100 text-blue-800 border-blue-200",
    Congress: "bg-blue-100 text-blue-800 border-blue-200",
    AAP: "bg-cyan-100 text-cyan-800 border-cyan-200",
    TMC: "bg-green-100 text-green-800 border-green-200",
    SP: "bg-red-100 text-red-800 border-red-200",
    BSP: "bg-purple-100 text-purple-800 border-purple-200",
    DMK: "bg-red-100 text-red-800 border-red-200",
    AIADMK: "bg-yellow-100 text-yellow-800 border-yellow-200",
    NCP: "bg-indigo-100 text-indigo-800 border-indigo-200",
    "Shiv Sena": "bg-orange-100 text-orange-800 border-orange-200",
    Independent: "bg-gray-100 text-gray-700 border-gray-200",
    IAS: "bg-slate-100 text-slate-700 border-slate-200",
  };
  // Partial match for known parties
  for (const [key, val] of Object.entries(colors)) {
    if (party?.includes(key)) return val;
  }
  return "bg-gray-100 text-gray-700 border-gray-200";
}
