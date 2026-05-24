import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HELIOS | Mohammed Awais Hussain — Creative Developer",
  description: "Designing the controls made for a better tomorrow. Interactive portfolio of Mohammed Awais Hussain — Web Developer, AI Enthusiast, and Creative Technologist based in Bengaluru.",
  keywords: ["portfolio", "web developer", "react", "three.js", "helios", "awais hussain", "creative developer", "bengaluru"],
  authors: [{ name: "Mohammed Awais Hussain" }],
  openGraph: {
    title: "HELIOS | Mohammed Awais Hussain",
    description: "Interactive sci-fi portfolio — designing the controls made for a better tomorrow.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "HELIOS Portfolio",
    description: "Interactive sci-fi developer portfolio by Mohammed Awais Hussain",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased scanline scanlines-bg">
        {children}
      </body>
    </html>
  );
}
