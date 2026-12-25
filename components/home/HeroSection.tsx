"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Search, ShieldCheck, ShoppingBag, Sparkles, Wallet } from "lucide-react";
import type { CurrentUser } from "@/services/profile.service";

interface HeroSectionProps {
  user: CurrentUser;
  restaurantCount: number;
  heroImageUrl?: string;
}

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=1400&q=80&auto=format&fit=crop";
const CRAVINGS = ["biryani", "masala dosa", "noodles", "something sweet"];
const POPULAR = ["Biryani", "South Indian", "North Indian", "Chinese", "Desserts"];
const EASE = [0.22, 1, 0.36, 1] as const;
const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-orange-600 focus-visible:ring-offset-2";

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: EASE },
});

export default function HeroSection({ user, restaurantCount, heroImageUrl = FALLBACK_IMAGE }: HeroSectionProps) {
  const { city, diet, budget, allergens } = user.profile;
  const reducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reducedMotion) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % CRAVINGS.length), 2600);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  const prompts = ["Ready in 30 mins", `Dinner under ₹${budget}`, "Healthy food"];
  const highlights = [
    { icon: ShieldCheck, title: "Diet aware", text: `Matched to ${diet}`, position: "left-0 top-[14%]" },
    { icon: Wallet, title: "Within budget", text: `Under ₹${budget}`, position: "right-0 top-[44%]" },
    { icon: ShoppingBag, title: "Your approval", text: "Before every order", position: "bottom-[18%] left-0" },
  ];
  const steps = [
    { title: "Tell Genie your craving", text: "Type it in your own words, in English, Hindi or Hinglish." },
    { title: "See dishes that fit", text: `Picks follow your ${diet} diet, allergens and ₹${budget} budget.` },
    { title: "Review and approve", text: "Check your cart and total. Nothing is ordered until you confirm." },
  ];
  const ring = `${restaurantCount} kitchens in ${city} • ${diet} picks • under ₹${budget} • `.toUpperCase();

  return (
    <MotionConfig reducedMotion="user">
      <section className="relative overflow-hidden border-b border-stone-200 bg-warm-cream">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-5 py-10 sm:py-14 lg:grid-cols-[1.1fr_0.9fr] lg:px-8 lg:py-20">
          <div className="min-w-0">
            <h1 className="font-display text-[44px] font-extrabold leading-[1.02] tracking-tight text-deep-charcoal sm:text-6xl lg:text-7xl">
              <span className="sr-only">Craving something? Ask Genie.</span>
              <motion.span aria-hidden {...rise(0)} className="block">Craving</motion.span>
              <span aria-hidden className="relative block h-[1.15em] overflow-hidden">
                <AnimatePresence initial={false}>
                  <motion.span key={CRAVINGS[index]} initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "-100%" }} transition={{ duration: 0.6, ease: EASE }} className="absolute inset-0 whitespace-nowrap text-[0.85em] text-orange-600 sm:text-[1em]">
                    {CRAVINGS[index]}?
                  </motion.span>
                </AnimatePresence>
              </span>
            </h1>
            <motion.p {...rise(0.1)} className="mt-4 max-w-md text-base leading-7 text-stone-600">
              Meals matched to your diet, allergens and budget. Search for yourself, or let Genie choose with you.
            </motion.p>
            <motion.form {...rise(0.2)} action="/restaurants" className="mt-7 flex max-w-xl items-center gap-2 rounded-full border border-stone-300 bg-white p-1.5 pl-4 transition focus-within:border-orange-600 focus-within:shadow-[0_0_0_4px_rgba(234,88,12,0.15)]">
              <Search size={18} className="shrink-0 text-stone-400" />
              <input type="search" name="search" autoComplete="off" placeholder="Restaurants or cuisines" aria-label="Search restaurants or cuisines" className="h-11 min-w-0 flex-1 border-0! bg-transparent text-base text-deep-charcoal shadow-none! outline-none! ring-0! sm:text-sm" />
              <button type="submit" className={`h-11 shrink-0 rounded-full bg-deep-charcoal px-5 text-sm font-semibold text-white transition hover:bg-orange-700 ${FOCUS}`}>
                Search
              </button>
            </motion.form>
            <motion.ul {...rise(0.3)} className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
              {POPULAR.map((item) => (
                <li key={item}>
                  <Link href={`/restaurants?search=${encodeURIComponent(item)}`} className={`text-[13px] font-medium text-stone-600 underline decoration-stone-300 underline-offset-4 hover:text-orange-700 hover:decoration-orange-600 ${FOCUS}`}>
                    {item}
                  </Link>
                </li>
              ))}
            </motion.ul>
            <motion.div {...rise(0.35)} className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href="/genie" className={`group flex h-12 items-center justify-center gap-2 rounded-full bg-orange-600 px-6 text-sm font-semibold text-white hover:bg-orange-700 ${FOCUS}`}>
                <Sparkles size={16} />
                Meet your Genie
                <ArrowRight size={16} className="transition group-hover:translate-x-1" />
              </Link>
              <Link href="#restaurants" className={`flex h-12 items-center justify-center rounded-full border border-stone-300 bg-white px-6 text-sm font-semibold text-stone-800 hover:border-stone-900 ${FOCUS}`}>
                Explore {restaurantCount} restaurants
              </Link>
            </motion.div>
            <motion.div {...rise(0.4)} className="mt-9 border-t border-stone-200 pt-5">
              <p className="text-sm font-semibold text-stone-900">Ask Genie</p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {prompts.map((prompt) => (
                  <motion.div key={prompt} whileHover={{ y: -3 }} whileTap={{ scale: 0.96 }}>
                    <Link href={`/genie?prompt=${encodeURIComponent(prompt)}`} className={`block rounded-full border border-stone-300 bg-white px-4 py-2 text-[13px] font-medium text-stone-700 hover:border-orange-600 hover:text-orange-700 ${FOCUS}`}>
                      {prompt}
                    </Link>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
          <div className="relative mx-auto aspect-square w-full max-w-115">
            <motion.svg aria-hidden viewBox="0 0 100 100" animate={{ rotate: 360 }} transition={{ duration: 40, repeat: Infinity, ease: "linear" }} className="absolute inset-0 h-full w-full">
              <path id="hero-ring" fill="none" d="M50 4a46 46 0 1 1 0 92a46 46 0 1 1 0-92" />
              <text className="fill-stone-500 font-semibold" fontSize="3.4">
                <textPath href="#hero-ring" textLength="286">{ring}</textPath>
              </text>
            </motion.svg>
            <motion.div initial={{ scale: 0.7, rotate: -25, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ duration: 1.1, ease: EASE }} className="absolute inset-[10%] overflow-hidden rounded-full border-8 border-white bg-stone-100 shadow-[0_30px_60px_-20px_rgba(68,35,10,0.35)]">
              <motion.div whileHover={{ scale: 1.08, rotate: 6 }} transition={{ duration: 0.8, ease: EASE }} className="relative h-full w-full">
                <Image src={heroImageUrl} alt="Freshly served food" fill priority sizes="(max-width: 1024px) 90vw, 40vw" className="object-cover" />
              </motion.div>
            </motion.div>
            {highlights.map(({ icon: Icon, title, text, position }, order) => (
              <motion.div key={title} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, delay: 0.9 + order * 0.2, ease: EASE }} className={`absolute ${position}`}>
                <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 4, delay: order * 0.8, repeat: Infinity, ease: "easeInOut" }} className="flex items-center gap-2 rounded-2xl border border-stone-200 bg-white p-2 pr-3 shadow-lg sm:p-3">
                  <Icon size={18} className="shrink-0 text-orange-600" />
                  <div>
                    <p className="text-xs font-semibold text-stone-900">{title}</p>
                    <p className="text-[11px] capitalize text-stone-500">{text}</p>
                  </div>
                </motion.div>
              </motion.div>
            ))}
            <motion.p {...rise(0.8)} className="absolute bottom-[6%] left-1/2 w-max max-w-full -translate-x-1/2 rounded-full bg-deep-charcoal px-4 py-2 text-xs font-medium capitalize text-white">
              {diet} diet • {allergens.length} allergens filtered
            </motion.p>
          </div>
        </div>
        <div className="border-t border-stone-200 bg-white">
          <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
            <h2 className="font-display text-2xl font-bold tracking-tight text-deep-charcoal">How Genie works</h2>
            <ol className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
              {steps.map((step, order) => (
                <motion.li key={step.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: order * 0.15, ease: EASE }} className="relative border-t-2 border-stone-200 pt-4">
                  <motion.span aria-hidden initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.3 + order * 0.4, ease: EASE }} className="absolute inset-x-0 -top-0.5 h-0.5 origin-left bg-orange-600" />
                  <p className="text-sm font-bold text-orange-700">{order + 1}</p>
                  <h3 className="mt-1 text-base font-semibold text-stone-900">{step.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-stone-600">{step.text}</p>
                </motion.li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}