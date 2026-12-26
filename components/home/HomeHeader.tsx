"use client";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ClipboardList, Compass, LogOut, MapPin, Menu, Search, ShoppingBag, Sparkles, UserRound, UtensilsCrossed, X } from "lucide-react";
import type { CurrentUser } from "@/services/profile.service";
import { CART_UPDATED_EVENT, getCart, type Cart } from "@/services/cart.service";
interface HomeHeaderProps {
  user: CurrentUser;
}
const NAVIGATION = [
  { label: "Discover", href: "/", icon: Compass },
  { label: "Restaurants", href: "/restaurants", icon: UtensilsCrossed },
  { label: "Genie AI", href: "/genie", icon: Sparkles },
  { label: "Orders", href: "/orders", icon: ClipboardList },
];
const countItems = (cart: Cart) =>
  typeof cart.totalItems === "number"
    ? cart.totalItems
    : cart.items.reduce((total, item) => total + item.quantity, 0);
export default function HomeHeader({ user }: HomeHeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [cartCount, setCartCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const closeMenu = () => setMenuOpen(false);
  useEffect(() => {
    let active = true;
    const loadCartCount = async () => {
      try {
        const cart = await getCart();
        if (active) setCartCount(countItems(cart));
      } catch {
        return;
      }
    };
    const handleCartUpdate = (event: Event) => {
      setCartCount(countItems((event as CustomEvent<Cart>).detail));
    };
    void loadCartCount();
    window.addEventListener(CART_UPDATED_EVENT, handleCartUpdate);
    return () => {
      active = false;
      window.removeEventListener(CART_UPDATED_EVENT, handleCartUpdate);
    };
  }, []);
  useEffect(() => {
    if (!menuOpen) return;
    const desktop = window.matchMedia("(min-width: 80rem)");
    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    const handleResize = () => {
      if (desktop.matches) setMenuOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    desktop.addEventListener("change", handleResize);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      desktop.removeEventListener("change", handleResize);
    };
  }, [menuOpen]);
  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = String(new FormData(event.currentTarget).get("search") ?? "").trim();
    if (!query) return;
    closeMenu();
    router.push(`/restaurants?search=${encodeURIComponent(query)}`);
  };
  const handleLogout = () => {
    localStorage.removeItem("twiggy_token");
    sessionStorage.removeItem("twiggy_token");
    router.replace("/login");
  };
  return (
    <>
      <header className="sticky top-0 z-50 border-b border-stone-200 bg-white">
        <div className="mx-auto flex h-18 max-w-360 items-center justify-between gap-3 px-4 sm:gap-5 sm:px-5 lg:px-8">
          <Link href="/" className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-tangerine-orange text-deep-charcoal">
              <Sparkles size={21} />
            </div>
            <div className="min-w-0">
              <h1 className="truncate font-display text-base font-extrabold">Twiggy Genie</h1>
              <p className="text-[10px] text-stone-500">AI Food Copilot</p>
            </div>
          </Link>
          <div className="hidden items-center gap-2 rounded-full bg-stone-50 px-3 py-2 xl:flex">
            <MapPin size={16} className="text-orange-600" />
            <div>
              <p className="text-[10px] text-stone-500">Delivering to</p>
              <p className="text-xs font-bold">{user.profile.city}</p>
            </div>
          </div>
          <form onSubmit={handleSearch} className="hidden max-w-57.5 flex-1 items-center rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 lg:flex">
            <Search size={16} className="shrink-0 text-stone-400" />
            <input name="search" placeholder="Search restaurants..." aria-label="Search restaurants" className="ml-2 w-full bg-transparent text-xs outline-none" />
          </form>
          <nav className="hidden items-center gap-5 xl:flex">
            {NAVIGATION.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={`whitespace-nowrap text-xs font-semibold transition hover:text-orange-600 ${isActive(item.href) ? "rounded-lg bg-orange-50 px-3 py-2 text-orange-700" : "text-stone-600"}`}
              >
                {item.label === "Genie AI" && <Sparkles size={13} className="mr-1 inline" />}
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            <Link href="/cart" aria-label={`Shopping cart with ${cartCount} items`} className="relative flex items-center gap-2 rounded-xl border border-stone-200 px-3 py-2.5 transition hover:bg-orange-50">
              <ShoppingBag size={19} />
              <span className="hidden text-xs font-semibold sm:inline">Cart</span>
              {cartCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-orange-500 px-1 text-[10px] font-extrabold text-white shadow-sm">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>
            <Link href="/profile" aria-label="My profile" title="My Profile" className="hidden items-center gap-2 rounded-full border border-stone-200 px-3 py-2 transition hover:border-orange-300 hover:bg-orange-50 sm:flex">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-orange-100 text-orange-700">
                <UserRound size={14} />
              </div>
              <span className="max-w-20 truncate text-xs font-semibold">{user.name.split(" ")[0]}</span>
            </Link>
            <button type="button" onClick={handleLogout} aria-label="Logout" title="Logout" className="hidden rounded-xl border border-stone-200 p-2.5 text-stone-600 transition hover:bg-red-50 hover:text-red-600 sm:block">
              <LogOut size={17} />
            </button>
            <button type="button" onClick={() => setMenuOpen(true)} aria-label="Open menu" aria-expanded={menuOpen} aria-controls="mobile-sidebar" className="rounded-xl border border-stone-200 p-2.5 text-stone-700 transition hover:bg-orange-50 xl:hidden">
              <Menu size={19} />
            </button>
          </div>
        </div>
      </header>
      <div onClick={closeMenu} aria-hidden="true" className={`fixed inset-0 z-60 bg-black/40 transition-opacity duration-300 motion-reduce:transition-none xl:hidden ${menuOpen ? "opacity-100" : "pointer-events-none opacity-0"}`} />
      <aside
        id="mobile-sidebar"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className={`fixed right-0 top-0 z-70 flex h-dvh w-80 max-w-[85vw] flex-col bg-white shadow-2xl transition-[translate,visibility] duration-300 motion-reduce:transition-none xl:hidden ${menuOpen ? "visible translate-x-0" : "invisible translate-x-full"}`}
      >
        <div className="flex items-center justify-between gap-3 border-b border-stone-200 p-4">
          <Link href="/profile" onClick={closeMenu} className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-orange-100 text-orange-700">
              <UserRound size={20} />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{user.name}</p>
              <p className="text-xs text-stone-500">View profile</p>
            </div>
          </Link>
          <button type="button" onClick={closeMenu} aria-label="Close menu" className="rounded-xl border border-stone-200 p-2 text-stone-600">
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          <div className="flex items-center gap-3 rounded-xl bg-orange-50 px-3 py-3">
            <MapPin size={18} className="shrink-0 text-orange-600" />
            <div>
              <p className="text-[11px] text-stone-500">Delivering to</p>
              <p className="text-sm font-bold">{user.profile.city}</p>
            </div>
          </div>
          <form onSubmit={handleSearch} className="flex items-center rounded-xl border border-stone-200 bg-stone-50 px-3 py-3">
            <Search size={17} className="shrink-0 text-stone-400" />
            <input name="search" enterKeyHint="search" placeholder="Search restaurants..." aria-label="Search restaurants" className="ml-2 w-full bg-transparent text-base outline-none" />
          </form>
          <nav className="flex flex-col gap-1">
            {NAVIGATION.map(({ label, href, icon: Icon }) => (
              <Link key={label} href={href} onClick={closeMenu} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${isActive(href) ? "bg-orange-50 text-orange-700" : "text-stone-700 hover:bg-stone-50"}`}>
                <Icon size={18} />
                {label}
              </Link>
            ))}
            <Link href="/cart" onClick={closeMenu} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${isActive("/cart") ? "bg-orange-50 text-orange-700" : "text-stone-700 hover:bg-stone-50"}`}>
              <ShoppingBag size={18} />
              Cart
              {cartCount > 0 && <span className="ml-auto rounded-full bg-orange-500 px-2 py-0.5 text-[10px] font-extrabold text-white">{cartCount > 99 ? "99+" : cartCount}</span>}
            </Link>
          </nav>
        </div>
        <div className="border-t border-stone-200 p-4">
          <button type="button" onClick={handleLogout} className="flex w-full items-center justify-center gap-2 rounded-xl border border-stone-200 py-3 text-sm font-semibold text-stone-700 transition hover:bg-red-50 hover:text-red-600">
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}