import type { Metadata } from "next";
import { DM_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { NavBar } from "@/components/NavBar";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["500", "700"],
});

export const metadata: Metadata = {
  title: "SwapAway — Travel free by swapping homes & cars",
  description:
    "Travel more by swapping homes and vehicles peer-to-peer — completely free, with legal agreements built in.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${spaceGrotesk.variable} antialiased`}
    >
      <body className="min-h-screen flex flex-col">
        <NavBar />
        <main className="flex-1 w-full">{children}</main>
        <footer className="container-page py-10 mt-16">
          <div className="hairline pt-6 flex flex-col sm:flex-row gap-3 justify-between items-center text-sm muted">
            <span>© {new Date().getFullYear()} SwapAway — travel without the price tag.</span>
            <span className="flex gap-4">
              <Link href="/browse" className="hover:text-[var(--text)]">
                Browse
              </Link>
              <span>·</span>
              <span>Free forever</span>
              <span>·</span>
              <Link href="/legal" className="hover:text-[var(--text)]">
                How it works &amp; legal
              </Link>
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}
