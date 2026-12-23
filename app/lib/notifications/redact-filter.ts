import { normalize } from "../kwtsms/phone.ts";

type LogFilter = { customerId: string } | { phone: { contains: string } };

/** The SMS logs of one customer: by Shopify customer id, and by phone for older rows. An empty list matches nothing. */
export function customerLogFilter(customer?: { id?: number; phone?: string | null }): LogFilter[] {
  const filter: LogFilter[] = [];
  if (customer?.id) filter.push({ customerId: String(customer.id) });

  // Logs keep the number as it was sent: digits only, with the country code
  const { normalized } = normalize(customer?.phone ?? "");
  if (normalized.length >= 7) filter.push({ phone: { contains: normalized } });
  return filter;
}
