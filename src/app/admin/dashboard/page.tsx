import { Boxes, Megaphone, ReceiptText, Gavel } from "lucide-react";
import { ElementType } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminDashboardPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Resumen operativo de catalogo, pedidos, promociones y subastas.
        </p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard icon={Boxes} title="Productos" value="128" subtitle="+8 esta semana" />
        <MetricCard
          icon={ReceiptText}
          title="Pedidos activos"
          value="34"
          subtitle="12 en preparacion"
        />
        <MetricCard
          icon={Megaphone}
          title="Promos activas"
          value="6"
          subtitle="3 remates hoy"
        />
        <MetricCard icon={Gavel} title="Subastas" value="4" subtitle="2 cierran hoy" />
      </section>
    </div>
  );
}

type MetricCardProps = {
  icon: ElementType;
  title: string;
  value: string;
  subtitle: string;
};

function MetricCard({ icon: Icon, title, value, subtitle }: MetricCardProps) {
  return (
    <Card className="rounded-2xl border-border/70 shadow-sm">
      <CardHeader className="pb-1">
        <CardTitle className="flex items-center gap-2 text-sm text-muted-foreground">
          <Icon className="size-4 text-primary" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-semibold">{value}</p>
        <p className="text-xs text-muted-foreground">{subtitle}</p>
      </CardContent>
    </Card>
  );
}
