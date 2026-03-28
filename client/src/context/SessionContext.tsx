import { createContext, useContext, useState, ReactNode } from "react";
import type { Agent, Customer } from "@/data/emails";

export type SessionUser =
  | { type: "agent"; data: Agent }
  | { type: "customer"; data: Customer }
  | null;

interface SessionContextType {
  session: SessionUser;
  setSession: (user: SessionUser) => void;
  clearSession: () => void;
}

const SessionContext = createContext<SessionContextType | null>(null);

const STORAGE_KEY = "maildesk_session";

export const SessionProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSessionState] = useState<SessionUser>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const setSession = (user: SessionUser) => {
    setSessionState(user);
    if (user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const clearSession = () => setSession(null);

  return (
    <SessionContext.Provider value={{ session, setSession, clearSession }}>
      {children}
    </SessionContext.Provider>
  );
};

export const useSession = () => {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used within SessionProvider");
  return ctx;
};
