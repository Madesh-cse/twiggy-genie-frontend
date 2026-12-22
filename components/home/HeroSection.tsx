import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Sparkles, Search } from "lucide-react";
import type { CurrentUser } from "@/services/profile.service";

interface HeroSectionProps {
  user: CurrentUser;
  restaurantCount: number;
  heroImageUrl?: string;
}

export default function HeroSection({ user, restaurantCount, heroImageUrl }: HeroSectionProps) {
  return (
    <section className="border-b border-stone-200 bg-warm-cream py-10 lg:py-14">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 lg:grid-cols-2 lg:gap-14 lg:px-8">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-800">
            <span className="h-2 w-2 rounded-full bg-tangerine-orange" />
            Your cravings. Your preferences. Your Genie.
          </div>
          <h1 className="font-display text-4xl font-extrabold leading-[1.12] tracking-tight text-deep-charcoal sm:text-[52px]">
            Good food. Better
            <br />
            choices. One Genie.
          </h1>
          <p className="mt-6 max-w-135 text-base leading-6 text-stone-600">
            Discover top neighborhood kitchens tailored to your dietary preferences, allergen
            filters, and budget—or ask Genie to curate and build your meal in seconds.
          </p>
          <form
            action="/restaurants"
            className="mt-6 flex h-14.5 max-w-xl items-center gap-3 rounded-xl border border-stone-300 bg-white pl-4 pr-4 shadow-sm transition focus-within:border-orange-500 focus-within:ring-2 focus-within:ring-orange-100"
          >
            <Search size={18} className="shrink-0 text-stone-500" />
            <input
              name="search"
              placeholder="Search restaurants, cuisines or dishes..."
              aria-label="Search restaurants, cuisines or dishes"
              className="min-w-0 flex-1 bg-transparent text-base text-deep-charcoal outline-none placeholder:text-stone-500"
            />
            <button
              type="submit"
              className="shrink-0 rounded-lg bg-deep-charcoal px-4 py-2 text-xs font-bold text-white transition hover:bg-stone-700"
            >
              Find food
            </button>
          </form>
          <div className="mt-6 flex flex-wrap gap-4">
            <Link
              href="#restaurants"
              className="inline-flex h-12 items-center rounded-xl bg-tangerine-orange px-6 text-sm font-bold text-deep-charcoal transition hover:bg-orange-600"
            >
              Explore restaurants
            </Link>
            <Link
              href="/genie"
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-stone-300 bg-white px-6 text-sm font-bold text-deep-charcoal transition hover:bg-orange-50"
            >
              <Sparkles size={17} />
              Ask your Genie
            </Link>
          </div>
        </div>
        <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
          <div className="relative aspect-16/10 bg-stone-100">
            {heroImageUrl ? (
              <Image
                src={heroImageUrl}
                alt="Food from a restaurant available on Twiggy Genie"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-stone-500">
                Food images are currently unavailable.
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 px-4 py-4">
            <div className="inline-flex items-center gap-1.5 rounded-md bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-800">
              <BadgeCheck size={14} />
              <span className="capitalize">{user.profile.diet}</span> profile active
            </div>
            <p className="text-xs text-stone-500">
              {restaurantCount} kitchens in {user.profile.city}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}