/**
 * Settings that differ between the games built from this source. This file is for
 * Chicktionary; the "peeptionary" build configuration swaps in game.peeptionary.ts.
 */
import { GameConfig } from './game-config';

export const GAME: GameConfig = {
  name: 'Chicktionary',
  wordList: 'wordlist.txt',
  wordSource: 'Word source: NASPA School Word List 2023 edition (NSWL2023).',
  onlineDefinitions: false,
};
