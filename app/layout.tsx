import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
import { cookies } from "next/headers";
import { ThemeSync } from "@/components/theme-sync";
import { parseAccent, parseTheme } from "@/lib/prefs";
import "./globals.css";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
});
const body = DM_Sans({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "2027 Tracker",
  description: "A private life planner.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f2e9" },
    { media: "(prefers-color-scheme: dark)", color: "#221f1c" },
  ],
};

const systemThemeScript = `(function(){var d=document.documentElement;if(d.dataset.theme==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches)d.classList.add("dark")})()`;

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jar = await cookies();
  const theme = parseTheme(jar.get("theme")?.value);
  const accent = parseAccent(jar.get("accent")?.value);

  return (
    <html
      lang="en"
      data-theme={theme}
      data-accent={accent}
      className={`${display.variable} ${body.variable} ${theme === "dark" ? "dark" : ""} bg-background antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: systemThemeScript }} />
      </head>
      <body className="min-h-dvh">
        <ThemeSync theme={theme} />
        {children}
      </body>
    </html>
  );
}
