import { isISODate } from "@/lib/format";

export function cleanText(value: FormDataEntryValue | null, max: number): string {
  return String(value ?? "")
    .replace(/\u0000/g, "")
    .replace(/\r\n/g, "\n")
    .trim()
    .slice(0, max);
}

export function cleanDate(value: FormDataEntryValue | null): string | null {
  const date = cleanText(value, 10);
  return isISODate(date) ? date : null;
}

export function safeHttpUrl(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return "";
  const candidate = /^[a-z][a-z0-9+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`;
  if (candidate !== trimmed && !/^[\w.-]+\.[a-z]{2,}([/:?#]|$)/i.test(trimmed)) return null;
  try {
    const url = new URL(candidate);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (url.username || url.password) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function readLink(value: FormDataEntryValue | null): string | null {
  const raw = String(value ?? "").replace(/\u0000/g, "").trim();
  if (!raw) return "";
  if (raw.length > 500) return null;
  return safeHttpUrl(raw);
}

export function cleanOrder(value: FormDataEntryValue | null): { ok: true; value: number | null } | { ok: false } {
  const text = String(value ?? "").replace(/\u0000/g, "").trim();
  if (!text) return { ok: true, value: null };
  if (!/^\d{1,4}$/.test(text)) return { ok: false };
  return { ok: true, value: Math.min(999, Number(text)) };
}

export function recordId(value: FormDataEntryValue | null): string | null {
  const id = cleanText(value, 80);
  if (!id) return null;
  return /^[a-zA-Z0-9_-]{1,80}$/.test(id) ? id : null;
}
