import { KwtSmsClient } from "../kwtsms";
import db from "../../db.server";
import { saveCredentials } from "../db/credentials";
// 90-day SMS log purge, runs at most daily (Shopify review 1.1.4)
import { purgeOldLogsIfDue } from "../db/retention";
// sync in order and stop after a login or account error, retry a failed sync at most once an hour
import { isSyncDue, syncAccount } from "../sms/account-guard";
// pause on logins after repeated failures, shared by every path
import { kwtsmsCall } from "../sms/kwtsms-call.server";

export async function syncShopIfStale(shop: string): Promise<void> {
  // purge logs older than 90 days before the credentials check, so shops without a gateway are covered too (Shopify review 1.1.4)
  purgeOldLogsIfDue(db).catch((err) => {
    console.error("[retention] Purge failed:", err);
  });

  const creds = await db.gatewayCredentials.findUnique({ where: { shop } });
  if (!creds || !creds.credentialsVerified || !creds.username || !creds.password) {
    return;
  }

  // was "older than 24 h" only; a failed sync now waits an hour before the next try
  if (!isSyncDue(Date.now(), creds.balanceUpdatedAt, creds.syncAttemptedAt)) {
    return;
  }
  await saveCredentials(shop, { syncAttemptedAt: new Date() });

  // Run sync in background, don't block page load
  syncShop(shop, creds.username, creds.password).catch((err) => {
    console.error(`[sync] Failed for ${shop}:`, err);
  });
}

// was three calls at once (balance, sender IDs, coverage) that all failed together on a wrong login, and the
// failure was never recorded; now one call at a time via syncAccount, which stops and marks the login unverified
async function syncShop(
  shop: string,
  username: string,
  password: string,
): Promise<void> {
  const client = new KwtSmsClient({ username, password });
  // each call goes through kwtsmsCall, which counts a failed login towards the pause on logins after
  // repeated failures and marks the login unverified itself (so markUnverified here has nothing left to do)
  const counted = {
    balance: () => kwtsmsCall(shop, "saved", () => client.balance()),
    senderIds: () => kwtsmsCall(shop, "saved", () => client.senderIds()),
    coverage: () => kwtsmsCall(shop, "saved", () => client.coverage()),
  };
  const result = await syncAccount(counted, {
    save: async (update) => {
      if (Object.keys(update).length > 0) await saveCredentials(shop, update);
    },
    markUnverified: async () => {},
  });
  if (!result.ok) {
    console.error(`[sync] Failed for ${shop}: ${result.errorCode}`);
  }
}
