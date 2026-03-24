import type { Metadata } from "next";
import { Cormorant_Garamond, Outfit, DM_Mono } from "next/font/google";
import "@/styles/globals.css";
import { AuthProvider } from "@/contexts/AuthContext";
import { DBProvider } from "@/contexts/DBContext";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-outfit",
  display: "swap",
});

const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dm-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "HormoneIQ — Know where you are",
  description: "The hormonal health companion for perimenopause. Track symptoms, understand your stage, connect with others who get it.",
  keywords: ["perimenopause", "menopause", "hormonal health", "HRT", "women's health"],
  openGraph: {
    title: "HormoneIQ",
    description: "Finally, an app that understands this chapter.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${outfit.variable} ${dmMono.variable}`}>
      <body className="font-body antialiased" style={{ background: "#f7e9e6" }}>
        <AuthProvider>
          <DBProvider>
            {children}
          </DBProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
