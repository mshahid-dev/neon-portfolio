import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { adminSaveSchema, adminDeleteSchema } from "./admin-schemas";

export const getAdminContent = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (role.error || !role.data) throw new Error("Admin access required.");
  const [projects, skills, testimonials, messages] = await Promise.all([
    context.supabase.from("projects").select("*").order("created_at"),
    context.supabase.from("skills").select("*").order("sort_order"),
    context.supabase.from("testimonials").select("*").order("sort_order"),
    context.supabase.from("messages").select("*").order("created_at", { ascending: false }),
  ]);
  if (projects.error || skills.error || testimonials.error || messages.error) throw new Error("Unable to load dashboard records.");
  return { projects: projects.data, skills: skills.data, testimonials: testimonials.data, messages: messages.data };
});
export const saveAdminContent = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => adminSaveSchema.parse(input)).handler(async ({ data, context }) => {
    const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (role.error || !role.data) throw new Error("Admin access required.");
    let result;
    if (data.table === "projects") result = data.id ? await context.supabase.from("projects").update(data.values).eq("id", data.id).select("id").single() : await context.supabase.from("projects").insert(data.values).select("id").single();
    else if (data.table === "skills") result = data.id ? await context.supabase.from("skills").update(data.values).eq("id", data.id).select("id").single() : await context.supabase.from("skills").insert(data.values).select("id").single();
    else result = data.id ? await context.supabase.from("testimonials").update(data.values).eq("id", data.id).select("id").single() : await context.supabase.from("testimonials").insert(data.values).select("id").single();
    if (result.error) throw new Error("Unable to save this record.");
    return { success: true };
  });
export const deleteAdminContent = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => adminDeleteSchema.parse(input)).handler(async ({ data, context }) => {
    const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (role.error || !role.data) throw new Error("Admin access required.");
    const result = await context.supabase.from(data.table).delete().eq("id", data.id).select("id").single();
    if (result.error) throw new Error("Unable to delete this record.");
    return { success: true };
  });