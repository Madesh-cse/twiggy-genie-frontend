"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import axios from "axios";
import { ArrowLeft, Check, Clock3, Leaf, Loader2, MapPin, Plus, Search, ShieldCheck, ShoppingBag, Star, Store } from "lucide-react";
import HomeHeader from "@/components/home/HomeHeader";
import { getCurrentUser, type CurrentUser } from "@/services/profile.service";
import { searchRestaurants, type Restaurant } from "@/services/restaurant.service";
import api from "@/lib/api";
import { addDishToCart, type Dish } from "@/services/dish.service";
import { getCart, switchRestaurantAndAddItem, type Cart } from "@/services/cart.service";

interface MenuResponse {
  data: { dishes: Dish[] };
}

type DietFilter = "all" | "veg" | "egg" | "nonveg";
type SortOption = "rating" | "price-low" | "price-high";

const DIETS: { value: DietFilter; label: string; dot: string }[] = [
  { value: "all", label: "All", dot: "bg-stone-400" },
  { value: "veg", label: "Veg", dot: "bg-green-600" },
  { value: "egg", label: "Egg", dot: "bg-amber-500" },
  { value: "nonveg", label: "Non-veg", dot: "bg-red-600" },
];

const formatPrice = (price: number) => `₹${price.toLocaleString("en-IN")}`;

function PageLoader() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-50">
      <Loader2 size={32} className="animate-spin text-orange-600" />
    </main>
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
      const result = await searchRestaurants({ city: currentUser.profile.city, page: 1, limit: 50, sortBy: "rating", sortOrder: "desc" });
      const selected = result.restaurants.find((item) => item.externalId === restaurantId);
      if (!selected) {
        setError("Restaurant not found in your city.");
        return;
      }
      setRestaurant(selected);
      const response = await api.get<MenuResponse>(`/api/v1/restaurants/${restaurantId}/menu`, {
        params: { page: 1, limit: 50, sortBy: "rating", sortOrder: "desc" },
      });
      setDishes(response.data.data.dishes);
      await refreshCart();
    } catch {
      setError("Unable to load restaurant details.");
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
      if (replaceCart) await switchRestaurantAndAddItem(dishId);
      else await addDishToCart(dishId);
      setPendingDishId(null);
      await refreshCart();
    } catch (err) {
      if (!replaceCart && axios.isAxiosError(err) && err.response?.status === 409) setPendingDishId(dishId);
      else setError("Could not add this dish to your cart.");
    } finally {
      setAddingId(null);
    }
  };

  if (loading) return <PageLoader />;

  if (!user || !restaurant) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-stone-50 px-5 text-center">
        <Store size={40} className="text-orange-600" />
        <p className="text-sm text-stone-600">{error || "We couldn't load this restaurant."}</p>
        <Link href="/restaurants" className="rounded-xl bg-tangerine-orange px-5 py-3 text-sm font-bold text-deep-charcoal">
          Back to restaurants
        </Link>
      </main>
    );
  }

  const query = search.trim().toLowerCase();
  const safeDishes = dishes.filter((dish) => !user.profile.allergens.some((allergen) => dish.allergens.includes(allergen)));
  const hiddenCount = dishes.length - safeDishes.length;
  const visible = safeDishes
    .filter((dish) => !query || dish.name.toLowerCase().includes(query))
    .filter((dish) => diet === "all" || dish.vegType === diet)
    .filter((dish) => !jainOnly || dish.jainFriendly)
    .sort((a, b) => (sortBy === "price-low" ? a.price - b.price : sortBy === "price-high" ? b.price - a.price : b.rating - a.rating));
  const items = cart?.items ?? [];
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);
  const quantityOf = (dishId: string) => items.find((item) => (typeof item.dish === "string" ? item.dish : item.dish._id) === dishId)?.quantity ?? 0;

  return (
    <main className="min-h-screen bg-stone-50">
      <HomeHeader user={user} />
      <section className="relative bg-deep-charcoal text-white">
        {restaurant.imageUrl && <Image src={restaurant.imageUrl} alt={restaurant.name} fill priority sizes="100vw" className="object-cover" />}
        <div className="absolute inset-0 bg-linear-to-r from-black via-black/80 to-black/30" />
        <div className="relative mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-14">
          <Link href="/restaurants" className="inline-flex items-center gap-2 text-xs font-semibold text-stone-200! hover:text-orange-400!">
            <ArrowLeft size={14} />
            All restaurants
          </Link>
          <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-white! sm:text-5xl">{restaurant.name}</h1>
          <p className="mt-2 text-sm text-stone-200">{restaurant.cuisine}</p>
          {restaurant.description && <p className="mt-3 max-w-xl text-sm leading-6 text-stone-300">{restaurant.description}</p>}
          <div className="mt-6 flex flex-wrap gap-2 text-xs font-bold">
            <span className={`rounded-full px-3 py-2 ${restaurant.isOpen ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
              {restaurant.isOpen ? "Open now" : "Currently closed"}
            </span>
            <span className="flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-stone-900">
              <Star size={13} className="fill-amber-400 text-amber-500" />
              {restaurant.rating.toFixed(1)}
            </span>
            <span className="flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-stone-900">
              <Clock3 size={13} />
              {restaurant.openHours}
            </span>
            <span className="flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-stone-900">
              <MapPin size={13} />
              {restaurant.city}
            </span>
          </div>
        </div>
      </section>
      <div className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-5 py-4 lg:px-8">
          <div className="flex min-w-60 flex-1 items-center gap-3 rounded-xl bg-stone-100 px-4 py-2.5 focus-within:ring-2 focus-within:ring-orange-400">
            <Search size={16} className="text-stone-500" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={`Search in ${restaurant.name}`} aria-label="Search dishes" className="w-full bg-transparent text-sm outline-none" />
          </div>
          {DIETS.map((option) => (
            <button key={option.value} type="button" onClick={() => setDiet(option.value)} aria-pressed={diet === option.value} className={`flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold ${diet === option.value ? "border-orange-500 bg-orange-50 text-orange-900" : "border-stone-200 text-stone-600"}`}>
              <span className={`h-2 w-2 rounded-full ${option.dot}`} />
              {option.label}
            </button>
          ))}
          <button type="button" onClick={() => setJainOnly(!jainOnly)} aria-pressed={jainOnly} className={`rounded-full border px-4 py-2 text-xs font-bold ${jainOnly ? "border-green-600 bg-green-50 text-green-800" : "border-stone-200 text-stone-600"}`}>
            Jain friendly
          </button>
          <select value={sortBy} onChange={(event) => setSortBy(event.target.value as SortOption)} aria-label="Sort dishes" className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-bold">
            <option value="rating">Top rated</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
          </select>
        </div>
      </div>
      <div className="mx-auto grid max-w-7xl items-start gap-6 px-5 py-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:px-8">
        <section>
          <h2 className="font-display text-2xl font-extrabold text-deep-charcoal">
            Menu <span className="text-stone-400">({visible.length})</span>
          </h2>
          {hiddenCount > 0 && (
            <p className="mt-2 flex items-center gap-2 text-xs font-semibold text-green-800">
              <ShieldCheck size={14} />
              {hiddenCount} dishes hidden based on your allergen profile
            </p>
          )}
          {error && !pendingDishId && (
            <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>
          )}
          {visible.length === 0 ? (
            <p className="mt-5 rounded-3xl border border-dashed border-stone-300 bg-white p-12 text-center text-sm text-stone-600">No dishes match your filters.</p>
          ) : (
            <div className="mt-5 space-y-4">
              {visible.map((dish) => {
                const quantity = quantityOf(dish._id);
                const mark = DIETS.find((option) => option.value === dish.vegType) ?? DIETS[0];
                return (
                  <article key={dish._id} className="group flex flex-col-reverse gap-5 rounded-3xl border border-stone-200 bg-white p-5 transition hover:border-orange-300 hover:shadow-lg sm:flex-row">
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-2 text-xs font-bold text-stone-600">
                        <span className={`h-2.5 w-2.5 rounded-full ${mark.dot}`} />
                        {mark.label}
                        {dish.jainFriendly && <span className="text-green-700">· Jain friendly</span>}
                      </p>
                      <h3 className="mt-2 font-display text-lg font-extrabold text-deep-charcoal">{dish.name}</h3>
                      <p className="mt-1 font-display text-xl font-extrabold text-deep-charcoal">{formatPrice(dish.price)}</p>
                      <p className="mt-3 flex flex-wrap items-center gap-2 text-xs text-stone-600">
                        <Star size={12} className="fill-amber-400 text-amber-500" />
                        {dish.rating.toFixed(1)} · {dish.prepMinutes} min · Spice {dish.spiceLevel}/5
                      </p>
                      {dish.allergens.length > 0 && <p className="mt-2 text-xs text-amber-700">Contains {dish.allergens.join(", ")}</p>}
                    </div>
                    <div className="shrink-0 sm:w-44">
                      <div className="relative flex h-36 items-center justify-center overflow-hidden rounded-2xl bg-stone-100 text-stone-400">
                        {dish.imageUrl ? <Image src={dish.imageUrl} alt={dish.name} fill sizes="(max-width: 640px) 100vw, 176px" className="object-cover transition duration-700 group-hover:scale-110" /> : <Leaf size={30} />}
                      </div>
                      <button type="button" onClick={() => void addItem(dish._id, false)} disabled={!restaurant.isOpen || addingId !== null} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-tangerine-orange py-2.5 text-xs font-bold text-deep-charcoal hover:bg-orange-600 disabled:opacity-50">
                        {addingId === dish._id ? <Loader2 size={14} className="animate-spin" /> : quantity > 0 ? <Check size={14} /> : <Plus size={14} />}
                        {quantity > 0 ? `In cart (${quantity}) · Add more` : "Add"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
        <aside className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm lg:sticky lg:top-24">
          <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-deep-charcoal">
            <ShoppingBag size={18} className="text-orange-600" />
            Your cart ({itemCount})
          </h2>
          {items.length === 0 ? (
            <p className="mt-4 text-sm text-stone-500">Your cart is empty. Add a dish to get started.</p>
          ) : (
            <>
              <p className="mt-1 text-xs text-stone-500">From {cart?.restaurant?.name}</p>
              <ul className="mt-4 max-h-64 space-y-3 overflow-y-auto">
                {items.map((item) => (
                  <li key={typeof item.dish === "string" ? item.dish : item.dish._id} className="flex justify-between gap-3 text-sm text-stone-700">
                    <span>
                      <strong>{item.quantity} ×</strong> {item.name}
                    </span>
                    <span className="shrink-0 font-bold">{formatPrice(item.price * item.quantity)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex items-center justify-between border-t border-dashed border-stone-200 pt-4">
                <span className="text-sm font-bold">Subtotal</span>
                <span className="font-display text-xl font-extrabold">{formatPrice(cart?.subtotal ?? 0)}</span>
              </div>
              <p className={`mt-1 text-xs font-semibold ${(cart?.subtotal ?? 0) > user.profile.budget ? "text-red-700" : "text-green-700"}`}>
                {(cart?.subtotal ?? 0) > user.profile.budget ? "Over" : "Within"} your {formatPrice(user.profile.budget)} budget
              </p>
              <Link href="/cart" className="mt-4 block rounded-xl bg-deep-charcoal py-3 text-center text-sm font-bold text-white! hover:bg-orange-700">
                Review cart
              </Link>
            </>
          )}
        </aside>
      </div>
      {pendingDishId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div role="dialog" aria-modal="true" aria-labelledby="switch-title" className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <h2 id="switch-title" className="font-display text-xl font-extrabold text-stone-900">Switch restaurant?</h2>
            <p className="mt-3 text-sm leading-6 text-stone-600">Your cart has dishes from another restaurant. Continuing will clear it and add this dish.</p>
            {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
            <div className="mt-6 flex gap-3">
              <button type="button" onClick={() => setPendingDishId(null)} disabled={addingId !== null} className="flex-1 rounded-xl border border-stone-300 py-3 text-sm font-bold text-stone-800">
                Keep current cart
              </button>
              <button type="button" onClick={() => void addItem(pendingDishId, true)} disabled={addingId !== null} className="flex-1 rounded-xl bg-tangerine-orange py-3 text-sm font-bold text-deep-charcoal disabled:opacity-60">
                {addingId ? "Adding..." : "Clear & add"}
              </button>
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