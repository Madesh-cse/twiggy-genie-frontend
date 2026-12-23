"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import axios from "axios";
import { Check, Clock, Flame, Loader2, Plus, ShieldCheck, Sparkles, Star, Wallet } from "lucide-react";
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
  const addButton = (dishId: string) => {
    const isAdding = addingId === dishId;
    const isAdded = addedIds.includes(dishId);
    return (
      <button type="button" onClick={() => void handleAdd(dishId)} disabled={addingId !== null || isAdded} className="flex shrink-0 items-center gap-1.5 rounded-xl bg-tangerine-orange px-4 py-2.5 text-xs font-bold text-deep-charcoal transition hover:bg-orange-600 active:scale-95 disabled:opacity-70">
        {isAdding ? <Loader2 size={14} className="animate-spin" /> : isAdded ? <Check size={14} /> : <Plus size={14} />}
        {isAdding ? "Adding" : isAdded ? "Added" : "Add"}
      </button>
    );
  };
  const [top, ...rest] = [...dishes].sort((a, b) => b.rating - a.rating).slice(0, 4);
  const chips = [
    { icon: ShieldCheck, label: `${profile.diet} diet` },
    { icon: Wallet, label: `Under ₹${profile.budget}` },
    { icon: Flame, label: profile.allergens.length > 0 ? `Avoiding ${profile.allergens.join(", ")}` : "No allergens listed" },
  ];
  return (
    <section className="py-14">
      <div className="rounded-4xl border border-orange-200 bg-linear-to-br from-orange-100 via-orange-50 to-white p-5 sm:p-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="flex items-center gap-2 text-sm font-bold text-orange-700">
              <Sparkles size={16} className="animate-pulse" />
              Picked for you
            </p>
            <h2 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-deep-charcoal">Recommended for you</h2>
            <p className="mt-2 text-sm text-stone-600">Matched to your saved preferences and budget.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {chips.map(({ icon: Icon, label }) => (
              <span key={label} className="flex items-center gap-1.5 rounded-full border border-orange-200 bg-white px-3 py-2 text-xs font-bold capitalize text-stone-800">
                <Icon size={14} className="text-orange-600" />
                {label}
              </span>
            ))}
          </div>
        </div>
        {error && !pendingDishId && (
          <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>
        )}
        {loading ? (
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="h-96 animate-pulse rounded-3xl bg-orange-100" />
            <div className="h-96 animate-pulse rounded-3xl bg-orange-100" />
          </div>
        ) : !top ? (
          <p className="rounded-3xl border border-dashed border-stone-300 bg-white p-10 text-center text-sm text-stone-600">No personalized dishes found within your budget. Try updating your preferences.</p>
        ) : (
          <div className={`grid gap-5 ${rest.length > 0 ? "lg:grid-cols-2" : ""}`}>
            <article className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-lg shadow-orange-900/10">
              <div className="relative min-h-64 flex-1 overflow-hidden bg-stone-100">
                {top.imageUrl && <Image src={top.imageUrl} alt={top.name} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover transition duration-700 group-hover:scale-110" />}
                <span className="absolute left-4 top-4 rounded-full bg-deep-charcoal px-3 py-1.5 text-xs font-bold text-white">Top pick</span>
              </div>
              <div className="p-5">
                <p className="text-xs font-bold text-green-700">{top.recommendationReason}</p>
                <h3 className="mt-1 font-display text-2xl font-extrabold text-deep-charcoal">{top.name}</h3>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-stone-600">
                  {top.restaurantName}
                  <Star size={12} className="fill-amber-400 text-amber-500" />
                  {top.rating.toFixed(1)}
                  <Clock size={12} />
                  {top.prepMinutes} min · Spice {top.spiceLevel}/5
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-4">
                  <span className="font-display text-2xl font-extrabold text-deep-charcoal">₹{top.price}</span>
                  {addButton(top._id)}
                </div>
              </div>
            </article>
            {rest.length > 0 && (
              <div className="grid gap-4">
                {rest.map((dish) => (
                  <article key={dish._id} className="group flex items-center gap-4 rounded-3xl bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
                    <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-2xl bg-stone-100">
                      {dish.imageUrl && <Image src={dish.imageUrl} alt={dish.name} fill sizes="112px" className="object-cover transition duration-500 group-hover:scale-110" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-green-700">{dish.recommendationReason}</p>
                      <h3 className="mt-1 truncate font-display text-base font-extrabold text-deep-charcoal">{dish.name}</h3>
                      <p className="truncate text-xs text-stone-600">
                        {dish.restaurantName} · {dish.prepMinutes} min · ★ {dish.rating.toFixed(1)}
                      </p>
                      <div className="mt-3 flex items-center justify-between gap-2">
                        <span className="font-display text-lg font-extrabold text-deep-charcoal">₹{dish.price}</span>
                        {addButton(dish._id)}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
        {addedIds.length > 0 && (
          <p role="status" className="mt-5 text-right text-sm font-bold">
            <Link href="/cart" className="text-orange-800 hover:underline">Added to cart. View cart</Link>
          </p>
        )}
      </div>
      {pendingDishId && (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/50 p-4">
          <div role="dialog" aria-modal="true" aria-labelledby="personalized-switch-title" className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <h3 id="personalized-switch-title" className="font-display text-xl font-extrabold text-stone-900">Switch restaurant?</h3>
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