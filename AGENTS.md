<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Keep the hero's optional R3F scene in a lazy-loaded module mounted after an effect; preserve server-rendered portfolio content and avoid browser APIs in the SSR import graph.
- Read 3D colors from the global CSS palette, use local Lightformers for reflections, and keep the decorative canvas pointer-transparent so hero links remain usable.
- Animate the hero with a single ref-based frame callback, throttle demand rendering, pause offscreen/hidden, and use fewer meshes without bloom on mobile; this limits decorative GPU work.
- Load public portfolio content through an anonymous publishable client inside a server function and TanStack Query loaders; never use privileged clients for public reads.
- Validate contact input with a shared Zod schema before an insert-only public server function; database constraints and RLS also enforce safe input and keep messages private.
- Maintain one root auth subscriber and verify admin access with the protected user_roles/has_role database policy; signups never automatically gain admin access and no extra profiles are used.
- Keep /admin under the client-only authenticated layout with role checks on the route and every server handler; dashboard CRUD uses the caller's RLS-scoped client and shared validation, never a service-role bypass.
