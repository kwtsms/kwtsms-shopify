import { cleanMessage } from "../kwtsms/message.ts";

export interface TemplateData {
  [key: string]: string;
}

// The gateway decodes entities and drops invisible characters, so undo both first: they can hide a link.
const ENTITIES: Record<string, string> = { amp: "&", period: ".", sol: "/", bsol: "\\", colon: ":", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
function undisguise(value: string): string {
  let text = Array.from(value).slice(0, 500).join("");
  for (let before: string | undefined; text !== before;) {
    before = text;
    // The message cleaner and the template run after this: what they remove must not hide a link either.
    text = cleanMessage(text.replace(/[<>{}]+/g, " "))
      // eslint-disable-next-line no-misleading-character-class -- each character is removed on its own
      .replace(/[\p{Cf}\p{So}\x80-\x9F\uFE00-\uFE0F\u20E3\u2600-\u27BF\u{1F000}-\u{1FAFF}]+/gu, "")
      .replace(/&#(x[0-9a-f]{1,6}|[0-9]{1,7});?/gi, (all, code) => {
        const n = /^x/i.test(code) ? parseInt(code.slice(1), 16) : Number(code);
        return n <= 0x10ffff ? String.fromCodePoint(n) : " ";
      })
      .replace(/&([a-z]+);/gi, (all, name) => (Object.prototype.hasOwnProperty.call(ENTITIES, name.toLowerCase()) ? ENTITIES[name.toLowerCase()] : all));
  }
  return text.replace(/[\u3002\uFF0E\uFF61\u2024]/g, ".").replace(/&(?=#|[a-z][a-z0-9]*;|$)/gi, " ");
}

// The buyer types the name: keep links and markup out of an SMS sent under the store's Sender ID.
export function cleanName(name: string): string {
  // eslint-disable-next-line no-control-regex -- control characters are removed on purpose
  const words = undisguise(name).replace(/[<>/\\:.;#\x00-\x1f\x7f]+/g, " ").replace(/\s+/g, " ").trim();
  return Array.from(words).slice(0, 30).join("").trim();
}

export function renderTemplate(template: string, data: TemplateData): string {
  return template.replace(/\{(\w+)\}/g, (match, key) => {
    if (key in data) {
      return key === "customer_name" ? cleanName(data[key]) || "Customer" : data[key];
    }
    console.warn(`Template placeholder not found: ${match}`);
    return match;
  });
}

export interface DefaultTemplate {
  eventType: string;
  templateEn: string;
  templateAr: string;
  recipientType: string;
}

export const TEMPLATE_ORDER = [
  "customer_created",
  "order_created",
  "order_paid",
  "order_partially_fulfilled",
  "order_shipped",
  "order_cancelled",
];

export function getDefaultTemplates(): DefaultTemplate[] {
  return [
    {
      eventType: "customer_created",
      templateEn:
        "Welcome {customer_name}! Thank you for joining {shop_name}. We look forward to serving you.",
      templateAr:
        "مرحبا {customer_name}! شكرا لانضمامك الى {shop_name}. نتطلع لخدمتك.",
      recipientType: "customer",
    },
    {
      eventType: "order_created",
      templateEn:
        "Hi {customer_name}, your order {order_number} has been received! Total: {total_price} {currency}. Thank you for shopping with {shop_name}.",
      templateAr:
        "مرحبا {customer_name}، تم استلام طلبك {order_number}! المجموع: {total_price} {currency}. شكرا لتسوقك من {shop_name}.",
      recipientType: "customer",
    },
    {
      eventType: "order_paid",
      templateEn:
        "Payment confirmed for order {order_number}. Amount: {total_price} {currency}. We are preparing your order. - {shop_name}",
      templateAr:
        "تم تأكيد الدفع للطلب {order_number}. المبلغ: {total_price} {currency}. جاري تجهيز طلبك. - {shop_name}",
      recipientType: "customer",
    },
    {
      eventType: "order_partially_fulfilled",
      templateEn:
        "Part of your order {order_number} has been shipped. Track: {tracking_url} - {shop_name}",
      templateAr:
        "تم شحن جزء من طلبك {order_number}. تتبع: {tracking_url} - {shop_name}",
      recipientType: "customer",
    },
    {
      eventType: "order_shipped",
      templateEn:
        "Your order {order_number} has been shipped via {carrier}. Track: {tracking_url} - {shop_name}",
      templateAr:
        "تم شحن طلبك {order_number} عبر {carrier}. تتبع: {tracking_url} - {shop_name}",
      recipientType: "customer",
    },
    {
      eventType: "order_cancelled",
      templateEn:
        "Order {order_number} has been cancelled. If you have questions, please contact us. - {shop_name}",
      templateAr:
        "تم إلغاء الطلب {order_number}. إذا كان لديك أي استفسار، يرجى التواصل معنا. - {shop_name}",
      recipientType: "customer",
    },
  ];
}
