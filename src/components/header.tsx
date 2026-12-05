"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

const links = [
  { href: "/calendar", label: "Calendar" },
  { href: "/events", label: "Events" },
  { href: "/field-trips", label: "Field Trips" },
  { href: "/announcements", label: "Announcements" },
  { href: "/class-timings", label: "Class Timings" },
  { href: "/resources", label: "Resources" },
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setOpen(false);
  }
  const editorActive = pathname.startsWith("/editor") || pathname.startsWith("/login");

  useEffect(() => {
    const onScroll = () => {
      const root = document.documentElement;
      const max = root.scrollHeight - root.clientHeight;
      setProgress(max > 0 ? (root.scrollTop / max) * 100 : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="h-[2px] w-full bg-border/40">
        <div className="h-full bg-ochre transition-[width] duration-150" style={{ width: `${progress}%` }} />
      </div>
      <div className="shell flex h-[74px] items-center justify-between gap-6">
        <Link href="/" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <span className="font-display text-[1.45rem] leading-none tracking-tight text-ink">REC</span>
          <span className="h-3 w-px bg-border" />
          <span className="hidden text-[10px] font-semibold uppercase tracking-[0.24em] text-muted sm:block">
            Hub
          </span>
        </Link>
        <nav className="hidden items-center gap-7 lg:flex">
          {links.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-[13.5px] font-medium transition-colors",
                  active ? "text-ink" : "text-ink/65 hover:text-ink",
                )}
                aria-current={active ? "page" : undefined}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-3">
          <Link
            href="/editor"
            className={cn(
              "hidden text-[13.5px] font-medium lg:block",
              editorActive ? "text-ink" : "text-ink/65 hover:text-ink",
            )}
          >
            Editor sign in
          </Link>
          <ThemeToggle />
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="flex h-9 w-9 items-center justify-center rounded-[4px] border border-border text-ink lg:hidden"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>
      {open ? (
        <nav className="border-t border-border lg:hidden">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="shell block border-b border-border py-4 text-[15px] text-ink"
            >
              {link.label}
            </Link>
          ))}
          <div className="shell py-4">
            <Link
              href="/editor"
              onClick={() => setOpen(false)}
              className="flex h-11 items-center justify-center rounded-[4px] border border-border text-sm font-medium"
            >
              Editor sign in
            </Link>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
