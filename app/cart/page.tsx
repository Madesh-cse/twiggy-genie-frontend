
"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Leaf,
  LoaderCircle,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Trash2,
  Utensils,
  X,
} from "lucide-react";
import HomeHeader from "@/components/home/HomeHeader";
import { getCurrentUser, type CurrentUser } from "@/services/profile.service";
import {
  clearCart,
  getCart,
  removeCartItem,
  updateCartItem,
  type Cart,
  type CartItem,
} from "@/services/cart.service";

const STEPS = ["Cart", "Checkout", "Tracking"];

const formatPrice = (price: number) =>
  `₹${price.toLocaleString("en-IN")}`;

const getDishId = (item: CartItem) =>
  typeof item.dish === "string" ? item.dish : item.dish._id;

function CartLoader() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#faf9f6]">
      <div className="flex flex-col items-center gap-3">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-100">
          <ShoppingBag size={25} className="animate-pulse text-orange-600" />
        </div>
        <p className="text-sm font-semibold text-stone-500">
          Preparing your cart...
        </p>
      </div>
    </main>
  );
}

function CartItemCard({
  item,
  budget,
  updating,
  onQuantityChange,
  onRemove,
}: {
  item: CartItem;
  budget: number;
  updating: boolean;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
}) {
  const dish = typeof item.dish === "string" ? null : item.dish;
  const imageUrl =
    dish && "imageUrl" in dish && typeof dish.imageUrl === "string"
      ? dish.imageUrl
      : undefined;

  const dietColor =
    dish?.vegType === "veg"
      ? "bg-green-600"
      : dish?.vegType === "egg"
        ? "bg-amber-500"
        : dish
          ? "bg-red-600"
          : "bg-stone-400";

  const isOverBudget = item.price > budget;

  return (
    <article className="group flex flex-col gap-4 border-b border-stone-100 p-5 transition hover:bg-orange-50/20 sm:flex-row sm:gap-5">
      {/* Dish image */}
      <div className="relative h-48 shrink-0 overflow-hidden rounded-2xl bg-stone-100 sm:h-32 sm:w-36">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={item.name}
            fill
            sizes="(max-width: 640px) 100vw, 144px"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-linear-to-br from-orange-50 to-stone-200">
            <Utensils size={30} className="text-orange-400" />
          </div>
        )}

        {dish?.jainFriendly && (
          <span className="absolute bottom-2 left-2 rounded-full bg-green-700 px-2.5 py-1 text-[10px] font-bold text-white shadow">
            Jain friendly
          </span>
        )}
      </div>

      {/* Dish details */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="flex items-center gap-2 font-display text-base font-extrabold text-stone-900">
              <span className={`h-2.5 w-2.5 shrink-0 rounded-sm border-2 border-white  outline-1 outline-stone-300 ${dietColor}`} />
              <span className="line-clamp-2">{item.name}</span>
            </h3>

            <p className="mt-1.5 text-xs text-stone-500">
              {formatPrice(item.price)} per item
            </p>

            {dish?.allergens?.length ? (
              <p className="mt-2 text-xs text-amber-700">
                Contains: {dish.allergens.join(", ")}
              </p>
            ) : null}

            {isOverBudget && (
              <p className="mt-2 text-xs font-semibold text-red-600">
                This dish exceeds your per-dish budget.
              </p>
            )}
          </div>

          <p className="shrink-0 font-display text-lg font-extrabold text-stone-900">
            {formatPrice(item.price * item.quantity)}
          </p>
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
          {/* Quantity controls */}
          <div className="flex items-center rounded-xl border border-stone-200 bg-white p-1">
            <button
              type="button"
              aria-label={`Decrease ${item.name} quantity`}
              disabled={updating || item.quantity <= 1}
              onClick={() => onQuantityChange(item.quantity - 1)}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-stone-600 transition hover:bg-orange-50 hover:text-orange-700 disabled:opacity-30"
            >
              <Minus size={14} />
            </button>

            <span className="flex min-w-9 items-center justify-center text-sm font-extrabold text-stone-900">
              {updating ? (
                <LoaderCircle size={14} className="animate-spin" />
              ) : (
                item.quantity
              )}
            </span>

            <button
              type="button"
              aria-label={`Increase ${item.name} quantity`}
              disabled={updating || item.quantity >= 20}
              onClick={() => onQuantityChange(item.quantity + 1)}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-stone-600 transition hover:bg-orange-50 hover:text-orange-700 disabled:opacity-30"
            >
              <Plus size={14} />
            </button>
          </div>

          <button
            type="button"
            onClick={onRemove}
            disabled={updating}
            className="flex items-center gap-1.5 rounded-lg px-2 py-2 text-xs font-bold text-stone-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
          >
            <Trash2 size={14} />
            Remove
          </button>
        </div>
      </div>
    </article>
  );
}

export default function CartPage() {
  const router = useRouter();

  const [user, setUser] = useState<CurrentUser | null>(null);
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [showClearConfirmation, setShowClearConfirmation] = useState(false);

  const loadCart = useCallback(async () => {
    try {
      setError("");

      const [currentUser, currentCart] = await Promise.all([
        getCurrentUser(),
        getCart(),
      ]);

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

  const runUpdate = async (
    key: string,
    action: () => Promise<Cart>,
    message: string
  ) => {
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

    const dishId = getDishId(item);

    void runUpdate(
      dishId,
      () => updateCartItem(dishId, quantity),
      "Unable to update the item quantity."
    );
  };

  const handleRemove = (item: CartItem) => {
    const dishId = getDishId(item);

    void runUpdate(
      dishId,
      () => removeCartItem(dishId),
      "Unable to remove this item."
    );
  };

  const handleClearCart = async () => {
    await runUpdate(
      "clear",
      clearCart,
      "Unable to clear your cart. Please try again."
    );
    setShowClearConfirmation(false);
  };

  if (loading) return <CartLoader />;

  if (!user) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-5 bg-[#faf9f6] text-center">
        <ShoppingBag size={38} className="text-orange-600" />
        <p className="text-sm text-stone-600">
          Please sign in to view your cart.
        </p>
        <Link href="/login" className="font-bold text-orange-700">
          Go to login
        </Link>
      </main>
    );
  }

  const items = cart?.items ?? [];
  const subtotal = cart?.subtotal ?? 0;
  const itemCount = items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const isRestaurantOpen = cart?.restaurant?.isOpen ?? false;
  const budget = user.profile.budget;
  const overBudgetItems = items.filter((item) => item.price > budget);

  return (
    <main className="min-h-screen bg-[#faf9f6]">
      <HomeHeader user={user} />

      {/* Page header */}
      <section className="relative isolate overflow-hidden bg-[#171714] text-white">
        <div className="absolute -right-32 -top-40 -z-10 h-96 w-96 rounded-full bg-orange-500/15 blur-[110px]" />

        <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-6 px-5 py-10 lg:px-8">
          <div>
            <Link
              href="/restaurants"
              className="inline-flex items-center gap-2 text-xs font-semibold text-stone-400 transition hover:text-orange-400"
            >
              <ArrowLeft size={14} />
              Continue exploring
            </Link>

            <div className="mt-6 flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500/15 text-orange-400">
                <ShoppingBag size={23} />
              </span>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-orange-400">
                  Almost there
                </p>
                <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                  Your food cart
                </h1>
              </div>
            </div>

            <p className="mt-3 text-sm text-stone-400">
              Review your favourite dishes before checkout.
            </p>
          </div>

          <ol aria-label="Order progress" className="flex items-center gap-3">
            {STEPS.map((step, index) => (
              <li
                key={step}
                aria-current={index === 0 ? "step" : undefined}
                className="flex items-center gap-3"
              >
                {index > 0 && (
                  <span className="h-px w-6 bg-white/20 sm:w-9" />
                )}

                <span
                  className={`flex items-center gap-2 text-xs font-bold ${
                    index === 0 ? "text-white" : "text-stone-500"
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full ${
                      index === 0
                        ? "bg-orange-500 text-stone-950"
                        : "border border-white/20"
                    }`}
                  >
                    {index + 1}
                  </span>
                  <span className="hidden sm:inline">{step}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 py-9 lg:px-8">
        {error && (
          <div
            role="alert"
            className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <span className="flex items-center gap-2">
              <AlertCircle size={17} />
              {error}
            </span>
            <button
              type="button"
              onClick={() => setError("")}
              aria-label="Dismiss error"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {items.length === 0 ? (
          <div className="rounded-4xl border border-dashed border-stone-300 bg-white px-6 py-20 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-orange-50">
              <ShoppingBag size={34} className="text-orange-600" />
            </div>

            <h2 className="mt-6 font-display text-2xl font-extrabold text-stone-900">
              Your cart is hungry!
            </h2>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-stone-500">
              Your cart is empty right now. Discover delicious dishes and add
              your favourites.
            </p>

            <Link
              href="/restaurants"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3.5 text-sm font-extrabold text-stone-950 transition hover:bg-orange-400"
            >
              Explore restaurants
              <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_370px]">
            {/* Cart items */}
            <section className="min-w-0 overflow-hidden rounded-[1.8rem] border border-stone-200 bg-white shadow-sm">
              <div className="flex flex-wrap items-center gap-4 border-b border-stone-100 p-5 sm:p-6">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-orange-50 text-orange-700">
                  <Store size={22} />
                </div>

                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-lg font-extrabold text-stone-900">
                    {cart?.restaurant?.name ?? "Your restaurant"}
                  </h2>
                  <p className="mt-1 text-xs text-stone-500">
                    {cart?.restaurant?.cuisine} · {cart?.restaurant?.city}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1.5 text-[10px] font-extrabold ${
                    isRestaurantOpen
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {isRestaurantOpen ? "OPEN NOW" : "CLOSED"}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 px-5 py-4 sm:px-6">
                <div>
                  <p className="text-sm font-extrabold text-stone-900">
                    Your selected dishes
                  </p>
                  <p className="mt-1 text-xs text-stone-500">
                    {itemCount} items in your cart
                  </p>
                </div>

                <button
                  type="button"
                  disabled={updating !== null}
                  onClick={() => setShowClearConfirmation(true)}
                  className="flex items-center gap-1.5 text-xs font-bold text-red-600 transition hover:text-red-800 disabled:opacity-40"
                >
                  <Trash2 size={14} />
                  Clear cart
                </button>
              </div>

              {items.map((item) => (
                <CartItemCard
                  key={getDishId(item)}
                  item={item}
                  budget={budget}
                  updating={updating === getDishId(item)}
                  onQuantityChange={(quantity) =>
                    handleQuantity(item, quantity)
                  }
                  onRemove={() => handleRemove(item)}
                />
              ))}

              <div className="flex items-center justify-between gap-3 bg-stone-50/80 px-5 py-5 sm:px-6">
                <Link
                  href="/restaurants"
                  className="flex items-center gap-2 text-sm font-bold text-orange-700 transition hover:text-orange-900"
                >
                  <Plus size={16} />
                  Add more dishes
                </Link>

                <span className="text-xs font-semibold text-stone-500">
                  Maximum 20 per dish
                </span>
              </div>
            </section>

            {/* Checkout summary */}
            <aside className="space-y-4 lg:sticky lg:top-24">
              <div className="overflow-hidden rounded-[1.8rem] border border-stone-200 bg-white shadow-sm">
                <div className="bg-[#1b1b18] p-5 text-white">
                  <div className="flex items-center gap-2">
                    <Sparkles size={17} className="text-orange-400" />
                    <h2 className="font-display text-lg font-extrabold">
                      Order summary
                    </h2>
                  </div>
                  <p className="mt-1 text-xs text-stone-400">
                    A little closer to something delicious.
                  </p>
                </div>

                <div className="p-5">
                  <div className="flex items-center gap-2">
                    <MapPin size={16} className="text-orange-600" />
                    <h3 className="text-sm font-extrabold text-stone-900">
                      Delivery address
                    </h3>
                  </div>

                  <p className="mt-2 text-sm leading-6 text-stone-600">
                    {user.profile.address || "No delivery address saved yet."}
                  </p>

                  <p className="mt-3 flex items-start gap-2 rounded-xl bg-green-50 p-3 text-xs leading-5 text-green-800">
                    <Leaf size={15} className="mt-0.5 shrink-0" />
                    <span className="capitalize">
                      {user.profile.diet} preference
                      {user.profile.allergens.length > 0
                        ? ` · Avoiding ${user.profile.allergens.join(", ")}`
                        : " · No allergens listed"}
                    </span>
                  </p>

                  <div className="my-5 border-t border-stone-100" />

                  <h3 className="font-display text-base font-extrabold text-stone-900">
                    Bill details
                  </h3>

                  <dl className="mt-4 space-y-3 text-sm">
                    <div className="flex justify-between text-stone-500">
                      <dt>Item total ({itemCount})</dt>
                      <dd className="font-semibold text-stone-800">
                        {formatPrice(subtotal)}
                      </dd>
                    </div>

                    <div className="flex justify-between text-stone-500">
                      <dt>Delivery fee</dt>
                      <dd className="text-xs">At checkout</dd>
                    </div>

                    <div className="flex justify-between text-stone-500">
                      <dt>Taxes and fees</dt>
                      <dd className="text-xs">At checkout</dd>
                    </div>
                  </dl>

                  <div className="mt-5 flex items-center justify-between border-t border-dashed border-stone-200 pt-5">
                    <span className="font-extrabold text-stone-900">
                      Subtotal
                    </span>
                    <span className="font-display text-2xl font-extrabold text-stone-900">
                      {formatPrice(subtotal)}
                    </span>
                  </div>

                  {overBudgetItems.length > 0 && (
                    <p className="mt-3 rounded-xl bg-red-50 p-3 text-xs leading-5 text-red-700">
                      {overBudgetItems.length} item(s) exceed your per-dish
                      budget of {formatPrice(budget)}.
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() => router.push("/checkout")}
                    disabled={
                      !isRestaurantOpen ||
                      updating !== null ||
                      overBudgetItems.length > 0
                    }
                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-4 text-sm font-extrabold text-stone-950 transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-400"
                  >
                    {isRestaurantOpen
                      ? "Continue to checkout"
                      : "Restaurant is closed"}
                    <ArrowRight size={17} />
                  </button>

                  <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-stone-500">
                    <ShieldCheck size={14} className="text-green-700" />
                    No order is placed until you confirm.
                  </p>
                </div>
              </div>

              <Link
                href="/genie"
                className="flex items-center justify-center gap-2 rounded-2xl border border-stone-200 bg-white px-4 py-4 text-sm font-bold text-stone-800 transition hover:border-orange-300 hover:bg-orange-50"
              >
                <Sparkles size={17} className="text-orange-600" />
                Ask Genie to optimize your cart
              </Link>

              <div className="flex items-center justify-center gap-2 py-2 text-xs text-stone-400">
                <ShieldCheck size={14} />
                Secure ordering · Preference-aware cart
              </div>
            </aside>
          </div>
        )}
      </div>

      {/* Clear cart confirmation */}
      {showClearConfirmation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="clear-cart-title"
            className="w-full max-w-sm overflow-hidden rounded-[1.8rem] bg-white shadow-2xl"
          >
            <div className="bg-[#1b1b18] p-6 text-white">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/15 text-red-400">
                <Trash2 size={22} />
              </div>
              <h2
                id="clear-cart-title"
                className="mt-4 font-display text-xl font-extrabold"
              >
                Clear your cart?
              </h2>
              <p className="mt-2 text-sm leading-6 text-stone-300">
                All selected dishes will be removed. You can always add them
                again.
              </p>
            </div>

            <div className="flex gap-3 p-5">
              <button
                type="button"
                onClick={() => setShowClearConfirmation(false)}
                disabled={updating !== null}
                className="flex-1 rounded-xl border border-stone-200 py-3 text-xs font-bold text-stone-700 hover:bg-stone-50 disabled:opacity-50"
              >
                Keep cart
              </button>

              <button
                type="button"
                onClick={() => void handleClearCart()}
                disabled={updating !== null}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 py-3 text-xs font-extrabold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {updating === "clear" ? (
                  <LoaderCircle size={14} className="animate-spin" />
                ) : (
                  <Trash2 size={14} />
                )}
                Clear cart
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
