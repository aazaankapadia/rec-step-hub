import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import { Suspense } from "react";
import { SiteFooter } from "@/components/chrome";
import { Header } from "@/components/header";
import { getContent } from "@/lib/content";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "REC And STEP HUB",
    template: "%s · REC And STEP HUB",
  },
  description:
    "Weekly announcements, class timings, events, field trips, and downloadable forms for the Religious Education Centre community.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${jakarta.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{if(localStorage.getItem('rec-hub-theme')==='dark')document.documentElement.classList.add('dark')}catch(e){}})();",
          }}
        />
      </head>
      <body className="flex min-h-full flex-col font-sans text-ink">
        <Suspense fallback={<HeaderFallback />}>
          <Header />
        </Suspense>
        <div className="flex-1">{children}</div>
        <Suspense fallback={null}>
          <FooterSlot />
        </Suspense>
      </body>
    </html>
  );
}

function HeaderFallback() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85">
      <div className="h-[2px] w-full bg-border/40" />
      <div className="shell flex h-[74px] items-center">
        <span className="font-display text-[1.15rem] leading-none tracking-tight sm:text-[1.45rem]">REC And STEP HUB</span>
      </div>
    </header>
  );
}

async function FooterSlot() {
  const { settings } = await getContent();
  return <SiteFooter settings={settings} />;
}
