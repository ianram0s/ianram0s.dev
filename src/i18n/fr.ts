import type { Text } from "./en";

// French. It speaks to the client as "vous", and "?" takes a space that never breaks. "\u2011" is a hyphen that never breaks.
const fr: Text = {
  code: "fr",
  lang: "fr",
  ogLocale: "fr_FR",
  name: "Français",
  home: "/fr/",
  title: "Ian Ramos | Je mets des agents IA en production",
  description:
    "Ingénieur IA à la demande. Je teste vos idées, je construis des agents IA et je les fais tourner en production. Cofondateur et CTO de Doctoriza.",
  role: "Cofondateur et CTO",
  previewAlt: "La marque ianram0s sur une page coupée à 58 degrés",
  whatsapp: {
    label: "Écrivez-moi sur WhatsApp",
    greeting: "Bonjour Ian, je vous écris depuis ianram0s.dev.",
  },
  header: {
    skip: "Aller au contenu",
    logo: "ianram0s, accueil",
    sections: "Sections",
    language: "Langue",
    menu: "Menu",
    whatIDo: "Ce que je fais",
    about: "À propos",
    howIWork: "Ma méthode",
    contact: "Contact",
  },
  hero: {
    title: "Je\u00a0mets des\u00a0agents\u00a0IA en\u00a0production",
    lead: "Je suis Ian Ramos, ingénieur IA à la demande. Je teste l’idée, je construis le système et je le fais\u00a0tourner.",
  },
  whatIDo: {
    title:
      "Pour les équipes qui ont des idées d’IA, mais pas le temps de les réaliser",
    intro:
      "J’interviens comme ingénieur IA de votre équipe. Je commence petit, je vous montre que ça marche, et je ne construis le reste qu’après.",
    services: [
      {
        name: "Tester l’idée",
        text: "Une petite version qui tourne sur vos données réelles, avant de payer un gros projet. Si l’idée ne marche pas, vous le savez tôt et à moindre coût.",
      },
      {
        name: "Construire l’agent IA",
        text: "Connecté aux systèmes que vous utilisez déjà, avec des evals qui repèrent les erreurs avant vos utilisateurs.",
      },
      {
        name: "Le faire tourner en production",
        text: "Déploiements, supervision et maîtrise des coûts, dans vos propres comptes. Vous payez l’hébergement et l’usage de l’IA directement à chaque fournisseur.",
      },
      {
        name: "Aider votre équipe à coder avec l’IA",
        text: "Des règles, des skills et des contrôles automatiques dans vos dépôts, pour que les agents de code suivent les standards de votre équipe.",
      },
    ],
  },
  about: {
    title: "Cofondateur et\u00a0CTO\u00a0de",
    text: "C’est là que je fais ce travail tous les jours. L’IA de Doctoriza parle avec les patients de cliniques brésiliennes sur WhatsApp, prend leurs rendez\u2011vous et fait revenir ceux qui ne venaient plus.",
    visit: "Découvrir Doctoriza",
    drawing:
      "Le message d’un patient arrive à l’agent IA. L’agent trouve un créneau libre dans l’agenda de la clinique, le réserve et répond au patient.",
    layers: {
      conversation: "Conversation",
      agent: "Agent IA",
      schedule: "Agenda",
    },
  },
  howIWork: {
    title: "Vous validez chaque étape avant que la suivante commence",
    steps: [
      {
        name: "Cadrage",
        result:
          "Le fonctionnement du système, par écrit, validé avant la moindre ligne de code.",
      },
      {
        name: "Première version",
        result: "Une version qui fonctionne, que vous pouvez tester.",
      },
      {
        name: "Ajustements",
        result: "La version finale, avec vos retours intégrés.",
      },
      {
        name: "Mise en production",
        result: "Le système en service, avec un suivi.",
      },
    ],
  },
  contact: {
    title: "Dites-moi ce que vous voulez construire",
    text: "Vous ne savez pas où l’IA peut servir\u00a0? Décrivez le problème, en français, en anglais ou en portugais, et je vous dirai si ça vaut le coup.",
  },
  notFound: {
    title: "Cette page n’existe pas",
    text: "L’adresse a peut-être changé, ou elle a été mal saisie.",
    back: "Aller à l’accueil",
  },
};

export default fr;
