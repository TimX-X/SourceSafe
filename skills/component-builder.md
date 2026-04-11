# Component Builder Skill

For any UI component task (card, modal, button, badge, table, form, dropdown, banner, etc.).

## Workflow

**1. Read tokens** — Read `css/base.css` before writing CSS. Use only CSS variables (`var(--primary)`, `var(--card)`, `var(--border)`, `var(--radius)`, `var(--font-sans)`, etc.). No hardcoded hex ever.

**2. Target file** — Edit the most relevant existing file in `css/` (`ui.css` for general, `modals.css`, `sidebar.css`, etc.). Edit `index.html` for structure. No new CSS files unless nothing fits.

**3. Design rules**
- **Shadows:** Layered + tinted. `0 2px 4px hsla(0,0%,0%,0.06), 0 8px 24px hsla(14,100%,55%,0.08)`. Never flat.
- **Typography:** Headings `font-weight:700; letter-spacing:-0.02em`. Body `line-height:1.7`.
- **Depth:** base=`var(--background)` → card=`var(--card)` → floating=`var(--popover)`
- **Interactive states (required on every clickable):**
  - `:hover` → `translateY(-1px)` or bg shift
  - `:focus-visible` → `outline: 2px solid var(--primary); outline-offset: 2px`
  - `:active` → `scale(0.98)`
- **Transitions:** `transform`, `opacity`, `background` only. Never `transition: all`.
- **Dark mode:** Variables handle it automatically — no extra overrides needed.

**4. Reference pattern**
```css
.my-card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: 0 2px 4px hsla(0,0%,0%,0.05), 0 6px 20px hsla(14,100%,55%,0.06);
  transition: transform 0.2s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.2s ease;
}
.my-card:hover { transform: translateY(-2px); }
.my-card:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }
.my-card:active { transform: scale(0.98); }
```

**5. Screenshot & iterate** — Start server (`node scripts/serve.mjs`), screenshot (`node scripts/screenshot.mjs http://localhost:3000`), read the PNG, fix issues, repeat. Minimum 2 rounds before finishing.
