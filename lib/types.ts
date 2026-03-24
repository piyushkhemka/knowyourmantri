export type RepresentativeRole =
  | "mp"
  | "mla"
  | "dm"
  | "mayor"
  | "corporator"
  | "ward_member";

export type DataConfidence = "verified" | "scraped" | "manual";

export interface Representative {
  id: number;
  full_name: string;
  role: RepresentativeRole;
  constituency?: string;
  district?: string;
  state?: string;
  party?: string;
  photo_url?: string;
  email?: string;
  phone?: string;
  office_address?: string;
  official_profile_url?: string;
  myneta_url?: string;
  effective_from?: string;
  effective_until?: string | null;
  data_source?: string;
  confidence: DataConfidence;
  updated_at?: string;
}

export interface LocationInfo {
  formatted_address: string;
  pincode: string;
  state?: string;
  district?: string;
  lok_sabha_constituency?: string;
  vidhan_sabha_constituency?: string;
}

export interface LookupResponse {
  location: LocationInfo;
  representatives: Representative[];
  data_confidence: "complete" | "partial" | "none";
  last_updated: string;
}

export interface ErrorReport {
  representative_id?: number;
  location_query: string;
  issue_type: string;
  description: string;
  reporter_email?: string;
}

export interface PincodeLookup {
  pincode: string;
  district: string;
  state: string;
  lok_sabha_constituency: string;
  vidhan_sabha_constituency: string;
}
