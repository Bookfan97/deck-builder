import type { LearnGame, LearnGameContent, Lesson } from "./types";
import { mtgLearn } from "./mtg";
import { pokemonLearn } from "./pokemon";

export const learnGames: LearnGameContent[] = [mtgLearn, pokemonLearn];

export function findLearnGame(game: string): LearnGameContent | undefined {
  return learnGames.find((g) => g.game === game);
}

export function findLesson(
  game: string,
  slug: string,
): { content: LearnGameContent; lesson: Lesson; index: number } | undefined {
  const content = findLearnGame(game);
  if (!content) return undefined;
  const index = content.lessons.findIndex((l) => l.slug === slug);
  if (index < 0) return undefined;
  return { content, lesson: content.lessons[index], index };
}

export type { LearnGame, LearnGameContent, Lesson };
