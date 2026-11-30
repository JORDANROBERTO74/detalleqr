import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import {
  Bricolage_Grotesque as BricolageGrotesque,
  DM_Sans as DMSans,
  Inter as V0_Font_Inter,
  Playfair_Display as PlayfairDisplay,
  Source_Serif_4 as SourceSerif4,
} from "next/font/google";
import { ViewTransition } from "react";
import { ThemeWatcher } from "@/components/theme-watcher";
import { ToastProvider } from "@/components/ui/toast";

// variables consumed by --font-sans / --font-serif in globals.css
const _inter = V0_Font_Inter({ subsets: ["latin"], variable: "--font-inter" });
const _sourceSerif = SourceSerif4({
  subsets: ["latin"],
  variable: "--font-source-serif",
});

// Consumed by the graduation letter (CSS module) only.
const _dmSans = DMSans({ subsets: ["latin"], variable: "--font-dm-sans" });
const _playfair = PlayfairDisplay({
  subsets: ["latin"],
  variable: "--font-playfair",
  style: ["normal", "italic"],
});

// Consumed by the birthday letter (CSS module) only.
const _bricolage = BricolageGrotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
});

// Runs before paint so a saved dark theme never flashes light. The detalleqr-theme
// cookie carries the account's saved theme; localStorage mirrors it for the UI.
const themeScript = `
(function () {
  var root = document.documentElement;
  var stored = null;
  var fromCookie = false;
  try {
    var hit = document.cookie.match(/(?:^|;\\s*)detalleqr-theme=([^;]+)/);
    if (hit) {
      stored = decodeURIComponent(hit[1]);
      fromCookie = true;
    } else {
      stored = localStorage.getItem('detalleqr:theme');
    }
  } catch (error) {}

  if (stored !== 'light' && stored !== 'dark' && stored !== 'system') stored = 'system';

  if (fromCookie) {
    try { localStorage.setItem('detalleqr:theme', stored); } catch (error) {}
  }

  var dark = stored === 'dark' || (stored === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  root.classList.toggle('dark', dark);
  root.style.colorScheme = dark ? 'dark' : 'light';
})();
`;

export const metadata: Metadata = {
  title: {
    default: "DetalleQR — Cartas que se guardan para siempre",
    template: "%s · DetalleQR",
  },
  description:
    "Crea una carta con tus fotos, tus palabras y un código QR para regalarla. Tú la editas cuando quieras; el enlace nunca cambia.",
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf7f2" },
    { media: "(prefers-color-scheme: dark)", color: "#171717" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`${_inter.variable} ${_sourceSerif.variable} ${_dmSans.variable} ${_playfair.variable} ${_bricolage.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-foreground focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-background"
        >
          Saltar al contenido
        </a>
        <ThemeWatcher />
        <ToastProvider>
          <ViewTransition>{children}</ViewTransition>
        </ToastProvider>
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  );
}
