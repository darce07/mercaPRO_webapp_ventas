import Link from "next/link";
import { redirect } from "next/navigation";

import { Button } from "@/components/ui/button";
import { getCurrentAuthContext } from "@/lib/auth/server";

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const auth = await getCurrentAuthContext();

  if (!auth.isAuthenticated) {
    redirect("/login?next=/admin/dashboard");
  }

  if (auth.role !== "ADMIN") {
    redirect("/403");
  }

  return (
    <div className="min-h-screen overflow-x-hidden">
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 md:px-6">
          <div>
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Panel</p>
            <p className="text-lg font-semibold">Admin Marketplace</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/admin/dashboard">Dashboard</Link>
            </Button>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/admin/productos">Productos</Link>
            </Button>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/admin/pedidos">Pedidos</Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/">Volver a tienda</Link>
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl min-w-0 px-4 py-6 md:px-6">
        {children}
      </main>
    </div>
  );
}
