import type { Metadata } from "next";
import "./globals.css";
import AggiornaAutomatico from "@/components/AggiornaAutomatico";

export const metadata: Metadata = {
  title: "Casa Ticino",
  description: "Marketplace privato di affitti in Ticino",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it">
      <body>
        <AggiornaAutomatico />
        {children}
      </body>
    </html>
  );
}
