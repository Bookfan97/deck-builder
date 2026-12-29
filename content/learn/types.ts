export type LearnGame = "mtg" | "pokemon";

export interface QuizQuestion {
  question: string;
  options: string[];
  /** Index into options */
  answer: number;
  explanation: string;
}

export interface Lesson {
  slug: string;
  title: string;
  /** One-sentence outcome shown on the index and in metadata */
  summary: string;
  /** Plain paragraphs and bullet groups; original wording, no rules text copied */
  sections: { heading: string; body: string[]; bullets?: string[] }[];
  /** Beginner traps called out at the end of the lesson */
  watchOut?: string[];
  /** One self-check question shown after the lesson */
  quiz?: QuizQuestion;
}

export interface GlossaryTerm {
  term: string;
  /** Original-wording definition, one sentence */
  meaning: string;
}

export interface LearnGameContent {
  game: LearnGame;
  name: string;
  tagline: string;
  /** Official sources to read next; links out instead of copying */
  officialLinks: { label: string; href: string }[];
  lessons: Lesson[];
  /** Printable quick-reference terms, alphabetical */
  glossary: GlossaryTerm[];
  /** Gallery deck slugs recommended for a first deck */
  starterSlugs: string[];
  /** ISO date the lesson content was last checked against the rules */
  lastReviewed: string;
}
