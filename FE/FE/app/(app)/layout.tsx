import Header from "../Component/Header";
import Sidebar from "../Component/Sidebar";
import Footer from "../Component/Footer";

export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-full flex flex-col">
      <Header />
      <div className="flex flex-1 pt-[72px]">
        <Sidebar />
        <main className="min-w-0 flex-1 lg:ml-64">{children}</main>
      </div>
      <div className="lg:ml-64">
        <Footer />
      </div>
    </div>
  );
}
