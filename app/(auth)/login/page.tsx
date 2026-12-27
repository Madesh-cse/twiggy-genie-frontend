"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {Eye,EyeOff,Sparkles,Star,LoaderCircle,} from "lucide-react";
import axios from "axios";
import { loginUser } from "@/services/auth.service";

export default function LoginPage() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const email = form.email.trim().toLowerCase();
    const password = form.password;

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    try {
      setLoading(true);

      const response = await loginUser({ email, password });

      if (!response.token) {
        throw new Error("Authentication token was not received.");
      }

      if (rememberMe) {
        localStorage.setItem("twiggy_token", response.token);
        sessionStorage.removeItem("twiggy_token");
      } else {
        sessionStorage.setItem("twiggy_token", response.token);
        localStorage.removeItem("twiggy_token");
      }

      router.replace("/");
      router.refresh();
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message || "Login failed. Please try again."
        );
      } else {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm text-stone-900 placeholder:text-stone-400 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100";

  return (
    <main className="grid min-h-screen grid-cols-1 lg:grid-cols-12">
      <section className="flex flex-col justify-between bg-warm-cream px-6 py-8 sm:px-12 lg:col-span-6 lg:px-16 lg:py-12">
        <header className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-tangerine-orange text-deep-charcoal">
              <Star size={21} fill="currentColor" />
            </div>

            <div>
              <h2 className="font-display text-base font-bold">
                Twiggy Genie
              </h2>
              <p className="text-xs text-stone-500">AI Food Copilot</p>
            </div>
          </Link>

          <Link
            href="/"
            className="text-xs font-semibold text-stone-600 transition hover:text-orange-700 sm:text-sm"
          >
            Browse kitchens
          </Link>
        </header>

        <div className="mx-auto my-8 w-full max-w-md rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-7">
            <h1 className="font-display text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
              Welcome back,
              <br />
              food lover!
            </h1>

            <p className="mt-2 text-sm leading-6 text-stone-500 sm:text-base">
              Your next delicious experience is just a click away.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="space-y-2">
              <label
                htmlFor="email"
                className="text-xs font-semibold text-stone-900"
              >
                Email address
              </label>

              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                placeholder="ananya@example.com"
                required
                className={inputClass}
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="password"
                className="text-xs font-semibold text-stone-900"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  required
                  className={`${inputClass} pr-12`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500 transition hover:text-stone-900"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-stone-300 accent-orange-500 focus:ring-orange-500"
                />

                <span className="text-xs text-stone-700">Remember me</span>
              </label>

              <Link
                href="/forgot-password"
                className="text-xs font-semibold text-orange-900 transition hover:underline"
              >
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-tangerine-orange px-5 py-3.5 text-sm font-bold text-deep-charcoal transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading && (
                <LoaderCircle size={18} className="animate-spin" />
              )}

              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="mt-6 border-t border-stone-200 pt-5 text-center">
            <p className="text-sm text-stone-500">
              New to Twiggy Genie?

              <Link
                href="/register"
                className="ml-1 font-bold text-orange-900 hover:underline"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>

        <footer>
          <p className="text-center text-xs text-stone-500 lg:text-left">
            Your cravings. Your preferences. Your Genie.
          </p>
        </footer>
      </section>

      <section className="relative hidden min-h-screen overflow-hidden bg-deep-charcoal lg:col-span-6 lg:block">
       <Image
        src="https://lh3.googleusercontent.com/aida/ALJJyrANg5LBiATDKL4ZEQygRRRP8a3udBtyJutkGNq634E6_RTQTH8Tqm7Rl8t70NcDSSA1Fqt02cphX9Uu1v-19zeys-ncdFWzU6JKyjQRSzybVBxWp7q5CAeQ-8iFYcLPUdJiNUuvzof-RlXBA6LfzA3cX-q2_j02QlSgOp4s8W-yDsUcx-Iw0G_bu2qL82qexry2PuluC6z-mDSPB137YW0Jx9oRhAhpSOLC-PCNRPG2bZFACAseCMQokUgt5IIpA"
        alt="Artisanal Indian food feast with biryani and traditional dishes"
        fill
        unoptimized
        loading="eager"
        sizes="(min-width: 1024px) 50vw, 0px"
        className="object-cover object-center"
      />

        <div className="absolute inset-0 bg-linear-to-t from-black via-black/40 to-transparent" />

        <div className="relative z-10 flex min-h-screen flex-col justify-between p-10 text-white">
          <div className="flex justify-end">
            <div className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-stone-900">
              <Sparkles size={15} className="text-orange-700" />
              Personalized menus · Allergen-safe
            </div>
          </div>

          <div className="max-w-lg space-y-4">
            <div className="h-1 w-12 rounded-full bg-tangerine-orange" />

            <h2 className="font-display text-3xl font-bold leading-tight xl:text-4xl">
              Good food. Better choices. One Genie.
            </h2>

            <p className="text-sm leading-7 text-stone-200">
              Sign in to access your saved dietary profile,
              allergen shields, and instant Genie AI meal
              curation across your favorite kitchens.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
