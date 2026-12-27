# ianram0s.dev

My personal site: who I am, what I'm building and how to reach me.

[Astro](https://astro.build) builds the pages ahead of time and [Bun](https://bun.sh) serves them. The home page works without JavaScript: about 10 KB of it draws the circuit in "How I work" (`src/circuit/`), plays the Doctoriza picture (`src/flow.ts`) and closes the phone menu. The look comes from the [ianram0s brand](https://github.com/ianram0s/ianram0s-brand).

## Run it

```sh
mise install
bun install
mise run dev      # http://localhost:4321
mise run check    # lint, types, tests and a search for secrets
mise run image    # the container, tagged with the version in package.json
```

## Where things are

| Path | What it holds |
| --- | --- |
| `src/i18n/` | All the text, one file per language. English sets the shape, and a missing sentence fails the type check |
| `src/site.ts` | Facts that are the same in every language: contact and links |
| `src/components/` | One file for each section |
| `src/brand/` | Copied from the brand kit. Change it there, then copy it again |
| `server.ts` | Starts the site, adds security headers and stops cleanly |
| `src/pages/health.ts` | Answers 200 and the version, only while the home page works |

## Languages

English is at `/`, Portuguese at `/pt/` and French at `/fr/`. There is no automatic redirect: visitors choose in the header, and search engines get the right page from the `hreflang` links. To add a language, write its file in `src/i18n/`, list it in `src/i18n/index.ts`, give it a flag in `src/components/LanguageSwitcher.astro` and add its code in `astro.config.ts`.

## What the server expects

Port 3000 (`PORT` changes it), user 1000, `/health`. No settings or secrets are needed.

## Growing it

- **Blog:** Markdown files in an Astro [content collection](https://docs.astro.build/en/guides/content-collections/), with pages in `src/pages/[...lang]/blog/`. The sitemap picks them up.
- **AI:** a route with `prerender = false`, like `health.ts`, runs on the server. The key arrives as an environment variable, and the chat is one interactive component on a page that stays static.
