"use client";

import { Check, ShoppingCart } from "lucide-react";
import { useEffect, useState } from "react";

import { useCart } from "@/components/providers/cart-provider";
import { Button } from "@/components/ui/button";
import type { Product } from "@/lib/marketplace-data";

type AddToCartButtonProps = {
  product: Product;
  quantity?: number;
  className?: string;
  label?: string;
  size?: "default" | "xs" | "sm" | "lg" | "icon" | "icon-xs" | "icon-sm" | "icon-lg";
  variant?:
    | "default"
    | "destructive"
    | "outline"
    | "secondary"
    | "ghost"
    | "link";
};

export function AddToCartButton({
  product,
  quantity = 1,
  className,
  label = "Agregar",
  size = "sm",
  variant = "default",
}: AddToCartButtonProps) {
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (!justAdded) return;
    const timer = window.setTimeout(() => setJustAdded(false), 1400);
    return () => window.clearTimeout(timer);
  }, [justAdded]);

  return (
    <Button
      className={className}
      size={size}
      variant={variant}
      onClick={() => {
        addItem(product, quantity);
        setJustAdded(true);
      }}
    >
      {justAdded ? <Check className="size-4" /> : <ShoppingCart className="size-4" />}
      {justAdded ? "Agregado" : label}
    </Button>
  );
}
