
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import axios from "axios";
import { Check, Loader2, Star, ShoppingBag, X } from "lucide-react";
import {
  addDishToCart,
  getTrendingDishes,
  type TrendingDish,
} from "@/services/dish.service";
import { switchRestaurantAndAddItem } from "@/services/cart.service";
import type { Restaurant } from "@/services/restaurant.service";
import type { UserProfile } from "@/services/profile.service";

interface TrendingDishesProps {
  restaurants: Restaurant[];
  profile: UserProfile;
}

export default function TrendingDishes({
  restaurants,
  profile,
}: TrendingDishesProps) {
  const [dishes, setDishes] = useState<TrendingDish[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [addedIds, setAddedIds] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [pendingDishId, setPendingDishId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadDishes = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getTrendingDishes(restaurants, profile);

        if (active) setDishes(result);
      } catch {
        if (active) setError("Unable to load trending dishes right now.");
      } finally {
        if (active) setLoading(false);
      }
    };

    if (restaurants.length > 0) {
      void loadDishes();
    } else {
      setLoading(false);
      setDishes([]);
    }

    return () => {
      active = false;
    };
  }, [restaurants, profile]);

  const markAdded = (dishId: string) => {
    setAddedIds((current) =>
      current.includes(dishId) ? current : [...current, dishId]
    );
  };

  const handleAddToCart = async (dishId: string) => {
    try {
      setAddingId(dishId);
      setError("");

      await addDishToCart(dishId);
      markAdded(dishId);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 409) {
        setPendingDishId(dishId);
      } else {
        setError("Could not add this dish. Please try again.");
      }
    } finally {
      setAddingId(null);
    }
  };

  const confirmRestaurantSwitch = async () => {
    if (!pendingDishId) return;

    const dishId = pendingDishId;

    try {
      setAddingId(dishId);
      setError("");

      await switchRestaurantAndAddItem(dishId);
      markAdded(dishId);
      setPendingDishId(null);
    } catch {
      setError("Unable to switch restaurants and add this dish.");
    } finally {
      setAddingId(null);
    }
  };

  return (
    <section className="py-6">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-deep-charcoal">
            Trending dishes
          </h2>
          <p className="mt-1 text-sm text-stone-500">
            Popular plates across {profile.city}.
          </p>
        </div>

        <Link
          href="/dishes"
          className="shrink-0 text-sm font-bold text-orange-900 hover:underline"
        >
          View all dishes
        </Link>
      </div>

      {error && (
        <p role="alert" className="mb-4 text-sm text-red-600">
          {error}
        </p>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="animate-spin text-orange-500" size={28} />
        </div>
      ) : dishes.length === 0 ? (
        <p className="rounded-2xl border border-stone-200 bg-white p-8 text-center text-stone-500">
          No matching dishes found. Try exploring other restaurants.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {dishes.map((dish) => {
            const isAdding = addingId === dish._id;
            const isAdded = addedIds.includes(dish._id);
            const isNonVeg = dish.vegType === "nonveg";
            const isEgg = dish.vegType === "egg";

            const markBorder = isNonVeg
              ? "border-red-600"
              : isEgg
                ? "border-amber-600"
                : "border-green-700";

            const markDot = isNonVeg
              ? "bg-red-600"
              : isEgg
                ? "bg-amber-600"
                : "bg-green-700";

            return (
              <article
                key={dish._id}
                className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:shadow-md"
              >
                <div className="relative aspect-4/3 bg-stone-100">
                  {dish.imageUrl && (
                    <Image
                      src={dish.imageUrl}
                      alt={dish.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover"
                    />
                  )}
                </div>

                <div className="flex-1 p-4">
                  <div className="flex items-start gap-2">
                    <span
                      role="img"
                      aria-label={isNonVeg ? "Non-veg" : isEgg ? "Egg" : "Veg"}
                      className={`mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${markBorder}`}
                    >
                      <span className={`h-2 w-2 rounded-full ${markDot}`} />
                    </span>

                    <div className="min-w-0 flex-1">
                      <h3 className="font-display font-bold leading-snug text-deep-charcoal">
                        {dish.name}
                      </h3>
                      <p className="truncate text-xs text-stone-500">
                        {dish.restaurantName}
                      </p>
                    </div>

                    <span className="shrink-0 text-sm font-bold text-deep-charcoal">
                      ₹{dish.price}
                    </span>
                  </div>

                  <p className="mt-3 text-xs leading-5 text-stone-500">
                    {dish.restaurantCuisine} · {dish.prepMinutes} min
                    preparation · Spice level {dish.spiceLevel}/5
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-stone-200 px-4 py-3">
                  <span className="flex items-center gap-1 text-xs font-bold text-stone-800">
                    <Star size={13} className="text-amber-700" />
                    {dish.rating.toFixed(1)}
                  </span>

                  <button
                    type="button"
                    onClick={() => void handleAddToCart(dish._id)}
                    disabled={isAdding || isAdded}
                    className="flex items-center gap-1.5 rounded-lg bg-tangerine-orange px-4 py-2 text-xs font-bold text-deep-charcoal transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {isAdding && <Loader2 size={13} className="animate-spin" />}
                    {isAdded && <Check size={13} />}
                    {isAdding ? "Adding" : isAdded ? "Added" : "Add"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {pendingDishId && (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="trending-switch-title"
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"
          >
            <div className="mb-5 flex items-start justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
                <ShoppingBag size={23} />
              </div>

              <button
                type="button"
                onClick={() => setPendingDishId(null)}
                aria-label="Close dialog"
                className="rounded-lg p-2 text-stone-400 hover:bg-stone-100"
              >
                <X size={18} />
              </button>
            </div>

            <h3
              id="trending-switch-title"
              className="font-display text-xl font-extrabold text-stone-900"
            >
              Switch restaurant?
            </h3>

            <p className="mt-3 text-sm leading-6 text-stone-500">
              Your cart already contains dishes from another restaurant.
              Continuing will clear your current cart and add this dish
              instead.
            </p>

            <div className="mt-7 flex gap-3">
              <button
                type="button"
                onClick={() => setPendingDishId(null)}
                disabled={addingId !== null}
                className="flex-1 rounded-xl border border-stone-200 px-4 py-3 text-sm font-bold text-stone-700 hover:bg-stone-50"
              >
                Keep current cart
              </button>

              <button
                type="button"
                onClick={() => void confirmRestaurantSwitch()}
                disabled={addingId !== null}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-60"
              >
                {addingId === pendingDishId && (
                  <Loader2 size={15} className="animate-spin" />
                )}
                Clear & Add
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
