// Pure helpers for the sentence-writing exercises: comparing what the learner wrote with the prepared
// answers. No React, no network - easy to unit test. Words are split on whitespace, so languages
// written without spaces (Chinese, Japanese) would need their own tokenizer before they can use this.

import { seededRandom } from "../listening/cloze";

export type SentenceStatus = "correct" | "close" | "wrong";

export const CORRECT_THRESHOLD = 0.95;
export const CLOSE_THRESHOLD = 0.7;

export type WordMatch = {
    word: string;
    matched: boolean;
};

export type TranslationGrade = {
    status: SentenceStatus;
    /** 0-1, how much of the closest accepted answer the learner got. */
    score: number;
    /** The accepted answer the learner came closest to. */
    answer: string;
    userWords: WordMatch[];
    /** Words of `answer` that the learner left out. */
    missing: string[];
};

/** Lower-cases and strips punctuation so "Coffee," and "coffee" compare equal. Apostrophes inside a word are kept. */
export function normalizeWord(word: string): string {
    return word
        .normalize("NFC")
        .toLowerCase()
        .replace(/[‘’]/g, "'")
        .replace(/[^\p{L}\p{N}']+/gu, "")
        .replace(/^'+|'+$/g, "");
}

export function splitWords(sentence: string): string[] {
    return sentence.split(/\s+/).filter((word) => normalizeWord(word) !== "");
}

/** Longest common subsequence of two word lists; returns which positions of each list are part of it. */
function commonWords(a: string[], b: string[]) {
    const table = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
    for (let i = a.length - 1; i >= 0; i--) {
        for (let j = b.length - 1; j >= 0; j--) {
            table[i][j] = a[i] === b[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
        }
    }
    const inA = new Set<number>();
    const inB = new Set<number>();
    let i = 0;
    let j = 0;
    while (i < a.length && j < b.length) {
        if (a[i] === b[j]) {
            inA.add(i);
            inB.add(j);
            i++;
            j++;
        } else if (table[i + 1][j] >= table[i][j + 1]) {
            i++;
        } else {
            j++;
        }
    }
    return { inA, inB, length: table[0][0] };
}

export function statusFromScore(score: number): SentenceStatus {
    if (score >= CORRECT_THRESHOLD) return "correct";
    if (score >= CLOSE_THRESHOLD) return "close";
    return "wrong";
}

/** Grades a free-typed translation against every accepted answer and keeps the closest one. */
export function gradeTranslation(input: string, answers: string[]): TranslationGrade {
    const userWords = splitWords(input);
    const userNormalized = userWords.map(normalizeWord);

    let best: (TranslationGrade & { inB: Set<number>; answerWords: string[] }) | null = null;
    for (const answer of answers) {
        const answerWords = splitWords(answer);
        const common = commonWords(userNormalized, answerWords.map(normalizeWord));
        const longest = Math.max(userWords.length, answerWords.length);
        const score = longest === 0 ? 0 : common.length / longest;
        if (best && score <= best.score) continue;
        best = {
            status: statusFromScore(score),
            score,
            answer,
            userWords: userWords.map((word, index) => ({ word, matched: common.inA.has(index) })),
            missing: [],
            inB: common.inB,
            answerWords,
        };
    }

    if (!best) return { status: "wrong", score: 0, answer: "", userWords: userWords.map((word) => ({ word, matched: false })), missing: [] };

    const { inB, answerWords, ...grade } = best;
    return { ...grade, missing: answerWords.filter((_, index) => !inB.has(index)) };
}

export type OrderGrade = {
    correct: boolean;
    /** The accepted answer that matches best, shown to the learner when they got it wrong. */
    answer: string;
    /** For each placed word, whether it sits in the right position of `answer`. */
    positionCorrect: boolean[];
};

/** Checks a word-ordering attempt. Any of the accepted answers is fine. */
export function gradeOrder(placed: string[], answers: string[]): OrderGrade {
    const placedNormalized = placed.map(normalizeWord);
    let best: OrderGrade | null = null;
    let bestHits = -1;
    for (const answer of answers) {
        const answerNormalized = splitWords(answer).map(normalizeWord);
        const positionCorrect = placedNormalized.map((word, index) => word === answerNormalized[index]);
        const hits = positionCorrect.filter(Boolean).length;
        const correct = placed.length === answerNormalized.length && hits === answerNormalized.length;
        if (correct) return { correct: true, answer, positionCorrect };
        if (hits > bestHits) {
            bestHits = hits;
            best = { correct: false, answer, positionCorrect };
        }
    }
    return best ?? { correct: false, answer: "", positionCorrect: placed.map(() => false) };
}

/** Deterministic shuffle (same seed => same order) that never hands back the original order. */
export function shuffleWords(words: string[], seed: number): string[] {
    const random = seededRandom(seed * 104729 + words.length);
    const result = [...words];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    const unchanged = result.every((word, index) => word === words[index]);
    if (unchanged && result.length > 1) result.push(result.shift() as string);
    return result;
}

export function countWords(text: string): number {
    return text.trim() ? text.trim().split(/\s+/).length : 0;
}
