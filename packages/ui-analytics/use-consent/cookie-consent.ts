export const cookieConsentValues = [
  'acceptAll',
  'disableAnalytics',
] as const;

export type CookieConsent = (typeof cookieConsentValues)[number];

export function isCookieConsent(value: unknown): value is CookieConsent {
  return typeof value === 'string'
    && (cookieConsentValues as readonly string[]).includes(value);
}
