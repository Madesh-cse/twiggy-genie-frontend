"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, LoaderCircle, ShoppingBag, Utensils } from "lucide-react";
import HomeHeader from "@/components/home/HomeHeader";
import { getCurrentUser, type CurrentUser } from "@/services/profile.service";
import { getOrderHistory, type Order, type OrderPagination, type OrderStatus } from "@/services/order.service";

const STAGES: OrderStatus[] = ["PLACED", "ACCEPTED", "PREPARING", "OUT_FOR_DELIVERY", "DELIVERED"];

const STATUS: Record<OrderStatus, { label: string; style: string }> = {
  PLACED: { label: "Placed", style: "bg-blue-100 text-blue-800" },
  ACCEPTED: { label: "Accepted", style: "bg-indigo-100 text-indigo-800" },
  PREPARING: { label: "Preparing", style: "bg-amber-100 text-amber-800" },
  OUT_FOR_DELIVERY: { label: "Out for delivery", style: "bg-orange-100 text-orange-800" },
  DELIVERED: { label: "Delivered", style: "bg-green-100 text-green-800" },
  CANCELLED: { label: "Cancelled", style: "bg-red-100 text-red-800" },
};

const formatPrice = (price: number) => `₹${price.toLocaleString("en-IN")}`;

const formatDate = (date: string) =>
  new Date(date).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

export default function OrdersPage() {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [pagination, setPagination] = useState<OrderPagination | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = useCallback(async (pageNumber: number) => {
    try {
      setLoading(true);
      setError("");
      const [currentUser, response] = await Promise.all([getCurrentUser(), getOrderHistory(pageNumber, 10)]);
      setUser(currentUser);
      setOrders(response.data);
      setPagination(response.pagination);
    } catch {
      setError("Unable to load your orders. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOrders(page);
  }, [page, loadOrders]);

  if (loading && !user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-stone-50">
        <LoaderCircle size={32} className="animate-spin text-orange-600" />
      </main>
    );
  }

  if (!user) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-stone-50 px-5">
        <p className="text-sm text-stone-600">{error}</p>
        <Link href="/login" className="rounded-lg bg-tangerine-orange px-5 py-3 text-sm font-bold text-deep-charcoal">
          Go to login
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-stone-50">
      <HomeHeader user={user} />
      <section className="bg-deep-charcoal text-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-end justify-between gap-6 px-5 py-10 lg:px-8">
          <div>
            <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">My orders</h1>
            <p className="mt-2 text-sm text-stone-400">Track active deliveries and review past meals.</p>
          </div>
          <p className="text-sm text-stone-400">
            <span className="mr-2 font-display text-3xl font-extrabold text-orange-400">{pagination?.totalOrders ?? 0}</span>
            total orders
          </p>
        </div>
      </section>
      <div className="mx-auto max-w-5xl px-5 py-8 lg:px-8">
        {error && (
          <div role="alert" className="mb-5 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
            <button type="button" onClick={() => void loadOrders(page)} className="font-bold underline">
              Retry
            </button>
          </div>
        )}
        {loading ? (
          <div className="flex min-h-60 items-center justify-center">
            <LoaderCircle size={30} className="animate-spin text-orange-600" />
          </div>
        ) : orders.length === 0 ? (
          !error && (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-20 text-center">
              <ShoppingBag size={36} className="mx-auto text-orange-600" />
              <h2 className="mt-5 font-display text-xl font-extrabold text-stone-900">No orders yet</h2>
              <p className="mt-2 text-sm text-stone-500">Your first order will appear here.</p>
              <Link href="/" className="mt-6 inline-flex rounded-lg bg-tangerine-orange px-6 py-3 text-sm font-bold text-deep-charcoal hover:bg-orange-600">
                Discover restaurants
              </Link>
            </div>
          )
        ) : (
          <div className="space-y-5">
            {orders.map((order) => {
              const stage = STAGES.indexOf(order.status);
              const isActive = order.status !== "DELIVERED" && order.status !== "CANCELLED";
              return (
                <article key={order._id} className="overflow-hidden rounded-2xl border border-stone-200 bg-white transition hover:shadow-md">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 px-5 py-4">
                    <div>
                      <h2 className="font-display text-lg font-extrabold text-stone-900">{order.restaurant?.name ?? "Restaurant"}</h2>
                      <p className="text-xs text-stone-500">
                        {order.restaurant?.city ?? order.deliveryAddress.city} · {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${STATUS[order.status].style}`}>
                      {STATUS[order.status].label}
                    </span>
                  </div>
                  {isActive && (
                    <div className="border-b border-stone-100 px-5 py-4">
                      <ol className="grid grid-cols-5 gap-1.5">
                        {STAGES.map((step, index) => (
                          <li key={step} aria-current={index === stage ? "step" : undefined}>
                            <div className={`h-1.5 rounded-full ${index <= stage ? "bg-tangerine-orange" : "bg-stone-200"}`} />
                            <p className={`mt-2 hidden text-xs sm:block ${index === stage ? "font-bold text-stone-900" : "text-stone-400"}`}>
                              {STATUS[step].label}
                            </p>
                          </li>
                        ))}
                      </ol>
                      <p className="mt-2 text-xs font-semibold text-orange-800">Estimated delivery time: {order.estimatedDeliveryMinutes} min</p>
                    </div>
                  )}
                  <div className="flex gap-4 p-5">
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-stone-100">
                      {order.items[0]?.imageUrl ? (
                        <Image src={order.items[0].imageUrl} alt={order.items[0].name} width={80} height={80} className="h-full w-full object-cover" />
                      ) : (
                        <Utensils size={22} className="text-stone-400" />
                      )}
                    </div>
                    <ul className="min-w-0 flex-1 space-y-1 text-sm text-stone-700">
                      {order.items.slice(0, 3).map((item, index) => (
                        <li key={`${order._id}-${index}`} className="truncate">
                          <span className="font-bold text-stone-900">{item.quantity} ×</span> {item.name}
                        </li>
                      ))}
                      {order.items.length > 3 && <li className="text-xs text-stone-500">+{order.items.length - 3} more items</li>}
                    </ul>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 bg-stone-50 px-5 py-3">
                    <p className="text-sm text-stone-500">
                      Total <span className="ml-1 text-lg font-extrabold text-stone-900">{formatPrice(order.pricing.total)}</span>
                    </p>
                    <div className="flex gap-2">
                      <Link href={`/orders/${order._id}`} className="rounded-lg border border-stone-200 bg-white px-4 py-2.5 text-xs font-bold text-stone-700 hover:border-orange-400">
                        View details
                      </Link>
                      {isActive && (
                        <Link href={`/orders/${order._id}/track`} className="flex items-center gap-1.5 rounded-lg bg-tangerine-orange px-4 py-2.5 text-xs font-extrabold text-deep-charcoal hover:bg-orange-600">
                          Track order
                          <ArrowRight size={14} />
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
        {pagination && pagination.totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-4">
            <button
              type="button"
              disabled={!pagination.hasPreviousPage || loading}
              onClick={() => setPage((current) => current - 1)}
              className="flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-4 py-2.5 text-xs font-bold text-stone-700 disabled:opacity-40"
            >
              <ChevronLeft size={15} />
              Previous
            </button>
            <span className="text-xs font-semibold text-stone-600">
              Page {pagination.currentPage} of {pagination.totalPages}
            </span>
            <button
              type="button"
              disabled={!pagination.hasNextPage || loading}
              onClick={() => setPage((current) => current + 1)}
              className="flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-4 py-2.5 text-xs font-bold text-stone-700 disabled:opacity-40"
            >
              Next
              <ChevronRight size={15} />
            </button>
          </div>
        )}
      </div>
    </main>
  );
}