import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Toaster } from "@/components/ui/sonner";
import {
  Bot,
  Delete,
  History,
  Loader2,
  SendHorizontal,
  Sparkles,
  Trash2,
  User,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  useAskMathAssistant,
  useClearHistory,
  useEvaluateExpression,
  useGetHistory,
  useSaveCalculation,
} from "./hooks/useQueries";

// ── Types ────────────────────────────────────────────────────────────────────

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

// ── Calculator Button Config ─────────────────────────────────────────────────

type ButtonVariant = "digit" | "operator" | "action" | "equals" | "special";

interface CalcButton {
  label: string;
  value: string;
  variant: ButtonVariant;
  ocid?: string;
  span?: number;
}

const CALC_BUTTONS: CalcButton[][] = [
  [
    {
      label: "C",
      value: "clear",
      variant: "action",
      ocid: "calculator.clear_button",
    },
    {
      label: "⌫",
      value: "backspace",
      variant: "action",
      ocid: "calculator.backspace_button",
    },
    {
      label: "%",
      value: "%",
      variant: "special",
      ocid: "calculator.percent_button",
    },
    {
      label: "÷",
      value: "/",
      variant: "operator",
      ocid: "calculator.divide_button",
    },
  ],
  [
    { label: "7", value: "7", variant: "digit", ocid: "calculator.button.7" },
    { label: "8", value: "8", variant: "digit", ocid: "calculator.button.8" },
    { label: "9", value: "9", variant: "digit", ocid: "calculator.button.9" },
    {
      label: "×",
      value: "*",
      variant: "operator",
      ocid: "calculator.multiply_button",
    },
  ],
  [
    { label: "4", value: "4", variant: "digit", ocid: "calculator.button.4" },
    { label: "5", value: "5", variant: "digit", ocid: "calculator.button.5" },
    { label: "6", value: "6", variant: "digit", ocid: "calculator.button.6" },
    {
      label: "−",
      value: "-",
      variant: "operator",
      ocid: "calculator.subtract_button",
    },
  ],
  [
    { label: "1", value: "1", variant: "digit", ocid: "calculator.button.1" },
    { label: "2", value: "2", variant: "digit", ocid: "calculator.button.2" },
    { label: "3", value: "3", variant: "digit", ocid: "calculator.button.3" },
    {
      label: "+",
      value: "+",
      variant: "operator",
      ocid: "calculator.add_button",
    },
  ],
  [
    {
      label: "0",
      value: "0",
      variant: "digit",
      ocid: "calculator.button.0",
      span: 2,
    },
    { label: ".", value: ".", variant: "digit" },
    {
      label: "=",
      value: "equals",
      variant: "equals",
      ocid: "calculator.equals_button",
    },
  ],
];

// ── Operator Styles Map ──────────────────────────────────────────────────────

const OPERATOR_STYLES: Record<string, string> = {
  "/": "text-op-div hover:bg-op-div",
  "*": "text-op-mul hover:bg-op-mul",
  "-": "text-op-sub hover:bg-op-sub",
  "+": "text-op-add hover:bg-op-add",
};

// ── Calculator Component ─────────────────────────────────────────────────────

function Calculator() {
  const [expression, setExpression] = useState("");
  const [displayExpression, setDisplayExpression] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [pressedKey, setPressedKey] = useState<string | null>(null);

  const { mutateAsync: evaluate, isPending: isEvaluating } =
    useEvaluateExpression();
  const { mutateAsync: saveCalc } = useSaveCalculation();

  const handleButton = useCallback(
    async (btn: CalcButton) => {
      setPressedKey(btn.value);
      setTimeout(() => setPressedKey(null), 150);

      if (btn.value === "clear") {
        setExpression("");
        setDisplayExpression("");
        setResult(null);
        return;
      }

      if (btn.value === "backspace") {
        setExpression((prev) => prev.slice(0, -1));
        setDisplayExpression((prev) => {
          const trimmed = prev.trimEnd();
          return trimmed.slice(0, -1);
        });
        setResult(null);
        return;
      }

      if (btn.value === "equals") {
        if (!expression) return;
        try {
          setIsAnimating(true);
          const res = await evaluate(expression);
          setResult(res);
          await saveCalc({ expression, result: res });
          setTimeout(() => setIsAnimating(false), 400);
        } catch {
          toast.error("Evaluation failed");
          setIsAnimating(false);
        }
        return;
      }

      // Reset after equals
      if (result !== null) {
        if (["+", "-", "*", "/"].includes(btn.value)) {
          setExpression(result + btn.value);
          const opLabel = btn.label;
          setDisplayExpression(`${result} ${opLabel} `);
          setResult(null);
          return;
        }
        setExpression(btn.value);
        setDisplayExpression(btn.value);
        setResult(null);
        return;
      }

      const opLabels: Record<string, string> = {
        "+": "+",
        "-": "−",
        "*": "×",
        "/": "÷",
      };

      if (btn.value === "%") {
        setExpression((prev) => `${prev}%`);
        setDisplayExpression((prev) => `${prev}%`);
      } else if (opLabels[btn.value]) {
        setExpression((prev) => prev + btn.value);
        setDisplayExpression((prev) => `${prev} ${opLabels[btn.value]} `);
      } else {
        setExpression((prev) => prev + btn.value);
        setDisplayExpression((prev) => prev + btn.value);
      }
    },
    [evaluate, expression, result, saveCalc],
  );

  // Keyboard support
  useEffect(() => {
    const keyMap: Record<string, string> = {
      "0": "0",
      "1": "1",
      "2": "2",
      "3": "3",
      "4": "4",
      "5": "5",
      "6": "6",
      "7": "7",
      "8": "8",
      "9": "9",
      "+": "+",
      "-": "-",
      "*": "*",
      "/": "/",
      ".": ".",
      "%": "%",
      Enter: "equals",
      "=": "equals",
      Backspace: "backspace",
      Escape: "clear",
    };
    const handler = (e: KeyboardEvent) => {
      const mapped = keyMap[e.key];
      if (!mapped) return;
      const btn = CALC_BUTTONS.flat().find((b) => b.value === mapped);
      if (btn) handleButton(btn);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handleButton]);

  const displayValue = result !== null ? result : displayExpression || "0";
  const isShowingResult = result !== null;

  return (
    <div className="flex flex-col h-full">
      {/* Display */}
      <div
        data-ocid="calculator.display"
        className="relative rounded-xl bg-[oklch(0.09_0.01_260)] border border-border p-4 mb-4 min-h-[100px] flex flex-col justify-end overflow-hidden"
      >
        {/* Background grid texture */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(oklch(0.78 0.18 200) 1px, transparent 1px), linear-gradient(90deg, oklch(0.78 0.18 200) 1px, transparent 1px)",
            backgroundSize: "20px 20px",
          }}
        />
        {/* Expression label */}
        {displayExpression && result !== null ? (
          <p className="text-display text-muted-foreground text-sm mb-1 truncate">
            {displayExpression} =
          </p>
        ) : null}
        <AnimatePresence mode="wait">
          <motion.p
            key={displayValue}
            initial={{ y: 6, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -6, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className={[
              "text-display font-semibold leading-tight text-right break-all",
              isShowingResult
                ? "text-3xl text-primary glow-cyan"
                : "text-2xl text-foreground",
            ].join(" ")}
          >
            {displayValue}
          </motion.p>
        </AnimatePresence>
        {isEvaluating && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/50">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
          </div>
        )}
      </div>

      {/* Button Grid */}
      <div className="grid grid-cols-4 gap-2 flex-1">
        {CALC_BUTTONS.flat().map((btn) => {
          const isPressed = pressedKey === btn.value;
          const isAnimatingEquals = btn.value === "equals" && isAnimating;

          let btnClass =
            "relative select-none rounded-xl h-14 text-lg font-semibold transition-all duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer active:scale-95 ";

          if (btn.span === 2) btnClass += "col-span-2 ";

          if (btn.variant === "digit") {
            btnClass +=
              "bg-[oklch(0.22_0.02_260)] hover:bg-[oklch(0.27_0.025_260)] text-foreground shadow-inner-glow ";
          } else if (btn.variant === "operator") {
            const opStyle = OPERATOR_STYLES[btn.value] || "";
            btnClass += `bg-[oklch(0.18_0.015_260)] border border-border ${opStyle} hover:text-foreground hover:border-transparent `;
          } else if (btn.variant === "action") {
            btnClass +=
              "bg-[oklch(0.19_0.015_260)] hover:bg-[oklch(0.25_0.02_260)] text-muted-foreground hover:text-foreground ";
          } else if (btn.variant === "special") {
            btnClass +=
              "bg-[oklch(0.19_0.015_260)] hover:bg-[oklch(0.25_0.02_260)] text-primary ";
          } else if (btn.variant === "equals") {
            btnClass +=
              "bg-accent text-accent-foreground hover:opacity-90 glow-amber font-bold ";
          }

          if (isPressed) {
            btnClass += "scale-95 brightness-75 ";
          }

          return (
            <button
              key={btn.ocid || btn.value + btn.label}
              type="button"
              data-ocid={btn.ocid}
              className={btnClass}
              onClick={() => handleButton(btn)}
              aria-label={btn.label}
            >
              {btn.value === "backspace" ? (
                <Delete className="h-5 w-5 mx-auto" />
              ) : (
                <span>{btn.label}</span>
              )}
              {isAnimatingEquals && (
                <motion.span
                  className="absolute inset-0 rounded-xl bg-accent/30"
                  initial={{ scale: 0.8, opacity: 0.8 }}
                  animate={{ scale: 1.4, opacity: 0 }}
                  transition={{ duration: 0.4 }}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ── AI Chat Component ────────────────────────────────────────────────────────

function AiChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Ask me anything math-related! I can explain calculations, solve problems, and help you understand numbers.",
    },
  ]);
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const { mutateAsync: ask, isPending: isAsking } = useAskMathAssistant();

  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll when message count changes
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const question = input.trim();
    if (!question || isAsking) return;

    setInput("");
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: question,
    };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const answer = await ask(question);
      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: "assistant",
        content: answer,
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch {
      toast.error("AI assistant is unavailable right now");
      const errMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        role: "assistant",
        content: "I couldn't process that right now. Please try again.",
      };
      setMessages((prev) => [...prev, errMsg]);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center border border-primary/30">
          <Sparkles className="h-4 w-4 text-primary" />
        </div>
        <div>
          <h3 className="font-display font-semibold text-sm text-foreground leading-tight">
            Math Assistant
          </h3>
          <p className="text-xs text-muted-foreground">AI-powered</p>
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[oklch(0.72_0.20_142)] animate-pulse" />
          <span className="text-xs text-muted-foreground">Online</span>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 pr-2 mb-3">
        <div className="flex flex-col gap-3 pb-2">
          {messages.map((msg, idx) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: idx === 0 ? 0 : 0 }}
              className={`flex gap-2.5 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
            >
              {/* Avatar */}
              <div
                className={[
                  "flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center mt-0.5",
                  msg.role === "assistant"
                    ? "bg-primary/20 border border-primary/25"
                    : "bg-accent/20 border border-accent/25",
                ].join(" ")}
              >
                {msg.role === "assistant" ? (
                  <Bot className="h-3.5 w-3.5 text-primary" />
                ) : (
                  <User className="h-3.5 w-3.5 text-accent" />
                )}
              </div>
              {/* Bubble */}
              <div
                className={[
                  "max-w-[80%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed",
                  msg.role === "assistant"
                    ? "bg-[oklch(0.18_0.015_260)] text-foreground border border-border rounded-tl-sm"
                    : "bg-primary/15 text-foreground border border-primary/20 rounded-tr-sm",
                ].join(" ")}
              >
                {msg.content}
              </div>
            </motion.div>
          ))}

          {/* Loading indicator */}
          {isAsking && (
            <div data-ocid="ai.loading_state" className="flex gap-2.5 flex-row">
              <div className="flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center bg-primary/20 border border-primary/25">
                <Bot className="h-3.5 w-3.5 text-primary" />
              </div>
              <div className="bg-[oklch(0.18_0.015_260)] border border-border rounded-xl rounded-tl-sm px-4 py-3 flex items-center gap-1.5">
                {[0, 1, 2].map((i) => (
                  <motion.span
                    key={i}
                    className="w-1.5 h-1.5 rounded-full bg-primary/70"
                    animate={{ y: [0, -4, 0] }}
                    transition={{
                      duration: 0.7,
                      repeat: Number.POSITIVE_INFINITY,
                      delay: i * 0.15,
                    }}
                  />
                ))}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </ScrollArea>

      {/* Input */}
      <form onSubmit={handleSubmit} className="flex gap-2 items-center">
        <Input
          data-ocid="ai.input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a math question..."
          className="flex-1 bg-[oklch(0.16_0.012_260)] border-border focus-visible:ring-primary/50 text-sm placeholder:text-muted-foreground"
          disabled={isAsking}
        />
        <Button
          data-ocid="ai.submit_button"
          type="submit"
          size="icon"
          disabled={!input.trim() || isAsking}
          className="bg-primary text-primary-foreground hover:opacity-90 shrink-0 disabled:opacity-40"
        >
          {isAsking ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <SendHorizontal className="h-4 w-4" />
          )}
        </Button>
      </form>
    </div>
  );
}

// ── History Component ────────────────────────────────────────────────────────

function HistoryPanel() {
  const { data: history = [], isLoading } = useGetHistory();
  const { mutate: clearHistory, isPending: isClearing } = useClearHistory();

  const handleClear = () => {
    clearHistory(undefined, {
      onSuccess: () => toast.success("History cleared"),
      onError: () => toast.error("Failed to clear history"),
    });
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-muted-foreground" />
          <h3 className="font-display font-semibold text-sm text-foreground">
            Recent Calculations
          </h3>
          {history.length > 0 && (
            <span className="text-xs bg-primary/15 text-primary border border-primary/20 rounded-full px-2 py-0.5">
              {history.length}
            </span>
          )}
        </div>
        <Button
          data-ocid="history.clear_button"
          variant="ghost"
          size="sm"
          onClick={handleClear}
          disabled={isClearing || history.length === 0}
          className="h-7 text-xs text-muted-foreground hover:text-destructive hover:bg-destructive/10 gap-1.5 px-2"
        >
          <Trash2 className="h-3 w-3" />
          Clear
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div data-ocid="history.list" className="flex flex-col gap-1.5">
          {isLoading ? (
            <div className="flex flex-col gap-1.5">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-10 rounded-lg bg-muted/50 animate-pulse"
                />
              ))}
            </div>
          ) : history.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">
              <p className="text-muted-foreground/60 text-xs mt-1">
                No calculations yet
              </p>
            </div>
          ) : (
            [...history].reverse().map(([expr, res], idx) => {
              const position = history.length - idx;
              return (
                <motion.div
                  key={`${position}-${expr}`}
                  data-ocid={`history.item.${position}`}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2, delay: idx * 0.04 }}
                  className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-[oklch(0.18_0.015_260)] border border-border hover:border-primary/20 hover:bg-[oklch(0.20_0.018_260)] transition-colors group cursor-default"
                >
                  <span className="text-display text-xs text-muted-foreground truncate flex-1">
                    {expr}
                  </span>
                  <span className="text-display text-sm font-semibold text-primary shrink-0">
                    = {res}
                  </span>
                </motion.div>
              );
            })
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

// ── Root App ─────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Toaster position="top-right" theme="dark" />

      {/* Header */}
      <header className="border-b border-border px-6 py-3 flex items-center gap-3">
        <div className="w-8 h-8 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center">
          <span className="text-display text-primary font-bold text-sm">÷</span>
        </div>
        <div>
          <h1 className="font-display font-bold text-base text-foreground leading-tight tracking-tight">
            CalcAI
          </h1>
          <p className="text-[10px] text-muted-foreground leading-none">
            Smart Calculator
          </p>
        </div>
      </header>

      {/* Main layout */}
      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Left: Calculator */}
        <section className="lg:w-[340px] flex-shrink-0 border-b lg:border-b-0 lg:border-r border-border p-5">
          <Calculator />
        </section>

        {/* Center: AI Chat */}
        <section className="flex-1 border-b lg:border-b-0 lg:border-r border-border p-5 flex flex-col min-h-[400px] lg:min-h-0">
          <AiChat />
        </section>

        {/* Right: History */}
        <section className="lg:w-[280px] flex-shrink-0 p-5 flex flex-col min-h-[280px] lg:min-h-0">
          <HistoryPanel />
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-2.5 px-6 text-center">
        <p className="text-[11px] text-muted-foreground">
          © {new Date().getFullYear()}.{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-primary transition-colors"
          >
            Built with love using caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
