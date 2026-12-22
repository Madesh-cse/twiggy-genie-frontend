"use client";

import Image from "next/image";
import Link from "next/link";
import { Star, Clock, ArrowRight } from "lucide-react";
import type { Restaurant } from "@/services/restaurant.service";

interface RestaurantSectionProps {
  restaurants: Restaurant[];
  loading: boolean;
}

const getPriceLabel = (priceBand: number) => {
  const labels: Record<number, string> = {
    1: "Budget friendly",
    2: "Moderate",
    3: "Premium",
  };

  return labels[priceBand] || "Price unavailable";
};

export default function RestaurantSection({
  restaurants,
  loading,
}: RestaurantSectionProps) {
  const featuredRestaurants = restaurants.slice(0, 4);

  return (
    <section id="restaurants" className="py-9">
      <div className="mb-5 flex items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-extrabold text-deep-charcoal sm:text-2xl">
            Featured restaurants
          </h2>

          <p className="mt-1 text-xs text-stone-500 sm:text-sm">
            Hand-picked kitchens with excellent ratings.
          </p>
        </div>

        <span className="shrink-0 text-xs font-bold text-orange-900">
          {restaurants.length} restaurants
        </span>
      </div>

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-72 animate-pulse rounded-2xl bg-stone-200"
            />
          ))}
        </div>
      ) : featuredRestaurants.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-white py-12 text-center">
          <p className="text-sm font-semibold text-stone-700">
            No restaurants found.
          </p>
          <p className="mt-1 text-xs text-stone-500">
            Try exploring another cuisine.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featuredRestaurants.map((restaurant) => (
            <article
              key={restaurant._id}
              className="group overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <Link
                href={`/restaurants/${restaurant.externalId}`}
                className="block"
              >
                <div className="relative aspect-[1.55/1] overflow-hidden bg-stone-100">
                  {restaurant.imageUrl ? (
                    <Image
                      src={restaurant.imageUrl}
                      alt={restaurant.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-stone-400">
                      Image unavailable
                    </div>
                  )}

                  <span
                    className={`absolute left-3 top-3 rounded-full px-3 py-1 text-[10px] font-bold ${
                      restaurant.isOpen
                        ? "bg-white text-green-700"
                        : "bg-white text-red-600"
                    }`}
                  >
                    {restaurant.isOpen ? "Open" : "Closed"}
                  </span>
                </div>

                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-sm font-bold text-stone-900 transition group-hover:text-orange-700 sm:text-base">
                      {restaurant.name}
                    </h3>

                    <span className="flex shrink-0 items-center gap-1 rounded-md bg-green-50 px-2 py-1 text-[10px] font-bold text-green-700">
                      <Star size={12} fill="currentColor" />
                      {restaurant.rating.toFixed(1)}
                    </span>
                  </div>

                  <p className="mt-1 text-xs text-stone-500">
                    {restaurant.cuisine}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3">
                    <span className="text-[10px] text-stone-500">
                      <Clock size={12} className="mr-1 inline" />
                      {restaurant.openHours}
                    </span>

                    <span className="text-[10px] font-semibold text-stone-600">
                      {getPriceLabel(restaurant.priceBand)}
                    </span>
                  </div>
                </div>
              </Link>

              <div className="border-t border-stone-100 px-4 py-3">
                <Link
                  href={`/restaurants/${restaurant.externalId}`}
                  className="flex items-center justify-between text-xs font-bold text-orange-800 transition hover:text-orange-600"
                >
                  View menu
                  <ArrowRight size={14} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
