"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { getRecommendations, type RecommendationResponse, type Recommendation,} from "@/services/recommendation.service";

const weatherIcons: Record<string, string> = {
  rainy: "🌧️",
  stormy: "⛈️",
  snowy: "❄️",
  foggy: "🌫️",
  hot: "☀️",
  cool: "🌤️",
  clear: "☀️",
  cloudy: "☁️",
};

const formatMealPeriod = (value: string) =>
  value.replaceAll("_", " ").replace(/\b\w/g, (char) =>
    char.toUpperCase()
  );

function DishCard({ item }: { item: Recommendation }) {
  const { dish, restaurant } = item;

  return (
    <article className="group overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div className="relative aspect-16/11 overflow-hidden bg-orange-50">
        {dish.imageUrl ? (
          <Image
            src={dish.imageUrl}
            alt={dish.name}
            fill
            unoptimized
            sizes="(max-width: 640px) 85vw, (max-width: 1024px) 45vw, 280px"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-5xl">
            🍽️
          </div>
        )}

        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-stone-700 shadow-sm">
          {dish.vegType === "veg"
            ? "🟢 Vegetarian"
            : dish.vegType === "egg"
              ? "🥚 Egg"
              : "🔴 Non-veg"}
        </span>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-bold text-stone-900">
            {dish.name}
          </h3>

          <span className="shrink-0 font-bold text-orange-600">
            ₹{dish.price}
          </span>
        </div>

        <p className="mt-1 text-sm text-stone-500">
          {restaurant.name}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-stone-100 pt-3 text-xs text-stone-500">
          <span>⭐ {dish.rating.toFixed(1)}</span>
          <span>◷ {dish.prepMinutes} min</span>
          <span>🌶️ {dish.spiceLevel}/5</span>
        </div>
      </div>
    </article>
  );
}

export default function ContextualRecommendations() {
  const [data, setData] = useState<RecommendationResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadRecommendations = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getRecommendations(10);
      setData(result);
    } catch {
      setError("We couldn't load your recommendations right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRecommendations();
  }, [loadRecommendations]);

  if (loading) {
    return (
      <section className="py-12">
        <div className="mb-5 h-7 w-64 animate-pulse rounded-lg bg-orange-100" />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-72 animate-pulse rounded-2xl bg-orange-50"
            />
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="my-10 rounded-2xl border border-orange-100 bg-white p-6">
        <p className="font-semibold text-stone-800">{error}</p>
        <button
          onClick={() => void loadRecommendations()}
          className="mt-3 rounded-xl bg-orange-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-600"
        >
          Try again
        </button>
      </section>
    );
  }

  if (!data || data.recommendations.length === 0) {
    return (
      <section className="my-10 rounded-2xl border border-orange-100 bg-white p-6">
        <h2 className="font-bold text-stone-900">
          Recommendations for you
        </h2>
        <p className="mt-2 text-sm text-stone-500">
          No matching dishes are available right now. Try exploring
          our restaurants for more choices.
        </p>
      </section>
    );
  }

  const { context, recommendations } = data;
  const weather = context.weather;

  return (
    <section className="py-12">
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-orange-500">
            Personalized for you
          </span>

          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">
            {context.time.greeting}, let's find something delicious!
          </h2>

          <p className="mt-2 text-sm text-stone-500">
            Suggestions based on your preferences, local time and weather.
          </p>
        </div>

        <button
          onClick={() => void loadRecommendations()}
          className="w-fit rounded-xl border border-orange-200 px-4 py-2 text-sm font-semibold text-orange-600 transition hover:bg-orange-50"
        >
          ↻ Refresh
        </button>
      </div>

      <div className="mb-7 flex flex-wrap gap-3">
        <div className="rounded-xl border border-orange-100 bg-white px-4 py-3">
          <p className="text-xs text-stone-500">Current meal period</p>
          <p className="mt-1 font-bold text-stone-800">
            🍽️ {formatMealPeriod(context.time.mealPeriod)}
          </p>
        </div>

        <div className="rounded-xl border border-orange-100 bg-white px-4 py-3">
          <p className="text-xs text-stone-500">Local time</p>
          <p className="mt-1 font-bold text-stone-800">
            {context.time.localTime} IST
          </p>
        </div>

        <div className="rounded-xl border border-orange-100 bg-white px-4 py-3">
          <p className="text-xs text-stone-500">Current weather</p>
          {weather ? (
            <p className="mt-1 font-bold capitalize text-stone-800">
              {weatherIcons[weather.category] ?? "🌤️"}{" "}
              {weather.temperatureC.toFixed(1)}°C · {weather.condition}
            </p>
          ) : (
            <p className="mt-1 font-semibold text-stone-600">
              Weather unavailable
            </p>
          )}
        </div>
      </div>

      {context.weatherUnavailable && (
        <p className="mb-4 text-xs text-stone-500">
          Weather data is temporarily unavailable. These suggestions
          use your preferences and meal period instead.
        </p>
      )}

      <div className="mb-5 flex items-center justify-between">
        <h3 className="font-bold text-stone-900">
          Recommended dishes
        </h3>
        <span className="text-xs text-stone-500">
          {recommendations.length} suggestions
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {recommendations.map((item) => (
          <DishCard key={item.dish.id} item={item} />
        ))}
      </div>
    </section>
  );
}
