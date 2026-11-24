import { Link } from "@tanstack/react-router";
import { LogIn, LogOut, LayoutDashboard } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { usePortfolioAuth } from "./auth-provider";

export default function AccountLink() {
  const { user, admin, loading, signOut } = usePortfolioAuth();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  if (!user) return <Button variant="ghost" size="icon" disabled={loading} asChild={!loading} aria-label="Sign in" title="Sign in">{loading ? <LogIn /> : <Link to="/login"><LogIn /></Link>}</Button>;
  return <>{admin && <Button variant="ghost" size="icon" asChild aria-label="Admin dashboard" title="Admin dashboard"><Link to="/admin"><LayoutDashboard /></Link></Button>}<Button variant="ghost" size="icon" disabled={pending} aria-label="Sign out" title={error ? "Sign out failed. Try again." : `${admin ? "Admin" : "Signed in"} — Sign out`} onClick={async () => {
    setPending(true); setError(false);
    try { await signOut(); } catch { setError(true); } finally { setPending(false); }
  }}><LogOut /></Button></>;
}