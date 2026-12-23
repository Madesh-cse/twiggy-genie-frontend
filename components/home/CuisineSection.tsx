"use client";

import Image from "next/image";
import { ArrowUpRight, Check, Star, Store, X } from "lucide-react";
import type { Restaurant } from "@/services/restaurant.service";

interface CuisineSectionProps {
  restaurants: Restaurant[];
  selectedCuisine: string | null;
  onSelectCuisine: (cuisine: string | null) => void;
}

interface Cuisine {
  name: string;
  count: number;
  openCount: number;
  imageUrl: string;
  topName: string;
  topRating: number;
}

const TAGLINES: Record<string, string> = {
  "South Indian": "Dosas, idlis and filter coffee",
  "North Indian": "Rich curries and tandoor breads",
  Chinese: "Noodles, fried rice and wok specials",
  "Street Food": "Chaats and quick bites",
  Desserts: "Sweets to finish your meal",
  Biryani: "Slow-cooked, fragrant rice",
  Healthy: "Fresh bowls and salads",
  Seafood: "Coastal catches and curries",
};

export default function CuisineSection({ restaurants, selectedCuisine, onSelectCuisine }: CuisineSectionProps) {
  const cuisineMap = new Map<string, Cuisine>();
  restaurants.forEach((restaurant) => {
    const name = restaurant.cuisine.trim();
    if (!name) return;
    const cuisine = cuisineMap.get(name) ?? { name, count: 0, openCount: 0, imageUrl: "", topName: "", topRating: 0 };
    cuisine.count += 1;
    if (restaurant.isOpen) cuisine.openCount += 1;
    if (!cuisine.imageUrl && restaurant.imageUrl) cuisine.imageUrl = restaurant.imageUrl;
    if (!cuisine.topName || restaurant.rating > cuisine.topRating) {
      cuisine.topName = restaurant.name;
      cuisine.topRating = restaurant.rating;
    }
    cuisineMap.set(name, cuisine);
  });
  const cuisines = Array.from(cuisineMap.values()).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  if (cuisines.length === 0) return null;
  const totalOpen = cuisines.reduce((total, cuisine) => total + cuisine.openCount, 0);
  const selected = selectedCuisine ? cuisineMap.get(selectedCuisine) : undefined;
  return (
    <section className="py-14">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-5">
        <div>
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-deep-charcoal">Explore by cuisine</h2>
          <p className="mt-2 text-sm text-stone-500">Curated regional kitchens and everyday cravings near you.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="rounded-full border border-stone-200 bg-white px-3 py-2 text-stone-700">
            {cuisines.length} cuisines
          </span>
          <span className="flex items-center gap-2 rounded-full bg-green-100 px-3 py-2 text-green-800">
            <span className="h-2 w-2 animate-pulse rounded-full bg-green-600" />
            {totalOpen} kitchens open now
          </span>
        </div>
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
        {cuisines.map((cuisine, index) => {
          const isSelected = selectedCuisine === cuisine.name;
          return (
            <button
              type="button"
              key={cuisine.name}
              onClick={() => onSelectCuisine(isSelected ? null : cuisine.name)}
              aria-pressed={isSelected}
              style={{ animationDelay: `${index * 0.08}s` }}
              className={`hero-rise group overflow-hidden rounded-3xl border bg-white text-left transition hover:shadow-xl ${
                isSelected ? "border-orange-500 ring-4 ring-orange-200" : "border-stone-200"
              }`}
            >
              <div className="relative h-56 overflow-hidden bg-stone-800">
                {cuisine.imageUrl && (
                  <Image
                    src={cuisine.imageUrl}
                    alt={`${cuisine.name} cuisine`}
                    fill
                    sizes="(max-width: 640px) 100vw, 25vw"
                    className="object-cover transition duration-700 group-hover:scale-110"
                  />
                )}
                <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/30 to-transparent" />
                <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-deep-charcoal transition group-hover:bg-tangerine-orange">
                  {isSelected ? <Check size={16} /> : <ArrowUpRight size={16} />}
                </span>
                {index === 0 && (
                  <span className="absolute left-3 top-3 rounded-full bg-tangerine-orange px-3 py-1 text-xs font-bold text-deep-charcoal">
                    Most kitchens
                  </span>
                )}
                <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                  <h3 className="font-display text-xl font-extrabold">{cuisine.name}</h3>
                  <p className="mt-1 text-xs text-stone-300">{TAGLINES[cuisine.name] ?? "Local favourites near you"}</p>
                </div>
              </div>
              <div className="space-y-2 p-4">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-stone-700">
                    {cuisine.count} {cuisine.count === 1 ? "place" : "places"}
                  </span>
                  <span className="flex items-center gap-1 text-stone-700">
                    <Star size={13} className="fill-amber-400 text-amber-500" />
                    Up to {cuisine.topRating.toFixed(1)}
                  </span>
                </div>
                <p className="flex items-center gap-1.5 border-t border-stone-100 pt-2 text-xs text-stone-500">
                  <Store size={13} className="shrink-0 text-orange-600" />
                  <span className="truncate">Top: {cuisine.topName}</span>
                </p>
              </div>
            </button>
          );
        })}
      </div>
      {selected && (
        <div role="status" className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-deep-charcoal px-5 py-4 text-white">
          <p className="text-sm">
            Showing <span className="font-bold text-orange-400">{selected.name}</span>: {selected.openCount} of {selected.count} open now
          </p>
          <button type="button" onClick={() => onSelectCuisine(null)} className="flex items-center gap-1.5 text-xs font-bold hover:text-orange-400">
            <X size={14} />
            Clear filter
          </button>
        </div>
      )}
    </section>
  );
}