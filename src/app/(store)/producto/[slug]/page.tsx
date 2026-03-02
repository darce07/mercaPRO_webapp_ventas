import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import { ProductCard } from "@/components/marketplace/product-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatPen } from "@/lib/format";
import { getAllProducts, getProductBySlug } from "@/lib/product-repository";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const allProducts = await getAllProducts();
  const related = allProducts
    .filter((item) => item.category === product.category && item.id !== product.id)
    .slice(0, 4);

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="overflow-hidden rounded-3xl border border-border/70 bg-card">
          <div className="relative aspect-square">
            <Image
              src={product.image}
              alt={product.title}
              fill
              sizes="(max-width: 1024px) 100vw, 55vw"
              className="object-cover"
            />
          </div>
        </div>

        <div className="space-y-4 rounded-3xl border border-border/70 bg-card p-6">
          <Badge className="w-fit rounded-full border-0 bg-blue-100 text-blue-700">
            {product.badge}
          </Badge>
          <h1 className="text-2xl leading-tight font-semibold">{product.title}</h1>

          <div className="flex items-end gap-2">
            <p className="text-3xl font-semibold">{formatPen(product.price)}</p>
            {product.originalPrice ? (
              <p className="text-sm text-muted-foreground line-through">
                {formatPen(product.originalPrice)}
              </p>
            ) : null}
          </div>

          <div className="space-y-1 rounded-2xl bg-muted/40 p-4 text-sm">
            <p>Condicion: {product.condition}</p>
            <p>Ubicacion: {product.city}</p>
            <p>Stock: {product.stockLabel}</p>
            <p>Envio: {product.shippingEta}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button className="flex-1 rounded-xl" asChild>
              <Link href="/checkout">Comprar ahora</Link>
            </Button>
            <AddToCartButton
              product={product}
              className="flex-1 rounded-xl"
              size="default"
              variant="outline"
              label="Agregar al carrito"
            />
          </div>
        </div>
      </div>

      <Tabs defaultValue="descripcion" className="rounded-3xl border border-border/70 bg-card p-4">
        <TabsList>
          <TabsTrigger value="descripcion">Descripcion</TabsTrigger>
          <TabsTrigger value="especificaciones">Especificaciones</TabsTrigger>
          <TabsTrigger value="resenas">Resenas</TabsTrigger>
        </TabsList>

        <TabsContent value="descripcion" className="mt-4 text-sm text-muted-foreground">
          {product.description}
        </TabsContent>

        <TabsContent value="especificaciones" className="mt-4">
          <ul className="space-y-2 text-sm">
            {product.specs.map((spec) => (
              <li key={spec} className="rounded-xl bg-muted/35 px-3 py-2">
                {spec}
              </li>
            ))}
          </ul>
        </TabsContent>

        <TabsContent value="resenas" className="mt-4 space-y-3 text-sm">
          <div className="rounded-xl border border-border/70 p-3">
            <p className="font-medium">Carlos M.</p>
            <p className="text-muted-foreground">
              Llego en 2 dias y el estado coincide con la descripcion.
            </p>
          </div>
          <div className="rounded-xl border border-border/70 p-3">
            <p className="font-medium">Andrea S.</p>
            <p className="text-muted-foreground">
              Buena relacion calidad/precio. Recomendado.
            </p>
          </div>
        </TabsContent>
      </Tabs>

      <section className="space-y-4">
        <Separator />
        <h2 className="text-xl font-semibold">Relacionados</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {related.map((item) => (
            <ProductCard key={item.id} product={item} compact />
          ))}
        </div>
      </section>
    </div>
  );
}
