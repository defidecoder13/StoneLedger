import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/components/providers/app-provider";
import AppLayoutWrapper from "@/components/layout/layout-wrapper";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "StoneLedger | Jewelry Factory Management",
  description: "A premium, cloud-based jewelry factory management system",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans antialiased`}>
        <AppProvider>
          <AppLayoutWrapper>
            {children}
          </AppLayoutWrapper>
          <Toaster />
        </AppProvider>
      </body>
    </html>
  );
}
