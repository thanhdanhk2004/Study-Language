import type { WritingLanguage, WritingLevel } from "./preferences";

export type ParagraphLimits = {
    min: number;
    max: number;
    /** Spaced languages are counted in words, Japanese and Chinese in characters. */
    unit: "words" | "chars";
};

const WORD_LIMITS: Record<WritingLevel, [number, number]> = { 1: [20, 60], 2: [50, 100], 3: [80, 150] };
const CHAR_LIMITS: Record<WritingLevel, [number, number]> = { 1: [30, 100], 2: [80, 200], 3: [150, 300] };

/** Keep in sync with WritingRules.isValidateLength in the backend, which is the one that enforces it. */
export function getParagraphLimits(level: WritingLevel, language: WritingLanguage): ParagraphLimits {
    if (language === "en") {
        const [min, max] = WORD_LIMITS[level];
        return { min, max, unit: "words" };
    }
    const [min, max] = CHAR_LIMITS[level];
    return { min, max, unit: "chars" };
}
