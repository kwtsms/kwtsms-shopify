import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
// authenticateWebhookNoRefresh: answer 200 after uninstall when the offline token refresh fails (was 500, Shopify review)
import { authenticateWebhookNoRefresh } from "../lib/webhooks/verify";
import { handleCustomerDataRequest } from "../lib/notifications/privacy";

export const action = async ({ request }: ActionFunctionArgs) => {
  const { shop, payload, topic } = await authenticateWebhookNoRefresh(
    request,
    authenticate.webhook,
    process.env.SHOPIFY_API_SECRET || "",
  );
  console.log(`Received ${topic} webhook for ${shop}`);

  // always 200 once the HMAC is verified; a DB error is logged, not turned into a 500 retry loop (Shopify review, GDPR webhooks)
  try {
    await handleCustomerDataRequest(shop, payload);
  } catch (err) {
    console.error(`[webhook] ${topic} handler failed for ${shop}:`, err);
  }

  return new Response();
};
