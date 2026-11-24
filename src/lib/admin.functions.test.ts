import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), from: vi.fn() }));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    let validate: ((input: unknown) => unknown) | undefined;
    const builder = {
      middleware: () => builder,
      inputValidator: (validator: (input: unknown) => unknown) => { validate = validator; return builder; },
      handler: (handler: (args: unknown) => unknown) => (input?: { data: unknown }) => handler({ data: validate ? validate(input?.data) : undefined, context: { userId: "00000000-0000-4000-8000-000000000001", supabase: mocks } }),
    };
    return builder;
  },
}));
import { getAdminContent, saveAdminContent, deleteAdminContent } from "./admin.functions";

describe("Admin handler authorization", () => {
  beforeEach(() => { mocks.rpc.mockReset(); mocks.from.mockReset(); });
  it("rejects content reads without the admin role", async () => {
    mocks.rpc.mockResolvedValue({ data: false, error: null });
    await expect(getAdminContent()).rejects.toThrow("Admin access required");
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("rejects content writes without the admin role", async () => {
    mocks.rpc.mockResolvedValue({ data: false, error: null });
    await expect(saveAdminContent({ data: { table: "skills", values: { name: "Figma", category: "Design", level: 70 } } })).rejects.toThrow("Admin access required");
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("rejects message deletion without the admin role", async () => {
    mocks.rpc.mockResolvedValue({ data: false, error: null });
    await expect(deleteAdminContent({ data: { table: "messages", id: "00000000-0000-4000-8000-000000000001" } })).rejects.toThrow("Admin access required");
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("allows admin deletion only after checking the caller's database role", async () => {
    mocks.rpc.mockResolvedValue({ data: true, error: null });
    const query = { delete: vi.fn(), eq: vi.fn(), select: vi.fn(), single: vi.fn().mockResolvedValue({ data: { id: "00000000-0000-4000-8000-000000000001" }, error: null }) };
    query.delete.mockReturnValue(query); query.eq.mockReturnValue(query); query.select.mockReturnValue(query);
    mocks.from.mockReturnValue(query);
    await expect(deleteAdminContent({ data: { table: "messages", id: "00000000-0000-4000-8000-000000000001" } })).resolves.toEqual({ success: true });
    expect(mocks.rpc).toHaveBeenCalledWith("has_role", { _user_id: "00000000-0000-4000-8000-000000000001", _role: "admin" });
    expect(mocks.from).toHaveBeenCalledWith("messages");
  });
});