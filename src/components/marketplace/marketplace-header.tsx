"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Menu, ShoppingCart, User } from "lucide-react";

import { useCart } from "@/components/providers/cart-provider";
import { categories } from "@/lib/marketplace-data";
import { PredictiveSearch } from "@/components/marketplace/predictive-search";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useUserRole } from "@/hooks/use-user-role";
import { formatCartUnitsBadge } from "@/lib/cart";

export function MarketplaceHeader() {
  const { isAuthenticated, isLoading } = useUserRole();
  const { totalUnits, isHydrated: isCartHydrated } = useCart();
  const authResolved = !isLoading;
  const cartBadge = isCartHydrated ? formatCartUnitsBadge(totalUnits) : null;

  const mainLinks = [
    { href: "/", label: "Inicio" },
    { href: "/catalogo", label: "Catalogo" },
    { href: "/carrito", label: "Carrito" },
    ...(authResolved && isAuthenticated ? [{ href: "/cuenta", label: "Cuenta" }] : []),
    ...(authResolved && !isAuthenticated ? [{ href: "/login", label: "Acceso" }] : []),
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 px-4 md:px-6">
        <div className="flex items-center gap-2 md:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button size="icon" variant="ghost" aria-label="Abrir menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72">
              <SheetHeader>
                <SheetTitle>MercaPro</SheetTitle>
              </SheetHeader>
              <nav className="mt-4 flex flex-col gap-2 px-4">
                {mainLinks.map((link) => (
                  <Button key={link.href} variant="ghost" className="justify-start" asChild>
                    <Link href={link.href}>{link.label}</Link>
                  </Button>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>

        <Link
          href="/"
          className="text-lg font-semibold tracking-tight text-foreground md:text-xl"
        >
          Merca<span className="text-primary">Pro</span>
        </Link>

        <div className="hidden flex-1 items-center md:flex">
          <PredictiveSearch
            className="max-w-xl"
            placeholder="Busca importados, remates y segunda mano"
            inputClassName="h-11 rounded-full border-border/80 bg-white shadow-sm"
          />
        </div>

        <div className="ml-auto flex items-center gap-1 md:gap-2">
          <Button className="hidden md:inline-flex" variant="ghost" size="icon">
            <Heart />
          </Button>

          {isLoading ? (
            <Skeleton className="hidden size-9 rounded-full md:inline-flex" />
          ) : (
            <Button className="hidden md:inline-flex" variant="ghost" size="icon" asChild>
              <Link
                href={isAuthenticated ? "/cuenta" : "/login"}
                aria-label={isAuthenticated ? "Ir a mi cuenta" : "Ir a acceso"}
              >
                <User />
              </Link>
            </Button>
          )}

          <div className="relative">
            <Button variant="ghost" size="icon" asChild>
              <Link
                href="/carrito"
                aria-label={
                  totalUnits > 0
                    ? `Ir al carrito con ${totalUnits} unidades`
                    : "Ir al carrito"
                }
              >
                <ShoppingCart />
              </Link>
            </Button>

            <AnimatePresence initial={false}>
              {cartBadge ? (
                <motion.span
                  key={cartBadge}
                  initial={{ scale: 0.82, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.82, opacity: 0 }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                  className="pointer-events-none absolute -top-1 -right-1 flex h-[16px] min-w-[16px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] leading-none font-semibold text-white shadow-sm"
                >
                  {cartBadge}
                </motion.span>
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-7xl px-4 pb-3 md:hidden md:px-6">
        <PredictiveSearch
          placeholder="Buscar productos"
          inputClassName="h-10 rounded-full border-border/80 bg-white shadow-sm"
        />
      </div>

      <div className="border-t border-border/60">
        <div className="mx-auto w-full max-w-7xl px-4 md:px-6">
          <nav className="flex max-w-full gap-2 overflow-x-auto overscroll-x-contain py-2">
            <Link
              href="/catalogo"
              className="rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground whitespace-nowrap"
            >
              Todo
            </Link>
            {categories.map((category) => (
              <Link
                key={category}
                href={`/catalogo?categoria=${encodeURIComponent(category)}`}
                className="rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-foreground whitespace-nowrap transition hover:border-primary/40"
              >
                {category}
              </Link>
            ))}
            <Link
              href="/#subastas"
              className="rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-foreground whitespace-nowrap transition hover:border-primary/40"
            >
              Subastas
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
