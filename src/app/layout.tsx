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
  title: "Bruce Eric Davis — Cyber Threat Intelligence Portfolio",
  description:
    "Portfolio of Bruce Eric Davis, Cyber Threat Intelligence Analyst with 15+ years of enterprise security experience at Bank of America, Wells Fargo, and Starbucks. Explore three interactive homebrewed security tools.",
  metadataBase: new URL("https://www.iambrucedavis.com"),
  openGraph: {
    title: "Bruce Eric Davis — Cyber Threat Intelligence Portfolio",
    description:
      "Homebrewed cyber intelligence tools for cloud permissions, unapproved AI vendors, and step-by-step cyberattack replays—built for both everyday readers and security engineers.",
    url: "https://www.iambrucedavis.com",
    siteName: "Bruce Eric Davis — Cyber Threat Intelligence Portfolio",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#090B10" },
    { media: "(prefers-color-scheme: light)", color: "#F6F7FA" },
  ],
};

// Tiny synchronous FOUC-prevention script matching system or stored color scheme
const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem('color-scheme');var r=(s==='light'||s==='dark')?s:(window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');document.documentElement.dataset.theme=r;var m=document.querySelector('meta[name="color-scheme"]');if(m)m.content=(s==='light'||s==='dark')?s:'dark light';}catch(e){document.documentElement.dataset.theme='dark';}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${plusJakartaSans.variable} ${jetBrainsMono.variable} h-full scroll-smooth antialiased`}
    >
      <head>
        <meta name="color-scheme" content="dark light" />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col bg-[var(--bg)] text-[var(--ink)] font-sans selection:bg-[var(--crimson)] selection:text-white overflow-x-clip">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <PortfolioProvider>
          {children}
          <ContactDrawer />
        </PortfolioProvider>
      </body>
    </html>
  );
}
