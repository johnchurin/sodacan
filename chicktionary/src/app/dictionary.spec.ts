import { briefDefinition, lookUp } from './dictionary';

describe('briefDefinition', () => {
  it('uses the first meaning and definition with its part of speech', () => {
    const data = [
      {
        word: 'cat',
        meanings: [
          { partOfSpeech: 'noun', definitions: [{ definition: 'A small feline.' }, { definition: 'Other.' }] },
          { partOfSpeech: 'verb', definitions: [{ definition: 'To vomit.' }] },
        ],
      },
    ];
    expect(briefDefinition(data)).toBe('(noun) A small feline.');
  });

  it('returns null when there is no definition', () => {
    expect(briefDefinition([])).toBeNull();
    expect(briefDefinition({ title: 'No Definitions Found' })).toBeNull();
    expect(briefDefinition([{ meanings: [] }])).toBeNull();
  });
});

describe('lookUp', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('asks the dictionary for the lowercase word', async () => {
    const fetch = vi.fn(
      async () =>
        new Response(JSON.stringify([{ meanings: [{ partOfSpeech: 'noun', definitions: [{ definition: 'A pet.' }] }] }])),
    );
    vi.stubGlobal('fetch', fetch);
    expect(await lookUp('CAT')).toBe('(noun) A pet.');
    expect(fetch).toHaveBeenCalledWith('https://api.dictionaryapi.dev/api/v2/entries/en/cat');
  });

  it('resolves to null for unknown words and rejects when the service fails', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('{}', { status: 404 })));
    expect(await lookUp('XYZZY')).toBeNull();
    vi.stubGlobal('fetch', vi.fn(async () => new Response('', { status: 500 })));
    await expect(lookUp('CAT')).rejects.toThrow('500');
  });
});
