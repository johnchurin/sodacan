import { GameConfig } from './game-config';

/**
 * Peeptionary: Chicktionary with only common words as answers. Other real words that are
 * guessed show in green in the missed guesses.
 */
export const GAME: GameConfig = {
  name: 'Peeptionary',
  wordList: 'easy_words.json',
  otherWords: 'hard_words.json',
  seeds: 'good_seeds.json',
  wordSource:
    'Word source: the most common English words (google-10000-english, no swears) that are valid Scrabble words. Definitions from dictionaryapi.dev.',
};
