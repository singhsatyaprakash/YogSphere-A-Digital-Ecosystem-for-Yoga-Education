"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { AuthForm, type AuthTab } from "./AuthForm";

const AuthModalContext = createContext<{
  openAuth: (tab?: AuthTab, callbackUrl?: string) => void;
}>({ openAuth: () => {} });

export function useAuthModal() {
  return useContext(AuthModalContext);
}

export function AuthModalProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<AuthTab>("login");
  const [callbackUrl, setCallbackUrl] = useState("/app");

  const openAuth = useCallback((t: AuthTab = "login", cb = "/app") => {
    setTab(t);
    setCallbackUrl(cb);
    setOpen(true);
  }, []);

  return (
    <AuthModalContext.Provider value={{ openAuth }}>
      {children}
      <Modal open={open} onClose={() => setOpen(false)}>
        <AuthForm
          key={`${tab}-${open}`}
          initialTab={tab}
          callbackUrl={callbackUrl}
          onSuccess={() => setOpen(false)}
        />
      </Modal>
    </AuthModalContext.Provider>
  );
}
