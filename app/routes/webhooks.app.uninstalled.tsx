import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
// authenticateWebhookNoRefresh: answer 200 after uninstall when the offline token refresh fails (was 500, Shopify review)
import { authenticateWebhookNoRefresh } from "../lib/webhooks/verify";
import db from "../db.server";

export const action = async ({ request }: ActionFunctionArgs) => {
  const { shop, topic } = await authenticateWebhookNoRefresh(
    request,
    authenticate.webhook,
    process.env.SHOPIFY_API_SECRET || "",
  );

  console.log(`Received ${topic} webhook for ${shop}`);

  // Webhook requests can trigger multiple times and after an app has already been uninstalled.
  // If this webhook already ran, the session may have been deleted previously.
  // delete the shop's sessions even when no session was loaded (token refresh failed);
  // a DB error is logged, not turned into a 500 retry loop
  try {
    await db.session.deleteMany({ where: { shop } });
  } catch (err) {
    console.error(`[webhook] ${topic} session delete failed for ${shop}:`, err);
  }

  // delete the shop's stored kwtSMS credentials at once (privacy page promise), rest waits for shop/redact (Shopify review 1.1.4)
  try {
    await db.gatewayCredentials.deleteMany({ where: { shop } });
  } catch (err) {
    console.error(`[webhook] ${topic} credentials delete failed for ${shop}:`, err);
  }

  return new Response();
};
