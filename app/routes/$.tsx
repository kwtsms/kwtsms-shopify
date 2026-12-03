/*
 * FILE:      app/routes/$.tsx
 * CREATED:   2026-12-03 16:32 +03
 * TASK:      #1887 (Boss 4680, #1886)
 * AUTHOR:    kwtSMS integration
 * WHAT:      Catch-all route: any path no other route matches gets HTTP 404 and a branded "Page not found" page.
 * WHY:       Unknown paths on notify.kwtsms.com showed the React Router default "Unhandled Thrown Response!" page.
 * USAGE:     Picked up by flatRoutes() (app/routes.ts); no call needed.
 * DEPENDS:   app/components/PublicShell.tsx
 */
import { data } from "react-router";
import { PublicShell } from "../components/PublicShell";

// 2026-12-03 16:32 +03 #1887: real 404 status for crawlers and monitors, page still renders.
export const loader = () => data(null, { status: 404 });

export const meta = () => [{ title: "Page not found | kwtSMS for Shopify" }];

export default function NotFound() {
  return (
    <PublicShell title="Page not found">
      <p>The page you asked for does not exist.</p>
      <p>
        <a href="/">Go to the home page</a> or <a href="/support">contact support</a>.
      </p>
    </PublicShell>
  );
}
