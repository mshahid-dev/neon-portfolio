import { Link } from "@tanstack/react-router";
import { LogIn, LogOut } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { usePortfolioAuth } from "./auth-provider";

export default function AccountLink() {
  const { user, admin, loading, signOut } = usePortfolioAuth();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  if (!user) return <Button variant="ghost" size="icon" disabled={loading} asChild={!loading} aria-label="Sign in" title="Sign in">{loading ? <LogIn /> : <Link to="/login"><LogIn /></Link>}</Button>;
  return <Button variant="ghost" size="icon" disabled={pending} aria-label="Sign out" title={error ? "Sign out failed. Try again." : `${admin ? "Admin" : "Signed in"} — Sign out`} onClick={async () => {
    setPending(true); setError(false);
    try { await signOut(); } catch { setError(true); } finally { setPending(false); }
  }}><LogOut /></Button>;
}