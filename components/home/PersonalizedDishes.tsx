"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import axios from "axios";
import { Check, Loader2, Plus, Star } from "lucide-react";
import { addDishToCart, getPersonalizedDishes, type PersonalizedDish } from "@/services/dish.service";
import { switchRestaurantAndAddItem } from "@/services/cart.service";
import type { Restaurant } from "@/services/restaurant.service";
import type { UserProfile } from "@/services/profile.service";

interface PersonalizedDishesProps {
  restaurants: Restaurant[];
  profile: UserProfile;
}

export default function PersonalizedDishes({ restaurants, profile }: PersonalizedDishesProps) {
  const [dishes, setDishes] = useState<PersonalizedDish[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [addedIds, setAddedIds] = useState<string[]>([]);
  const [pendingDishId, setPendingDishId] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const loadDishes = async () => {
      try {
        setLoading(true);
        setError("");
        const result = await getPersonalizedDishes(restaurants, profile);
        if (active) setDishes(result);
      } catch {
        if (active) setError("Unable to load personalized recommendations.");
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

  const addButton = (dish: PersonalizedDish) => {
    const isAdding = addingId === dish._id;
    const isAdded = addedIds.includes(dish._id);
    return (
      <button type="button" onClick={() => void handleAdd(dish._id)} disabled={addingId !== null || isAdded} aria-label={`${isAdded ? "Added" : "Add"} ${dish.name}`} className="flex h-10 min-w-20 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 text-[13px] font-semibold text-orange-700 transition-colors hover:border-orange-600 hover:bg-orange-50 disabled:opacity-60">
        {isAdding ? <Loader2 size={14} className="animate-spin" /> : isAdded ? <Check size={14} /> : <Plus size={14} />}
        {isAdded ? "Added" : "Add"}
      </button>
    );
  };

  const details = (dish: PersonalizedDish) => (
    <p className="mt-1 flex flex-wrap items-center gap-x-2 text-xs leading-5 text-stone-500">
      <span className="flex items-center gap-1 font-semibold text-stone-800">
        <Star size={12} className="fill-amber-400 text-amber-400" />
        {dish.rating.toFixed(1)}
      </span>
      <span>{dish.prepMinutes} min</span>
      <span>Spice {dish.spiceLevel}/5</span>
    </p>
  );

  const [top, ...rest] = [...dishes].sort((a, b) => b.rating - a.rating).slice(0, 4);
  const preferences = [
    `${profile.diet} diet`,
    `Under ₹${profile.budget}`,
    profile.allergens.length > 0 ? `Avoiding ${profile.allergens.join(", ")}` : "No allergens listed",
  ];

  return (
    <section className="py-8 sm:py-12">
      <header className="mb-5 flex flex-col gap-3 sm:mb-6 lg:flex-row lg:items-end lg:justify-between">
        <h2 className="font-display text-2xl font-bold tracking-tight text-deep-charcoal sm:text-3xl">Recommended for you</h2>
        <ul className="flex flex-wrap gap-2">
          {preferences.map((label) => (
            <li key={label} className="max-w-full wrap-break-words rounded-md bg-stone-100 px-2.5 py-1 text-xs font-medium capitalize text-stone-700">{label}</li>
          ))}
        </ul>
      </header>
      {error && !pendingDishId && (
        <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>
      )}
      {loading ? (
        <div role="status" aria-label="Loading recommendations" className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="h-72 animate-pulse rounded-2xl bg-stone-100 sm:h-96" />
          <div className="h-72 animate-pulse rounded-2xl bg-stone-100 sm:h-96" />
        </div>
      ) : !top ? (
        <p className="rounded-2xl border border-dashed border-stone-300 p-6 text-center text-sm text-stone-600 sm:p-10">No personalized dishes found within your budget. Try updating your preferences.</p>
      ) : (
        <div className={`grid grid-cols-1 gap-4 lg:gap-6 ${rest.length > 0 ? "lg:grid-cols-2" : "max-w-xl"}`}>
          <article className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white">
            <div className="relative aspect-4/3 w-full bg-stone-100 sm:aspect-video lg:aspect-auto lg:min-h-64 lg:flex-1">
              {top.imageUrl && <Image src={top.imageUrl} alt={top.name} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />}
              <span className="absolute left-3 top-3 rounded-md bg-white px-2 py-1 text-xs font-semibold text-stone-900">Top rated</span>
            </div>
            <div className="p-4 sm:p-5">
              <h3 className="wrap-break-words font-display text-lg font-bold leading-snug text-deep-charcoal sm:text-xl">{top.name}</h3>
              <p className="mt-0.5 text-[13px] text-stone-600">{top.restaurantName}</p>
              {details(top)}
              <p className="mt-2 text-xs leading-5 text-green-700">{top.recommendationReason}</p>
              <div className="mt-3 flex items-center justify-between gap-3">
                <span className="text-lg font-bold tabular-nums text-deep-charcoal">₹{top.price}</span>
                {addButton(top)}
              </div>
            </div>
          </article>
          {rest.length > 0 && (
            <ul className="grid min-w-0 grid-cols-1 content-start gap-3">
              {rest.map((dish) => (
                <li key={dish._id} className="flex min-w-0 gap-3 rounded-2xl border border-stone-200 bg-white p-3 sm:gap-4">
                  <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-stone-100 sm:h-32 sm:w-32">
                    {dish.imageUrl && <Image src={dish.imageUrl} alt={dish.name} fill sizes="(max-width: 640px) 96px, 128px" className="object-cover" />}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <h3 className="line-clamp-2 wrap-break-words font-display text-[15px] font-bold leading-snug text-deep-charcoal">{dish.name}</h3>
                    <p className="truncate text-xs leading-5 text-stone-600">{dish.restaurantName}</p>
                    {details(dish)}
                    <p className="line-clamp-1 text-xs leading-5 text-green-700">{dish.recommendationReason}</p>
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
                      <span className="text-base font-bold tabular-nums text-deep-charcoal">₹{dish.price}</span>
                      {addButton(dish)}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {addedIds.length > 0 && (
        <p role="status" className="mt-4 text-sm font-semibold sm:text-right">
          <Link href="/cart" className="text-orange-700 underline underline-offset-4">Added to cart. View cart</Link>
        </p>
      )}
      {pendingDishId && (
        <div className="fixed inset-0 z-100 flex items-end justify-center bg-black/50 sm:items-center sm:p-4">
          <div role="dialog" aria-modal="true" aria-labelledby="personalized-switch-title" className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-2xl sm:p-6">
            <h3 id="personalized-switch-title" className="font-display text-lg font-bold text-stone-900">Switch restaurant?</h3>
            <p className="mt-2 text-sm leading-6 text-stone-600">Your cart has dishes from another restaurant. Continuing will clear it and add this dish.</p>
            {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row">
              <button type="button" onClick={() => setPendingDishId(null)} disabled={addingId !== null} className="h-11 rounded-lg border border-stone-300 px-4 text-sm font-semibold text-stone-800 sm:flex-1">
                Keep current cart
              </button>
              <button type="button" onClick={() => void confirmSwitch()} disabled={addingId !== null} className="h-11 rounded-lg bg-tangerine-orange px-4 text-sm font-semibold text-deep-charcoal disabled:opacity-60 sm:flex-1">
                {addingId ? "Adding..." : "Clear & add"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}