import { afterAll, beforeAll, expect, test } from "bun:test";
import { cp, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { version } from "../package.json";
import { languages, textFor } from "../src/i18n";
import { startSite } from "./server";

const root = resolve(import.meta.dir, "..");
let site: Awaited<ReturnType<typeof startSite>>;
/** The built page of each language, by its code. */
const pages: Record<string, string> = {};
const eachPage = languages.map((text) => [text.code, text] as const);

beforeAll(async () => {
  site = await startSite();
  for (const [code, { home }] of eachPage) {
    pages[code] = await (await fetch(site.url + home)).text();
  }
});

afterAll(() => site.child.kill());

test("/health answers 200 and the version while the home page works", async () => {
  const response = await fetch(`${site.url}/health`);
  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(await response.text()).toBe(`ok ${version}`);
});

test("/health fails when the home page is missing, so a broken release gets no visitors", async () => {
  const folder = await mkdtemp(join(tmpdir(), "site-"));
  await cp(join(root, "dist"), join(folder, "dist"), { recursive: true });
  await cp(join(root, "server.ts"), join(folder, "server.ts"));
  await rm(join(folder, "dist/client/index.html"));

  const broken = await startSite(folder);
  try {
    expect((await fetch(`${broken.url}/health`)).status).toBe(503);
  } finally {
    broken.child.kill();
    await rm(folder, { recursive: true });
  }
});

test("stops cleanly when k3s asks", async () => {
  const { child, url } = await startSite();
  await fetch(url);
  child.kill("SIGTERM");
  expect(await child.exited).toBe(0);
});

test.each(eachPage)("%s: speaks its own language", (code, text) => {
  const page = pages[code] ?? "";
  expect(page).toContain(`<html lang="${text.lang}"`);
  expect(page).toContain(`<title>${text.title}</title>`);
  expect(page).toContain(text.contact.title);
});

test.each(eachPage)(
  "%s: links to every language, for people and for search engines",
  (code) => {
    const page = pages[code] ?? "";
    for (const { code: other, home } of languages) {
      expect(page).toContain(
        `<link rel="alternate" hreflang="${other}" href="https://ianram0s.dev${home}">`,
      );
      expect(page).toMatch(
        new RegExp(`<a [^>]*href="${home}"[^>]*hreflang="${other}"`),
      );
    }
    expect(page.match(/aria-current="true"/g)).toHaveLength(1);
  },
);

test.each(eachPage)(
  "%s: leads to WhatsApp, Doctoriza and email",
  (code, text) => {
    const page = pages[code] ?? "";
    expect(page).toContain(
      `href="https://wa.me/5511936219209?text=${encodeURIComponent(text.whatsapp.greeting)}"`,
    );
    expect(page).toContain("+55 11 93621-9209");
    expect(page).toContain('href="https://doctoriza.com.br"');
    expect(page).toContain('href="mailto:contact@ianram0s.dev"');
  },
);

test.each(eachPage)(
  "%s: every link inside the page has somewhere to go",
  (code, text) => {
    const page = pages[code] ?? "";
    const targets = [...page.matchAll(/href="([^"#]*)#([^"]+)"/g)];
    expect(targets.length).toBeGreaterThan(0);
    for (const [, path, id] of targets) {
      expect(["", text.home]).toContain(path ?? "");
      expect(page).toContain(`id="${id}"`);
    }
  },
);

test.each(eachPage)("%s: every file the page asks for exists", async (code) => {
  const files = [
    ...(pages[code] ?? "").matchAll(/(?:href|src)="(\/[^"#]+)"/g),
  ].map((m) => m[1]);
  expect(files.length).toBeGreaterThan(5);
  for (const file of files) {
    expect([file, (await fetch(site.url + file)).status]).toEqual([file, 200]);
  }
});

test.each(eachPage)(
  "%s: an unknown address gets the 404 page in the same language",
  async (_, text) => {
    const response = await fetch(`${site.url}${text.home}nothing-here`);
    expect(response.status).toBe(404);
    expect(await response.text()).toContain(text.notFound.title);
  },
);

test.each(eachPage)(
  "%s: nothing inline that the security policy would block",
  async (code, text) => {
    const response = await fetch(site.url + text.home);
    expect(response.headers.get("content-security-policy")).toContain(
      "default-src 'self'",
    );
    const missing = await (
      await fetch(`${site.url}${text.home}nothing-here`)
    ).text();
    for (const page of [pages[code] ?? "", missing]) {
      expect(page).not.toMatch(/ style="|<style/);
      for (const [tag] of page.matchAll(/<script[^>]*>/g)) {
        expect(tag).toMatch(/ type="application\/| src="\/_astro\//);
      }
    }
  },
);

test("the languages offer the same services and steps, without long dashes", () => {
  for (const text of languages) {
    expect(text.whatIDo.services).toHaveLength(
      textFor("en").whatIDo.services.length,
    );
    expect(text.howIWork.steps).toHaveLength(
      textFor("en").howIWork.steps.length,
    );
    expect(JSON.stringify(text)).not.toMatch(/[\u2013\u2014]/);
  }
});

test("the container uses the Bun version from mise.toml", async () => {
  const mise = await Bun.file(join(root, "mise.toml")).text();
  const docker = await Bun.file(join(root, "Dockerfile")).text();
  const version = mise.match(/bun = "([^"]+)"/)?.[1];
  const images = [...docker.matchAll(/^FROM (\S+)/gm)].map((m) => m[1]);
  expect(new Set(images)).toEqual(new Set([`oven/bun:${version}-alpine`]));
});
