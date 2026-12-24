
"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  LayoutGrid,
  List,
  LoaderCircle,
  MapPin,
  Search,
  SlidersHorizontal,
  Sparkles,
  Star,
  Store,
  UtensilsCrossed,
  X,
} from "lucide-react";
import HomeHeader from "@/components/home/HomeHeader";
import { getCurrentUser, type CurrentUser } from "@/services/profile.service";
import {
  searchRestaurants,
  type Restaurant,
} from "@/services/restaurant.service";

type FilterType = "all" | "open" | "top" | "budget";
type SortType = "rating" | "name" | "price-low" | "price-high";

const ITEMS_PER_PAGE = 12;

const PRICE_LABELS: Record<number, string> = {
  1: "Budget friendly",
  2: "Moderate",
  3: "Premium",
};

const PRICE_SYMBOLS: Record<number, string> = {
  1: "₹",
  2: "₹₹",
  3: "₹₹₹",
};

const FILTERS: {
  key: FilterType;
  label: string;
  match: (restaurant: Restaurant) => boolean;
}[] = [
  { key: "all", label: "All restaurants", match: () => true },
  { key: "open", label: "Open now", match: (r) => r.isOpen },
  { key: "top", label: "Top rated 4.5+", match: (r) => r.rating >= 4.5 },
  { key: "budget", label: "Budget friendly", match: (r) => r.priceBand === 1 },
];

const SORTS: Record<SortType, (a: Restaurant, b: Restaurant) => number> = {
  rating: (a, b) => b.rating - a.rating,
  name: (a, b) => a.name.localeCompare(b.name),
  "price-low": (a, b) => a.priceBand - b.priceBand,
  "price-high": (a, b) => b.priceBand - a.priceBand,
};

function RestaurantCard({
  restaurant,
  isList,
}: {
  restaurant: Restaurant;
  isList: boolean;
}) {
  return (
    <Link
      href={`/restaurants/${restaurant.externalId}`}
      className={`group relative flex overflow-hidden rounded-[1.6rem] border border-stone-200/80 bg-white transition-all duration-300 hover:-translate-y-1.5 hover:border-orange-300 hover:shadow-[0_20px_50px_-20px_rgba(28,25,23,0.2)] ${
        isList ? "flex-col sm:flex-row" : "flex-col"
      }`}
    >
      <div
        className={`relative shrink-0 overflow-hidden bg-stone-100 ${
          isList ? "h-52 sm:h-auto sm:w-72" : "h-52"
        }`}
      >
        {restaurant.imageUrl ? (
          <Image
            src={restaurant.imageUrl}
            alt={restaurant.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-700 group-hover:scale-110"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-linear-to-br from-orange-100 to-stone-200">
            <Store size={42} className="text-orange-400" />
          </div>
        )}

        <div className="absolute inset-0 bg-linear-to-t from-black/45 via-transparent to-black/10" />

        <div className="absolute left-4 top-4">
          <span
            className={`inline-flex items-center gap-2 rounded-full border border-white/30 px-3 py-1.5 text-[11px] font-bold shadow-lg backdrop-blur-md ${
              restaurant.isOpen
                ? "bg-white/95 text-green-700"
                : "bg-white/95 text-red-600"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                restaurant.isOpen
                  ? "animate-pulse bg-green-600"
                  : "bg-red-500"
              }`}
            />
            {restaurant.isOpen ? "OPEN NOW" : "CURRENTLY CLOSED"}
          </span>
        </div>

        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/75">
              {restaurant.cuisine}
            </p>
            <h3 className="mt-1 line-clamp-1 font-display text-xl font-extrabold text-white">
              {restaurant.name}
            </h3>
          </div>

          <span className="flex shrink-0 items-center gap-1 rounded-xl bg-white px-2.5 py-2 text-xs font-extrabold text-stone-900 shadow-lg">
            <Star size={13} className="fill-amber-400 text-amber-400" />
            {restaurant.rating.toFixed(1)}
          </span>
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg bg-orange-50 px-2.5 py-1.5 text-[11px] font-bold text-orange-800">
            {PRICE_SYMBOLS[restaurant.priceBand] ?? "Price unavailable"}
          </span>

          <span className="rounded-lg bg-stone-100 px-2.5 py-1.5 text-[11px] font-semibold text-stone-600">
            {PRICE_LABELS[restaurant.priceBand] ?? "Price unavailable"}
          </span>
        </div>

        <div className="mt-4 flex items-center gap-2 text-xs text-stone-500">
          <Clock size={14} className="shrink-0 text-orange-600" />
          <span>{restaurant.openHours}</span>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-stone-100 pt-4">
          <span className="text-xs font-bold text-stone-900">
            Explore restaurant
          </span>

          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-orange-700 transition-all duration-300 group-hover:bg-orange-500 group-hover:text-white">
            <ArrowRight
              size={16}
              className="transition-transform group-hover:translate-x-0.5"
            />
          </span>
        </div>
      </div>
    </Link>
  );
}

function RestaurantSkeleton({ isList }: { isList: boolean }) {
  return (
    <div
      className={`overflow-hidden rounded-[1.6rem] border border-stone-200 bg-white ${
        isList ? "sm:flex" : ""
      }`}
    >
      <div
        className={`animate-pulse bg-stone-200 ${
          isList ? "h-52 sm:w-72" : "h-52"
        }`}
      />
      <div className="space-y-4 p-5">
        <div className="h-5 w-3/4 animate-pulse rounded-lg bg-stone-200" />
        <div className="h-3 w-1/2 animate-pulse rounded-lg bg-stone-100" />
        <div className="h-3 w-2/3 animate-pulse rounded-lg bg-stone-100" />
        <div className="h-10 animate-pulse rounded-xl bg-stone-100" />
      </div>
    </div>
  );
}

function PageLoader() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#faf9f6]">
      <div className="flex flex-col items-center gap-3">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-100">
          <UtensilsCrossed className="animate-pulse text-orange-600" size={25} />
        </div>
        <p className="text-sm font-semibold text-stone-500">
          Preparing your food discoveries...
        </p>
      </div>
    </main>
  );
}

function RestaurantsContent() {
  const params = useSearchParams();

  const [user, setUser] = useState<CurrentUser | null>(null);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState(params.get("search") ?? "");
  const [filter, setFilter] = useState<FilterType>("all");
  const [cuisine, setCuisine] = useState("All cuisines");
  const [sortBy, setSortBy] = useState<SortType>("rating");
  const [isList, setIsList] = useState(false);
  const [page, setPage] = useState(1);

  const loadRestaurants = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const currentUser = await getCurrentUser();
      setUser(currentUser);

      const result = await searchRestaurants({
        city: currentUser.profile.city,
        page: 1,
        limit: 50,
        sortBy: "rating",
        sortOrder: "desc",
      });

      setRestaurants(result.restaurants);
    } catch {
      setError("Unable to load restaurants. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRestaurants();
  }, [loadRestaurants]);

  useEffect(() => {
    setPage(1);
  }, [search, filter, cuisine, sortBy]);

  const cuisines = useMemo(
    () => [
      "All cuisines",
      ...Array.from(new Set(restaurants.map((r) => r.cuisine))).sort(),
    ],
    [restaurants]
  );

  const results = useMemo(() => {
    const query = search.trim().toLowerCase();
    const activeFilter =
      FILTERS.find((item) => item.key === filter) ?? FILTERS[0];

    return restaurants
      .filter(
        (r) =>
          !query ||
          r.name.toLowerCase().includes(query) ||
          r.cuisine.toLowerCase().includes(query)
      )
      .filter((r) => cuisine === "All cuisines" || r.cuisine === cuisine)
      .filter(activeFilter.match)
      .sort(SORTS[sortBy]);
  }, [restaurants, search, filter, cuisine, sortBy]);

  const totalPages = Math.ceil(results.length / ITEMS_PER_PAGE);
  const visible = results.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE
  );

  const stats = [
    {
      value: restaurants.length,
      label: "Restaurants",
      icon: Store,
    },
    {
      value: restaurants.filter((r) => r.isOpen).length,
      label: "Open now",
      icon: Clock,
    },
    {
      value: restaurants.filter((r) => r.rating >= 4.5).length,
      label: "Top rated",
      icon: Star,
    },
  ];

  const hasFilters =
    search.trim().length > 0 ||
    filter !== "all" ||
    cuisine !== "All cuisines" ||
    sortBy !== "rating";

  const clearFilters = () => {
    setSearch("");
    setFilter("all");
    setCuisine("All cuisines");
    setSortBy("rating");
  };

  if (loading && !user) return <PageLoader />;

  if (!user) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-5 bg-[#faf9f6] px-5 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-100">
          <Store size={30} className="text-orange-600" />
        </div>

        <div>
          <h1 className="font-display text-2xl font-extrabold text-stone-900">
            Your next meal is waiting
          </h1>
          <p className="mt-2 text-sm text-stone-500">
            {error || "Please sign in to discover restaurants."}
          </p>
        </div>

        <Link
          href="/login"
          className="rounded-xl bg-orange-500 px-6 py-3 text-sm font-bold text-stone-950 transition hover:bg-orange-400"
        >
          Sign in to Twiggy
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#faf9f6]">
      <HomeHeader user={user} />

      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-[#171714] text-white">
        {restaurants[0]?.imageUrl && (
          <div className="absolute inset-0 -z-20">
            <Image
              src={restaurants[0].imageUrl}
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover opacity-20"
            />
          </div>
        )}

        <div className="absolute inset-0 -z-10 bg-linear-to-r from-[#171714] via-[#171714]/95 to-[#171714]/65" />
        <div className="absolute -right-32 -top-40 -z-10 h-112 w-md rounded-full bg-orange-500/15 blur-[110px]" />
        <div className="absolute -bottom-52 left-1/3 -z-10 h-96 w-96 rounded-full bg-amber-500/10 blur-[100px]" />

        <div className="mx-auto max-w-7xl px-5 pb-12 pt-8 sm:pb-16 sm:pt-10 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-stone-400 transition hover:text-orange-400"
          >
            <ArrowLeft size={14} />
            Back to home
          </Link>

          <div className="mt-10 grid items-end gap-10 lg:grid-cols-[1fr_auto]">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-orange-400/25 bg-orange-400/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-orange-300">
                <Sparkles size={13} />
                Discover something delicious
              </div>

              <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-6xl lg:text-7xl">
                Good food.
                <br />
                <span className="text-orange-400">Great discoveries.</span>
              </h1>

              <p className="mt-5 max-w-xl text-sm leading-7 text-stone-300 sm:text-base">
                Explore restaurants around{" "}
                <span className="font-bold text-white">
                  {user.profile.city}
                </span>
                . Find your cravings, discover new flavours, and let Twiggy
                Genie help you decide what to eat.
              </p>

              <div className="mt-8 flex max-w-2xl items-center gap-3 rounded-2xl border border-white/10 bg-white p-2 shadow-2xl shadow-black/20 transition focus-within:border-orange-400 focus-within:ring-4 focus-within:ring-orange-500/20">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                  <Search size={19} />
                </div>

                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search restaurants or cuisines..."
                  aria-label="Search restaurants"
                  className="min-w-0 flex-1 bg-transparent text-sm font-medium text-stone-900 outline-none placeholder:text-stone-400"
                />

                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-stone-500 transition hover:bg-stone-100"
                  >
                    <X size={17} />
                  </button>
                )}
              </div>

              <div className="mt-5 flex items-center gap-2 text-xs text-stone-400">
                <MapPin size={14} className="text-orange-400" />
                Discovering restaurants in {user.profile.city}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 lg:w-88">
              {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-white/10 bg-white/6 p-3 backdrop-blur-md sm:p-4"
                  >
                    <Icon size={17} className="text-orange-400" />
                    <p className="mt-3 font-display text-2xl font-extrabold text-white sm:text-3xl">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-[10px] font-medium text-stone-400 sm:text-xs">
                      {stat.label}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Cuisine navigation */}
      <section className="sticky top-0 z-30 border-b border-stone-200/80 bg-[#faf9f6]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center gap-3 overflow-x-auto px-5 py-4 lg:px-8">
          <span className="hidden shrink-0 items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-stone-400 sm:flex">
            <UtensilsCrossed size={15} />
            Explore
          </span>

          <div className="flex min-w-0 gap-2">
            {cuisines.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => setCuisine(name)}
                aria-pressed={cuisine === name}
                className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-bold transition-all duration-200 ${
                  cuisine === name
                    ? "border-stone-900 bg-stone-900 text-white shadow-lg shadow-stone-900/10"
                    : "border-stone-200 bg-white text-stone-600 hover:border-orange-300 hover:bg-orange-50 hover:text-orange-800"
                }`}
              >
                {cuisine === name && <Check size={13} />}
                {name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Restaurant discovery */}
      <section className="mx-auto max-w-7xl px-5 py-9 sm:py-12 lg:px-8">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-orange-600">
              The Twiggy collection
            </p>

            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-stone-900 sm:text-4xl">
              Restaurants you'll love
            </h2>

            <p className="mt-2 text-sm text-stone-500">
              Handpicked places for your next delicious moment.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-3 py-2.5">
              <SlidersHorizontal size={15} className="text-stone-500" />
              <select
                value={sortBy}
                onChange={(event) =>
                  setSortBy(event.target.value as SortType)
                }
                aria-label="Sort restaurants"
                className="max-w-40 bg-transparent text-xs font-bold text-stone-700 outline-none"
              >
                <option value="rating">Highest rated</option>
                <option value="name">Name: A to Z</option>
                <option value="price-low">Price: Low to high</option>
                <option value="price-high">Price: High to low</option>
              </select>
            </div>

            <div className="flex items-center rounded-xl border border-stone-200 bg-white p-1">
              <button
                type="button"
                onClick={() => setIsList(false)}
                aria-label="Grid view"
                aria-pressed={!isList}
                className={`flex h-9 w-9 items-center justify-center rounded-lg transition ${
                  !isList
                    ? "bg-stone-900 text-white"
                    : "text-stone-500 hover:bg-stone-100"
                }`}
              >
                <LayoutGrid size={16} />
              </button>

              <button
                type="button"
                onClick={() => setIsList(true)}
                aria-label="List view"
                aria-pressed={isList}
                className={`flex h-9 w-9 items-center justify-center rounded-lg transition ${
                  isList
                    ? "bg-stone-900 text-white"
                    : "text-stone-500 hover:bg-stone-100"
                }`}
              >
                <List size={17} />
              </button>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-5">
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setFilter(item.key)}
                aria-pressed={filter === item.key}
                className={`rounded-full border px-4 py-2.5 text-xs font-bold transition-all ${
                  filter === item.key
                    ? "border-orange-500 bg-orange-500 text-stone-950 shadow-md shadow-orange-500/15"
                    : "border-stone-200 bg-white text-stone-600 hover:border-orange-300 hover:text-orange-700"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs text-stone-500">
            <span className="font-extrabold text-stone-900">
              {results.length}
            </span>
            restaurants found
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="ml-2 font-bold text-orange-700 hover:text-orange-900"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <p>{error}</p>
            <button
              type="button"
              onClick={() => void loadRestaurants()}
              className="font-bold underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* Cards */}
        <div className="mt-7">
          {loading ? (
            <div
              className={`grid gap-5 ${
                isList
                  ? "grid-cols-1"
                  : "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              }`}
            >
              {Array.from({ length: 8 }, (_, index) => (
                <RestaurantSkeleton key={index} isList={isList} />
              ))}
            </div>
          ) : visible.length === 0 ? (
            <div className="rounded-4xl border border-dashed border-stone-300 bg-white px-5 py-20 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50">
                <Search size={28} className="text-orange-600" />
              </div>

              <h3 className="mt-5 font-display text-2xl font-extrabold text-stone-900">
                No restaurants found
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-stone-500">
                We couldn't find a match for your current search. Try another
                cuisine or clear your filters.
              </p>

              <button
                type="button"
                onClick={clearFilters}
                className="mt-6 rounded-xl bg-stone-900 px-6 py-3 text-xs font-bold text-white transition hover:bg-orange-500 hover:text-stone-950"
              >
                Explore all restaurants
              </button>
            </div>
          ) : (
            <div
              className={`grid gap-5 ${
                isList
                  ? "grid-cols-1"
                  : "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              }`}
            >
              {visible.map((restaurant) => (
                <RestaurantCard
                  key={restaurant._id}
                  restaurant={restaurant}
                  isList={isList}
                />
              ))}
            </div>
          )}
        </div>

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="mt-12 flex flex-wrap items-center justify-center gap-4 border-t border-stone-200 pt-7">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => setPage((current) => current - 1)}
              className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-3 text-xs font-bold text-stone-700 transition hover:border-orange-300 hover:text-orange-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={15} />
              Previous
            </button>

            <span className="rounded-xl bg-stone-100 px-4 py-3 text-xs font-bold text-stone-600">
              Page {page} of {totalPages}
            </span>

            <button
              type="button"
              disabled={page === totalPages}
              onClick={() => setPage((current) => current + 1)}
              className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-3 text-xs font-bold text-stone-700 transition hover:border-orange-300 hover:text-orange-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight size={15} />
            </button>
          </div>
        )}
      </section>

      {/* Genie discovery banner */}
      <section className="mx-auto max-w-7xl px-5 pb-12 lg:px-8">
        <div className="relative overflow-hidden rounded-4xl bg-[#1b1b18] px-6 py-9 text-white sm:px-10 sm:py-11">
          <div className="absolute -right-20 -top-32 h-80 w-80 rounded-full bg-orange-500/20 blur-[90px]" />

          <div className="relative flex flex-col items-start justify-between gap-7 sm:flex-row sm:items-center">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-orange-400/20 bg-orange-400/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-orange-300">
                <Sparkles size={13} />
                Meet your food assistant
              </div>

              <h2 className="mt-4 font-display text-2xl font-extrabold sm:text-3xl">
                Not sure what to eat?
              </h2>

              <p className="mt-2 text-sm leading-6 text-stone-400">
                Tell Genie your budget, cravings, dietary preferences, and
                allergies. Let AI help you discover your next meal.
              </p>
            </div>

            <Link
              href="/genie"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-orange-500 px-6 py-3.5 text-sm font-extrabold text-stone-950 transition hover:-translate-y-0.5 hover:bg-orange-400"
            >
              Ask Twiggy Genie
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function AllRestaurantsPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <RestaurantsContent />
    </Suspense>
  );
}
