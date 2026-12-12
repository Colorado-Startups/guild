// SPDX-License-Identifier: Apache-2.0
// Canonical domain redirect handler from community.coloradostartups.org -> guild.coloradostartups.org.

export const CANONICAL_GUILD_ORIGIN = 'https://guild.coloradostartups.org';
export const LEGACY_COMMUNITY_HOST = 'community.coloradostartups.org';

export function resolveLegacyRedirect(request: Request): Response | null {
  const url = new URL(request.url);
  const host = url.hostname.toLowerCase().replace(/\.+$/, '');
  if (host !== LEGACY_COMMUNITY_HOST) {
    return null;
  }

  const target = new URL(`${url.pathname}${url.search}`, CANONICAL_GUILD_ORIGIN).toString();
  const status = request.method === 'GET' || request.method === 'HEAD' ? 301 : 308;
  return new Response(null, {
    status,
    headers: {
      location: target,
      'cache-control': request.method === 'GET' || request.method === 'HEAD' ? 'public, max-age=3600' : 'no-store',
    },
  });
}
