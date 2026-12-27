/*
FILE:      react-router.config.ts
WHAT:      React Router build config: the host names allowed to submit forms (actions).
WHY:       React Router 7.14+ refuses a form POST whose Origin header differs from the request URL. Behind the
           Apache proxy the app sees http://localhost:3000 while the browser sends https://notify.kwtsms.com, so every
           form in the app returned 400 after the 7.18 update.
USAGE:     Read by react-router build / dev. Add a host here if the app is served from another domain.
DEPENDS:   @react-router/dev 7.18+.
*/
import type { Config } from "@react-router/dev/config";

export default {
  // the production host; *.trycloudflare.com is the Shopify CLI dev tunnel
  allowedActionOrigins: ["notify.kwtsms.com", "*.trycloudflare.com"],
} satisfies Config;
