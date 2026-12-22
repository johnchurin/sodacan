import { buildIndex, canBuild, checkMatch, findSubWords, pickSeed, sig, validate } from './words';

const LIST = ['AT', 'CAT', 'CATS', 'ACT', 'TAC', 'TACT', 'SCAT', 'DOG'];

describe('words', () => {
  const idx = buildIndex(LIST);

  it('sig sorts letters', () => {
    expect(sig('CAT')).toBe('ACT');
  });

  it('buildIndex groups anagrams, uppercases and skips blanks and repeats', () => {
    expect(idx.set.size).toBe(8);
    expect(idx.bySig.get('ACT')).toEqual(['CAT', 'ACT', 'TAC']);
    expect(buildIndex([' cat', 'CAT', '', 'act ']).set).toEqual(new Set(['CAT', 'ACT']));
  });

  it('findSubWords respects letter counts, min length, and sorts', () => {
    expect(findSubWords(idx, 'CATS')).toEqual(['ACT', 'CAT', 'CATS', 'SCAT', 'TAC']);
    // TACT needs two Ts; it only appears when the seed has two.
    expect(findSubWords(idx, 'TACT')).toEqual(['ACT', 'CAT', 'TAC', 'TACT']);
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

describe('pickSeed', () => {
  it('picks at random but never repeats the current seed', () => {
    const seeds = ['ALPHA', 'BRAVO', 'CHARLIE'];
    expect(pickSeed(seeds, '', () => 0)).toBe('ALPHA');
    expect(pickSeed(seeds, '', () => 0.99)).toBe('CHARLIE');
    expect(pickSeed(seeds, 'ALPHA', () => 0)).toBe('BRAVO');
    for (let i = 0; i < 20; i++) expect(pickSeed(seeds, 'BRAVO')).not.toBe('BRAVO');
    expect(pickSeed(['ONLY'], 'ONLY')).toBe('ONLY');
    expect(pickSeed([], '')).toBe('');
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

  it('checkMatch marks guesses from the other (hard) word list as real misses', () => {
    const other = new Set(['SAT', 'DOGS', 'AS']);
    const check = (s: string) => checkMatch(idx, 'CATS', matches, new Set(), s, other);
    expect(check('sat')).toEqual({
      kind: 'miss',
      word: 'SAT',
      msg: '“SAT” is a real word, but it isn’t one of the common words in this game.',
      real: true,
    });
    // Only words that can be made from the seed, and are long enough, count as real.
    expect(check('dogs')).toMatchObject({ kind: 'miss', real: false });
    expect(check('as')).toMatchObject({ kind: 'miss', real: false });
    expect(check('tsk')).toMatchObject({ kind: 'miss', real: false });
    // Without the other list nothing is marked real.
    expect(checkMatch(idx, 'CATS', matches, new Set(), 'sat')).toMatchObject({ real: false });
  });
});
