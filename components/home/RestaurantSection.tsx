"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock, Star, Trophy, UtensilsCrossed } from "lucide-react";
import type { Restaurant } from "@/services/restaurant.service";

interface RestaurantSectionProps {
  restaurants: Restaurant[];
  loading: boolean;
}

const FILTERS = [
  { key: "all", label: "All", match: () => true },
  { key: "open", label: "Open now", match: (r: Restaurant) => r.isOpen },
  {
    key: "top",
    label: "Rated 4.5+",
    match: (r: Restaurant) => r.rating >= 4.5,
  },
  {
    key: "budget",
    label: "Budget friendly",
    match: (r: Restaurant) => r.priceBand === 1,
  },
];

const PRICE_LABELS: Record<number, string> = {
  1: "Budget friendly",
  2: "Moderate",
  3: "Premium",
};

function RestaurantCard({
  restaurant,
  spotlight,
}: {
  restaurant: Restaurant;
  spotlight?: boolean;
}) {
  return (
    <Link
      href={`/restaurants/${restaurant.externalId}`}
      className={`hero-rise group relative flex overflow-hidden rounded-3xl bg-stone-800 text-white shadow-sm transition hover:-translate-y-1 hover:shadow-2xl ${
        spotlight ? "min-h-96 sm:col-span-2 lg:row-span-2" : "min-h-64"
      }`}
    >
      {restaurant.imageUrl && (
        <Image
          src={restaurant.imageUrl}
          alt={restaurant.name}
          fill
          sizes={
            spotlight
              ? "(max-width: 1024px) 100vw, 50vw"
              : "(max-width: 640px) 100vw, 25vw"
          }
          className="object-cover transition duration-700 group-hover:scale-110"
        />
      )}
      <div className="absolute inset-0 bg-linear-to-t from-black via-black/40 to-transparent" />
      <span
        className={`absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold ${restaurant.isOpen ? "text-green-700" : "text-red-600"}`}
      >
        <span
          className={`h-2 w-2 rounded-full ${restaurant.isOpen ? "animate-pulse bg-green-600" : "bg-red-600"}`}
        />
        {restaurant.isOpen ? "Open" : "Closed"}
      </span>
      <span className="absolute right-4 top-4 flex items-center gap-1 rounded-full bg-black/70 px-3 py-1.5 text-xs font-bold">
        <Star size={12} className="fill-amber-400 text-amber-400" />
        {restaurant.rating.toFixed(1)}
      </span>
      <div
        className={`relative mt-auto w-full ${spotlight ? "p-6 sm:p-8" : "p-4"}`}
      >
        {spotlight && (
          <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-tangerine-orange px-3 py-1 text-xs font-bold text-deep-charcoal">
            <Trophy size={13} />
            Highest rated here
          </span>
        )}
        <h3 className={`font-display font-extrabold text-white! drop-shadow-lg ${spotlight ? "text-3xl" : "text-lg"}`}>{restaurant.name}</h3>
        <p className="mt-1 text-xs text-stone-300">
          {restaurant.cuisine} ·{" "}
          {PRICE_LABELS[restaurant.priceBand] ?? "Price unavailable"}
        </p>
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/20 pt-3 text-xs">
          <span className="flex items-center gap-1.5 text-stone-300">
            <Clock size={13} />
            {restaurant.openHours}
          </span>
          <span className="flex items-center gap-1.5 font-bold text-orange-300">
            View menu
            <ArrowRight
              size={14}
              className="transition group-hover:translate-x-1"
            />
          </span>
        </div>
      </div>
    </Link>
  );
}

export default function RestaurantSection({
  restaurants,
  loading,
}: RestaurantSectionProps) {
  const [filter, setFilter] = useState("all");
  const activeFilter =
    FILTERS.find((item) => item.key === filter) ?? FILTERS[0];
  const featured = restaurants
    .filter(activeFilter.match)
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 5);
  return (
    <section id="restaurants" className="scroll-mt-24 py-14">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-5">
        <div>
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-deep-charcoal">
            Featured restaurants
          </h2>
          <p className="mt-2 text-sm text-stone-500">
            Top-rated kitchens, ready to serve you.
          </p>
        </div>
        <Link
          href="/restaurants"
          className="flex items-center gap-2 rounded-xl bg-deep-charcoal px-5 py-3 text-xs font-bold text-white! transition hover:bg-orange-700"
        >
          View all {restaurants.length} restaurants
          <ArrowRight size={14} />
        </Link>
      </div>
      <div className="mb-6 flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setFilter(item.key)}
            aria-pressed={filter === item.key}
            className={`rounded-full border px-4 py-2 text-xs font-bold transition ${
              filter === item.key
                ? "border-orange-500 bg-tangerine-orange text-deep-charcoal"
                : "border-stone-200 bg-white text-stone-600 hover:border-orange-300"
            }`}
          >
            {item.label} ({restaurants.filter(item.match).length})
          </button>
        ))}
      </div>
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="h-72 animate-pulse rounded-3xl bg-stone-200"
            />
          ))}
        </div>
      ) : featured.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-stone-300 bg-white py-14 text-center">
          <UtensilsCrossed size={30} className="mx-auto text-orange-600" />
          <p className="mt-3 text-sm font-bold text-stone-700">
            No restaurants match this filter.
          </p>
          <p className="mt-1 text-xs text-stone-500">
            Try another filter or cuisine.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((restaurant, index) => (
            <RestaurantCard
              key={restaurant._id}
              restaurant={restaurant}
              spotlight={index === 0}
            />
          ))}
        </div>
      )}
    </section>
  );
}
