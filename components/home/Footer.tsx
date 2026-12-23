"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ShieldCheck, Sparkles } from "lucide-react";

const wishes = [
  "Veg dinner under ₹400",
  "Jain comfort meal in 30 mins",
  "High-protein lunch for two",
];

const links = [
  { label: "Discover", href: "/" },
  { label: "Restaurants", href: "/restaurants" },
  { label: "Genie AI", href: "/genie" },
  { label: "Orders", href: "/orders" },
  { label: "Profile", href: "/profile" },
];

export default function Footer() {
  const router = useRouter();
  const [wish, setWish] = useState("");
  const askGenie = (text: string) => {
    if (text.trim()) router.push(`/genie?q=${encodeURIComponent(text.trim())}`);
  };
  return (
    <footer className="relative overflow-hidden rounded-t-[40px] bg-deep-charcoal text-white">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-orange-500/30 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-5 pt-16 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="mx-auto flex h-14 w-14 animate-pulse items-center justify-center rounded-2xl bg-tangerine-orange text-deep-charcoal">
            <Sparkles size={28} />
          </span>
          <h2 className="mt-5 font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
            Still hungry? <span className="text-orange-400">Make a wish.</span>
          </h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              askGenie(wish);
            }}
            className="mt-8 flex items-center gap-2 rounded-full bg-white p-2"
          >
            <input
              value={wish}
              onChange={(e) => setWish(e.target.value)}
              placeholder="I wish for a spicy paneer biryani..."
              aria-label="Tell Genie what you want to eat"
              className="min-w-0 flex-1 bg-transparent px-4 text-sm text-deep-charcoal outline-none"
            />
            <button
              type="submit"
              className="flex shrink-0 items-center gap-2 rounded-full bg-tangerine-orange px-5 py-3 text-sm font-bold text-deep-charcoal transition hover:bg-orange-600"
            >
              Grant it
              <ArrowRight size={16} />
            </button>
          </form>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {wishes.map((item, index) => (
              <button
                type="button"
                key={item}
                onClick={() => askGenie(item)}
                className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-stone-200 transition hover:-translate-y-1 hover:border-orange-400 hover:text-orange-300"
              >
                Wish {index + 1}: {item}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-14 flex flex-col items-center justify-between gap-5 border-t border-white/10 pt-6 md:flex-row">
          <nav aria-label="Footer" className="flex flex-wrap justify-center gap-6">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="text-sm text-stone-400 transition hover:text-orange-400">
                {link.label}
              </Link>
            ))}
          </nav>
          <p className="flex items-center gap-1.5 text-xs text-stone-500">
            <ShieldCheck size={14} />
            No order is placed without your confirmation
          </p>
        </div>
        <p
          aria-hidden="true"
          className="mt-8 select-none whitespace-nowrap bg-linear-to-b from-white/20 to-transparent bg-clip-text text-center font-display text-[13vw] font-extrabold leading-none tracking-tighter text-transparent xl:text-[170px]"
        >
          Twiggy Genie
        </p>
      </div>
    </footer>
  );
}