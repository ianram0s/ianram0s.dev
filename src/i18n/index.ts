import en, { type Text } from "./en";
import fr from "./fr";
import pt from "./pt";

/** In the order the language switcher shows them. */
export const languages: Text[] = [en, pt, fr];

/** The words for the current page: `textFor(Astro.currentLocale)`. */
export const textFor = (code?: string) =>
  languages.find((language) => language.code === code) ?? en;
