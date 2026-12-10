// Root layout: sets the Space Grotesk font and wraps every page with nav/footer.
import { Space_Grotesk } from "next/font/google";

import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import AppProviders from "@/context/AppProviders";

import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: {
    default: "SecureNote — Private, encrypted notes",
    template: "%s · SecureNote",
  },
  description:
    "SecureNote is a secure note management and sharing application demonstrating practical RSA, Diffie–Hellman and SHA-256 operations.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} h-full`}>
      <body className="flex min-h-full flex-col bg-background font-sans text-foreground antialiased">
        <AppProviders>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </AppProviders>
      </body>
    </html>
  );
}
