# PARCPILOT — UI Design System & Visual Fidelity Rules

Before building or styling any screen, ALWAYS inspect the corresponding reference screenshot in `docs/design/mockups/`. Every color, spacing scale, radius, badge, and layout structure MUST match these mockups faithfully.

## 1. Reference Mockup Inventory
| Screen / Component | Reference Image Path |
| :--- | :--- |
| Login (`Se connecter` — no register) | `docs/design/mockups/01_Connexion.png` |
| Dashboard (`Tableau de bord`) | `docs/design/mockups/02_Tableau_de_bord.png` |
| Drivers List (`Liste des chauffeurs`) | `docs/design/mockups/03_Chauffeurs_Liste.png` |
| Add Driver Modal (`Ajouter un chauffeur`) | `docs/design/mockups/04_Chauffeur_Modal_Ajout.png` |
| Edit Driver Modal (`Modifier le chauffeur`) | `docs/design/mockups/05_Chauffeur_Modal_Modification.png` |
| Delete Driver Confirmation Modal | `docs/design/mockups/06_Chauffeur_Modal_Suppression.png` |
| Driver Detail Sheet (`Fiche chauffeur`) | `docs/design/mockups/07_Chauffeur_Fiche_Detaillee.png` |
| Vehicles List (`Liste des véhicules`) | `docs/design/mockups/08_Vehicules_Liste.png` |
| Edit Vehicle Modal (`Modifier le véhicule`) | `docs/design/mockups/10_Vehicule_Modal_Modification.png` |

## 2. Exact Color Palette (Defined in `frontend/src/styles.css` `@theme`)
Never hardcode raw hex values in component templates when a theme token exists:

| Role | Token (`styles.css`) | Hex | Usage |
| :--- | :--- | :--- | :--- |
| Brand Teal | `--color-brand-teal` | `#177E72` | Rounded square `P` logo badge |
| Login Left Panel | `--color-login-navy` | `#14243D` | Split-screen dark navy hero on `01_Connexion.png` |
| Login Feature Card | `--color-login-card` | `#1D3352` | Elevated dark card inside login hero |
| Login Primary CTA | `--color-login-cta` | `#6750A4` | Pill `Se connecter` button on `01_Connexion.png` |
| Primary Action | `--color-primary` | `#2459D6` | `+ Ajouter`, `Enregistrer`, active sidebar label, links |
| Primary Soft Fill | `--color-primary-soft` | `#E6EEFC` | Active sidebar navigation pill background |
| App Canvas | `--color-canvas` | `#F4F6F9` | Main workspace background behind cards |
| Card Surface | `--color-surface` | `#FFFFFF` | Cards, sidebar, topbar, tables, modals |
| Subtle Surface | `--color-surface-subtle` | `#F7F8FA` | Search inputs, user profile pill, inner stat tiles |
| Border Default | `--color-border` | `#E3E7EE` | Card outlines, input borders, dividers |
| Primary Text | `--color-ink` | `#182234` | Headings, table primary text, KPI numbers |
| Muted Text | `--color-muted` | `#6B7587` | Subtitles, form labels, secondary table values |
| Status: Disponible | `--color-success-bg` / `--color-success-text` | `#E3F4EA` / `#1D7F4E` | Pill badge + availability bar green segment |
| Status: Maintenance | `--color-warning-bg` / `--color-warning-text` | `#FDF0D9` / `#9A6314` | Pill badge + availability bar amber segment |
| Alert Banner (`À suivre`) | `--color-alert-bg` / `--color-alert-border` | `#FDF7E8` / `#F3E5C0` | Dashboard bottom alert strip |
| Status: Indisponible | `--color-neutral-bg` / `--color-neutral-text` | `#EEF0F4` / `#596579` | Pill badge + unavailable bar gray segment |
| Danger Action | `--color-danger` / `--color-danger-bg` | `#C4372F` / `#FCECEB` | `Supprimer` button & destructive icon halo |

## 3. Layout & Component Geometry
- **Typography**: `Inter`, clean sans-serif hierarchy. Page titles `24px–28px` bold (`text-ink`), subtitles `14px` (`text-muted`), uppercase micro-labels `11px` semibold tracking-wider (`text-subtle`).
- **App Shell**: Fixed `240px` left sidebar (`bg-surface border-r border-border`) + `64px` top header bar (`bg-surface border-b border-border`) + `bg-canvas` scrollable content area with `32px` padding.
- **KPI Cards**: `rounded-[14px] border border-border bg-surface p-5`, 3-column grid on desktop, icon + label top row, large bold metric (`28px–32px`), muted helper line underneath.
- **Data Tables**: White card container with header title/subtitle + right-aligned result count (`6 résultats`), uppercase muted column headers, subtle row dividers (`border-border-subtle`), circular initials avatar (drivers) or rounded icon box (vehicles), pill status badge, and right-aligned `...` action menu.
- **Modals (Add / Edit)**: Centered white dialog (`rounded-2xl max-w-xl p-6`), backdrop dim overlay, 2-column responsive form grid, bottom-right `Annuler` (outline) + `Enregistrer` (`bg-primary text-white`) buttons.
- **Delete Confirmation Modal**: Centered compact card (`max-w-md`), soft red circular `!` icon (`bg-danger-bg text-danger`), bold title `Confirmer la suppression`, entity confirmation copy, `Annuler` + red `Supprimer` (`bg-danger text-white`) with trash icon.
- **Detail Sheet (`Fiche chauffeur` / `Fiche véhicule`)**: Breadcrumb at top (`Chauffeurs / Amine Ben Salem`), `← Retour à la liste` button on top right, 2-column layout (left profile identity card with `Modifier` & `Supprimer` buttons; right stacked summary KPIs + grouped key-value cards).
