import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});
const blood = localFont({
  src: "./fonts/Blood.woff2",
  variable: "--font-blood",
  display: "block",
});

export const metadata: Metadata = {
  title: "Blood, a display font",
  description:
    "Blood is an open-source display font: heavy, condensed capitals with soft corners. An optional script adds a glossy, stippled ink effect with WebGL and SVG fallbacks.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${blood.variable} antialiased`}
    >
      <body className="min-h-screen font-sans">{children}</body>
    </html>
  );
}
