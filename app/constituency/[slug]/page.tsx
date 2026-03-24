import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

interface ConstituencyPageProps {
  params: Promise<{ slug: string }>;
}

const CONSTITUENCY_MAP: Record<
  string,
  {
    name: string;
    state: string;
    type: "Lok Sabha" | "Vidhan Sabha";
    samplePincode: string;
    description: string;
  }
> = {
  "mumbai-south": {
    name: "Mumbai South",
    state: "Maharashtra",
    type: "Lok Sabha",
    samplePincode: "400001",
    description:
      "Mumbai South is a Lok Sabha constituency in Maharashtra covering South Mumbai including areas like Colaba, Fort, Marine Lines, and Byculla.",
  },
  "new-delhi": {
    name: "New Delhi",
    state: "Delhi",
    type: "Lok Sabha",
    samplePincode: "110001",
    description:
      "New Delhi constituency covers the heart of the national capital including Connaught Place, Karol Bagh, and the Central Secretariat area.",
  },
  "bangalore-central": {
    name: "Bangalore Central",
    state: "Karnataka",
    type: "Lok Sabha",
    samplePincode: "560001",
    description:
      "Bangalore Central is a Lok Sabha constituency covering the central parts of Bengaluru including Shivajinagar, Rajajinagar, and Chickpet.",
  },
  pune: {
    name: "Pune",
    state: "Maharashtra",
    type: "Lok Sabha",
    samplePincode: "411001",
    description:
      "Pune constituency covers the historic city of Pune in Maharashtra including Kasba Peth, Cantonment, and Shivajinagar areas.",
  },
  "kolkata-uttar": {
    name: "Kolkata Uttar",
    state: "West Bengal",
    type: "Lok Sabha",
    samplePincode: "700001",
    description:
      "Kolkata Uttar (North Kolkata) is a Lok Sabha constituency covering North Kolkata including Jorasanko, Shyampukur, and Cossipore.",
  },
  "chennai-central": {
    name: "Chennai Central",
    state: "Tamil Nadu",
    type: "Lok Sabha",
    samplePincode: "600001",
    description:
      "Chennai Central is a Lok Sabha constituency in Tamil Nadu covering Central Chennai including George Town and Royapuram.",
  },
  "hyderabad": {
    name: "Hyderabad",
    state: "Telangana",
    type: "Lok Sabha",
    samplePincode: "500001",
    description:
      "Hyderabad constituency covers parts of Hyderabad city including the old city, Charminar, and surrounding areas.",
  },
  "ahmedabad-east": {
    name: "Ahmedabad East",
    state: "Gujarat",
    type: "Lok Sabha",
    samplePincode: "380001",
    description:
      "Ahmedabad East is a Lok Sabha constituency in Gujarat covering eastern parts of Ahmedabad city.",
  },
  "lucknow": {
    name: "Lucknow",
    state: "Uttar Pradesh",
    type: "Lok Sabha",
    samplePincode: "226001",
    description:
      "Lucknow constituency covers the state capital of Uttar Pradesh including Hazratganj, Gomti Nagar, and surrounding areas.",
  },
  "bhopal": {
    name: "Bhopal",
    state: "Madhya Pradesh",
    type: "Lok Sabha",
    samplePincode: "462001",
    description:
      "Bhopal constituency covers the state capital of Madhya Pradesh including the old city, New Market, and surrounding areas.",
  },
};

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  return Object.keys(CONSTITUENCY_MAP).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: ConstituencyPageProps): Promise<Metadata> {
  const { slug } = await params;
  const constituency = CONSTITUENCY_MAP[slug];

  if (!constituency) {
    return { title: "Constituency Not Found | KnowYourMantri" };
  }

  const title = `${constituency.name} Constituency, ${constituency.state} | KnowYourMantri`;
  const description = constituency.description;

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

export default async function ConstituencyPage({ params }: ConstituencyPageProps) {
  const { slug } = await params;
  const constituency = CONSTITUENCY_MAP[slug];

  if (!constituency) {
    notFound();
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "GovernmentOrganization",
    name: `${constituency.name} Constituency`,
    description: constituency.description,
    areaServed: {
      "@type": "AdministrativeArea",
      name: constituency.name,
      containedInPlace: {
        "@type": "State",
        name: constituency.state,
        containedInPlace: {
          "@type": "Country",
          name: "India",
        },
      },
    },
    url: `https://knowyourmantri.in/constituency/${slug}`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="min-h-screen flex flex-col bg-gradient-to-b from-orange-50 via-white to-green-50">
        {/* Header */}
        <header className="px-4 py-4 flex items-center justify-between border-b border-orange-100 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
          <Link
            href="/"
            className="text-xl font-extrabold tracking-tight"
            style={{ color: "#FF6600" }}
            aria-label="KnowYourMantri — home"
          >
            KnowYourMantri
          </Link>
          <Link
            href="/"
            className="text-sm text-gray-500 hover:text-orange-600 transition-colors font-medium min-h-[44px] flex items-center"
          >
            Search by pincode
          </Link>
        </header>

        <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-10">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="text-xs text-gray-400 mb-6">
            <ol className="flex items-center gap-1">
              <li>
                <Link href="/" className="hover:text-orange-500 transition-colors">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="text-gray-600 font-medium">{constituency.name}</li>
            </ol>
          </nav>

          {/* Title section */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-semibold uppercase tracking-wide text-orange-600 bg-orange-50 border border-orange-100 px-2 py-0.5 rounded-full">
                {constituency.type}
              </span>
              <span className="text-xs text-gray-400">{constituency.state}</span>
            </div>
            <h1 className="text-3xl font-extrabold text-gray-900 mb-3">
              {constituency.name}
            </h1>
            <p className="text-gray-600 leading-relaxed">{constituency.description}</p>
          </div>

          {/* CTA card */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
            <h2 className="text-lg font-bold text-gray-900 mb-2">
              Find your representatives
            </h2>
            <p className="text-sm text-gray-600 mb-4">
              Search by pincode to find your current MP, MLA, District Magistrate, and
              more.
            </p>
            <Link
              href={`/pin/${constituency.samplePincode}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-orange-600 text-white font-semibold text-sm rounded-xl hover:bg-orange-700 transition-colors min-h-[44px] focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
            >
              Search pincode {constituency.samplePincode}
            </Link>
          </div>

          {/* Quick facts */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
              <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">State</p>
              <p className="text-base font-bold text-gray-900">{constituency.state}</p>
            </div>
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
              <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Type</p>
              <p className="text-base font-bold text-gray-900">{constituency.type}</p>
            </div>
          </div>
        </main>

        <footer className="px-4 py-5 text-center text-xs text-gray-400 border-t border-gray-100 bg-white/80">
          <p>&copy; 2024 KnowYourMantri. Built for citizens of India.</p>
        </footer>
      </div>
    </>
  );
}
