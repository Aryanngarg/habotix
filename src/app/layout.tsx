import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { LumenProvider } from "@/components/lumen/LumenContext";
import { LumenShell } from "@/components/lumen/LumenShell";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist",
  weight: "400 600",
});

export const metadata: Metadata = {
  title: "Habotix — Visual Second Brain",
  description:
    "A calm, visual second brain where notes, tasks, voice captures, and an AI assistant live on one frosted-glass canvas.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={geistSans.variable}>
        <LumenProvider>
          <LumenShell>{children}</LumenShell>
        </LumenProvider>
      </body>
    </html>
  );
}
