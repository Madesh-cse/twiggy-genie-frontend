"use client";

import Image from "next/image";
import Link from "next/link";
import type { PointerEvent } from "react";
import { MotionConfig, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { ArrowRight, BadgeCheck, Clock3, Heart, MapPin, Search, ShieldCheck, ShoppingBag, Sparkles, Star, Wallet, Zap, type LucideIcon } from "lucide-react";
import type { CurrentUser } from "@/services/profile.service";

interface HeroSectionProps {
  user: CurrentUser;
  restaurantCount: number;
  heroImageUrl?: string;
}

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=1400&q=80&auto=format&fit=crop";
const POPULAR = ["Biryani", "South Indian", "North Indian", "Chinese", "Desserts"];
const SPRING = { stiffness: 120, damping: 20 };
const CONTAINER = { hidden: {}, visible: { transition: { staggerChildren: 0.1 } } };
const ITEM = { hidden: { opacity: 0, y: 28 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6 } } };
const genieHref = (prompt: string) => `/genie?prompt=${encodeURIComponent(prompt)}`;

function HeroContent({ city, restaurantCount }: { city: string; restaurantCount: number }) {
  return (
    <motion.div variants={CONTAINER} initial="hidden" animate="visible">
      <motion.p variants={ITEM} className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white px-4 py-2 text-xs font-bold text-stone-700 shadow-sm">
        <span className="h-2 w-2 animate-pulse rounded-full bg-green-500" />
        <MapPin size={14} className="text-orange-600" />
        {restaurantCount} kitchens in {city}
      </motion.p>
      <motion.h1 variants={ITEM} className="mt-6 font-display text-5xl font-extrabold leading-[1.08] tracking-tight text-deep-charcoal sm:text-6xl lg:text-[68px]">
        Your cravings.
        <span className="block">Your choices.</span>
        <span className="hero-gradient">One Genie.</span>
      </motion.h1>
      <motion.p variants={ITEM} className="mt-5 max-w-lg text-base leading-8 text-stone-600">
        Discover meals matched to your diet, allergens, location and budget, or tell your AI food companion what you’re craving.
      </motion.p>
      <motion.form variants={ITEM} action="/restaurants" className="mt-7 flex max-w-xl items-center gap-2 rounded-2xl border border-orange-200 bg-white p-2 shadow-xl shadow-orange-900/5 focus-within:border-orange-500 focus-within:ring-4 focus-within:ring-orange-100">
        <Search size={20} className="ml-2 shrink-0 text-orange-500" />
        <input name="search" placeholder="Search restaurants or cuisines" aria-label="Search restaurants or cuisines" className="min-w-0 flex-1 bg-transparent px-2 py-3 text-sm" />
        <button type="submit" className="rounded-xl bg-tangerine-orange px-5 py-3 text-sm font-bold text-deep-charcoal transition hover:bg-orange-600 active:scale-95">
          Explore
        </button>
      </motion.form>
      <motion.div variants={ITEM} className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-stone-500">Trending:</span>
        {POPULAR.map((item) => (
          <Link key={item} href={`/restaurants?search=${encodeURIComponent(item)}`} className="rounded-full border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 transition hover:-translate-y-1 hover:border-orange-400">
            {item}
          </Link>
        ))}
      </motion.div>
      <motion.div variants={ITEM} className="mt-7 flex flex-wrap gap-3">
        <Link href="#restaurants" className="group flex h-12 items-center gap-3 rounded-xl bg-deep-charcoal px-6 text-sm font-bold text-white transition hover:-translate-y-1">
          Explore restaurants
          <ArrowRight size={17} className="transition group-hover:translate-x-1" />
        </Link>
        <Link href="/genie" className="group flex h-12 items-center gap-3 rounded-xl border border-orange-200 bg-white px-6 text-sm font-bold text-stone-800 transition hover:-translate-y-1 hover:bg-orange-50">
          <Sparkles size={18} className="text-orange-500 transition duration-500 group-hover:rotate-180" />
          Meet your Genie
        </Link>
      </motion.div>
    </motion.div>
  );
}

function FloatingCard({ icon: Icon, title, text, position, delay }: { icon: LucideIcon; title: string; text: string; position: string; delay: number }) {
  return (
    <div className={`absolute translate-z-16 ${position}`}>
      <motion.div animate={{ y: [0, -12, 0] }} transition={{ duration: 5, delay, repeat: Infinity, ease: "easeInOut" }} className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-2xl shadow-orange-900/15">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
          <Icon size={20} />
        </span>
        <div>
          <p className="text-xs font-extrabold text-stone-800">{title}</p>
          <p className="text-[11px] text-stone-500">{text}</p>
        </div>
      </motion.div>
    </div>
  );
}

function HeroVisual({ imageUrl, diet, allergenCount }: { imageUrl: string; diet: string; allergenCount: number }) {
  const reducedMotion = useReducedMotion();
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [10, -10]), SPRING);
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-12, 12]), SPRING);
  const handleMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    mouseX.set((event.clientX - box.left) / box.width - 0.5);
    mouseY.set((event.clientY - box.top) / box.height - 0.5);
  };
  const reset = () => {
    mouseX.set(0);
    mouseY.set(0);
  };
  const dietName = diet.charAt(0).toUpperCase() + diet.slice(1);
  return (
    <div onPointerMove={handleMove} onPointerLeave={reset} className="relative mx-auto w-full max-w-lg px-3 py-6 perspective-distant">
      <div className="pointer-events-none absolute inset-10 rounded-full bg-orange-300/40 blur-[90px]" />
      <motion.div style={{ rotateX, rotateY, transformStyle: "preserve-3d" }} className="relative">
        <div className="rounded-4xl bg-white p-2.5 shadow-[0_35px_80px_-25px_rgba(139,68,25,0.35)]">
          <div className="relative aspect-square overflow-hidden rounded-3xl bg-orange-100">
            <Image src={imageUrl} alt="Freshly served Indian food" fill priority sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
            <div className="absolute inset-0 bg-linear-to-t from-black/70 to-transparent" />
            <p className="absolute bottom-20 left-5 text-2xl font-extrabold text-white">Deliciously yours.</p>
          </div>
        </div>
        <FloatingCard icon={BadgeCheck} title={`${dietName} profile active`} text={`${allergenCount} allergens avoided`} position="-left-4 top-8" delay={0} />
        <FloatingCard icon={Star} title="Smart food picks" text="Powered by Genie AI" position="-right-4 top-1/3" delay={1} />
        <FloatingCard icon={Zap} title="Fast discovery" text="Find your next meal" position="-bottom-4 left-6" delay={2} />
      </motion.div>
    </div>
  );
}

function PromptBar({ budget }: { budget: number }) {
  const prompts = [
    { icon: Clock3, text: "Ready in 30 mins" },
    { icon: Wallet, text: `Dinner under ₹${budget}` },
    { icon: Heart, text: "Healthy food" },
  ];
  return (
    <motion.div variants={ITEM} initial="hidden" whileInView="visible" viewport={{ once: true }} className="mt-14 flex flex-col justify-between gap-4 rounded-3xl border border-orange-100 bg-white p-5 shadow-xl shadow-orange-900/5 lg:flex-row lg:items-center">
      <div>
        <p className="flex items-center gap-2 text-sm font-extrabold text-stone-800">
          <Sparkles size={18} className="text-orange-500" />
          Not sure what to eat?
        </p>
        <p className="mt-1 text-xs text-stone-500">Let Genie build the right meal for you.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {prompts.map(({ icon: Icon, text }) => (
          <Link key={text} href={genieHref(text)} className="flex items-center gap-2 rounded-xl bg-orange-50 px-4 py-3 text-xs font-bold text-orange-900 transition hover:-translate-y-1 hover:bg-orange-100">
            <Icon size={14} />
            {text}
            <ArrowRight size={13} />
          </Link>
        ))}
      </div>
    </motion.div>
  );
}

function FeatureGrid({ budget }: { budget: number }) {
  const features = [
    { icon: ShieldCheck, title: "Diet and allergen aware", text: "Recommendations respect your food preferences." },
    { icon: Wallet, title: "Budget first", text: `Smart picks under ₹${budget}.` },
    { icon: ShoppingBag, title: "Your choice, always", text: "You approve every order before it is placed." },
  ];
  return (
    <motion.ul variants={CONTAINER} initial="hidden" whileInView="visible" viewport={{ once: true }} className="mt-5 grid gap-4 md:grid-cols-3">
      {features.map(({ icon: Icon, title, text }) => (
        <motion.li key={title} variants={ITEM} whileHover={{ y: -8 }} className="flex items-start gap-4 rounded-2xl border border-orange-100 bg-white p-5 shadow-sm hover:shadow-xl">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
            <Icon size={22} />
          </span>
          <div>
            <h2 className="text-sm font-extrabold text-stone-800">{title}</h2>
            <p className="mt-1 text-xs leading-6 text-stone-500">{text}</p>
          </div>
        </motion.li>
      ))}
    </motion.ul>
  );
}

export default function HeroSection({ user, restaurantCount, heroImageUrl = FALLBACK_IMAGE }: HeroSectionProps) {
  const { city, diet, budget, allergens } = user.profile;
  return (
    <MotionConfig reducedMotion="user">
      <section className="relative isolate overflow-hidden border-b border-orange-100 bg-warm-cream py-12 lg:py-16">
        <div className="hero-grid pointer-events-none absolute inset-0 -z-10 opacity-[0.05]" />
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
            <HeroContent city={city} restaurantCount={restaurantCount} />
            <HeroVisual imageUrl={heroImageUrl} diet={diet} allergenCount={allergens.length} />
          </div>
          <PromptBar budget={budget} />
          <FeatureGrid budget={budget} />
        </div>
      </section>
    </MotionConfig>
  );
}