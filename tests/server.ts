import { resolve } from "node:path";

const root = resolve(import.meta.dir, "..");

/** Starts the built site on a free port and waits until it answers. */
export async function startSite(folder = root) {
  const probe = Bun.serve({ port: 0, fetch: () => new Response() });
  const port = probe.port;
  await probe.stop(true);

  const child = Bun.spawn(["bun", "server.ts"], {
    cwd: folder,
    env: { ...process.env, PORT: `${port}`, HOST: "127.0.0.1" },
    stdout: "ignore",
    stderr: "inherit",
  });
  const url = `http://127.0.0.1:${port}`;
  for (let attempt = 0; attempt < 100; attempt++) {
    if (await fetch(`${url}/robots.txt`).catch(() => undefined)) {
      return { url, child };
    }
    await Bun.sleep(50);
  }
  child.kill();
  throw new Error("The site did not start. Run `mise run build` first.");
}
