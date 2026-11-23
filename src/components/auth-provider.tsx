import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate, useRouter } from "@tanstack/react-router";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

interface AuthState { user: User | null; admin: boolean; loading: boolean; signOut: () => Promise<void> }
const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const navigate = useNavigate();
  const [state, setState] = useState({ user: null as User | null, admin: false, loading: true });
  const revision = useRef(0);
  useEffect(() => {
    let disposed = false;
    async function refresh() {
      const current = ++revision.current;
      setState((old) => ({ ...old, admin: false, loading: true }));
      const { data, error } = await supabase.auth.getUser();
      const user = error ? null : data.user;
      let admin = false;
      if (user) {
        const result = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
        admin = !result.error && result.data === true;
      }
      if (!disposed && current === revision.current) setState({ user, admin, loading: false });
    }
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      if (event === "SIGNED_OUT") {
        ++revision.current;
        setState({ user: null, admin: false, loading: false });
      } else {
        // Avoid awaiting an auth call within the auth client's notification lock.
        queueMicrotask(() => { if (!disposed) void refresh(); });
        void queryClient.invalidateQueries();
      }
      void router.invalidate();
    });
    void refresh();
    return () => { disposed = true; subscription.unsubscribe(); };
  }, [queryClient, router]);

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    await navigate({ to: "/login", replace: true });
  }
  return <AuthContext.Provider value={{ ...state, signOut }}>{children}</AuthContext.Provider>;
}

export function usePortfolioAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("Authentication provider is missing.");
  return auth;
}