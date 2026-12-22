import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { lookUp } from './dictionary';
import { GAME } from './game';
import { WordIndex, buildIndex, checkMatch, findSubWords, pickSeed, validate } from './words';

interface Result {
  readonly word: string;
  readonly seed: boolean;
}

interface Miss {
  readonly word: string;
  /** A real word that just isn't in this game's list (Peeptionary's hard words). */
  readonly real: boolean;
}

async function fetchWords(url: string): Promise<string[]> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(res.status + ' ' + res.statusText);
  return res.json();
}

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly seedInput = viewChild.required<ElementRef<HTMLInputElement>>('seedInput');
  private readonly matchInput = viewChild<ElementRef<HTMLInputElement>>('matchInput');
  private readonly nextSeedButton = viewChild<ElementRef<HTMLButtonElement>>('nextSeedButton');
  /** Seed words for the Next Seed Word button (game.seeds); empty when the player types seeds. */
  private seeds: readonly string[] = [];
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private idx: WordIndex | null = null;
  /** Other real words (game.otherWords), loaded in the background; empty until then. */
  private otherWords: ReadonlySet<string> = new Set();
  protected readonly game = GAME;
  /** Definitions from dictionaryapi.dev looked up so far ('' = none found). */
  protected readonly onlineDefs = signal<ReadonlyMap<string, string>>(new Map());
  /** Words whose last lookup couldn't reach the dictionary. */
  protected readonly lookupFailed = signal<ReadonlySet<string>>(new Set());
  private readonly lookingUp = new Set<string>();

  protected readonly ready = signal(false);
  protected readonly status = signal('Loading word list…');
  protected readonly error = signal(false);
  protected readonly wordCount = signal('');
  protected readonly seedWord = signal('');
  protected readonly results = signal<readonly Result[]>([]);
  private readonly matchSet = computed(() => new Set(this.results().map((r) => r.word)));

  /** Words from the matching list the user has entered; highlighted until the next seed. */
  protected readonly found = signal<ReadonlySet<string>>(new Set());
  /** Most recently found word, given extra emphasis. */
  protected readonly lastFound = signal('');
  protected readonly matchStatus = signal('');
  /** Guesses that aren't in the matching list, in the order they were tried. */
  protected readonly missed = signal<readonly Miss[]>([]);
  protected readonly matchError = signal(false);
  /** Words the user has to guess: every match except the seed, which is always shown. */
  protected readonly toGuess = computed(() => this.results().filter((r) => !r.seed).length);
  protected readonly countLabel = computed(() => {
    const n = this.found().size;
    return '(' + this.results().length + (n ? ', ' + n + ' found' : '') + ')';
  });
  /** True once the user gives up and reveals every word. */
  protected readonly revealed = signal(false);

  /** Full screen is unavailable on some browsers (e.g. iPhone Safari); the button is hidden there. */
  protected readonly canFullscreen = typeof document !== 'undefined' && !!document.documentElement.requestFullscreen;
  protected readonly isFullscreen = signal(false);

  constructor() {
    afterNextRender(() => void this.load());
    if (typeof document !== 'undefined') {
      document.addEventListener('fullscreenchange', () => this.isFullscreen.set(!!document.fullscreenElement));
    }
  }

  protected toggleFullscreen(): void {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen();
  }

  private async load(): Promise<void> {
    try {
      const [words, seeds] = await Promise.all([
        fetchWords(GAME.wordList),
        GAME.seeds ? fetchWords(GAME.seeds) : Promise.resolve([]),
      ]);
      this.idx = buildIndex(words);
      this.seeds = seeds.map((s) => s.trim().toUpperCase()).filter((s) => this.idx!.set.has(s));
    } catch (e) {
      this.error.set(true);
      this.status.set('Could not load the word list (' + (e as Error).message + ').');
      return;
    }
    this.wordCount.set('(' + this.idx.set.size.toLocaleString() + ' words loaded.)');
    if (GAME.otherWords) {
      // Only needed to colour missed guesses, so the game can start without it.
      fetchWords(GAME.otherWords).then(
        (words) => (this.otherWords = new Set(words)),
        () => {},
      );
    }
    this.status.set(GAME.seeds ? 'Ready. Press Next Seed Word to start.' : 'Ready. Enter a seed word.');
    this.ready.set(true);
    if (GAME.seeds) {
      afterNextRender(() => this.nextSeedButton()?.nativeElement.focus(), { injector: this.injector });
    } else {
      this.seedInput().nativeElement.focus();
    }
  }

  /** Next Seed Word: starts a round with a random seed from game.seeds. */
  protected nextSeed(event: Event): void {
    event.preventDefault();
    const seed = pickSeed(this.seeds, this.seedWord());
    if (seed) this.start(seed);
  }

  protected submit(event: Event, value: string): void {
    event.preventDefault();
    this.start(value);
  }

  /** Starts a round with the given seed word (if it's valid). */
  private start(value: string): void {
    const idx = this.idx;
    if (!idx) return;
    this.results.set([]);
    this.resetMatches();
    const v = validate(idx, value);
    if (!v.ok) {
      this.status.set(v.msg);
      this.error.set(true);
      this.seedInput().nativeElement.focus();
      return;
    }
    this.error.set(false);
    const words = findSubWords(idx, v.word);
    const total = words.length;
    this.seedWord.set(v.word);
    this.status.set(
      `${total} word${total === 1 ? '' : 's'} of 3+ letters can be made from “${v.word}”.`,
    );
    this.results.set(
      words.map((w) => ({ word: w, seed: w === v.word })),
    );
    if (total) {
      afterNextRender(() => this.matchInput()?.nativeElement.focus(), { injector: this.injector });
    }
  }

  protected checkWord(event: Event, input: HTMLInputElement): void {
    event.preventDefault();
    const idx = this.idx;
    if (!idx || !this.results().length || this.revealed()) return;
    const r = checkMatch(idx, this.seedWord(), this.matchSet(), this.found(), input.value, this.otherWords);
    if (r.kind === 'miss' && !this.missed().some((m) => m.word === r.word)) {
      this.missed.update((m) => [...m, { word: r.word, real: r.real }]);
    }
    if (r.kind === 'invalid' || r.kind === 'miss') {
      this.matchError.set(true);
      this.matchStatus.set(r.msg);
      input.select();
      return;
    }
    this.matchError.set(false);
    if (r.kind === 'found') {
      this.found.update((f) => new Set(f).add(r.word));
      const n = this.found().size;
      const total = this.toGuess();
      this.matchStatus.set(
        n === total
          ? `“${r.word}” is in the list. You found all ${total}!`
          : `“${r.word}” is in the list. ${n} of ${total} found.`,
      );
    } else if (r.kind === 'seed') {
      this.matchStatus.set(`“${r.word}” is the seed word, so it’s already shown.`);
    } else {
      this.matchStatus.set(`“${r.word}” has already been found.`);
    }
    this.lastFound.set(r.word);
    input.value = '';
    this.scrollToWord(r.word);
  }

  protected revealAll(): void {
    if (!confirm('Are you sure you want to reveal all the words? This ends the round.')) return;
    const n = this.found().size;
    const total = this.toGuess();
    this.revealed.set(true);
    this.lastFound.set('');
    this.matchError.set(false);
    this.matchStatus.set(`All words revealed. You found ${n} of ${total}.`);
  }

  /** Tooltip text for a visible word: its definition from dictionaryapi.dev. */
  protected tipText(word: string, seed = false): string {
    const prefix = seed ? 'Seed word. ' : '';
    const d = this.onlineDefs().get(word);
    if (d === undefined) {
      return prefix + (this.lookupFailed().has(word) ? 'Couldn’t reach the online dictionary. Try again later.' : 'Looking up…');
    }
    return prefix + (d || 'No definition found.');
  }

  /** Fetches a word's definition the first time its tooltip opens. */
  protected lookUpDefinition(word: string): void {
    if (this.onlineDefs().has(word) || this.lookingUp.has(word)) return;
    this.lookingUp.add(word);
    this.setFailed(word, false);
    lookUp(word)
      .then(
        (d) => this.onlineDefs.update((m) => new Map(m).set(word, d ?? '')),
        () => this.setFailed(word, true), // tried again the next time the tooltip opens
      )
      .finally(() => this.lookingUp.delete(word));
  }

  private setFailed(word: string, failed: boolean): void {
    if (this.lookupFailed().has(word) === failed) return;
    this.lookupFailed.update((s) => {
      const n = new Set(s);
      if (failed) n.add(word);
      else n.delete(word);
      return n;
    });
  }

  /** One dash per letter, so a hidden tile is the same width as the word it hides. */
  protected blank(word: string): string {
    return '_'.repeat(word.length);
  }

  private resetMatches(): void {
    this.revealed.set(false);
    this.found.set(new Set());
    this.lastFound.set('');
    this.matchStatus.set('');
    this.matchError.set(false);
    this.missed.set([]);
    const m = this.matchInput();
    if (m) m.nativeElement.value = '';
  }

  private scrollToWord(word: string): void {
    afterNextRender(
      () =>
        this.host.nativeElement
          .querySelector(`li[data-word="${word}"]`)
          ?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }),
      { injector: this.injector },
    );
  }
}
