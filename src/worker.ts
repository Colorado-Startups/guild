// SPDX-License-Identifier: Apache-2.0
// Colorado Startups Guild entrypoint wrapping pinned upstream Colorado-Startups/guildalf engine.

import upstreamWorker from '../.upstream/worker/src/index.ts';
import type { WorkerEnv } from '../.upstream/worker/src/db.ts';
import { resolveLegacyRedirect } from './redirect.ts';

export default {
  async fetch(request: Request, env: WorkerEnv, ctx?: unknown): Promise<Response> {
    const redirect = resolveLegacyRedirect(request);
    if (redirect) {
      return redirect;
    }
    return (upstreamWorker.fetch as (r: Request, e: WorkerEnv, c?: unknown) => Promise<Response>)(request, env, ctx);
  },
  async email(message: unknown, env: WorkerEnv, ctx: unknown): Promise<void> {
    const emailHandler = (upstreamWorker as { email?: (m: unknown, e: WorkerEnv, c: unknown) => Promise<void> }).email;
    if (emailHandler) {
      await emailHandler(message, env, ctx);
    }
  },
  async scheduled(controller: unknown, env: WorkerEnv, ctx: unknown): Promise<void> {
    const scheduledHandler = (upstreamWorker as { scheduled?: (ctrl: unknown, e: WorkerEnv, c: unknown) => Promise<void> }).scheduled;
    if (scheduledHandler) {
      await scheduledHandler(controller, env, ctx);
    }
  },
};
