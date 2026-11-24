import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import AdminDashboard from "./admin-dashboard";

const fns = vi.hoisted(() => ({ get: vi.fn(), save: vi.fn(), remove: vi.fn() }));
vi.mock("@/lib/admin.functions", () => ({ getAdminContent: fns.get, saveAdminContent: fns.save, deleteAdminContent: fns.remove }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@tanstack/react-router", () => ({ Link: ({ children }: { children: ReactNode }) => <span>{children}</span> }));
vi.mock("./account-link", () => ({ default: () => null }));
afterEach(cleanup);

describe("Dashboard record commands", () => {
  it("submits project, skill, and testimonial edits and deletes a selected message", async () => {
    fns.get.mockResolvedValue({
      projects: [{ id: "00000000-0000-4000-8000-000000000001", title: "Nebula", description: "Analytics", tags: ["React"], image_url: null, case_study_url: null, live_url: null }],
      skills: [{ id: "00000000-0000-4000-8000-000000000002", name: "Figma", category: "Design", level: 70 }],
      testimonials: [{ id: "00000000-0000-4000-8000-000000000003", name: "Sarah", role: "CEO", message: "Excellent work", avatar_url: null }],
      messages: [{ id: "00000000-0000-4000-8000-000000000004", name: "Sam", email: "sam@example.com", message: "A new project", created_at: "2026-11-24T00:00:00Z" }],
    });
    fns.save.mockResolvedValue({ success: true }); fns.remove.mockResolvedValue({ success: true });
    render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><AdminDashboard /></QueryClientProvider>);
    await screen.findByRole("button", { name: "Edit Nebula" });
    fireEvent.click(screen.getByRole("button", { name: "Edit Nebula" }));
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "Nebula updated" } });
    fireEvent.click(screen.getByRole("button", { name: "Save", exact: true }));
    await waitFor(() => expect(fns.save).toHaveBeenCalledWith({ data: expect.objectContaining({ table: "projects", id: "00000000-0000-4000-8000-000000000001", values: expect.objectContaining({ title: "Nebula updated" }) }) }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    fireEvent.click(screen.getByRole("tab", { name: /skills/i }));
    fireEvent.click(screen.getByRole("button", { name: "Edit Figma" }));
    fireEvent.change(screen.getByLabelText("Level (0–100)"), { target: { value: "85" } });
    fireEvent.click(screen.getByRole("button", { name: "Save", exact: true }));
    await waitFor(() => expect(fns.save).toHaveBeenCalledWith({ data: expect.objectContaining({ table: "skills", values: expect.objectContaining({ level: 85 }) }) }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    fireEvent.click(screen.getByRole("tab", { name: /testimonials/i }));
    fireEvent.click(screen.getByRole("button", { name: "Edit Sarah" }));
    fireEvent.change(screen.getByLabelText("Testimonial"), { target: { value: "Thoughtful design" } });
    fireEvent.click(screen.getByRole("button", { name: "Save", exact: true }));
    await waitFor(() => expect(fns.save).toHaveBeenCalledWith({ data: expect.objectContaining({ table: "testimonials", values: expect.objectContaining({ message: "Thoughtful design" }) }) }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    fireEvent.click(screen.getByRole("tab", { name: /messages/i }));
    fireEvent.click(screen.getByRole("button", { name: "Delete Sam" }));
    expect(fns.remove).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Delete", exact: true }));
    await waitFor(() => expect(fns.remove).toHaveBeenCalledWith({ data: { table: "messages", id: "00000000-0000-4000-8000-000000000004" } }));
  });
});