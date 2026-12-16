// Root layout: sets the Space Grotesk font and wraps every page with shared providers.
import { Space_Grotesk } from "next/font/google";

import AppProviders from "@/context/AppProviders";

import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: {
    default: "SecureNote — Educational note security demo",
    template: "%s · SecureNote",
  },
  description:
    "SecureNote is an educational note app demonstrating bcrypt password hashing, RSA-encrypted sharing and a lab-only Diffie-Hellman exchange.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} h-full`}>
      <body className="flex min-h-full flex-col bg-background font-sans text-foreground antialiased">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
