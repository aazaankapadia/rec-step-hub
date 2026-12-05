const MESSAGE = "rec-site-session-v1";

export function safeNextPath(value: string): string {
  if (typeof value !== "string") return "/";
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > 500 || !trimmed.startsWith("/")) return "/";
  let decoded = trimmed;
  try {
    decoded = decodeURIComponent(trimmed);
  } catch {
    return "/";
  }
  if (!decoded.startsWith("/") || decoded.startsWith("//") || decoded.startsWith("/\\")) return "/";
  if (decoded.includes("\\") || decoded.includes("://") || /[\u0000\r\n]/.test(decoded)) return "/";
  let url: URL;
  try {
    url = new URL(decoded, "http://rec.local");
  } catch {
    return "/";
  }
  if (url.origin !== "http://rec.local" || url.username || url.password) return "/";
  if (!url.pathname.startsWith("/") || url.pathname.startsWith("//")) return "/";
  return `${url.pathname}${url.search}${url.hash}`;
}

export async function siteSessionToken(secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(MESSAGE));
  return base64Url(new Uint8Array(signature));
}

export function tokensMatch(left: string, right: string): boolean {
  if (left.length === 0 || left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) {
    difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return difference === 0;
}

function base64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}
