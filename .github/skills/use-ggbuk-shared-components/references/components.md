# Component reference — ggbuk-shared-components-react

All exports come from the package root. `?` = optional. Defaults shown as `= value`.
`LucideIcon` means a component from `lucide-react` (e.g. `Mail`), not a JSX element.
If this file disagrees with the installed package's `.d.ts` files, the `.d.ts` files win.

## Layout and navigation

### AppLayout
Full-height shell: sidebar on the left, header across the top, scrollable `<main>`.
- `sidebar?: ReactNode` — usually `<AppSidebar />` or `<AppSidebarWithHeader />`
- `header?: ReactNode` — usually `<AppHeader />`
- `children: ReactNode`
- `className?: string`

### AppHeader
Branded top bar with themed logo, title, Home button, theme-toggle button and optional logout,
mobile burger and AI connection indicator.
- `title: string`
- `subtitle?: string`
- `showHome?: boolean = true` — Home button linking to `homeHref`
- `homeHref?: string = '/'`
- `linkComponent?: LinkComponent` — renders the Home link and `href` user-menu items (router links)
- `userMenu?: AppHeaderUserMenu` — `{ name: string; detail?: string; avatarUrl?: string; items: DropdownMenuEntry[] }`;
  renders an avatar/initials button that opens a `DropdownMenu` headed by the name and detail
- `onLogout?: () => void` — renders a Logout button when set
- `onNavToggle?: () => void` — renders a mobile burger button when set
- `isNavOpen?: boolean = false` — burger/close icon state
- `actions?: ReactNode` — right-side slot after the built-in buttons
- `availableThemes?: Theme[]` — themes the toggle cycles (default all four)
- `connectionStatus?: 'ok' | 'error' | 'checking'` — hidden when undefined
- `onConnectionClick?: () => void` — makes the status indicator a button

### CompactAppHeader
Thin, unbranded white bar (`<header>`, 40px) with small right-aligned Home, theme-toggle and
optional Log out buttons; labels collapse to icons below `sm`. Use when the logo/title live elsewhere.
- `showHome?: boolean = true` — Home button linking to `homeHref`
- `homeHref?: string = '/'`
- `linkComponent?: LinkComponent` — renders the Home link (router links)
- `onLogout?: () => void` — renders a Log out button when set
- `availableThemes?: Theme[]` — themes the toggle cycles (default all four)
- `actions?: ReactNode` — right-side slot before the built-in buttons
- `className?: string`

### AppSidebar
Collapsible navigation sidebar.
- `groups: SidebarGroup[]`
  - `SidebarGroup`: `{ title?: string; links: SidebarLink[] }`
  - `SidebarLink`: `{ id: string; label: string; icon: LucideIcon; href: string; badge?: number; active?: boolean }`
- `appearance?: 'light' | 'dark' = 'dark'` (`SidebarAppearance`)
- `defaultCollapsed?: boolean = false` — uncontrolled
- `collapsed?: boolean` + `onCollapsedChange?: (collapsed: boolean) => void` — controlled
- `header?: ReactNode` — above the collapse toggle (e.g. logo)
- `footer?: ReactNode` — e.g. user/version
- `linkComponent?: LinkComponent` — render links with your router (default `<a href>`)
- `label?: string = 'Primary'` — accessible name of the `<nav>` landmark
- `className?: string`

Active links get `aria-current="page"`. When collapsed, each link shows a `Tooltip` with its label.

### AppSidebarWithHeader
`AppSidebar` with a themed logo header. Accepts every `AppSidebar` prop except `header`, plus:
- `tagline?: string` — under the logo (hidden when collapsed)
- `logoSrc?: string` / `logoAlt?: string` — override the theme logo
- `headerAppearance?: 'light' | 'dark'` — defaults per theme (light for Gallagher/Specialty,
  dark for Pen/Bassett)

### AppFooter
- `importantNotes?: ReactNode` — left column (hidden when omitted); use for AI disclaimers
- `supportText?: ReactNode` — right column (hidden when omitted)
- `textSize?: 'sm' | 'base' | 'lg' = 'base'`
- `maxWidth?: string = 'max-w-7xl'` — any Tailwind max-width class

### LoginPageLayout
Branded split-screen sign-in page. UI only — wire `onSignIn` to your auth library.
- `appTitle: string`, `appDescription: string` — branding panel
- `welcomeTitle: string`, `welcomeDescription: ReactNode` — login card
- `isProcessing: boolean`
- `onSignIn: () => void`
- `showSignInButton: boolean` — `false` shows `disabledMessage` instead
- `error?: string | null = null`
- `disabledMessage?: string = 'Authentication is disabled in this environment.'`
- `processingText?: string = 'Signing you in'`
- `signInButtonText?: string = 'Sign in'`
- `signInButtonContent?: ReactNode` — custom button content (e.g. with icon)

### PageSection
Card section with an accessible heading.
- `id: string` — unique; wires `aria-labelledby`
- `title: string`
- `icon?: LucideIcon`
- `description?: ReactNode`
- `children?: ReactNode`
- `actions?: ReactNode` — top-right of heading
- `flush?: boolean = false` — no body padding (tables, code blocks)

### HeroSection
Branded hero. `default` is the in-app gradient card; `aurora`, `signal`, `dots`, `colorBlock` are display heroes; `minimal` is typography only.
- `title: ReactNode` — wrap words in `<HeroHighlight>` for emphasis
- `subtitle?: ReactNode`
- `actions?: ReactNode` — CTA buttons (`appearance="dark"` on dark surfaces)
- `image?: ReactNode` — media: right side in `split`, below in `centered`
- `stats?: HeroStat[]` — `{ label: string; value: string | number }`
- `variant?: 'default' | 'aurora' | 'signal' | 'dots' | 'colorBlock' | 'minimal' = 'default'` — dark surfaces: `aurora`, `signal`, `colorBlock`
- `layout?: 'split' | 'centered' = 'split'`
- `size?: 'md' | 'lg'` — default `md` for `default`/`minimal`, `lg` otherwise
- `eyebrow?: ReactNode` — above the title; a string renders as a pill (live status dot on `signal`)
- `features?: HeroFeature[]` — `{ label: string; icon?: LucideIcon }` trust points (default check icon)
- `footer?: ReactNode` — social proof under the features
- `animated?: boolean = true` — motion-safe rise-in; ignored by `default`
- `className?: string`

`HeroHighlight` — `children: ReactNode`, `className?: string`; gradient text, or a solid pill on `colorBlock` and dark `default` heroes.

### DashboardGrid
12-column responsive grid for `ChartCard`s.
- `children: ReactNode`, `className?: string`

### Breadcrumbs
- `items: BreadcrumbItem[]` — `{ label: string; href?: string }`; omit `href` for the current page
- `linkComponent?: LinkComponent` — render links with your router (default `<a href>`)
- `className?: string`

### Tabs
Tab bar; renders `children` beneath it but does not switch panels for you.
- `tabs: Tab[]` — `{ id: string; label: string; badge?: number; disabled?: boolean }`
- `activeTab?: string` + `onTabChange?: (tabId: string) => void` — controlled
- `defaultTab?: string` — uncontrolled
- `children?: ReactNode`
- `className?: string`

Arrow keys / Home / End move between enabled tabs and select them (fires `onTabChange`).

### Pagination
Controlled, 1-based page navigation for tables, card grids and lists. Collapses to "Page x of y"
below `sm` in numbered mode.
- `page: number` — current page (1-based)
- `pageCount: number`
- `onPageChange: (page: number) => void`
- `variant?: 'numbered' | 'simple' = 'numbered'`
- `siblingCount?: number = 1` — pages either side of the current one
- `totalItems?: number` + `pageSize?: number` — show "Showing 1–10 of 42"
- `hideOnSinglePage?: boolean = true`
- `appearance?: 'light' | 'dark' = 'light'`
- `label?: string = 'Pagination'` — landmark name
- `className?: string`

## Page layouts

All page layouts render UI only; the app owns state (selection, active section, form values).
Layouts that fill the screen (`ListDetailLayout`, `ChatPageLayout`) need a parent with a height,
e.g. `AppLayout`'s `<main>`.

### ListDetailLayout
A list or table with a detail pane beside it. On `lg` and wider both show and scroll separately.
Below `lg` only one shows at a time, and the detail has a Back button.
- `list: ReactNode` — required
- `detail?: ReactNode` — content for the selected item
- `detailOpen?: boolean = detail != null`
- `onDetailClose?: () => void` — called by the Back button (below `lg`) and the close button (`lg`+); the Back button only appears when this is set
- `showDetailClose?: boolean = false` — shows a close button in the pane on `lg`+
- `emptyDetail?: ReactNode` — shown on `lg`+ when nothing is selected (default: EmptyState "Select an item")
- `listWidth?: 'sm' | 'md' | 'lg' | 'half' = 'md'` — 20rem / 24rem / 28rem / 50% (`ListDetailLayoutListWidth`)
- `listLabel?: string = 'List'`, `detailLabel?: string = 'Details'` — names for the two `<section>` regions
- `backLabel?: string = 'Back to list'`
- `className?: string`

### SettingsPageLayout
Settings page with section navigation on the left and the active section's content on the right.
Below `md` the navigation becomes a row of pills that scrolls sideways.
- `title: string` — the page `<h1>`
- `description?: ReactNode`
- `sections: SettingsSection[]` — `{ id: string; label: string; icon?: LucideIcon; href?: string; description?: string }`
- `activeSection?: string` + `onSectionChange?: (id: string) => void` — controlled
- `defaultActiveSection?: string` — uncontrolled (defaults to the first section)
- `children: ReactNode` — content for the active section; the app switches it
- `linkComponent?: LinkComponent` — used for sections with `href`; other sections are buttons
- `actions?: ReactNode` — top-right of the page header
- `className?: string`

### FormPageLayout
Full-page create/edit form with centred fields and a Save / Cancel bar that sticks to the bottom.
It renders the `<form>` itself.
- `title: string` — the `<h1>`
- `description?: ReactNode`
- `breadcrumbs?: ReactNode` — shown above the title
- `children: ReactNode` — the form fields (spaced with `space-y-6`)
- `onSubmit: (event: FormEvent<HTMLFormElement>) => void` — `preventDefault()` is already called
- `onCancel?: () => void` — shows an outline Cancel button
- `submitLabel?: string = 'Save'`, `cancelLabel?: string = 'Cancel'`
- `submitting?: boolean = false` — spinner on Save; both buttons disabled
- `submitDisabled?: boolean = false`
- `error?: ReactNode` — error `Banner` above the fields
- `secondaryActions?: ReactNode` — left side of the bar (e.g. a Delete button)
- `maxWidth?: 'sm' | 'md' | 'lg' = 'md'` — `max-w-xl` / `max-w-2xl` / `max-w-4xl` (`FormPageLayoutMaxWidth`)
- `className?: string` — applied to the `<form>`

### ErrorPage
Full-page 404 / 403 / 500 / 503 page styled like EmptyState, with an `<h1>`, a large status code,
a home link and an optional retry button.
- `status?: ErrorPageStatus | number = 404` — `ErrorPageStatus = 403 | 404 | 500 | 503`; sets default text and icon
- `title?: string`, `description?: string` — default text per status; other numbers get "Something went wrong"
- `icon?: LucideIcon` — defaults: 404 FileQuestion, 403 ShieldAlert, 500 ServerCrash, 503 Wrench, others TriangleAlert
- `showStatusCode?: boolean = true` — decorative large number (the heading includes "Error {status}" for screen readers)
- `homeHref?: string | null = '/'` — `null` hides the link
- `homeLabel?: string = 'Go to home'`
- `onRetry?: () => void` — adds a "Try again" button
- `action?: ReactNode` — extra actions
- `linkComponent?: LinkComponent`
- `fullHeight?: boolean = true` — `min-h-[60vh]`, content centred
- `className?: string`

### ChatPageLayout
Full-height chat page: thread, composer pinned to the bottom, and an optional sources panel
(right-hand panel at `lg`+, a `Drawer` opened by a "Sources" button below that).
- `thread: ReactNode` — usually `ChatThread`
- `composer: ReactNode` — usually `ChatInput`
- `header?: ReactNode` — top-bar content (title, actions)
- `sources?: ReactNode` — usually `CitationList`
- `sourcesTitle?: string = 'Sources'` — panel heading and mobile button text
- `sourcesCount?: number` — badge on the mobile Sources button
- `className?: string` — fills its parent (`h-full`), so the parent needs a height

## Overlays and feedback

`Modal`, `ConfirmDialog` and `Drawer` use the native `<dialog>` element: focus is contained, the
page behind is inert and scroll-locked, Escape closes, and focus returns to the trigger. They are
controlled — you own `open` and set it to false in `onClose` / `onCancel`.

### Modal
Centred dialog for short forms and focused tasks.
- `open: boolean`
- `onClose: () => void` — Escape, backdrop click or the × button
- `title: ReactNode` — heading and accessible name
- `description?: ReactNode` — accessible description
- `children?: ReactNode` — body (scrolls when tall)
- `footer?: ReactNode` — right-aligned buttons
- `size?: 'sm' | 'md' | 'lg' | 'xl' = 'md'` (`ModalSize`)
- `onSubmit?: (event: FormEvent<HTMLFormElement>) => void` — wraps body + footer in a `<form>` (`preventDefault()` called); use a `type="submit"` button in `footer`
- `dismissible?: boolean = true` — false hides × and ignores Escape/backdrop
- `closeOnBackdropClick?: boolean = true`
- `hideCloseButton?: boolean = false`
- `initialFocus?: RefObject<HTMLElement | null>` — defaults to the first form field, else the first focusable element
- `role?: 'dialog' | 'alertdialog' = 'dialog'`
- `className?: string`

### ConfirmDialog
Confirm/cancel prompt (`role="alertdialog"`), typically for destructive actions. Backdrop clicks do not dismiss it.
- `open: boolean`
- `onConfirm: () => void`
- `onCancel: () => void` — Cancel button or Escape
- `title: ReactNode` — e.g. "Delete 3 documents?"
- `description?: ReactNode` — consequences, e.g. "This cannot be undone."
- `children?: ReactNode`
- `confirmLabel?: string = 'Confirm'`, `cancelLabel?: string = 'Cancel'`
- `variant?: 'default' | 'destructive' = 'default'` — destructive uses a red button and focuses Cancel first
- `loading?: boolean` — spinner on confirm, dismissal blocked; close it yourself when done
- `className?: string`

### Drawer
Full-height side panel over a dimmed backdrop for viewing/editing a record (e.g. a `DataTable` row). Full width on mobile.
- `open: boolean`, `onClose: () => void`
- `title: ReactNode`, `description?: ReactNode`
- `children?: ReactNode` — scrolling body
- `footer?: ReactNode` — right-aligned buttons
- `actions?: ReactNode` — header buttons before the × (e.g. Edit, a `DropdownMenu`)
- `side?: 'left' | 'right' = 'right'` (`DrawerSide`)
- `size?: 'sm' | 'md' | 'lg' | 'xl' = 'md'` (`DrawerSize`)
- `onSubmit?`, `dismissible?: boolean = true`, `closeOnBackdropClick?: boolean = true`, `initialFocus?` — as `Modal`
- `className?: string`

### ToastProvider and useToast
Short, temporary notifications ("Saved", "Copied"). Wrap the app once in `ToastProvider`, then call `useToast()` inside it.
- `ToastProvider` props:
  - `children: ReactNode`
  - `position?: 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right' = 'bottom-right'` (`ToastPosition`)
  - `duration?: number = 5000` — default auto-hide in ms
  - `max?: number = 5` — oldest removed first
  - `label?: string = 'Notifications'` — region name
  - `className?: string`
- `useToast(): ToastApi` — throws outside a provider
  - `toast(options: ToastOptions | string): string` — returns the id
  - `success / error / info / warning(title: ReactNode, options?: ToastShortcutOptions): string`
  - `dismiss(id: string)`, `dismissAll()`
- `ToastOptions`: `{ title: ReactNode; description?: ReactNode; variant?: 'info' | 'success' | 'warning' | 'error' = 'info'; duration?: number /* 0 = until dismissed */; action?: { label: string; onClick: () => void }; id?: string /* replaces a toast with the same id */ }`

Toasts pause while hovered or focused. Announcements go through persistent live regions:
`error` toasts are announced assertively, others politely. Give toasts with an `action`
(e.g. "Undo") `duration: 0` so keyboard and screen-reader users have time to reach it.

### Tooltip
Short label on hover and keyboard focus; portalled so scroll containers do not clip it; closes on Escape.
- `content: ReactNode` — keep short; no interactive content
- `children: ReactElement` — one focusable element (its ref and handlers are preserved; its native `title` is removed)
- `side?: 'top' | 'right' | 'bottom' | 'left' = 'top'` (`TooltipSide`) — flips when there is no room
- `delay?: number = 300` — hover delay in ms (keyboard focus shows immediately)
- `disabled?: boolean = false`
- `describeChild?: boolean = true` — adds `aria-describedby`; set false when the text repeats the trigger's name (e.g. an `IconButton` label)
- `className?: string`

### DropdownMenu
Menu button (WAI-ARIA pattern): arrows, Home/End, type-ahead, Enter/Space, Escape returns focus.
- `trigger: ReactElement` — e.g. `<IconButton icon={MoreHorizontal} label="Row actions" />` or a `Button`; ARIA and handlers are added
- `items: DropdownMenuEntry[]`
  - item: `{ id: string; label: string; icon?: LucideIcon; onSelect?: () => void; href?: string; disabled?: boolean; destructive?: boolean; shortcut?: string }`
  - `{ type: 'separator'; id: string }`
  - `{ type: 'label'; id: string; label: ReactNode }`
- `align?: 'start' | 'end' = 'start'`, `side?: 'top' | 'bottom' = 'bottom'`
- `open?: boolean` + `onOpenChange?: (open: boolean) => void` — controlled / `defaultOpen?: boolean`
- `label?: string` — menu name (defaults to the trigger's name)
- `linkComponent?: LinkComponent` — for `href` items
- `className?: string`

### Skeleton
Pulsing placeholder for loading content; hidden from screen readers (mark the region `aria-busy`).
- `shape?: 'rect' | 'text' | 'circle' = 'rect'` (`SkeletonShape`)
- `lines?: number = 1` — for `text`; last line shorter
- `className?: string` — size it, e.g. `h-8 w-32`

### Spinner
Indeterminate loading indicator with `role="status"`.
- `size?: 'sm' | 'md' | 'lg' = 'md'` (`SpinnerSize`)
- `label?: string = 'Loading'` — announced text
- `showLabel?: boolean = false` — show the label visibly
- `className?: string` — e.g. `text-primary`

## Actions and surfaces

### Button
Themed button. Accepts every native `<button>` prop (`onClick`, `form`, `ref`, …); defaults to
`type="button"` — pass `type="submit"` explicitly in forms.
- `variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'link' = 'primary'` (`ButtonVariant`)
- `size?: 'sm' | 'md' | 'lg' = 'md'` (`ButtonSize`)
- `appearance?: 'light' | 'dark' = 'light'` — use `dark` on coloured/dark surfaces (e.g. `HeroSection` actions)
- `icon?: LucideIcon`, `iconPosition?: 'start' | 'end' = 'start'`
- `loading?: boolean` — spinner, `aria-busy`, `aria-disabled` (stays focusable; clicks ignored)
- `fullWidth?: boolean`

### IconButton
Square icon-only button. Same props as `Button` except `children`/`icon`/`iconPosition`/`fullWidth`, plus:
- `icon: LucideIcon`
- `label: string` — required; becomes `aria-label` and the native tooltip
- `variant` defaults to `'ghost'`

### buttonStyles(options?)
Returns Button class names so links can look like buttons:
`<a href="/new" className={buttonStyles({ variant: 'outline' })}>New</a>`.
Options: `variant`, `size`, `appearance`, `fullWidth`, `className` (`ButtonStyleOptions`).

### Badge
Status pill. Accepts native `<span>` props.
- `children: ReactNode` — always include a text label
- `variant?: 'neutral' | 'primary' | 'info' | 'success' | 'warning' | 'error' = 'neutral'` (`BadgeVariant`)
- `size?: 'sm' | 'md' = 'md'`
- `icon?: LucideIcon` / `dot?: boolean` — icon wins when both are set

### Card
Bordered surface with optional header, body and footer. Accepts native `<div>` props.
- `title?: ReactNode`, `description?: ReactNode`, `icon?: LucideIcon`
- `actions?: ReactNode` — top-right of the header
- `footer?: ReactNode` — below a divider, right-aligned (e.g. Cancel / Save buttons)
- `headingLevel?: 2 | 3 | 4 = 3`
- `padding?: 'none' | 'sm' | 'md' | 'lg' = 'md'` — `none` for edge-to-edge body content
- `children?: ReactNode`

### Accordion
Stack of expandable sections (WAI-ARIA Accordion): each header is a button; Up/Down/Home/End
move between headers. Content mounts on first open and stays mounted (hidden) when collapsed,
so table search, sort and form input survive.
- `items: AccordionItem[]` — each item:
  - `id: string`, `title: ReactNode`, `content: ReactNode`
  - `description?: ReactNode` — under the title
  - `icon?: LucideIcon`
  - `meta?: ReactNode` — right-hand summary, e.g. `<Badge>`, a count or total (non-interactive)
  - `actions?: ReactNode` — right-hand buttons / `DropdownMenu`; clicking them doesn't toggle
  - `flush?: boolean` — content edge-to-edge below a divider, **without** the indent under the
    title; use for a `DataTable` or list that should span the section. Leave it off for nested
    content (sub-headings, forms, a bordered table) so it visibly sits inside the item.
  - `disabled?: boolean`
- `type?: 'single' | 'multiple' = 'multiple'` (`AccordionType`) — `single` closes the others
- `value?: string[]` + `onValueChange?: (ids: string[]) => void` — controlled (e.g. Expand all)
- `defaultValue?: string[]` — initially open ids (uncontrolled)
- `variant?: 'bordered' | 'separated' | 'flush' = 'bordered'` (`AccordionVariant`) — one card
  with dividers / a card per item / dividers only (inside a `Card` or `PageSection`)
- `headingLevel?: 2 | 3 | 4 | 5 = 3`
- `className?: string`

### Collapsible
One expandable section with the same header options as an `AccordionItem`
(`title`, `description?`, `icon?`, `meta?`, `actions?`, `flush?`, `disabled?` —
`ExpandableSectionOptions`), plus:
- `children: ReactNode` — content
- `open?: boolean` + `onOpenChange?: (open: boolean) => void` — controlled
- `defaultOpen?: boolean = false`
- `variant?: 'bordered' | 'flush' = 'bordered'` (`CollapsibleVariant`) — a collapsible card, or
  no border/side padding for "Advanced options" / "Show more" inside other content
- `headingLevel?: 2 | 3 | 4 | 5 = 3`
- `id?: string`, `className?: string`

## Forms

Text-like controls (`TextInput`, `Textarea`, `Select`), `Slider` and `DatePicker` go inside a `FormField`, which supplies
the label, hint, error and accessibility wiring. `Checkbox`, `RadioGroup` and `Switch` carry
their own labels and do not need a `FormField`. A control used without either needs `aria-label`.

### FormField
- `label: ReactNode`
- `children: ReactNode` — one control
- `hint?: ReactNode`
- `error?: ReactNode` — shows the message and sets `aria-invalid` on the control
- `required?: boolean` — asterisk + `required` on the control
- `optional?: boolean` — "(optional)" after the label
- `disabled?: boolean` — passed to the control
- `hideLabel?: boolean` — label for screen readers only
- `id?: string` — generated when omitted
- `className?: string`

`useFormField(props?)` — for custom controls inside a `FormField`; returns `{ id, required,
disabled, 'aria-invalid', 'aria-describedby' }` to spread onto the control.

### TextInput
All native `<input>` props, plus:
- `invalid?: boolean` — set automatically by `FormField`
- `icon?: LucideIcon` — leading icon (e.g. `Search`)
- `endAdornment?: ReactNode` — trailing text (e.g. `'GBP'`)
- `inputClassName?: string` — classes for the `<input>`; `className` styles the wrapper

### Textarea
All native `<textarea>` props, plus:
- `invalid?: boolean`
- `resize?: 'none' | 'vertical' | 'both' = 'vertical'`
- `rows` defaults to 4

### Select
Native `<select>`; all native props, plus:
- `options?: SelectOption[]` — `{ value: string; label: string; disabled?: boolean }`; or pass
  `<option>`/`<optgroup>` children
- `placeholder?: string` — first unselectable option; uncontrolled selects start on it, controlled
  ones show it when `value=""`
- `invalid?: boolean`
- `selectClassName?: string` — classes for the `<select>`; `className` styles the wrapper

### Checkbox
Native checkbox; all native props (`checked`, `defaultChecked`, `onChange`, `name`, …), plus:
- `label?: ReactNode` — without one pass `aria-label`
- `description?: ReactNode`
- `error?: ReactNode`
- `indeterminate?: boolean` — mixed state for "select all"

### RadioGroup
Fieldset of native radios; arrow keys move between options.
- `label: ReactNode` — legend
- `options: RadioOption[]` — `{ value: string; label: ReactNode; description?: ReactNode; disabled?: boolean }`
- `value?: string` + `onValueChange?: (value: string) => void` — controlled
- `defaultValue?: string` — uncontrolled
- `name?: string` — generated when omitted; set it for native form submission
- `hint?: ReactNode`, `error?: ReactNode`, `required?: boolean`, `disabled?: boolean`
- `orientation?: 'vertical' | 'horizontal' = 'vertical'`
- `hideLabel?: boolean`, `className?: string`

### Switch
On/off toggle (`role="switch"`) for settings that apply immediately; use `Checkbox` for form
choices. Accepts native `<button>` props except `type`/`role`/`value`/`onChange`/`children`.
- `checked?: boolean` + `onCheckedChange?: (checked: boolean) => void` — controlled
- `defaultChecked?: boolean = false` — uncontrolled
- `label?: ReactNode` — without one pass `aria-label`
- `description?: ReactNode`
- `labelPosition?: 'start' | 'end' = 'end'` — `start` puts the label left and the switch right (settings lists)
- `size?: 'sm' | 'md' = 'md'`
- `name?: string` — submits `"on"` via a hidden input when checked

### Slider
Themed native range input (`<input type="range">`); goes inside a `FormField`. All native
`<input>` props except `type`/`size`, plus:
- `value?: number` + `onValueChange?: (value: number) => void` — controlled (native `onChange` also works)
- `defaultValue?: number` — uncontrolled; defaults to the midpoint, like a native range
- `min?: number = 0`, `max?: number = 100`, `step?: number = 1`
- `showValue?: boolean = false` — current value to the right of the track
- `showMinMax?: boolean = false` — `min`/`max` labels under the track
- `formatValue?: (value: number) => string` — formats the shown value and min/max (e.g. `'£2,500'`, `'75%'`) and is announced as `aria-valuetext`
- `invalid?: boolean` — set automatically by `FormField`
- `inputClassName?: string` — classes for the `<input>`; `className` styles the wrapper

### DatePicker
Day-first text box (`DD/MM/YYYY`) plus a themed calendar dialog; goes inside a `FormField`. No
extra dependencies. Values are ISO `YYYY-MM-DD` strings. Calendar keys: arrows (day/week),
Page Up/Down (month; with Shift, year), Home/End (week start/end), Enter/Space select, Escape
closes. Accepts native `<input>` props except `type`/`value`/`defaultValue`/`onChange`/`min`/`max`, plus:
- `value?: string` + `onValueChange?: (value: string) => void` — controlled; called with the ISO date, or `''` when the text is cleared or not a real date
- `defaultValue?: string` — uncontrolled
- `min?: string`, `max?: string` — ISO dates; outside dates are disabled in the calendar
- `isDateDisabled?: (date: string) => boolean` — e.g. weekends
- `locale?: string = 'en-GB'` — month/weekday names only; typed dates are always day-first
- `weekStartsOn?: 0 | 1 = 1` — Monday first by default
- `placeholder?: string = 'DD/MM/YYYY'`, `calendarLabel?: string = 'Choose date'`
- `name?: string` — submits the ISO value via a hidden input
- `invalid?: boolean` — set automatically by `FormField`
- `inputClassName?: string` — classes for the text `<input>`; `className` styles the wrapper

`min`, `max` and `isDateDisabled` only restrict the calendar: validate typed dates yourself and
pass the message to `FormField` `error`.

## Data display

### DataTable\<T\>
Sortable, searchable, selectable, paginated table with bulk actions, row actions, row click,
expandable rows, CSV export and a loading state. Client-side by default; `mode="server"` for
server-side search/sort/paging.
- `columns: DataTableColumn<T>[]`
  - `id: string`
  - `header: string`
  - `accessor?: (row: T) => string | number | ReactNode` — used for sort, default search, display and CSV
  - `sortable?: boolean` — defaults to true when accessor returns string/number
  - `cell?: (row: T) => ReactNode` — custom display (accessor still used for sort/search)
  - `width?: string` — Tailwind width class, e.g. `'w-48'`, `'min-w-[200px]'`
  - `exportValue?: (row: T) => string | number | boolean | null | undefined` — CSV value (defaults to a primitive accessor value)
- `data: T[]` — in server mode, only the current page
- `rowKey: (row: T) => string | number`
- `mode?: 'client' | 'server' = 'client'`
- `totalCount?: number` — total rows across all pages (server mode)
- `searchable?: boolean`, `searchPlaceholder?: string = 'Search…'`
- `searchQuery?: string` + `onSearchChange?: (query: string) => void` — controlled / `defaultSearchQuery?: string`
- `filterFn?: (row: T, query: string) => boolean` — overrides default accessor search (client mode)
- `sort?: DataTableSort | null` + `onSortChange?: (sort: DataTableSort | null) => void` — controlled / `defaultSort?`;
  `DataTableSort = { columnId: string; direction: 'asc' | 'desc' }`
- `pageSize?: number` — enables pagination
- `page?: number` + `onPageChange?: (page: number) => void` — controlled, 1-based / `defaultPage?: number = 1`
- `paginationVariant?: 'simple' | 'numbered' = 'simple'`
- `loading?: boolean` — skeleton rows when empty, dimmed rows otherwise; sets `aria-busy`
- `selectable?: boolean`
- `selectedKeys?: Set<string | number>` + `onSelectionChange?: (keys: Set<string | number>) => void`
- `bulkActions?: (selectedKeys, clearSelection) => ReactNode` — bar shown while rows are selected
- `toolbar?: ReactNode` — extra controls at the right of the toolbar
- `onRowClick?: (row: T) => void` — rows become clickable and keyboard-activatable (Enter); clicks on controls inside the row are ignored
- `activeRowKey?: string | number` — highlights a row (e.g. the one open in a `Drawer`)
- `renderExpanded?: (row: T) => ReactNode` — adds an expand toggle; `expandedKeys?` + `onExpandedChange?` (controlled) / `defaultExpandedKeys?`
- `rowActions?: (row: T) => DropdownMenuEntry[]` — "⋯" menu at the end of each row
- `exportable?: boolean` — "Export CSV" button; `exportFilename?: string = 'export.csv'`;
  `onExport?: () => void` replaces the built-in export (use in server mode to export all rows)
- `emptyMessage?: ReactNode = 'No results found.'`
- `caption?: string` — accessible name for the table (visually hidden `<caption>`); set it
- `getRowLabel?: (row: T) => string` — human-readable row name used in the select/expand/actions
  control labels (e.g. "Select Acme Ltd"); defaults to the first column's text/number value
- `appearance?: 'light' | 'dark'` (`DataTableAppearance`, default `'light'`)
- `className?: string`

Also exported: `SortDirection = 'asc' | 'desc'`, `DataTableSort`, `DataTableRowKey`,
`toCsv(rows, columns): string`, `exportToCsv(rows, columns, filename?)` (CSV cells are
protected against spreadsheet formula injection).

### StatCard
- `label: string`
- `value: string | number`
- `trend?: 'up' | 'down' | 'neutral'`
- `trendLabel?: string` — e.g. `'+12% vs last week'`
- `icon?: LucideIcon`
- `loading?: boolean` — skeletons in place of the value and trend
- `className?: string`

### ProgressList
Labelled horizontal bars with values for breakdowns (items by status, spend by category). Label
and value are text, so the bars are decorative.
- `items: ProgressListItem[]` — `{ id: string; label: string; value: number; color?: string }`
- `max?: number` — value of a full bar; defaults to the sum of all values (each bar is its share)
- `formatValue?: (value: number, item: ProgressListItem) => string` — e.g. `'£2.5k'`
- `showPercent?: boolean = false` — `(30%)` after each value
- `color?: string = 'var(--primary)'` — default bar colour
- `size?: 'sm' | 'md' = 'md'` (`ProgressListSize`)
- `label?: string` — accessible name of the `<ul>`; set it
- `className?: string`

### KeyValueList
- `items: KeyValueItem[]` — `{ label: string; value: ReactNode }`
- `columns?: 1 | 2 | 3 = 2`
- `striped?: boolean = false` — divider under every item, including the last row
- `className?: string`

### EmptyState
- `title: string`
- `description?: string`
- `icon?: LucideIcon = Inbox`
- `action?: ReactNode`
- `className?: string`

### Banner
- `variant: 'info' | 'warning' | 'error' | 'success'` (`BannerVariant`)
- `children: ReactNode`
- `action?: ReactNode`
- `onDismiss?: () => void` — shows a close button; the banner hides itself
- `icon?: LucideIcon` — override the variant icon
- `className?: string`

### ConfidenceBadge
- `level: 'high' | 'medium' | 'low'` (`ConfidenceLevel`)
- `value?: number` — e.g. `0.87` or `87`
- `asPercent?: boolean = true`
- `label?: string` — override High/Medium/Low
- `className?: string`

### ExtractedField
One AI-extracted value for a person to check: field name, `ConfidenceBadge`, Found / Not found /
Edited status with its source, and — with `onSave` — an input plus Save button (Enter saves a
single-line value). Shows "Unsaved changes" / "Saved" in a `role="status"` line.
- `label: string` — field name; labels the input
- `value: string` — extracted or last-saved value (`''` when nothing was found); a new value resets any unsaved edit
- `onSave?: (value: string) => void | Promise<void>` — omit for read-only; a promise shows a spinner, a rejection shows `saveErrorMessage`
- `confidence?: number` — `0.85` or `85`
- `confidenceLevel?: ConfidenceLevel` — overrides the derived level (high ≥ 80%, medium ≥ 50%, else low)
- `status?: 'found' | 'not-found' | 'edited'` (`ExtractedFieldStatus`) — defaults to `found` / `not-found` from the value
- `source?: ReactNode` — where it was found, e.g. `'Email body'`
- `selected?: boolean = false` — highlighted border/background
- `onSelect?: () => void` — fires on click or focus while unselected; adds a "Show source" toggle button
- `multiline?: boolean = false` — `Textarea` instead of `TextInput`
- `placeholder?: string`, `hint?: ReactNode`, `error?: ReactNode`, `disabled?: boolean`
- `saveLabel?: string = 'Save'`, `saveErrorMessage?: string = "Couldn't save this value. Try again."`
- `headingLevel?: 2 | 3 | 4 | 5 = 3`
- `id?: string` — input id (generated when omitted)
- `className?: string`

### CopyBlock
- `children: string` — plain text to show and copy
- `label?: string`
- `language?: string` — shown as a tag (no syntax highlighting)
- `className?: string`

## Charts

All are lightweight SVG charts. Prefer theme colours: `'var(--primary)'`, `'var(--chart-1)'` … `'var(--chart-5)'`.

### ChartCard
Card wrapper for a chart inside `DashboardGrid`.
- `title: string`
- `subtitle?: string`
- `icon?: LucideIcon`
- `actions?: ReactNode`
- `children: ReactNode`
- `span?: 'full' | 'half' | 'third' | 'quarter' = 'third'` — 12/6/4/3 columns; full width on mobile
- `loading?: boolean` — skeleton in place of `children`
- `className?: string`

### AreaChart
- `data: AreaChartDataPoint[]` — `{ label: string; value: number }`
- `height?: number = 200`
- `color?: string` — defaults to primary
- `fillOpacity?: number = 0.2`, `strokeWidth?: number = 2`
- `showLabels?: boolean = true`, `showGrid?: boolean = true`, `showDots?: boolean = true`
- `label?: string = 'Area chart'` — accessible name; a text list of the points is exposed to screen readers
- `className?: string`

### BarChart
- `data: BarChartBar[]` — `{ label: string; value: number; color?: string }`
- `height?: number = 180`
- `color?: string` — defaults to primary
- `showValues?: boolean = true`, `showLabels?: boolean = true`
- `label?: string = 'Bar chart'` — accessible name of the bar group
- `className?: string`

### DonutChart
- `data: DonutSegment[]` — `{ label: string; value: number; color: string }` (colour required)
- `size?: number = 160`, `thickness?: number = 24`
- `centerLabel?: ReactNode`
- `showLegend?: boolean = true` — keep it on unless segments are labelled elsewhere (colour alone is not enough)
- `label?: string = 'Donut chart'` — accessible name; segment values/percentages are exposed to screen readers
- `className?: string`

### SparklineChart
- `data: number[]`
- `height?: number = 48`
- `color?: string = 'currentColor'`
- `filled?: boolean = false`, `fillOpacity?: number = 0.15`
- `strokeWidth?: number = 2`
- `label?: string = 'Sparkline chart'` — accessible name; a min/max/first/last summary is exposed to screen readers
- `className?: string`

## AI and workflow

### ChatMessage
- `role: 'user' | 'assistant'` (`ChatRole`)
- `children: ReactNode`
- `timestamp?: string`
- `copyable?: boolean = false` — copy button on hover
- `copyText?: string` — plain text to copy (falls back to rendered text)
- `className?: string`

### StreamingText
Typewriter effect for AI output.
- `text: string`
- `speed?: number = 20` — ms per character
- `streaming?: boolean = true` — `false` shows full text immediately
- `onComplete?: () => void`
- `showCursor?: boolean = true`
- `className?: string`

### ProcessingPipeline
- `steps: PipelineStep[]` — `{ id: string; label: string; description?: string; status: PipelineStepStatus; icon?: LucideIcon }`
  - `PipelineStepStatus = 'pending' | 'active' | 'completed' | 'error'`
- `direction?: 'vertical' | 'horizontal' = 'vertical'`
- `className?: string`

### ChatInput
Message box for AI chat. Grows as you type; the send button becomes Stop while a reply streams.
- `onSend: (message: string) => void` — required; receives trimmed text, never called for empty text; uncontrolled mode clears the box afterwards
- `value?: string` + `onValueChange?: (value: string) => void` — controlled (clear `value` yourself in `onSend`) / `defaultValue?: string = ''`
- `streaming?: boolean = false` — shows Stop (calls `onStop`); typing still works but sending is blocked
- `onStop?: () => void`
- `disabled?: boolean = false`
- `placeholder?: string = 'Type a message…'`
- `label?: string = 'Message'` — visually hidden label
- `sendOnEnter?: boolean = true` — Enter sends, Shift+Enter adds a line; ignored while composing with an IME
- `minRows?: number = 1`, `maxRows?: number = 8` — grows up to `maxRows`, then scrolls
- `maxLength?: number` — shows an `n / max` counter within 10% of the limit
- `actions?: ReactNode` — left-hand slot, e.g. an attach `IconButton`
- `hint?: ReactNode` — small muted line under the box
- `autoFocus?: boolean`
- `ref?: Ref<HTMLTextAreaElement>`
- `className?: string`

### ChatThread
Scrolling message list. Stays at the newest message as content grows (including `StreamingText`),
but only while the user is at the bottom; otherwise shows a "Jump to latest" button.
- `children?: ReactNode` — `ChatMessage` elements
- `autoScroll?: boolean = true`
- `emptyState?: ReactNode` — shown when there are no children
- `label?: string = 'Conversation'` — name of the `role="log"` region
- `className?: string` — the root fills a flex parent (`flex-1 min-h-0`)

### SourceCitation
Small numbered marker in answer text, with a tooltip showing the source's title, location and snippet.
- `index: number` — number shown in the marker
- `citation: Citation`
- `onSelect?: (citation: Citation) => void` — makes the marker a button
- `linkComponent?: LinkComponent` — used when `citation.href` is set and there is no `onSelect`
- `className?: string`

### CitationList
Numbered list of sources with type, location, `ConfidenceBadge` and a quoted snippet.
- `citations: Citation[]` — `Citation = { id: string; title: string; href?: string; snippet?: string; location?: string; documentType?: string; confidence?: ConfidenceLevel; score?: number }`
- `title?: string` — `h3` heading
- `activeId?: string` — highlights an item (`aria-current="true"`)
- `onSelect?: (citation: Citation) => void` — makes items buttons
- `linkComponent?: LinkComponent` — titles become links when a citation has `href` and there is no `onSelect`
- `emptyMessage?: string = 'No sources.'`
- `className?: string`

### FileUpload
Drag-and-drop dropzone with a Browse button and a file list with upload status. UI only: it
validates files and passes accepted ones to you; you upload and report progress via `files`.
- `onFilesSelected: (files: File[]) => void` — required; only accepted files, never empty
- `onRejected?: (rejections: FileRejection[]) => void` — `{ file: File; reason: 'type' | 'size' | 'count'; message: string }`
- `accept?: string` — native `accept` syntax (`.pdf,image/*,application/pdf`); dropped files are checked too
- `multiple?: boolean = false` — when false, extra files are rejected with reason `count`
- `maxSize?: number` — bytes per file
- `maxFiles?: number` — includes files already in `files`
- `disabled?: boolean = false`
- `files?: FileUploadItem[]` — `{ id: string; name: string; size: number; status?: 'pending' | 'uploading' | 'complete' | 'error'; progress?: number /* 0–100 */; error?: string }`
- `onRemove?: (id: string) => void` — shows a "Remove <name>" button per file
- `label?: string = 'Drag and drop files here'`
- `description?: ReactNode` — e.g. "PDF or DOCX, up to 10 MB"
- `browseLabel?: string = 'Browse files'`
- `icon?: LucideIcon = CloudUpload`
- `error?: ReactNode` — shown under the zone with invalid styling
- `className?: string`

### Stepper
Step indicator for multi-step forms the user moves through (use `ProcessingPipeline` for system progress).
- `steps: StepperStep[]` — `{ id: string; label: string; description?: string; optional?: boolean; error?: boolean }`
- `activeStep: number` — 0-based
- `onStepClick?: (index: number) => void` — makes completed steps and `navigableSteps` buttons
- `navigableSteps?: number[]` — extra steps the user can jump to
- `orientation?: 'horizontal' | 'vertical' = 'horizontal'` — horizontal collapses to "Step 2 of 4: Label" + progress bar below `sm`
- `className?: string`

### Wizard
Multi-step `<form>` built on `Stepper`, with Cancel / Back / Next / Finish. Native constraint
validation (`required`, `pattern`) runs on Next/Finish before `validate`. Only the active step is
rendered, so keep field values in state.
- `steps: WizardStep[]` — `StepperStep` plus `content: ReactNode` and `validate?: () => boolean | Promise<boolean>`
- `activeStep?: number` + `onStepChange?: (index: number) => void` — controlled / `defaultActiveStep?: number = 0`
- `onComplete: () => void | Promise<void>` — required
- `onCancel?: () => void` — shows a ghost Cancel button
- `nextLabel?: string = 'Next'`, `backLabel?: string = 'Back'`, `completeLabel?: string = 'Finish'`, `cancelLabel?: string = 'Cancel'`
- `allowStepNavigation?: boolean = true` — jump to visited steps via the Stepper
- `completing?: boolean` — loading state on the primary button (also automatic while async `validate`/`onComplete` run)
- `orientation?: 'horizontal' | 'vertical' = 'horizontal'` — vertical puts the Stepper in a left column on `md`+
- `className?: string`

## Hooks and utilities

- `type Theme = 'Pen' | 'Gallagher' | 'Gallagher Bassett' | 'Gallagher Specialty'`
- `THEMES` — `{ PEN, GALLAGHER, GALLAGHER_BASSETT, GALLAGHER_SPECIALTY }`
- `DEFAULT_THEME` — `THEMES.GALLAGHER`
- `THEME_METADATA[theme]` — `{ brandName, brandFullName, brandNameAbbreviation?, logoPath, logoAlt }`
- `applyTheme(theme: Theme): void` — sets the `<html>` class, saves to `localStorage['app-theme']`,
  notifies every `useTheme` consumer
- `useTheme(): Theme` — current theme; re-renders on change
- `cn(...inputs)` — `clsx` + `tailwind-merge` class combiner
- `type LinkComponent` / `LinkComponentProps` — accepted by every `linkComponent` prop
  (`AppHeader`, `AppSidebar`, `Breadcrumbs`, `DropdownMenu`, `SettingsPageLayout`, `ErrorPage`,
  `SourceCitation`, `CitationList`). It receives `href`, `className`, `children` and anchor
  attributes. Next.js `Link` works directly; wrap React Router's `Link`:
  `const RouterLink = ({ href, ...props }: LinkComponentProps) => <Link to={href} {...props} />`
