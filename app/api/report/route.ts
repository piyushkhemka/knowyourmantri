import { NextRequest, NextResponse } from "next/server";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import type { ErrorReport } from "@/lib/types";

export async function POST(request: NextRequest) {
  let body: Partial<ErrorReport>;

  try {
    body = (await request.json()) as Partial<ErrorReport>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { issue_type, description, location_query, representative_id, reporter_email } = body;

  if (!issue_type || !description || !location_query) {
    return NextResponse.json(
      { error: "Missing required fields: issue_type, description, location_query." },
      { status: 400 }
    );
  }

  if (description.length < 10) {
    return NextResponse.json(
      { error: "Description must be at least 10 characters." },
      { status: 400 }
    );
  }

  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from("error_reports")
        .insert({
          representative_id: representative_id ?? null,
          location_query,
          issue_type,
          description,
          reporter_email: reporter_email ?? null,
        })
        .select("id")
        .single();

      if (error) {
        console.error("Supabase insert error:", error);
        return NextResponse.json({ error: "Failed to save report." }, { status: 500 });
      }

      return NextResponse.json({
        id: data.id,
        message: "Thank you for your report. We'll review it shortly.",
      });
    } catch (err) {
      console.error("Supabase error:", err);
      return NextResponse.json({ error: "Internal server error." }, { status: 500 });
    }
  }

  // Mock mode: log to console
  console.log("[MOCK MODE] Error report received:", {
    representative_id,
    location_query,
    issue_type,
    description,
    reporter_email,
    created_at: new Date().toISOString(),
  });

  return NextResponse.json({
    id: Math.floor(Math.random() * 100000),
    message: "Thank you for your report. We'll review it shortly.",
  });
}
