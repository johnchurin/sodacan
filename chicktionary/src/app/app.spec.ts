import { ApplicationRef as ApplicationRefToken } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { App } from './app';

const WORDS = ['CAT', 'ACT', 'CATS'];

/** all_words.json, plus dictionaryapi.dev answers: CATS is defined, other words aren't found. */
async function fakeFetch(url: string): Promise<Response> {
  if (url.includes('dictionaryapi.dev')) {
    if (url.endsWith('/cats')) {
      return new Response(JSON.stringify([{ meanings: [{ partOfSpeech: 'noun', definitions: [{ definition: 'More than one cat.' }] }] }]));
    }
    return new Response('{}', { status: 404 });
  }
  return new Response(JSON.stringify(WORDS));
}

describe('App', () => {
  beforeEach(async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(fakeFetch),
    );
    await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
  });

  afterEach(() => vi.unstubAllGlobals());

  async function setup() {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    await new Promise((r) => setTimeout(r));
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  function search(el: HTMLElement, word: string) {
    const input = el.querySelector('input')!;
    input.value = word;
    el.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
  }

  it('loads the word list and enables the button', async () => {
    const el = await setup();
    expect(el.querySelector('#status')?.textContent).toContain('Ready');
    expect(el.querySelector('button')!.disabled).toBe(false);
    expect(el.querySelector('footer')?.textContent).toContain('3 words loaded');
  });

  it('hides every word as a blank tile until guessed', async () => {
    const el = await setup();
    search(el, 'cats');
    await TestBed.inject(ApplicationRefToken).whenStable();
    await new Promise((r) => setTimeout(r));
    const items = [...el.querySelectorAll('ul.words li')];
    expect(items.length).toBe(3);
    // ACT and CAT are hidden; the seed CATS is shown without being guessed.
    expect(items.map((li) => li.classList.contains('hidden'))).toEqual([true, true, false]);
    expect(items.slice(0, 2).map((li) => li.querySelector('[aria-hidden]')!.textContent)).toEqual([
      '___',
      '___',
    ]);
    expect(items[0].textContent).toContain('hidden 3-letter word');
    expect(items[2].getAttribute('data-word')).toBe('CATS');
    expect(items[2].classList).toContain('seed');
    expect(items[2].classList).not.toContain('found');
    // The definition is looked up from dictionaryapi.dev when the tooltip first opens.
    expect(items[2].querySelector('.tip')!.textContent).toBe('Seed word. Looking up…');
    items[2].dispatchEvent(new Event('mouseenter'));
    await new Promise((r) => setTimeout(r));
    await TestBed.inject(ApplicationRefToken).whenStable();
    expect(items[2].querySelector('.tip')!.textContent).toBe('Seed word. (noun) More than one cat.');
    // No hidden answers leak into the hidden tiles.
    expect(
      items
        .slice(0, 2)
        .map((li) => li.textContent)
        .join(''),
    ).not.toMatch(/ACT|CAT/);
    expect(el.querySelector('#status')?.textContent).toContain('3 words of 3+ letters');
    expect(document.activeElement?.id).toBe('match');
  });

  it('reveal all shows every word with tooltips and stops guessing', async () => {
    const el = await setup();
    search(el, 'cats');
    await TestBed.inject(ApplicationRefToken).whenStable();
    await check(el, 'cat');
    const confirmSpy = vi.fn(() => true);
    vi.stubGlobal('confirm', confirmSpy);
    el.querySelector<HTMLButtonElement>('button.secondary')!.click();
    await TestBed.inject(ApplicationRefToken).whenStable();
    expect(confirmSpy).toHaveBeenCalledOnce();

    const items = [...el.querySelectorAll('ul.words li')];
    expect(items.map((li) => li.getAttribute('data-word'))).toEqual(['ACT', 'CAT', 'CATS']);
    expect(items.map((li) => li.classList.contains('found'))).toEqual([false, true, false]);
    expect(items[2].classList).toContain('seed');
    expect(items[2].querySelector('.tip')!.textContent).toBe('Seed word. Looking up…');
    items[0].dispatchEvent(new Event('focus'));
    await new Promise((r) => setTimeout(r));
    await TestBed.inject(ApplicationRefToken).whenStable();
    expect(items[0].querySelector('.tip')!.textContent).toBe('No definition found.');
    expect(el.querySelector('#matchStatus')?.textContent).toContain('You found 1 of 2');
    expect(el.querySelector<HTMLInputElement>('#match')!.disabled).toBe(true);
    expect(el.querySelector<HTMLButtonElement>('button.secondary')!.disabled).toBe(true);
  });

  it('reveal all does nothing if the user cancels the confirmation', async () => {
    const el = await setup();
    search(el, 'cats');
    await TestBed.inject(ApplicationRefToken).whenStable();
    vi.stubGlobal('confirm', vi.fn(() => false));
    el.querySelector<HTMLButtonElement>('button.secondary')!.click();
    await TestBed.inject(ApplicationRefToken).whenStable();

    const items = [...el.querySelectorAll('ul.words li')];
    expect(items.map((li) => li.classList.contains('hidden'))).toEqual([true, true, false]);
    expect(el.querySelector<HTMLInputElement>('#match')!.disabled).toBe(false);
    expect(el.querySelector<HTMLButtonElement>('button.secondary')!.disabled).toBe(false);
  });

  it('shows a validation error for unknown words', async () => {
    const el = await setup();
    search(el, 'dog');
    await TestBed.inject(ApplicationRefToken).whenStable();
    const status = el.querySelector('#status')!;
    expect(status.classList).toContain('err');
    expect(status.textContent).toContain('“DOG” is not in the word list');
    expect(el.querySelector('input')!.getAttribute('aria-invalid')).toBe('true');
  });

  function check(el: HTMLElement, word: string) {
    const input = el.querySelector<HTMLInputElement>('#match')!;
    input.value = word;
    el.querySelector('form.match')!.dispatchEvent(new Event('submit', { cancelable: true }));
    return TestBed.inject(ApplicationRefToken).whenStable();
  }

  it('highlights entered words that are in the matching list', async () => {
    const el = await setup();
    expect(el.querySelector('#match')).toBeNull();
    search(el, 'cats');
    await TestBed.inject(ApplicationRefToken).whenStable();

    await check(el, ' act ');
    const found = () =>
      [...el.querySelectorAll('ul.words li.found')].map((li) => li.getAttribute('data-word'));
    expect(found()).toEqual(['ACT']);
    expect(el.querySelector('li.last')?.getAttribute('data-word')).toBe('ACT');
    expect(el.querySelector('#matchStatus')?.textContent).toContain('1 of 2 found');
    expect(el.querySelector<HTMLInputElement>('#match')!.value).toBe('');
    expect(el.querySelector('#gall')?.textContent).toContain('(3, 1 found)');

    await check(el, 'cat');
    expect(found()).toEqual(['ACT', 'CAT']);
    expect(el.querySelector('#matchStatus')?.textContent).toContain('You found all 2!');
    expect(el.querySelector<HTMLButtonElement>('button.secondary')!.disabled).toBe(true);

    await check(el, 'act');
    expect(el.querySelector('#matchStatus')?.textContent).toContain('already been found');

    await check(el, 'dog');
    const ms = el.querySelector('#matchStatus')!;
    expect(ms.classList).toContain('err');
    expect(ms.textContent).toContain('can’t be made from the letters of “CATS”');
    expect(found()).toEqual(['ACT', 'CAT']);

    await check(el, 'cats');
    expect(ms.classList).not.toContain('err');
    expect(ms.textContent).toContain('“CATS” is the seed word, so it’s already shown.');
    expect(found()).toEqual(['ACT', 'CAT']);
  });

  it('lists missed guesses once each, and clears them for a new seed word', async () => {
    const el = await setup();
    search(el, 'cats');
    await TestBed.inject(ApplicationRefToken).whenStable();
    const missed = () => [...el.querySelectorAll('ul.missed li')].map((li) => li.firstChild?.textContent?.trim());
    expect(missed()).toEqual([]);
    expect(el.querySelector('#gmissed')?.parentElement?.textContent).toContain('None yet');

    await check(el, 'dog'); // can't be made from the letters
    await check(el, 'at'); // too short
    await check(el, 'dog'); // already listed
    await check(el, '12'); // not a word at all; not listed
    await check(el, 'act'); // right
    expect(missed()).toEqual(['DOG', 'AT']);

    search(el, 'cat');
    await TestBed.inject(ApplicationRefToken).whenStable();
    expect(missed()).toEqual([]);
  });

  it('clears highlights when a new seed word is searched', async () => {
    const el = await setup();
    search(el, 'cats');
    await TestBed.inject(ApplicationRefToken).whenStable();
    await check(el, 'cat');
    expect(el.querySelectorAll('li.found').length).toBe(1);
    search(el, 'cat');
    await TestBed.inject(ApplicationRefToken).whenStable();
    expect(el.querySelectorAll('li.found').length).toBe(0);
    expect(el.querySelector('#matchStatus')?.textContent?.trim()).toBe('');
  });
});
