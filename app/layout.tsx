
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Twiggy Genie | AI Food Copilot",
    template: "%s | Twiggy Genie",
  },
  description:
    "Your personal AI food copilot. Discover delicious meals that match your dietary preferences, allergens, and budget.",
  applicationName: "Twiggy Genie",
  keywords: [
    "Twiggy Genie",
    "AI Food Ordering",
    "Food Discovery",
    "Dietary Preferences",
    "AI Food Copilot",
  ],
};

export default function RootLayout({children,}: Readonly<{children: React.ReactNode;}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
