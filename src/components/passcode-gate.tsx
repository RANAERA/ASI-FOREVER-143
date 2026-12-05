import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Delete, Heart, Lock } from "lucide-react";
import { HeartField } from "@/components/hearts";
import {
  PASSCODE_HASH,
  PASSCODE_HINT,
  PASSCODE_LENGTH,
  STORAGE_KEY,
  WELCOME_NAME,
  hashCode,
} from "@/lib/passcode";

type Status = "checking" | "locked" | "welcome" | "open";

type GateApi = { lock: () => void };

const GateContext = createContext<GateApi>({ lock: () => {} });

/** Lets any page lock the book again (the sidebar has a Lock button). */
export function useLock() {
  return useContext(GateContext);
}

function readStored(): boolean {
  try {
    return (
      localStorage.getItem(STORAGE_KEY) === PASSCODE_HASH ||
      sessionStorage.getItem(STORAGE_KEY) === PASSCODE_HASH
    );
  } catch {
    return false;
  }
}

function clearStored() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    /* storage unavailable: nothing to clear */
  }
}

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;

const keyClass =
  "inline-flex size-16 items-center justify-center rounded-full border border-primary/25 bg-surface/70 font-display text-3xl text-fg backdrop-blur-md transition hover:bg-primary/20 active:scale-95 sm:size-[4.5rem]";

export function PasscodeGate({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>("checking");
  const [code, setCode] = useState("");
  const [wrong, setWrong] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [remember, setRemember] = useState(true);
  const [problem, setProblem] = useState<string | null>(null);
  const busy = useRef(false);

  useEffect(() => {
    setStatus(readStored() ? "open" : "locked");
  }, []);

  const lock = useCallback(() => {
    clearStored();
    setCode("");
    setWrong(false);
    setAttempts(0);
    setStatus("locked");
  }, []);

  const press = useCallback((digit: string) => {
    if (busy.current) return;
    setWrong(false);
    setCode((current) => (current.length < PASSCODE_LENGTH ? current + digit : current));
  }, []);

  const erase = useCallback(() => {
    if (busy.current) return;
    setWrong(false);
    setCode((current) => current.slice(0, -1));
  }, []);

  // Check the code as soon as every digit is in.
  useEffect(() => {
    if (status !== "locked" || code.length !== PASSCODE_LENGTH) return;
    busy.current = true;
    let cancelled = false;
    void (async () => {
      const hash = await hashCode(code);
      if (cancelled) return;
      if (hash === null) {
        setProblem("This browser cannot check the code on an insecure page. Open the https address.");
        setCode("");
        busy.current = false;
        return;
      }
      if (hash === PASSCODE_HASH) {
        try {
          (remember ? localStorage : sessionStorage).setItem(STORAGE_KEY, PASSCODE_HASH);
        } catch {
          /* private mode: she just has to enter it next time */
        }
        setProblem(null);
        setStatus("welcome");
        busy.current = false;
        return;
      }
      setWrong(true);
      setAttempts((n) => n + 1);
      window.setTimeout(() => {
        setCode("");
        setWrong(false);
        busy.current = false;
      }, 650);
    })();
    return () => {
      cancelled = true;
    };
  }, [code, status, remember]);

  // Let the welcome line breathe, then open the book.
  useEffect(() => {
    if (status !== "welcome") return;
    const id = window.setTimeout(() => setStatus("open"), 1300);
    return () => window.clearTimeout(id);
  }, [status]);

  // Keyboard support on a computer.
  useEffect(() => {
    if (status !== "locked") return;
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (/^\d$/.test(event.key)) press(event.key);
      else if (event.key === "Backspace") erase();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [status, press, erase]);

  const api = useMemo<GateApi>(() => ({ lock }), [lock]);

  if (status === "open") {
    return <GateContext.Provider value={api}>{children}</GateContext.Provider>;
  }

  if (status === "checking") {
    return <div className="fixed inset-0 bg-bg" aria-hidden="true" />;
  }

  const welcoming = status === "welcome";

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-bg">
      <HeartField />
      <div className="relative z-10 mx-auto flex min-h-full w-full max-w-sm flex-col items-center justify-center px-6 py-10 text-center">
        {welcoming ? (
          <div className="gate-fade">
            <Heart className="mx-auto size-10 fill-primary/40 text-primary" aria-hidden="true" />
            <p className="mt-6 text-xs font-medium tracking-widest text-primary uppercase">
              Welcome home
            </p>
            <h1 className="mt-3 font-display text-5xl leading-tight text-fg italic">
              {WELCOME_NAME}
            </h1>
          </div>
        ) : (
          <>
            <span className="inline-flex size-12 items-center justify-center rounded-full border border-primary/30 bg-surface/70 text-primary">
              <Lock className="size-5" aria-hidden="true" />
            </span>
            <p className="mt-5 text-xs tracking-widest text-primary uppercase">A private book</p>
            <h1 className="mt-1 font-display text-5xl leading-none text-primary">ASI FOREVER</h1>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Only for one person. Enter the code that only we know.
            </p>

            <div
              className={"mt-8 flex gap-4 " + (wrong ? "gate-shake" : "")}
              role="img"
              aria-label={`${code.length} of ${PASSCODE_LENGTH} digits entered`}
            >
              {Array.from({ length: PASSCODE_LENGTH }, (_, i) => (
                <span
                  key={i}
                  className={
                    "size-3.5 rounded-full border transition " +
                    (wrong
                      ? "border-red-300 bg-red-300"
                      : i < code.length
                        ? "border-primary bg-primary"
                        : "border-primary/50")
                  }
                />
              ))}
            </div>

            <p className="mt-4 min-h-5 text-xs text-primary" role="status" aria-live="polite">
              {problem ??
                (wrong
                  ? "That is not it. Try again."
                  : attempts >= 3
                    ? `Hint: ${PASSCODE_HINT}`
                    : "")}
            </p>

            <div className="mt-4 grid grid-cols-3 justify-items-center gap-3 sm:gap-4">
              {KEYS.map((digit) => (
                <button
                  key={digit}
                  type="button"
                  className={keyClass}
                  onClick={() => press(digit)}
                  aria-label={digit}
                >
                  {digit}
                </button>
              ))}
              <span aria-hidden="true" />
              <button type="button" className={keyClass} onClick={() => press("0")} aria-label="0">
                0
              </button>
              <button
                type="button"
                className={keyClass + " text-primary"}
                onClick={erase}
                aria-label="Delete the last digit"
              >
                <Delete className="size-6" aria-hidden="true" />
              </button>
            </div>

            <label className="mt-8 inline-flex min-h-11 items-center gap-3 text-sm text-muted">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="size-4 accent-[var(--color-primary)]"
              />
              Keep this phone unlocked
            </label>
          </>
        )}
      </div>
    </div>
  );
}
