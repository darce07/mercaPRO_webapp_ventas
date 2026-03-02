"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import type { Product } from "@/lib/marketplace-data";

const CART_STORAGE_KEY = "mercapro_cart_v1";

export type CartItem = {
  product: Product;
  quantity: number;
};

type CartContextValue = {
  items: CartItem[];
  totalUnits: number;
  subtotal: number;
  isHydrated: boolean;
  addItem: (product: Product, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | undefined>(undefined);

type CartProviderProps = {
  children: React.ReactNode;
};

export function CartProvider({ children }: CartProviderProps) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    const parsed = readCartFromStorage();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setItems(parsed);
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items, isHydrated]);

  const addItem = useCallback((product: Product, quantity = 1) => {
    const safeQty = Math.max(1, Math.floor(quantity));
    setItems((previous) => {
      const existing = previous.find((item) => item.product.id === product.id);
      if (!existing) {
        return [...previous, { product, quantity: safeQty }];
      }

      return previous.map((item) =>
        item.product.id === product.id
          ? { product, quantity: item.quantity + safeQty }
          : item,
      );
    });
  }, []);

  const setQuantity = useCallback((productId: string, quantity: number) => {
    const safeQty = Math.floor(quantity);
    setItems((previous) => {
      if (safeQty <= 0) {
        return previous.filter((item) => item.product.id !== productId);
      }

      return previous.map((item) =>
        item.product.id === productId ? { ...item, quantity: safeQty } : item,
      );
    });
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((previous) => previous.filter((item) => item.product.id !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalUnits = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity * item.product.price, 0),
    [items],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalUnits,
      subtotal,
      isHydrated,
      addItem,
      setQuantity,
      removeItem,
      clearCart,
    }),
    [
      items,
      totalUnits,
      subtotal,
      isHydrated,
      addItem,
      setQuantity,
      removeItem,
      clearCart,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart debe usarse dentro de CartProvider.");
  }
  return context;
}

function readCartFromStorage(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return sanitizeCartItems(parsed);
  } catch {
    return [];
  }
}

function sanitizeCartItems(input: unknown): CartItem[] {
  if (!Array.isArray(input)) return [];

  const sanitized = input
    .map((entry) => {
      if (!entry || typeof entry !== "object") return null;
      const candidate = entry as Record<string, unknown>;

      if (
        !candidate.product ||
        typeof candidate.product !== "object" ||
        typeof candidate.quantity !== "number"
      ) {
        return null;
      }

      const product = candidate.product as Record<string, unknown>;
      if (
        typeof product.id !== "string" ||
        typeof product.slug !== "string" ||
        typeof product.title !== "string" ||
        typeof product.category !== "string" ||
        typeof product.price !== "number" ||
        typeof product.badge !== "string" ||
        typeof product.condition !== "string" ||
        typeof product.city !== "string" ||
        typeof product.stockLabel !== "string" ||
        typeof product.shippingEta !== "string" ||
        typeof product.image !== "string" ||
        typeof product.description !== "string" ||
        !Array.isArray(product.specs)
      ) {
        return null;
      }

      const quantity = Math.floor(candidate.quantity);
      if (quantity <= 0) return null;

      return {
        product: {
          id: product.id,
          slug: product.slug,
          title: product.title,
          category: product.category,
          price: product.price,
          originalPrice:
            typeof product.originalPrice === "number"
              ? product.originalPrice
              : undefined,
          badge: product.badge as Product["badge"],
          condition: product.condition as Product["condition"],
          city: product.city,
          stockLabel: product.stockLabel,
          shippingEta: product.shippingEta,
          image: product.image,
          description: product.description,
          specs: (product.specs as unknown[]).filter(
            (spec): spec is string => typeof spec === "string",
          ),
        },
        quantity,
      } as CartItem;
    }) as Array<CartItem | null>;

  return sanitized.filter((item): item is CartItem => item !== null);
}
