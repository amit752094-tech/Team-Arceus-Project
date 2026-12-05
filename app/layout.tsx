import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans-body",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-mono-ticket",
  subsets: ["latin"],
  weight: ["500", "700", "800"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FDF5E2",
};

export const metadata: Metadata = {
  title: "mini-jammie • approve or trash 3 fresh ideas for your brand",
  description:
    "a 20-second breakfast toy for d2c founders & marketers. get 3 concrete ideas for your brand, swipe approve or trash, and share your founder taste ticket.",
  openGraph: {
    title: "mini-jammie • approve or trash",
    description:
      "3 fresh marketing ideas for your d2c brand in 20 seconds. swipe approve or trash & get your founder taste ticket.",
    type: "website",
    siteName: "mini-jammie",
  },
  twitter: {
    card: "summary_large_image",
    title: "mini-jammie • approve or trash",
    description:
      "3 fresh marketing ideas for your d2c brand in 20 seconds.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${jetBrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#FDF5E2] text-[#111111] selection:bg-[#F5B700] selection:text-[#111111]">
        {children}
      </body>
    </html>
  );
}
