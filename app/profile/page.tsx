
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  UserRound,
  MapPin,
  Utensils,
  ShieldCheck,
  Wallet,
  Save,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  Leaf,
} from "lucide-react";

import HomeHeader from "@/components/home/HomeHeader";
import {
  getCurrentUser,
  updateUserProfile,
  type CurrentUser,
  type DietType,
} from "@/services/profile.service";

const ALLERGEN_OPTIONS = [
  { value: "peanut", label: "Peanuts" },
  { value: "dairy", label: "Dairy" },
  { value: "gluten", label: "Gluten" },
  { value: "soy", label: "Soy" },
  { value: "tree_nut", label: "Tree nuts" },
  { value: "egg", label: "Eggs" },
  { value: "shellfish", label: "Shellfish" },
];

const DIET_OPTIONS: {
  value: DietType;
  label: string;
  description: string;
}[] = [
  {
    value: "veg",
    label: "Vegetarian",
    description: "Vegetarian dishes only",
  },
  {
    value: "nonveg",
    label: "Non-vegetarian",
    description: "All food categories",
  },
  {
    value: "jain",
    label: "Jain",
    description: "Vegetarian and Jain-friendly dishes",
  },
  {
    value: "eggetarian",
    label: "Eggetarian",
    description: "Vegetarian and egg dishes",
  },
];

export default function ProfilePage() {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [name, setName] = useState("");
  const [diet, setDiet] = useState<DietType>("veg");
  const [allergens, setAllergens] = useState<string[]>([]);
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [budget, setBudget] = useState(500);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      const token =
        localStorage.getItem("twiggy_token") ||
        sessionStorage.getItem("twiggy_token");

      if (!token) {
        window.location.replace("/login");
        return;
      }

      try {
        const currentUser = await getCurrentUser();

        setUser(currentUser);
        setName(currentUser.name);
        setDiet(currentUser.profile.diet);
        setAllergens(currentUser.profile.allergens ?? []);
        setCity(currentUser.profile.city);
        setAddress(currentUser.profile.address ?? "");
        setBudget(currentUser.profile.budget);
      } catch {
        setError("Unable to load your profile. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    void loadProfile();
  }, []);

  const toggleAllergen = (value: string) => {
    setAllergens((previous) =>
      previous.includes(value)
        ? previous.filter((item) => item !== value)
        : [...previous, value]
    );
  };

  const handleReset = () => {
    if (!user) return;

    setName(user.name);
    setDiet(user.profile.diet);
    setAllergens(user.profile.allergens ?? []);
    setCity(user.profile.city);
    setAddress(user.profile.address ?? "");
    setBudget(user.profile.budget);
    setError("");
    setSuccess("");
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (name.trim().length < 2) {
      setError("Name must contain at least 2 characters.");
      return;
    }

    if (city.trim().length < 2) {
      setError("Please enter a valid city.");
      return;
    }

    if (!Number.isFinite(budget) || budget < 1 || budget > 100000) {
      setError("Budget must be between ₹1 and ₹1,00,000.");
      return;
    }

    try {
      setSaving(true);

      const updatedUser = await updateUserProfile({
        name: name.trim(),
        profile: {
          diet,
          allergens,
          city: city.trim(),
          address: address.trim(),
          budget,
        },
      });

      setUser(updatedUser);
      setName(updatedUser.name);
      setDiet(updatedUser.profile.diet);
      setAllergens(updatedUser.profile.allergens ?? []);
      setCity(updatedUser.profile.city);
      setAddress(updatedUser.profile.address ?? "");
      setBudget(updatedUser.profile.budget);

      setSuccess("Your profile has been updated successfully.");
    } catch (err: unknown) {
      const message =
        typeof err === "object" &&
        err !== null &&
        "response" in err &&
        typeof err.response === "object" &&
        err.response !== null &&
        "data" in err.response &&
        typeof err.response.data === "object" &&
        err.response.data !== null &&
        "message" in err.response.data &&
        typeof err.response.data.message === "string"
          ? err.response.data.message
          : "Unable to save your profile. Please try again.";

      setError(message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#faf9f6]">
        <div className="flex flex-col items-center gap-3">
          <LoaderCircle className="animate-spin text-orange-500" size={32} />
          <p className="text-sm font-medium text-stone-500">
            Loading your profile...
          </p>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#faf9f6] p-6">
        <div className="text-center">
          <p className="text-sm text-red-600">
            {error || "Unable to load your profile."}
          </p>
          <Link href="/login" className="mt-4 inline-block font-bold text-orange-600">
            Go to login
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#faf9f6]">
      <HomeHeader user={user} />

      <section className="bg-[#191916] text-white">
        <div className="mx-auto max-w-6xl px-5 py-10 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-stone-400 transition hover:text-orange-400"
          >
            <ArrowLeft size={15} />
            Back to home
          </Link>

          <div className="mt-7 flex flex-wrap items-center gap-5">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-500/15 text-orange-400">
              <UserRound size={30} />
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-400">
                Account settings
              </p>
              <h1 className="mt-1 text-3xl font-extrabold tracking-tight">
                Your profile
              </h1>
              <p className="mt-1 text-sm text-stone-400">
                Manage your identity and food preferences.
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-7 px-5 py-9 lg:grid-cols-[280px_minmax(0,1fr)] lg:px-8">
        <aside className="h-fit rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 font-extrabold text-orange-700">
              {user.name.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0">
              <p className="truncate font-bold text-stone-900">
                {user.name}
              </p>
              <p className="truncate text-xs text-stone-500">
                {user.email}
              </p>
            </div>
          </div>

          <div className="my-5 border-t border-stone-100" />

          <nav className="space-y-2 text-sm">
            <div className="flex items-center gap-3 rounded-xl bg-orange-50 px-4 py-3 font-bold text-orange-700">
              <UserRound size={17} />
              Personal profile
            </div>

            <a
              href="#preferences"
              className="flex items-center gap-3 rounded-xl px-4 py-3 font-medium text-stone-600 transition hover:bg-stone-50"
            >
              <Utensils size={17} />
              Food preferences
            </a>

            <a
              href="#delivery"
              className="flex items-center gap-3 rounded-xl px-4 py-3 font-medium text-stone-600 transition hover:bg-stone-50"
            >
              <MapPin size={17} />
              Delivery details
            </a>

            <Link
              href="/orders"
              className="flex items-center gap-3 rounded-xl px-4 py-3 font-medium text-stone-600 transition hover:bg-stone-50"
            >
              <ShieldCheck size={17} />
              My orders
            </Link>
          </nav>

          <div className="mt-6 rounded-2xl bg-orange-50 p-4">
            <Leaf size={19} className="text-orange-600" />
            <p className="mt-2 text-sm font-bold text-stone-800">
              Your preferences matter
            </p>
            <p className="mt-1 text-xs leading-5 text-stone-500">
              Genie uses your saved preferences to personalize food discovery.
            </p>
          </div>
        </aside>

        <form onSubmit={handleSave} className="min-w-0 space-y-6">
          {success && (
            <div
              role="status"
              className="flex items-center gap-3 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-800"
            >
              <CheckCircle2 size={19} />
              {success}
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <AlertCircle size={19} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <UserRound className="text-orange-600" size={21} />
              <div>
                <h2 className="font-extrabold text-stone-900">
                  Personal information
                </h2>
                <p className="mt-1 text-xs text-stone-500">
                  Your basic account details.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-xs font-bold text-stone-600">
                  Full name
                </span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  minLength={2}
                  maxLength={100}
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-xs font-bold text-stone-600">
                  Email address
                </span>
                <input
                  value={user.email}
                  readOnly
                  className="w-full cursor-not-allowed rounded-xl border border-stone-200 bg-stone-100 px-4 py-3 text-sm text-stone-500"
                />
                <span className="mt-1.5 block text-[11px] text-stone-400">
                  Email cannot be changed here.
                </span>
              </label>
            </div>
          </section>

          <section
            id="preferences"
            className="scroll-mt-24 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8"
          >
            <div className="mb-6 flex items-center gap-3">
              <Utensils className="text-orange-600" size={21} />
              <div>
                <h2 className="font-extrabold text-stone-900">
                  Food preferences
                </h2>
                <p className="mt-1 text-xs text-stone-500">
                  Tell Genie what kind of food you prefer.
                </p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {DIET_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setDiet(option.value)}
                  className={`rounded-2xl border p-4 text-left transition ${
                    diet === option.value
                      ? "border-orange-400 bg-orange-50 ring-2 ring-orange-100"
                      : "border-stone-200 hover:border-orange-200"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-stone-800">
                      {option.label}
                    </span>
                    <span
                      className={`h-4 w-4 rounded-full border-2 ${
                        diet === option.value
                          ? "border-orange-500 bg-orange-500 ring-2 ring-orange-100"
                          : "border-stone-300"
                      }`}
                    />
                  </div>
                  <p className="mt-2 text-xs text-stone-500">
                    {option.description}
                  </p>
                </button>
              ))}
            </div>

            <div className="my-7 border-t border-stone-100" />

            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-stone-800">
                  Food allergens
                </h3>
                <p className="mt-1 text-xs text-stone-500">
                  Select ingredients you want to avoid.
                </p>
              </div>
              <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-orange-700">
                {allergens.length} selected
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {ALLERGEN_OPTIONS.map((option) => {
                const selected = allergens.includes(option.value);

                return (
                  <label
                    key={option.value}
                    className={`flex cursor-pointer items-center gap-2 rounded-xl border p-3 text-sm transition ${
                      selected
                        ? "border-orange-300 bg-orange-50 text-orange-800"
                        : "border-stone-200 text-stone-600 hover:bg-stone-50"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => toggleAllergen(option.value)}
                      className="h-4 w-4 accent-orange-500"
                    />
                    <span className="font-medium">{option.label}</span>
                  </label>
                );
              })}
            </div>
          </section>

          <section
            id="delivery"
            className="scroll-mt-24 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8"
          >
            <div className="mb-6 flex items-center gap-3">
              <MapPin className="text-orange-600" size={21} />
              <div>
                <h2 className="font-extrabold text-stone-900">
                  Delivery information
                </h2>
                <p className="mt-1 text-xs text-stone-500">
                  Where should your food be delivered?
                </p>
              </div>
            </div>

            <div className="space-y-5">
              <label className="block">
                <span className="mb-2 block text-xs font-bold text-stone-600">
                  City
                </span>
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                  minLength={2}
                  maxLength={100}
                  placeholder="e.g. Bengaluru"
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-xs font-bold text-stone-600">
                  Full delivery address
                </span>
                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  maxLength={300}
                  rows={3}
                  placeholder="House number, street, area, landmark..."
                  className="w-full resize-y rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                />
              </label>
            </div>
          </section>

          <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <Wallet className="text-orange-600" size={21} />
              <div>
                <h2 className="font-extrabold text-stone-900">
                  Food budget
                </h2>
                <p className="mt-1 text-xs text-stone-500">
                  Maximum price allowed for an individual dish.
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-orange-50 p-5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-stone-600">
                  Maximum per dish
                </span>
                <span className="text-2xl font-extrabold text-orange-700">
                  ₹{budget.toLocaleString("en-IN")}
                </span>
              </div>

              <input
                type="range"
                min={100}
                max={2000}
                step={50}
                value={Math.min(budget, 2000)}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="mt-6 w-full cursor-pointer accent-orange-500"
                aria-label="Maximum price per dish"
              />

              <div className="mt-2 flex justify-between text-xs text-stone-500">
                <span>₹100</span>
                <span>₹2,000</span>
              </div>

              <label className="mt-5 block">
                <span className="mb-2 block text-xs font-bold text-stone-600">
                  Custom budget
                </span>
                <input
                  type="number"
                  min={1}
                  max={100000}
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                  className="w-full rounded-xl border border-orange-200 bg-white px-4 py-3 text-sm font-semibold text-stone-900 outline-none focus:ring-2 focus:ring-orange-100"
                />
              </label>
            </div>
          </section>

          <div className="sticky bottom-3 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white/95 p-4 shadow-lg backdrop-blur">
            <p className="hidden text-xs text-stone-500 sm:block">
              Your preferences are saved to your account.
            </p>

            <div className="ml-auto flex gap-3">
              <button
                type="button"
                onClick={handleReset}
                disabled={saving}
                className="rounded-xl border border-stone-200 px-5 py-3 text-sm font-bold text-stone-600 transition hover:bg-stone-50 disabled:opacity-50"
              >
                Reset
              </button>

              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3 text-sm font-extrabold text-stone-950 transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : (
                  <Save size={17} />
                )}
                {saving ? "Saving..." : "Save changes"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </main>
  );
}
