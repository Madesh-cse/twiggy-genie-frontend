"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { MapPin, Search, ShoppingBag, Sparkles, LogOut, Utensils,} from "lucide-react";
import type { CurrentUser } from "@/services/profile.service";

interface HomeHeaderProps {
  user: CurrentUser;
}

const navigation = [
  { label: "Discover", href: "/" },
  { label: "Restaurants", href: "#restaurants" },
  { label: "Genie AI", href: "/genie" },
  { label: "Orders", href: "/orders" },
];

export default function HomeHeader({ user }: HomeHeaderProps) {
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem("twiggy_token");
    sessionStorage.removeItem("twiggy_token");
    router.replace("/login");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-stone-200 bg-white">
      <div className="mx-auto flex h-18 max-w-360 items-center justify-between gap-5 px-5 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-tangerine-orange text-deep-charcoal">
            <Sparkles size={21} />
          </div>

          <div>
            <h1 className="font-display text-base font-extrabold">
              Twiggy Genie
            </h1>
            <p className="text-[10px] text-stone-500">
              AI Food Copilot
            </p>
          </div>
        </Link>

        <div className="hidden items-center gap-2 rounded-full bg-stone-50 px-3 py-2 xl:flex">
          <MapPin size={16} className="text-orange-600" />
          <div>
            <p className="text-[10px] text-stone-500">Delivering to</p>
            <p className="text-xs font-bold">{user.profile.city}</p>
          </div>
        </div>

        <form
          className="hidden max-w-57.5 flex-1 items-center rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 lg:flex"
          onSubmit={(event) => {
            event.preventDefault();
            const input = event.currentTarget.elements.namedItem(
              "search"
            ) as HTMLInputElement | null;

            if (input?.value.trim()) {
              router.push(
                `/restaurants?search=${encodeURIComponent(input.value.trim())}`
              );
            }
          }}
        >
          <Search size={16} className="shrink-0 text-stone-400" />
          <input
            name="search"
            placeholder="Search restaurants..."
            aria-label="Search restaurants"
            className="ml-2 w-full bg-transparent text-xs outline-none"
          />
        </form>

        <nav className="hidden items-center gap-5 xl:flex">
          {navigation.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={`whitespace-nowrap text-xs font-semibold transition hover:text-orange-600 ${
                item.label === "Discover"
                  ? "rounded-lg bg-orange-50 px-3 py-2 text-orange-700"
                  : "text-stone-600"
              }`}
            >
              {item.label === "Genie AI" && (
                <Sparkles size={13} className="mr-1 inline" />
              )}
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/cart"
            aria-label="Shopping cart"
            className="flex items-center gap-2 rounded-xl border border-stone-200 px-3 py-2.5 transition hover:bg-orange-50"
          >
            <ShoppingBag size={17} />
            <span className="hidden text-xs font-semibold sm:inline">
              Cart
            </span>
          </Link>

          <div className="hidden items-center gap-2 rounded-full border border-stone-200 px-3 py-2 sm:flex">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-orange-100 text-orange-700">
              <Utensils size={14} />
            </div>
            <span className="max-w-20 truncate text-xs font-semibold">
              {user.name.split(" ")[0]}
            </span>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            aria-label="Logout"
            title="Logout"
            className="rounded-xl border border-stone-200 p-2.5 text-stone-600 transition hover:bg-red-50 hover:text-red-600"
          >
            <LogOut size={17} />
          </button>
        </div>
      </div>
    </header>
  );
}
