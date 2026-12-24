"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { getCart, removeCartItem, updateCartItem, type Cart } from "@/services/cart.service";

interface LiveCartPanelProps {
  open: boolean;
  onClose: () => void;
  refreshKey?: number;
}

const formatPrice = (price: number) => `₹${price.toLocaleString("en-IN")}`;

export default function LiveCartPanel({ open, onClose, refreshKey = 0 }: LiveCartPanelProps) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setError("");
      setCart(await getCart());
    } catch {
      setError("Unable to load your cart.");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load, refreshKey]);

  const update = async (action: () => Promise<Cart>) => {
    try {
      setBusy(true);
      setError("");
      setCart(await action());
    } catch {
      setError("Unable to update your cart.");
    } finally {
      setBusy(false);
    }
  };

  const items = cart?.items ?? [];

  return (
    <>
      {open && <button type="button" aria-label="Close cart panel" onClick={onClose} className="fixed inset-0 z-30 bg-black/40 xl:hidden" />}
      <aside className={`fixed inset-y-0 right-0 z-40 flex w-full max-w-sm flex-col border-l border-stone-200 bg-white transition-transform xl:static xl:z-auto xl:min-h-0 xl:max-w-none xl:translate-x-0 ${open ? "translate-x-0" : "translate-x-full"}`}>
        <div className="flex items-center justify-between border-b border-stone-200 p-5">
          <div>
            <h2 className="font-display text-lg font-extrabold">Your cart</h2>
            <p className="text-xs text-stone-500">{items.length > 0 ? `From ${cart?.restaurant?.name}` : "Updates as you chat"}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close cart" className="rounded-lg p-2 text-stone-500 hover:bg-stone-100 xl:hidden">
            <X size={19} />
          </button>
        </div>
        {error && <p role="alert" className="m-4 rounded-xl bg-red-50 p-3 text-xs text-red-700">{error}</p>}
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
              <ShoppingBag size={28} />
            </span>
            <h3 className="mt-4 font-display text-lg font-extrabold">Your cart is empty</h3>
            <p className="mt-2 text-sm text-stone-500">Ask Genie to find a meal and add it here.</p>
          </div>
        ) : (
          <>
            <ul className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
              {items.map((item) => {
                const id = typeof item.dish === "string" ? item.dish : item.dish._id;
                return (
                  <li key={id} className="rounded-2xl border border-stone-200 p-3">
                    <div className="flex justify-between gap-3 text-sm font-bold">
                      <span>{item.name}</span>
                      <span className="shrink-0">{formatPrice(item.price * item.quantity)}</span>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center rounded-lg border border-stone-200">
                        <button type="button" aria-label="Decrease quantity" disabled={busy || item.quantity <= 1} onClick={() => void update(() => updateCartItem(id, item.quantity - 1))} className="p-2 disabled:opacity-40">
                          <Minus size={13} />
                        </button>
                        <span className="min-w-7 text-center text-xs font-bold">{item.quantity}</span>
                        <button type="button" aria-label="Increase quantity" disabled={busy || item.quantity >= 20} onClick={() => void update(() => updateCartItem(id, item.quantity + 1))} className="p-2 disabled:opacity-40">
                          <Plus size={13} />
                        </button>
                      </div>
                      <button type="button" aria-label={`Remove ${item.name}`} disabled={busy} onClick={() => void update(() => removeCartItem(id))} className="rounded-lg p-2 text-stone-400 hover:text-red-600 disabled:opacity-40">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="border-t border-stone-200 p-5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold">Subtotal</span>
                <span className="font-display text-2xl font-extrabold">{formatPrice(cart?.subtotal ?? 0)}</span>
              </div>
              <p className="mt-1 text-xs text-stone-500">Delivery fee and taxes are added at checkout.</p>
              <Link href="/cart" className="mt-4 block rounded-xl bg-tangerine-orange py-3.5 text-center text-sm font-extrabold text-deep-charcoal hover:bg-orange-600">
                Review order
              </Link>
            </div>
          </>
        )}
      </aside>
    </>
  );
}