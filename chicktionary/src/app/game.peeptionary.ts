import { GameConfig } from './game-config';

/** Peeptionary: Chicktionary with a short list of about 8,000 common words and online definitions. */
export const GAME: GameConfig = {
  name: 'Peeptionary',
  wordList: 'words.txt',
  wordSource:
    'Word source: the most common English words (google-10000-english, no swears) that are in the Chicktionary dictionary. Definitions from dictionaryapi.dev.',
  onlineDefinitions: true,
};
