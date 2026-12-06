/**
 * Detects whether the app is being served from an admin subdomain
 * (e.g. `admin.mercatoiq.me` or `admin.localhost`).
 */
export function isAdminSubdomain(hostname?: string): boolean {
  const host = (hostname ?? (typeof window !== 'undefined' ? window.location.hostname : ''))
    .trim()
    .toLowerCase();
  return host.startsWith('admin.');
}

/**
 * Returns the main public site origin when running on an `admin.*` subdomain.
 */
export function getMainSiteUrl(
  origin?: string,
  hostname?: string,
): string {
  if (typeof window === 'undefined' && !origin) return '/';
  const currentOrigin = origin ?? window.location.origin;
  const currentHost = hostname ?? window.location.hostname;
  if (!isAdminSubdomain(currentHost)) return '/';
  return currentOrigin.replace(/^(\w+:\/\/)admin\./i, '$1');
}
