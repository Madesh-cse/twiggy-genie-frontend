import { Sparkles } from "lucide-react";

interface SuggestedPromptsProps {
  onSelect: (prompt: string) => void;
}

const SUGGESTIONS = [
  "Spicy vegetarian food under ₹300",
  "Find Jain-friendly restaurants",
  "Suggest a high-protein dinner",
  "Popular dishes under ₹200",
];

export default function SuggestedPrompts({ onSelect }: SuggestedPromptsProps) {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {SUGGESTIONS.map((suggestion) => (
        <button
          key={suggestion}
          type="button"
          onClick={() => onSelect(suggestion)}
          className="flex items-center gap-2 rounded-full border border-stone-200 bg-white px-4 py-2.5 text-xs font-semibold text-stone-700 hover:border-orange-400 hover:bg-orange-50"
        >
          <Sparkles size={13} className="text-orange-600" />
          {suggestion}
        </button>
      ))}
    </div>
  );
}