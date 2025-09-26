# Coupon Migration Next Steps & Environment Comparison

This document captures the remaining steps to fully complete the unified `crud_coupons` migration, explains why legacy coupon RPC functions still appear, and compares the current project (`platform-admin-portal`) with the other project you added (`paw-finance-suite`). It also outlines remediation options and operational playbooks.

---
## 1. Current State Summary

| Aspect | Status | Notes |
|--------|--------|-------|
| Frontend service abstraction (`CouponService`) | ✅ Implemented | Uses single `crud_coupons` RPC |
| Unified SQL migration file | ✅ Authored | `supabase/migrations/20240927000001_replace_coupon_functions_with_crud.sql` |
| Migration applied in database | ⛔ Not yet | Legacy functions still present server-side |
| Legacy RPC function types (TS) | ✅ Removed | Potential runtime mismatch until DB updated |
| Schema cache reload function | ⛔ Absent | Relying on PostgREST auto-refresh (may delay visibility) |
| Exec-style helper (arbitrary SQL via RPC) | ⛔ Absent | Cannot drop functions via anon key |
| Edge functions for coupons | ⛔ None here | Alternative architecture not used (contrast with `paw-finance-suite`) |

---
## 2. Why Old Functions Still Exist

The DROP statements live only in the local migration file. They have NOT executed against the remote Supabase instance because:

1. Only the anon (publishable) key is configured locally → insufficient privileges for DDL.
2. No service-role key or privileged edge function is being invoked to run the migration.
3. No `supabase db push` / `supabase migration up` has been run from a configured CLI session.
4. No manual execution (copy/paste) yet via the Supabase SQL Editor.

Until one of those pathways is completed, PostgREST will continue exposing the legacy RPC functions.

---
## 3. Environment Comparison (High-Level)

| Dimension | platform-admin-portal | paw-finance-suite | Impact |
|-----------|-----------------------|-------------------|--------|
| Edge Functions (`supabase/functions/*`) | Minimal (invite admin) | Extensive (coupon + many domain funcs) | paw project offloads logic server-side with service key env |
| Migration Volume | Low (single new migration) | Extremely high (hundreds) | paw has iterative schema evolution; easier to add utilities if needed |
| Presence of helper RPCs (`exec_sql`, `reload_schema`) | None | None (based on grep) | Neither project has generic SQL executor; differences are architectural, not helper availability |
| Config (`supabase/config.toml`) | Not present (in repo) or minimal | Present with only `project_id` | No special PostgREST tuning differences |
| Function Security Patterns | Uses `SECURITY DEFINER` for `crud_coupons` | Undetermined (not searched fully) | Ensure definers are controlled |
| Service Role Exposure | Not in `.env` | Not in `.env` | paw likely uses service key injected at deploy (e.g. Vercel project env) for edge functions |

---
## 4. Recommended Completion Steps (Choose One Path)

### Option A: Manual Dashboard Execution (Fastest Now)
1. Open Supabase → SQL Editor.
2. Paste ONLY the top section of the migration that performs the DROPs and table/function creation. (If coupons table already exists in prod, remove the `CREATE TABLE IF NOT EXISTS` block to avoid drift confusion.)
3. Run. Confirm `crud_coupons` appears under Functions and legacy RPCs disappear.
4. Test via the UI (list, create, validate) and network tab.

### Option B: Apply via Supabase CLI (Automated / Repeatable)
1. Authenticate locally: `supabase login` (browser flow) – requires personal access token.
2. Run: `supabase link --project-ref kzokffftffgdmrughkfv`.
3. Execute migrations: `supabase db push` or specifically `supabase migration up`.
4. Commit hash ensures infra-as-code parity.

### Option C: Privileged Edge Function `apply-internal-migration`
Create a one-off edge function that:
```sql
-- Pseudocode (inside Deno handler):
// 1. Read an allowlisted migration file body (embedded or from KV)
// 2. Connect with service role key (available as env var at deploy)
// 3. Execute SQL via pg client
// 4. Return JSON { success, statements_applied }
```
Use only internally; remove after success to minimize attack surface.

### Option D: Introduce Narrow Admin Helper RPC(s)
Instead of generic `exec_sql`, add two narrowly scoped functions:
1. `admin_drop_legacy_coupons()` – performs only the DROP statements.
2. `admin_create_crud_coupons()` – creates table/function/policies if absent.
Both marked `SECURITY DEFINER` with `auth.uid()` + role guard (e.g. `is_platform_admin()`), then call them sequentially once. Drop them afterward.

---
## 5. PostgREST Schema Cache Considerations

Usually PostgREST auto-refreshes within a short interval when new functions are created. If you need an immediate refresh after DDL (rare):

```
NOTIFY pgrst, 'reload schema';
```

You can run that in the SQL Editor. No separate helper is required unless you want programmatic refresh from the app layer (generally unnecessary).

---
## 6. Safety Checklist Before Dropping Legacy Functions

| Check | Rationale |
|-------|-----------|
| Frontend no longer imports old RPC names | Prevent runtime 404s |
| Types updated (`crud_coupons` present) | Align compile-time contracts |
| Service methods mapped (create/update/delete/validate/apply/stats) | Feature parity |
| Data migration not required (same table or new table empty) | Avoid data loss |
| Error responses standardized (JSON shape) | Consistent UI handling |

---
## 7. Rollback Strategy

If issues arise after applying:
1. Recreate legacy RPC wrappers (simple `CREATE OR REPLACE FUNCTION ... LANGUAGE sql` selecting from `coupons`).
2. Or temporarily branch your unified function by adding an additional `action` alias implementing the previous expected shape for the UI (if any consumer outside this repo still calls it).
3. Keep the table intact—rollback should avoid data drops.

---
## 8. Suggested Future Hardening

| Area | Action | Benefit |
|------|--------|---------|
| Input Validation | Add server-side validation (length, enum reuse) inside `crud_coupons` early in the CASE | Earlier rejection, clearer errors |
| Auditing | Add an insert-only audit table capturing coupon mutations | Forensics, analytics |
| Soft Deletes | Replace hard delete with `deleted_at` field + policy filter | Undo capability |
| Policy Tightening | Restrict UPDATE/DELETE to platform admins (vs all authenticated) | Principle of least privilege |
| Rate Limiting | Edge function wrapper for `apply` action | Throttle abuse of brute-force codes |
| Indexes | Partial index on active + date validity | Faster active coupon queries |

---
## 9. Verification Commands (Dashboard SQL)

```sql
-- Confirm unified function exists
SELECT routine_name FROM information_schema.routines 
WHERE routine_schema = 'public' AND routine_name = 'crud_coupons';

-- List any lingering old coupon RPCs
SELECT routine_name FROM information_schema.routines 
WHERE routine_schema = 'public' AND routine_name IN (
  'apply_coupon','delete_global_coupon','get_global_coupons','update_global_coupon','validate_coupon'
);

-- Quick functional smoke (read path)
SELECT public.crud_coupons('read', NULL, NULL, '{}');

-- Stats action
SELECT public.crud_coupons('stats');
```

---
## 10. Decision Matrix (Which Path Now?)

| Priority | If You Want | Choose | Reason |
|----------|------------|--------|--------|
| Fastest | Done in <5 min | Option A | Manual SQL easiest |
| CI/CD Parity | Infra as code | Option B | Source of truth in repo |
| Zero Local Setup | Server-executed | Option C | Edge function w/ service key |
| Fine-Grained Control | Incremental, revertible | Option D | Minimal blast radius |

---
## 11. Minimal SQL Snippet (If Table Already Exists)

If the `coupons` table is already present (or partially created), you can safely run only this block for cleanup + function creation:

```sql
DROP FUNCTION IF EXISTS public.apply_coupon;
DROP FUNCTION IF EXISTS public.delete_global_coupon;
DROP FUNCTION IF EXISTS public.get_global_coupons;
DROP FUNCTION IF EXISTS public.update_global_coupon;
DROP FUNCTION IF EXISTS public.validate_coupon;

CREATE OR REPLACE FUNCTION public.crud_coupons(
  action TEXT,
  coupon_data JSONB DEFAULT NULL,
  coupon_id UUID DEFAULT NULL,
  filters JSONB DEFAULT NULL
) RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER AS $$
-- (Use the same body already committed in migration file)
$$;

GRANT EXECUTE ON FUNCTION public.crud_coupons TO authenticated;
```

---
## 12. Open Questions / Follow-Ups

| Question | Next Step |
|----------|----------|
| Need service role locally? | Add to local `.env` but NEVER commit; use only in server contexts (edge functions, CI). |
| Add `reload schema` helper? | Probably unnecessary; rely on direct NOTIFY if urgent. |
| Multi-tenant scoping for coupons? | Introduce org/entity foreign keys + RLS policies as evolution step. |

---
## 13. Completion Definition

Migration considered DONE when:
1. Legacy RPC names return 404 via PostgREST
2. `crud_coupons('stats')` returns counts
3. UI create/update/delete + validate/apply flows succeed
4. Policies audited for correct access scope
5. (Optional) Audit entry created for each mutation

---
**Prepared to streamline your next execution pass. Let me know which option you pick and I can generate the exact trimmed SQL or helper function skeletons.**
