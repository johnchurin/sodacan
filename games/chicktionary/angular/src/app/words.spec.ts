import { buildIndex, canBuild, checkMatch, define, findSubWords, sig, validate } from './words';

const LIST = [
  'AT\t(prep) at',
  'CAT\t(noun) a small feline',
  'CATS\t@CAT noun',
  'ACT\t(verb) to do something',
  'TAC',
  'TACT\t(noun) diplomacy',
  'SCAT\t(verb) to leave hastily',
  'DOG\t(noun) a canine',
].join('\n');

describe('words', () => {
  const idx = buildIndex(LIST);

  it('sig sorts letters', () => {
    expect(sig('CAT')).toBe('ACT');
  });

  it('buildIndex groups anagrams and keeps definitions', () => {
    expect(idx.set.size).toBe(8);
    expect(idx.bySig.get('ACT')).toEqual(['CAT', 'ACT', 'TAC']);
    expect(idx.defs.has('TAC')).toBe(false);
  });

  it('findSubWords respects letter counts, min length, and sorts', () => {
    expect(findSubWords(idx, 'CATS')).toEqual(['ACT', 'CAT', 'CATS', 'SCAT', 'TAC']);
    // TACT needs two Ts; it only appears when the seed has two.
    expect(findSubWords(idx, 'TACT')).toEqual(['ACT', 'CAT', 'TAC', 'TACT']);
  });

  it('define resolves @BASE references', () => {
    expect(define(idx, 'CAT')).toBe('(noun) a small feline');
    expect(define(idx, 'CATS')).toBe('(noun) form of CAT: a small feline');
    expect(define(idx, 'TAC')).toBe('');
  });

  it('validate checks empty, characters and membership', () => {
    expect(validate(idx, '  ')).toEqual({ ok: false, msg: 'Please enter a seed word.' });
    expect(validate(idx, 'ca t').ok).toBe(false);
    expect(validate(idx, 'zzz')).toEqual({
      ok: false,
      msg: '“ZZZ” is not in the word list. Please try another word.',
    });
    expect(validate(idx, ' cats ')).toEqual({ ok: true, word: 'CATS' });
  });
});

describe('matching', () => {
  const idx = buildIndex(LIST);
  const matches = new Set(findSubWords(idx, 'CATS'));

  it('canBuild respects letter counts', () => {
    expect(canBuild('CATS', 'SCAT')).toBe(true);
    expect(canBuild('CATS', 'TACT')).toBe(false);
    expect(canBuild('CATS', 'DOG')).toBe(false);
  });

  it('checkMatch reports found, already, and explains misses', () => {
    expect(checkMatch(idx, 'CATS', matches, new Set(), ' cat ')).toEqual({
      kind: 'found',
      word: 'CAT',
    });
    expect(checkMatch(idx, 'CATS', matches, new Set(['CAT']), 'cat')).toEqual({
      kind: 'already',
      word: 'CAT',
    });
    expect(checkMatch(idx, 'CATS', matches, new Set(), 'cats')).toEqual({
      kind: 'seed',
      word: 'CATS',
    });
    expect(checkMatch(idx, 'CATS', matches, new Set(), '')).toEqual({
      kind: 'invalid',
      msg: 'Type a word to look for.',
    });
    expect(checkMatch(idx, 'CATS', matches, new Set(), 'c4t').kind).toBe('invalid');
    const miss = (s: string) => {
      const r = checkMatch(idx, 'CATS', matches, new Set(), s);
      return r.kind === 'miss' ? r.msg : r.kind;
    };
    expect(miss('dog')).toBe('“DOG” can’t be made from the letters of “CATS”.');
    expect(miss('at')).toBe('“AT” is too short. Only words of 3+ letters count.');
    expect(miss('sat')).toBe('“SAT” is not in the word list.');
  });
});
