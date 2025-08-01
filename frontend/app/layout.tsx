import Navbar from "@/components/navbar";
import Sidebar from "@/components/sidebar";
import Footer from "@/components/Footer";
import type { Metadata } from "next";
import { Public_Sans } from 'next/font/google';
import "primeicons/primeicons.css";
import { Toaster } from 'react-hot-toast';
import "./globals.css";

const publicSans = Public_Sans({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-public-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: "SCT MIS",
  description: "",
};

export default function RootLayout({children}: Readonly<{children: React.ReactNode;}>) {
  return (
    <html lang="en">
      <body
        className={`${publicSans.variable} antialiase min-h-screen`}
      >
          <div className="fixed top-0 left-0 right-0 z-50">
            <Navbar />
          </div>
          <div className="min-h-screen pt-12 bg-gray-100">
            <Sidebar />
            <main className="w-5/6 p-10 ml-auto my-auto flex items-center justify-center">
              <div className="w-11/12 p-6 border rounded-2xl bg-white">
                {children}
              </div>
            </main>
          </div>
        <Toaster position="top-right" />
        <Footer />
      </body>
    </html>
  );
}
