// Facts that are the same in every language. The words are in src/i18n/.
const whatsappNumber = "+55 11 93621-9209";

export const site = {
  name: "Ian Ramos",
  handle: "ianram0s",
  email: "contact@ianram0s.dev",
  github: "https://github.com/ianram0s",
  whatsapp: {
    number: whatsappNumber,
    /** Opens a chat with the first message already written. */
    url: (greeting: string) =>
      `https://wa.me/${whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(greeting)}`,
  },
  doctoriza: { name: "Doctoriza", url: "https://doctoriza.com.br" },
} as const;
