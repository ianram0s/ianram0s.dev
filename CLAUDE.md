# ianram0s.dev

- `mise run check` must pass before a push.
- The brand is strict: use the `ianram0s-brand` skill and the tokens in `src/brand/`. Never edit that folder here. Ember marks one thing per view, so only the contact section has the Ember button. The cut appears once, in the opening.
- Text is first person, short and checkable. Never invent clients, numbers or testimonials.
- All text lives in `src/i18n/`, in English, Portuguese and French. Change the three together, and write each one naturally instead of translating word by word.
- The logo and the icons in `public/` are the brand kit's standard: the name with the dotted 1, the 10 without a background for the browser tab, and the 10 on the cut page for phones. To change one, change the kit first.
- No inline styles or scripts: the security policy in `server.ts` blocks them.
- The image has a fixed version, from `package.json`. Publishing it happens in `ianram0s/infra`.
