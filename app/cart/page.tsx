"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, Leaf, LoaderCircle, MapPin, Minus, Plus, ShieldCheck, ShoppingBag, Sparkles, Store, Trash2, Utensils } from "lucide-react";
import HomeHeader from "@/components/home/HomeHeader";
import { getCurrentUser, type CurrentUser } from "@/services/profile.service";
import { clearCart, getCart, removeCartItem, updateCartItem, type Cart, type CartItem } from "@/services/cart.service";

const STEPS = ["Cart", "Checkout", "Tracking"];

const formatPrice = (price: number) => `₹${price.toLocaleString("en-IN")}`;

const getDishId = (item: CartItem) => (typeof item.dish === "string" ? item.dish : item.dish._id);

export default function CartPage() {
  const router = useRouter();
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [error, setError] = useState("");

  const loadCart = useCallback(async () => {
    try {
      setError("");
      const [currentUser, currentCart] = await Promise.all([getCurrentUser(), getCart()]);
      setUser(currentUser);
      setCart(currentCart);
    } catch {
      setError("Unable to load your cart. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCart();
  }, [loadCart]);

  const runUpdate = async (key: string, action: () => Promise<Cart>, message: string) => {
    try {
      setUpdating(key);
      setError("");
      setCart(await action());
    } catch {
      setError(message);
    } finally {
      setUpdating(null);
    }
  };

  const handleQuantity = (item: CartItem, quantity: number) => {
    if (quantity < 1 || quantity > 20) return;
    void runUpdate(getDishId(item), () => updateCartItem(getDishId(item), quantity), "Unable to update the item quantity.");
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-stone-50">
        <LoaderCircle className="animate-spin text-orange-600" size={32} />
      </main>
    );
  }

  if (!user) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-stone-50">
        <p className="text-sm text-stone-600">Please log in to view your cart.</p>
        <Link href="/login" className="font-semibold text-orange-600">
          Go to login
        </Link>
      </main>
    );
  }

  const items = cart?.items ?? [];
  const subtotal = cart?.subtotal ?? 0;
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);
  const isRestaurantOpen = cart?.restaurant?.isOpen ?? false;
  const budget = user.profile.budget;
  const overBudget = subtotal > budget;
  const budgetUsed = budget > 0 ? Math.min((subtotal / budget) * 100, 100) : 0;

  return (
    <main className="min-h-screen bg-stone-50">
      <HomeHeader user={user} />
      <section className="bg-deep-charcoal text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-6 px-5 py-9 lg:px-8">
          <div>
            <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-stone-400 hover:text-orange-400">
              <ArrowLeft size={14} />
              Back to Discover
            </Link>
            <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Your cart</h1>
            <p className="mt-2 text-sm text-stone-400">Review your dishes before checkout.</p>
          </div>
          <ol aria-label="Order progress" className="flex items-center gap-3">
            {STEPS.map((step, index) => (
              <li key={step} aria-current={index === 0 ? "step" : undefined} className="flex items-center gap-3">
                {index > 0 && <span className="h-px w-8 bg-white/20" />}
                <span className={`flex items-center gap-2 text-xs font-bold ${index === 0 ? "text-white" : "text-stone-500"}`}>
                  <span className={`flex h-6 w-6 items-center justify-center rounded-full ${index === 0 ? "bg-tangerine-orange text-deep-charcoal" : "border border-white/20"}`}>
                    {index + 1}
                  </span>
                  {step}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
        {error && (
          <div role="alert" className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} />
            {error}
          </div>
        )}
        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-20 text-center">
            <ShoppingBag size={36} className="mx-auto text-orange-600" />
            <h2 className="mt-5 text-xl font-bold text-stone-900">Your cart is empty</h2>
            <p className="mt-2 text-sm text-stone-500">Discover meals that match your preferences.</p>
            <Link href="/" className="mt-6 inline-flex rounded-lg bg-tangerine-orange px-6 py-3 text-sm font-bold text-deep-charcoal hover:bg-orange-600">
              Explore restaurants
            </Link>
          </div>
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
            <section className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
              <div className="flex flex-wrap items-center gap-4 border-b border-stone-200 p-5">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-orange-700">
                  <Store size={22} />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-lg font-extrabold text-stone-900">{cart?.restaurant?.name ?? "Your restaurant"}</h2>
                  <p className="text-xs text-stone-500">
                    {cart?.restaurant?.cuisine} · {cart?.restaurant?.city}
                  </p>
                </div>
                <span className={`rounded-md px-2.5 py-1 text-xs font-bold ${isRestaurantOpen ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                  {isRestaurantOpen ? "Open" : "Closed"}
                </span>
              </div>
              {items.map((item) => {
                const dish = typeof item.dish === "string" ? null : item.dish;
                const dishId = getDishId(item);
                const imageUrl = dish && "imageUrl" in dish ? (dish.imageUrl as string | undefined) : undefined;
                const mark = dish?.vegType === "veg" ? "bg-green-600" : dish?.vegType === "egg" ? "bg-amber-500" : dish ? "bg-red-600" : "bg-stone-400";
                return (
                  <div key={dishId} className="flex gap-4 border-b border-stone-100 p-5">
                    <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-stone-100 text-stone-400">
                      {imageUrl ? <Image src={imageUrl} alt={item.name} fill sizes="96px" className="object-cover" /> : <Utensils size={24} />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="flex items-center gap-2 font-display font-bold text-stone-900">
                            <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${mark}`} />
                            <span className="truncate">{item.name}</span>
                          </h3>
                          <p className="mt-1 text-xs text-stone-500">
                            {formatPrice(item.price)} each
                            {dish?.jainFriendly ? " · Jain friendly" : ""}
                          </p>
                          {!!dish?.allergens?.length && <p className="mt-1 text-xs text-amber-700">Contains {dish.allergens.join(", ")}</p>}
                        </div>
                        <p className="shrink-0 font-extrabold text-stone-900">{formatPrice(item.price * item.quantity)}</p>
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center rounded-lg border border-stone-200">
                          <button type="button" aria-label="Decrease quantity" disabled={updating !== null || item.quantity <= 1} onClick={() => handleQuantity(item, item.quantity - 1)} className="p-2 text-stone-600 disabled:opacity-40">
                            <Minus size={14} />
                          </button>
                          <span className="min-w-8 text-center text-sm font-bold">
                            {updating === dishId ? <LoaderCircle size={14} className="mx-auto animate-spin" /> : item.quantity}
                          </span>
                          <button type="button" aria-label="Increase quantity" disabled={updating !== null || item.quantity >= 20} onClick={() => handleQuantity(item, item.quantity + 1)} className="p-2 text-stone-600 disabled:opacity-40">
                            <Plus size={14} />
                          </button>
                        </div>
                        <button
                          type="button"
                          aria-label={`Remove ${item.name}`}
                          disabled={updating !== null}
                          onClick={() => void runUpdate(dishId, () => removeCartItem(dishId), "Unable to remove this item.")}
                          className="flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-red-600 disabled:opacity-40"
                        >
                          <Trash2 size={14} />
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
              <div className="flex items-center justify-between px-5 py-4">
                <Link href="/restaurants" className="text-sm font-bold text-orange-700 hover:underline">
                  Add more dishes
                </Link>
                <button
                  type="button"
                  disabled={updating !== null}
                  onClick={() => void runUpdate("clear", clearCart, "Unable to clear your cart.")}
                  className="text-xs font-semibold text-red-600 disabled:opacity-40"
                >
                  Clear cart
                </button>
              </div>
            </section>
            <aside className="space-y-4 lg:sticky lg:top-24">
              <div className="rounded-2xl border border-stone-200 bg-white p-5">
                <h2 className="flex items-center gap-2 text-sm font-bold text-stone-900">
                  <MapPin size={16} className="text-orange-700" />
                  Delivery address
                </h2>
                <p className="mt-2 text-sm leading-6 text-stone-500">{user.profile.address || "No delivery address saved yet."}</p>
                <p className="mt-3 flex items-start gap-2 border-t border-stone-100 pt-3 text-xs leading-5 text-stone-600">
                  <Leaf size={15} className="mt-0.5 shrink-0 text-green-700" />
                  <span className="capitalize">
                    {user.profile.diet} profile
                    {user.profile.allergens.length > 0 ? `, avoiding ${user.profile.allergens.join(", ")}` : ", no allergens listed"}
                  </span>
                </p>
              </div>
              <div className="rounded-2xl border border-stone-200 bg-white p-5">
                <h2 className="font-display text-lg font-extrabold text-stone-900">Bill details</h2>
                <dl className="mt-4 space-y-3 text-sm text-stone-500">
                  <div className="flex justify-between">
                    <dt>Item total ({itemCount})</dt>
                    <dd className="font-semibold text-stone-800">{formatPrice(subtotal)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>Delivery fee</dt>
                    <dd className="text-xs">At checkout</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>Taxes and fees</dt>
                    <dd className="text-xs">At checkout</dd>
                  </div>
                </dl>
                <div className="mt-4 flex items-center justify-between border-t border-dashed border-stone-200 pt-4">
                  <span className="font-bold text-stone-900">Subtotal</span>
                  <span className="font-display text-2xl font-extrabold text-stone-900">{formatPrice(subtotal)}</span>
                </div>
                <div className="mt-4">
                  <div className="h-2 overflow-hidden rounded-full bg-stone-100">
                    <div className={`h-full rounded-full ${overBudget ? "bg-red-500" : "bg-green-600"}`} style={{ width: `${budgetUsed}%` }} />
                  </div>
                  <p className={`mt-2 text-xs font-semibold ${overBudget ? "text-red-700" : "text-green-700"}`}>
                    {overBudget ? `${formatPrice(subtotal - budget)} over your ${formatPrice(budget)} budget` : `${formatPrice(budget - subtotal)} left of your ${formatPrice(budget)} budget`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => router.push("/checkout")}
                  disabled={!isRestaurantOpen || updating !== null}
                  className="mt-5 w-full rounded-lg bg-tangerine-orange px-5 py-4 text-sm font-extrabold text-deep-charcoal hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-stone-300"
                >
                  {isRestaurantOpen ? "Continue to checkout" : "Restaurant is closed"}
                </button>
                <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-stone-500">
                  <ShieldCheck size={14} />
                  No order is placed until you confirm.
                </p>
              </div>
              <Link href="/genie" className="flex items-center justify-center gap-2 rounded-lg border border-stone-200 bg-white px-4 py-3 text-sm font-bold text-stone-800 hover:border-orange-400">
                <Sparkles size={16} className="text-orange-600" />
                Ask Genie to optimize
              </Link>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}