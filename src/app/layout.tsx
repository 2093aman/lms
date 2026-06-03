import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Plus_Jakarta_Sans } from "next/font/google";
import "@/styles/globals.css";
import { Providers } from "./providers";
import type { Locale } from "@/types";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Akshar Academy — Student LMS",
  description: "Learning Management System for Akshar Academy students.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Read the locale cookie server-side so French users don't see an English
  // flash on first paint (Phase 12.2).
  const cookieLocale = cookies().get("akshar_locale")?.value;
  const initialLocale: Locale = cookieLocale === "fr" ? "fr" : "en";

  return (
    <html lang={initialLocale} className={jakarta.variable}>
      <body>
        <Providers initialLocale={initialLocale}>{children}</Providers>
      </body>
    </html>
  );
}
