import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { messageSchema } from "./portfolio-schemas";

export const getPortfolio = createServerFn({ method: "GET" }).handler(async () => {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Portfolio content is temporarily unavailable.");
  const client = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
      headers.set("apikey", key);
      return fetch(input, { ...init, headers });
    } },
  });
  const [projects, skills, testimonials] = await Promise.all([
    client.from("projects").select("id,title,description,image_url,tags,case_study_url,live_url,created_at").order("created_at"),
    client.from("skills").select("id,name,category,level,sort_order").order("sort_order"),
    client.from("testimonials").select("id,name,role,message,avatar_url,sort_order").order("sort_order"),
  ]);
  if (projects.error || skills.error || testimonials.error) throw new Error("Portfolio content could not be loaded. Please try again.");
  return { projects: projects.data, skills: skills.data, testimonials: testimonials.data };
});

export const submitMessage = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => messageSchema.parse(data))
  .handler(async ({ data }) => {
    const url = process.env["SUPABASE_URL"];
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!url || !key) throw new Error("Messages are temporarily unavailable.");
    const client = createClient<Database>(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      } },
    });
    // Do not request a returned row: the anonymous sender has insert-only access.
    const { error } = await client.from("messages").insert(data);
    if (error) throw new Error("Your message could not be saved. Please try again.");
    return { success: true };
  });