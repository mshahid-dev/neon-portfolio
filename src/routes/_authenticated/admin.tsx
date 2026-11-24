import { createFileRoute } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import AdminDashboard from "@/components/admin-dashboard";

export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw new Error("Sign in to continue.");
    const role = await supabase.rpc("has_role", { _user_id: data.user.id, _role: "admin" });
    if (role.error || !role.data) throw new Error("This account does not have admin access.");
  },
  head: () => ({ meta: [
    { title: "Admin Dashboard — M Shahid" }, { name: "description", content: "Manage M Shahid's portfolio content and contact messages." },
    { property: "og:title", content: "Admin Dashboard — M Shahid" }, { property: "og:description", content: "Private portfolio management for M Shahid." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" },
  ] }),
  component: AdminDashboard,
  errorComponent: ({ error }) => <main className="flex min-h-screen flex-col items-center justify-center gap-5 px-5"><h1 className="text-3xl font-bold">Admin access required</h1><p className="text-muted-foreground">{error instanceof Error ? error.message : "This account does not have admin access."}</p><a href="/login" className="text-primary">Return to your account</a></main>,
});