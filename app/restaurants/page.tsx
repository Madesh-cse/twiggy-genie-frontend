"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Clock, LayoutGrid, List, LoaderCircle, Search, Star, Store, UtensilsCrossed, X } from "lucide-react";
import HomeHeader from "@/components/home/HomeHeader";
import { getCurrentUser, type CurrentUser } from "@/services/profile.service";
import { searchRestaurants, type Restaurant } from "@/services/restaurant.service";

type FilterType = "all" | "open" | "top" | "budget";
type SortType = "rating" | "name" | "price-low" | "price-high";

const ITEMS_PER_PAGE = 12;
const PRICE_LABELS: Record<number, string> = { 1: "Budget friendly", 2: "Moderate", 3: "Premium" };
const FILTERS: { key: FilterType; label: string; match: (r: Restaurant) => boolean }[] = [
  { key: "all", label: "All", match: () => true },
  { key: "open", label: "Open now", match: (r) => r.isOpen },
  { key: "top", label: "Rated 4.5+", match: (r) => r.rating >= 4.5 },
  { key: "budget", label: "Budget friendly", match: (r) => r.priceBand === 1 },
];
const SORTS: Record<SortType, (a: Restaurant, b: Restaurant) => number> = {
  rating: (a, b) => b.rating - a.rating,
  name: (a, b) => a.name.localeCompare(b.name),
  "price-low": (a, b) => a.priceBand - b.priceBand,
  "price-high": (a, b) => b.priceBand - a.priceBand,
};

function RestaurantCard({ restaurant, isList }: { restaurant: Restaurant; isList: boolean }) {
  return (
    <Link
      href={`/restaurants/${restaurant.externalId}`}
      className={`group flex overflow-hidden rounded-3xl border border-stone-200 bg-white transition hover:-translate-y-1 hover:border-orange-300 hover:shadow-xl ${isList ? "flex-col sm:flex-row" : "flex-col"}`}
    >
      <div className={`relative shrink-0 overflow-hidden bg-stone-100 ${isList ? "h-48 sm:h-auto sm:w-64" : "h-48"}`}>
        {restaurant.imageUrl ? (
          <Image src={restaurant.imageUrl} alt={restaurant.name} fill sizes="(max-width: 640px) 100vw, 33vw" className="object-cover transition duration-700 group-hover:scale-110" />
        ) : (
          <Store size={40} className="absolute inset-0 m-auto text-stone-400" />
        )}
        <span className={`absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold ${restaurant.isOpen ? "text-green-700" : "text-red-700"}`}>
          <span className={`h-2 w-2 rounded-full ${restaurant.isOpen ? "animate-pulse bg-green-600" : "bg-red-600"}`} />
          {restaurant.isOpen ? "Open now" : "Closed"}
        </span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-lg font-extrabold leading-snug text-deep-charcoal">{restaurant.name}</h3>
          <span className="flex shrink-0 items-center gap-1 rounded-lg bg-green-100 px-2 py-1 text-xs font-bold text-green-800">
            <Star size={12} className="fill-current" />
            {restaurant.rating.toFixed(1)}
          </span>
        </div>
        <p className="mt-1 text-sm text-stone-600">
          {restaurant.cuisine} · {PRICE_LABELS[restaurant.priceBand] ?? "Price unavailable"}
        </p>
        <p className="mt-2 flex items-center gap-1.5 text-xs text-stone-500">
          <Clock size={13} />
          {restaurant.openHours}
        </p>
        <span className="mt-auto flex items-center justify-between border-t border-stone-100 pt-4 text-sm font-bold text-orange-700">
          View menu
          <ArrowRight size={16} className="transition group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}

function PageLoader() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-50">
      <LoaderCircle size={32} className="animate-spin text-orange-600" />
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
      const result = await searchRestaurants({ city: currentUser.profile.city, page: 1, limit: 50, sortBy: "rating", sortOrder: "desc" });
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

  if (loading && !user) return <PageLoader />;

  if (!user) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-stone-50 px-5 text-center">
        <Store size={38} className="text-orange-600" />
        <p className="text-sm text-stone-600">{error || "Please sign in to discover restaurants."}</p>
        <Link href="/login" className="rounded-xl bg-tangerine-orange px-6 py-3 text-sm font-bold text-deep-charcoal">
          Sign in
        </Link>
      </main>
    );
  }

  const query = search.trim().toLowerCase();
  const activeFilter = FILTERS.find((item) => item.key === filter) ?? FILTERS[0];
  const cuisines = ["All cuisines", ...Array.from(new Set(restaurants.map((r) => r.cuisine))).sort()];
  const results = restaurants
    .filter((r) => !query || r.name.toLowerCase().includes(query) || r.cuisine.toLowerCase().includes(query))
    .filter((r) => cuisine === "All cuisines" || r.cuisine === cuisine)
    .filter(activeFilter.match)
    .sort(SORTS[sortBy]);
  const totalPages = Math.ceil(results.length / ITEMS_PER_PAGE);
  const visible = results.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);
  const stats = [
    { value: restaurants.length, label: "restaurants" },
    { value: restaurants.filter((r) => r.isOpen).length, label: "open now" },
    { value: restaurants.filter((r) => r.rating >= 4.5).length, label: "rated 4.5+" },
  ];
  const clearFilters = () => {
    setSearch("");
    setFilter("all");
    setCuisine("All cuisines");
    setSortBy("rating");
  };

  return (
    <main className="min-h-screen bg-stone-50">
      <HomeHeader user={user} />
      <section className="bg-deep-charcoal text-white">
        <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
          <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-stone-300! hover:text-orange-400!">
            <ArrowLeft size={14} />
            Back to home
          </Link>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-8">
            <div className="w-full max-w-2xl">
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-white! sm:text-5xl">
                Restaurants in <span className="text-orange-400">{user.profile.city}</span>
              </h1>
              <div className="mt-6 flex items-center gap-3 rounded-2xl bg-white px-4 py-4 focus-within:ring-4 focus-within:ring-orange-500/40">
                <Search size={18} className="shrink-0 text-stone-500" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by restaurant or cuisine..."
                  aria-label="Search restaurants"
                  className="w-full bg-transparent text-sm text-deep-charcoal outline-none"
                />
                {search && (
                  <button type="button" onClick={() => setSearch("")} aria-label="Clear search" className="text-stone-500">
                    <X size={16} />
                  </button>
                )}
              </div>
            </div>
            <dl className="flex gap-8">
              {stats.map((stat) => (
                <div key={stat.label} className="flex flex-col-reverse">
                  <dt className="text-xs text-stone-400">{stat.label}</dt>
                  <dd className="font-display text-3xl font-extrabold text-orange-400">{stat.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
      <div className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-5 py-3 lg:px-8">
          {cuisines.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => setCuisine(name)}
              aria-pressed={cuisine === name}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold transition ${cuisine === name ? "bg-deep-charcoal text-white" : "text-stone-600 hover:bg-orange-50"}`}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setFilter(item.key)}
                aria-pressed={filter === item.key}
                className={`rounded-full border px-4 py-2 text-xs font-bold ${filter === item.key ? "border-orange-500 bg-tangerine-orange text-deep-charcoal" : "border-stone-200 bg-white text-stone-600 hover:border-orange-300"}`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as SortType)}
              aria-label="Sort restaurants"
              className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm font-semibold text-stone-700"
            >
              <option value="rating">Highest rated</option>
              <option value="name">Name: A to Z</option>
              <option value="price-low">Price: Low to high</option>
              <option value="price-high">Price: High to low</option>
            </select>
            {[
              { list: false, icon: LayoutGrid, label: "Grid view" },
              { list: true, icon: List, label: "List view" },
            ].map(({ list, icon: Icon, label }) => (
              <button
                key={label}
                type="button"
                onClick={() => setIsList(list)}
                aria-label={label}
                aria-pressed={isList === list}
                className={`rounded-xl border p-2.5 ${isList === list ? "border-deep-charcoal bg-deep-charcoal text-white" : "border-stone-200 bg-white text-stone-600"}`}
              >
                <Icon size={16} />
              </button>
            ))}
          </div>
        </div>
        <p className="mb-5 mt-5 text-sm text-stone-600">
          <span className="font-bold text-deep-charcoal">{results.length}</span> restaurants found
        </p>
        {error && (
          <div role="alert" className="mb-5 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
            <button type="button" onClick={() => void loadRestaurants()} className="font-bold underline">
              Retry
            </button>
          </div>
        )}
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index} className="h-80 animate-pulse rounded-3xl bg-stone-200" />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-stone-300 bg-white px-5 py-16 text-center">
            <UtensilsCrossed size={36} className="mx-auto text-orange-600" />
            <h2 className="mt-4 font-display text-lg font-extrabold text-stone-900">No restaurants found</h2>
            <p className="mt-2 text-sm text-stone-500">Try changing your search or filters.</p>
            <button type="button" onClick={clearFilters} className="mt-5 rounded-xl bg-tangerine-orange px-5 py-3 text-xs font-bold text-deep-charcoal">
              Clear all filters
            </button>
          </div>
        ) : (
          <div className={`grid gap-5 ${isList ? "lg:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"}`}>
            {visible.map((restaurant) => (
              <RestaurantCard key={restaurant._id} restaurant={restaurant} isList={isList} />
            ))}
          </div>
        )}
        {totalPages > 1 && (
          <div className="mt-9 flex items-center justify-center gap-4">
            <button type="button" disabled={page === 1} onClick={() => setPage((current) => current - 1)} className="flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-4 py-2.5 text-xs font-bold disabled:opacity-40">
              <ChevronLeft size={15} />
              Previous
            </button>
            <span className="text-xs font-semibold text-stone-600">
              Page {page} of {totalPages}
            </span>
            <button type="button" disabled={page === totalPages} onClick={() => setPage((current) => current + 1)} className="flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-4 py-2.5 text-xs font-bold disabled:opacity-40">
              Next
              <ChevronRight size={15} />
            </button>
          </div>
        )}
      </div>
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