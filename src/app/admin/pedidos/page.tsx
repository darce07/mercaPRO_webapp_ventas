import { Badge } from "@/components/ui/badge";
import { formatPen } from "@/lib/format";
import { adminOrders } from "@/lib/marketplace-data";

export default function AdminOrdersPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Pedidos</h1>
        <p className="text-sm text-muted-foreground">Seguimiento de estados y montos.</p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border/70 bg-card">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted/50 text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">ID</th>
              <th className="px-4 py-3 font-medium">Cliente</th>
              <th className="px-4 py-3 font-medium">Fecha</th>
              <th className="px-4 py-3 font-medium">Monto</th>
              <th className="px-4 py-3 font-medium">Estado</th>
            </tr>
          </thead>
          <tbody>
            {adminOrders.map((order) => (
              <tr key={order.id} className="border-t border-border/70">
                <td className="px-4 py-3">{order.id}</td>
                <td className="px-4 py-3">{order.customer}</td>
                <td className="px-4 py-3 text-muted-foreground">{order.createdAt}</td>
                <td className="px-4 py-3">{formatPen(order.amount)}</td>
                <td className="px-4 py-3">
                  <Badge className={statusClass(order.status)}>{order.status}</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function statusClass(status: string) {
  if (status === "Entregado") return "border-0 bg-emerald-100 text-emerald-700";
  if (status === "En camino") return "border-0 bg-blue-100 text-blue-700";
  return "border-0 bg-amber-100 text-amber-700";
}
