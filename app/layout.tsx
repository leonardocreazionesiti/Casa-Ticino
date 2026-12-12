import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Casa Ticino",
  description: "Marketplace privato di affitti in Ticino",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it">
      <body>{children}</body>
    </html>
  );
}
