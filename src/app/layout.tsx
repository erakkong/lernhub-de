import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/components/providers/AppProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { AuthModal } from "@/components/auth/AuthModal";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LernHub DE – Kostenlose Lernzettel, Zusammenfassungen & Klausurvorbereitung",
  description:
    "Die kostenlose Plattform für Schülerinnen und Schüler aus ganz Deutschland: Lernzettel, Skripte, Mindmaps und Anki-Decks für alle Bundesländer, Schulformen und Fächer.",
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("lernhub_theme_v1");var a=localStorage.getItem("lernhub_accent_v1");var h=document.documentElement;if(t==="light"){h.classList.remove("dark")}else{h.classList.add("dark")}if(a&&["violet","ocean","emerald","amber","rose"].indexOf(a)!==-1){h.setAttribute("data-accent",a)}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="de"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col bg-[var(--bg-base)] text-[var(--text-primary)]">
        <AppProvider>
          <Suspense
            fallback={
              <div className="h-16 border-b border-[var(--border-subtle)] bg-[var(--bg-base)]" />
            }
          >
            <Navbar />
          </Suspense>
          <main className="flex-1">{children}</main>
          <Footer />
          <AuthModal />
        </AppProvider>
      </body>
    </html>
  );
}
