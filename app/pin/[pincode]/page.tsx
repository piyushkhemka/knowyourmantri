import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { isValidPincode } from "@/lib/utils";
import ResultsLayout from "@/components/ResultsLayout";
import type { LookupResponse } from "@/lib/types";

interface PinPageProps {
  params: Promise<{ pincode: string }>;
}

async function fetchLookup(pincode: string): Promise<LookupResponse | null> {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  try {
    const res = await fetch(`${appUrl}/api/lookup?pin=${pincode}`, {
      next: { revalidate: 86400 },
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`Lookup failed: ${res.status}`);
    return (await res.json()) as LookupResponse;
  } catch (err) {
    console.error("fetchLookup error:", err);
    return null;
  }
}

export async function generateMetadata({ params }: PinPageProps): Promise<Metadata> {
  const { pincode } = await params;
  const isValid = isValidPincode(pincode);
  const title = isValid
    ? `Representatives for Pincode ${pincode} | KnowYourMantri`
    : "Invalid Pincode | KnowYourMantri";
  const description = isValid
    ? `Find your MP, MLA, and District Magistrate for pincode ${pincode} in India.`
    : "The pincode you entered is invalid.";

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      locale: "en_IN",
      siteName: "KnowYourMantri",
    },
  };
}

export default async function PinPage({ params }: PinPageProps) {
  const { pincode } = await params;

  // Validate format first
  if (!isValidPincode(pincode)) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-orange-50 px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
          <p className="text-5xl mb-4" aria-hidden="true">🚫</p>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Invalid Pincode</h1>
          <p className="text-gray-600 mb-6">
            <strong>{pincode}</strong> is not a valid Indian pincode. Pincodes must be
            6 digits starting with 1–9.
          </p>
          <Link
            href="/"
            className="inline-block px-6 py-3 bg-orange-600 text-white font-semibold rounded-xl hover:bg-orange-700 transition-colors focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
          >
            Back to search
          </Link>
        </div>
      </div>
    );
  }

  const response = await fetchLookup(pincode);

  if (!response) {
    notFound();
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-orange-50 via-white to-green-50">
      {/* Header */}
      <header className="px-4 py-4 flex items-center justify-between border-b border-orange-100 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <Link
          href="/"
          className="text-xl font-extrabold tracking-tight"
          style={{ color: "#FF6600" }}
          aria-label="KnowYourMantri — back to home"
        >
          KnowYourMantri
        </Link>
        <Link
          href="/"
          className="text-sm text-gray-500 hover:text-orange-600 transition-colors font-medium min-h-[44px] flex items-center focus:outline-none focus:underline"
        >
          Search again
        </Link>
      </header>

      <main className="flex-1">
        <ResultsLayout response={response} />
      </main>

      <footer className="px-4 py-5 text-center text-xs text-gray-400 border-t border-gray-100 bg-white/80">
        <p>
          Data sourced from{" "}
          <a href="https://eci.gov.in" target="_blank" rel="noopener noreferrer" className="text-orange-500 hover:underline">
            ECI
          </a>
          ,{" "}
          <a href="https://www.myneta.info" target="_blank" rel="noopener noreferrer" className="text-orange-500 hover:underline">
            MyNeta
          </a>
          , and official government portals.
        </p>
        <p className="mt-1">&copy; 2024 KnowYourMantri.</p>
      </footer>
    </div>
  );
}
