// Starts the built site. Astro answers the requests; this file adds the security headers and a clean stop.
import { createServer } from "node:http";

process.env.ASTRO_NODE_AUTOSTART = "disabled";
const entry = new URL("./dist/server/entry.mjs", import.meta.url).href;
const { handler } = await import(entry);

const headers = {
  "Content-Security-Policy":
    "default-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Permissions-Policy": "camera=(), geolocation=(), microphone=()",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Content-Type-Options": "nosniff",
};

const port = Number(process.env.PORT ?? 3000);
const server = createServer((request, response) => {
  for (const [name, value] of Object.entries(headers)) {
    response.setHeader(name, value);
  }
  handler(request, response);
});

server.listen(port, process.env.HOST ?? "0.0.0.0", () => {
  console.log(`Listening on port ${port}`);
});

// k3s sends SIGTERM before it replaces a copy: finish the open requests, then leave.
for (const signal of ["SIGTERM", "SIGINT"] as const) {
  process.once(signal, () => {
    server.close(() => process.exit(0));
    server.closeIdleConnections();
  });
}
