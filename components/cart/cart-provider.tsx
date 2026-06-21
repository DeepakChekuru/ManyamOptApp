"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { CartLine } from "@/lib/types/order";
import { addMoney, multiplyMoney } from "@/lib/utils/currency";

type CartContextValue = {
  items: CartLine[];
  itemCount: number;
  subtotal: string;
  addItem: (item: CartLine) => boolean;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | undefined>(undefined);
const storageKey = "manyam-cart-v1";

function readStoredCart(): CartLine[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(storageKey);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as CartLine[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartLine[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setItems(readStoredCart());
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (hydrated) {
      window.localStorage.setItem(storageKey, JSON.stringify(items));
    }
  }, [hydrated, items]);

  const value = useMemo<CartContextValue>(() => {
    const subtotal = addMoney(...items.map((item) => multiplyMoney(item.unitPrice, item.quantity)));
    return {
      items,
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal,
      addItem(item) {
        if (!canAddCartLine(item)) return false;
        setItems((current) => {
          const existing = current.find((line) => line.key === item.key);
          if (!existing) return [...current, item];
          if (existing.quantity + item.quantity > existing.stockCount) return current;
          return current.map((line) =>
            line.key === item.key ? { ...line, quantity: line.quantity + item.quantity } : line
          );
        });
        return true;
      },
      updateQuantity(key, quantity) {
        setItems((current) =>
          current.map((item) => {
            if (item.key !== key) return item;
            if (quantity < 1 || quantity > item.stockCount) return item;
            return { ...item, quantity };
          })
        );
      },
      removeItem(key) {
        setItems((current) => current.filter((item) => item.key !== key));
      },
      clearCart() {
        setItems([]);
      }
    };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside CartProvider.");
  }
  return context;
}

export function canAddCartLine(item: Pick<CartLine, "quantity" | "stockCount">): boolean {
  return item.stockCount > 0 && item.quantity > 0 && item.quantity <= item.stockCount;
}
