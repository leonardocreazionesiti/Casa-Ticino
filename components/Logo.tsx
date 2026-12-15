export default function Logo({ dimensione = 28 }: { dimensione?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/logo.png" alt="Casa Ticino" width={dimensione} height={dimensione} style={{ borderRadius: 6 }} />;
}
