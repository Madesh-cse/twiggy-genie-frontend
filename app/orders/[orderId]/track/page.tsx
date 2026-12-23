
"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  MapPin,
  Package,
  RefreshCw,
  Store,
  Truck,
  Utensils,
  ChefHat,
  AlertCircle,
} from "lucide-react";

import HomeHeader from "@/components/home/HomeHeader";
import {
  getCurrentUser,
  type CurrentUser,
} from "@/services/profile.service";
import {
  getOrderTracking,
  type OrderTracking,
  type OrderStatus,
} from "@/services/order.service";

const POLLING_INTERVAL = 2000;

const STAGES: OrderStatus[] = [
  "PLACED",
  "ACCEPTED",
  "PREPARING",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
];

const STATUS: Record<
  OrderStatus,
  { label: string; style: string; description: string }
> = {
  PLACED: {
    label: "Order placed",
    style: "bg-blue-100 text-blue-800",
    description: "Your order has been successfully received.",
  },
  ACCEPTED: {
    label: "Accepted",
    style: "bg-indigo-100 text-indigo-800",
    description: "The restaurant has accepted your order.",
  },
  PREPARING: {
    label: "Preparing",
    style: "bg-amber-100 text-amber-800",
    description: "Your delicious meal is being prepared.",
  },
  OUT_FOR_DELIVERY: {
    label: "Out for delivery",
    style: "bg-orange-100 text-orange-800",
    description: "Your order is on its way to you.",
  },
  DELIVERED: {
    label: "Delivered",
    style: "bg-green-100 text-green-800",
    description: "Your order has reached its destination.",
  },
  CANCELLED: {
    label: "Cancelled",
    style: "bg-red-100 text-red-800",
    description: "This order has been cancelled.",
  },
};

const STAGE_ICONS = [
  Package,
  CheckCircle2,
  ChefHat,
  Truck,
  CheckCircle2,
];

const formatPrice = (price: number) =>
  `₹${price.toLocaleString("en-IN")}`;

const formatDate = (date: string) =>
  new Date(date).toLocaleString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

function Loader() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-50">
      <LoaderCircle
        size={32}
        className="animate-spin text-orange-600"
      />
    </main>
  );
}

function OrderTrackingContent() {
  const { orderId } = useParams<{ orderId: string }>();

  const [user, setUser] = useState<CurrentUser | null>(null);
  const [tracking, setTracking] = useState<OrderTracking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const loadTracking = useCallback(async () => {
    try {
      const result = await getOrderTracking(orderId);

      setTracking(result);
      setError("");
      setLastUpdated(new Date());

      return result;
    } catch {
      setError("Unable to refresh tracking information. Retrying...");
      return null;
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    let active = true;
    let timeout: ReturnType<typeof setTimeout>;

    const startTracking = async () => {
      try {
        const currentUser = await getCurrentUser();

        if (!active) return;

        setUser(currentUser);
      } catch {
        if (active) {
          setError("Unable to load your account details.");
          setLoading(false);
        }
        return;
      }

      const poll = async () => {
        const result = await loadTracking();

        if (!active) return;

        if (result && !result.isCancelled && !result.isDelivered) {
          timeout = setTimeout(poll, POLLING_INTERVAL);
        }
      };

      await poll();
    };

    if (orderId) void startTracking();

    return () => {
      active = false;
      clearTimeout(timeout);
    };
  }, [orderId, loadTracking]);

  if (loading) return <Loader />;

  if (!user || !tracking) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-stone-50 px-5 text-center">
        <AlertCircle size={40} className="text-orange-600" />

        <h1 className="font-display text-xl font-extrabold text-stone-900">
          Tracking unavailable
        </h1>

        <p className="max-w-md text-sm text-stone-500">
          {error || "We couldn't find this order."}
        </p>

        <Link
          href="/orders"
          className="rounded-lg bg-tangerine-orange px-5 py-3 text-sm font-bold text-deep-charcoal"
        >
          Back to orders
        </Link>
      </main>
    );
  }

  const isCancelled = tracking.isCancelled;
  const isDelivered = tracking.isDelivered;
  const currentStage = STAGES.indexOf(tracking.status);

  return (
    <main className="min-h-screen bg-stone-50">
      <HomeHeader user={user} />

      <section className="bg-deep-charcoal text-white">
        <div className="mx-auto max-w-6xl px-5 py-9 lg:px-8">
          <Link
            href={`/orders/${tracking.orderId}`}
            className="inline-flex items-center gap-2 text-xs font-semibold text-stone-400 transition hover:text-orange-400"
          >
            <ArrowLeft size={14} />
            Back to order details
          </Link>

          <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-widest text-orange-400">
                LIVE ORDER TRACKING
              </p>

              <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight">
                {isCancelled
                  ? "Order cancelled"
                  : isDelivered
                    ? "Order delivered!"
                    : "Track your order"}
              </h1>

              <p className="mt-2 text-sm text-stone-400">
                Order #{tracking.orderId.slice(-6).toUpperCase()}
              </p>
            </div>

            <span
              className={`rounded-full px-4 py-2 text-xs font-bold ${STATUS[tracking.status].style}`}
            >
              {STATUS[tracking.status].label}
            </span>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl items-start gap-6 px-5 py-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:px-8">
        <div className="space-y-5">
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          {isCancelled ? (
            <section className="rounded-2xl border border-red-200 bg-red-50 p-6">
              <div className="flex items-center gap-3 text-red-700">
                <AlertCircle size={25} />
                <h2 className="font-display text-lg font-extrabold">
                  This order was cancelled
                </h2>
              </div>
              <p className="mt-2 text-sm text-red-600">
                The delivery process has stopped.
              </p>
            </section>
          ) : (
            <section className="rounded-2xl border border-stone-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display font-extrabold text-stone-900">
                    Order progress
                  </h2>
                  <p className="mt-1 text-xs text-stone-500">
                    {STATUS[tracking.status].description}
                  </p>
                </div>

                {!isDelivered && (
                  <span className="flex items-center gap-2 rounded-full bg-green-50 px-3 py-2 text-[10px] font-bold text-green-700">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-green-500" />
                    LIVE UPDATES
                  </span>
                )}
              </div>

              <div className="mt-7">
                <ol className="flex flex-col gap-5 sm:grid sm:grid-cols-5 sm:gap-2">
                  {STAGES.map((step, index) => {
                    const completed = index <= currentStage;
                    const current = index === currentStage;
                    const Icon = STAGE_ICONS[index];

                    return (
                      <li
                        key={step}
                        aria-current={current ? "step" : undefined}
                        className="flex items-center gap-3 sm:flex-col sm:items-start"
                      >
                        <div className="flex items-center sm:w-full">
                          <span
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                              completed
                                ? "bg-tangerine-orange text-deep-charcoal"
                                : "bg-stone-100 text-stone-400"
                            } ${
                              current
                                ? "ring-4 ring-orange-100"
                                : ""
                            }`}
                          >
                            {index < currentStage || isDelivered ? (
                              <Check size={18} />
                            ) : (
                              <Icon size={18} />
                            )}
                          </span>

                          {index < STAGES.length - 1 && (
                            <span
                              className={`ml-2 hidden h-0.5 flex-1 sm:block ${
                                index < currentStage
                                  ? "bg-tangerine-orange"
                                  : "bg-stone-200"
                              }`}
                            />
                          )}
                        </div>

                        <div>
                          <p
                            className={`text-xs ${
                              completed
                                ? "font-bold text-stone-900"
                                : "text-stone-400"
                            }`}
                          >
                            {STATUS[step].label}
                          </p>

                          {current && !isDelivered && (
                            <span className="mt-1 inline-block text-[9px] font-bold text-orange-700">
                              CURRENT
                            </span>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4 text-xs text-stone-500">
                <span className="flex items-center gap-2">
                  <RefreshCw size={13} />
                  Automatic status refresh
                </span>

                {lastUpdated && (
                  <span>
                    Updated at{" "}
                    {lastUpdated.toLocaleTimeString("en-IN")}
                  </span>
                )}
              </div>
            </section>
          )}

          <section className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
            <div className="flex items-center gap-3 border-b border-stone-200 p-5">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-orange-700">
                <Store size={22} />
              </span>

              <div>
                <h2 className="font-display text-lg font-extrabold text-stone-900">
                  {tracking.restaurant?.name ?? "Restaurant"}
                </h2>

                <p className="text-xs text-stone-500">
                  {tracking.restaurant?.cuisine} · {tracking.restaurant?.city}
                </p>
              </div>
            </div>

            <ul className="divide-y divide-stone-100">
              {tracking.items.map((item, index) => (
                <li
                  key={`${tracking.orderId}-${index}`}
                  className="flex items-center gap-4 p-5"
                >
                  <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-stone-100">
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.name}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    ) : (
                      <Utensils
                        size={22}
                        className="text-stone-400"
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-bold text-stone-900">
                      {item.name}
                    </h3>

                    <p className="mt-1 text-xs text-stone-500">
                      {item.quantity} × {formatPrice(item.price)}
                    </p>
                  </div>

                  <p className="shrink-0 font-extrabold text-stone-900">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-stone-200 bg-white p-5">
            <div className="flex items-center gap-2">
              <MapPin size={18} className="text-orange-700" />
              <h2 className="font-display font-extrabold text-stone-900">
                Delivery destination
              </h2>
            </div>

            <p className="mt-3 text-sm leading-6 text-stone-600">
              {tracking.deliveryAddress.address}
            </p>

            <p className="text-xs text-stone-500">
              {tracking.deliveryAddress.city}
            </p>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <section className="rounded-2xl border border-stone-200 bg-white p-5">
            <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-stone-900">
              <Clock3 size={18} className="text-orange-600" />
              Delivery estimate
            </h2>

            <p className="mt-3 font-display text-3xl font-extrabold text-stone-900">
              {tracking.estimatedDeliveryMinutes} min
            </p>

            <p className="mt-1 text-xs text-stone-500">
              Estimated delivery time from order confirmation.
            </p>

            <div className="mt-5 flex items-center gap-3 rounded-xl bg-stone-50 p-4">
              <Truck size={22} className="text-orange-600" />
              <div>
                <p className="text-xs font-bold text-stone-800">
                  {STATUS[tracking.status].label}
                </p>
                <p className="mt-1 text-[10px] text-stone-500">
                  {STATUS[tracking.status].description}
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-stone-200 bg-white p-5">
            <h2 className="font-display text-lg font-extrabold text-stone-900">
              Bill summary
            </h2>

            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between text-stone-500">
                <dt>Item subtotal</dt>
                <dd>{formatPrice(tracking.pricing.subtotal)}</dd>
              </div>

              <div className="flex justify-between text-stone-500">
                <dt>Delivery fee</dt>
                <dd>{formatPrice(tracking.pricing.deliveryFee)}</dd>
              </div>

              <div className="flex justify-between text-stone-500">
                <dt>Taxes</dt>
                <dd>{formatPrice(tracking.pricing.tax)}</dd>
              </div>

              <div className="flex items-center justify-between border-t border-dashed border-stone-200 pt-4 font-extrabold text-stone-900">
                <dt>Total</dt>
                <dd className="font-display text-2xl">
                  {formatPrice(tracking.pricing.total)}
                </dd>
              </div>
            </dl>
          </section>

          <Link
            href={`/orders/${tracking.orderId}`}
            className="block rounded-lg border border-stone-200 bg-white px-5 py-4 text-center text-sm font-bold text-stone-700 transition hover:border-orange-400 hover:text-orange-700"
          >
            View order details
          </Link>

          <Link
            href="/"
            className="block rounded-lg bg-tangerine-orange px-5 py-4 text-center text-sm font-extrabold text-deep-charcoal transition hover:bg-orange-600"
          >
            Order more food
          </Link>
        </aside>
      </div>
    </main>
  );
}

export default function OrderTrackingPage() {
  return (
    <Suspense fallback={<Loader />}>
      <OrderTrackingContent />
    </Suspense>
  );
}
