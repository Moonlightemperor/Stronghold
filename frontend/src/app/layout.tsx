import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import { ActiveWorkoutProvider } from "../context/ActiveWorkoutContext";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "STRONGHOLD | The Operating System For Strength Athletes",
  description: "Build strength with purpose. An elite, scientific training platform and analytics OS built for powerlifters, bodybuilders, and serious lifters.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable} dark scroll-smooth`}>
      <body className="bg-[#050505] text-[#F3F4F6] font-sans antialiased selection:bg-emerald-highlight selection:text-matte-black min-h-screen flex flex-col">
        <ActiveWorkoutProvider>
          {children}
        </ActiveWorkoutProvider>
      </body>
    </html>
  );
}

