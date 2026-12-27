
"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, Loader2, Mic, Plus, Square } from "lucide-react";

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: (message?: string) => void;
  loading?: boolean;
}

interface SpeechResult {
  isFinal: boolean;
  0: { transcript: string };
}

interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: {
    resultIndex: number;
    results: ArrayLike<SpeechResult>;
  }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechWindow = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};

type Language = "en-IN" | "hi-IN";

const QUICK_PROMPTS = [
  "Veg dinner under ₹400",
  "Jain-friendly options",
  "Top-rated biryani",
  "Dishes without peanuts",
];

const LANGUAGES: { code: Language; label: string }[] = [
  { code: "en-IN", label: "EN" },
  { code: "hi-IN", label: "हिं" },
];

const VOICE_ERRORS: Record<string, string> = {
  "not-allowed": "Microphone permission denied. Allow access in your browser.",
  "no-speech": "No speech detected. Please try again.",
};

const SILENCE_DELAY = 1500;

export default function ChatInput({ value, onChange, onSend, loading = false,}: ChatInputProps) {
  const [isListening, setIsListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [voiceError, setVoiceError] = useState("");
  const [language, setLanguage] = useState<Language>("en-IN");
  const [menuOpen, setMenuOpen] = useState(false);

  const recognitionRef = useRef<Recognition | null>(null);
  const valueRef = useRef(value);
  const loadingRef = useRef(loading);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const listeningRef = useRef(false);
  const sentRef = useRef(false);

  useEffect(() => {
    valueRef.current = value;
  }, [value]);

useEffect(() => {
  loadingRef.current = loading;
  if (!loading) {
    sentRef.current = false;
  }
}, [loading]);

  const canSend = value.trim().length > 0 && !loading;

  const clearSilenceTimer = () => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  };

  const change = (next: string) => {
    const limited = next.slice(0, 500);
    valueRef.current = limited;
    onChange(limited);
  };

  const endListening = () => {
    clearSilenceTimer();
    listeningRef.current = false;
    setIsListening(false);
    setInterim("");
    recognitionRef.current = null;
  };

  const send = (messageOverride?: string) => {
    const message = (messageOverride ?? valueRef.current).trim();

    if (!message || loadingRef.current || sentRef.current) return;

    sentRef.current = true;
    clearSilenceTimer();

    const recognition = recognitionRef.current;

    if (recognition) {
      recognition.onresult = null;
      recognition.onend = null;
      recognition.onerror = null;

      try {
        recognition.abort();
      } catch {
        // Recognition may already have stopped.
      }
    }

    endListening();
    onSend(message);
  };

  const scheduleAutoSend = () => {
    clearSilenceTimer();

    silenceTimerRef.current = setTimeout(() => {
      if (!listeningRef.current || loadingRef.current) return;

      const message = valueRef.current.trim();

      if (!message || sentRef.current) return;

      const recognition = recognitionRef.current;

      if (recognition) {
        try {
          recognition.stop();
        } catch {
          send(message);
        }
      } else {
        send(message);
      }
    }, SILENCE_DELAY);
  };

  const toggleVoice = () => {
    if (listeningRef.current) {
      clearSilenceTimer();

      const message = valueRef.current.trim();

      if (message) {
        send(message);
      } else {
        recognitionRef.current?.stop();
      }

      return;
    }

    const speechWindow = window as SpeechWindow;

    const SpeechRecognition =
      speechWindow.SpeechRecognition ??
      speechWindow.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceError("Voice input is not supported here. Try Chrome or Edge.");
      return;
    }

    if (loadingRef.current) return;

    setVoiceError("");
    sentRef.current = false;

    const recognition = new SpeechRecognition();

    recognition.lang = language;
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      let final = "";
      let pending = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          final += event.results[i][0].transcript;
        } else {
          pending += event.results[i][0].transcript;
        }
      }

      if (final.trim()) {
        const updated = [
          valueRef.current.trim(),
          final.trim(),
        ]
          .filter(Boolean)
          .join(" ");

        change(updated);
      }

      setInterim(pending);

      // Reset silence timer whenever speech is detected.
      if (final.trim() || pending.trim()) {
        scheduleAutoSend();
      }
    };

    recognition.onerror = (event) => {
      if (event.error !== "aborted") {
        setVoiceError(
          VOICE_ERRORS[event.error] ??
            "Voice recognition failed. Please try again."
        );
      }

      endListening();
    };

    recognition.onend = () => {
      const message = valueRef.current.trim();

      endListening();

      if (message && !sentRef.current && !loadingRef.current) {
        send(message);
      }
    };

    try {
      recognitionRef.current = recognition;
      listeningRef.current = true;

      recognition.start();
      setIsListening(true);
    } catch {
      endListening();
      setVoiceError("Unable to start the microphone.");
    }
  };

  useEffect(() => {
    return () => {
      clearSilenceTimer();

      try {
        recognitionRef.current?.abort();
      } catch {
        // Ignore cleanup errors.
      }
    };
  }, []);

  return (
    <div className="shrink-0 bg-stone-50 px-4 pb-2 pt-1 sm:px-6">
      <div className="relative mx-auto max-w-3xl">
        {menuOpen && (
          <div className="absolute bottom-full left-0 z-20 mb-2 w-64 rounded-2xl border border-stone-200 bg-white p-2 shadow-xl">
            <p className="px-3 py-1.5 text-xs font-bold text-stone-500">
              Quick requests
            </p>

            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => {
                  change(prompt);
                  setMenuOpen(false);
                }}
                className="block w-full rounded-xl px-3 py-2 text-left text-sm text-stone-700 hover:bg-orange-50"
              >
                {prompt}
              </button>
            ))}
          </div>
        )}

        <form
          onSubmit={(event) => {
            event.preventDefault();
            send();
          }}
          className={`rounded-3xl border bg-white px-3 pb-2 pt-2.5 shadow-lg shadow-stone-900/5 transition focus-within:shadow-xl ${
            isListening
              ? "border-red-400 ring-4 ring-red-50"
              : "border-stone-300 focus-within:border-orange-400"
          }`}
        >
          <textarea
            value={value}
            onChange={(event) => change(event.target.value)}
            onKeyDown={(event) => {
              if (
                event.key === "Enter" &&
                !event.shiftKey &&
                !event.nativeEvent.isComposing
              ) {
                event.preventDefault();
                send();
              }

              if (event.key === "Escape") {
                setMenuOpen(false);
              }
            }}
            rows={1}
            maxLength={500}
            placeholder={
              isListening
                ? "Listening... Speak naturally"
                : "How can Genie help you eat today?"
            }
            aria-label="Message Genie"
            className="field-sizing-content block max-h-32 w-full resize-none border-0 bg-transparent px-2 text-[15px] leading-6 text-deep-charcoal outline-none placeholder:text-stone-400"
          />

          {interim && (
            <p className="px-2 text-sm italic text-stone-400">
              {interim}
            </p>
          )}

          <div className="mt-2 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-expanded={menuOpen}
              aria-label="Quick requests"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 text-stone-600 hover:bg-stone-100"
            >
              <Plus
                size={16}
                className={`transition ${
                  menuOpen ? "rotate-45" : ""
                }`}
              />
            </button>

            <div
              role="group"
              aria-label="Voice language"
              className="flex rounded-lg bg-stone-100 p-0.5"
            >
              {LANGUAGES.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLanguage(item.code)}
                  disabled={isListening}
                  aria-pressed={language === item.code}
                  className={`rounded-md px-2.5 py-1 text-xs font-bold ${
                    language === item.code
                      ? "bg-white text-deep-charcoal shadow-sm"
                      : "text-stone-500"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {isListening && (
              <span
                role="status"
                aria-label="Listening"
                className="flex items-center gap-0.5"
              >
                {[0, 1, 2, 3, 4].map((bar) => (
                  <span
                    key={bar}
                    style={{ animationDelay: `${bar * 0.12}s` }}
                    className="h-4 w-0.5 animate-bounce rounded-full bg-red-500"
                  />
                ))}
              </span>
            )}

            <div className="ml-auto flex items-center gap-2">
              {value.length > 400 && (
                <span className="text-xs text-stone-500">
                  {value.length}/500
                </span>
              )}

              <button
                type="button"
                onClick={toggleVoice}
                disabled={loading}
                aria-label={
                  isListening ? "Stop voice input" : "Start voice input"
                }
                className={`flex h-9 w-9 items-center justify-center rounded-xl disabled:opacity-50 ${
                  isListening
                    ? "bg-red-600 text-white"
                    : "text-stone-600 hover:bg-stone-100"
                }`}
              >
                {isListening ? (
                  <Square size={13} className="fill-current" />
                ) : (
                  <Mic size={18} />
                )}
              </button>

              <button
                type="submit"
                disabled={!canSend}
                aria-label="Send message"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-tangerine-orange text-deep-charcoal hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-stone-100 disabled:text-stone-400"
              >
                {loading ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <ArrowUp size={18} />
                )}
              </button>
            </div>
          </div>
        </form>

        {isListening && (
          <p className="mt-1.5 text-center text-xs text-red-500">
            Automatically sending after 1.5 seconds of silence.
          </p>
        )}

        {voiceError && (
          <p role="alert" className="mt-1.5 text-center text-xs text-red-600">
            {voiceError}
          </p>
        )}

        <p className="mt-1.5 text-center text-[11px] text-stone-500">
          Genie asks for your confirmation before placing an order.
        </p>
      </div>
    </div>
  );
}
