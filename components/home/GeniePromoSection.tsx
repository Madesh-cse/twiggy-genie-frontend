"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Bot, Check, Search, ShieldCheck, ShoppingBag, Sparkles, UtensilsCrossed } from "lucide-react";

const EXAMPLES = [
  { prompt: "Find dinner under ₹300", filter: "Applying your ₹300 budget" },
  { prompt: "Suggest Jain-friendly food", filter: "Keeping only Jain-friendly dishes" },
  { prompt: "Find top-rated biryani", filter: "Sorting biryani by rating" },
  { prompt: "Show dishes without peanuts", filter: "Removing dishes with peanuts" },
];

export default function GeniePromoSection() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [active, setActive] = useState(0);
  const example = EXAMPLES[active];
  const steps = [
    { icon: Search, label: "Searching restaurant menus" },
    { icon: ShieldCheck, label: example.filter },
    { icon: UtensilsCrossed, label: "Shortlisting dishes for you" },
    { icon: ShoppingBag, label: "Preparing your cart for review" },
  ];
  const ask = (prompt: string) => {
    if (prompt.trim()) router.push(`/genie?prompt=${encodeURIComponent(prompt.trim())}`);
  };
  return (
    <section className="py-16">
      <div className="relative overflow-hidden rounded-4xl bg-deep-charcoal p-6 text-white sm:p-10 lg:p-14">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 animate-pulse rounded-full bg-orange-500/25 blur-[100px]" />
        <div className="relative grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-orange-400/40 bg-orange-400/10 px-4 py-2 text-xs font-bold text-orange-300">
              <Sparkles size={14} />
              Your AI food copilot
            </p>
            <h2 className="mt-5 font-display text-4xl font-extrabold leading-tight tracking-tight text-white! sm:text-5xl">
              Say what you crave.
              <span className="block text-orange-400">Genie does the rest.</span>
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-7 text-stone-300">
              Describe your craving, budget and food rules in your own words, and skip the endless scrolling.
            </p>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                ask(text);
              }}
              className="mt-7 flex items-center gap-2 rounded-2xl bg-white p-2 focus-within:ring-4 focus-within:ring-orange-500/40"
            >
              <input value={text} onChange={(event) => setText(event.target.value)} placeholder="What are you craving today?" aria-label="Ask your Genie" className="min-w-0 flex-1 bg-transparent px-3 text-sm text-deep-charcoal outline-none" />
              <button type="submit" className="group flex shrink-0 items-center gap-2 rounded-xl bg-tangerine-orange px-5 py-3 text-sm font-bold text-deep-charcoal hover:bg-orange-600">
                Ask Genie
                <ArrowRight size={16} className="transition group-hover:translate-x-1" />
              </button>
            </form>
            <p className="mt-6 text-xs font-semibold text-stone-400">Try an example</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {EXAMPLES.map((item, index) => (
                <button key={item.prompt} type="button" onClick={() => setActive(index)} aria-pressed={active === index} className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${active === index ? "border-orange-500 bg-tangerine-orange text-deep-charcoal" : "border-white/20 text-stone-200 hover:border-orange-400"}`}>
                  {item.prompt}
                </button>
              ))}
            </div>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/5 p-5 sm:p-6">
            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-tangerine-orange text-deep-charcoal">
                <Bot size={23} />
              </span>
              <div>
                <p className="text-sm font-bold">Twiggy Genie</p>
                <p className="text-xs text-stone-400">Example of how it works</p>
              </div>
            </div>
            <div key={active}>
              <p className="hero-rise ml-auto mt-5 w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-tangerine-orange px-4 py-3 text-sm font-semibold text-deep-charcoal">
                {example.prompt}
              </p>
              <ol className="mt-4 space-y-2">
                {steps.map(({ icon: Icon, label }, index) => (
                  <li key={label} style={{ animationDelay: `${(index + 1) * 0.35}s` }} className="hero-rise flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-xs text-stone-200">
                    <Icon size={15} className="text-orange-400" />
                    <span className="flex-1">{label}</span>
                    <Check size={15} className="text-green-400" />
                  </li>
                ))}
              </ol>
            </div>
            <button type="button" onClick={() => ask(example.prompt)} className="mt-4 w-full rounded-xl border border-white/20 py-3 text-xs font-bold hover:border-orange-400 hover:text-orange-300">
              Try this with Genie
            </button>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-stone-400">
              <ShieldCheck size={13} />
              You confirm before any order is placed
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}