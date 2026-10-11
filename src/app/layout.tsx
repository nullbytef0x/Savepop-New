import type { Metadata, Viewport } from "next";
import "./fonts.css";
import "./globals.css";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { SITE_DESCRIPTION, SITE_NAME, SITE_ORIGIN } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: SITE_NAME, statusBarStyle: "black-translucent" },
  icons: {
    icon: [
      { url: "/icons/savepop.svg", type: "image/svg+xml" },
      { url: "/icons/favicon.ico", sizes: "32x32" },
    ],
    apple: [{ url: "/icons/savepop-180.png", sizes: "180x180" }],
  },
};

// Spec §2.3: pinch-zoom must stay enabled — no maximum-scale.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#141917" },
  ],
};

/**
 * Pre-paint theme/accessibility state from localStorage. Tiny, inline and
 * non-blocking; the page renders complete HTML without it (spec §2.1 — never
 * gate page visibility on JavaScript).
 */
const themeScript = `try{var s=JSON.parse(localStorage.getItem("savepop-settings")||"{}");var d=document.documentElement;if(s.theme==="light"||s.theme==="dark")d.dataset.theme=s.theme;if(s.reduceMotion)d.dataset.reduceMotion="true";if(s.reduceTransparency)d.dataset.reduceTransparency="true"}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link
          rel="preload"
          href="/fonts/savepop-sans-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
