declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      "s-app-nav": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>;
    }
  }
}

import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { Link, Outlet, useLoaderData, useRouteError } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { AppProvider } from "@shopify/shopify-app-react-router/react";

import { authenticate } from "../shopify.server";
import { initDefaults, getSetting } from "../lib/db/settings";
import { getCredentials } from "../lib/db/credentials";
import { seedDefaultTemplates } from "../lib/db/templates";
import { syncShopIfStale } from "../lib/jobs/sync";
import { getTodaySentCount } from "../lib/db/logs";
// 2026-12-06 08:50 +03: colour tokens, #2225
import { ADMIN_TOKENS_CSS, T } from "../lib/admin-theme";

export interface AppStatus {
  smsEnabled: boolean;
  gatewayConnected: boolean;
  testMode: boolean;
  balance: number;
  senderId: string;
  todaySent: number;
}

export const shouldRevalidate = () => true;

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const shop = session.shop;

  await initDefaults(shop);
  await seedDefaultTemplates(shop);
  syncShopIfStale(shop);

  const creds = await getCredentials(shop);
  const smsEnabled = (await getSetting(shop, "sms_enabled")) !== "false";
  const todaySent = await getTodaySentCount(shop);

  const status: AppStatus = {
    smsEnabled,
    gatewayConnected: creds?.credentialsVerified ?? false,
    testMode: creds?.testMode ?? true,
    balance: creds?.balanceAvailable ?? 0,
    senderId: creds?.senderId ?? "",
    todaySent,
  };

  // eslint-disable-next-line no-undef
  return { apiKey: process.env.SHOPIFY_API_KEY || "", status };
};

function StatusBar({ status }: { status: AppStatus }) {
  // 2026-12-06 08:50 +03: tokens instead of literals, #2225
  const green = T.pillOkBg;
  const greenDot = T.pillOkDot;
  const red = T.pillBadBg;
  const redDot = T.danger;
  const gray = T.pillNeutralBg;
  const grayDot = T.pillNeutralDot;

  const pillStyle = (bg: string): React.CSSProperties => ({
    display: "inline-flex",
    alignItems: "center",
    padding: "4px 10px",
    borderRadius: 16,
    backgroundColor: bg,
    fontSize: 13,
    fontWeight: 600,
    color: T.ink,
    whiteSpace: "nowrap",
  });

  const dotStyle = (color: string): React.CSSProperties => ({
    display: "inline-block",
    width: 8,
    height: 8,
    borderRadius: "50%",
    backgroundColor: color,
    marginRight: 6,
    flexShrink: 0,
  });

  const labelStyle: React.CSSProperties = {
    color: T.inkSoft,
    fontWeight: 500,
    marginRight: 4,
  };

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        flexWrap: "wrap",
        padding: "8px 16px",
        backgroundColor: T.surfaceAlt,
        borderBottom: `1px solid ${T.line}`,
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        gap: "6px",
      }}
    >
      {status.smsEnabled ? (
        <span style={pillStyle(green)}>
          <span style={dotStyle(greenDot)} />
          <span style={labelStyle}>SMS:</span>
          ON
        </span>
      ) : (
        <Link to="/app" style={{ ...pillStyle(red), textDecoration: "none", cursor: "pointer" }}>
          <span style={dotStyle(redDot)} />
          <span style={labelStyle}>SMS:</span>
          OFF
        </Link>
      )}

      {status.gatewayConnected ? (
        <span style={pillStyle(green)}>
          <span style={dotStyle(greenDot)} />
          <span style={labelStyle}>Gateway:</span>
          Connected
        </span>
      ) : (
        <Link to="/app/gateway" style={{ ...pillStyle(gray), textDecoration: "none", cursor: "pointer" }}>
          <span style={dotStyle(grayDot)} />
          <span style={labelStyle}>Gateway:</span>
          Not Connected
        </Link>
      )}

      {status.gatewayConnected && (
        <>
          <span style={pillStyle(status.testMode ? red : green)}>
            <span style={dotStyle(status.testMode ? redDot : greenDot)} />
            <span style={labelStyle}>Mode:</span>
            {status.testMode ? "TEST" : "LIVE"}
          </span>

          <span style={pillStyle(gray)}>
            <span style={labelStyle}>Balance:</span>
            {status.balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>

          {status.senderId && (
            <span style={pillStyle(gray)}>
              <span style={labelStyle}>Sender:</span>
              <span style={{ fontFamily: "monospace", fontSize: 12 }}>
                {status.senderId}
              </span>
            </span>
          )}

          <span style={pillStyle(gray)}>
            <span style={labelStyle}>Today:</span>
            {status.todaySent}
          </span>
        </>
      )}

      <a
        href="https://www.kwtsms.com/login/"
        target="_blank"
        rel="noopener noreferrer"
        style={{
          marginLeft: "auto",
          fontSize: 12,
          fontWeight: 500,
          color: T.inkSoft,
          textDecoration: "none",
        }}
      >
        {/* 2026-11-06 00:45 +03: neutral login label (was "kwtSMS Dashboard"), why (Shopify review 1.2.1, Boss 00:33), shp-fix-submit */}
        Log in to kwtSMS ↗
      </a>
    </div>
  );
}

export default function App() {
  const { apiKey, status } = useLoaderData<typeof loader>();

  return (
    <AppProvider embedded apiKey={apiKey}>
      {/* 2026-12-06 08:50 +03: defines the --kwt-* light tokens, #2225 */}
      <style>{ADMIN_TOKENS_CSS}</style>
      <s-app-nav>
        <s-link href="/app">Settings</s-link>
        <s-link href="/app/gateway">Gateway</s-link>
        <s-link href="/app/templates">Templates</s-link>
        <s-link href="/app/integrations">Integrations</s-link>
        <s-link href="/app/logs">Logs</s-link>
        <s-link href="/app/help">Help</s-link>
      </s-app-nav>
      <StatusBar status={status} />
      <Outlet />
    </AppProvider>
  );
}

// Shopify needs React Router to catch some thrown responses, so that their headers are included in the response.
export function ErrorBoundary() {
  return boundary.error(useRouteError());
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
