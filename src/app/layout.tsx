import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { RightsCredit, SiteFooter } from "@/components/chrome";
import { Header } from "@/components/header";
import { Wordmark } from "@/components/wordmark";
import { getContent } from "@/lib/content";
import { isSiteVisitor } from "@/lib/site-auth";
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
    default: "REC And STEP",
    template: "%s · REC And STEP",
  },
  description: "Private site for REC And STEP families.",
  robots: { index: false, follow: false, nocache: true, noarchive: true, nosnippet: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${jakarta.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var h=document.head,n=h&&h.firstChild;while(n){var x=n.nextSibling;if(n.nodeType===8||(n.nodeType===3&&!n.nodeValue.trim()))h.removeChild(n);n=x}}catch(e){}try{if(localStorage.getItem('rec-hub-theme')==='dark')document.documentElement.classList.add('dark')}catch(e){}})();",
          }}
        />
      </head>
      <body className="flex min-h-full flex-col font-sans text-ink">
        <Suspense fallback={<HeaderFallback />}>
          <Shell>{children}</Shell>
        </Suspense>
      </body>
    </html>
  );
}

async function Shell({ children }: { children: React.ReactNode }) {
  const path = (await headers()).get("x-rec-path") ?? "";
  const authed = await isSiteVisitor();
  if (!authed && path !== "" && path !== "/enter") redirect("/enter");
  if (!authed) {
    return (
      <div className="flex min-h-full flex-1 flex-col">
        <div className="flex-1">{children}</div>
        <div className="shell pb-8">
          <RightsCredit />
        </div>
      </div>
    );
  }
  return (
    <>
      <Header />
      <div className="flex-1">{children}</div>
      <Suspense fallback={null}>
        <FooterSlot />
      </Suspense>
    </>
  );
}

function HeaderFallback() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85">
      <div className="h-[2px] w-full bg-border/40" />
      <div className="shell flex h-[74px] items-center">
        <Wordmark titleClassName="text-[1.15rem] sm:text-[1.45rem]" />
      </div>
    </header>
  );
}

async function FooterSlot() {
  const { settings } = await getContent();
  return <SiteFooter settings={settings} />;
}
