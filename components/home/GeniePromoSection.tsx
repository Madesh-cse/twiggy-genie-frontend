"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ShieldCheck } from "lucide-react";

const EXAMPLES = [
  { prompt: "Find dinner under ₹300", filter: "Applying your ₹300 budget" },
  { prompt: "Suggest Jain-friendly food", filter: "Keeping only Jain-friendly dishes" },
  { prompt: "Find top-rated biryani", filter: "Sorting biryani by rating" },
  { prompt: "Show dishes without peanuts", filter: "Removing dishes with peanuts" },
];

const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-orange-400";

export default function GeniePromoSection() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [active, setActive] = useState(0);
  const example = EXAMPLES[active];
  const steps = ["Searching restaurant menus", example.filter, "Shortlisting dishes for you", "Preparing your cart for review"];

  const ask = (prompt: string) => {
    if (prompt.trim()) router.push(`/genie?prompt=${encodeURIComponent(prompt.trim())}`);
  };

  return (
    <section className="py-8 sm:py-12">
      <div className="grid grid-cols-1 gap-8 rounded-2xl bg-deep-charcoal p-4 text-white sm:p-8 lg:grid-cols-2 lg:items-center lg:gap-12 lg:p-12">
        <div className="min-w-0">
          <h2 className="font-display text-3xl font-bold leading-tight tracking-tight text-white! sm:text-4xl lg:text-5xl">
            Say what you crave.
            <span className="block text-orange-400">Genie does the rest.</span>
          </h2>
          <p className="mt-3 max-w-lg text-sm leading-6 text-stone-300">
            Describe your craving, budget and food rules in your own words, and skip the endless scrolling.
          </p>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              ask(text);
            }}
            className="mt-6 flex flex-col gap-2 sm:flex-row sm:rounded-xl sm:bg-white sm:p-1.5 sm:focus-within:ring-2 sm:focus-within:ring-orange-400"
          >
            <input value={text} onChange={(event) => setText(event.target.value)} placeholder="What are you craving today?" aria-label="Ask your Genie" className="h-12 w-full min-w-0 rounded-lg bg-white px-3 text-base text-deep-charcoal outline-none focus:ring-2 focus:ring-orange-400 sm:h-11 sm:flex-1 sm:text-sm sm:focus:ring-0" />
            <button type="submit" className={`h-12 shrink-0 rounded-lg bg-tangerine-orange px-5 text-sm font-semibold text-deep-charcoal hover:bg-orange-600 sm:h-11 ${FOCUS}`}>
              Ask Genie
            </button>
          </form>
          <p className="mt-5 text-xs font-medium text-stone-400">Try an example</p>
          <div className="mt-2 grid grid-cols-1 gap-2 min-[400px]:grid-cols-2 sm:flex sm:flex-wrap">
            {EXAMPLES.map((item, index) => (
              <button key={item.prompt} type="button" onClick={() => setActive(index)} aria-pressed={active === index} className={`min-h-10 rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${FOCUS} ${active === index ? "border-white bg-white text-deep-charcoal" : "border-white/20 text-stone-200 hover:border-white/50"}`}>
                {item.prompt}
              </button>
            ))}
          </div>
        </div>
        <div className="min-w-0 border-t border-white/15 pt-6 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0">
          <p className="text-xs text-stone-400">Example of how it works</p>
          <p className="ml-auto mt-3 w-fit max-w-[85%] wrap-break-words rounded-2xl rounded-br-sm bg-white/10 px-3.5 py-2.5 text-sm">
            {example.prompt}
          </p>
          <ol className="mt-4 divide-y divide-white/10">
            {steps.map((label) => (
              <li key={label} className="flex items-center gap-3 py-2.5 text-[13px] text-stone-200">
                <Check size={14} className="shrink-0 text-green-400" />
                <span className="min-w-0">{label}</span>
              </li>
            ))}
          </ol>
          <button type="button" onClick={() => ask(example.prompt)} className={`mt-4 h-11 w-full rounded-lg border border-white/25 text-[13px] font-semibold hover:border-white/60 ${FOCUS}`}>
            Try this with Genie
          </button>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-stone-400">
            <ShieldCheck size={13} className="shrink-0" />
            You confirm before any order is placed
          </p>
        </div>
      </div>
    </section>
  );
}