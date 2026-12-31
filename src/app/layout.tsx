import type { Metadata, Viewport } from "next";
import {
  JetBrains_Mono,
  Plus_Jakarta_Sans,
  Space_Grotesk,
  Syne,
} from "next/font/google";
import "./globals.css";
import { PortfolioProvider } from "@/components/PortfolioContext";

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["700", "800"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-heading",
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
  title:
    "BD // IA-GRC.27 — Bruce Davis | Making AI & Digital Risk Simple to See and Easy to Fix",
  description:
    "Portfolio of Bruce Davis — PMP, ISC2 CC, 15+ years protecting business access at Bank of America, Wells Fargo, and Starbucks. Visual AI security tools and practical safeguards for any organization.",
  metadataBase: new URL("https://www.iambrucedavis.com"),
  openGraph: {
    title:
      "BD // IA-GRC.27 — Bruce Davis | Making AI & Digital Risk Simple to See and Easy to Fix",
    description:
      "Visual, easy-to-use AI and digital access security tools that show any organization where it is exposed and how to lock it down.",
    url: "https://www.iambrucedavis.com",
    siteName: "BD // IA-GRC.27",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#07090E" },
    { media: "(prefers-color-scheme: light)", color: "#EAEFF5" },
  ],
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('bd-hud-theme');
    var theme = (saved === 'daylight' || saved === 'midnight') ? saved : 'midnight';
    document.documentElement.dataset.theme = theme;
  } catch (e) {
    document.documentElement.dataset.theme = 'midnight';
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
      data-theme="midnight"
      suppressHydrationWarning
      className={`${syne.variable} ${spaceGrotesk.variable} ${plusJakartaSans.variable} ${jetBrainsMono.variable} h-full scroll-smooth antialiased`}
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
