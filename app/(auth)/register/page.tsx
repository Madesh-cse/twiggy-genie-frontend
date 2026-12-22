"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Sparkles, CheckCircle2, Star } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import axios from "axios";
import { registerUser } from "@/services/auth.service";

const diets = [
  {
    value: "veg",
    label: "Vegetarian",
    description: "Pure veg dishes",
    color: "bg-green-600",
  },
  {
    value: "jain",
    label: "Jain",
    description: "No onion or garlic",
    color: "bg-amber-600",
  },
  {
    value: "eggetarian",
    label: "Eggetarian",
    description: "Veg + egg dishes",
    color: "bg-amber-600",
  },
  {
    value: "nonveg",
    label: "Non-vegetarian",
    description: "All kitchens",
    color: "bg-red-600",
  },
] as const;

const allergens = [
  "dairy",
  "gluten",
  "soy",
  "peanut",
  "tree_nut",
  "egg",
  "shellfish",
] as const;
const cities = ["Bengaluru", "Mumbai", "Delhi", "Hyderabad", "Pune", "Chennai"];
const budgets = [250, 400, 600, 1000];

export default function RegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [diet, setDiet] = useState("veg");
  const [selectedAllergens, setSelectedAllergens] = useState<string[]>([
    "peanut",
  ]);

  const [budget, setBudget] = useState(400);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    city: "Bengaluru",
    address: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const toggleAllergen = (allergen: string) => {
    setSelectedAllergens((current) =>
      current.includes(allergen)
        ? current.filter((item) => item !== allergen)
        : [...current, allergen],
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (form.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!Number.isFinite(budget) || budget < 100 || budget > 5000) {
      setError("Budget must be between ₹100 and ₹5,000.");
      return;
    }

    try {
      setLoading(true);

      const user = await registerUser({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        profile: {
          diet: diet as "veg" | "jain" | "eggetarian" | "nonveg",
          allergens: selectedAllergens,
          city: form.city,
          address: form.address.trim() || undefined,
          budget,
        },
      });

      setSuccess(`Welcome ${user.name}! Your account was created.`);
      router.push("/login");
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        setError(
          error.response?.data?.message ??
            "Registration failed. Please try again.",
        );
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm text-stone-900 placeholder:text-stone-400 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100";

  return (
    <main className="min-h-screen grid grid-cols-1 lg:grid-cols-12">
      <section className="lg:col-span-7 flex flex-col justify-between bg-warm-cream px-5 py-6 sm:px-10 lg:px-12 lg:py-10">
        <header className="flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-tangerine-orange text-deep-charcoal">
              <Star size={21} fill="currentColor" />
            </div>

            <div>
              <h2 className="font-display text-base font-bold">Twiggy Genie</h2>
              <p className="text-xs text-stone-500">AI Food Copilot</p>
            </div>
          </Link>

          <p className="text-xs text-stone-600 sm:text-sm">
            Already have an account?
            <Link
              href="/login"
              className="ml-1 font-semibold text-orange-800 hover:underline"
            >
              Sign in
            </Link>
          </p>
        </header>

        {/* REGISTRATION CARD */}
        <div className="mx-auto my-8 w-full max-w-2xl rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-8">
          <div className="mb-7">
            <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Create your Genie profile
            </h1>

            <p className="mt-2 text-sm leading-6 text-stone-500 sm:text-base">
              Personalize your dietary rules, allergens, and meal budget
              once—Genie handles the rest.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-7">
            {/* ACCOUNT DETAILS */}
            <section className="space-y-5">
              <h2 className="border-b border-stone-200 pb-3 font-display text-lg font-bold">
                Account & delivery details
              </h2>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-xs font-semibold">Full name</label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Ananya Rao"
                    autoComplete="name"
                    className={inputClass}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold">Email address</label>
                  <input
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="ananya@example.com"
                    autoComplete="email"
                    className={inputClass}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold">Password</label>

                  <div className="relative">
                    <input
                      name="password"
                      type={showPassword ? "text" : "password"}
                      value={form.password}
                      onChange={handleChange}
                      placeholder="At least 6 characters"
                      autoComplete="new-password"
                      className={`${inputClass} pr-12`}
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold">
                    Confirm password
                  </label>

                  <div className="relative">
                    <input
                      name="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      value={form.confirmPassword}
                      onChange={handleChange}
                      placeholder="Re-enter password"
                      autoComplete="new-password"
                      className={`${inputClass} pr-12`}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500"
                      aria-label="Toggle confirm password visibility"
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={19} />
                      ) : (
                        <Eye size={19} />
                      )}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold">City</label>

                  <select
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    {cities.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold">
                    Delivery address{" "}
                    <span className="font-normal text-stone-400">
                      (Optional)
                    </span>
                  </label>

                  <input
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="Your delivery address"
                    autoComplete="street-address"
                    className={inputClass}
                  />
                </div>
              </div>
            </section>

            {/* DIETARY PREFERENCE */}
            <section className="space-y-4">
              <div>
                <h2 className="font-display text-lg font-bold">
                  Dietary preference
                </h2>

                <p className="mt-1 text-xs text-stone-500">
                  Genie filters every restaurant and dish recommendation to
                  match your choice.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {diets.map((item) => {
                  const active = diet === item.value;

                  return (
                    <button
                      type="button"
                      key={item.value}
                      onClick={() => setDiet(item.value)}
                      className={`flex min-h-32 flex-col rounded-xl border-2 p-3 text-left transition ${
                        active
                          ? "border-orange-500 bg-orange-50"
                          : "border-stone-200 bg-white hover:border-orange-300"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`h-3.5 w-3.5 rounded-full ${item.color}`}
                        />

                        {active && (
                          <CheckCircle2 size={18} className="text-orange-700" />
                        )}
                      </div>

                      <span className="mt-4 text-sm font-bold">
                        {item.label}
                      </span>

                      <span className="mt-1 text-xs text-stone-500">
                        {item.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* ALLERGENS AND BUDGET */}
            <section className="grid grid-cols-1 gap-7 md:grid-cols-12">
              <div className="space-y-3 md:col-span-7">
                <div>
                  <h2 className="font-display text-lg font-bold">
                    Allergens to avoid
                  </h2>

                  <p className="mt-1 text-xs text-stone-500">
                    Select ingredients Genie must flag automatically.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {allergens.map((allergen) => {
                    const active = selectedAllergens.includes(allergen);

                    const label = allergen
                      .replace("_", " ")
                      .replace(/\b\w/g, (char) => char.toUpperCase());

                    return (
                      <button
                        type="button"
                        key={allergen}
                        onClick={() => toggleAllergen(allergen)}
                        className={`rounded-full border px-3 py-2 text-xs font-semibold transition ${
                          active
                            ? "border-orange-500 bg-orange-50 text-orange-900"
                            : "border-stone-300 bg-white text-stone-700 hover:border-orange-400"
                        }`}
                      >
                        {label}
                        {active && " ✓"}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3 md:col-span-5">
                <div>
                  <h2 className="font-display text-lg font-bold">
                    Default meal budget
                  </h2>

                  <p className="mt-1 text-xs text-stone-500">
                    Per-order target in Indian Rupees.
                  </p>
                </div>

                <div className="flex items-center rounded-xl border border-stone-300 bg-white px-4 py-3 focus-within:border-orange-500">
                  <span className="mr-2 font-semibold text-stone-500">₹</span>

                  <input
                    type="number"
                    min={100}
                    max={5000}
                    step={50}
                    value={budget}
                    onChange={(e) => setBudget(Number(e.target.value))}
                    className="w-full border-0 bg-transparent p-0 font-display font-bold outline-none focus:ring-0"
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  {budgets.map((amount) => (
                    <button
                      type="button"
                      key={amount}
                      onClick={() => setBudget(amount)}
                      className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                        budget === amount
                          ? "border border-orange-500 bg-orange-50 text-orange-900"
                          : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                      }`}
                    >
                      ₹{amount.toLocaleString("en-IN")}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* ERROR / STATUS MESSAGE */}
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-orange-200 bg-orange-50 p-3 text-sm text-orange-900"
              >
                {error}
              </div>
            )}

            {/* SUBMIT */}
            <div className="flex flex-col items-center justify-between gap-4 border-t border-stone-200 pt-5 sm:flex-row">
              <p className="text-xs text-stone-500">
                You can update your dietary rules anytime in Profile.
              </p>

              <button
                type="submit"
                className="w-full rounded-xl bg-tangerine-orange px-8 py-3.5 text-sm font-bold text-deep-charcoal transition hover:bg-orange-600 sm:w-auto"
              >
                Create Account
              </button>
            </div>
          </form>
        </div>

        {/* FOOTER */}
        <footer>
          <p className="text-center text-xs text-stone-500 lg:text-left">
            Your cravings. Your preferences. Your Genie.
          </p>
        </footer>
      </section>

      {/* RIGHT: FOOD EDITORIAL PANEL */}
      <section className="relative hidden min-h-screen overflow-hidden bg-deep-charcoal lg:col-span-5 lg:block">
        <Image
          src="/image/register.png"
          alt="Artisanal Indian food feast with biryani and traditional dishes"
          fill
          loading="eager"
          sizes="(min-width: 1024px) 42vw, 0px"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-linear-to-t from-black via-black/40 to-transparent" />
        <div className="relative z-10 flex min-h-screen flex-col justify-between p-10 text-white">
          <div className="flex justify-end">
            <div className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-stone-900">
              <Sparkles size={15} className="text-orange-700" />
              Dietary rules · Allergen shields
            </div>
          </div>
          <div className="max-w-md space-y-4">
            <div className="h-1 w-12 rounded-full bg-tangerine-orange" />
            <h2 className="font-display text-3xl font-bold leading-tight xl:text-4xl">
              Good food. Better choices. One Genie.
            </h2>
            <p className="text-sm leading-7 text-stone-200">
              Set your dietary preferences once and let Genie curate safe,
              delicious meals across every kitchen.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
