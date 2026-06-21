import type { Metadata } from "next";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Providers } from "@/components/layout/providers";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: "Manyam Opticals & Watch Centre",
    template: "%s | Manyam Opticals & Watch Centre"
  },
  description: "Unified shopping, optical clinic booking and repair tracking for Manyam Opticals & Watch Centre.",
  openGraph: {
    title: "Manyam Opticals & Watch Centre",
    description: "Shop gadgets, watches, clocks, sunglasses and optical products with booking and repair tracking.",
    type: "website"
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <Providers>
          <Header />
          <main>{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
