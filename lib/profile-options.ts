import type { Lang } from "@/lib/lang"

type LocalizedOption = {
  /** Stable value stored in the database (English). */
  id: string
  en: string
  pt: string
  de: string
}

export const universityOptions: LocalizedOption[] = [
  {
    id: "Technical University of Munich (TUM)",
    en: "Technical University of Munich (TUM)",
    pt: "Universidade Técnica de Munique (TUM)",
    de: "Technische Universität München (TUM)",
  },
  {
    id: "Ludwig Maximilian University of Munich (LMU)",
    en: "Ludwig Maximilian University of Munich (LMU)",
    pt: "Universidade Ludwig Maximilian de Munique (LMU)",
    de: "Ludwig-Maximilians-Universität München (LMU)",
  },
  {
    id: "Munich University of Applied Sciences (HM)",
    en: "Munich University of Applied Sciences (HM)",
    pt: "Universidade de Ciências Aplicadas de Munique (HM)",
    de: "Hochschule München (HM)",
  },
  {
    id: "University of the Bundeswehr Munich",
    en: "University of the Bundeswehr Munich",
    pt: "Universidade das Forças Armadas de Munique",
    de: "Universität der Bundeswehr München",
  },
  {
    id: "Munich School of Philosophy",
    en: "Munich School of Philosophy",
    pt: "Escola de Filosofia de Munique",
    de: "Hochschule für Philosophie München",
  },
  {
    id: "Bavarian School of Public Policy",
    en: "Bavarian School of Public Policy",
    pt: "Escola Bávara de Políticas Públicas",
    de: "Hochschule für Politik München",
  },
  {
    id: "Other",
    en: "Other",
    pt: "Outra",
    de: "Andere",
  },
]

export const majorOptions: LocalizedOption[] = [
  {
    id: "Computer Science",
    en: "Computer Science",
    pt: "Ciência da Computação",
    de: "Informatik",
  },
  {
    id: "Informatics",
    en: "Informatics",
    pt: "Informática",
    de: "Informatik",
  },
  {
    id: "Information Systems",
    en: "Information Systems",
    pt: "Sistemas de Informação",
    de: "Wirtschaftsinformatik",
  },
  {
    id: "Electrical Engineering",
    en: "Electrical Engineering",
    pt: "Engenharia Elétrica",
    de: "Elektrotechnik",
  },
  {
    id: "Mechanical Engineering",
    en: "Mechanical Engineering",
    pt: "Engenharia Mecânica",
    de: "Maschinenbau",
  },
  {
    id: "Industrial Engineering",
    en: "Industrial Engineering",
    pt: "Engenharia Industrial",
    de: "Wirtschaftsingenieurwesen",
  },
  {
    id: "Business Administration",
    en: "Business Administration",
    pt: "Administração",
    de: "Betriebswirtschaftslehre",
  },
  {
    id: "Economics",
    en: "Economics",
    pt: "Economia",
    de: "Volkswirtschaftslehre",
  },
  {
    id: "Law",
    en: "Law",
    pt: "Direito",
    de: "Rechtswissenschaft",
  },
  {
    id: "Medicine",
    en: "Medicine",
    pt: "Medicina",
    de: "Medizin",
  },
  {
    id: "Biology",
    en: "Biology",
    pt: "Biologia",
    de: "Biologie",
  },
  {
    id: "Chemistry",
    en: "Chemistry",
    pt: "Química",
    de: "Chemie",
  },
  {
    id: "Physics",
    en: "Physics",
    pt: "Física",
    de: "Physik",
  },
  {
    id: "Mathematics",
    en: "Mathematics",
    pt: "Matemática",
    de: "Mathematik",
  },
  {
    id: "Architecture",
    en: "Architecture",
    pt: "Arquitetura",
    de: "Architektur",
  },
  {
    id: "Psychology",
    en: "Psychology",
    pt: "Psicologia",
    de: "Psychologie",
  },
  {
    id: "Political Science",
    en: "Political Science",
    pt: "Ciência Política",
    de: "Politikwissenschaft",
  },
  {
    id: "International Relations",
    en: "International Relations",
    pt: "Relações Internacionais",
    de: "Internationale Beziehungen",
  },
  {
    id: "Communication / Media",
    en: "Communication / Media",
    pt: "Comunicação / Mídia",
    de: "Kommunikations-/Medienwissenschaft",
  },
  {
    id: "Design",
    en: "Design",
    pt: "Design",
    de: "Design",
  },
  {
    id: "Other",
    en: "Other",
    pt: "Outro",
    de: "Sonstiges",
  },
]

export function getOptionLabel(option: LocalizedOption, lang: Lang) {
  return option[lang]
}

export function findUniversityOption(id: string) {
  return universityOptions.find((option) => option.id === id)
}

export function findMajorOption(id: string) {
  return majorOptions.find((option) => option.id === id)
}

export function getUniversityLabel(id: string, lang: Lang) {
  return findUniversityOption(id)?.[lang] ?? id
}

export function getMajorLabel(id: string, lang: Lang) {
  return findMajorOption(id)?.[lang] ?? id
}
