import type { Text } from "./en";

// Brazilian Portuguese. Write it as Portuguese, not as a translation. The steps use the words of the
// proposal template in the brand kit.
const pt: Text = {
  code: "pt",
  lang: "pt-BR",
  ogLocale: "pt_BR",
  name: "Português",
  home: "/pt/",
  title: "Ian Ramos | Coloco agentes de IA em produção",
  description:
    "Engenheiro de IA sob demanda. Testo ideias, construo agentes de IA e mantenho tudo rodando em produção. Cofundador e CTO da Doctoriza.",
  role: "Cofundador e CTO",
  previewAlt: "A marca ianram0s em uma página cortada a 58 graus",
  whatsapp: {
    label: "Me chame no WhatsApp",
    greeting: "Oi, Ian! Encontrei você pelo ianram0s.dev.",
  },
  header: {
    skip: "Ir para o conteúdo",
    logo: "ianram0s, página inicial",
    sections: "Seções",
    language: "Idioma",
    menu: "Menu",
    whatIDo: "O que faço",
    about: "Sobre mim",
    howIWork: "Como trabalho",
    contact: "Contato",
  },
  hero: {
    title: "Coloco agentes\u00a0de\u00a0IA em\u00a0produção",
    lead: "Sou Ian Ramos, engenheiro de IA sob demanda. Testo a ideia, construo o sistema e mantenho tudo\u00a0rodando.",
  },
  whatIDo: {
    title: "Para times com ideias de IA e sem tempo para tirá-las do papel",
    intro:
      "Entro como o engenheiro de IA do seu time. Começo pequeno, mostro que funciona e só então construo o resto.",
    services: [
      {
        name: "Testar a ideia",
        text: "Uma versão pequena rodando com seus dados reais, antes de você pagar por um projeto grande. Se a ideia não funcionar, você descobre cedo e gastando pouco.",
      },
      {
        name: "Construir o agente de IA",
        text: "Conectado aos sistemas que você já usa, com evals que pegam os erros antes dos seus usuários.",
      },
      {
        name: "Manter em produção",
        text: "Deploy, monitoramento e controle de custos, nas suas próprias contas. Você paga hospedagem e uso de IA direto a cada fornecedor.",
      },
      {
        name: "Preparar seu time para programar com IA",
        text: "Regras, skills e verificações automáticas nos seus repositórios, para que os agentes de código sigam os padrões do time.",
      },
    ],
  },
  about: {
    title: "Cofundador e\u00a0CTO\u00a0da",
    text: "É aqui que faço isso todos os dias. A IA da Doctoriza conversa com pacientes de clínicas brasileiras no WhatsApp, agenda consultas e traz de volta quem parou de vir.",
    visit: "Conhecer a Doctoriza",
    drawing:
      "A mensagem de um paciente chega ao agente de IA. O agente encontra um horário livre na agenda da clínica, marca a consulta e responde ao paciente.",
    layers: {
      conversation: "Conversa",
      agent: "Agente de IA",
      schedule: "Agenda",
    },
  },
  howIWork: {
    title: "Você aprova cada etapa antes de a próxima começar",
    steps: [
      {
        name: "Diagnóstico",
        result:
          "Como o sistema vai funcionar, por escrito e combinado antes do código.",
      },
      {
        name: "Primeira versão",
        result: "Uma versão funcionando para você testar.",
      },
      {
        name: "Ajustes",
        result: "A versão final, com o seu retorno aplicado.",
      },
      { name: "Implantação", result: "O sistema no ar, com suporte." },
    ],
  },
  contact: {
    title: "Me conte o que você quer construir",
    text: "Não sabe onde a IA se encaixa? Descreva o problema, em português, inglês ou francês, e eu digo se vale a pena construir.",
  },
  notFound: {
    title: "Esta página não existe",
    text: "O endereço pode ter mudado ou foi digitado errado.",
    back: "Ir para a página inicial",
  },
};

export default pt;
