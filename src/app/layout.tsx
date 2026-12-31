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
  title: "Bruce Davis // Security & Threat Design",
  description:
    "Bruce Davis turns breaking cyber threats and complex identity risks into clear, interactive visual tools that help teams see—and stop—modern attacks.",
  metadataBase: new URL("https://www.iambrucedavis.com"),
  openGraph: {
    title: "Bruce Davis // Security & Threat Design",
    description:
      "Cyber threat intelligence, interactive AI & cloud security tools, and 15+ years of enterprise IAM architecture.",
    url: "https://www.iambrucedavis.com",
    siteName: "Bruce Davis // Security & Threat Design",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F3F4F6" },
    { media: "(prefers-color-scheme: dark)", color: "#0B0B0E" },
  ],
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('bd-gallery-theme');
    var theme = (saved === 'dark' || saved === 'light') ? saved : 'light';
    document.documentElement.dataset.theme = theme;
  } catch (e) {
    document.documentElement.dataset.theme = 'light';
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
      data-theme="light"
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
