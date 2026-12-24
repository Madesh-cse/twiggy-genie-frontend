
"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import axios from "axios";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  Leaf,
  Loader2,
  MapPin,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Star,
  Store,
  UtensilsCrossed,
  X,
} from "lucide-react";
import HomeHeader from "@/components/home/HomeHeader";
import { getCurrentUser, type CurrentUser } from "@/services/profile.service";
import { searchRestaurants, type Restaurant } from "@/services/restaurant.service";
import api from "@/lib/api";
import { addDishToCart, type Dish } from "@/services/dish.service";
import {
  getCart,
  switchRestaurantAndAddItem,
  type Cart,
} from "@/services/cart.service";

interface MenuResponse {
  data: { dishes: Dish[] };
}

type DietFilter = "all" | "veg" | "egg" | "nonveg";
type SortOption = "rating" | "price-low" | "price-high";

const DIETS: {
  value: DietFilter;
  label: string;
  dot: string;
}[] = [
  { value: "all", label: "All dishes", dot: "bg-stone-400" },
  { value: "veg", label: "Vegetarian", dot: "bg-green-600" },
  { value: "egg", label: "Egg", dot: "bg-amber-500" },
  { value: "nonveg", label: "Non-vegetarian", dot: "bg-red-600" },
];

const formatPrice = (price: number) =>
  `₹${price.toLocaleString("en-IN")}`;

function PageLoader() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#faf9f6]">
      <div className="flex flex-col items-center gap-3">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-100">
          <UtensilsCrossed size={25} className="animate-pulse text-orange-600" />
        </div>
        <p className="text-sm font-semibold text-stone-500">
          Preparing the menu...
        </p>
      </div>
    </main>
  );
}

function MenuSkeleton() {
  return (
    <div className="flex animate-pulse flex-col gap-4 rounded-3xl border border-stone-200 bg-white p-4 sm:flex-row">
      <div className="h-48 rounded-2xl bg-stone-200 sm:h-36 sm:w-40" />
      <div className="flex-1 space-y-4 py-2">
        <div className="h-4 w-24 rounded bg-stone-200" />
        <div className="h-5 w-3/4 rounded bg-stone-200" />
        <div className="h-4 w-1/2 rounded bg-stone-100" />
        <div className="h-8 w-24 rounded bg-stone-100" />
      </div>
    </div>
  );
}

function DishCard({
  dish,
  quantity,
  adding,
  canAfford,
  restaurantOpen,
  onAdd,
}: {
  dish: Dish;
  quantity: number;
  adding: boolean;
  canAfford: boolean;
  restaurantOpen: boolean;
  onAdd: () => void;
}) {
  const diet = DIETS.find((item) => item.value === dish.vegType) ?? DIETS[0];

  return (
    <article className="group flex flex-col overflow-hidden rounded-[1.6rem] border border-stone-200/80 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-orange-300 hover:shadow-[0_18px_45px_-22px_rgba(28,25,23,0.22)] sm:flex-row">
      <div className="relative h-52 shrink-0 overflow-hidden bg-stone-100 sm:h-auto sm:min-h-48 sm:w-48">
        {dish.imageUrl ? (
          <Image
            src={dish.imageUrl}
            alt={dish.name}
            fill
            sizes="(max-width: 640px) 100vw, 192px"
            className="object-cover transition-transform duration-700 group-hover:scale-110"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-linear-to-br from-orange-50 to-stone-200">
            <Leaf size={34} className="text-orange-400" />
          </div>
        )}

        <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full border border-white/50 bg-white/95 px-2.5 py-1.5 text-[10px] font-bold text-stone-800 shadow-sm">
          <span className={`h-2 w-2 rounded-full ${diet.dot}`} />
          {diet.label}
        </div>

        {dish.jainFriendly && (
          <span className="absolute bottom-3 left-3 rounded-full bg-green-700 px-2.5 py-1.5 text-[10px] font-bold text-white shadow">
            Jain friendly
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-display text-lg font-extrabold leading-snug text-stone-900">
              {dish.name}
            </h3>
            <p className="mt-2 font-display text-xl font-extrabold text-orange-700">
              {formatPrice(dish.price)}
            </p>
          </div>

          <span className="flex shrink-0 items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-800">
            <Star size={12} className="fill-amber-400 text-amber-500" />
            {dish.rating.toFixed(1)}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-stone-500">
          <span className="flex items-center gap-1.5">
            <Clock3 size={14} className="text-orange-600" />
            {dish.prepMinutes} min preparation
          </span>
          <span>Spice level {dish.spiceLevel}/5</span>
        </div>

        {dish.allergens.length > 0 && (
          <p className="mt-3 text-xs leading-5 text-amber-800">
            <span className="font-bold">Allergen information:</span>{" "}
            {dish.allergens.join(", ")}
          </p>
        )}

        {!canAfford && (
          <p className="mt-3 text-xs font-semibold text-red-700">
            Exceeds your per-dish budget of {formatPrice(
              0
            ).replace("₹0", "₹")}{/* Budget shown below */}
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4">
          {quantity > 0 ? (
            <span className="flex items-center gap-1.5 text-xs font-bold text-green-700">
              <CheckCircle2 size={15} />
              {quantity} in your cart
            </span>
          ) : (
            <span className="text-xs text-stone-400">Freshly prepared</span>
          )}

          <button
            type="button"
            onClick={onAdd}
            disabled={!restaurantOpen || !canAfford || adding}
            className="inline-flex min-w-28 items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-xs font-extrabold text-stone-950 transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-400"
          >
            {adding ? (
              <Loader2 size={15} className="animate-spin" />
            ) : quantity > 0 ? (
              <Plus size={15} />
            ) : (
              <Plus size={15} />
            )}
            {adding ? "Adding..." : quantity > 0 ? "Add more" : "Add to cart"}
          </button>
        </div>
      </div>
    </article>
  );
}

function MenuContent() {
  const { restaurantId } = useParams<{ restaurantId: string }>();

  const [user, setUser] = useState<CurrentUser | null>(null);
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [cart, setCart] = useState<Cart | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [diet, setDiet] = useState<DietFilter>("all");
  const [jainOnly, setJainOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>("rating");
  const [addingId, setAddingId] = useState<string | null>(null);
  const [pendingDishId, setPendingDishId] = useState<string | null>(null);

  const refreshCart = useCallback(async () => {
    try {
      setCart(await getCart());
    } catch {
      setCart(null);
    }
  }, []);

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

      const selected = result.restaurants.find(
        (item) => item.externalId === restaurantId
      );

      if (!selected) {
        setError("Restaurant not found in your city.");
        return;
      }

      setRestaurant(selected);

      const response = await api.get<MenuResponse>(
        `/api/v1/restaurants/${restaurantId}/menu`,
        {
          params: {
            page: 1,
            limit: 50,
            sortBy: "rating",
            sortOrder: "desc",
          },
        }
      );

      setDishes(response.data.data.dishes);
      await refreshCart();
    } catch {
      setError("Unable to load restaurant details. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [restaurantId, refreshCart]);

  useEffect(() => {
    void loadPage();
  }, [loadPage]);

  const addItem = async (dishId: string, replaceCart: boolean) => {
    try {
      setAddingId(dishId);
      setError("");

      if (replaceCart) {
        await switchRestaurantAndAddItem(dishId);
      } else {
        await addDishToCart(dishId);
      }

      setPendingDishId(null);
      await refreshCart();
    } catch (err) {
      if (
        !replaceCart &&
        axios.isAxiosError(err) &&
        err.response?.status === 409
      ) {
        setPendingDishId(dishId);
      } else {
        setError("Could not add this dish to your cart. Please try again.");
      }
    } finally {
      setAddingId(null);
    }
  };

  const items = cart?.items ?? [];

  const itemCount = items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const quantityOf = (dishId: string) =>
    items.find(
      (item) =>
        (typeof item.dish === "string" ? item.dish : item.dish._id) === dishId
    )?.quantity ?? 0;

  const safeDishes = useMemo(
    () =>
      dishes.filter(
        (dish) =>
          !user?.profile.allergens.some((allergen) =>
            dish.allergens.includes(allergen)
          )
      ),
    [dishes, user]
  );

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase();

    return safeDishes
      .filter(
        (dish) => !query || dish.name.toLowerCase().includes(query)
      )
      .filter((dish) => diet === "all" || dish.vegType === diet)
      .filter((dish) => !jainOnly || dish.jainFriendly)
      .sort((a, b) =>
        sortBy === "price-low"
          ? a.price - b.price
          : sortBy === "price-high"
            ? b.price - a.price
            : b.rating - a.rating
      );
  }, [safeDishes, search, diet, jainOnly, sortBy]);

  if (loading) return <PageLoader />;

  if (!user || !restaurant) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-5 bg-[#faf9f6] px-5 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-100">
          <Store size={30} className="text-orange-600" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-extrabold text-stone-900">
            Restaurant unavailable
          </h1>
          <p className="mt-2 text-sm text-stone-500">
            {error || "We couldn't load this restaurant."}
          </p>
        </div>
        <Link
          href="/restaurants"
          className="rounded-xl bg-orange-500 px-6 py-3 text-sm font-bold text-stone-950"
        >
          Explore restaurants
        </Link>
      </main>
    );
  }

  const hiddenCount = dishes.length - safeDishes.length;
  const budget = user.profile.budget;
  const cartSubtotal = cart?.subtotal ?? 0;

  const clearFilters = () => {
    setSearch("");
    setDiet("all");
    setJainOnly(false);
    setSortBy("rating");
  };

  return (
    <main className="min-h-screen bg-[#faf9f6]">
      <HomeHeader user={user} />

      {/* Restaurant hero */}
      <section className="relative isolate overflow-hidden bg-[#171714] text-white">
        {restaurant.imageUrl && (
          <div className="absolute inset-0 -z-20">
            <Image
              src={restaurant.imageUrl}
              alt={restaurant.name}
              fill
              priority
              sizes="100vw"
              className="object-cover opacity-30"
            />
          </div>
        )}

        <div className="absolute inset-0 -z-10 bg-linear-to-r from-[#171714] via-[#171714]/90 to-[#171714]/55" />
        <div className="absolute -right-32 -top-40 -z-10 h-96 w-96 rounded-full bg-orange-500/20 blur-[110px]" />

        <div className="mx-auto max-w-7xl px-5 py-10 sm:py-14 lg:px-8">
          <Link
            href="/restaurants"
            className="inline-flex items-center gap-2 text-xs font-semibold text-stone-300 transition hover:text-orange-400"
          >
            <ArrowLeft size={14} />
            All restaurants
          </Link>

          <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-orange-400/25 bg-orange-400/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-orange-300">
                <Sparkles size={13} />
                Discover the menu
              </span>

              <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-white sm:text-6xl">
                {restaurant.name}
              </h1>

              <p className="mt-3 text-sm font-medium text-stone-300">
                {restaurant.cuisine}
              </p>

              {restaurant.description && (
                <p className="mt-4 max-w-xl text-sm leading-7 text-stone-300">
                  {restaurant.description}
                </p>
              )}

              <div className="mt-7 flex flex-wrap gap-2">
                <span
                  className={`flex items-center gap-2 rounded-full px-3 py-2 text-xs font-bold ${
                    restaurant.isOpen
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      restaurant.isOpen ? "bg-green-600" : "bg-red-600"
                    }`}
                  />
                  {restaurant.isOpen ? "Open now" : "Currently closed"}
                </span>

                <span className="flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-xs font-bold text-stone-900">
                  <Star size={13} className="fill-amber-400 text-amber-500" />
                  {restaurant.rating.toFixed(1)}
                </span>

                <span className="flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-xs font-bold text-stone-900">
                  <Clock3 size={13} />
                  {restaurant.openHours}
                </span>

                <span className="flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-xs font-bold text-stone-900">
                  <MapPin size={13} />
                  {restaurant.city}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 lg:w-64">
              <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur-md">
                <UtensilsCrossed size={19} className="text-orange-400" />
                <p className="mt-3 font-display text-2xl font-extrabold">
                  {safeDishes.length}
                </p>
                <p className="mt-1 text-xs text-stone-400">Safe dishes</p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur-md">
                <ShieldCheck size={19} className="text-green-400" />
                <p className="mt-3 font-display text-2xl font-extrabold">
                  {hiddenCount}
                </p>
                <p className="mt-1 text-xs text-stone-400">Filtered out</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Menu filters */}
      <section className="sticky top-0 z-30 border-b border-stone-200/80 bg-[#faf9f6]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-5 py-4 lg:px-8">
          <div className="flex min-w-52 flex-1 items-center gap-3 rounded-xl border border-stone-200 bg-white px-4 py-3 transition focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-100">
            <Search size={16} className="shrink-0 text-stone-500" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={`Search ${restaurant.name} menu...`}
              aria-label="Search dishes"
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-stone-400"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="text-stone-400 hover:text-stone-800"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {DIETS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setDiet(option.value)}
                aria-pressed={diet === option.value}
                className={`flex items-center gap-2 rounded-full border px-3.5 py-2.5 text-xs font-bold transition ${
                  diet === option.value
                    ? "border-stone-900 bg-stone-900 text-white"
                    : "border-stone-200 bg-white text-stone-600 hover:border-orange-300"
                }`}
              >
                <span className={`h-2 w-2 rounded-full ${option.dot}`} />
                {option.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setJainOnly((value) => !value)}
            aria-pressed={jainOnly}
            className={`rounded-full border px-4 py-2.5 text-xs font-bold transition ${
              jainOnly
                ? "border-green-600 bg-green-50 text-green-800"
                : "border-stone-200 bg-white text-stone-600 hover:border-green-400"
            }`}
          >
            <span className="flex items-center gap-2">
              <Leaf size={14} />
              Jain friendly
            </span>
          </button>

          <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-3 py-2.5">
            <SlidersHorizontal size={14} className="text-stone-500" />
            <select
              value={sortBy}
              onChange={(event) =>
                setSortBy(event.target.value as SortOption)
              }
              aria-label="Sort dishes"
              className="max-w-36 bg-transparent text-xs font-bold text-stone-700 outline-none"
            >
              <option value="rating">Top rated</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
            </select>
          </div>
        </div>
      </section>

      {/* Menu and cart */}
      <section className="mx-auto grid max-w-7xl items-start gap-7 px-5 py-9 lg:grid-cols-[minmax(0,1fr)_350px] lg:px-8">
        <div className="min-w-0">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-orange-600">
                Fresh from the kitchen
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-stone-900">
                Explore the menu
              </h2>
              <p className="mt-2 text-sm text-stone-500">
                {visible.length} dishes available
              </p>
            </div>

            {user.profile.allergens.length > 0 && (
              <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-3 py-2 text-xs font-semibold text-green-800">
                <ShieldCheck size={15} />
                Your allergen preferences are active
              </div>
            )}
          </div>

          <div className="mt-6 rounded-2xl border border-orange-200/70 bg-orange-50/70 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-stone-800">
                  Your food preferences
                </p>
                <p className="mt-1 text-xs text-stone-600">
                  Maximum price per dish: {formatPrice(budget)}
                </p>
              </div>
              <ShieldCheck size={20} className="text-orange-600" />
            </div>

            {user.profile.allergens.length > 0 && (
              <p className="mt-2 text-xs text-stone-600">
                Excluding: {user.profile.allergens.join(", ")}
              </p>
            )}
          </div>

          {error && (
            <div
              role="alert"
              className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {error}
              <button
                type="button"
                onClick={() => setError("")}
                aria-label="Dismiss error"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {hiddenCount > 0 && (
            <p className="mt-5 flex items-center gap-2 text-xs font-semibold text-green-800">
              <ShieldCheck size={15} />
              {hiddenCount} dishes hidden because of your allergen profile.
            </p>
          )}

          {visible.length === 0 ? (
            <div className="mt-6 rounded-[1.8rem] border border-dashed border-stone-300 bg-white px-5 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50">
                <Search size={27} className="text-orange-600" />
              </div>
              <h3 className="mt-5 font-display text-xl font-extrabold text-stone-900">
                No dishes found
              </h3>
              <p className="mt-2 text-sm text-stone-500">
                Try a different search or update your filters.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 rounded-xl bg-stone-900 px-5 py-3 text-xs font-bold text-white transition hover:bg-orange-500 hover:text-stone-950"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {visible.map((dish) => {
                const quantity = quantityOf(dish._id);
                const canAfford = dish.price <= budget;

                return (
                  <DishCard
                    key={dish._id}
                    dish={dish}
                    quantity={quantity}
                    adding={addingId === dish._id}
                    canAfford={canAfford}
                    restaurantOpen={restaurant.isOpen}
                    onAdd={() => void addItem(dish._id, false)}
                  />
                );
              })}
            </div>
          )}

          {!restaurant.isOpen && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-semibold text-red-700">
              This restaurant is currently closed. You can browse the menu,
              but adding dishes is unavailable.
            </div>
          )}
        </div>

        {/* Cart sidebar */}
        <aside className="overflow-hidden rounded-[1.8rem] border border-stone-200 bg-white shadow-sm lg:sticky lg:top-28">
          <div className="bg-[#1b1b18] p-5 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag size={19} className="text-orange-400" />
                <h2 className="font-display text-lg font-extrabold">
                  Your cart
                </h2>
              </div>
              <span className="rounded-full bg-orange-500 px-3 py-1 text-xs font-extrabold text-stone-950">
                {itemCount} items
              </span>
            </div>
            {items.length > 0 && (
              <p className="mt-2 text-xs text-stone-400">
                From {cart?.restaurant?.name}
              </p>
            )}
          </div>

          <div className="p-5">
            {items.length === 0 ? (
              <div className="py-7 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50">
                  <ShoppingBag size={24} className="text-orange-500" />
                </div>
                <p className="mt-4 text-sm font-bold text-stone-800">
                  Your cart is waiting
                </p>
                <p className="mt-2 text-xs leading-5 text-stone-500">
                  Add something delicious from this menu to get started.
                </p>
              </div>
            ) : (
              <>
                <ul className="max-h-64 space-y-4 overflow-y-auto">
                  {items.map((item) => (
                    <li
                      key={
                        typeof item.dish === "string"
                          ? item.dish
                          : item.dish._id
                      }
                      className="flex justify-between gap-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-stone-800">
                          <span className="text-orange-700">
                            {item.quantity} ×
                          </span>{" "}
                          {item.name}
                        </p>
                        <p className="mt-1 text-xs text-stone-400">
                          {formatPrice(item.price)} each
                        </p>
                      </div>
                      <span className="shrink-0 font-bold text-stone-900">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 space-y-3 border-t border-dashed border-stone-200 pt-5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-stone-600">
                      Subtotal
                    </span>
                    <span className="font-display text-xl font-extrabold text-stone-900">
                      {formatPrice(cartSubtotal)}
                    </span>
                  </div>

                  <p className="text-[11px] leading-5 text-stone-500">
                    Delivery fees and taxes are calculated during checkout.
                  </p>

                  <Link
                    href="/cart"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 py-3.5 text-sm font-extrabold text-stone-950 transition hover:bg-orange-400"
                  >
                    Review cart
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </>
            )}
          </div>
        </aside>
      </section>

      {/* Mobile cart shortcut */}
      {itemCount > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-stone-200 bg-white/95 p-3 backdrop-blur-xl lg:hidden">
          <Link
            href="/cart"
            className="flex items-center justify-between rounded-xl bg-stone-900 px-5 py-3.5 text-white"
          >
            <span className="flex items-center gap-2 text-sm font-bold">
              <ShoppingBag size={17} />
              View cart · {itemCount} items
            </span>
            <span className="flex items-center gap-2 text-sm font-extrabold text-orange-400">
              {formatPrice(cartSubtotal)}
              <ArrowRight size={16} />
            </span>
          </Link>
        </div>
      )}

      {/* Restaurant switch confirmation */}
      {pendingDishId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="switch-title"
            className="w-full max-w-md overflow-hidden rounded-[1.8rem] border border-stone-200 bg-white shadow-2xl"
          >
            <div className="bg-[#1b1b18] p-6 text-white">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-500/15 text-orange-400">
                <ShoppingBag size={22} />
              </div>
              <h2
                id="switch-title"
                className="mt-4 font-display text-xl font-extrabold"
              >
                Switch restaurant?
              </h2>
              <p className="mt-2 text-sm leading-6 text-stone-300">
                Your cart contains items from another restaurant. Continuing
                will clear the existing cart and add this dish.
              </p>
            </div>

            <div className="p-6">
              {error && (
                <p role="alert" className="mb-4 text-sm text-red-700">
                  {error}
                </p>
              )}

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setPendingDishId(null)}
                  disabled={addingId !== null}
                  className="flex-1 rounded-xl border border-stone-200 py-3 text-xs font-bold text-stone-700 transition hover:bg-stone-50 disabled:opacity-50"
                >
                  Keep current cart
                </button>

                <button
                  type="button"
                  onClick={() => void addItem(pendingDishId, true)}
                  disabled={addingId !== null}
                  className="flex-1 rounded-xl bg-orange-500 py-3 text-xs font-extrabold text-stone-950 transition hover:bg-orange-400 disabled:opacity-60"
                >
                  {addingId ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader2 size={14} className="animate-spin" />
                      Switching...
                    </span>
                  ) : (
                    "Clear cart & add dish"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default function RestaurantDetailsPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <MenuContent />
    </Suspense>
  );
}
