import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
// ignore repeated webhook deliveries and answer Shopify before the SMS work
import db from "../db.server";
import { claimWebhook, runAfterResponse } from "../lib/webhooks/once";
import { handleOrderPartiallyFulfilled } from "../lib/notifications/order";

export const action = async ({ request }: ActionFunctionArgs) => {
  const { shop, payload, topic, webhookId } = await authenticate.webhook(request);
  console.log(`Received ${topic} webhook for ${shop}`);

  // was awaited before the 200, so a slow kwtSMS call made Shopify deliver again and the SMS went twice;
  // now a repeated delivery id is skipped and the SMS work runs after the response
  // payload passed for the second key (topic + resource id)
  if (await claimWebhook(db, webhookId, shop, topic, payload)) {
    // delivery id passed for the started/done log lines
    void runAfterResponse(topic, shop, webhookId, () => handleOrderPartiallyFulfilled(shop, payload));
  }

  return new Response();
};
