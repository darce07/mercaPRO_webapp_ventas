import { MarketplaceHeader } from "@/components/marketplace/marketplace-header";
import { MobileBottomNav } from "@/components/marketplace/mobile-bottom-nav";

export default function StoreLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen overflow-x-hidden">
      <MarketplaceHeader />
      <main className="mx-auto w-full max-w-7xl min-w-0 px-4 pt-6 pb-24 md:px-6 md:pb-10">
        {children}
      </main>
      <MobileBottomNav />
    </div>
  );
}
