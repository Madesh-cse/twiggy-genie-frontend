"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import HomeHeader from "@/components/home/HomeHeader";
import HeroSection from "@/components/home/HeroSection";
import CuisineSection from "@/components/home/CuisineSection";
import RestaurantSection from "@/components/home/RestaurantSection";
import TrendingDishes from "@/components/home/TrendingDishes";
import {getCurrentUser,type CurrentUser,} from "@/services/profile.service";
import {searchRestaurants,type Restaurant,} from "@/services/restaurant.service";
import PersonalizedDishes from "@/components/home/PersonalizedDishes";
import GeniePromoSection from "@/components/home/GeniePromoSection";
import ContextualRecommendations from "@/components/home/ContextualRecommendations";
import Footer from "@/components/home/Footer";

export default function HomePage() {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [restaurantCount, setRestaurantCount] = useState(0);
  const [selectedCuisine, setSelectedCuisine] = useState<string | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadHomePage = async () => {
      const token =
        localStorage.getItem("twiggy_token") ||
        sessionStorage.getItem("twiggy_token");

      if (!token) {
        window.location.replace("/login");
        return;
      }

      try {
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
        setRestaurantCount(result.pagination.total);
      } catch {
        setError("Unable to load your homepage. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    void loadHomePage();
  }, []);

  const filteredRestaurants = selectedCuisine
    ? restaurants.filter(
        (restaurant) => restaurant.cuisine === selectedCuisine
      )
    : restaurants;

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-warm-cream">
        <p className="text-sm text-stone-500">
          Preparing your Twiggy Genie experience...
        </p>
      </main>
    );
  }

  if (error || !user) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-warm-cream p-6">
        <p className="text-center text-sm text-red-600">
          {error || "Please sign in to continue."}
        </p>

        <Link
          href="/login"
          className="rounded-xl bg-tangerine-orange px-5 py-3 text-sm font-bold"
        >
          Go to login
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-warm-cream">
      <HomeHeader user={user} />

      <HeroSection
        user={user}
        restaurantCount={restaurantCount}
        heroImageUrl={restaurants[0]?.imageUrl}
      />

      <div className="mx-auto max-w-360 px-5 pb-12 lg:px-8">
        <CuisineSection
          restaurants={restaurants}
          selectedCuisine={selectedCuisine}
          onSelectCuisine={setSelectedCuisine}
        />
        <RestaurantSection
          restaurants={filteredRestaurants}
          loading={false}
        />
        <TrendingDishes
          restaurants={restaurants}
          profile={user.profile}
        />
        <ContextualRecommendations />
        <PersonalizedDishes
          restaurants={restaurants}
          profile={user.profile}
        />
        <GeniePromoSection />
      </div>
      <Footer />
    </main>
  );
}
