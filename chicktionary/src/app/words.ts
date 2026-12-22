/** Pure word-list logic (no Angular dependencies) so it can be unit tested directly. */

export interface WordIndex {
  /** Sorted-letter signature -> words with exactly those letters. */
  readonly bySig: ReadonlyMap<string, readonly string[]>;
  readonly set: ReadonlySet<string>;
}

export type Validation = { ok: true; word: string } | { ok: false; msg: string };

/** 2-letter words are excluded from matches. */
export const MIN_LEN = 3;

export function sig(w: string): string {
  return w.split('').sort().join('');
}

/** Builds the index from a list of words (e.g. the contents of all_words.json). */
export function buildIndex(words: readonly string[]): WordIndex {
  const bySig = new Map<string, string[]>();
  const set = new Set<string>();
  for (const word of words) {
    const w = word.trim().toUpperCase();
    if (!w || set.has(w)) continue;
    set.add(w);
    const s = sig(w);
    const a = bySig.get(s);
    if (a) a.push(w);
    else bySig.set(s, [w]);
  }
  return { bySig, set };
}

/**
 * Every word of MIN_LEN+ letters buildable from the seed's letters (each letter used at most
 * as often as it appears), as a single alphabetical list. Enumerates each distinct
 * sub-multiset of the seed's letters and looks up its signature.
 */
export function findSubWords(idx: WordIndex, seed: string): string[] {
  const counts = new Map<string, number>();
  for (const c of seed) counts.set(c, (counts.get(c) || 0) + 1);
  const letters = [...counts.keys()].sort();
  const out: string[] = [];
  const rec = (i: number, acc: string): void => {
    if (i === letters.length) {
      if (acc) {
        const ws = idx.bySig.get(acc);
        if (ws) out.push(...ws);
      }
      return;
    }
    const c = letters[i];
    let s = acc;
    for (let k = 0; k <= counts.get(c)!; k++) {
      rec(i + 1, s);
      s += c;
    }
  };
  rec(0, '');
  return out.filter((w) => w.length >= MIN_LEN).sort();
}

export function validate(idx: WordIndex, input: string | null | undefined): Validation {
  const w = (input || '').trim().toUpperCase();
  if (!w) return { ok: false, msg: 'Please enter a seed word.' };
  if (!/^[A-Z]+$/.test(w)) {
    return { ok: false, msg: 'Use letters A–Z only (no spaces, digits or punctuation).' };
  }
  if (!idx.set.has(w)) {
    return { ok: false, msg: '“' + w + '” is not in the word list. Please try another word.' };
  }
  return { ok: true, word: w };
}

/** A random seed word from `seeds`, other than `current` (so the same seed never comes up twice in a row). */
export function pickSeed(seeds: readonly string[], current: string, random: () => number = Math.random): string {
  const choices = seeds.length > 1 ? seeds.filter((s) => s !== current) : seeds;
  return choices[Math.floor(random() * choices.length)] ?? '';
}

/** True if `word` can be built from the seed's letters (each used at most as often as it appears). */
export function canBuild(seed: string, word: string): boolean {
  const counts = new Map<string, number>();
  for (const c of seed) counts.set(c, (counts.get(c) || 0) + 1);
  for (const c of word) {
    const n = counts.get(c) || 0;
    if (!n) return false;
    counts.set(c, n - 1);
  }
  return true;
}

export type MatchResult =
  | { kind: 'found'; word: string }
  | { kind: 'already'; word: string }
  | { kind: 'seed'; word: string }
  | { kind: 'miss'; word: string; msg: string; real: boolean }
  | { kind: 'invalid'; msg: string };

/**
 * Checks a guessed word against the seed's matching list, explaining why a miss missed.
 * `otherWords` (Peeptionary's hard_words.json) are real words that aren't in the game's own
 * list: a guess made from the seed's letters that is one of them is a "real" miss.
 */
export function checkMatch(
  idx: WordIndex,
  seed: string,
  matches: ReadonlySet<string>,
  found: ReadonlySet<string>,
  input: string | null | undefined,
  otherWords?: ReadonlySet<string>,
): MatchResult {
  const w = (input || '').trim().toUpperCase();
  if (!w) return { kind: 'invalid', msg: 'Type a word to look for.' };
  if (!/^[A-Z]+$/.test(w)) {
    return { kind: 'invalid', msg: 'Use letters A–Z only (no spaces, digits or punctuation).' };
  }
  if (matches.has(w)) {
    if (w === seed) return { kind: 'seed', word: w };
    return { kind: found.has(w) ? 'already' : 'found', word: w };
  }
  let msg: string;
  let real = false;
  if (!canBuild(seed, w)) msg = '“' + w + '” can’t be made from the letters of “' + seed + '”.';
  else if (w.length < MIN_LEN) msg = '“' + w + '” is too short. Only words of 3+ letters count.';
  else if (otherWords?.has(w)) {
    real = true;
    msg = '“' + w + '” is a real word, but it isn’t one of the common words in this game.';
  } else if (!idx.set.has(w)) msg = '“' + w + '” is not in the word list.';
  else msg = '“' + w + '” is not in the matching list.';
  return { kind: 'miss', word: w, msg, real };
}
