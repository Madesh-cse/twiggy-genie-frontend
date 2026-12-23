"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import axios from "axios";
import { ArrowRight, Check, Clock, Flame, Loader2, Plus, ShoppingBag, Star } from "lucide-react";
import { addDishToCart, getTrendingDishes, type TrendingDish } from "@/services/dish.service";
import { switchRestaurantAndAddItem } from "@/services/cart.service";
import type { Restaurant } from "@/services/restaurant.service";
import type { UserProfile } from "@/services/profile.service";

interface TrendingDishesProps {
  restaurants: Restaurant[];
  profile: UserProfile;
}

const DIETS: Record<string, { label: string; dot: string }> = {
  veg: { label: "Veg", dot: "bg-green-600" },
  egg: { label: "Egg", dot: "bg-amber-500" },
  nonveg: { label: "Non-veg", dot: "bg-red-600" },
};

export default function TrendingDishes({ restaurants, profile }: TrendingDishesProps) {
  const [dishes, setDishes] = useState<TrendingDish[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [addedIds, setAddedIds] = useState<string[]>([]);
  const [pendingDishId, setPendingDishId] = useState<string | null>(null);
  const [filter, setFilter] = useState("all");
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
      void loadDishes();
    } else {
      setLoading(false);
      setDishes([]);
    }
    return () => {
      active = false;
    };
  }, [restaurants, profile]);
  const handleAdd = async (dishId: string) => {
    try {
      setAddingId(dishId);
      setError("");
      await addDishToCart(dishId);
      setAddedIds((current) => [...current, dishId]);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 409) setPendingDishId(dishId);
      else setError("Could not add this dish. Please try again.");
    } finally {
      setAddingId(null);
    }
  };
  const confirmSwitch = async () => {
    if (!pendingDishId) return;
    try {
      setAddingId(pendingDishId);
      setError("");
      await switchRestaurantAndAddItem(pendingDishId);
      setAddedIds([pendingDishId]);
      setPendingDishId(null);
    } catch {
      setError("Unable to switch restaurants and add this dish.");
    } finally {
      setAddingId(null);
    }
  };
  const types = ["all", ...Object.keys(DIETS).filter((type) => dishes.some((dish) => dish.vegType === type))];
  const activeFilter = types.includes(filter) ? filter : "all";
  const visible = dishes.filter((dish) => activeFilter === "all" || dish.vegType === activeFilter).sort((a, b) => b.rating - a.rating);
  return (
    <section className="py-14">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="flex items-center gap-2 text-sm font-bold text-orange-700">
            <Flame size={17} className="animate-pulse" />
            Hot right now
          </p>
          <h2 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-deep-charcoal">Trending dishes</h2>
          <p className="mt-2 text-sm text-stone-600">Top-rated plates across {profile.city}.</p>
        </div>
        <Link href="/dishes" className="group flex items-center gap-2 rounded-xl bg-deep-charcoal px-5 py-3 text-xs font-bold text-white! transition hover:bg-orange-700">
            View all dishes
            <ArrowRight size={14} className="transition group-hover:translate-x-1" />
        </Link>
      </div>
      {types.length > 2 && (
        <div className="mb-6 flex flex-wrap gap-2">
          {types.map((type) => (
            <button key={type} type="button" onClick={() => setFilter(type)} aria-pressed={activeFilter === type} className={`rounded-full border px-4 py-2 text-xs font-bold ${activeFilter === type ? "border-orange-500 bg-tangerine-orange text-deep-charcoal" : "border-stone-200 bg-white text-stone-700 hover:border-orange-300"}`}>
              {type === "all" ? "All dishes" : DIETS[type].label}
            </button>
          ))}
        </div>
      )}
      {error && !pendingDishId && (
        <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>
      )}
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="h-96 animate-pulse rounded-3xl bg-stone-200" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-stone-300 bg-white p-10 text-center text-sm text-stone-600">No matching dishes found. Try exploring other restaurants.</p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((dish, index) => {
            const isAdding = addingId === dish._id;
            const isAdded = addedIds.includes(dish._id);
            const diet = DIETS[dish.vegType] ?? DIETS.veg;
            return (
              <article key={dish._id} className="group flex flex-col overflow-hidden rounded-3xl border border-stone-200 bg-white transition hover:-translate-y-1 hover:shadow-xl">
                <div className="relative aspect-4/3 overflow-hidden bg-stone-100">
                  {dish.imageUrl && <Image src={dish.imageUrl} alt={dish.name} fill sizes="(max-width: 640px) 100vw, 25vw" className="object-cover transition duration-700 group-hover:scale-110" />}
                  <span className="absolute left-3 top-3 rounded-full bg-deep-charcoal px-3 py-1 text-xs font-bold text-white">#{index + 1}</span>
                  <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-bold text-stone-900">
                    <Star size={12} className="fill-amber-400 text-amber-500" />
                    {dish.rating.toFixed(1)}
                  </span>
                </div>
                <div className="flex-1 p-4">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-stone-600">
                    <span className={`h-2.5 w-2.5 rounded-full ${diet.dot}`} />
                    {diet.label} · {dish.restaurantCuisine}
                  </p>
                  <h3 className="mt-2 font-display text-lg font-extrabold leading-snug text-deep-charcoal">{dish.name}</h3>
                  <p className="mt-1 text-sm text-stone-600">{dish.restaurantName}</p>
                  <p className="mt-3 flex items-center gap-1.5 text-xs text-stone-600">
                    <Clock size={13} />
                    {dish.prepMinutes} min · Spice {dish.spiceLevel}/5
                  </p>
                </div>
                <div className="flex items-center justify-between border-t border-stone-100 px-4 py-3">
                  <span className="font-display text-xl font-extrabold text-deep-charcoal">₹{dish.price}</span>
                  <button type="button" onClick={() => void handleAdd(dish._id)} disabled={addingId !== null || isAdded} className="flex items-center gap-1.5 rounded-xl bg-tangerine-orange px-4 py-2.5 text-xs font-bold text-deep-charcoal hover:bg-orange-600 disabled:opacity-70">
                    {isAdding ? <Loader2 size={14} className="animate-spin" /> : isAdded ? <Check size={14} /> : <Plus size={14} />}
                    {isAdding ? "Adding" : isAdded ? "Added" : "Add"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
      {addedIds.length > 0 && (
        <div role="status" className="mt-5 flex items-center justify-between gap-3 rounded-2xl bg-deep-charcoal px-5 py-4 text-white">
          <p className="flex items-center gap-2 text-sm">
            <ShoppingBag size={17} className="text-orange-400" />
            Added to your cart
          </p>
          <Link href="/cart" className="text-sm font-bold text-orange-400 hover:underline">View cart</Link>
        </div>
      )}
      {pendingDishId && (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/50 p-4">
          <div role="dialog" aria-modal="true" aria-labelledby="trending-switch-title" className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <h3 id="trending-switch-title" className="font-display text-xl font-extrabold text-stone-900">Switch restaurant?</h3>
            <p className="mt-3 text-sm leading-6 text-stone-600">Your cart has dishes from another restaurant. Continuing will clear it and add this dish.</p>
            {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
            <div className="mt-6 flex gap-3">
              <button type="button" onClick={() => setPendingDishId(null)} disabled={addingId !== null} className="flex-1 rounded-xl border border-stone-300 px-4 py-3 text-sm font-bold text-stone-800">
                Keep current cart
              </button>
              <button type="button" onClick={() => void confirmSwitch()} disabled={addingId !== null} className="flex-1 rounded-xl bg-tangerine-orange px-4 py-3 text-sm font-bold text-deep-charcoal disabled:opacity-60">
                {addingId ? "Adding..." : "Clear & add"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}