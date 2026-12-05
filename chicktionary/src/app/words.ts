/** Pure word-list logic (no Angular dependencies) so it can be unit tested directly. */

export interface WordIndex {
  /** Sorted-letter signature -> words with exactly those letters. */
  readonly bySig: ReadonlyMap<string, readonly string[]>;
  readonly set: ReadonlySet<string>;
  readonly defs: ReadonlyMap<string, string>;
}

export type Validation = { ok: true; word: string } | { ok: false; msg: string };

/** 2-letter words are excluded from matches. */
export const MIN_LEN = 3;

export function sig(w: string): string {
  return w.split('').sort().join('');
}

/** Builds the index from "WORD<TAB>definition" lines (definition optional). */
export function buildIndex(text: string): WordIndex {
  const bySig = new Map<string, string[]>();
  const set = new Set<string>();
  const defs = new Map<string, string>();
  for (const line of text.split('\n')) {
    const tab = line.indexOf('\t');
    const w = (tab < 0 ? line : line.slice(0, tab)).trim().toUpperCase();
    if (!w) continue;
    if (tab >= 0) defs.set(w, line.slice(tab + 1));
    set.add(w);
    const s = sig(w);
    const a = bySig.get(s);
    if (a) a.push(w);
    else bySig.set(s, [w]);
  }
  return { bySig, set, defs };
}

/** Brief definition; "@BASE pos" entries point at the base word's definition. */
export function define(idx: WordIndex, w: string): string {
  let d = idx.defs.get(w);
  if (d == null) return '';
  const m = d.match(/^@([A-Z]+)\s*(.*)$/);
  if (m) {
    const base = (idx.defs.get(m[1]) || '').replace(/^@\S+\s*/, '').replace(/^\([^)]*\)\s*/, '');
    d = (m[2] ? '(' + m[2] + ') ' : '') + 'form of ' + m[1] + (base ? ': ' + base : '');
  }
  return d;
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
  | { kind: 'miss'; word: string; msg: string }
  | { kind: 'invalid'; msg: string };

/** Checks a guessed word against the seed's matching list, explaining why a miss missed. */
export function checkMatch(
  idx: WordIndex,
  seed: string,
  matches: ReadonlySet<string>,
  found: ReadonlySet<string>,
  input: string | null | undefined,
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
  if (!canBuild(seed, w)) msg = '“' + w + '” can’t be made from the letters of “' + seed + '”.';
  else if (w.length < MIN_LEN) msg = '“' + w + '” is too short. Only words of 3+ letters count.';
  else if (!idx.set.has(w)) msg = '“' + w + '” is not in the word list.';
  else msg = '“' + w + '” is not in the matching list.';
  return { kind: 'miss', word: w, msg };
}
