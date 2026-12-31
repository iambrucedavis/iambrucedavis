import type { Metadata, Viewport } from "next";
import {
  JetBrains_Mono,
  Plus_Jakarta_Sans,
  Space_Grotesk,
} from "next/font/google";
import "./globals.css";
import { PortfolioProvider } from "@/components/PortfolioContext";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "BD // IA-GRC.27 — Bruce Davis | Information Architecture for AI Governance & GRC",
  description:
    "Portfolio of Bruce Davis — 15+ years enterprise IAM/PAM, PMP, ISC2 CC. Information Architecture, non-human identity governance, Three.js spatial telemetry, and interactive GRC systems.",
  metadataBase: new URL("https://www.iambrucedavis.com"),
  openGraph: {
    title: "BD // IA-GRC.27 — Bruce Davis | AI Governance & GRC",
    description:
      "Turning complex AI risk, non-human identity sprawl, and multi-cloud permissions into clear, auditable executive decisions.",
    url: "https://www.iambrucedavis.com",
    siteName: "BD // IA-GRC.27",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F2F0EA" },
    { media: "(prefers-color-scheme: dark)", color: "#0C0D0F" },
  ],
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('bd-surface-finish');
    var theme = (saved === 'night' || saved === 'daylight') ? saved : 'daylight';
    document.documentElement.dataset.theme = theme;
  } catch (e) {
    document.documentElement.dataset.theme = 'daylight';
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="daylight"
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${plusJakartaSans.variable} ${jetBrainsMono.variable} h-full scroll-smooth antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col bg-[var(--bg)] text-[var(--ink)] font-sans selection:bg-[var(--accent)] selection:text-[var(--accent-ink)]">
        <PortfolioProvider>{children}</PortfolioProvider>
      </body>
    </html>
  );
}
