import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI Systems Engineer",
  description: "Kişisel eğitim platformu — şirketlerin gerçek problemlerini çözen AI sistemleri kuran mühendis olma yolculuğu",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="tr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <header className="sticky top-0 z-20 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3">
            <Link href="/" className="flex items-center gap-2.5 group">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-emerald-500/15 text-emerald-400 font-mono text-sm font-bold group-hover:bg-emerald-500/25 transition-colors">
                ai
              </span>
              <span className="font-semibold tracking-tight text-zinc-100">
                AI Systems Engineer
              </span>
            </Link>
            <nav className="flex items-center gap-5 text-sm text-zinc-400">
              <Link href="/" className="hover:text-zinc-100 transition-colors">
                Dashboard
              </Link>
              <Link href="/#modules" className="hover:text-zinc-100 transition-colors">
                Modüller
              </Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-8">{children}</main>
        <footer className="border-t border-zinc-800/60 py-6 text-center text-xs text-zinc-600">
          Modül bazlı ilerleme — bir modülün exit criteria&apos;sı sağlanmadan sonrakine geçme.
        </footer>
      </body>
    </html>
  );
}
