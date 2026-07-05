"use client";

import { cn } from "@/lib/utils";
import { CheckCircle2, XCircle } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";

type ToastItem = { id: number; message: string; kind: "success" | "error" };

const ToastContext = createContext<{
  toast: (message: string, kind?: "success" | "error") => void;
}>({ toast: () => {} });

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const idRef = useRef(0);

  const toast = useCallback(
    (message: string, kind: "success" | "error" = "success") => {
      const id = ++idRef.current;
      setItems((prev) => [...prev, { id, message, kind }]);
      setTimeout(
        () => setItems((prev) => prev.filter((t) => t.id !== id)),
        3500
      );
    },
    []
  );

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="pointer-events-none fixed bottom-5 right-5 z-200 flex flex-col gap-2">
        {items.map((t) => (
          <div
            key={t.id}
            className={cn(
              "pointer-events-auto flex items-center gap-2.5 rounded-[12px] border bg-white px-4 py-3 text-[13px] font-medium shadow-card-lg",
              t.kind === "success"
                ? "border-wa-green/30 text-navy"
                : "border-red-200 text-red-700"
            )}
          >
            {t.kind === "success" ? (
              <CheckCircle2 size={17} className="text-wa-green-dark" />
            ) : (
              <XCircle size={17} className="text-red-500" />
            )}
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
