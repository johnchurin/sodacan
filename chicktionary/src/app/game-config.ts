/** Settings that differ between the games built from this source (see game.ts). */
export interface GameConfig {
  /** Game name, shown in the breadcrumb and heading. */
  readonly name: string;
  /** Word list to fetch: "WORD<TAB>definition" lines (the definition is optional). */
  readonly wordList: string;
  /** Credit for the word list, shown at the bottom of the page. */
  readonly wordSource: string;
  /** Look definitions up on dictionaryapi.dev instead of using the word list's own. */
  readonly onlineDefinitions: boolean;
}
