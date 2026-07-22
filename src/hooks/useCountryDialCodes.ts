"use client";

import { useEffect, useState } from "react";
import {
  FALLBACK_COUNTRIES,
  fetchCountryDialCodes,
  type CountryDialCode,
} from "@/lib/countryDialCodes";

export function useCountryDialCodes(defaultCode = "IN") {
  const [countries, setCountries] = useState<CountryDialCode[]>(FALLBACK_COUNTRIES);
  const [selectedCountry, setSelectedCountry] = useState(defaultCode);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const mapped = await fetchCountryDialCodes();
        if (cancelled || !mapped.length) return;
        setCountries(mapped);
        const preferred = mapped.find((c) => c.code === defaultCode);
        if (preferred) setSelectedCountry(preferred.code);
        else if (mapped[0]) setSelectedCountry(mapped[0].code);
      } catch {
        // Keep FALLBACK_COUNTRIES
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [defaultCode]);

  const activeCountry =
    countries.find((c) => c.code === selectedCountry) ?? countries[0] ?? null;

  return {
    countries,
    selectedCountry,
    setSelectedCountry,
    loading,
    activeCountry,
    dialCode: activeCountry?.dialCode ?? "+91",
  };
}
