import { NextRequest, NextResponse } from "next/server";
import { isValidPincode } from "@/lib/utils";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { getMockRepresentativesByPincode } from "@/lib/mock-data";
import { getPincodeLookup } from "@/lib/pincode-lookup";
import type { LookupResponse, Representative } from "@/lib/types";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const pin = searchParams.get("pin") ?? "";

  if (!isValidPincode(pin)) {
    return NextResponse.json(
      { error: "Invalid pincode. Must be a 6-digit number starting with 1-9." },
      { status: 400 }
    );
  }

  // Try Supabase if configured
  if (isSupabaseConfigured()) {
    try {
      const { data: pincodeRow, error: pincodeError } = await supabase
        .from("pincode_lookup")
        .select("*")
        .eq("pincode", pin)
        .single();

      if (pincodeError || !pincodeRow) {
        // Fall through to mock data
      } else {
        const { data: repRows, error: repError } = await supabase
          .from("pincode_representatives")
          .select("representatives(*)")
          .eq("pincode", pin);

        if (!repError && repRows) {
          const representatives: Representative[] = repRows
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .map((row: any) => row.representatives as Representative | null)
            .filter((r): r is Representative => r !== null);

          const roleOrder: Record<string, number> = {
            mp: 0,
            mla: 1,
            dm: 2,
            mayor: 3,
            corporator: 4,
            ward_member: 5,
          };
          representatives.sort(
            (a, b) => (roleOrder[a.role] ?? 99) - (roleOrder[b.role] ?? 99)
          );

          const dataConfidence: LookupResponse["data_confidence"] =
            representatives.length === 0
              ? "none"
              : representatives.length >= 2
              ? "complete"
              : "partial";

          const response: LookupResponse = {
            location: {
              formatted_address: `${pincodeRow.lok_sabha_constituency}, ${pincodeRow.district}, ${pincodeRow.state} - ${pin}`,
              pincode: pin,
              state: pincodeRow.state,
              district: pincodeRow.district,
              lok_sabha_constituency: pincodeRow.lok_sabha_constituency,
              vidhan_sabha_constituency: pincodeRow.vidhan_sabha_constituency,
            },
            representatives,
            data_confidence: dataConfidence,
            last_updated: new Date().toISOString().split("T")[0],
          };

          return NextResponse.json(response, {
            headers: { "Cache-Control": "public, max-age=86400" },
          });
        }
      }
    } catch (err) {
      console.error("Supabase query error:", err);
      // Fall through to mock data
    }
  }

  // Look up pincode from real CSV data (19,312 pincodes)
  const pincodeRow = getPincodeLookup(pin);

  // Get mock representatives if we have them (5 key pincodes with real 2024 data)
  const mockResult = getMockRepresentativesByPincode(pin);
  const representatives = mockResult?.representatives ?? [];

  const location = pincodeRow
    ? {
        formatted_address: `${pincodeRow.lok_sabha_constituency}, ${pincodeRow.district}, ${pincodeRow.state} - ${pin}`,
        pincode: pin,
        state: pincodeRow.state,
        district: pincodeRow.district,
        lok_sabha_constituency: pincodeRow.lok_sabha_constituency,
        vidhan_sabha_constituency: pincodeRow.vidhan_sabha_constituency,
      }
    : mockResult?.location ?? null;

  if (!location) {
    return NextResponse.json(
      { error: `No data found for pincode ${pin}. This pincode may not be in our database yet.` },
      { status: 404 }
    );
  }

  const dataConfidence: LookupResponse["data_confidence"] =
    representatives.length === 0
      ? "partial"   // We have location but no rep data yet
      : representatives.length >= 2
      ? "complete"
      : "partial";

  const response: LookupResponse = {
    location,
    representatives,
    data_confidence: dataConfidence,
    last_updated: "2024-06-15",
  };

  return NextResponse.json(response, {
    headers: { "Cache-Control": "public, max-age=86400" },
  });
}
