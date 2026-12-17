import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "IdeaHub",
  description: "Community idea management platform",
};

const themeScript = `try{var t=localStorage.getItem("theme");if(t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.classList.add("dark")}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={`${inter.className} flex min-h-screen flex-col antialiased`}>
        <Navbar />
        <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-20">{children}</main>
        <footer className="border-t border-slate-200 bg-white/70 py-6 text-center text-sm text-slate-500">
          IdeaHub &middot; CSCC Tech Department
        </footer>
      </body>
    </html>
  );
}
