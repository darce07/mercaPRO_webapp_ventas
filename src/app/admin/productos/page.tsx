import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPen } from "@/lib/format";
import { getAllProducts } from "@/lib/product-repository";

export default async function AdminProductsPage() {
  const products = await getAllProducts();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Productos</h1>
          <p className="text-sm text-muted-foreground">Crear, editar y controlar stock.</p>
        </div>
        <Button>Nuevo producto</Button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border/70 bg-card">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted/50 text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Producto</th>
              <th className="px-4 py-3 font-medium">Categoria</th>
              <th className="px-4 py-3 font-medium">Precio</th>
              <th className="px-4 py-3 font-medium">Estado</th>
              <th className="px-4 py-3 font-medium">Stock</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id} className="border-t border-border/70">
                <td className="px-4 py-3">{product.title}</td>
                <td className="px-4 py-3 text-muted-foreground">{product.category}</td>
                <td className="px-4 py-3">{formatPen(product.price)}</td>
                <td className="px-4 py-3">
                  <Badge className="border-0 bg-blue-100 text-blue-700">{product.badge}</Badge>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{product.stockLabel}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
