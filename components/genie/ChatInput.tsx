
"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  Loader2,
  Mic,
  MicOff,
  Volume2,
} from "lucide-react";

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  loading?: boolean;
}

interface SpeechRecognitionResult {
  isFinal: boolean;
  0: { transcript: string };
}

interface SpeechRecognitionEvent {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResult>;
}

interface SpeechRecognitionErrorEvent {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

interface SpeechRecognitionConstructor {
  new (): SpeechRecognitionInstance;
}

type SpeechWindow = Window & {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
};

export default function ChatInput({
  value,
  onChange,
  onSend,
  loading = false,
}: ChatInputProps) {
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const [voiceError, setVoiceError] = useState("");
  const [language, setLanguage] = useState<"hi-IN" | "en-IN">("hi-IN");

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const valueRef = useRef(value);

  const canSend = value.trim().length > 0 && !loading;

  useEffect(() => {
    valueRef.current = value;
  }, [value]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
    };
  }, []);

  const handleChange = (nextValue: string) => {
    valueRef.current = nextValue;
    onChange(nextValue);
  };

  const send = () => {
    if (canSend) {
      recognitionRef.current?.stop();
      onSend();
    }
  };

  const toggleVoiceInput = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      return;
    }

    const speechWindow = window as SpeechWindow;
    const SpeechRecognition =
      speechWindow.SpeechRecognition ||
      speechWindow.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceError(
        "Voice input is not supported. Please use Google Chrome or Microsoft Edge.",
      );
      return;
    }

    setVoiceError("");
    setInterimTranscript("");

    const recognition = new SpeechRecognition();

    recognition.lang = language;
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      let finalTranscript = "";
      let interim = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;

        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interim += transcript;
        }
      }

      if (finalTranscript.trim()) {
        const updatedValue = [
          valueRef.current.trim(),
          finalTranscript.trim(),
        ]
          .filter(Boolean)
          .join(" ");

        handleChange(updatedValue);
      }

      setInterimTranscript(interim);
    };

    recognition.onerror = (event) => {
      if (event.error === "not-allowed") {
        setVoiceError(
          "Microphone permission denied. Allow microphone access in your browser.",
        );
      } else if (event.error === "no-speech") {
        setVoiceError("No speech detected. Please try speaking again.");
      } else if (event.error !== "aborted") {
        setVoiceError("Voice recognition failed. Please try again.");
      }

      setIsListening(false);
      setInterimTranscript("");
      recognitionRef.current = null;
    };

    recognition.onend = () => {
      setIsListening(false);
      setInterimTranscript("");
      recognitionRef.current = null;
    };

    try {
      recognitionRef.current = recognition;
      recognition.start();
      setIsListening(true);
    } catch {
      recognitionRef.current = null;
      setIsListening(false);
      setVoiceError("Unable to start the microphone. Please try again.");
    }
  };

  return (
    <div className="shrink-0 border-t border-stone-200 bg-white px-4 py-2.5 sm:px-6">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
        className="mx-auto flex max-w-3xl items-end gap-2 rounded-2xl border border-stone-300 bg-white py-1.5 pl-3 pr-1.5 focus-within:border-orange-500 focus-within:ring-2 focus-within:ring-orange-100"
      >
        <textarea
          value={value}
          onChange={(event) => handleChange(event.target.value)}
          onKeyDown={(event) => {
            if (
              event.key === "Enter" &&
              !event.shiftKey &&
              !event.nativeEvent.isComposing
            ) {
              event.preventDefault();
              send();
            }
          }}
          rows={1}
          maxLength={500}
          placeholder="Tell Genie what you want to eat..."
          aria-label="Message Genie"
          className="field-sizing-content max-h-24 min-w-0 flex-1 resize-none bg-transparent py-1.5 text-sm leading-6 text-deep-charcoal outline-none placeholder:text-stone-500"
        />

        <button
          type="button"
          onClick={() =>
            setLanguage((current) =>
              current === "hi-IN" ? "en-IN" : "hi-IN",
            )
          }
          disabled={isListening || loading}
          title="Change voice recognition language"
          className="h-9 shrink-0 rounded-xl bg-stone-100 px-2 text-[10px] font-bold text-stone-600 hover:bg-orange-100 hover:text-orange-700 disabled:opacity-50"
        >
          {language === "hi-IN" ? "HI" : "EN"}
        </button>

        <button
          type="button"
          onClick={toggleVoiceInput}
          disabled={loading}
          aria-label={isListening ? "Stop voice input" : "Start voice input"}
          title={isListening ? "Stop listening" : "Speak to Genie"}
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition ${
            isListening
              ? "animate-pulse bg-red-100 text-red-600"
              : "bg-stone-100 text-stone-600 hover:bg-orange-100 hover:text-orange-600"
          } disabled:cursor-not-allowed disabled:opacity-50`}
        >
          {isListening ? <MicOff size={17} /> : <Mic size={17} />}
        </button>

        <button
          type="submit"
          disabled={!canSend}
          aria-label="Send message"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-tangerine-orange text-deep-charcoal hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-400"
        >
          {loading ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <ArrowUp size={17} />
          )}
        </button>
      </form>

      {isListening && (
        <div className="mx-auto mt-2 flex max-w-3xl items-center gap-2 text-xs font-medium text-orange-600">
          <Volume2 size={14} className="animate-pulse" />
          Listening in {language === "hi-IN" ? "Hindi / Hinglish" : "English"}...
        </div>
      )}

      {interimTranscript && (
        <p className="mx-auto mt-1 max-w-3xl text-xs text-stone-500">
          Hearing: {interimTranscript}
        </p>
      )}

      {voiceError && (
        <p role="alert" className="mx-auto mt-2 max-w-3xl text-xs text-red-600">
          {voiceError}
        </p>
      )}

      <p className="mt-1.5 text-center text-[11px] text-stone-500">
        Genie always asks for your confirmation before placing an order.
      </p>
    </div>
  );
}
