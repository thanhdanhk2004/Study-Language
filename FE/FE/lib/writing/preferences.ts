/** The language the learner practises writing in. Sent to the API as `language`. */
export type WritingLanguage = "en" | "ja" | "zh";

/** Display names live in LanguageContext (`t.writing.languageNames`) so they follow the UI language. */
export const WRITING_LANGUAGES: WritingLanguage[] = ["en", "ja", "zh"];

export const DEFAULT_WRITING_LANGUAGE: WritingLanguage = "en";

/** Sentence levels stored in the Writing table (LevelId). */
export const WRITING_LEVELS = [1, 2, 3] as const;
export type WritingLevel = (typeof WRITING_LEVELS)[number];

const LANGUAGE_KEY = "writing-language";

export function isWritingLanguage(value: unknown): value is WritingLanguage {
    return value === "en" || value === "ja" || value === "zh";
}

export function getWritingLanguage(): WritingLanguage {
    try {
        const stored = window.localStorage.getItem(LANGUAGE_KEY);
        return isWritingLanguage(stored) ? stored : DEFAULT_WRITING_LANGUAGE;
    } catch {
        return DEFAULT_WRITING_LANGUAGE;
    }
}

export function setWritingLanguage(language: WritingLanguage) {
    try {
        window.localStorage.setItem(LANGUAGE_KEY, language);
    } catch {
        // Storage can be blocked (private mode); the choice then lasts only for this page.
    }
}
