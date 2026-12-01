import axios from "axios";
import { authApis, endpoints } from "../api";
import { countWords } from "./grade";
import type { WritingLanguage, WritingLevel } from "./preferences";

export const PARAGRAPH_DAILY_LIMIT = 3;
export const PARAGRAPH_MIN_WORDS = 10;
export const PARAGRAPH_MAX_WORDS = 150;

/**
 * Sentences come from the backend (GET /writing/sentence). Paragraph grading has no backend yet: while
 * NEXT_PUBLIC_WRITING_MOCK is not "false" it is graded locally with a few simple rules.
 */
export const USE_PARAGRAPH_MOCK = process.env.NEXT_PUBLIC_WRITING_MOCK !== "false";

export type SentenceMode = "order" | "translate";

export type WritingSentence = {
    id: number;
    /** The Vietnamese sentence, shown as the exercise prompt. */
    prompt: string;
    /** Accepted answers in the language being practised. The first one is the canonical answer. */
    answers: string[];
    /** The language being practised, so answers are split into words the right way. */
    language: WritingLanguage;
};

/** One row of GET /writing/sentence. */
type SentenceDto = {
    writingId: number;
    prompt: string;
    sentence: string;
};

export type IssueCategory = "grammar" | "vocabulary" | "spelling" | "style";

export type WritingIssue = {
    category: IssueCategory;
    original: string;
    suggestion: string;
    explanation: string;
};

export type ParagraphFeedback = {
    /** 0-10 */
    overallScore: number;
    criteria: { grammar: number; vocabulary: number; coherence: number; task: number };
    issues: WritingIssue[];
    rewritten: string;
};

export type ParagraphUsage = {
    used: number;
    limit: number;
};

export type SubmitParagraphInput = {
    text: string;
    topic: string;
    /** The learner's UI language, so the explanations come back in a language they read. */
    uiLanguage: string;
};

export type SubmitParagraphResult = {
    feedback: ParagraphFeedback;
    usage: ParagraphUsage;
};

type ApiResult<T> = {
    isSuccess: boolean;
    value?: T;
    error?: { code?: string; message?: string };
};

type MockRule = {
    pattern: RegExp;
    category: IssueCategory;
    suggestion: string;
    explanation: { vi: string; en: string };
};

// Deliberately tiny: it only exists so the feedback screen has something real-looking to show.
const MOCK_RULES: MockRule[] = [
    {
        pattern: /\bI go\b/g,
        category: "grammar",
        suggestion: "I went",
        explanation: { vi: "Hành động đã xảy ra nên dùng thì quá khứ đơn.", en: "The action already happened, so use the simple past." },
    },
    {
        pattern: /\band buy\b/g,
        category: "grammar",
        suggestion: "and bought",
        explanation: { vi: "Động từ cần ở quá khứ để khớp với phần còn lại của câu.", en: "The verb must be in the past to match the rest of the sentence." },
    },
    {
        pattern: /\bfruits was\b/gi,
        category: "grammar",
        suggestion: "fruits were",
        explanation: { vi: "Danh từ số nhiều đi với \"were\".", en: "A plural noun takes \"were\"." },
    },
    {
        pattern: /\bmany fruit\b/gi,
        category: "vocabulary",
        suggestion: "a lot of fruit",
        explanation: { vi: "\"Fruit\" thường không đếm được, nên dùng \"a lot of\".", en: "\"Fruit\" is usually uncountable, so use \"a lot of\"." },
    },
    ...(["dont", "cant", "wont"] as const).map(
        (word): MockRule => ({
            pattern: new RegExp(`\\b${word}\\b`, "gi"),
            category: "spelling",
            suggestion: `${word.slice(0, -1)}'t`,
            explanation: { vi: "Thiếu dấu nháy đơn trong dạng viết tắt.", en: "The contraction is missing its apostrophe." },
        }),
    ),
];

const MOCK_USAGE_KEY = "writing-paragraph-usage";

function todayKey(): string {
    return new Date().toISOString().slice(0, 10);
}

function readMockUsed(): number {
    if (typeof window === "undefined") return 0;
    try {
        const stored = JSON.parse(window.localStorage.getItem(MOCK_USAGE_KEY) ?? "null") as { day: string; used: number } | null;
        return stored && stored.day === todayKey() ? stored.used : 0;
    } catch {
        return 0;
    }
}

function writeMockUsed(used: number) {
    window.localStorage.setItem(MOCK_USAGE_KEY, JSON.stringify({ day: todayKey(), used }));
}

function clampScore(value: number): number {
    return Math.round(Math.min(10, Math.max(0, value)) * 10) / 10;
}

function mockFeedback(input: SubmitParagraphInput): ParagraphFeedback {
    const language = input.uiLanguage === "vi" ? "vi" : "en";
    const issues: WritingIssue[] = [];
    let rewritten = input.text.trim();

    for (const rule of MOCK_RULES) {
        for (const match of input.text.matchAll(rule.pattern)) {
            issues.push({
                category: rule.category,
                original: match[0],
                suggestion: rule.suggestion,
                explanation: rule.explanation[language],
            });
        }
        rewritten = rewritten.replace(rule.pattern, rule.suggestion);
    }

    const words = countWords(input.text);
    const sentences = input.text.split(/[.!?]+/).filter((part) => part.trim()).length;
    const count = (category: IssueCategory) => issues.filter((issue) => issue.category === category).length;

    const grammar = clampScore(9.5 - count("grammar") * 1.5 - count("spelling"));
    const vocabulary = clampScore(6 + Math.min(3, new Set(input.text.toLowerCase().split(/\W+/)).size / Math.max(words, 1) * 3) - count("vocabulary"));
    const coherence = clampScore(5 + Math.min(4, sentences));
    const task = clampScore(words >= 30 ? 9 : 7);
    const overallScore = clampScore((grammar + vocabulary + coherence + task) / 4);

    return { overallScore, criteria: { grammar, vocabulary, coherence, task }, issues, rewritten };
}

export function writingErrorMessage(err: unknown): string {
    if (axios.isAxiosError(err)) {
        if (err.response?.status === 401) return "Chưa đăng nhập hoặc phiên đã hết hạn.";
        if (err.response?.status === 429) return "Bạn đã dùng hết lượt chấm hôm nay. Hãy quay lại vào ngày mai.";
        const apiError = (err.response?.data as ApiResult<unknown> | undefined)?.error?.message;
        return apiError || err.message;
    }
    return err instanceof Error ? err.message : "Có lỗi xảy ra.";
}

/** A random sentence may come back twice in one session; ask again this many times before accepting a repeat. */
const DUPLICATE_RETRIES = 2;

async function fetchSentence(language: WritingLanguage, level: WritingLevel): Promise<WritingSentence> {
    const response = await authApis().get<ApiResult<SentenceDto>>(endpoints.getWritingSentence, {
        params: { language, level },
    });
    const dto = response.data?.value;
    if (!response.data?.isSuccess || !dto) {
        throw new Error(response.data?.error?.message || "Không tải được câu.");
    }
    return { id: dto.writingId, prompt: dto.prompt, answers: [dto.sentence], language };
}

/** Fetches one random sentence of `level`, avoiding the ids already shown in this session where possible. */
export async function getSentence(
    language: WritingLanguage,
    level: WritingLevel,
    seenIds: readonly number[] = [],
): Promise<WritingSentence> {
    let sentence = await fetchSentence(language, level);
    for (let attempt = 0; attempt < DUPLICATE_RETRIES && seenIds.includes(sentence.id); attempt++) {
        sentence = await fetchSentence(language, level);
    }
    return sentence;
}

export async function getParagraphUsage(): Promise<ParagraphUsage> {
    if (USE_PARAGRAPH_MOCK) return { used: readMockUsed(), limit: PARAGRAPH_DAILY_LIMIT };

    const response = await authApis().get<ApiResult<ParagraphUsage>>(endpoints.getWritingParagraphUsage);
    if (!response.data?.isSuccess || !response.data.value) {
        throw new Error(response.data?.error?.message || "Không tải được số lượt chấm.");
    }
    return response.data.value;
}

/** Sends a paragraph to be graded. The backend answers 429 once the daily limit is used up. */
export async function submitParagraph(input: SubmitParagraphInput): Promise<SubmitParagraphResult> {
    if (USE_PARAGRAPH_MOCK) {
        await new Promise((resolve) => setTimeout(resolve, 1500));
        const used = readMockUsed();
        if (used >= PARAGRAPH_DAILY_LIMIT) throw new Error("Bạn đã dùng hết lượt chấm hôm nay. Hãy quay lại vào ngày mai.");
        writeMockUsed(used + 1);
        return { feedback: mockFeedback(input), usage: { used: used + 1, limit: PARAGRAPH_DAILY_LIMIT } };
    }

    const response = await authApis().post<ApiResult<SubmitParagraphResult>>(endpoints.submitWritingParagraph, input);
    if (!response.data?.isSuccess || !response.data.value) {
        throw new Error(response.data?.error?.message || "Không chấm được bài viết.");
    }
    return response.data.value;
}
