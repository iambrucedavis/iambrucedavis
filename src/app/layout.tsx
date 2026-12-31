import type { Metadata, Viewport } from "next";
import {
  JetBrains_Mono,
  Plus_Jakarta_Sans,
  Space_Grotesk,
} from "next/font/google";
import "./globals.css";
import { ContactDrawer } from "@/components/ContactDrawer";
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
  title: "Bruce Eric Davis — Cyber Threat Intelligence Analyst",
  description:
    "Cyber Threat Intelligence Analyst with 15+ years of enterprise IAM and security delivery across Bank of America, Wells Fargo, and Starbucks. Tracking OAuth abuse, identity threats, and enterprise AI risk.",
  metadataBase: new URL("https://www.iambrucedavis.com"),
  openGraph: {
    title: "Bruce Eric Davis — Cyber Threat Intelligence Analyst",
    description:
      "Cyber threat intelligence portfolio covering identity-based attacks, Shadow AI vendor risk, and MITRE ATT&CK / ATLAS attack-chain analysis.",
    url: "https://www.iambrucedavis.com",
    siteName: "Bruce Eric Davis — Cyber Threat Intelligence Analyst",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#08090D",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${spaceGrotesk.variable} ${plusJakartaSans.variable} ${jetBrainsMono.variable} h-full scroll-smooth antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[var(--bg)] text-[var(--ink)] font-sans selection:bg-[var(--crimson)] selection:text-white overflow-x-clip">
        <PortfolioProvider>
          {children}
          <ContactDrawer />
        </PortfolioProvider>
      </body>
    </html>
  );
}
