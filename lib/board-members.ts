import type { Lang } from "@/lib/lang"

export const boardMembers = [
  {
    name: "Sophie Lundgren",
    avatarAlt: "Sophie Lundgren",
    avatarSrc: "/assets/images/team/Sophie.jpeg",
    title: {
      en: "President",
      pt: "Presidente",
      de: "Präsidentin",
    },
  },
  {
    name: "João Gabriel Bento Alves",
    avatarAlt: "João Gabriel Bento Alves",
    avatarSrc: "/assets/images/team/Joao.jpeg",
    title: {
      en: "Head of Membership",
      pt: "Responsável por Membros",
      de: "Leiter Mitgliedschaft",
    },
  },
  {
    name: "Laura Santos de Quadros",
    avatarAlt: "Laura Santos de Quadros",
    avatarSrc: "/assets/images/team/Laura.JPG",
    title: {
      en: "Head of Academic Events and Legal",
      pt: "Responsável por Eventos Acadêmicos e Jurídico",
      de: "Leiterin Akademische Veranstaltungen & Recht",
    },
  },
  {
    name: "Elisa Lemmermann",
    avatarAlt: "Elisa Lemmermann",
    avatarSrc: "/assets/images/team/Elisa.JPG",
    title: {
      en: "Head of Marketing",
      pt: "Responsável por Marketing",
      de: "Leiterin Marketing",
    },
  },
  {
    name: "Ana Carolina Cunha",
    avatarAlt: "Ana Carolina Cunha",
    avatarSrc: "/assets/images/team/Carol.jpg",
    title: {
      en: "Head of IT",
      pt: "Responsável de TI",
      de: "Leiterin IT",
    },
  },
  {
    name: "Lorena Soares",
    avatarAlt: "Lorena Soares",
    avatarSrc: "/assets/images/team/Lorena.jpeg",
    avatarClassName: "scale-100 object-[50%_20%]",
    title: {
      en: "Academic Events Analyst",
      pt: "Analista de Eventos Acadêmicos",
      de: "Analystin für Akademische Veranstaltungen",
    },
  },
  {
    name: "Laura Fadin",
    avatarAlt: "Laura Fadin",
    avatarSrc: "/assets/images/team/Laura Fadin.jpeg",
    avatarClassName: "scale-100 object-[50%_10%]",
    title: {
      en: "Academic Events Analyst",
      pt: "Analista de Eventos Acadêmicos",
      de: "Analystin für Akademische Veranstaltungen",
    },
  },
  {
    name: "Clara Sarkozy",
    avatarAlt: "Clara Sarkozy",
    avatarSrc: "/assets/images/team/Clara.jpeg",
    title: {
      en: "Head of Events",
      pt: "Responsável por Eventos",
      de: "Leiterin Veranstaltungen",
    },
  },
  {
    name: "Gabriel Lagos",
    avatarAlt: "Gabriel Lagos",
    avatarSrc: "/assets/images/team/Gabriel.jpeg",
    avatarClassName: "scale-105 object-[40%_10%]",
    title: {
      en: "Events Analyst",
      pt: "Analista de Eventos",
      de: "Event-Analyst",
    },
  },
  {
    name: "João Francisco Pinto Oliveira",
    avatarAlt: "João Francisco Pinto Oliveira",
    avatarSrc: "/assets/images/team/JF.jpg",
    title: {
      en: "Events Analyst",
      pt: "Analista de Eventos",
      de: "Event-Analyst",
    },
  },
  {
    name: "Lukas",
    avatarAlt: "Lukas",
    title: {
      en: "Events Analyst",
      pt: "Analista de Eventos",
      de: "Event-Analyst",
    },
  },
] as const

/** Unique EN board titles — stored value for admin title dropdown. */
export function getBoardTitleOptions(): string[] {
  const titles = boardMembers.map((member) => member.title.en)
  return [...new Set(titles)]
}

export function getLocalizedBoardTitle(englishTitle: string, lang: Lang): string {
  const match = boardMembers.find((member) => member.title.en === englishTitle)
  return match?.title[lang] ?? englishTitle
}
