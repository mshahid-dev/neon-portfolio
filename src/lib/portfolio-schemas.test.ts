import { describe, expect, it } from "vitest";
import { credentialsSchema, messageSchema, safePortfolioUrl } from "./portfolio-schemas";

describe("Contact submissions", () => {
  it("accepts and trims a complete contact message", () => {
    expect(messageSchema.parse({ name: " Sam ", email: " sam@example.com ", message: " A project inquiry " })).toEqual({ name: "Sam", email: "sam@example.com", message: "A project inquiry" });
  });
  it("rejects empty contact fields", () => {
    expect(messageSchema.safeParse({ name: " ", email: "sam@example.com", message: "Hello" }).success).toBe(false);
    expect(messageSchema.safeParse({ name: "Sam", email: "sam@example.com", message: " " }).success).toBe(false);
  });
  it("rejects an invalid email", () => {
    expect(messageSchema.safeParse({ name: "Sam", email: "not-an-email", message: "Hello" }).success).toBe(false);
  });
  it("rejects contact text beyond the enforced limits", () => {
    expect(messageSchema.safeParse({ name: "S".repeat(101), email: "sam@example.com", message: "Hello" }).success).toBe(false);
    expect(messageSchema.safeParse({ name: "Sam", email: "sam@example.com", message: "M".repeat(1001) }).success).toBe(false);
  });
});

describe("Account credentials", () => {
  it("requires valid email/password credentials", () => {
    expect(credentialsSchema.safeParse({ email: "sam@example.com", password: "short" }).success).toBe(false);
    expect(credentialsSchema.safeParse({ email: "sam@example.com", password: "long-enough" }).success).toBe(true);
  });
});

describe("Portfolio links", () => {
  it("only allows web URLs for saved images and links", () => {
    expect(safePortfolioUrl("javascript:alert(1)")).toBeUndefined();
    expect(safePortfolioUrl("https://example.com/work")).toBe("https://example.com/work");
    expect(safePortfolioUrl(null)).toBeUndefined();
  });
});