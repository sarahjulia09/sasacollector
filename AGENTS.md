<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Architecture decisions

- Keep seasonal decoration in a shared pointer-transparent component, reserve its header space, and overlay avatar hats outside the image crop. Why: ornaments must not block navigation or alter users' photos.

- Store spending limits per owner and calendar month; compute history from each item's or active charge's due date, showing current paid status rather than claiming actual payment dates. Keep urgency global while browsing months. Why: legacy payments have no payment timestamps, and browsing history must not hide today's deadlines.

- Multi-user app behind the `_authenticated` route gate. Login is username + 4-digit PIN: derive the deterministic synthetic email `<normalized-username>@app.local`, build the auth credential as `sasa::<username>::<pin>::collector` (never send the raw PIN as password), keep the username unique in `public.profiles`, and display it from `user.user_metadata.username`. `public.expenses` is RLS-scoped to `auth.uid() = user_id`; every insert must set `user_id` from the session user. Never add a public/anon policy on `expenses` or `profiles`, and keep all access through the browser Supabase client.

- Keep collection groups and eras as user-owned tables, with expense references constrained to the same user and group; use the browser client under the authenticated gate so RLS protects all collection reads and writes.

- User images (avatars, group covers, wishlist templates) live in the private `media` bucket under `<user_id>/...` and are displayed via short-lived signed URLs; DB columns store the storage path, not a URL. Why: workspace blocks public buckets and paths keep files owner-scoped.

- Keep pending-item ordering in a browser-safe pure helper and reuse CollectionItem for the group mural and binder rows; this shares deadline rules and payment invalidation without duplicating mutations.

- Payment stages: keep base-item payment in `item_paid`, active extra charges in `stages`, and derive aggregate payment, totals and deadlines through browser-safe helpers; ignore unpaid zero-value undated placeholders. Why: unquoted shipping must not create debt or overwrite the base deadline.
- Parse legacy slash origins and canonical ` :: ` origins in the shared community helper, writing only the canonical form. Why: existing users need no recataloging.
- Home-screen installation uses a manifest and static icons only, with no app-shell service worker. Why: installation does not require offline caching and previews must stay fresh.
- Keep app-wide navigation in the authenticated layout with distinct home, collection, wishlist and profile routes; shared collection components preserve one set of mutations.
- Derive transport estimates from active financial stages plus the owner-scoped `received_at` receipt confirmation in a pure helper; final shipping paid means “A caminho”, and only the “Chegou!” mutation may produce “Em casa”. Why: paying a GOM does not confirm physical delivery.
- Store normalized wishlist marker coordinates and status in owner-scoped rows referencing a private template; RLS checks both marker ownership and template ownership.
- PIN changes must verify the current credential before updating the password, retain the existing username credential convention, and clear PIN fields after success.
- Keep the ENHYPEN catalog in a browser-safe data module consumed by the shared collection preset helpers; this keeps form choices and binder categorization consistent without creating user rows automatically.
- Render one continuous group binder with four-pocket 2×2 sheets, an era-ordered baseline and owner-scoped cover/order preferences on collection_groups; reconcile saved IDs against current group items so new and deleted cards remain safe. Reuse private scan URLs and CollectionItem details to preserve payment mutations; hydrate the per-user view preference before reading browser storage.
