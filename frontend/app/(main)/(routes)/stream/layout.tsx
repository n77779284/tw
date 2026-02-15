// Reduces "failed to pipe response" when navigating to/from stream (Next.js streaming quirk)
export const dynamic = "force-dynamic";

export default function StreamLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
