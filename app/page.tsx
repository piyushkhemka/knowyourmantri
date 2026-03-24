import { MapPin, RefreshCw, AlertTriangle } from "lucide-react";
import HomeSearch from "@/components/HomeSearch";

const FEATURES = [
  {
    icon: "MapPin" as const,
    title: "All levels of government",
    description:
      "Find your MP, MLA, District Magistrate, Mayor, and Corporator for any pincode — in one place.",
    color: "text-orange-500",
    bg: "bg-orange-50",
  },
  {
    icon: "RefreshCw" as const,
    title: "Always up to date",
    description:
      "Data is sourced from ECI, MyNeta, and official portals, and updated after every election.",
    color: "text-blue-500",
    bg: "bg-blue-50",
  },
  {
    icon: "AlertTriangle" as const,
    title: "Report errors",
    description:
      "Found incorrect data? Help the community by flagging it — we review every report.",
    color: "text-green-600",
    bg: "bg-green-50",
  },
];

type IconName = "MapPin" | "RefreshCw" | "AlertTriangle";

function FeatureIcon({ name, className }: { name: IconName; className: string }) {
  if (name === "MapPin") return <MapPin size={28} className={className} aria-hidden="true" />;
  if (name === "RefreshCw") return <RefreshCw size={28} className={className} aria-hidden="true" />;
  return <AlertTriangle size={28} className={className} aria-hidden="true" />;
}

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-orange-50 via-white to-green-50">
      {/* Header */}
      <header className="px-4 py-4 sm:py-5 flex items-center justify-center border-b border-orange-100 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <a href="/" className="flex flex-col items-center group" aria-label="KnowYourMantri — home">
          <span
            className="text-2xl sm:text-3xl font-extrabold tracking-tight"
            style={{ color: "#FF6600" }}
          >
            KnowYourMantri
          </span>
          <span className="text-xs sm:text-sm text-gray-500 mt-0.5 font-medium tracking-wide">
            Know Your India, Know Your Representatives
          </span>
        </a>
      </header>

      {/* Hero section */}
      <main className="flex-1 flex flex-col">
        <section
          className="flex flex-col items-center justify-center text-center px-4 pt-12 pb-10 sm:pt-20 sm:pb-16"
          aria-labelledby="hero-headline"
        >
          {/* Tricolour accent line */}
          <div className="flex gap-1 mb-6" aria-hidden="true">
            <span className="h-1.5 w-10 rounded-full bg-orange-500" />
            <span className="h-1.5 w-10 rounded-full bg-white border border-gray-200" />
            <span className="h-1.5 w-10 rounded-full bg-green-600" />
          </div>

          <h1
            id="hero-headline"
            className="text-3xl sm:text-5xl font-extrabold text-gray-900 leading-tight mb-4 max-w-2xl"
          >
            Who represents{" "}
            <span style={{ color: "#FF6600" }}>you?</span>
          </h1>
          <p className="text-base sm:text-lg text-gray-600 mb-8 max-w-xl leading-relaxed">
            Enter your pincode to find your MP, MLA, District Magistrate, and more — all in one
            place.
          </p>

          {/* Search bar (client component) */}
          <div className="w-full max-w-lg px-0">
            <HomeSearch />
          </div>

          <p className="text-xs text-gray-400 mt-5">
            Try:{" "}
            {[
              { label: "Mumbai 400001", pin: "400001" },
              { label: "Delhi 110001", pin: "110001" },
              { label: "Bengaluru 560001", pin: "560001" },
              { label: "Pune 411001", pin: "411001" },
              { label: "Kolkata 700001", pin: "700001" },
            ].map((ex, i) => (
              <span key={ex.pin}>
                {i > 0 && " · "}
                <a href={`/pin/${ex.pin}`} className="text-orange-500 hover:underline font-medium">
                  {ex.label}
                </a>
              </span>
            ))}
          </p>
        </section>

        {/* Feature highlights */}
        <section
          className="px-4 py-10 sm:py-14 bg-white/60"
          aria-labelledby="features-heading"
        >
          <h2
            id="features-heading"
            className="text-center text-xl sm:text-2xl font-bold text-gray-800 mb-8"
          >
            Why KnowYourMantri?
          </h2>
          <div className="max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-6">
            {FEATURES.map(({ icon, title, description, color, bg }) => (
              <div
                key={title}
                className="flex flex-col items-center text-center p-6 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className={`p-3 rounded-xl mb-4 ${bg}`}>
                  <FeatureIcon name={icon} className={color} />
                </div>
                <h3 className="text-base font-bold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="px-4 py-6 text-center text-xs text-gray-400 border-t border-gray-100 bg-white/80">
        <p>
          Data sourced from{" "}
          <a
            href="https://eci.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            className="text-orange-500 hover:underline"
          >
            ECI
          </a>
          ,{" "}
          <a
            href="https://www.myneta.info"
            target="_blank"
            rel="noopener noreferrer"
            className="text-orange-500 hover:underline"
          >
            MyNeta
          </a>
          , and official government portals.
        </p>
        <p className="mt-1">&copy; 2024 KnowYourMantri. Built for citizens of India.</p>
      </footer>
    </div>
  );
}
