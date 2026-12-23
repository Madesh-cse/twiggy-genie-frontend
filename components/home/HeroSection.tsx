import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, MapPin, Search, ShieldCheck, ShoppingBag, Sparkles, Wallet } from "lucide-react";
import type { CurrentUser } from "@/services/profile.service";

interface HeroSectionProps {
  user: CurrentUser;
  restaurantCount: number;
  heroImageUrl?: string;
}

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=1400&q=80&auto=format&fit=crop";
const POPULAR = ["Biryani", "Dosa", "Paneer", "Noodles", "Desserts"];
const delay = (step: number) => ({ animationDelay: `${step * 0.1}s` });

export default function HeroSection({ user, restaurantCount, heroImageUrl = FALLBACK_IMAGE }: HeroSectionProps) {
  const { city, diet, budget, allergens } = user.profile;
  const prompts = [`Dinner under ₹${budget}`, "Something ready in 30 mins", "High-protein lunch for two"];
  const features = [
    { icon: ShieldCheck, title: "Diet and allergen aware", text: "Recommendations follow your saved profile." },
    { icon: Wallet, title: "Budget first", text: `Picks matched to your ₹${budget} meal budget.` },
    { icon: ShoppingBag, title: "You stay in control", text: "No order is placed without your confirmation." },
  ];
  return (
    <section className="relative overflow-hidden border-b border-stone-200 bg-warm-cream py-10 lg:py-14">
      <div className="hero-float pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-orange-300/30 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div>
            <p className="hero-rise inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-800">
              <MapPin size={13} className="animate-bounce text-orange-600" />
              {restaurantCount} kitchens in {city}
            </p>
            <h1 style={delay(1)} className="hero-rise mt-5 font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-deep-charcoal sm:text-[56px]">
              Good food. Better choices. <span className="hero-shimmer">One Genie.</span>
            </h1>
            <p style={delay(2)} className="hero-rise mt-5 max-w-xl text-base leading-7 text-stone-600">
              Discover neighbourhood kitchens matched to your diet, allergens and budget, or ask Genie to build your meal for you.
            </p>
            <div style={delay(3)} className="hero-rise">
              <form action="/restaurants" className="mt-6 flex max-w-xl items-center gap-3 rounded-2xl border border-stone-300 bg-white p-2 shadow-sm transition focus-within:border-orange-500 focus-within:shadow-xl focus-within:ring-4 focus-within:ring-orange-100">
                <Search size={18} className="ml-2 shrink-0 text-stone-500" />
                <input
                  name="search"
                  placeholder="Search restaurants, cuisines or dishes..."
                  aria-label="Search restaurants, cuisines or dishes"
                  className="min-w-0 flex-1 bg-transparent text-sm text-deep-charcoal outline-none"
                />
                <button type="submit" className="rounded-xl bg-deep-charcoal px-5 py-3 text-xs font-bold text-white transition hover:bg-stone-700 active:scale-95">
                  Find food
                </button>
              </form>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                <span className="text-stone-500">Popular:</span>
                {POPULAR.map((item) => (
                  <Link key={item} href={`/restaurants?search=${item}`} className="rounded-full border border-stone-200 bg-white px-3 py-1.5 font-semibold text-stone-700 transition hover:-translate-y-0.5 hover:border-orange-400">
                    {item}
                  </Link>
                ))}
              </div>
            </div>
            <div style={delay(4)} className="hero-rise mt-6 flex flex-wrap gap-3">
              <Link href="#restaurants" className="group inline-flex h-12 items-center gap-2 rounded-xl bg-tangerine-orange px-6 text-sm font-bold text-deep-charcoal transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-orange-500/40">
                Explore restaurants
                <ArrowRight size={16} className="transition group-hover:translate-x-1" />
              </Link>
              <Link href="/genie" className="group inline-flex h-12 items-center gap-2 rounded-xl border border-stone-300 bg-white px-6 text-sm font-bold text-deep-charcoal transition hover:-translate-y-0.5 hover:bg-orange-50">
                <Sparkles size={17} className="transition duration-500 group-hover:rotate-180" />
                Ask your Genie
              </Link>
            </div>
          </div>
          <div style={delay(2)} className="hero-rise overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-xl shadow-orange-900/10">
            <div className="relative aspect-16/11 overflow-hidden bg-stone-100">
              <Image src={heroImageUrl} alt="Dosa served with sambar and chutneys" fill priority sizes="(max-width: 1024px) 100vw, 50vw" className="hero-zoom object-cover" />
              <div className="hero-float absolute left-4 top-4 flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-xs font-bold text-stone-800 shadow-lg">
                <BadgeCheck size={16} className="text-green-600" />
                <span className="capitalize">{diet}</span> profile active
                {allergens.length > 0 && <span className="font-semibold text-stone-500">· {allergens.length} allergens avoided</span>}
              </div>
            </div>
            <div className="p-4">
              <p className="flex items-center gap-2 text-sm font-bold text-deep-charcoal">
                <Sparkles size={15} className="animate-pulse text-orange-600" />
                Try asking Genie
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {prompts.map((prompt) => (
                  <Link key={prompt} href={`/genie?q=${encodeURIComponent(prompt)}`} className="rounded-lg bg-orange-50 px-3 py-2 text-xs font-semibold text-orange-900 transition hover:-translate-y-0.5 hover:bg-orange-100">
                    {prompt}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
        <ul className="mt-10 grid gap-4 md:grid-cols-3">
          {features.map(({ icon: Icon, title, text }, index) => (
            <li key={title} style={delay(index + 4)} className="hero-rise">
              <div className="group flex h-full items-start gap-3 rounded-2xl border border-stone-200 bg-white p-4 transition hover:-translate-y-1 hover:border-orange-300 hover:shadow-lg">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-700 transition group-hover:rotate-6 group-hover:scale-110">
                  <Icon size={19} />
                </span>
                <div>
                  <h2 className="text-sm font-bold text-deep-charcoal">{title}</h2>
                  <p className="mt-1 text-xs leading-5 text-stone-500">{text}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}