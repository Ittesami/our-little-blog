import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import TabBar from "@/components/TabBar";
import SendNote from "@/components/SendNote";

const poppins = localFont({
  variable: "--font-poppins",
  src: [
    { path: "./fonts/poppins-300.woff2", weight: "300", style: "normal" },
    { path: "./fonts/poppins-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/poppins-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/poppins-600.woff2", weight: "600", style: "normal" },
    { path: "./fonts/poppins-700.woff2", weight: "700", style: "normal" },
  ],
});

const caveat = localFont({
  variable: "--font-caveat",
  src: [{ path: "./fonts/caveat-variable.woff2", weight: "400 700", style: "normal" }],
});

export const metadata: Metadata = {
  title: "Our Little Blog",
  description: "A cozy corner for our days together.",
  // Lets "Add to Home Screen" on iPhone open it full screen like an app.
  appleWebApp: { capable: true, title: "Our Blog", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  // Android: shrink the page above the keyboard, so sheets and fields are never hidden behind it.
  interactiveWidget: "resizes-content",
  themeColor: "#fffefe",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${poppins.variable} ${caveat.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <TabBar />
        <SendNote />
      </body>
    </html>
  );
}
