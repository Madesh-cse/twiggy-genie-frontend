
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  MapPin,
  ShoppingBag,
  Clock,
  ShieldCheck,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import HomeHeader from "@/components/home/HomeHeader";
import {
  getCurrentUser,
  type CurrentUser,
} from "@/services/profile.service";
import {
  previewOrder,
  placeOrder,
  type OrderPreview,
} from "@/services/order.service";

export default function CheckoutPage() {
  const router = useRouter();

  const [user, setUser] = useState<CurrentUser | null>(null);
  const [address, setAddress] = useState("");
  const [preview, setPreview] = useState<OrderPreview | null>(null);

  const [loading, setLoading] = useState(true);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [confirmHighValue, setConfirmHighValue] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadCheckout = async () => {
      try {
        const currentUser = await getCurrentUser();

        setUser(currentUser);
        setAddress(currentUser.profile.address || "");
      } catch {
        setError("Unable to load your checkout details. Please log in again.");
      } finally {
        setLoading(false);
      }
    };

    void loadCheckout();
  }, []);

  const handlePreview = async () => {
    if (address.trim().length < 5) {
      setError("Please enter a valid delivery address.");
      return;
    }

    setPreviewLoading(true);
    setError("");
    setSuccess("");
    setPreview(null);
    setConfirmHighValue(false);

    try {
      const result = await previewOrder({
        deliveryAddress: address.trim(),
      });

      setPreview(result);
    } catch (err: unknown) {
      const message =
        typeof err === "object" &&
        err !== null &&
        "response" in err &&
        typeof err.response === "object" &&
        err.response !== null &&
        "data" in err.response &&
        typeof err.response.data === "object" &&
        err.response.data !== null &&
        "message" in err.response.data &&
        typeof err.response.data.message === "string"
          ? err.response.data.message
          : "Unable to generate your order preview.";

      setError(message);
    } finally {
      setPreviewLoading(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (!preview) return;

    if (
      preview.requiresAdditionalConfirmation &&
      !confirmHighValue
    ) {
      setError("Please confirm this high-value order before proceeding.");
      return;
    }

    setPlacingOrder(true);
    setError("");

    try {
      const order = await placeOrder({
        confirmationId: preview.confirmationId,
        confirmHighValue,
        deliveryAddress: address.trim(),
      });

      setSuccess("Your order has been placed successfully!");

      router.replace(`/orders/${order._id}`);
    } catch (err: unknown) {
      const message =
        typeof err === "object" &&
        err !== null &&
        "response" in err &&
        typeof err.response === "object" &&
        err.response !== null &&
        "data" in err.response &&
        typeof err.response.data === "object" &&
        err.response.data !== null &&
        "message" in err.response.data &&
        typeof err.response.data.message === "string"
          ? err.response.data.message
          : "Unable to place your order. Please preview your order again.";

      setError(message);
      setPreview(null);
    } finally {
      setPlacingOrder(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#faf9f6] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-[#faf9f6] flex flex-col items-center justify-center px-5">
        <AlertCircle className="h-10 w-10 text-orange-500 mb-4" />
        <h1 className="text-xl font-bold text-gray-900">
          Unable to load checkout
        </h1>
        <p className="text-sm text-gray-500 mt-2">
          Please log in to continue with your order.
        </p>
        <Link
          href="/login"
          className="mt-5 rounded-xl bg-orange-500 px-6 py-3 text-white font-semibold"
        >
          Login
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#faf9f6]">
      <HomeHeader user={user} />

      <div className="max-w-6xl mx-auto px-5 py-8 lg:py-12">
        <Link
          href="/cart"
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-orange-600"
        >
          <ArrowLeft size={16} />
          Back to cart
        </Link>

        <div className="mt-6 mb-9">
          <p className="text-sm font-semibold text-orange-600">
            ALMOST THERE
          </p>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mt-2">
            Complete your order
          </h1>
          <p className="text-gray-500 mt-2">
            Confirm your delivery details and review your order.
          </p>
        </div>

        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="shrink-0 mt-0.5" />
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <CheckCircle2 size={19} />
            {success}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_390px] gap-8">
          <section className="space-y-6">
            <div className="rounded-2xl border border-gray-200 bg-white p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                  <MapPin size={21} />
                </div>
                <div>
                  <h2 className="font-bold text-gray-900">
                    Delivery address
                  </h2>
                  <p className="text-xs text-gray-500 mt-1">
                    Where should we deliver your food?
                  </p>
                </div>
              </div>

              <label
                htmlFor="deliveryAddress"
                className="text-sm font-medium text-gray-700"
              >
                Full delivery address
              </label>

              <textarea
                id="deliveryAddress"
                value={address}
                onChange={(event) => {
                  setAddress(event.target.value);
                  setPreview(null);
                  setConfirmHighValue(false);
                  setError("");
                }}
                rows={3}
                maxLength={300}
                placeholder="Enter your complete delivery address"
                className="mt-2 w-full rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-800 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
              />

              <button
                onClick={handlePreview}
                disabled={previewLoading || address.trim().length < 5}
                className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {previewLoading ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Reviewing order...
                  </>
                ) : (
                  "Review order"
                )}
              </button>
            </div>

            {preview && (
              <>
                <div className="rounded-2xl border border-gray-200 bg-white p-6">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                      <ShoppingBag size={21} />
                    </div>
                    <div>
                      <h2 className="font-bold text-gray-900">
                        Order summary
                      </h2>
                      <p className="text-xs text-gray-500 mt-1">
                        {preview.restaurant.name} · {preview.restaurant.cuisine}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {preview.items.map((item, index) => (
                      <div
                        key={`${item.dish}-${index}`}
                        className="flex items-center justify-between gap-4 border-b border-gray-100 pb-4 last:border-0 last:pb-0"
                      >
                        <div>
                          <p className="font-medium text-sm text-gray-900">
                            {item.name}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            Quantity: {item.quantity}
                          </p>
                        </div>
                        <p className="font-semibold text-sm text-gray-900">
                          ₹{(item.price * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-gray-200 bg-white p-6">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                      <Clock size={21} />
                    </div>
                    <div>
                      <h2 className="font-bold text-gray-900">
                        Delivery estimate
                      </h2>
                      <p className="text-sm text-gray-500 mt-1">
                        Approximately {preview.estimatedDeliveryMinutes} minutes
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 rounded-xl bg-gray-50 p-4">
                    <p className="text-xs text-gray-500">
                      Delivering to
                    </p>
                    <p className="mt-1 text-sm font-medium text-gray-800">
                      {preview.deliveryAddress.address},{" "}
                      {preview.deliveryAddress.city}
                    </p>
                  </div>
                </div>
              </>
            )}
          </section>

          <aside>
            <div className="sticky top-24 rounded-2xl border border-gray-200 bg-white p-6">
              <h2 className="text-lg font-bold text-gray-900">
                Bill details
              </h2>

              {preview ? (
                <>
                  <div className="mt-6 space-y-4 text-sm">
                    <div className="flex justify-between text-gray-600">
                      <span>Item total</span>
                      <span>₹{preview.pricing.subtotal.toFixed(2)}</span>
                    </div>

                    <div className="flex justify-between text-gray-600">
                      <span>Delivery fee</span>
                      <span>₹{preview.pricing.deliveryFee.toFixed(2)}</span>
                    </div>

                    <div className="flex justify-between text-gray-600">
                      <span>Taxes</span>
                      <span>₹{preview.pricing.tax.toFixed(2)}</span>
                    </div>

                    <div className="border-t border-dashed border-gray-200 pt-4 flex justify-between font-bold text-gray-900 text-base">
                      <span>Total payable</span>
                      <span>₹{preview.pricing.total.toFixed(2)}</span>
                    </div>
                  </div>

                  {preview.requiresAdditionalConfirmation && (
                    <label className="mt-5 flex items-start gap-3 rounded-xl border border-orange-200 bg-orange-50 p-4 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={confirmHighValue}
                        onChange={(event) =>
                          setConfirmHighValue(event.target.checked)
                        }
                        className="mt-1 accent-orange-500"
                      />
                      <span className="text-xs leading-5 text-orange-900">
                        I understand that this order exceeds ₹2,000 and
                        explicitly confirm placing it.
                      </span>
                    </label>
                  )}

                  <button
                    onClick={handlePlaceOrder}
                    disabled={
                      placingOrder ||
                      (preview.requiresAdditionalConfirmation &&
                        !confirmHighValue)
                    }
                    className="mt-6 w-full flex items-center justify-center gap-2 rounded-xl bg-orange-500 py-4 text-sm font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {placingOrder ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        Placing order...
                      </>
                    ) : (
                      "Place order"
                    )}
                  </button>

                  <p className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-500">
                    <ShieldCheck size={15} />
                    Secure order confirmation
                  </p>

                  <p className="mt-3 text-center text-xs text-gray-400">
                    {preview.message}
                  </p>
                </>
              ) : (
                <div className="py-8 text-center">
                  <ShoppingBag className="mx-auto text-gray-300" size={34} />
                  <p className="mt-3 text-sm text-gray-500">
                    Review your order to see the final bill.
                  </p>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
