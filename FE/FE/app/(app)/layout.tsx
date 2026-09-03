import Header from "../Component/Header";
import AppShell from "../Component/AppShell";

export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-full flex flex-col">
      <Header />
      <AppShell>{children}</AppShell>
    </div>
  );
}
