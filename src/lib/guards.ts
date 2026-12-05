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
  try {
    const url = new URL(trimmed);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function recordId(value: FormDataEntryValue | null): string | null {
  const id = cleanText(value, 80);
  if (!id) return null;
  return /^[a-zA-Z0-9_-]{1,80}$/.test(id) ? id : null;
}
