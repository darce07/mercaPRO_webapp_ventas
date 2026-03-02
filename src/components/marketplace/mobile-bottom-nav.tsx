"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Search, ShoppingCart, User } from "lucide-react";

import { useCart } from "@/components/providers/cart-provider";
import { formatCartUnitsBadge } from "@/lib/cart";
import { cn } from "@/lib/utils";

const items = [
  { href: "/", label: "Inicio", icon: Home },
  { href: "/catalogo", label: "Buscar", icon: Search },
  { href: "/carrito", label: "Carrito", icon: ShoppingCart },
  { href: "/cuenta", label: "Cuenta", icon: User },
];

export function MobileBottomNav() {
  const pathname = usePathname();
  const { totalUnits, isHydrated } = useCart();
  const cartBadge = isHydrated ? formatCartUnitsBadge(totalUnits) : null;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border/70 bg-background/95 backdrop-blur md:hidden">
      <ul className="mx-auto grid max-w-md grid-cols-4">
        {items.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/" && pathname.startsWith(item.href));

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  "flex h-16 flex-col items-center justify-center gap-1 text-xs transition-colors",
                  isActive ? "text-primary" : "text-muted-foreground",
                )}
              >
                <span className="relative">
                  <item.icon className="size-4" />
                  {item.href === "/carrito" && cartBadge ? (
                    <span className="pointer-events-none absolute -top-1.5 -right-2 flex h-[16px] min-w-[16px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] leading-none font-semibold text-white shadow-sm">
                      {cartBadge}
                    </span>
                  ) : null}
                </span>
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
