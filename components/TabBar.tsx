"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const VOCI = [
  { href: "/", etichetta: "Annunci" },
  { href: "/preferiti", etichetta: "Preferiti" },
  { href: "/aggiungi", etichetta: "Aggiungi" },
  { href: "/stato", etichetta: "Fonti" },
];

export default function TabBar() {
  const percorso = usePathname();
  return (
    <nav className="tab-bar">
      {VOCI.map((v) => (
        <Link key={v.href} href={v.href} className={percorso === v.href ? "attivo" : ""}>
          {v.etichetta}
        </Link>
      ))}
    </nav>
  );
}
