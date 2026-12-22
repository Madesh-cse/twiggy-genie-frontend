"use client";

import Image from "next/image";
import type { Restaurant } from "@/services/restaurant.service";

interface CuisineSectionProps {
  restaurants: Restaurant[];
  selectedCuisine: string | null;
  onSelectCuisine: (cuisine: string | null) => void;
}

interface Cuisine {
  name: string;
  count: number;
  imageUrl: string;
}

export default function CuisineSection({ restaurants, selectedCuisine, onSelectCuisine }: CuisineSectionProps) {
  const cuisineMap = new Map<string, Cuisine>();
  restaurants.forEach((restaurant) => {
    const name = restaurant.cuisine.trim();
    if (!name) return;
    const existing = cuisineMap.get(name);
    if (existing) {
      existing.count += 1;
      if (!existing.imageUrl && restaurant.imageUrl) existing.imageUrl = restaurant.imageUrl;
    } else {
      cuisineMap.set(name, { name, count: 1, imageUrl: restaurant.imageUrl || "" });
    }
  });
  const cuisines = Array.from(cuisineMap.values()).sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name),
  );
  if (cuisines.length === 0) return null;
  return (
    <section className="py-12">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-deep-charcoal">
            Explore by cuisine
          </h2>
          <p className="mt-1 text-sm text-stone-500">Curated regional kitchens and everyday cravings near you.</p>
        </div>
        <button
          type="button"
          onClick={() => onSelectCuisine(null)}
          className="shrink-0 text-sm font-bold text-orange-900 hover:underline"
        >
          View all cuisines
        </button>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 xl:grid-cols-8">
        {cuisines.map((cuisine) => {
          const isSelected = selectedCuisine === cuisine.name;
          return (
            <button
              type="button"
              key={cuisine.name}
              onClick={() => onSelectCuisine(isSelected ? null : cuisine.name)}
              aria-pressed={isSelected}
              className={`group rounded-2xl border bg-white p-2.5 text-left transition hover:shadow-md ${
                isSelected ? "border-orange-500 ring-2 ring-orange-100" : "border-stone-200"
              }`}
            >
              <div className="relative aspect-4/3 overflow-hidden rounded-xl bg-stone-100">
                {cuisine.imageUrl ? (
                  <Image
                    src={cuisine.imageUrl}
                    alt={`${cuisine.name} cuisine`}
                    fill
                    sizes="(max-width: 640px) 45vw, (max-width: 1280px) 25vw, 12vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-stone-400">No image</div>
                )}
              </div>
              <div className="px-1 pt-2.5">
                <h3 className="truncate font-display text-base font-bold text-deep-charcoal">{cuisine.name}</h3>
                <p className="text-xs text-stone-500">
                  {cuisine.count} {cuisine.count === 1 ? "place" : "places"}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}