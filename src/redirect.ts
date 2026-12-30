// SPDX-License-Identifier: Apache-2.0
// Canonical domain redirect handler from community.coloradostartups.org -> guild.coloradostartups.org.

export const CANONICAL_GUILD_ORIGIN = 'https://guild.coloradostartups.org';
export const LEGACY_COMMUNITY_HOST = 'community.coloradostartups.org';
const LEGACY_HALL_SLUGS: Readonly<Record<string, string>> = {
  'space-peak': 'fluxon-ridge',
  'fusion-canyon': 'plasma-prairie',
  'genome-basin': 'neuron-basin',
  'aero-plateau': 'graviton-upland',
  'therma-caldera': 'therma-mesa',
  'helios-mesa': 'zeolite-plateau',
};

function normalizeHallPath(pathname: string): string {
  for (const [oldSlug, newSlug] of Object.entries(LEGACY_HALL_SLUGS)) {
    const prefix = `/halls/${oldSlug}`;
    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) {
      return `/halls/${newSlug}${pathname.slice(prefix.length)}`;
    }
  }
  return pathname;
}

export function resolveLegacyRedirect(request: Request): Response | null {
  const url = new URL(request.url);
  const host = url.hostname.toLowerCase().replace(/\.+$/, '');
  const normalizedPath = normalizeHallPath(url.pathname);
  if (host !== LEGACY_COMMUNITY_HOST && normalizedPath === url.pathname) {
    return null;
  }

  const targetUrl = new URL(CANONICAL_GUILD_ORIGIN);
  targetUrl.pathname = normalizedPath;
  targetUrl.search = url.search;
  const target = targetUrl.toString();
  const isRead = request.method === 'GET' || request.method === 'HEAD';
  const status = isRead ? 301 : 308;
  return new Response(null, {
    status,
    headers: {
      location: target,
      'cache-control': isRead ? 'public, max-age=3600' : 'no-store',
    },
  });
}
