"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Loader2, Star } from "lucide-react";
import { addDishToCart, getTrendingDishes, type TrendingDish } from "@/services/dish.service";
import type { Restaurant } from "@/services/restaurant.service";
import type { UserProfile } from "@/services/profile.service";

interface TrendingDishesProps {
  restaurants: Restaurant[];
  profile: UserProfile;
}

export default function TrendingDishes({ restaurants, profile }: TrendingDishesProps) {
  const [dishes, setDishes] = useState<TrendingDish[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [addedIds, setAddedIds] = useState<string[]>([]);
  const [error, setError] = useState("");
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
      loadDishes();
    } else {
      setLoading(false);
      setDishes([]);
    }
    return () => {
      active = false;
    };
  }, [restaurants, profile]);
  const handleAddToCart = async (dishId: string) => {
    try {
      setAddingId(dishId);
      setError("");
      await addDishToCart(dishId);
      setAddedIds((current) => (current.includes(dishId) ? current : [...current, dishId]));
    } catch {
      setError("Could not add this dish. Please try again.");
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
          <p className="mt-1 text-sm text-stone-500">Popular plates across {profile.city}.</p>
        </div>
        <Link href="/restaurants" className="shrink-0 text-sm font-bold text-orange-900 hover:underline">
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
            const markBorder = isNonVeg ? "border-red-600" : isEgg ? "border-amber-600" : "border-green-700";
            const markDot = isNonVeg ? "bg-red-600" : isEgg ? "bg-amber-600" : "bg-green-700";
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
                      <h3 className="font-display font-bold leading-snug text-deep-charcoal">{dish.name}</h3>
                      <p className="truncate text-xs text-stone-500">{dish.restaurantName}</p>
                    </div>
                    <span className="shrink-0 text-sm font-bold text-deep-charcoal">₹{dish.price}</span>
                  </div>
                  <p className="mt-3 text-xs leading-5 text-stone-500">
                    {dish.restaurantCuisine} · {dish.prepMinutes} min preparation · Spice level {dish.spiceLevel}/5
                  </p>
                </div>
                <div className="flex items-center justify-between border-t border-stone-200 px-4 py-3">
                  <span className="flex items-center gap-1 text-xs font-bold text-stone-800">
                    <Star size={13} className="text-amber-700" />
                    {dish.rating.toFixed(1)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleAddToCart(dish._id)}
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
    </section>
  );
}