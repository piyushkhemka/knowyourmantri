"use client";

import { useState, useCallback } from "react";
import { isValidPincode } from "@/lib/utils";

interface SearchBarProps {
  onSearch: (pincode: string) => void;
  isLoading?: boolean;
  initialValue?: string;
}

export default function SearchBar({ onSearch, isLoading = false, initialValue = "" }: SearchBarProps) {
  const [value, setValue] = useState(initialValue);
  const [error, setError] = useState<string | null>(null);

  const handleInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 6);
    setValue(digits);
    if (error) setError(null);
  }, [error]);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const trimmed = value.trim();
      if (!trimmed) {
        setError("Please enter a pincode.");
        return;
      }
      if (!isValidPincode(trimmed)) {
        setError("Please enter a valid 6-digit Indian pincode.");
        return;
      }
      setError(null);
      onSearch(trimmed);
    },
    [value, onSearch]
  );

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    // Allow: backspace, delete, tab, escape, enter, arrow keys
    const allowed = [
      "Backspace", "Delete", "Tab", "Escape", "Enter",
      "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End",
    ];
    if (allowed.includes(e.key)) return;
    // Allow Ctrl/Cmd combos
    if (e.ctrlKey || e.metaKey) return;
    // Block non-digit keys
    if (!/^\d$/.test(e.key)) {
      e.preventDefault();
    }
  }, []);

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-lg mx-auto"
      aria-label="Pincode search form"
      noValidate
    >
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={6}
            value={value}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            placeholder="Enter 6-digit pincode (e.g. 400001)"
            disabled={isLoading}
            aria-label="Pincode"
            aria-describedby={error ? "pincode-error" : undefined}
            aria-invalid={!!error}
            className={[
              "w-full h-12 px-4 rounded-xl border-2 text-base bg-white",
              "placeholder:text-gray-400 text-gray-900",
              "focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500",
              "transition-colors duration-150",
              error
                ? "border-red-400 focus:border-red-400 focus:ring-red-400"
                : "border-gray-300 hover:border-gray-400",
              isLoading ? "opacity-60 cursor-not-allowed" : "",
            ]
              .filter(Boolean)
              .join(" ")}
          />
          {error && (
            <p
              id="pincode-error"
              role="alert"
              className="absolute -bottom-6 left-0 text-sm text-red-600 font-medium"
            >
              {error}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className={[
            "h-12 px-6 rounded-xl font-semibold text-white text-base",
            "min-w-[180px] flex items-center justify-center gap-2",
            "bg-orange-600 hover:bg-orange-700 active:bg-orange-800",
            "focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2",
            "transition-colors duration-150",
            "disabled:opacity-60 disabled:cursor-not-allowed",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          {isLoading ? (
            <>
              <svg
                className="animate-spin h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              <span>Searching…</span>
            </>
          ) : (
            "Find My Representatives"
          )}
        </button>
      </div>

      {/* Spacer so error message doesn't overlap sibling elements */}
      {error && <div className="h-6" aria-hidden="true" />}
    </form>
  );
}
