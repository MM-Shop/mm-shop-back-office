# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

This is the **admin panel** for mm-shop. The backend it talks to is `mm-shop-api`; the public storefront is `mm-shop-web`. The existing `README.md` is a stock Vite template and can be ignored.

## Stack

React 19 + TypeScript, Vite 8, Tailwind 4 (via `@tailwindcss/vite`), Redux Toolkit with RTK Query, react-router 7, axios, react-hook-form + zod resolver. Package manager: pnpm.

## Commands

```bash
pnpm dev       # vite dev server
pnpm build     # tsc -b && vite build
pnpm lint      # eslint .
pnpm preview   # serve the built dist/
```

No test runner is configured.

## Environment

`.env` provides `VITE_API_BASE_URL` (e.g. `http://localhost:3000`). Read by `src/api/client.ts`. Auth state is persisted client-side in localStorage, not env.

## Architecture

### State: RTK Query only
There are **no domain Redux slices**. All server state flows through RTK Query. `src/store/index.ts` registers only `apiSlice.reducer` + `apiSlice.middleware` and wires `setupListeners` for refetch-on-focus/reconnect.

`src/store/api/apiSlice.ts` declares the base slice with `axiosBaseQuery` and the tag types: `Product`, `Category`, `Criteria`, `ProductGroup`, `AdminUser`, `ProductImages`. Per-domain files (`categoriesApi.ts`, `criteriaApi.ts`, `productGroupsApi.ts`, `productsApi.ts`, `adminUsersApi.ts`, `productImagesApi.ts`) use `apiSlice.injectEndpoints()` and export auto-generated hooks (`useGetCategoriesQuery`, `useCreateCategoryMutation`, …).

Invalidation pattern: list queries provide `[{type: 'X', id: 'LIST'}, ...rows]`; mutations invalidate `{type: 'X', id: 'LIST'}` plus the specific id on edits. Follow this when adding endpoints.

### axios bridge
`src/store/api/axiosBaseQuery.ts` is a custom `BaseQueryFn` that translates RTK Query args → axios calls and normalizes errors to `{status, data, message}`. The underlying `src/api/client.ts` instance:
- prefixes `VITE_API_BASE_URL`
- request interceptor attaches `Authorization: Bearer <token>` from `localStorage.mm_admin_token`
- response interceptor clears tokens and redirects to `/login` on 401

So 401 handling is global — endpoints don't need to special-case it.

### Auth
`src/contexts/AuthContext.tsx` owns auth state (`token`, `user`, `isAuthenticated`). Storage keys: `mm_admin_token`, `mm_admin_user`. The context decodes the JWT `exp` claim on mount and purges expired tokens. `useAuth()` (in `src/hooks/`) is the consumer. Logout calls `apiSlice.util.resetApiState()` to flush the cache.

### Routing
`src/router.tsx` uses `createBrowserRouter`. Public: `/login`. Everything under `/admin` is wrapped by `<RequireAuth>` (route-level guard reading `useAuth().isAuthenticated`), which renders `<AdminLayout>` (sidebar + outlet). Feature routes live as nested children: `categories`, `criteria`, `product-groups`, `users`, `variants`, with nested `new`/edit views. Unknown paths redirect to `/admin`.

### Forms: react-hook-form + zod
All forms follow the same pattern:

```tsx
const form = useForm<XFormValues>({
  resolver: zodResolver(xFormSchema),
  defaultValues: { ... },
});
```

Schemas + inferred types live in `src/api/schemas.ts`. Wrap fields in `<FormField label="" error={form.formState.errors.x?.message} required>` (from `src/components/form/`) for consistent label + error display. `useDirtyGuard()` (`src/hooks/`) blocks navigation when a form is dirty — wire it up on any new edit page.

Slug fields use the `slugify()` util and a `slugTouched` flag so auto-derivation stops once the user edits manually.

### Components
**No external UI library.** Everything in `src/components/ui/` is hand-built on Tailwind (Button, Input, Select, Textarea, Modal, Toast, Badge, Icon, ConfirmDialog, Toggle, ProductImage, Skeleton, KebabMenu, ErrorBlock). When you need a primitive, check `ui/` first — don't add headless-ui, shadcn, etc.

Other folders: `layout/` (AdminLayout, AdminHeader, PageHeader, Breadcrumb), `form/` (FormField), `table/`, `criteria/` (color picker, value displays), `admin/`, `dashboard/`.

The Tailwind config uses custom color tokens (`cream-*`, `ink-*`, `accent` CSS var, etc.) and a `font-display` family — reuse these instead of raw hex.

### Conventions
- `cn()` from `src/utils/classNames.ts` is the clsx alias used everywhere for conditional classes.
- `useToast()` is the only notification mechanism. The provider sits above `RouterProvider` in `App.tsx`.
- Pages are organized by feature under `src/pages/admin/<feature>/` with co-located modals and forms.
- Categories are stored as a tree on the API; admin modals flatten them with depth-based indented labels via a recursive `flatten()` util.
