import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "../services/supabase";

// Definimos qué datos va a compartir este contexto con toda la app
type AuthContextValue = {
  session: Session | null;
  user: User | null;
  initializing: boolean;
  signOut: () => Promise<void>;
};

// Creamos el contexto
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    let mounted = true;

    // 1. Comprobar si ya existe una sesión guardada al iniciar la app
    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!mounted) return;
        if (error) {
          // Si falla, lo tratamos como "sin sesión"
          setSession(null);
          return;
        }
        setSession(data.session ?? null);
      })
      .finally(() => {
        if (mounted) setInitializing(false);
      });

    // 2. Suscribirse a cambios de autenticación (login, logout, etc.)
    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  // Valores que se exponen a los componentes hijos
  const value = useMemo<AuthContextValue>(() => {
    return {
      session,
      user: session?.user ?? null,
      initializing,
      signOut: async () => {
        await supabase.auth.signOut();
      },
    };
  }, [session, initializing]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Hook personalizado para usar el contexto fácilmente
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider />");
  return ctx;
}
