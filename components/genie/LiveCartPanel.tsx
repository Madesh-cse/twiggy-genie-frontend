
"use client";

import {
  Clock3,
  ShoppingBag,
  X,
} from "lucide-react";

interface LiveCartPanelProps {
  open: boolean;
  onClose: () => void;
}

export default function LiveCartPanel({
  open,
  onClose,
}: LiveCartPanelProps) {
  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close cart panel"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-black/30 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 right-0 z-40 w-full max-w-sm border-l border-stone-200 bg-white transition-transform lg:sticky lg:top-16 lg:block lg:h-[calc(100vh-64px)] lg:max-w-none lg:translate-x-0 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-stone-100 p-5">
          <div>
            <h2 className="font-display text-lg font-extrabold">
              Your cart
            </h2>
            <p className="mt-1 text-xs text-stone-400">
              Your meal, all in one place
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="rounded-lg p-2 text-stone-400 hover:bg-stone-100 lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        <div className="flex h-[calc(100%-80px)] flex-col items-center justify-center px-7 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
            <ShoppingBag size={28} />
          </div>

          <h3 className="mt-5 font-display text-lg font-extrabold">
            Your cart is empty
          </h3>

          <p className="mt-2 text-sm leading-6 text-stone-500">
            Start a conversation with Genie to discover meals and add them
            to your cart.
          </p>

          <div className="mt-8 w-full rounded-2xl bg-stone-50 p-4 text-left">
            <div className="flex items-center gap-2 text-xs font-bold text-stone-700">
              <Clock3 size={15} className="text-orange-500" />
              Order summary
            </div>

            <div className="mt-4 flex justify-between text-xs text-stone-400">
              <span>Subtotal</span>
              <span>₹0</span>
            </div>

            <div className="mt-3 flex justify-between text-xs text-stone-400">
              <span>Delivery fee</span>
              <span>₹0</span>
            </div>

            <div className="mt-4 flex justify-between border-t border-stone-200 pt-4 text-sm font-extrabold">
              <span>Total</span>
              <span>₹0</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
