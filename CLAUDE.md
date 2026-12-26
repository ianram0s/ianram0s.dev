# ianram0s.dev

- `mise run check` must pass before a push.
- The brand is strict: use the `ianram0s-brand` skill and the tokens in `src/brand/`. Never edit that folder here. Ember marks one thing per view, so only the contact section has the Ember button. The cut appears once, in the opening.
- Text is first person, short and checkable. Never invent clients, numbers or testimonials.
- All text lives in `src/i18n/`, in English, Portuguese and French. Change the three together, and write each one naturally instead of translating word by word.
- The header uses the special logo with the dotted 1, because Ian asked for it. The brand kit keeps that logo for one-off pieces, so this is an exception.
- The icons in `public/` read "10", because Ian asked for it: the full mark without a background for the browser tab, dark or white to match the browser, and the square cut page for phones. The brand kit's own `favicon.svg` reads "i0", so don't copy it over this one.
- No inline styles or scripts: the security policy in `server.ts` blocks them.
- The image has a fixed version, from `package.json`. Publishing it happens in `ianram0s/infra`.
