"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import axios from "axios";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Leaf,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Star,
  X,
} from "lucide-react";
import HomeHeader from "@/components/home/HomeHeader";
import { getCurrentUser, type CurrentUser } from "@/services/profile.service";
import { searchRestaurants } from "@/services/restaurant.service";
import api from "@/lib/api";
import { addDishToCart, type Dish } from "@/services/dish.service";
import { switchRestaurantAndAddItem } from "@/services/cart.service";

interface MenuResponse {
  success: boolean;
  message: string;
  data: {
    restaurant: {
      name: string;
      cuisine: string;
    };
    dishes: Dish[];
  };
}

interface DiscoverDish extends Dish {
  restaurantName: string;
  restaurantCuisine: string;
}

type DietFilter = "all" | "veg" | "nonveg" | "egg";
type SortOption = "popular" | "price-low" | "price-high";

const ITEMS_PER_PAGE = 12;
const PRICE_OPTIONS = ["all", "150", "250", "350", "500"];
const DIET_OPTIONS: { value: DietFilter; label: string; dot: string }[] = [
  { value: "all", label: "All dishes", dot: "bg-stone-400" },
  { value: "veg", label: "Vegetarian", dot: "bg-green-600" },
  { value: "egg", label: "Egg", dot: "bg-amber-500" },
  { value: "nonveg", label: "Non-vegetarian", dot: "bg-red-600" },
];

function getErrorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) return "Something went wrong. Please try again.";
  const status = error.response?.status;
  const serverMessage = error.response?.data?.message;
  if (status === 401) return "Your session has expired. Please log in again.";
  if (status === 403) return serverMessage || "This dish does not match your dietary preferences or restrictions.";
  if (status === 404) return "The requested dish or restaurant could not be found.";
  if (status === 409) return serverMessage || "Your cart contains items from another restaurant.";
  if (status === 422 || status === 400) return serverMessage || "Please check your selection and try again.";
  if (status === 429) return "Too many requests. Please wait a moment and try again.";
  if (status && status >= 500) return "Our server is temporarily unavailable. Please try again shortly.";
  if (error.code === "ECONNABORTED" || !error.response) {
    return "Unable to connect to the server. Check your internet connection.";
  }
  return serverMessage || "Something went wrong. Please try again.";
}

export default function AllDishesPage() {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [dishes, setDishes] = useState<DiscoverDish[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [dietFilter, setDietFilter] = useState<DietFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("popular");
  const [jainOnly, setJainOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [addedIds, setAddedIds] = useState<string[]>([]);
  const [pendingDishId, setPendingDishId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const loadPage = useCallback(async () => {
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
      const menuResults = await Promise.allSettled(
        result.restaurants.map(async (restaurant) => {
          const response = await api.get<MenuResponse>(`/api/v1/restaurants/${restaurant.externalId}/menu`, {
            params: { page: 1, limit: 50, sortBy: "rating", sortOrder: "desc" },
          });
          return response.data.data.dishes.map((dish) => ({
            ...dish,
            restaurantName: restaurant.name,
            restaurantCuisine: restaurant.cuisine,
          }));
        }),
      );
      const allDishes = menuResults.flatMap((menu) => (menu.status === "fulfilled" ? menu.value : []));
      setDishes(allDishes);
      if (menuResults.length > 0 && allDishes.length === 0) {
        setError("We couldn't load dishes from restaurants right now. Please try again.");
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPage();
  }, [loadPage]);

  const filteredDishes = useMemo(() => {
    const query = search.trim().toLowerCase();
    const result = dishes.filter((dish) => {
      const matchesSearch =
        !query ||
        dish.name.toLowerCase().includes(query) ||
        dish.restaurantName.toLowerCase().includes(query) ||
        dish.restaurantCuisine.toLowerCase().includes(query);
      const matchesDiet = dietFilter === "all" || dish.vegType === dietFilter;
      const matchesJain = !jainOnly || dish.jainFriendly;
      const matchesPrice = maxPrice === "all" || dish.price <= Number(maxPrice);
      const matchesProfile = user?.profile.allergens.every((allergen) => !dish.allergens.includes(allergen)) ?? true;
      return matchesSearch && matchesDiet && matchesJain && matchesPrice && matchesProfile;
    });
    if (sortBy === "price-low") return result.sort((a, b) => a.price - b.price);
    if (sortBy === "price-high") return result.sort((a, b) => b.price - a.price);
    return result.sort((a, b) => b.rating - a.rating);
  }, [dishes, search, dietFilter, jainOnly, maxPrice, sortBy, user]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, dietFilter, jainOnly, maxPrice, sortBy]);

  const totalPages = Math.ceil(filteredDishes.length / ITEMS_PER_PAGE);
  const paginatedDishes = filteredDishes.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);
  const startItem = filteredDishes.length === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1;
  const endItem = Math.min(currentPage * ITEMS_PER_PAGE, filteredDishes.length);

  const goToPage = (page: number) => setCurrentPage(Math.max(1, Math.min(page, totalPages)));

  const handleAdd = async (dishId: string) => {
    try {
      setAddingId(dishId);
      setError("");
      await addDishToCart(dishId);
      setAddedIds((current) => (current.includes(dishId) ? current : [...current, dishId]));
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 409) {
        setPendingDishId(dishId);
      } else {
        setError(getErrorMessage(err));
      }
    } finally {
      setAddingId(null);
    }
  };

  const confirmSwitch = async () => {
    if (!pendingDishId) return;
    const dishId = pendingDishId;
    try {
      setAddingId(dishId);
      setError("");
      await switchRestaurantAndAddItem(dishId);
      setAddedIds([dishId]);
      setPendingDishId(null);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setAddingId(null);
    }
  };

  const clearFilters = () => {
    setSearch("");
    setDietFilter("all");
    setJainOnly(false);
    setMaxPrice("all");
    setSortBy("popular");
  };

  const activeFilters = [
    search.trim() && { label: `“${search.trim()}”`, clear: () => setSearch("") },
    dietFilter !== "all" && { label: dietFilter, clear: () => setDietFilter("all") },
    jainOnly && { label: "Jain friendly", clear: () => setJainOnly(false) },
    maxPrice !== "all" && { label: `Under ₹${maxPrice}`, clear: () => setMaxPrice("all") },
  ].filter((item) => !!item);

  if (loading) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-3 bg-stone-50">
        <Loader2 size={34} className="animate-spin text-orange-500" />
        <p className="text-sm font-semibold text-stone-500">Discovering delicious dishes...</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-stone-50 px-5">
        <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-sm">
          <AlertCircle size={30} className="mx-auto text-orange-600" />
          <h1 className="mt-4 text-xl font-extrabold text-stone-900">Unable to open your dishes</h1>
          <p className="mt-2 text-sm leading-6 text-stone-500">{error || "Please log in to continue exploring dishes."}</p>
          <Link
            href="/login"
            className="mt-6 inline-flex w-full justify-center rounded-lg bg-tangerine-orange px-5 py-3 text-sm font-bold text-deep-charcoal hover:bg-orange-600"
          >
            Go to login
          </Link>
          <button
            type="button"
            onClick={() => void loadPage()}
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-stone-500 hover:text-orange-600"
          >
            <RefreshCw size={15} />
            Try again
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-stone-50">
      <HomeHeader user={user} />
      <section className="bg-deep-charcoal text-white">
        <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
          <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-stone-400 hover:text-orange-400">
            <ArrowLeft size={14} />
            Back to Discover
          </Link>
          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Explore all dishes</h1>
          <p className="mt-2 text-sm text-stone-400">Discover delicious meals across {user.profile.city}.</p>
          <div className="mt-6 flex max-w-2xl items-center gap-3 rounded-xl bg-white px-4 py-3.5 focus-within:ring-2 focus-within:ring-orange-500">
            <Search size={18} className="shrink-0 text-stone-500" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search dishes, restaurants or cuisines..."
              aria-label="Search dishes, restaurants or cuisines"
              className="w-full bg-transparent text-sm text-deep-charcoal outline-none"
            />
          </div>
        </div>
      </section>
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-8 lg:grid-cols-[240px_1fr] lg:px-8">
        <aside className="h-fit rounded-2xl border border-stone-200 bg-white p-5 lg:sticky lg:top-24">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold text-deep-charcoal">
              <SlidersHorizontal size={16} />
              Filters
            </h2>
            <button type="button" onClick={clearFilters} className="text-xs font-bold text-orange-700 hover:underline">
              Reset
            </button>
          </div>
          <div className="mt-5 border-t border-stone-100 pt-5">
            <h3 className="text-sm font-bold text-stone-700">Diet</h3>
            <div className="mt-3 space-y-1">
              {DIET_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setDietFilter(option.value)}
                  aria-pressed={dietFilter === option.value}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition ${
                    dietFilter === option.value ? "bg-orange-50 font-bold text-orange-900" : "text-stone-600 hover:bg-stone-50"
                  }`}
                >
                  <span className={`h-2.5 w-2.5 rounded-full ${option.dot}`} />
                  {option.label}
                </button>
              ))}
            </div>
            <label className="mt-3 flex items-center gap-2.5 px-3 text-sm text-stone-600">
              <input
                type="checkbox"
                checked={jainOnly}
                onChange={(event) => setJainOnly(event.target.checked)}
                className="accent-orange-500"
              />
              Jain friendly
            </label>
          </div>
          <div className="mt-5 border-t border-stone-100 pt-5">
            <h3 className="text-sm font-bold text-stone-700">Price</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {PRICE_OPTIONS.map((price) => (
                <button
                  key={price}
                  type="button"
                  onClick={() => setMaxPrice(price)}
                  aria-pressed={maxPrice === price}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                    maxPrice === price
                      ? "border-orange-500 bg-orange-50 text-orange-900"
                      : "border-stone-200 text-stone-600 hover:border-orange-300"
                  }`}
                >
                  {price === "all" ? "Any" : `Under ₹${price}`}
                </button>
              ))}
            </div>
          </div>
        </aside>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-stone-600">
              <span className="font-bold text-deep-charcoal">{filteredDishes.length}</span> dishes found
            </p>
            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as SortOption)}
              aria-label="Sort dishes"
              className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm outline-none focus:border-orange-500"
            >
              <option value="popular">Top rated</option>
              <option value="price-low">Price: Low to high</option>
              <option value="price-high">Price: High to low</option>
            </select>
          </div>
          {activeFilters.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {activeFilters.map((filter) => (
                <button
                  key={filter.label}
                  type="button"
                  onClick={filter.clear}
                  className="flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold capitalize text-stone-700 hover:border-orange-400"
                >
                  {filter.label}
                  <X size={12} />
                </button>
              ))}
            </div>
          )}
          {error && (
            <div role="alert" className="mt-4 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              <AlertCircle size={18} className="shrink-0" />
              <p className="flex-1">{error}</p>
              <button type="button" onClick={() => setError("")} aria-label="Dismiss error message">
                <X size={16} />
              </button>
            </div>
          )}
          {filteredDishes.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center">
              <Leaf size={32} className="mx-auto text-stone-400" />
              <h2 className="mt-4 font-bold text-stone-800">No matching dishes found</h2>
              <p className="mt-2 text-sm text-stone-500">Try changing your search or filters.</p>
              <button type="button" onClick={clearFilters} className="mt-5 text-sm font-bold text-orange-700">
                Clear filters
              </button>
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {paginatedDishes.map((dish) => {
                const isAdding = addingId === dish._id;
                const isAdded = addedIds.includes(dish._id);
                const mark = DIET_OPTIONS.find((option) => option.value === dish.vegType) ?? DIET_OPTIONS[0];
                return (
                  <article
                    key={dish._id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white transition hover:shadow-lg"
                  >
                    <div className="relative aspect-4/3 overflow-hidden bg-stone-100">
                      {dish.imageUrl && (
                        <Image
                          src={dish.imageUrl}
                          alt={dish.name}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                          className="object-cover transition duration-500 group-hover:scale-105"
                        />
                      )}
                      <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-md bg-white px-2 py-1 text-xs font-bold text-stone-800">
                        <span className={`h-2 w-2 rounded-full ${mark.dot}`} />
                        {mark.label}
                      </span>
                      <span className="absolute bottom-3 right-3 flex items-center gap-1 rounded-md bg-white px-2 py-1 text-xs font-bold text-stone-800">
                        <Star size={12} className="fill-amber-400 text-amber-500" />
                        {dish.rating.toFixed(1)}
                      </span>
                    </div>
                    <div className="flex-1 p-4">
                      <h2 className="font-display font-bold leading-snug text-deep-charcoal">{dish.name}</h2>
                      <p className="mt-1 truncate text-xs text-stone-500">
                        {dish.restaurantName} · {dish.restaurantCuisine}
                      </p>
                      <p className="mt-3 text-xs text-stone-500">
                        {dish.prepMinutes} min · Spice {dish.spiceLevel}/5
                        {dish.jainFriendly && <span className="font-semibold text-green-700"> · Jain friendly</span>}
                      </p>
                    </div>
                    <div className="flex items-center justify-between border-t border-stone-100 px-4 py-3">
                      <span className="text-lg font-extrabold text-deep-charcoal">₹{dish.price}</span>
                      <button
                        type="button"
                        onClick={() => void handleAdd(dish._id)}
                        disabled={isAdding || isAdded}
                        className="flex items-center gap-1.5 rounded-lg bg-tangerine-orange px-4 py-2 text-xs font-bold text-deep-charcoal transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-70"
                      >
                        {isAdding ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : isAdded ? (
                          <Check size={14} />
                        ) : (
                          <Plus size={14} />
                        )}
                        {isAdding ? "Adding" : isAdded ? "Added" : "Add"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
          {totalPages > 1 && (
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-stone-200 pt-5">
              <p className="text-xs text-stone-500">
                Showing {startItem}–{endItem} of {filteredDishes.length}
              </p>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-bold disabled:opacity-40"
                >
                  <ChevronLeft size={15} />
                  Previous
                </button>
                <span className="text-xs font-semibold text-stone-600">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-bold disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      {pendingDishId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="switch-dish-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <ShoppingBag size={26} className="text-orange-600" />
            <h2 id="switch-dish-title" className="mt-4 font-display text-xl font-extrabold text-stone-900">
              Switch restaurant?
            </h2>
            <p className="mt-2 text-sm leading-6 text-stone-500">
              Your cart contains dishes from another restaurant. Continuing will clear the existing cart and add this dish.
            </p>
            {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setPendingDishId(null)}
                disabled={addingId !== null}
                className="flex-1 rounded-lg border border-stone-200 px-4 py-3 text-sm font-bold text-stone-700 hover:bg-stone-50"
              >
                Keep current cart
              </button>
              <button
                type="button"
                onClick={() => void confirmSwitch()}
                disabled={addingId !== null}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-tangerine-orange px-4 py-3 text-sm font-bold text-deep-charcoal hover:bg-orange-600 disabled:opacity-60"
              >
                {addingId !== null && <Loader2 size={15} className="animate-spin" />}
                Clear & Add
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}