import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { motion } from "framer-motion";
import { Plus, Pencil, Trash2, X, Save, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getAdminContent, saveAdminContent, deleteAdminContent } from "@/lib/admin.functions";
import { adminSaveSchema, type ContentTable } from "@/lib/admin-schemas";
import AccountLink from "./account-link";

type Tab = ContentTable | "messages";
type RecordData = Awaited<ReturnType<typeof getAdminContent>>;
type Row = RecordData[Tab][number];
const tabs: Tab[] = ["projects", "skills", "testimonials", "messages"];
const inputClass = "w-full rounded-xl border bg-input px-4 py-3 outline-none focus:border-primary";

export default function AdminDashboard() {
  const fetchContent = useServerFn(getAdminContent);
  const save = useServerFn(saveAdminContent);
  const remove = useServerFn(deleteAdminContent);
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ["admin-content"], queryFn: () => fetchContent() });
  const [tab, setTab] = useState<Tab>("projects");
  const [editor, setEditor] = useState<{ table: ContentTable; row?: Row } | null>(null);
  const [deleting, setDeleting] = useState<{ table: Tab; row: Row } | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  async function refresh() {
    await Promise.all([queryClient.invalidateQueries({ queryKey: ["admin-content"] }), queryClient.invalidateQueries({ queryKey: ["portfolio"] })]);
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editor || pending) return;
    const form = new FormData(event.currentTarget);
    const values: Record<string, unknown> = Object.fromEntries(form.entries());
    if (editor.table === "projects") values["tags"] = String(values["tags"] ?? "").split(",").map((v) => v.trim()).filter(Boolean);
    const result = adminSaveSchema.safeParse({ table: editor.table, ...(editor.row ? { id: editor.row.id } : {}), values });
    if (!result.success) { setError(result.error.issues[0]?.message ?? "Please check the fields."); return; }
    setPending(true); setError("");
    try { await save({ data: result.data }); await refresh(); setEditor(null); setNotice("Record saved."); }
    catch (e) { setError(e instanceof Error ? e.message : "Unable to save."); }
    finally { setPending(false); }
  }
  async function confirmDelete() {
    if (!deleting || pending) return;
    setPending(true); setError("");
    try { await remove({ data: { table: deleting.table, id: deleting.row.id } }); await refresh(); setDeleting(null); setNotice("Record deleted."); }
    catch (e) { setError(e instanceof Error ? e.message : "Unable to delete."); }
    finally { setPending(false); }
  }
  function field(name: string, label: string, options: { textarea?: boolean; required?: boolean; max?: number; type?: string } = {}) {
    const row = editor?.row;
    const value = row && name in row ? row[name as keyof Row] : "";
    const defaultValue = Array.isArray(value) ? value.join(", ") : String(value ?? "");
    return <label className="grid gap-2 text-sm" key={name}>{label}{options.textarea ? <textarea name={name} defaultValue={defaultValue} rows={4} required={options.required} maxLength={options.max} className={inputClass} /> : <input name={name} defaultValue={defaultValue} type={options.type ?? "text"} required={options.required} maxLength={options.max} className={inputClass} />}</label>;
  }
  return <main className="relative min-h-screen bg-background px-5 pb-20 pt-28">
    <div className="grid-bg pointer-events-none fixed inset-0" />
    <header className="glass absolute inset-x-5 top-4 mx-auto flex max-w-6xl items-center justify-between rounded-full px-5 py-3"><Link to="/" className="font-display text-lg font-bold text-gradient">MS.</Link><div className="flex items-center gap-3"><Button variant="ghost" asChild><Link to="/"><ExternalLink />Portfolio</Link></Button><AccountLink /></div></header>
    <div className="relative mx-auto max-w-6xl">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}><p className="mb-3 text-sm uppercase tracking-[0.3em] text-primary">Portfolio management</p><h1 className="text-4xl font-bold">Admin dashboard</h1></motion.div>
      <div className="my-8 flex flex-wrap gap-2" role="tablist" aria-label="Portfolio sections">{tabs.map((name) => <Button key={name} role="tab" aria-selected={tab === name} variant={tab === name ? "default" : "outline"} className={tab === name ? "bg-neon capitalize" : "glass capitalize"} onClick={() => { setTab(name); setNotice(""); }}>{name} {query.data?.[name].length ?? ""}</Button>)}</div>
      <div className="mb-6 flex items-center justify-between gap-3"><h2 className="text-2xl font-bold capitalize">{tab === "messages" ? "Contact messages" : tab}</h2>{tab !== "messages" && <Button className="bg-neon" onClick={() => { setEditor({ table: tab }); setError(""); }}><Plus />Add new</Button>}</div>
      {notice && <p role="status" className="mb-4 text-primary">{notice}</p>}
      {query.isPending ? <p className="text-muted-foreground">Loading records…</p> : query.isError ? <div role="alert"><p className="mb-4 text-secondary">Unable to load your records.</p><Button onClick={() => void query.refetch()}>Try again</Button></div> : <>
        {!query.data[tab].length && <p className="border-y py-12 text-center text-muted-foreground">No {tab} yet.</p>}
        <div className={tab === "messages" ? "grid gap-4" : "grid gap-4 md:grid-cols-2 lg:grid-cols-3"}>{query.data[tab].map((row) => <article key={row.id} className="glass min-w-0 rounded-lg p-5">
          <div className="mb-4 flex items-start justify-between gap-3"><h3 className="break-words text-xl font-semibold">{"title" in row ? row.title : row.name}</h3><div className="flex shrink-0 gap-1">{tab !== "messages" && <Button variant="ghost" size="icon" aria-label={`Edit ${"title" in row ? row.title : row.name}`} title="Edit" onClick={() => { setEditor({ table: tab, row }); setError(""); }}><Pencil /></Button>}<Button variant="ghost" size="icon" aria-label={`Delete ${"title" in row ? row.title : row.name}`} title="Delete" onClick={() => { setDeleting({ table: tab, row }); setError(""); }}><Trash2 /></Button></div></div>
          {"description" in row && <p className="whitespace-pre-wrap break-words text-sm text-muted-foreground">{row.description}</p>}
          {"category" in row && <><p className="text-primary">{row.category}</p><p className="mt-2 text-muted-foreground">Level: {row.level}%</p></>}
          {"role" in row && <p className="mb-3 text-primary">{row.role}</p>}
          {"email" in row && <><a href={`mailto:${encodeURIComponent(row.email)}`} className="break-all text-primary">{row.email}</a><p className="my-3 text-xs text-muted-foreground">{new Date(row.created_at).toLocaleString()}</p></>}
          {"message" in row && <p className="whitespace-pre-wrap break-words text-muted-foreground">{row.message}</p>}
        </article>)}</div>
      </>}
    </div>
    {editor && <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 p-5"><div role="dialog" aria-modal="true" aria-labelledby="editor-title" className="glass max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-lg p-6"><div className="mb-6 flex items-center justify-between"><h2 id="editor-title" className="text-2xl font-bold">{editor.row ? "Edit" : "Add"} {editor.table === "projects" ? "project" : editor.table === "skills" ? "skill" : "testimonial"}</h2><Button variant="ghost" size="icon" aria-label="Close editor" disabled={pending} onClick={() => setEditor(null)}><X /></Button></div>
      <form onSubmit={submit} className="grid gap-4">
        {editor.table === "projects" ? <>{field("title", "Title", { required: true, max: 200 })}{field("description", "Description", { textarea: true, max: 5000 })}{field("image_url", "Image URL", { type: "url" })}{field("tags", "Tags (comma separated)")}{field("case_study_url", "Case study URL", { type: "url" })}{field("live_url", "Live demo URL", { type: "url" })}</> : editor.table === "skills" ? <>
          {field("name", "Name", { required: true, max: 100 })}
          <label className="grid gap-2 text-sm">Category<select name="category" defaultValue={editor.row && "category" in editor.row ? editor.row.category : "Design"} className={`${inputClass} bg-background`}><option>Design</option><option>Development</option></select></label>
          <label className="grid gap-2 text-sm">Level (0–100)<input name="level" type="number" min={0} max={100} step={1} required defaultValue={editor.row && "level" in editor.row ? editor.row.level : 70} className={inputClass} /></label>
        </> : <>{field("name", "Name", { required: true, max: 100 })}{field("role", "Role", { max: 200 })}{field("message", "Testimonial", { textarea: true, required: true, max: 5000 })}{field("avatar_url", "Avatar URL", { type: "url" })}</>}
        {error && <p role="alert" className="text-sm text-secondary">{error}</p>}
        <div className="mt-2 flex justify-end gap-3"><Button type="button" variant="outline" disabled={pending} onClick={() => setEditor(null)}>Cancel</Button><Button type="submit" disabled={pending} className="bg-neon"><Save />{pending ? "Saving…" : "Save"}</Button></div>
      </form></div></div>}
    {deleting && <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 p-5"><div role="alertdialog" aria-modal="true" aria-labelledby="delete-title" className="glass w-full max-w-md rounded-lg p-6"><h2 id="delete-title" className="text-2xl font-bold">Delete this record?</h2><p className="my-5 break-words text-muted-foreground">{"title" in deleting.row ? deleting.row.title : deleting.row.name} will be permanently deleted.</p>{error && <p role="alert" className="mb-4 text-secondary">{error}</p>}<div className="flex justify-end gap-3"><Button variant="outline" disabled={pending} onClick={() => setDeleting(null)}>Cancel</Button><Button disabled={pending} onClick={confirmDelete}><Trash2 />{pending ? "Deleting…" : "Delete"}</Button></div></div></div>}
  </main>;
}