/**
 * Settings that differ between the games built from this source. This file is for
 * Chicktionary; the "peeptionary" build configuration swaps in game.peeptionary.ts.
 */
import { GameConfig } from './game-config';

export const GAME: GameConfig = {
  name: 'Chicktionary',
  wordList: 'all_words.json',
  wordSource:
    'Word source: North American Scrabble Players Association (NASPA). Definitions from dictionaryapi.dev.',
};
