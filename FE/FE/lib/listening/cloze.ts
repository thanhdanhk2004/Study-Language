// Pure helpers for the dictation ("cloze") exercise: tokenizing a sentence, choosing which words to
// blank out, and grading what the learner typed. No React, no network - easy to unit test.

export type Token = {
    /** Text before the word, e.g. an opening quote. */
    prefix: string;
    /** The word itself, without surrounding punctuation. This is what the learner has to type. */
    word: string;
    /** Text after the word, e.g. a comma or full stop. */
    suffix: string;
};

export type BlankResult = "correct" | "close" | "wrong";

// Small English list; for other languages the picker falls back to word length only.
const STOP_WORDS = new Set(
    "a an the and or but if of to in on at by for with from as is are was were be been am do does did " +
        "it its this that these those i you he she we they me him her us them my your his their our " +
        "not no so than then there here will would can could should may might must have has had".split(" "),
);

const EDGE_PUNCTUATION = /^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u;

// Chinese and Japanese are written without spaces, so every character is one token.
// Must stay in sync with ClozeGenerator.CharacterLanguages on the backend: both sides compute the blank indexes.
const CHARACTER_LANGUAGES = new Set(["zh", "ja"]);
const LETTER_OR_NUMBER = /^[\p{L}\p{N}]$/u;

export function usesCharacterTokens(languageCode?: string): boolean {
    return !!languageCode && CHARACTER_LANGUAGES.has(languageCode.toLowerCase());
}

function tokenizeCharacters(sentence: string): Token[] {
    const tokens: Token[] = [];
    let pendingPrefix = "";
    // for...of walks code points, so characters outside the BMP stay in one piece.
    for (const char of sentence) {
        if (LETTER_OR_NUMBER.test(char)) {
            tokens.push({ prefix: pendingPrefix, word: char, suffix: "" });
            pendingPrefix = "";
        } else if (!/\s/u.test(char)) {
            // Punctuation sticks to the character before it (or to the first one when it opens the sentence).
            if (tokens.length === 0) pendingPrefix += char;
            else tokens[tokens.length - 1].suffix += char;
        }
    }
    return tokens;
}

export function tokenize(sentence: string, languageCode?: string): Token[] {
    if (usesCharacterTokens(languageCode)) return tokenizeCharacters(sentence);
    return sentence
        .split(/\s+/)
        .filter(Boolean)
        .map((raw) => {
            const match = EDGE_PUNCTUATION.exec(raw);
            return { prefix: match?.[1] ?? "", word: match?.[2] ?? raw, suffix: match?.[3] ?? "" };
        });
}

export function isStopWord(word: string): boolean {
    return STOP_WORDS.has(word.toLowerCase());
}

// mulberry32: tiny seeded PRNG so "same seed => same blanks" (stable across re-renders and reloads).
export function seededRandom(seed: number): () => number {
    let state = seed >>> 0;
    return () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = state;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export type PickOptions = {
    /** 0-100, the share of words to blank out. */
    ratio: number;
    seed?: number;
    /** When true, articles / prepositions / pronouns are only blanked if nothing else is left. */
    preferContentWords?: boolean;
    /** Never leave more than this many blanks next to each other, so the learner keeps some context. */
    maxConsecutive?: number;
    /** Audio language: decides how the sentence is split into words. */
    languageCode?: string;
};

/** Returns the sorted word indexes (into tokenize(sentence)) to blank out. */
export function pickBlankIndexes(sentence: string, options: PickOptions): number[] {
    const { ratio, seed = 0, preferContentWords = true, maxConsecutive = 2, languageCode } = options;
    const tokens = tokenize(sentence, languageCode);
    // A token made only of punctuation (e.g. "—") has an empty word and can never be a blank.
    const eligibleCount = tokens.filter((token) => token.word).length;
    if (eligibleCount === 0) return [];

    const wanted = Math.min(eligibleCount, Math.max(1, Math.round((eligibleCount * ratio) / 100)));
    const random = seededRandom(seed * 7919 + sentence.length);

    const ranked = tokens
        .map((token, index) => ({ token, index }))
        .filter(({ token }) => token.word)
        .map(({ token, index }) => {
            const stop = preferContentWords && isStopWord(token.word);
            // Longer words are more worth practising; the random term shuffles ties between sentences.
            const score = (stop ? 0 : 10 + Math.min(token.word.length, 12)) + random() * 6;
            return { index, score };
        })
        .sort((a, b) => b.score - a.score);

    const chosen = new Set<number>();
    const runLength = (index: number) => {
        let length = 1;
        for (let i = index - 1; chosen.has(i); i--) length++;
        for (let i = index + 1; chosen.has(i); i++) length++;
        return length;
    };

    for (const { index } of ranked) {
        if (chosen.size >= wanted) break;
        if (runLength(index) <= maxConsecutive) chosen.add(index);
    }
    // At high ratios the limit above can leave us short. Top up with whichever word creates the
    // shortest run (ties go to the better-ranked word), so runs only grow when there is no way around it.
    while (chosen.size < wanted) {
        let best: { index: number; run: number } | null = null;
        for (const { index } of ranked) {
            if (chosen.has(index)) continue;
            const run = runLength(index);
            if (!best || run < best.run) best = { index, run };
        }
        if (!best) break;
        chosen.add(best.index);
    }

    return [...chosen].sort((a, b) => a - b);
}

export function normalizeAnswer(value: string): string {
    return value
        .normalize("NFC")
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, "")
        .trim();
}

function editDistance(a: string, b: string): number {
    const row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
        let previous = row[0];
        row[0] = i;
        for (let j = 1; j <= b.length; j++) {
            const temp = row[j];
            row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
            previous = temp;
        }
    }
    return row[b.length];
}

function stripAccents(value: string): string {
    return value.normalize("NFD").replace(/\p{M}+/gu, "");
}

/**
 * Case and punctuation are ignored. A missing accent ("cafe" for "café") or one wrong letter in a
 * longer word counts as "close": shown to the learner, but not scored as correct.
 */
export function gradeAnswer(typed: string, expected: string): BlankResult {
    const a = normalizeAnswer(typed);
    const b = normalizeAnswer(expected);
    if (a === b) return "correct";
    if (!a) return "wrong";
    const plainA = stripAccents(a);
    const plainB = stripAccents(b);
    if (plainA === plainB) return "close";
    if (b.length >= 5 && editDistance(plainA, plainB) <= 1) return "close";
    return "wrong";
}

/** Fills "{name}" placeholders in a translation string, the same style the rest of the app uses. */
export function fillTemplate(template: string, values: Record<string, string | number>): string {
    return Object.entries(values).reduce((text, [key, value]) => text.split(`{${key}}`).join(String(value)), template);
}

export function formatTime(seconds: number): string {
    const safe = Math.max(0, Math.floor(seconds));
    return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, "0")}`;
}
