import type { APIRoute } from "astro";
import { version } from "../../package.json";

export const prerender = false;

// Healthy means a visitor would get the home page, not only that the process is up.
// The version shows which release answered.
export const GET: APIRoute = async () => {
  const port = process.env.PORT ?? (import.meta.env.DEV ? 4321 : 3000);
  const home = await fetch(`http://127.0.0.1:${port}/`, {
    signal: AbortSignal.timeout(800),
  }).catch(() => undefined);
  await home?.body?.cancel();

  return new Response(
    home?.ok ? `ok ${version}` : "the home page is not answering",
    {
      status: home?.ok ? 200 : 503,
      headers: { "Cache-Control": "no-store" },
    },
  );
};
