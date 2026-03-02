"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";

import { EmptyState } from "@/components/marketplace/empty-state";
import { useCart } from "@/components/providers/cart-provider";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPen } from "@/lib/format";

export default function CartPage() {
  const { items, subtotal, totalUnits, setQuantity, removeItem, isHydrated, clearCart } =
    useCart();

  if (!isHydrated) {
    return (
      <div className="grid gap-6 lg:grid-cols-[1.3fr_0.8fr]">
        <section className="space-y-4 rounded-3xl border border-border/70 bg-card p-4 md:p-6">
          <Skeleton className="h-8 w-44" />
          <Skeleton className="h-28 w-full rounded-2xl" />
          <Skeleton className="h-28 w-full rounded-2xl" />
        </section>
        <aside className="h-fit rounded-3xl border border-border/70 bg-card p-5">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="mt-4 h-24 w-full rounded-xl" />
          <Skeleton className="mt-4 h-10 w-full rounded-xl" />
        </aside>
      </div>
    );
  }

  const shipping = subtotal === 0 ? 0 : subtotal > 250 ? 0 : 19.9;
  const total = subtotal + shipping;
  const hasItems = items.length > 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.3fr_0.8fr]">
      <section className="space-y-4 rounded-3xl border border-border/70 bg-card p-4 md:p-6">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold">Carrito ({totalUnits})</h1>
          {hasItems ? (
            <Button variant="ghost" size="sm" onClick={clearCart}>
              Vaciar carrito
            </Button>
          ) : null}
        </div>

        {hasItems ? (
          items.map((item) => (
            <article
              key={item.product.id}
              className="grid gap-4 rounded-2xl border border-border/70 p-3 md:grid-cols-[90px_1fr_auto]"
            >
              <div className="relative aspect-square overflow-hidden rounded-xl">
                <Image
                  src={item.product.image}
                  alt={item.product.title}
                  fill
                  className="object-cover"
                  sizes="90px"
                />
              </div>

              <div>
                <p className="text-sm font-medium">{item.product.title}</p>
                <p className="text-xs text-muted-foreground">{item.product.shippingEta}</p>
                <p className="mt-2 text-base font-semibold">{formatPen(item.product.price)}</p>

                <div className="mt-3 flex items-center gap-2">
                  <Button
                    size="icon-sm"
                    variant="outline"
                    onClick={() => setQuantity(item.product.id, item.quantity - 1)}
                    aria-label="Reducir cantidad"
                  >
                    <Minus className="size-4" />
                  </Button>
                  <span className="min-w-8 text-center text-sm font-medium">
                    {item.quantity}
                  </span>
                  <Button
                    size="icon-sm"
                    variant="outline"
                    onClick={() => setQuantity(item.product.id, item.quantity + 1)}
                    aria-label="Aumentar cantidad"
                  >
                    <Plus className="size-4" />
                  </Button>
                </div>
              </div>

              <div className="flex items-start justify-between gap-3 md:flex-col md:items-end">
                <p className="text-sm font-semibold">
                  {formatPen(item.quantity * item.product.price)}
                </p>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeItem(item.product.id)}
                  aria-label="Eliminar producto"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </article>
          ))
        ) : (
          <EmptyState
            title="Tu carrito esta vacio"
            description="Agrega productos desde el catalogo para empezar tu compra."
          />
        )}

        <Separator />

        <div className="rounded-2xl border border-dashed border-border/70 p-4">
          <p className="mb-2 flex items-center gap-2 text-sm font-medium">
            <ShoppingBag className="size-4 text-primary" />
            Compras guardadas para despues
          </p>
          <p className="text-xs text-muted-foreground">
            Proximamente podras mover items entre carrito y guardados.
          </p>
        </div>
      </section>

      <aside className="h-fit rounded-3xl border border-border/70 bg-card p-5">
        <h2 className="text-lg font-semibold">Resumen</h2>
        <div className="mt-4 space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Unidades</span>
            <span>{totalUnits}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Subtotal</span>
            <span>{formatPen(subtotal)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Envio</span>
            <span>{shipping === 0 ? "Gratis" : formatPen(shipping)}</span>
          </div>
          <Separator />
          <div className="flex items-center justify-between text-base font-semibold">
            <span>Total</span>
            <span>{formatPen(total)}</span>
          </div>
        </div>
        <Button className="mt-5 w-full rounded-xl" asChild disabled={!hasItems}>
          <Link href="/checkout">Ir al checkout</Link>
        </Button>
      </aside>
    </div>
  );
}
