
import { Plus } from "lucide-react";

interface SuggestedPromptsProps {
  onSelect: (prompt: string) => void;
}

const suggestions = [
  "Spicy vegetarian food under ₹300",
  "Find Jain-friendly restaurants",
  "Suggest a high-protein dinner",
  "Popular dishes under ₹200",
];

export default function SuggestedPrompts({
  onSelect,
}: SuggestedPromptsProps) {
  return (
    <div className="w-full">
      <p className="mb-4 text-xs font-bold uppercase tracking-wider text-stone-400">
        Try asking Genie
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        {suggestions.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => onSelect(suggestion)}
            className="group flex items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-4 text-left text-sm font-semibold text-stone-700 transition hover:border-orange-300 hover:bg-orange-50"
          >
            {suggestion}
            <Plus
              size={17}
              className="shrink-0 text-stone-400 group-hover:text-orange-600"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
