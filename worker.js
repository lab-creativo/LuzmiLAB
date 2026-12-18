import { onRequest } from "./functions/api/[op].js";

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    const match = /^\/api\/([a-z]+)$/.exec(pathname);

    if (match) {
      return onRequest({
        request,
        env,
        params: { op: match[1] }
      });
    }

    if (pathname.startsWith("/api/")) {
      return new Response(null, { status: 404 });
    }

    return env.ASSETS.fetch(request);
  },
};
