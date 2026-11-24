import { z } from "zod";

const webUrl = z.string().trim().max(2000).refine((value) => !value || /^https?:\/\//i.test(value) && URL.canParse(value), "Enter a valid http or https URL.").transform((value) => value || null);
export const projectSchema = z.object({
  title: z.string().trim().min(1).max(200), description: z.string().trim().max(5000),
  image_url: webUrl, tags: z.array(z.string().trim().min(1).max(100)).max(30), case_study_url: webUrl, live_url: webUrl,
});
export const skillSchema = z.object({ name: z.string().trim().min(1).max(100), category: z.enum(["Design", "Development"]), level: z.coerce.number().int().min(0).max(100) });
export const testimonialSchema = z.object({ name: z.string().trim().min(1).max(100), role: z.string().trim().max(200), message: z.string().trim().min(1).max(5000), avatar_url: webUrl });
const id = z.string().uuid().optional();
export const adminSaveSchema = z.discriminatedUnion("table", [
  z.object({ table: z.literal("projects"), id, values: projectSchema }),
  z.object({ table: z.literal("skills"), id, values: skillSchema }),
  z.object({ table: z.literal("testimonials"), id, values: testimonialSchema }),
]);
export const adminDeleteSchema = z.object({ table: z.enum(["projects", "skills", "testimonials", "messages"]), id: z.string().uuid() });
export type ContentTable = "projects" | "skills" | "testimonials";