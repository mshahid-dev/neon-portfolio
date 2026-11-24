import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { usePortfolioAuth } from "@/components/auth-provider";
import { credentialsSchema } from "@/lib/portfolio-schemas";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [
    { title: "Sign in — M Shahid Portfolio" },
    { name: "description", content: "Sign in or create an account for M Shahid's portfolio." },
    { property: "og:title", content: "Sign in — M Shahid Portfolio" },
    { property: "og:description", content: "Secure account access to M Shahid's portfolio." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Login,
});

function Login() {
  const { user, admin, loading, signOut } = usePortfolioAuth();
  const [signup, setSignup] = useState(false);
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<{ error: boolean; text: string } | null>(null);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    const input = credentialsSchema.safeParse({ email: form.get("email"), password: form.get("password") });
    if (!input.success) { setFeedback({ error: true, text: input.error.issues[0]?.message ?? "Please check your details." }); return; }
    setPending(true); setFeedback(null);
    try {
      const result = signup
        ? await supabase.auth.signUp({ ...input.data, options: { emailRedirectTo: `${window.location.origin}/login` } })
        : await supabase.auth.signInWithPassword(input.data);
      if (result.error) throw result.error;
      if (signup && !result.data.session) setFeedback({ error: false, text: "Check your email to confirm your account before signing in." });
    } catch (error) {
      setFeedback({ error: true, text: error instanceof Error ? error.message : "Unable to sign in. Please try again." });
    } finally { setPending(false); }
  }
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-5 py-24">
      <div className="grid-bg pointer-events-none absolute inset-0" />
      <Link to="/" className="absolute left-6 top-6 font-display text-xl font-bold text-gradient">MS.</Link>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass relative w-full max-w-md rounded-2xl p-8">
        <p className="mb-3 text-sm uppercase tracking-[0.3em] text-primary">M Shahid</p>
        <h1 className="mb-8 text-3xl font-bold">{user ? "Your account" : signup ? "Create account" : "Welcome back"}</h1>
        {user ? <div className="space-y-5">
          <p className="break-all text-muted-foreground">{user.email}</p>
          <p role="status" className="text-primary">{loading ? "Checking access…" : admin ? "Admin access" : "Signed in"}</p>
          {admin && <Button asChild className="w-full bg-neon"><Link to="/admin">Admin dashboard</Link></Button>}
          <Button asChild className="w-full bg-neon"><Link to="/">View portfolio</Link></Button>
          <Button variant="outline" disabled={pending} className="w-full" onClick={async () => {
            setPending(true); try { await signOut(); } catch { setFeedback({ error: true, text: "Unable to sign out. Please try again." }); } finally { setPending(false); }
          }}>Sign out</Button>
        </div> : <>
          <div className="mb-6 grid grid-cols-2 gap-2">
            <Button type="button" variant={signup ? "ghost" : "default"} onClick={() => { setSignup(false); setFeedback(null); }}>Log in</Button>
            <Button type="button" variant={signup ? "default" : "ghost"} onClick={() => { setSignup(true); setFeedback(null); }}>Sign up</Button>
          </div>
          <form onSubmit={submit} className="grid gap-5">
            <label className="grid gap-2 text-sm">Email<input name="email" type="email" autoComplete="email" required maxLength={255} className="rounded-xl border bg-input px-4 py-3 outline-none focus:border-primary" /></label>
            <label className="grid gap-2 text-sm">Password<input name="password" type="password" autoComplete={signup ? "new-password" : "current-password"} required minLength={8} maxLength={128} className="rounded-xl border bg-input px-4 py-3 outline-none focus:border-primary" /></label>
            <Button type="submit" disabled={pending || loading} className="glow h-auto rounded-xl bg-neon py-3 font-semibold">{pending ? "Please wait…" : signup ? "Create account" : "Sign in"}</Button>
          </form>
        </>}
        {feedback && <p className={`mt-5 text-sm ${feedback.error ? "text-secondary" : "text-primary"}`} role={feedback.error ? "alert" : "status"}>{feedback.text}</p>}
        <Button variant="link" asChild className="mt-6 w-full"><Link to="/">Back to portfolio</Link></Button>
      </motion.div>
    </main>
  );
}