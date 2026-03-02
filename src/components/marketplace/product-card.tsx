"use client";

import Image from "next/image";
import Link from "next/link";
import { Truck } from "lucide-react";
import { motion } from "framer-motion";

import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Product } from "@/lib/marketplace-data";
import { cn } from "@/lib/utils";
import { formatPen } from "@/lib/format";

function badgeClass(badge: Product["badge"]) {
  if (badge === "Oferta") return "bg-red-100 text-red-700";
  if (badge === "Remate") return "bg-orange-100 text-orange-700";
  if (badge === "Subasta") return "bg-blue-100 text-blue-700";
  if (badge === "Segunda mano") return "bg-amber-100 text-amber-700";
  return "bg-emerald-100 text-emerald-700";
}

type ProductCardProps = {
  product: Product;
  compact?: boolean;
  density?: "regular" | "dense";
};

export function ProductCard({
  product,
  compact = false,
  density = "regular",
}: ProductCardProps) {
  const discountPercent = getDiscountPercent(product.price, product.originalPrice);
  const isDense = density === "dense";

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="group h-full"
    >
      <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm transition-shadow group-hover:shadow-md">
        <div
          className={cn(
            "relative w-full overflow-hidden",
            isDense ? "aspect-square" : "aspect-[4/5]",
          )}
        >
          <Image
            src={product.image}
            alt={product.title}
            fill
            sizes={
              isDense
                ? "(max-width: 768px) 50vw, (max-width: 1280px) 25vw, 16vw"
                : "(max-width: 768px) 50vw, 25vw"
            }
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <Badge className={cn("absolute top-3 left-3 border-0", badgeClass(product.badge))}>
            {product.badge}
          </Badge>
        </div>

        <div className={cn("flex flex-1 flex-col p-4", isDense ? "gap-1.5" : "gap-2")}>
          <Link
            href={`/producto/${product.slug}`}
            className={cn(
              "line-clamp-2 min-h-[2.5rem] font-medium",
              isDense ? "text-[13px] leading-5" : "text-sm leading-5",
            )}
          >
            {product.title}
          </Link>

          <div className="min-h-[2.75rem]">
            <div className="mt-1 flex items-end gap-2">
              <p className={cn("font-semibold leading-none text-foreground", isDense ? "text-base" : "text-lg")}>
                {formatPen(product.price)}
              </p>
              {discountPercent ? (
                <Badge className="border-0 bg-amber-100 text-[11px] text-amber-700">
                  -{discountPercent}%
                </Badge>
              ) : null}
            </div>

            <p className="mt-1 min-h-4 text-xs text-muted-foreground">
              {product.originalPrice ? (
                <span className="line-through">{formatPen(product.originalPrice)}</span>
              ) : (
                "\u00A0"
              )}
            </p>
          </div>

          <p className="mt-1 flex min-h-4 items-center gap-1 overflow-hidden text-xs text-muted-foreground">
            <Truck className="size-3.5" />
            <span className="truncate">{product.shippingEta} · {product.city}</span>
          </p>

          <div className={cn("mt-3 mt-auto grid gap-2", compact ? "grid-cols-1" : "grid-cols-2")}>
            <AddToCartButton
              product={product}
              className="w-full rounded-xl"
              size="sm"
              label="Agregar"
            />
            {!compact ? (
              <Button className="w-full rounded-xl" size="sm" variant="outline" asChild>
                <Link href={`/producto/${product.slug}`}>Ver detalle</Link>
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </motion.article>
  );
}

function getDiscountPercent(price: number, originalPrice?: number) {
  if (!originalPrice || originalPrice <= price) return null;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}
