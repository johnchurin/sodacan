/** Settings that differ between the games built from this source (see game.ts). */
export interface GameConfig {
  /** Game name, shown in the breadcrumb and heading. */
  readonly name: string;
  /** JSON list of the game's words (uppercase, 3+ letters): seed words and answers come from it. */
  readonly wordList: string;
  /**
   * Optional JSON list of other real words that aren't in the game's list. A guess that is one of
   * them is shown in green in the missed guesses, rather than red.
   */
  readonly otherWords?: string;
  /**
   * Optional JSON list of seed words. When set, the player doesn't type a seed word: a
   * "Next Seed Word" button picks one of these at random and shows it in a read-only field.
   */
  readonly seeds?: string;
  /** Credit for the word list, shown at the bottom of the page. */
  readonly wordSource: string;
}
