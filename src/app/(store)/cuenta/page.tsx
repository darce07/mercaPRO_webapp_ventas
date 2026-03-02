import Link from "next/link";
import { MapPin, PackageCheck, Shield } from "lucide-react";

import { EmptyState } from "@/components/marketplace/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentAuthContext } from "@/lib/auth/server";
import { formatPen } from "@/lib/format";
import { orderSummaries } from "@/lib/marketplace-data";

export default async function AccountPage() {
  const auth = await getCurrentAuthContext();
  const isAdmin = auth.role === "ADMIN";

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_0.9fr]">
      <section className="space-y-4">
        <h1 className="text-2xl font-semibold">Mi cuenta</h1>

        {!auth.isAuthenticated ? (
          <Card className="rounded-2xl border-border/70 shadow-sm">
            <CardContent className="p-6">
              <p className="text-sm text-muted-foreground">
                Inicia sesion para ver tus pedidos, direcciones y herramientas de cuenta.
              </p>
              <Button className="mt-3" asChild>
                <Link href="/login?next=/cuenta">Iniciar sesion</Link>
              </Button>
            </CardContent>
          </Card>
        ) : null}

        {orderSummaries.map((order) => (
          <Card key={order.id} className="rounded-2xl border-border/70 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center justify-between text-base">
                <span>{order.id}</span>
                <Badge
                  className={
                    order.status === "Entregado"
                      ? "border-0 bg-emerald-100 text-emerald-700"
                      : "border-0 bg-blue-100 text-blue-700"
                  }
                >
                  {order.status}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm text-muted-foreground">
              <p>Fecha: {order.date}</p>
              <p>Total: {formatPen(order.total)}</p>
            </CardContent>
          </Card>
        ))}
      </section>

      <aside className="space-y-4">
        <Card className="rounded-2xl border-border/70 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <MapPin className="size-4 text-primary" />
              Direcciones
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Av. Javier Prado 1204, San Isidro, Lima
          </CardContent>
        </Card>

        {isAdmin ? (
          <Card className="rounded-2xl border-border/70 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Shield className="size-4 text-primary" />
                Panel admin
                <Badge className="border-0 bg-primary/15 text-primary">Admin</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-3 text-sm text-muted-foreground">
                Gestiona productos y pedidos desde el panel administrativo.
              </p>
              <Button asChild>
                <Link href="/admin/dashboard">Abrir panel admin</Link>
              </Button>
            </CardContent>
          </Card>
        ) : null}

        <Card className="rounded-2xl border-border/70 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <PackageCheck className="size-4 text-primary" />
              Garantias y soporte
            </CardTitle>
          </CardHeader>
          <CardContent>
            <EmptyState
              title="Sin incidencias abiertas"
              description="Cuando reportes una incidencia aparecera su seguimiento aqui."
            />
          </CardContent>
        </Card>
      </aside>
    </div>
  );
}
