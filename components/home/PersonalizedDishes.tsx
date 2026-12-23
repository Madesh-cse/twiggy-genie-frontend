
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import axios from "axios";
import { Check, Loader2, Star, ShoppingBag, X } from "lucide-react";
import {
  addDishToCart,
  getPersonalizedDishes,
  type PersonalizedDish,
} from "@/services/dish.service";
import { switchRestaurantAndAddItem } from "@/services/cart.service";
import type { Restaurant } from "@/services/restaurant.service";
import type { UserProfile } from "@/services/profile.service";

interface PersonalizedDishesProps {
  restaurants: Restaurant[];
  profile: UserProfile;
}

export default function PersonalizedDishes({
  restaurants,
  profile,
}: PersonalizedDishesProps) {
  const [dishes, setDishes] = useState<PersonalizedDish[]>([]);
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

        const result = await getPersonalizedDishes(restaurants, profile);

        if (active) setDishes(result);
      } catch {
        if (active) {
          setError("Unable to load personalized recommendations.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    if (restaurants.length > 0) {
      void loadDishes();
    } else {
      setDishes([]);
      setLoading(false);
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
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="mr-1 font-display text-2xl font-bold tracking-tight text-deep-charcoal">
            Recommended for you
          </h2>

          <span className="rounded-full bg-green-100 px-3 py-1.5 text-xs font-semibold capitalize text-green-800">
            {profile.diet}
          </span>

          <span className="rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-800">
            Under ₹{profile.budget}
          </span>
        </div>

        <p className="text-xs text-stone-500">
          Matched to your saved dietary preferences
        </p>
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
          No personalized dishes found within your current budget. Try
          exploring more restaurants or updating your preferences.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {dishes.map((dish) => {
            const isAdding = addingId === dish._id;
            const isAdded = addedIds.includes(dish._id);

            return (
              <article
                key={dish._id}
                className="flex items-center gap-4 rounded-2xl border border-stone-200 bg-warm-cream p-4 transition hover:shadow-md"
              >
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-stone-100">
                  {dish.imageUrl && (
                    <Image
                      src={dish.imageUrl}
                      alt={dish.name}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate rounded-md bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-800">
                      {dish.recommendationReason}
                    </span>

                    <span className="flex shrink-0 items-center gap-1 text-xs font-bold text-stone-700">
                      {dish.rating.toFixed(1)}
                      <Star size={11} className="fill-current" />
                    </span>
                  </div>

                  <h3 className="mt-1 truncate font-display font-bold text-deep-charcoal">
                    {dish.name}
                  </h3>

                  <p className="truncate text-xs text-stone-500">
                    {dish.restaurantName} · {dish.prepMinutes} min · Spice{" "}
                    {dish.spiceLevel}/5
                  </p>

                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-sm font-bold text-deep-charcoal">
                      ₹{dish.price}
                    </span>

                    <button
                      type="button"
                      onClick={() => void handleAddToCart(dish._id)}
                      disabled={isAdding || isAdded}
                      className="flex items-center gap-1.5 rounded-lg bg-tangerine-orange px-3 py-1.5 text-xs font-bold text-deep-charcoal transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      {isAdding && (
                        <Loader2 size={13} className="animate-spin" />
                      )}
                      {isAdded && <Check size={13} />}
                      {isAdding ? "Adding" : isAdded ? "Added" : "Add"}
                    </button>
                  </div>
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
            aria-labelledby="personalized-switch-title"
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
              id="personalized-switch-title"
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
