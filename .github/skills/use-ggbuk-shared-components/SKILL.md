---
name: use-ggbuk-shared-components
description: Build or change React UI in a GGB UK application using the shared component library `ggbuk-shared-components-react` — install and configure it (Nexus registry, Tailwind v4, theme CSS), pick the right shared component instead of hand-rolling one, and compose app shells, page layouts, forms, dialogs, tables, dashboards, charts and AI/chat workflows with correct props and themes. Use when adding pages, layouts, headers, sidebars, login/settings/error pages, buttons, badges, cards, accordions/expandable sections, form fields, modals, drawers, confirmations, toasts, tooltips, menus, loading states, tables, stat cards, charts, banners, file upload, wizards, chat input/output or theming in a project that uses (or should use) this package.
argument-hint: "[screen, feature or component to build]"
---

# Use the GGB UK shared components

`ggbuk-shared-components-react` is the internal React component library for GGB UK
applications. Prefer its components over bespoke markup so apps share branding, theming and
accessibility behaviour. The full prop reference is in
[references/components.md](./references/components.md) — read it before writing JSX that uses a
component; do not guess prop names.

## Workflow

1. **Check the project is set up.** Confirm `ggbuk-shared-components-react` is in
   `package.json` and the CSS is wired up (see *Setup*). If not, follow *Setup*. The
   installed types in `node_modules/ggbuk-shared-components-react/dist/src/**/*.d.ts` are the
   source of truth: if a component or prop described here is missing from them, the project is
   on an older version — suggest upgrading the package rather than re-implementing it.
2. **Map the UI to components.** Use the *Choosing components* table. Only write custom markup
   for genuine gaps; style it with theme tokens (`bg-primary`, `text-muted-foreground`,
   `border-border`, …) so it follows the theme. Give headings `font-heading text-heading-foreground`.
3. **Write the code** using named imports from the package root and Lucide icons from
   `lucide-react`. Import types with `import type { … }`.
4. **Verify.** Run the project's type check/build. Check visually in the browser where
   possible, including at mobile width and with at least one non-default theme.

## Setup

Only do this if the project is not already configured. Never commit credentials.

1. Registry — in the consuming project's `.npmrc`:

   ```ini
   //gallagher.repo.sonatype.app/repository/mlabs-npm-group/:_auth=${NPM_TOKEN}
   registry=https://gallagher.repo.sonatype.app/repository/mlabs-npm-group/
   ```

   The developer supplies their base64 Nexus user token via `NPM_TOKEN` or their global
   `~/.npmrc`. If install fails with 401/404, stop and ask them to set it up; do not try to
   work around it.

2. Install the package and peers (React ≥ 19, Tailwind CSS ≥ 4, lucide-react ≥ 1):

   ```bash
   npm install ggbuk-shared-components-react lucide-react
   npm install -D tailwindcss @tailwindcss/vite   # only if Tailwind v4 is not already set up
   ```

   With Vite, add `tailwindcss()` from `@tailwindcss/vite` to `plugins` in `vite.config.ts`.

3. Main CSS file (e.g. `src/index.css`, imported once from `main.tsx`):

   ```css
   /* Optional heading fonts: Roboto Slab (Gallagher themes) and Source Sans 3 (Pen) */
   @import url('https://fonts.googleapis.com/css2?family=Roboto+Slab:wght@400;700&family=Source+Sans+3:wght@400;600;700&display=swap');
   @import 'tailwindcss';
   @import 'ggbuk-shared-components-react/theme.css';

   /* Required: Tailwind v4 does not scan node_modules, so point it at the library build */
   @source '../node_modules/ggbuk-shared-components-react/dist';
   ```

   Make the `@source` path relative to the CSS file. Without it, components render unstyled
   or partly styled. Keep `tailwindcss` before `theme.css`.

4. App root — if the app uses toasts, wrap it once in `ToastProvider` (e.g. in `main.tsx` or
   the root layout) so `useToast()` works anywhere inside.

## Theming

- Themes: `THEMES.GALLAGHER` (default, no setup needed), `THEMES.PEN`,
  `THEMES.GALLAGHER_BASSETT`, `THEMES.GALLAGHER_SPECIALTY`.
- Set a theme once at start-up with `applyTheme(THEMES.PEN)` (persists to `localStorage` key
  `app-theme`), or put the class on `<html>`: `pen-theme`, `gallagher-bassett-theme`,
  `gallagher-specialty-theme`.
- Read the current theme reactively with `const theme = useTheme()`; use
  `THEME_METADATA[theme]` for `brandName`, `brandFullName`, `brandNameAbbreviation`,
  `logoPath` and `logoAlt`.
- `AppHeader` always shows a theme-toggle button that cycles `availableThemes` (default: all
  four). Pass a subset to restrict it.
- Use theme tokens, never hard-coded brand hex values: `primary`, `secondary`, `accent`,
  `muted`, `destructive`, `card`, `border`, `chart-1`…`chart-5`, `sidebar-*`, `header-bg`,
  `pen-purple`; fonts `font-heading` / `font-body`. In charts pass CSS variables, e.g.
  `color="var(--chart-1)"`.

## Choosing components

| Need | Use |
|------|-----|
| App shell (sidebar + header + scrolling main) | `AppLayout` with `sidebar` and `header` slots |
| Top bar with title, home, logout, theme toggle, AI status | `AppHeader` |
| Thin unbranded top bar with just small home, theme toggle, logout | `CompactAppHeader` |
| Left nav | `AppSidebar` (no logo) or `AppSidebarWithHeader` (themed logo + tagline) |
| Footer with AI disclaimer / support info | `AppFooter` |
| Sign-in page | `LoginPageLayout` |
| Page intro with headline stats | `HeroSection` (default variant) or `variant="minimal"` |
| Landing / marketing hero with product screenshot | `HeroSection` with `variant="aurora"`, `"signal"`, `"dots"` or `"colorBlock"` |
| Titled card section of a page | `PageSection` (`flush` for tables/code) |
| Navigation trail | `Breadcrumbs` |
| Tab bar | `Tabs` (you render the panels) |
| Page navigation for tables, cards or lists | `Pagination` |
| List/table with a detail pane beside it | `ListDetailLayout` |
| Settings page with section navigation | `SettingsPageLayout` |
| Full-page create/edit form with sticky Save/Cancel | `FormPageLayout` |
| 404 / 403 / 500 / 503 page or error boundary | `ErrorPage` |
| Info / warning / error / success message that stays on the page | `Banner` |
| Short confirmation such as "Saved" or "Copied" | `useToast()` inside a `ToastProvider` |
| Short form or focused task over the page | `Modal` |
| "Are you sure?" / destructive confirmation | `ConfirmDialog` |
| Record details or edit panel opened from a list/table | `Drawer` |
| Label for an icon-only button or collapsed nav item | `Tooltip` |
| Row actions, overflow or user menu | `DropdownMenu` (`AppHeader.userMenu` for the header) |
| Loading placeholders | `Skeleton` (known layout), `Spinner` (unknown/short waits), or the `loading` prop on `StatCard`, `ChartCard`, `DataTable` |
| Action button / icon-only button | `Button` / `IconButton` |
| Link that looks like a button | `<a className={buttonStyles({ … })}>` |
| Status pill (e.g. in a table cell) | `Badge` |
| Generic bordered container / form card | `Card` |
| Stack of expandable sections (details, tables, FAQs) | `Accordion` (`flush` items for tables) |
| Single expandable section / "Advanced options" / collapsible card | `Collapsible` |
| Labelled text input, textarea or dropdown | `FormField` + `TextInput` / `Textarea` / `Select` |
| Checkbox / radio choice / on-off setting | `Checkbox` / `RadioGroup` / `Switch` |
| Number within a range (threshold, amount) | `FormField` + `Slider` |
| Date (policy dates, deadlines) | `FormField` + `DatePicker` — not `<input type="date">` |
| Sortable, searchable, selectable, paged table (client or server data) | `DataTable` |
| Single KPI | `StatCard` |
| Breakdown as labelled horizontal bars (items by status, spend by category) | `ProgressList` |
| Label/value details | `KeyValueList` |
| Nothing to show yet | `EmptyState` |
| Dashboard of charts | `DashboardGrid` containing `ChartCard`s |
| Charts | `AreaChart`, `BarChart`, `DonutChart`, `SparklineChart` |
| Chat transcript | `ChatMessage` (+ `StreamingText` for typewriter output) inside `ChatThread` |
| Chat message box with send/stop | `ChatInput` |
| Full chat page with optional sources panel | `ChatPageLayout` |
| Citing documents behind an AI answer | `SourceCitation` markers + `CitationList` |
| File picker / drag-and-drop upload | `FileUpload` (then `ProcessingPipeline` for processing) |
| Multi-step form the user navigates | `Wizard` (or `Stepper` on its own) |
| Multi-step job progress | `ProcessingPipeline` |
| AI confidence indicator | `ConfidenceBadge` |
| AI-extracted value to check and correct (beside a document viewer) | `ExtractedField` |
| Copyable text / code / prompt | `CopyBlock` |
| Merge class names | `cn(...)` (clsx + tailwind-merge) |

## Rules and gotchas

- Import from the package root only: `import { DataTable } from 'ggbuk-shared-components-react'`.
  Never deep-import from `dist/` or copy component source into the app.
- Icon props (`icon`, `SidebarLink.icon`) take a **Lucide component**, not an element:
  `icon={Mail}`, not `icon={<Mail />}`.
- `AppSidebar`, `Breadcrumbs`, the `AppHeader` Home button and other link-rendering components
  render plain `<a href>` links (full page loads) unless you pass `linkComponent`. Pass your
  router's link: Next.js `Link` works directly; for React Router wrap it —
  `({ href, ...props }: LinkComponentProps) => <Link to={href} {...props} />`. Set
  `SidebarLink.active` yourself from the current route.
- `Tabs` only renders the tab bar and wraps `children`; show the right panel yourself based on
  the active tab. Use controlled (`activeTab` + `onTabChange`) or uncontrolled (`defaultTab`).
- `Accordion` and `Collapsible`: put tables in `flush` sections so they run edge-to-edge; keep
  `meta` non-interactive (put buttons in `actions`). Use `variant="flush"` when nesting inside a
  `Card`/`PageSection` to avoid double borders. Content stays mounted once opened, so don't rely
  on unmounting to reset state. `Accordion` `value`/`defaultValue` are arrays of item ids even
  when `type="single"`.
- `DataTable` is generic: type columns as `DataTableColumn<Row>[]`; `rowKey` is required.
  Default search matches the string value of each column's `accessor`, so columns without an
  `accessor` are neither searched nor sorted — supply `filterFn` for custom matching. `cell`
  overrides display only. `pageSize` enables pagination. Selection uses `Set<string | number>`.
  For server data use `mode="server"`: control `searchQuery`/`sort`/`page` (pages are 1-based),
  fetch the matching page, pass it as `data` with `totalCount`, and set `loading` while fetching.
  Debounce your fetch on `onSearchChange`. Built-in CSV export only covers `data` in server
  mode — supply `onExport` to export everything.
- `Modal`, `ConfirmDialog` and `Drawer` are controlled: set `open` to false in `onClose` /
  `onCancel` / after `onConfirm`. Don't render a second dialog for the same purpose; reuse one.
  Content is only mounted while open, so keep form state outside if it must survive closing.
- `useToast()` throws outside `ToastProvider`; wrap the app root once. Toasts are for brief,
  non-essential feedback — use `Banner` or a form error for anything the user must act on.
- `Tooltip` and `DropdownMenu` wrap a single element that accepts a `ref` and event props
  (`Button`, `IconButton`, `<a>`, `<button>`). On an `IconButton` whose label matches the
  tooltip, pass `describeChild={false}`.
- `ChatThread`, `ChatPageLayout` and `ListDetailLayout` fill their parent, so the parent needs
  a height (e.g. `AppLayout`'s main area). Pair `SourceCitation` numbers with their position in
  `CitationList` and share `onSelect`/`activeId` between them.
- `FileUpload` never uploads; upload in `onFilesSelected` and pass progress back via `files`.
- `ExtractedField` keeps the reviewer's draft itself: `value` is the extracted/saved value, and a
  new `value` from the parent discards any unsaved edit. Save in `onSave` (return a promise to
  show a spinner and catch failures); set `status="edited"` yourself for saved overrides. Use
  `selected` + `onSelect` to show where the value came from — it fires on click and on focus.
- `Wizard` and `FormPageLayout` render their own `<form>` — don't nest them in another form.
  `SettingsPageLayout` doesn't switch content for you; render the active section as `children`.
- `ChartCard.span` (`full` / `half` / `third` / `quarter`) only works inside `DashboardGrid`
  (12-column grid). `DonutChart` segments require an explicit `color`.
- `PageSection.id` is required and must be unique on the page (it wires `aria-labelledby`).
- `Button` and `IconButton` default to `type="button"`; set `type="submit"` for the form's
  submit button. `IconButton` requires `label` (its accessible name). On coloured backgrounds
  (e.g. `HeroSection` actions) use `appearance="dark"`.
- `HeroSection` surfaces: `aurora`, `signal` and `colorBlock` are dark (use `appearance="dark"`
  actions); `dots` and `minimal` are light; `default` is dark in the Pen and Gallagher Bassett
  themes. Emphasise title words with `HeroHighlight`, not your own gradient classes. Wrap a
  decorative product screenshot in `image` as a `<figure>` with a `figcaption` (`sr-only`) and
  `aria-hidden` artwork. The rise-in animation needs the current `theme.css` (`ggb-rise` keyframes).
- Put `TextInput`, `Textarea`, `Select`, `Slider` and `DatePicker` inside `FormField` — it wires the label, hint,
  error, `aria-invalid` and `required` automatically. Do not wrap `Checkbox`, `RadioGroup` or
  `Switch` in `FormField`; they take `label`/`error` themselves. Form controls do not validate:
  run your own validation and pass the message via `error`.
- `TextInput` and `Select` put `className` on a wrapper; use `inputClassName` /
  `selectClassName` to style the native element.
- `LoginPageLayout` requires `isProcessing`, `onSignIn` and `showSignInButton`; it renders
  the UI only and does not perform authentication.
- `CopyBlock` children must be a plain string. `CopyBlock` and `ChatMessage` copy via
  `navigator.clipboard` (needs HTTPS or localhost).
- Components read `localStorage`/`document` during render (via `useTheme`), so they are
  client-only. In SSR frameworks (e.g. Next.js) use them inside client components.
- AI-assisted features should show an `AppFooter` `importantNotes` disclaimer that AI output
  must be reviewed by a qualified person, unless the project specifies otherwise.
- If a needed component or variant does not exist, build it locally with theme tokens and
  suggest adding it to the shared library rather than forking an existing component.

## Examples

### App shell, stats and table

```tsx
import { Home, Inbox, Mail } from 'lucide-react'
import {
  AppLayout, AppHeader, AppSidebarWithHeader, AppFooter, PageSection,
  StatCard, DataTable, ConfidenceBadge,
} from 'ggbuk-shared-components-react'
import type { DataTableColumn } from 'ggbuk-shared-components-react'

interface Row { id: string; subject: string; confidence: number }

const columns: DataTableColumn<Row>[] = [
  { id: 'subject', header: 'Subject', accessor: (r) => r.subject },
  {
    id: 'confidence', header: 'Confidence', accessor: (r) => r.confidence,
    cell: (r) => (
      <ConfidenceBadge level={r.confidence >= 0.8 ? 'high' : r.confidence >= 0.5 ? 'medium' : 'low'} value={r.confidence} />
    ),
  },
]

export function InboxPage({ rows, onLogout }: { rows: Row[]; onLogout: () => void }) {
  return (
    <AppLayout
      sidebar={
        <AppSidebarWithHeader
          tagline="Email triage"
          groups={[{ links: [
            { id: 'home', label: 'Home', icon: Home, href: '/' },
            { id: 'inbox', label: 'Inbox', icon: Inbox, href: '/inbox', active: true },
          ] }]}
        />
      }
      header={<AppHeader title="Smart Follow" subtitle="AI email automation" onLogout={onLogout} connectionStatus="ok" />}
    >
      <div className="p-6 lg:p-8 space-y-6">
        <StatCard label="Emails processed" value={rows.length} icon={Mail} trend="up" trendLabel="+12% this week" />
        <PageSection id="inbox" title="Inbox" icon={Inbox} flush>
          <DataTable columns={columns} data={rows} rowKey={(r) => r.id} searchable pageSize={20} />
        </PageSection>
        <AppFooter importantNotes="AI outputs are indicative only and must be reviewed by a qualified member of staff." />
      </div>
    </AppLayout>
  )
}
```

### Table with row actions, edit drawer, form validation and toast

```tsx
import { useState } from 'react'
import { Pencil } from 'lucide-react'
import {
  ToastProvider, useToast, DataTable, Badge, Drawer, Button, FormField, TextInput, Select,
} from 'ggbuk-shared-components-react'
import type { DataTableColumn } from 'ggbuk-shared-components-react'

interface Claim { id: string; holder: string; status: 'open' | 'closed' }

const statusVariant = { open: 'warning', closed: 'success' } as const

// ToastProvider wraps the app root once; useToast() works anywhere inside it.
export function App({ claims, saveClaim }: { claims: Claim[]; saveClaim: (c: Claim) => Promise<void> }) {
  return (
    <ToastProvider>
      <ClaimsTable claims={claims} saveClaim={saveClaim} />
    </ToastProvider>
  )
}

function ClaimsTable({ claims, saveClaim }: { claims: Claim[]; saveClaim: (c: Claim) => Promise<void> }) {
  const toast = useToast()
  const [editing, setEditing] = useState<Claim | null>(null)
  const [error, setError] = useState<string>()
  const [saving, setSaving] = useState(false)

  const open = (claim: Claim) => { setError(undefined); setEditing(claim) }

  const columns: DataTableColumn<Claim>[] = [
    { id: 'holder', header: 'Policy holder', accessor: (c) => c.holder },
    {
      id: 'status', header: 'Status', accessor: (c) => c.status,
      cell: (c) => <Badge variant={statusVariant[c.status]} dot>{c.status === 'open' ? 'Open' : 'Closed'}</Badge>,
    },
  ]

  // Drawer's onSubmit wraps body + footer in a <form> and calls preventDefault() for you.
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    if (!editing) return
    const data = new FormData(e.currentTarget)
    const holder = String(data.get('holder') ?? '').trim()
    if (!holder) { setError('Enter the policy holder’s name.'); return }
    setSaving(true)
    try {
      await saveClaim({ ...editing, holder, status: data.get('status') as Claim['status'] })
      toast.success('Claim saved')
      setEditing(null)
    } catch {
      toast.error('Could not save the claim. Try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <DataTable
        columns={columns}
        data={claims}
        rowKey={(c) => c.id}
        searchable
        onRowClick={open}
        rowActions={(c) => [{ id: 'edit', label: 'Edit', icon: Pencil, onSelect: () => open(c) }]}
      />
      <Drawer
        open={editing !== null}
        onClose={() => setEditing(null)}
        title="Edit claim"
        onSubmit={handleSubmit}
        footer={
          <>
            <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button type="submit" loading={saving}>Save</Button>
          </>
        }
      >
        {editing && (
          <div className="space-y-4">
            <FormField label="Policy holder" required error={error}>
              <TextInput name="holder" defaultValue={editing.holder} />
            </FormField>
            <FormField label="Status">
              <Select
                name="status"
                defaultValue={editing.status}
                options={[{ value: 'open', label: 'Open' }, { value: 'closed', label: 'Closed' }]}
              />
            </FormField>
          </div>
        )}
      </Drawer>
    </>
  )
}
```