export default function Logo({ altezza = 32 }: { altezza?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/logo-completo.png" alt="SwissHome" height={altezza} style={{ display: "block" }} />;
}
