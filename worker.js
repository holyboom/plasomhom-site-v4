// Canonical host guard for plasomhom.com.
// Every copy of the site (http://, workers.dev, www) answers with a permanent
// redirect to https://plasomhom.com so search engines and AI answer engines
// consolidate on one domain. Everything else is served from static assets.
const CANONICAL_HOST = "plasomhom.com";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const local = url.hostname === "localhost" || url.hostname === "127.0.0.1";
    if (!local && (url.hostname !== CANONICAL_HOST || url.protocol !== "https:")) {
      url.protocol = "https:";
      url.hostname = CANONICAL_HOST;
      url.port = "";
      return Response.redirect(url.toString(), 301);
    }
    return env.ASSETS.fetch(request);
  },
};
