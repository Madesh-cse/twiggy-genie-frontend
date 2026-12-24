
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  MapPin,
  ShoppingBag,
  Clock3,
  ShieldCheck,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Utensils,
  Truck,
  Receipt,
  Sparkles,
  ChevronRight,
  Navigation,
  PackageCheck,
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

const formatPrice = (amount: number) => `₹${amount.toFixed(2)}`;

const getErrorMessage = (err: unknown, fallback: string) => {
  if (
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
  ) {
    return err.response.data.message;
  }

  return fallback;
};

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
      setError(
        getErrorMessage(err, "Unable to generate your order preview.")
      );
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
      setError(
        getErrorMessage(
          err,
          "Unable to place your order. Please preview your order again."
        )
      );
      setPreview(null);
      setConfirmHighValue(false);
    } finally {
      setPlacingOrder(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#faf9f6]">
        <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
      </main>
    );
  }

  if (!user) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#faf9f6] px-5">
        <div className="rounded-3xl border border-gray-200 bg-white p-9 text-center shadow-sm">
          <AlertCircle className="mx-auto h-11 w-11 text-orange-500" />
          <h1 className="mt-4 text-xl font-bold text-gray-900">
            Unable to load checkout
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Please log in to continue with your order.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-flex rounded-xl bg-orange-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-orange-600"
          >
            Login
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#faf9f6] text-gray-900">
      <HomeHeader user={user} />

      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8 lg:py-10">
        <Link
          href="/cart"
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-orange-600"
        >
          <ArrowLeft size={16} />
          Back to cart
        </Link>

        <div className="mb-8 mt-7 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-600">
              Almost there
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              Complete your order<span className="text-orange-500">.</span>
            </h1>
            <p className="mt-2 text-sm text-gray-500 sm:text-base">
              One last step before your favourite food arrives.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start rounded-full border border-orange-100 bg-orange-50 px-4 py-2 sm:self-auto">
            <ShieldCheck size={17} className="text-orange-600" />
            <span className="text-xs font-semibold text-orange-800">
              Secure checkout
            </span>
          </div>
        </div>

        <div className="mb-8 grid grid-cols-3 gap-2 sm:gap-4">
          {[
            { number: "01", label: "Your cart", complete: true },
            { number: "02", label: "Checkout", complete: false },
            { number: "03", label: "Confirmation", complete: false },
          ].map((step) => (
            <div key={step.number} className="flex items-center gap-2 sm:gap-3">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                  step.complete
                    ? "bg-orange-500 text-white"
                    : step.number === "02"
                      ? "bg-orange-100 text-orange-700"
                      : "bg-gray-100 text-gray-400"
                }`}
              >
                {step.number}
              </div>
              <div className="min-w-0 flex-1">
                <p
                  className={`truncate text-xs font-semibold sm:text-sm ${
                    step.number === "02"
                      ? "text-orange-700"
                      : step.complete
                        ? "text-gray-800"
                        : "text-gray-400"
                  }`}
                >
                  {step.label}
                </p>
                <div className="mt-1 h-1 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className={`h-full rounded-full ${
                      step.number === "03"
                        ? "w-0"
                        : step.number === "02"
                          ? "w-1/2 bg-orange-400"
                          : "w-full bg-orange-500"
                    }`}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-center gap-3 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <CheckCircle2 size={19} />
            {success}
          </div>
        )}

        <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[1fr_380px]">
          <section className="space-y-6">
            <div className="rounded-3xl border border-gray-200/80 bg-white p-5 shadow-sm sm:p-7">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
                  <MapPin size={23} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    Delivery address
                  </h2>
                  <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                    Choose where your order should arrive.
                  </p>
                </div>
              </div>

              <div className="mt-7">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label
                    htmlFor="deliveryAddress"
                    className="text-sm font-semibold text-gray-700"
                  >
                    Full delivery address
                  </label>
                  <span className="text-xs text-gray-400">
                    {address.length}/300
                  </span>
                </div>

                <div className="relative">
                  <Navigation
                    size={17}
                    className="absolute left-4 top-4 text-gray-400"
                  />
                  <textarea
                    id="deliveryAddress"
                    value={address}
                    onChange={(event) => {
                      setAddress(event.target.value);
                      setPreview(null);
                      setConfirmHighValue(false);
                      setError("");
                    }}
                    rows={4}
                    maxLength={300}
                    placeholder="House / Flat number, street, area, landmark..."
                    className="w-full resize-none rounded-2xl border border-gray-200 bg-[#faf9f6] py-4 pl-11 pr-4 text-sm leading-6 text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-50"
                  />
                </div>

                <p className="mt-2 text-xs text-gray-400">
                  Include your street, area and a nearby landmark.
                </p>

                <button
                  onClick={handlePreview}
                  disabled={previewLoading || address.trim().length < 5}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3.5 text-sm font-bold text-white shadow-md shadow-orange-500/10 transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                >
                  {previewLoading ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Reviewing order...
                    </>
                  ) : (
                    <>
                      Review order
                      <ChevronRight size={17} />
                    </>
                  )}
                </button>
              </div>
            </div>

            {preview ? (
              <>
                <div className="rounded-3xl border border-gray-200/80 bg-white p-5 shadow-sm sm:p-7">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
                        <ShoppingBag size={22} />
                      </div>
                      <div>
                        <h2 className="text-lg font-bold text-gray-900">
                          Order summary
                        </h2>
                        <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                          {preview.restaurant.name} · {preview.restaurant.cuisine}
                        </p>
                      </div>
                    </div>

                    <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                      <CheckCircle2 size={13} className="mr-1 inline" />
                      Reviewed
                    </span>
                  </div>

                  <div className="mt-7 divide-y divide-gray-100">
                    {preview.items.map((item, index) => (
                      <div
                        key={`${item.dish}-${index}`}
                        className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
                            <Utensils size={19} />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-gray-900">
                              {item.name}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                              {formatPrice(item.price)} × {item.quantity}
                            </p>
                          </div>
                        </div>

                        <p className="shrink-0 text-sm font-bold text-gray-900">
                          {formatPrice(item.price * item.quantity)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-3xl border border-gray-200/80 bg-white p-5 shadow-sm sm:p-7">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
                      <Truck size={22} />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-gray-900">
                        Delivery estimate
                      </h2>
                      <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                        Your estimated arrival time.
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between rounded-2xl bg-[#faf9f6] p-5">
                    <div>
                      <p className="text-xs font-medium text-gray-500">
                        Estimated delivery
                      </p>
                      <p className="mt-1 text-2xl font-extrabold text-gray-900">
                        {preview.estimatedDeliveryMinutes}{" "}
                        <span className="text-sm font-semibold text-gray-500">
                          minutes
                        </span>
                      </p>
                    </div>
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-orange-500 shadow-sm">
                      <Clock3 size={23} />
                    </div>
                  </div>

                  <div className="mt-4 rounded-2xl border border-gray-100 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                      Delivering to
                    </p>
                    <p className="mt-2 text-sm font-semibold leading-6 text-gray-800">
                      {preview.deliveryAddress.address},{" "}
                      {preview.deliveryAddress.city}
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <div className="rounded-3xl border border-dashed border-gray-300 bg-white px-6 py-12 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
                  <PackageCheck size={28} />
                </div>
                <h3 className="mt-5 font-bold text-gray-900">
                  Your order summary will appear here
                </h3>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
                  Add your delivery address and review your order to see
                  the final items, delivery estimate and total amount.
                </p>
              </div>
            )}
          </section>

          <aside className="lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-3xl border border-gray-200/80 bg-white shadow-sm">
              <div className="border-b border-gray-100 px-6 py-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                    <Receipt size={20} />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">
                      Bill details
                    </h2>
                    <p className="mt-1 text-xs text-gray-500">
                      Your order payment summary
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-6">
                {preview ? (
                  <>
                    <div className="space-y-4 text-sm">
                      <div className="flex justify-between text-gray-500">
                        <span>Item total</span>
                        <span className="font-semibold text-gray-800">
                          {formatPrice(preview.pricing.subtotal)}
                        </span>
                      </div>

                      <div className="flex justify-between text-gray-500">
                        <span>Delivery fee</span>
                        <span className="font-semibold text-gray-800">
                          {formatPrice(preview.pricing.deliveryFee)}
                        </span>
                      </div>

                      <div className="flex justify-between text-gray-500">
                        <span>Taxes</span>
                        <span className="font-semibold text-gray-800">
                          {formatPrice(preview.pricing.tax)}
                        </span>
                      </div>

                      <div className="border-t border-dashed border-gray-200 pt-5">
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-bold text-gray-900">
                            Total payable
                          </span>
                          <span className="text-2xl font-extrabold text-orange-600">
                            {formatPrice(preview.pricing.total)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {preview.requiresAdditionalConfirmation && (
                      <label className="mt-6 flex cursor-pointer items-start gap-3 rounded-2xl border border-orange-200 bg-orange-50 p-4">
                        <input
                          type="checkbox"
                          checked={confirmHighValue}
                          onChange={(event) =>
                            setConfirmHighValue(event.target.checked)
                          }
                          className="mt-1 h-4 w-4 accent-orange-500"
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
                      className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 py-4 text-sm font-bold text-white shadow-md shadow-orange-500/10 transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {placingOrder ? (
                        <>
                          <Loader2 size={18} className="animate-spin" />
                          Placing order...
                        </>
                      ) : (
                        <>
                          Place order
                          <ChevronRight size={18} />
                        </>
                      )}
                    </button>

                    <p className="mt-4 text-center text-xs leading-5 text-gray-400">
                      {preview.message}
                    </p>
                  </>
                ) : (
                  <div className="py-7 text-center">
                    <ShoppingBag
                      size={32}
                      className="mx-auto text-gray-300"
                    />
                    <p className="mt-3 text-sm font-semibold text-gray-700">
                      No order preview yet
                    </p>
                    <p className="mt-2 text-xs leading-5 text-gray-400">
                      Review your order to calculate your final bill.
                    </p>
                  </div>
                )}

                <div className="mt-6 border-t border-gray-100 pt-5">
                  <div className="flex items-center justify-center gap-2 text-xs font-semibold text-gray-500">
                    <ShieldCheck size={15} className="text-green-600" />
                    Secure order confirmation
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-orange-100 bg-orange-50/70 p-4">
              <div className="flex items-start gap-3">
                <Sparkles
                  size={18}
                  className="mt-0.5 shrink-0 text-orange-500"
                />
                <div>
                  <p className="text-sm font-bold text-gray-900">
                    Powered by Genie AI
                  </p>
                  <p className="mt-1 text-xs leading-5 text-gray-600">
                    Your food preferences and restrictions are checked
                    before your order is confirmed.
                  </p>
                </div>
              </div>
            </div>

            <Link
              href="/cart"
              className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white py-3 text-sm font-semibold text-gray-600 transition hover:border-orange-200 hover:text-orange-600"
            >
              <ArrowLeft size={16} />
              Return to cart
            </Link>
          </aside>
        </div>
      </div>
    </main>
  );
}
