"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Clock3, CloudFog, CloudRain, CloudSun, Flame, RefreshCw, Snowflake, Sparkles, Star, Sun, Utensils, type LucideIcon } from "lucide-react";
import { getRecommendations, type Recommendation, type RecommendationResponse } from "@/services/recommendation.service";

const WEATHER_ICONS: Record<string, LucideIcon> = { rainy: CloudRain, stormy: CloudRain, snowy: Snowflake, foggy: CloudFog, hot: Sun, clear: Sun, cool: CloudSun, cloudy: CloudSun };
const DIETS: Record<string, { label: string; dot: string }> = {
  veg: { label: "Veg", dot: "bg-green-600" },
  egg: { label: "Egg", dot: "bg-amber-500" },
  nonveg: { label: "Non-veg", dot: "bg-red-600" },
};

const formatMealPeriod = (value: string) => value.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());

function DishCard({ item, index }: { item: Recommendation; index: number }) {
  const { dish, restaurant } = item;
  const diet = DIETS[dish.vegType] ?? DIETS.veg;
  return (
    <article style={{ animationDelay: `${index * 0.07}s` }} className="hero-rise group flex w-72 shrink-0 snap-start flex-col overflow-hidden rounded-3xl border border-stone-200 bg-white transition hover:-translate-y-1 hover:shadow-xl">
      <div className="relative h-48 overflow-hidden bg-orange-50">
        {dish.imageUrl ? (
          <Image src={dish.imageUrl} alt={dish.name} fill unoptimized sizes="288px" className="object-cover transition duration-700 group-hover:scale-110" />
        ) : (
          <Utensils size={36} className="absolute inset-0 m-auto text-orange-300" />
        )}
        <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-stone-800">
          <span className={`h-2 w-2 rounded-full ${diet.dot}`} />
          {diet.label}
        </span>
        <span className="absolute bottom-3 right-3 rounded-full bg-deep-charcoal px-3 py-1.5 font-display text-sm font-extrabold text-white">
          ₹{dish.price}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-display text-base font-extrabold leading-snug text-deep-charcoal">{dish.name}</h3>
        <p className="mt-1 truncate text-sm text-stone-600">{restaurant.name}</p>
        <div className="mt-3 flex items-center gap-3 text-xs font-semibold text-stone-600">
          <span className="flex items-center gap-1">
            <Star size={13} className="fill-amber-400 text-amber-500" />
            {dish.rating.toFixed(1)}
          </span>
          <span className="flex items-center gap-1">
            <Clock3 size={13} />
            {dish.prepMinutes} min
          </span>
          <span className="flex items-center gap-1">
            <Flame size={13} className="text-red-500" />
            {dish.spiceLevel}/5
          </span>
        </div>
        <Link href={`/genie?prompt=${encodeURIComponent(`I'd like ${dish.name} from ${restaurant.name}`)}`} className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-orange-50 py-2.5 text-xs font-bold text-orange-900 transition group-hover:bg-tangerine-orange group-hover:text-deep-charcoal">
          <Sparkles size={14} />
          Ask Genie
        </Link>
      </div>
    </article>
  );
}

export default function ContextualRecommendations() {
  const [data, setData] = useState<RecommendationResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const railRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setData(await getRecommendations(10));
    } catch {
      setError("We couldn't load your recommendations right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const scroll = (direction: number) => railRef.current?.scrollBy({ left: direction * 608, behavior: "smooth" });

  if (loading) {
    return (
      <section className="py-14">
        <div className="h-44 animate-pulse rounded-4xl bg-orange-100" />
        <div className="mt-5 flex gap-5 overflow-hidden">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="h-80 w-72 shrink-0 animate-pulse rounded-3xl bg-orange-50" />
          ))}
        </div>
      </section>
    );
  }

  if (error || !data || data.recommendations.length === 0) {
    return (
      <section className="py-14">
        <div className="rounded-3xl border border-dashed border-orange-200 bg-white p-8 text-center">
          <p className="text-sm font-semibold text-stone-700">{error || "No matching dishes are available right now."}</p>
          <button type="button" onClick={() => void load()} className="mt-4 rounded-xl bg-tangerine-orange px-5 py-2.5 text-xs font-bold text-deep-charcoal">
            Try again
          </button>
        </div>
      </section>
    );
  }

  const { context, recommendations } = data;
  const { weather, time } = context;
  const WeatherIcon = (weather && WEATHER_ICONS[weather.category]) || CloudSun;
  const moments = [
    { icon: Utensils, label: "Meal time", value: formatMealPeriod(time.mealPeriod) },
    { icon: Clock3, label: "Local time", value: `${time.localTime} IST` },
    { icon: WeatherIcon, label: weather?.condition ?? "Weather", value: weather ? `${weather.temperatureC.toFixed(1)}°C` : "Unavailable" },
  ];

  return (
    <section className="py-14">
      <div className="relative overflow-hidden rounded-4xl bg-deep-charcoal p-6 text-white sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 animate-pulse rounded-full bg-orange-500/30 blur-[90px]" />
        <div className="relative flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="flex items-center gap-2 text-sm font-bold text-orange-300">
              <Sparkles size={15} />
              Picked for this moment
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight">
              {time.greeting}. <span className="text-orange-400">Hungry?</span>
            </h2>
            <p className="mt-2 text-sm text-stone-300">
              {weather ? "Based on your preferences, the time and the weather." : "Based on your preferences and the time of day."}
            </p>
          </div>
          <dl className="flex flex-wrap gap-3">
            {moments.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <Icon size={22} className="text-orange-400" />
                <div>
                  <dt className="text-xs capitalize text-stone-400">{label}</dt>
                  <dd className="font-display text-base font-extrabold">{value}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <div className="mb-4 mt-6 flex items-center justify-between">
        <p className="text-sm font-bold text-stone-700">{recommendations.length} suggestions for you</p>
        <div className="flex gap-2">
          {[
            { label: "Refresh", icon: RefreshCw, action: () => void load() },
            { label: "Scroll left", icon: ChevronLeft, action: () => scroll(-1) },
            { label: "Scroll right", icon: ChevronRight, action: () => scroll(1) },
          ].map(({ label, icon: Icon, action }) => (
            <button key={label} type="button" onClick={action} aria-label={label} title={label} className="rounded-full border border-stone-200 bg-white p-2.5 text-stone-700 hover:border-orange-400 hover:bg-orange-50">
              <Icon size={16} />
            </button>
          ))}
        </div>
      </div>
      <div ref={railRef} className="flex snap-x gap-5 overflow-x-auto pb-4 pt-1 scrollbar-none [&::-webkit-scrollbar]:hidden">
        {recommendations.map((item, index) => (
          <DishCard key={item.dish.id} item={item} index={index} />
        ))}
      </div>
    </section>
  );
}