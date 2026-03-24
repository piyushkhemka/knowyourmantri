"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import SearchBar from "./SearchBar";

export default function HomeSearch() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = useCallback(
    (pincode: string) => {
      setIsLoading(true);
      router.push(`/pin/${pincode}`);
    },
    [router]
  );

  return <SearchBar onSearch={handleSearch} isLoading={isLoading} />;
}
