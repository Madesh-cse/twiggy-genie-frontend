"use client";

import Link from "next/link";
import {ArrowRight,Bot,Sparkles,MessageCircle,Utensils,} from "lucide-react";

const suggestions = [
  "Find dinner under ₹300",
  "Suggest Jain-friendly food",
  "Find top-rated biryani",
  "Show dishes without peanuts",
];

export default function GeniePromoSection() {
  return (
    <section className="py-16">
      <div className="relative overflow-hidden rounded-4xl bg-neutral-950 px-7 py-12 text-white sm:px-12 lg:px-16 lg:py-16">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-orange-500/20 blur-[100px]" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-orange-600/10 blur-[100px]" />

        <div className="relative grid items-center gap-12 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-orange-400/30 bg-orange-400/10 px-4 py-2 text-sm font-semibold text-orange-300">
              <Sparkles size={16} />
              YOUR AI FOOD COMPANION
            </div>

            <h2 className="max-w-xl font-display text-4xl font-bold leading-tight sm:text-5xl">
              Your cravings.
              <span className="block text-orange-400">
                Your words.
              </span>
              Our Genie.
            </h2>

            <p className="mt-5 max-w-lg text-base leading-7 text-neutral-400">
              Skip endless scrolling. Tell Genie what you are craving,
              your budget, and your food preferences. Let AI help you
              discover the right meal.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/genie"
                className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-orange-600"
              >
                <MessageCircle size={17} />
                Talk to Your Genie
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="rounded-3xl border border-white/10 bg-white/6 p-5 shadow-2xl backdrop-blur-sm sm:p-7">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500">
                  <Bot size={25} />
                </div>

                <div>
                  <h3 className="font-bold">Twiggy Genie</h3>
                  <p className="text-xs text-green-400">
                    <span className="mr-1 inline-block h-2 w-2 rounded-full bg-green-400" />
                    Ready to help
                  </p>
                </div>
              </div>

              <div className="mb-5 rounded-2xl rounded-tl-sm bg-white/10 p-4">
                <p className="text-sm leading-6 text-neutral-200">
                  Hi! What are you craving today? Tell me your
                  preferences and budget. I'll help you find something
                  delicious.
                </p>
              </div>

              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Try asking
              </p>

              <div className="flex flex-wrap gap-2">
                {suggestions.map((suggestion) => (
                  <Link
                    key={suggestion}
                    href={`/genie?prompt=${encodeURIComponent(suggestion)}`}
                    className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-left text-xs text-neutral-300 transition hover:border-orange-400/50 hover:bg-orange-500/10 hover:text-orange-300"
                  >
                    {suggestion}
                  </Link>
                ))}
              </div>

              <div className="mt-6 flex items-center gap-2 border-t border-white/10 pt-5 text-xs text-neutral-500">
                <Utensils size={14} />
                Personalized food discovery, powered by AI
              </div>
            </div>

            <div className="absolute -right-3 -top-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500 shadow-lg shadow-orange-500/30">
              <Sparkles size={22} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
