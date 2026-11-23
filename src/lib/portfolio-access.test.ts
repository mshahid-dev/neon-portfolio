import { createClient } from "@supabase/supabase-js";
import { afterAll, describe, expect, it } from "vitest";

const url = process.env["SUPABASE_URL"];
const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
const serviceKey = process.env["SUPABASE_SERVICE_ROLE_KEY"];

// Real Data API checks, opt-in when backend credentials are available to the test runner.
describe.skipIf(!url || !key || !serviceKey)("Public portfolio access", () => {
  function client(apiKey: string) {
    if (!url) throw new Error("Test backend is unavailable");
    return createClient(url, apiKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (apiKey.startsWith("sb_") && headers.get("Authorization") === `Bearer ${apiKey}`) headers.delete("Authorization");
        headers.set("apikey", apiKey);
        return fetch(input, { ...init, headers });
      } },
    });
  }
  const testEmail = `portfolio-validation-${Date.now()}@example.com`;
  afterAll(async () => {
    if (serviceKey) {
      const { error } = await client(serviceKey).from("messages").delete().eq("email", testEmail);
      if (error) throw new Error("Unable to remove the access-check message.");
    }
  });
  for (const [table, expected] of [["projects", 6], ["skills", 10], ["testimonials", 3]] as const) {
    it(`allows public reads of ${table}`, async () => {
      if (!key) throw new Error("Missing test key");
      const result = await client(key).from(table).select("id");
      expect(result.error).toBeNull();
      expect(result.data?.length).toBeGreaterThanOrEqual(expected);
    });
    it(`denies public changes to ${table}`, async () => {
      if (!key) throw new Error("Missing test key");
      const publicClient = client(key);
      const existing = await publicClient.from(table).select("id").limit(1).single();
      const id = existing.data?.["id"];
      expect(typeof id).toBe("string");
      const insert = await publicClient.from(table).insert({ id });
      expect(insert.error).not.toBeNull();
      const update = await publicClient.from(table).update({ id }).eq("id", id).select("id");
      expect(update.data ?? []).toEqual([]);
      const remove = await publicClient.from(table).delete().eq("id", "00000000-0000-0000-0000-000000000000").select("id");
      expect(remove.data ?? []).toEqual([]);
    });
  }
  it("lets visitors submit messages without receiving a row", async () => {
    if (!key) throw new Error("Missing test key");
    const result = await client(key).from("messages").insert({ name: "Portfolio access check", email: testEmail, message: "Automated insert-only permission check." });
    expect(result.error).toBeNull();
    expect(result.data).toBeNull();
  });
  it("blocks public message reads", async () => {
    if (!key) throw new Error("Missing test key");
    const result = await client(key).from("messages").select("id");
    expect(result.data ?? []).toEqual([]);
  });
  it("blocks public edits and deletes of messages", async () => {
    if (!key) throw new Error("Missing test key");
    const update = await client(key).from("messages").update({ name: "Not allowed" }).eq("email", testEmail).select("id");
    expect(update.data ?? []).toEqual([]);
    const remove = await client(key).from("messages").delete().eq("email", testEmail).select("id");
    expect(remove.data ?? []).toEqual([]);
    if (!serviceKey) throw new Error("Missing test key");
    const saved = await client(serviceKey).from("messages").select("name").eq("email", testEmail).single();
    expect(saved.data?.["name"]).toBe("Portfolio access check");
  });
  it("validates contact data again at the database boundary", async () => {
    if (!key) throw new Error("Missing test key");
    const result = await client(key).from("messages").insert({ name: " ", email: testEmail, message: "Invalid direct submission" });
    expect(result.error).not.toBeNull();
  });
  it("blocks public access to admin roles", async () => {
    if (!key) throw new Error("Missing test key");
    const result = await client(key).from("user_roles").select("id");
    expect(result.data ?? []).toEqual([]);
  });
});