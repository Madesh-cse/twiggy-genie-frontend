"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertTriangle, ArrowLeft, Check, CheckCircle2, Copy, LoaderCircle, MapPin, Package, Store, Utensils, X } from "lucide-react";
import HomeHeader from "@/components/home/HomeHeader";
import { getCurrentUser, type CurrentUser } from "@/services/profile.service";
import { cancelOrder, getOrderById, type Order, type OrderStatus } from "@/services/order.service";

const STAGES: OrderStatus[] = ["PLACED", "ACCEPTED", "PREPARING", "OUT_FOR_DELIVERY", "DELIVERED"];

const STATUS: Record<OrderStatus, { label: string; style: string }> = {
  PLACED: { label: "Order placed", style: "bg-blue-100 text-blue-800" },
  ACCEPTED: { label: "Accepted", style: "bg-indigo-100 text-indigo-800" },
  PREPARING: { label: "Preparing", style: "bg-amber-100 text-amber-800" },
  OUT_FOR_DELIVERY: { label: "Out for delivery", style: "bg-orange-100 text-orange-800" },
  DELIVERED: { label: "Delivered", style: "bg-green-100 text-green-800" },
  CANCELLED: { label: "Cancelled", style: "bg-red-100 text-red-800" },
};

const REASONS = ["Ordered by mistake", "Wrong delivery address", "Want to change items", "Delivery time is too long", "Other"];

const formatPrice = (price: number) => `₹${price.toLocaleString("en-IN")}`;

const formatDate = (date: string) =>
  new Date(date).toLocaleString("en-IN", { day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit" });

function Loader() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-50">
      <LoaderCircle size={32} className="animate-spin text-orange-600" />
    </main>
  );
}

interface CancelOrderModalProps {
  order: Order;
  onClose: () => void;
  onCancelled: (order: Order) => void;
}

function CancelOrderModal({ order, onClose, onCancelled }: CancelOrderModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  const trimmed = note.trim();
  const isOther = selected === "Other";
  const reason = isOther ? trimmed : [selected, trimmed].filter(Boolean).join(": ");
  const isValid = selected !== "" && reason.length >= 3;
  const itemCount = order.items.reduce((total, item) => total + item.quantity, 0);

  const handleConfirm = async () => {
    if (!isValid) return;
    try {
      setSubmitting(true);
      setError("");
      onCancelled(await cancelOrder(order._id, { reason }));
    } catch {
      setError("We couldn't cancel this order. Its status may have changed, so refresh the page and check.");
      setSubmitting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="cancel-order-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!submitting) onClose();
      }}
      className="m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl bg-white p-0 shadow-2xl backdrop:bg-black/60"
    >
      <div className="flex items-start gap-4 border-b border-stone-200 p-6">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
          <AlertTriangle size={22} />
        </span>
        <div className="flex-1">
          <h2 id="cancel-order-title" className="font-display text-lg font-extrabold text-stone-900">
            Cancel order #{order._id.slice(-6).toUpperCase()}
          </h2>
          <p className="mt-1 text-sm text-stone-500">This can’t be undone once confirmed.</p>
        </div>
        <button type="button" onClick={onClose} disabled={submitting} aria-label="Close" className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 disabled:opacity-40">
          <X size={18} />
        </button>
      </div>
      <div className="space-y-5 p-6">
        <div className="flex items-center justify-between rounded-xl bg-stone-50 px-4 py-3">
          <div>
            <p className="text-sm font-bold text-stone-900">{order.restaurant?.name ?? "Restaurant"}</p>
            <p className="text-xs text-stone-500">
              {itemCount} {itemCount === 1 ? "item" : "items"}
            </p>
          </div>
          <p className="font-display text-lg font-extrabold text-stone-900">{formatPrice(order.pricing.total)}</p>
        </div>
        <fieldset disabled={submitting}>
          <legend className="text-sm font-bold text-stone-900">Why are you cancelling?</legend>
          <div className="mt-3 space-y-2">
            {REASONS.map((option) => (
              <label key={option} className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition ${selected === option ? "border-orange-500 bg-orange-50 font-semibold text-stone-900" : "border-stone-200 text-stone-600 hover:border-stone-400"}`}>
                <input type="radio" name="cancel-reason" value={option} checked={selected === option} onChange={() => setSelected(option)} className="accent-orange-500" />
                {option}
              </label>
            ))}
          </div>
        </fieldset>
        {selected && (
          <div>
            <label htmlFor="cancel-note" className="text-sm font-bold text-stone-900">
              {isOther ? "Tell us more (required)" : "Add a note (optional)"}
            </label>
            <textarea
              id="cancel-note"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              rows={3}
              maxLength={200}
              disabled={submitting}
              className="mt-2 w-full resize-none rounded-xl border border-stone-200 px-4 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
            />
            <p className="text-right text-xs text-stone-400">{note.length}/200</p>
          </div>
        )}
        {error && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}
      </div>
      <div className="flex flex-col-reverse gap-3 border-t border-stone-200 bg-stone-50 px-6 py-4 sm:flex-row sm:justify-end">
        <button type="button" onClick={onClose} disabled={submitting} className="rounded-lg border border-stone-300 bg-white px-5 py-3 text-sm font-bold text-stone-700 hover:bg-stone-100 disabled:opacity-50">
          Keep my order
        </button>
        <button type="button" onClick={() => void handleConfirm()} disabled={!isValid || submitting} className="flex items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-3 text-sm font-bold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50">
          {submitting && <LoaderCircle size={15} className="animate-spin" />}
          {submitting ? "Cancelling..." : "Cancel order"}
        </button>
      </div>
    </dialog>
  );
}

function OrderDetailsContent() {
  const { orderId } = useParams<{ orderId: string }>();
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelSuccess, setCancelSuccess] = useState(false);

  useEffect(() => {
    let active = true;
    const loadDetails = async () => {
      try {
        setLoading(true);
        setError("");
        const [currentUser, currentOrder] = await Promise.all([getCurrentUser(), getOrderById(orderId)]);
        if (!active) return;
        setUser(currentUser);
        setOrder(currentOrder);
      } catch {
        if (active) setError("Unable to find this order. It may not exist or may not belong to your account.");
      } finally {
        if (active) setLoading(false);
      }
    };
    if (orderId) void loadDetails();
    return () => {
      active = false;
    };
  }, [orderId]);

  if (loading) return <Loader />;

  if (!user || !order) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-stone-50 px-5 text-center">
        <Package size={40} className="text-orange-600" />
        <h1 className="font-display text-xl font-extrabold text-stone-900">Order not found</h1>
        <p className="max-w-md text-sm text-stone-500">{error || "We couldn't load the requested order."}</p>
        <Link href="/orders" className="rounded-lg bg-tangerine-orange px-5 py-3 text-sm font-bold text-deep-charcoal">
          Back to orders
        </Link>
      </main>
    );
  }

  const stage = STAGES.indexOf(order.status);
  const isCancelled = order.status === "CANCELLED";
  const isActive = !isCancelled && order.status !== "DELIVERED";
  const canCancel = order.status === "PLACED" || order.status === "ACCEPTED";

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(order._id);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <main className="min-h-screen bg-stone-50">
      <HomeHeader user={user} />
      <section className="bg-deep-charcoal text-white">
        <div className="mx-auto max-w-6xl px-5 py-9 lg:px-8">
          <Link href="/orders" className="inline-flex items-center gap-2 text-xs font-semibold text-stone-400 hover:text-orange-400">
            <ArrowLeft size={14} />
            Back to orders
          </Link>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl font-extrabold tracking-tight">Order #{order._id.slice(-6).toUpperCase()}</h1>
              <p className="mt-2 text-sm text-stone-400">{formatDate(order.createdAt)}</p>
              <button type="button" onClick={() => void copyId()} className="mt-2 flex items-center gap-1.5 text-xs text-stone-400 hover:text-orange-400">
                {copied ? <Check size={13} /> : <Copy size={13} />}
                {copied ? "Order ID copied" : "Copy full order ID"}
              </button>
            </div>
            <span className={`rounded-full px-4 py-2 text-xs font-bold ${STATUS[order.status].style}`}>{STATUS[order.status].label}</span>
          </div>
        </div>
      </section>
      <div className="mx-auto grid max-w-6xl items-start gap-6 px-5 py-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:px-8">
        <div className="space-y-5">
          {isCancelled ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
              <p className="flex items-center gap-2 font-bold">
                <X size={18} />
                This order was cancelled.
              </p>
              {order.cancellationReason && <p className="mt-2">Reason: {order.cancellationReason}</p>}
            </div>
          ) : (
            <section className="rounded-2xl border border-stone-200 bg-white p-5">
              <h2 className="font-display font-extrabold text-stone-900">Order progress</h2>
              {isActive && <p className="mt-1 text-xs font-semibold text-orange-800">Estimated delivery time: {order.estimatedDeliveryMinutes} min</p>}
              <ol className="mt-5 flex flex-col gap-4 sm:grid sm:grid-cols-5 sm:gap-2">
                {STAGES.map((step, index) => (
                  <li key={step} aria-current={index === stage ? "step" : undefined} className="flex items-center gap-3 sm:flex-col sm:items-start">
                    <div className="flex items-center sm:w-full">
                      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${index <= stage ? "bg-tangerine-orange text-deep-charcoal" : "bg-stone-100 text-stone-400"}`}>
                        {index < stage || order.status === "DELIVERED" ? <Check size={15} /> : index + 1}
                      </span>
                      {index < STAGES.length - 1 && <span className={`ml-2 hidden h-0.5 flex-1 sm:block ${index < stage ? "bg-tangerine-orange" : "bg-stone-200"}`} />}
                    </div>
                    <span className={`text-xs ${index <= stage ? "font-bold text-stone-900" : "text-stone-400"}`}>{STATUS[step].label}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}
          <section className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
            <div className="flex items-center gap-3 border-b border-stone-200 p-5">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-orange-700">
                <Store size={22} />
              </span>
              <div>
                <h2 className="font-display text-lg font-extrabold text-stone-900">{order.restaurant?.name ?? "Restaurant"}</h2>
                <p className="text-xs text-stone-500">
                  {order.restaurant?.cuisine} · {order.restaurant?.city}
                </p>
              </div>
            </div>
            <ul className="divide-y divide-stone-100">
              {order.items.map((item, index) => (
                <li key={`${order._id}-${index}`} className="flex items-center gap-4 p-5">
                  <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-stone-100">
                    {item.imageUrl ? <Image src={item.imageUrl} alt={item.name} fill sizes="80px" className="object-cover" /> : <Utensils size={22} className="text-stone-400" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-bold text-stone-900">{item.name}</h3>
                    <p className="mt-1 text-xs text-stone-500">
                      {item.quantity} × {formatPrice(item.price)}
                    </p>
                  </div>
                  <p className="shrink-0 font-extrabold text-stone-900">{formatPrice(item.price * item.quantity)}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <aside className="space-y-4 lg:sticky lg:top-24">
          <section className="rounded-2xl border border-stone-200 bg-white p-5">
            <h2 className="font-display text-lg font-extrabold text-stone-900">Bill summary</h2>
            <dl className="mt-4 space-y-3 text-sm">
              {[
                { label: "Item subtotal", value: order.pricing.subtotal },
                { label: "Delivery fee", value: order.pricing.deliveryFee },
                { label: "Taxes", value: order.pricing.tax },
              ].map((row) => (
                <div key={row.label} className="flex justify-between text-stone-500">
                  <dt>{row.label}</dt>
                  <dd>{formatPrice(row.value)}</dd>
                </div>
              ))}
              <div className="flex items-center justify-between border-t border-dashed border-stone-200 pt-4 font-extrabold text-stone-900">
                <dt>Total</dt>
                <dd className="font-display text-2xl">{formatPrice(order.pricing.total)}</dd>
              </div>
            </dl>
          </section>
          <section className="rounded-2xl border border-stone-200 bg-white p-5">
            <h2 className="flex items-center gap-2 text-sm font-bold text-stone-900">
              <MapPin size={16} className="text-orange-700" />
              Delivery address
            </h2>
            <p className="mt-2 text-sm leading-6 text-stone-600">
              {order.deliveryAddress.address}, {order.deliveryAddress.city}
            </p>
          </section>
          {isActive && (
            <Link href={`/orders/${order._id}/track`} className="flex items-center justify-center gap-2 rounded-lg bg-tangerine-orange px-5 py-4 text-sm font-extrabold text-deep-charcoal hover:bg-orange-600">
              <Package size={17} />
              Track your order
            </Link>
          )}
          {canCancel && (
            <button type="button" onClick={() => setShowCancelModal(true)} className="w-full rounded-lg border border-red-200 bg-white px-5 py-3 text-sm font-bold text-red-600 hover:border-red-400 hover:bg-red-50">
              Cancel order
            </button>
          )}
          {order.status === "DELIVERED" && (
            <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-semibold text-green-800">
              <CheckCircle2 size={19} />
              Your order was delivered.
            </div>
          )}
          <Link href="/" className="block rounded-lg border border-stone-200 bg-white px-5 py-3 text-center text-sm font-bold text-stone-700 hover:border-orange-400">
            Order more food
          </Link>
        </aside>
      </div>
      {showCancelModal && (
        <CancelOrderModal
          order={order}
          onClose={() => setShowCancelModal(false)}
          onCancelled={(updatedOrder) => {
            setOrder(updatedOrder);
            setShowCancelModal(false);
            setCancelSuccess(true);
          }}
        />
      )}
      {cancelSuccess && (
        <div role="status" className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-xl border border-green-200 bg-white p-4 shadow-xl">
          <CheckCircle2 size={20} className="shrink-0 text-green-600" />
          <p className="text-sm font-semibold text-stone-800">Order cancelled successfully.</p>
          <button type="button" onClick={() => setCancelSuccess(false)} aria-label="Dismiss notification" className="ml-2 text-stone-400 hover:text-stone-700">
            <X size={17} />
          </button>
        </div>
      )}
    </main>
  );
}

export default function OrderDetailsPage() {
  return (
    <Suspense fallback={<Loader />}>
      <OrderDetailsContent />
    </Suspense>
  );
}