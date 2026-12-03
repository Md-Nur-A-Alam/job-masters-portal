import { Hind_Siliguri, Plus_Jakarta_Sans } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { LangProvider } from "@/components/LangProvider";
import { ThemeProvider, themeScript } from "@/components/ThemeProvider";
import AppShell from "@/components/AppShell";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });
const hind = Hind_Siliguri({ subsets: ["bengali", "latin"], weight: ["400", "500", "600", "700"], variable: "--font-hind", display: "swap" });

export const metadata = {
  title: { default: "CSE Pathway · Learn, Prepare, Grow", template: "%s · CSE Pathway" },
  description: "CSE lecturer jobs at Bangladeshi private universities, M.Sc. admission at BUET, KUET, CUET and RUET, and a syllabus-mapped preparation topic list.",
};

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eef4fb" },
    { media: "(prefers-color-scheme: dark)", color: "#060d1c" },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${jakarta.variable} ${hind.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full font-sans text-slate-900">
        <Script id="theme-init" strategy="beforeInteractive">{themeScript}</Script>
        <ThemeProvider>
          <LangProvider>
            <AppShell>{children}</AppShell>
          </LangProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
