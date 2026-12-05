import Link from "next/link";
import { Clock, MapPin } from "lucide-react";
import { Wordmark } from "@/components/wordmark";
import { meetingLine } from "@/lib/format";
import type { Settings } from "@/lib/types";

export function PageFallback() {
  return (
    <div className="shell py-20">
      <div className="h-3 w-40 bg-secondary" />
      <div className="mt-4 h-12 w-72 max-w-full bg-secondary" />
      <div className="mt-6 h-24 max-w-xl bg-secondary/80" />
    </div>
  );
}

export function ExampleMark() {
  return (
    <span className="rounded-full border border-ochre/30 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-ochre">
      Example
    </span>
  );
}

export function EmptyState({
  title,
  body,
  dashed = true,
}: {
  title: string;
  body: string;
  dashed?: boolean;
}) {
  return (
    <div
      className={
        dashed
          ? "border border-dashed border-border bg-card/40 px-6 py-16 text-center"
          : "border border-border bg-card px-6 py-16 text-center"
      }
    >
      <p className="font-display text-xl text-ink">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-[15px] leading-6 text-muted">{body}</p>
    </div>
  );
}

export function Legend() {
  return (
    <ul className="flex flex-wrap items-center gap-4 text-xs text-muted">
      <li className="flex items-center gap-2">
        <span className="h-1.5 w-1.5 rounded-full bg-sage" />
        Class day
      </li>
      <li className="flex items-center gap-2">
        <span className="h-1.5 w-1.5 rounded-full bg-ochre" />
        Event
      </li>
      <li className="flex items-center gap-2">
        <span className="h-1.5 w-1.5 rounded-full bg-ink" />
        Field trip
      </li>
    </ul>
  );
}

export function PageIntro({
  eyebrow,
  title,
  lede,
  aside,
}: {
  eyebrow: string;
  title: string;
  lede: string;
  aside?: React.ReactNode;
}) {
  return (
    <header className="border-b border-border pb-8">
      <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ochre">{eyebrow}</p>
          <h1 className="mt-3 font-display text-[2.7rem] leading-none tracking-tight text-ink sm:text-5xl">
            {title}
          </h1>
          <p className="mt-4 max-w-xl whitespace-pre-wrap text-[17px] leading-7 text-muted">{lede}</p>
        </div>
        {aside}
      </div>
    </header>
  );
}

export function RightsCredit() {
  return (
    <p className="text-xs text-muted">All rights reserved 2026 by Izyan Momin and Aazaan Kapadia</p>
  );
}

export function SiteFooter({ settings }: { settings: Settings }) {
  const when = meetingLine(settings);
  return (
    <footer className="mt-auto border-t border-border bg-secondary/80">
      <div className="shell grid gap-10 py-14 md:grid-cols-[1.4fr_0.7fr_0.8fr]">
        <div>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <Wordmark titleClassName="text-2xl" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
              Religious Education Centre
            </span>
          </p>
          <p className="mt-4 max-w-sm text-sm leading-6 text-muted">
            A single, calm home for class timings, events, field trips, and weekly announcements,
            maintained by the REC principal team and volunteer editors.
          </p>
          <p className="mt-5 flex items-start gap-2 text-sm text-ink/80">
            <Clock className="mt-1 h-3.5 w-3.5 shrink-0 text-ochre" />
            <span className="min-w-0">{when}</span>
          </p>
          <p className="mt-2 flex items-start gap-2 text-sm text-ink/80">
            <MapPin className="mt-1 h-3.5 w-3.5 shrink-0 text-ochre" />
            <span className="min-w-0">{settings.location}</span>
          </p>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">The week</p>
          <ul className="mt-4 space-y-3 text-sm">
            <li><Link className="hover:text-ochre" href="/announcements">Announcements</Link></li>
            <li><Link className="hover:text-ochre" href="/calendar">Calendar</Link></li>
            <li><Link className="hover:text-ochre" href="/events">Events</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">For families</p>
          <ul className="mt-4 space-y-3 text-sm">
            <li><Link className="hover:text-ochre" href="/pre-primary">Pre-Primary</Link></li>
            <li><Link className="hover:text-ochre" href="/primary">Primary</Link></li>
            <li><Link className="hover:text-ochre" href="/secondary">Secondary</Link></li>
            <li><Link className="hover:text-ochre" href="/class-timings">Class timings</Link></li>
            <li><Link className="hover:text-ochre" href="/field-trips">Field trips</Link></li>
            <li><Link className="hover:text-ochre" href="/resources">Resources & forms</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="shell flex flex-col gap-2 py-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>Ya Ali Madad. Built for the REC community.</p>
          <p>Content maintained weekly by the principal team and volunteer editors.</p>
        </div>
        <div className="shell pb-5">
          <RightsCredit />
        </div>
      </div>
    </footer>
  );
}

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="text-sm text-muted transition-colors hover:text-ochre">
      ← {label}
    </Link>
  );
}
