/** Brief definitions from the free online dictionary at dictionaryapi.dev. */

const API = 'https://api.dictionaryapi.dev/api/v2/entries/en/';

interface ApiEntry {
  meanings?: { partOfSpeech?: string; definitions?: { definition?: string }[] }[];
}

/** "(pos) first definition" from an API response, or null if it has none. */
export function briefDefinition(data: unknown): string | null {
  const meaning = Array.isArray(data) ? (data[0] as ApiEntry)?.meanings?.[0] : undefined;
  const def = meaning?.definitions?.[0]?.definition;
  if (!def) return null;
  return (meaning.partOfSpeech ? '(' + meaning.partOfSpeech + ') ' : '') + def;
}

/**
 * Looks a word up. Resolves to its brief definition, or null if the dictionary doesn't
 * have it; rejects if the dictionary can't be reached (so the caller can try again later).
 */
export async function lookUp(word: string): Promise<string | null> {
  const res = await fetch(API + encodeURIComponent(word.toLowerCase()));
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(res.status + ' ' + res.statusText);
  return briefDefinition(await res.json());
}
