/*
FILE:      app/lib/admin-theme.ts
CREATED:   2026-12-06 08:50 +03
TASK:      #2225
AUTHOR:    M Alhassoun
WHAT:      Colour tokens for the inline styles of the embedded admin pages (var(--kwt-x, light value)).
WHY:       No hard-coded colours in the pages. The Shopify admin has no dark mode and gives apps no
           light/dark signal (Shopify staff, community.shopify.dev topic 39453, 2026-11-06), so the
           tokens carry today's light values and there is NO dark block here. If Shopify ships a
           signal, override the --kwt-* values in ADMIN_TOKENS_CSS under it.
USAGE:     import { T, ADMIN_TOKENS_CSS } from "../lib/admin-theme"; render <style> once in app.tsx.
DEPENDS:   nothing.
*/

// 2026-12-06 08:50 +03: the light values (same as the old literals), defined once on :root, #2225
export const ADMIN_TOKENS_CSS = `:root{
--kwt-ink:#202223;--kwt-ink-soft:#6d7175;--kwt-line:#e1e3e5;--kwt-surface:#fff;--kwt-surface-alt:#f6f6f7;
--kwt-field-line:#c9cdd6;--kwt-field-line-soft:#ccc;--kwt-sel:#008060;--kwt-sel-bg:#f1f8f5;--kwt-sel-ink:#004c3f;
--kwt-danger:#d72c0d;--kwt-pill-ok-bg:#e3f1df;--kwt-pill-ok-dot:#108043;--kwt-pill-bad-bg:#fce4e4;
--kwt-pill-neutral-bg:#edeeef;--kwt-pill-neutral-dot:#8c9196}`;

// 2026-12-06 08:50 +03: tokens with the old literal as fallback, so a missing <style> keeps the light look, #2225
export const T = {
  ink: "var(--kwt-ink, #202223)",
  inkSoft: "var(--kwt-ink-soft, #6d7175)",
  line: "var(--kwt-line, #e1e3e5)",
  surface: "var(--kwt-surface, #fff)",
  surfaceAlt: "var(--kwt-surface-alt, #f6f6f7)",
  fieldLine: "var(--kwt-field-line, #c9cdd6)",
  fieldLineSoft: "var(--kwt-field-line-soft, #ccc)",
  sel: "var(--kwt-sel, #008060)",
  selBg: "var(--kwt-sel-bg, #f1f8f5)",
  selInk: "var(--kwt-sel-ink, #004c3f)",
  danger: "var(--kwt-danger, #d72c0d)",
  pillOkBg: "var(--kwt-pill-ok-bg, #e3f1df)",
  pillOkDot: "var(--kwt-pill-ok-dot, #108043)",
  pillBadBg: "var(--kwt-pill-bad-bg, #fce4e4)",
  pillNeutralBg: "var(--kwt-pill-neutral-bg, #edeeef)",
  pillNeutralDot: "var(--kwt-pill-neutral-dot, #8c9196)",
};
