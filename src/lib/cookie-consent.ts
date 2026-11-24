// Change the key when the purposes change and visitors need to choose again.
const STORAGE_KEY = "el_cookie_consent_v1";
const CHANGE_EVENT = "el-cookie-consent-change";

export type CookieChoice = "essential" | "optional";

let temporaryChoice: CookieChoice | null = null;

export function getCookieChoice(): CookieChoice | null {
  if (temporaryChoice) return temporaryChoice;
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === "essential" || value === "optional" ? value : null;
  } catch {
    return null;
  }
}

export function saveCookieChoice(choice: CookieChoice) {
  try {
    window.localStorage.setItem(STORAGE_KEY, choice);
    temporaryChoice = null;
  } catch {
    temporaryChoice = choice;
    if (choice === "essential") {
      try {
        // A previous choice can still be readable when storage is full.
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // In this browser, the choice is available only to the current page.
      }
    }
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function subscribeToCookieChoice(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      temporaryChoice = null;
      onChange();
    }
  };

  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  window.addEventListener("pageshow", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("pageshow", onChange);
  };
}

export function clearGoogleTrackingCookies() {
  const hostname = window.location.hostname;
  const domains = ["", `; Domain=${hostname}`];
  if (hostname.endsWith(".empiriclab.in")) domains.push("; Domain=empiriclab.in");

  for (const cookie of document.cookie.split(";")) {
    const name = cookie.split("=", 1)[0].trim();
    if (!/^(_ga(?:_[\w-]+)?|_gid|_gat(?:_[\w-]+)?|_gcl_[\w-]+)$/.test(name)) continue;
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; Path=/${domain}`;
    }
  }
}
