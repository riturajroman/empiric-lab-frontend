/**
 * Resolves the backend API base URL for both client (browser) and server (Next.js SSR).
 *
 * In production:
 * - Browser: automatically routes to `https://api.empiriclab.in/api/v1` when running on empiriclab.in
 * - SSR: uses `NEXT_PUBLIC_API_URL` or defaults to `https://api.empiriclab.in/api/v1` in production
 * In development:
 * - defaults to `http://localhost:4000/api/v1`
 */
export function getApiBaseUrl(): string {
  const envUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");

  // If a valid non-localhost URL was explicitly configured, respect it
  if (envUrl && !envUrl.includes("localhost")) {
    return envUrl;
  }

  // Client-side browser runtime detection
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (host === "empiriclab.in" || host === "www.empiriclab.in" || host.endsWith(".empiriclab.in")) {
      return "https://api.empiriclab.in/api/v1";
    }
  }

  // Production SSR fallback
  if (process.env.NODE_ENV === "production" && (!envUrl || envUrl.includes("localhost"))) {
    return "https://api.empiriclab.in/api/v1";
  }

  return envUrl ?? "http://localhost:4000/api/v1";
}
