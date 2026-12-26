// The English text, and the shape the other languages must follow. "\u00a0" keeps two words on one line.
const en = {
  code: "en",
  lang: "en",
  ogLocale: "en_US",
  name: "English",
  home: "/",
  title: "Ian Ramos | I ship AI agents to production",
  description:
    "AI engineer on demand. I test ideas, build AI agents and run them in production. Cofounder and CTO of Doctoriza.",
  role: "Cofounder and CTO",
  previewAlt: "The ianram0s mark on a page cut at 58 degrees",
  whatsapp: {
    label: "Message me on WhatsApp",
    greeting: "Hi Ian, I found you on ianram0s.dev.",
  },
  header: {
    skip: "Skip to content",
    logo: "ianram0s, home",
    sections: "Sections",
    language: "Language",
    menu: "Menu",
    whatIDo: "What I do",
    about: "About me",
    howIWork: "How I work",
    contact: "Contact",
  },
  hero: {
    title: "I\u00a0ship AI\u00a0agents to\u00a0production",
    lead: "I’m Ian Ramos, an AI engineer on demand. I test the idea, build the system and keep\u00a0it\u00a0running.",
  },
  whatIDo: {
    title: "For teams with AI ideas and no time to build them",
    intro:
      "I come in as your AI engineer. I start small, show you it works, and only then build the rest.",
    services: [
      {
        name: "Test the idea",
        text: "A small version running on your real data, before you pay for a big project. If the idea fails, it fails early and cheap.",
      },
      {
        name: "Build the AI agent",
        text: "Connected to the systems you already use, with evals that catch mistakes before your users do.",
      },
      {
        name: "Run it in production",
        text: "Deploys, monitoring and cost control, in your own accounts. You pay each provider directly for hosting and AI usage.",
      },
      {
        name: "Get your team coding with AI",
        text: "Rules, skills and automatic checks set up in your repositories, so coding agents follow your team’s standards.",
      },
    ],
  },
  about: {
    /** The Doctoriza logo ends this sentence. */
    title: "Cofounder and CTO\u00a0of",
    text: "This is where I do it every day. Doctoriza’s AI talks to patients of clinics in Brazil on WhatsApp, books their appointments and brings back the ones who stopped coming.",
    visit: "Visit Doctoriza",
    drawing:
      "A patient’s message goes to the AI agent. The agent finds an open slot in the clinic’s schedule, books it and answers the patient.",
    layers: {
      conversation: "Conversation",
      agent: "AI agent",
      schedule: "Schedule",
    },
  },
  howIWork: {
    title: "You approve each step before the next one starts",
    steps: [
      {
        name: "Discovery",
        result: "How the system will work, in writing, agreed before any code.",
      },
      { name: "First version", result: "A working version for you to test." },
      {
        name: "Adjustments",
        result: "The final version, with your feedback applied.",
      },
      { name: "Launch", result: "The system running, with support." },
    ],
  },
  contact: {
    title: "Tell me what you want to build",
    text: "Not sure where AI fits? Describe the problem, in English, Portuguese or French, and I’ll tell you if it’s worth building.",
  },
  notFound: {
    title: "This page doesn’t exist",
    text: "The address may have changed, or it was typed wrong.",
    back: "Go to the home page",
  },
};

export default en;
export type Text = typeof en;
