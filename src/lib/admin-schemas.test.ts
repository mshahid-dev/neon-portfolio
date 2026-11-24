import { describe, expect, it } from "vitest";
import { adminSaveSchema, adminDeleteSchema, projectSchema, skillSchema } from "./admin-schemas";

describe("Dashboard input rules", () => {
  it("accepts project fields and converts empty optional URLs to null", () => {
    expect(projectSchema.parse({ title: "New work", description: "Product design", tags: ["React"], image_url: "", live_url: "", case_study_url: "" }).image_url).toBeNull();
  });
  it("rejects non-web project URLs", () => {
    expect(projectSchema.safeParse({ title: "New work", description: "", tags: [], image_url: "javascript:alert(1)", live_url: "", case_study_url: "" }).success).toBe(false);
  });
  it("restricts skills to Design or Development and a level of 0–100", () => {
    expect(skillSchema.safeParse({ name: "Figma", category: "Design", level: 100 }).success).toBe(true);
    expect(skillSchema.safeParse({ name: "Figma", category: "Other", level: 50 }).success).toBe(false);
    expect(skillSchema.safeParse({ name: "Figma", category: "Design", level: 101 }).success).toBe(false);
    expect(skillSchema.safeParse({ name: "Figma", category: "Design", level: -1 }).success).toBe(false);
  });
  it("does not allow the dashboard to create or edit contact messages or roles", () => {
    expect(adminSaveSchema.safeParse({ table: "messages", values: { name: "Sam", email: "sam@example.com", message: "Hi" } }).success).toBe(false);
    expect(adminSaveSchema.safeParse({ table: "user_roles", values: { role: "admin" } }).success).toBe(false);
  });
  it("allows deleting messages but never roles through dashboard commands", () => {
    const id = "00000000-0000-4000-8000-000000000001";
    expect(adminDeleteSchema.safeParse({ table: "messages", id }).success).toBe(true);
    expect(adminDeleteSchema.safeParse({ table: "user_roles", id }).success).toBe(false);
    expect(adminDeleteSchema.safeParse({ table: "projects", id: "invalid" }).success).toBe(false);
  });
});