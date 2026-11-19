import axios from "axios";
import { authApis, endpoints } from "../api";
import { countWords } from "./grade";

export const PARAGRAPH_DAILY_LIMIT = 3;
export const PARAGRAPH_MIN_WORDS = 10;
export const PARAGRAPH_MAX_WORDS = 150;
export const SENTENCES_PER_SESSION = 10;

/**
 * The backend for this feature is not built yet. While NEXT_PUBLIC_WRITING_MOCK is not "false" the
 * service below serves a built-in sentence bank and grades paragraphs with a few simple rules, so
 * the UI can be used end to end.
 */
export const USE_MOCK = process.env.NEXT_PUBLIC_WRITING_MOCK !== "false";

export type SentenceMode = "order" | "translate";

export type WritingSentence = {
    id: number;
    /** The sentence in the learner's own language, shown as the exercise prompt. */
    prompt: string;
    /** Accepted answers in the language being practised. The first one is the canonical answer. */
    answers: string[];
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

type MockSentence = { id: number; prompt: { vi: string; en: string }; answers: string[] };

const MOCK_SENTENCES: MockSentence[] = [
    {
        id: 1,
        prompt: { vi: "Tôi muốn gọi một ly cà phê.", en: "I would like to order a coffee." },
        answers: ["I would like to order a coffee.", "I'd like to order a coffee."],
    },
    {
        id: 2,
        prompt: { vi: "Hôm qua tôi đã đi chợ cùng mẹ.", en: "Yesterday I went to the market with my mother." },
        answers: ["Yesterday I went to the market with my mother.", "Yesterday I went to the market with my mom."],
    },
    {
        id: 3,
        prompt: { vi: "Nhà ga nằm cách đây khoảng hai cây số.", en: "The station is about two kilometers from here." },
        answers: ["The station is about two kilometers away from here.", "The station is about two kilometers from here."],
    },
    {
        id: 4,
        prompt: { vi: "Bạn có thể chỉ cho tôi đường đến bảo tàng không?", en: "Could you show me the way to the museum?" },
        answers: [
            "Could you show me the way to the museum?",
            "Can you show me the way to the museum?",
            "Could you tell me how to get to the museum?",
        ],
    },
    {
        id: 5,
        prompt: { vi: "Trời bắt đầu mưa nên chúng tôi ở lại trong nhà.", en: "It started to rain, so we stayed inside." },
        answers: ["It started to rain, so we stayed inside.", "It started raining, so we stayed inside."],
    },
    {
        id: 6,
        prompt: { vi: "Cô ấy đã học tiếng Nhật được hai năm rồi.", en: "She has been studying Japanese for two years." },
        answers: ["She has been studying Japanese for two years.", "She has studied Japanese for two years."],
    },
    {
        id: 7,
        prompt: { vi: "Tôi quên mang ô nên bị ướt hết.", en: "I forgot my umbrella, so I got soaked." },
        answers: ["I forgot to bring an umbrella, so I got soaked.", "I forgot my umbrella, so I got completely wet."],
    },
    {
        id: 8,
        prompt: { vi: "Tối nay chúng ta ăn tối ở đâu?", en: "Where are we eating dinner tonight?" },
        answers: [
            "Where are we eating dinner tonight?",
            "Where are we having dinner tonight?",
            "Where shall we have dinner tonight?",
        ],
    },
    {
        id: 9,
        prompt: { vi: "Anh ấy luôn đến văn phòng sớm hơn mọi người.", en: "He always arrives at the office before everyone else." },
        answers: ["He always arrives at the office earlier than everyone else.", "He always gets to the office earlier than everyone else."],
    },
    {
        id: 10,
        prompt: { vi: "Bạn làm ơn nói chậm hơn một chút được không?", en: "Could you please speak a little more slowly?" },
        answers: [
            "Could you please speak a little more slowly?",
            "Could you speak more slowly, please?",
            "Can you speak a bit slower, please?",
        ],
    },
];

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

/** Fetches one practice session of sentences. Their prompts come back in `uiLanguage`. */
export async function getSentences(mode: SentenceMode, uiLanguage: string): Promise<WritingSentence[]> {
    if (USE_MOCK) {
        await new Promise((resolve) => setTimeout(resolve, 400));
        const language = uiLanguage === "vi" ? "vi" : "en";
        return [...MOCK_SENTENCES]
            .sort(() => Math.random() - 0.5)
            .slice(0, SENTENCES_PER_SESSION)
            .map((sentence) => ({ id: sentence.id, prompt: sentence.prompt[language], answers: sentence.answers }));
    }

    const response = await authApis().get<ApiResult<WritingSentence[]>>(endpoints.getWritingSentences, {
        params: { mode, count: SENTENCES_PER_SESSION, promptLanguage: uiLanguage },
    });
    if (!response.data?.isSuccess || !response.data.value) {
        throw new Error(response.data?.error?.message || "Không tải được danh sách câu.");
    }
    return response.data.value;
}

export async function getParagraphUsage(): Promise<ParagraphUsage> {
    if (USE_MOCK) return { used: readMockUsed(), limit: PARAGRAPH_DAILY_LIMIT };

    const response = await authApis().get<ApiResult<ParagraphUsage>>(endpoints.getWritingParagraphUsage);
    if (!response.data?.isSuccess || !response.data.value) {
        throw new Error(response.data?.error?.message || "Không tải được số lượt chấm.");
    }
    return response.data.value;
}

/** Sends a paragraph to be graded. The backend answers 429 once the daily limit is used up. */
export async function submitParagraph(input: SubmitParagraphInput): Promise<SubmitParagraphResult> {
    if (USE_MOCK) {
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
