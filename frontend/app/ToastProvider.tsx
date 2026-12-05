
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

type ToastType = "success" | "error" | "info";

type ToastMessage = {
  id: number;
  message: string;
  type: ToastType;
};

type ToastContextType = {
  showToast: (message: string, type?: ToastType) => void;
};

const ToastContext = createContext<ToastContextType | undefined>(
  undefined
);

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used inside ToastProvider.");
  }

  return context;
}

export default function ToastProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const nextId = useRef(0);
  const timers = useRef<
    Map<number, ReturnType<typeof setTimeout>>
  >(new Map());

  const dismissToast = useCallback((id: number) => {
    const timer = timers.current.get(id);

    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }

    setToasts((current) =>
      current.filter((toast) => toast.id !== id)
    );
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastType = "info") => {
      const cleanMessage = message.trim();

      if (!cleanMessage) return;

      const id = ++nextId.current;

      setToasts((current) => [
        ...current,
        { id, message: cleanMessage, type },
      ]);

      const timer = setTimeout(() => {
        dismissToast(id);
      }, 4000);

      timers.current.set(id, timer);
    },
    [dismissToast]
  );

  useEffect(() => {
    const activeTimers = timers.current;

    return () => {
      activeTimers.forEach((timer) => clearTimeout(timer));
      activeTimers.clear();
    };
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      <div
        aria-label="Notifications"
        className="fixed right-4 top-4 z-[10000] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-3"
      >
        {toasts.map((toast) => {
          const styles = {
            success: {
              border: "border-emerald-200",
              icon: "✓",
              iconBg: "bg-emerald-100 text-emerald-700",
              title: "Success",
            },
            error: {
              border: "border-rose-200",
              icon: "!",
              iconBg: "bg-rose-100 text-rose-700",
              title: "Something went wrong",
            },
            info: {
              border: "border-violet-200",
              icon: "i",
              iconBg: "bg-violet-100 text-violet-700",
              title: "Audio Flash",
            },
          }[toast.type];

          return (
            <div
              key={toast.id}
              role={toast.type === "error" ? "alert" : "status"}
              className={`flex items-start gap-3 rounded-2xl border ${styles.border} bg-white p-4 text-slate-800 shadow-xl`}
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-bold ${styles.iconBg}`}
                aria-hidden="true"
              >
                {styles.icon}
              </span>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">
                  {styles.title}
                </p>
                <p className="mt-1 break-words text-sm text-slate-600">
                  {toast.message}
                </p>
              </div>

              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="rounded-lg px-2 py-1 text-lg text-slate-500 hover:bg-slate-100"
              >
                ×
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
