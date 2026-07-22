export type CountryDialCode = {
  name: string;
  code: string;
  dialCode: string;
};

export const COUNTRIES_API = "https://countriesnow.space/api/v0.1/countries/codes";

/** Fallback so the dropdown always works if the API is slow/blocked. */
export const FALLBACK_COUNTRIES: CountryDialCode[] = [
  { name: "India", code: "IN", dialCode: "+91" },
  { name: "United States", code: "US", dialCode: "+1" },
  { name: "United Kingdom", code: "GB", dialCode: "+44" },
  { name: "United Arab Emirates", code: "AE", dialCode: "+971" },
  { name: "Singapore", code: "SG", dialCode: "+65" },
  { name: "Australia", code: "AU", dialCode: "+61" },
  { name: "Canada", code: "CA", dialCode: "+1" },
  { name: "Germany", code: "DE", dialCode: "+49" },
  { name: "France", code: "FR", dialCode: "+33" },
  { name: "Netherlands", code: "NL", dialCode: "+31" },
  { name: "Saudi Arabia", code: "SA", dialCode: "+966" },
  { name: "Qatar", code: "QA", dialCode: "+974" },
  { name: "South Africa", code: "ZA", dialCode: "+27" },
  { name: "Japan", code: "JP", dialCode: "+81" },
  { name: "South Korea", code: "KR", dialCode: "+82" },
  { name: "China", code: "CN", dialCode: "+86" },
  { name: "Brazil", code: "BR", dialCode: "+55" },
  { name: "Mexico", code: "MX", dialCode: "+52" },
  { name: "Nigeria", code: "NG", dialCode: "+234" },
  { name: "Philippines", code: "PH", dialCode: "+63" },
].sort((a, b) => a.name.localeCompare(b.name));

export function normalizeDialCode(raw: string) {
  const cleaned = raw.replace(/\s+/g, "").trim();
  if (!cleaned) return "";
  return cleaned.startsWith("+") ? cleaned : `+${cleaned}`;
}

export async function fetchCountryDialCodes(): Promise<CountryDialCode[]> {
  const res = await fetch(COUNTRIES_API);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);

  const json = (await res.json()) as {
    error?: boolean;
    data?: { name: string; code: string; dial_code: string }[];
  };

  if (json.error || !json.data?.length) throw new Error("Invalid country payload");

  return json.data
    .map((item) => ({
      name: item.name.trim(),
      code: item.code.trim().toUpperCase(),
      dialCode: normalizeDialCode(item.dial_code),
    }))
    .filter((item) => item.dialCode && item.code)
    .sort((a, b) => a.name.localeCompare(b.name));
}
