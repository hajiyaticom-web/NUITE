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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Public catalogue and settings reads go through server functions in `src/lib/shop.functions.ts` (publishable-key client in `shop.server.ts`); why: SSR loaders must not depend on a browser session.
- Orders are created only by the `place_order` database function, called with the service role from `createOrder`; why: stock validation, prices and inventory decrement must happen atomically on the server.
- Admin screens read and write with the browser Cloud client and rely on `has_role` RLS policies; `/admin` gates the page with `getIsAdmin`; why: one enforcement point for admin rights.
- Shared shop rules, labels and types live in `src/lib/catalog.ts` and stay free of server imports; why: both client and server use them, and they are unit-tested in `src/test/catalog.test.ts`.
- Seeded product photos are Lovable CDN assets referenced by URL in `product_images`; admin uploads go to the private `product-images` bucket; why: public buckets are blocked on this workspace.
