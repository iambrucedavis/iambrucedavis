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
  weight: ["500", "600", "700"],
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
  title:
    "Bruce Davis // Cyber Threat Intelligence & Interactive Security Design",
  description:
    "FILE REF: IBD-2026 — Bruce Davis turns breaking cyber threats and complex identity risks into clear, interactive visual tools that help teams see—and stop—modern attacks.",
  metadataBase: new URL("https://www.iambrucedavis.com"),
  openGraph: {
    title:
      "Bruce Davis // Cyber Threat Intelligence & Interactive Security Design",
    description:
      "Interactive AI & cloud security tools, GLASSBOX permission auditor, and practical threat intelligence briefs.",
    url: "https://www.iambrucedavis.com",
    siteName: "Bruce Davis // IBD-2026",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F5F4F0" },
    { media: "(prefers-color-scheme: dark)", color: "#111214" },
  ],
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('bd-dossier-theme');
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
