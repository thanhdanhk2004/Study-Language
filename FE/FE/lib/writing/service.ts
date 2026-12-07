import axios from "axios";
import { authApis, endpoints } from "../api";
import type { WritingLanguage, WritingLevel } from "./preferences";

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

export type ParagraphCriteria = {
    grammar: number;
    vocabulary: number;
    coherence: number;
    cohesion: number;
    taskAchievement: number;
};

export type ParagraphFeedback = {
    /** 0-10 */
    overallScore: number;
    criteria: ParagraphCriteria;
    issues: WritingIssue[];
    rewritten: string;
};

export type ParagraphUsage = {
    used: number;
    limit: number;
};

/** The topic comes in both languages; the screen shows the one matching the UI language. */
export type ParagraphTopic = {
    topicId: number;
    topicVietNamese: string;
    topicEnglish: string;
};

export type SubmitParagraphInput = {
    topicId: number;
    text: string;
    /** The language being practised. */
    language: WritingLanguage;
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

/** HTTP status of a failed request, so the screen can react differently to 429 (quota) and 503 (AI busy). */
export function getWritingErrorStatus(err: unknown): number | undefined {
    return axios.isAxiosError(err) ? err.response?.status : undefined;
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

/** A random paragraph topic of `level`, preferring ones the learner has not written in this language yet. */
export async function getParagraphTopic(language: WritingLanguage, level: WritingLevel): Promise<ParagraphTopic> {
    const response = await authApis().get<ApiResult<ParagraphTopic>>(endpoints.getWritingParagraphTopic, {
        params: { language, level },
    });
    if (!response.data?.isSuccess || !response.data.value) {
        throw new Error(response.data?.error?.message || "Không tải được đề bài.");
    }
    return response.data.value;
}

export async function getParagraphUsage(): Promise<ParagraphUsage> {
    const response = await authApis().get<ApiResult<ParagraphUsage>>(endpoints.getWritingParagraphUsage);
    if (!response.data?.isSuccess || !response.data.value) {
        throw new Error(response.data?.error?.message || "Không tải được số lượt chấm.");
    }
    return response.data.value;
}

/** One row of the history list. */
export type ParagraphHistoryItem = {
    submissionId: number;
    topicVietNamese: string;
    topicEnglish: string;
    levelId: number;
    /** The language that was practised. */
    language: string;
    /** 0-10 */
    score: number;
    /** UTC timestamp, possibly without a zone suffix. */
    submissionDate: string;
};

/** A past submission with its stored grading. */
export type ParagraphHistoryDetail = {
    submissionId: number;
    topicVietNamese: string;
    topicEnglish: string;
    levelId: number;
    language: string;
    submissionDate: string;
    content: string;
    feedback: ParagraphFeedback;
};

export async function fetchParagraphHistory(signal?: AbortSignal): Promise<ParagraphHistoryItem[]> {
    const response = await authApis().get<ApiResult<ParagraphHistoryItem[]>>(endpoints.getWritingParagraphHistory, {
        signal,
    });
    if (!response.data?.isSuccess || !response.data.value) {
        throw new Error(response.data?.error?.message || "Không tải được lịch sử.");
    }
    return response.data.value;
}

export async function fetchParagraphSubmission(submissionId: number): Promise<ParagraphHistoryDetail> {
    const response = await authApis().get<ApiResult<ParagraphHistoryDetail>>(
        `${endpoints.getWritingParagraphHistory}/${submissionId}`,
    );
    if (!response.data?.isSuccess || !response.data.value) {
        throw new Error(response.data?.error?.message || "Không mở được bài viết.");
    }
    return response.data.value;
}

/** The API returns UTC timestamps without a zone suffix; without one the browser would read them as local time. */
export function formatWritingDate(value: string): string {
    const hasZone = /(Z|[+-]\d{2}:?\d{2})$/.test(value);
    return new Date(hasZone ? value : `${value}Z`).toLocaleDateString();
}

/**
 * Sends a paragraph to be graded. The backend answers 429 once the daily limit is used up and 503 when the
 * AI could not grade it (the grading is then not counted).
 */
export async function submitParagraph(input: SubmitParagraphInput): Promise<SubmitParagraphResult> {
    const response = await authApis().post<ApiResult<SubmitParagraphResult>>(endpoints.submitWritingParagraph, input);
    if (!response.data?.isSuccess || !response.data.value) {
        throw new Error(response.data?.error?.message || "Không chấm được bài viết.");
    }
    return response.data.value;
}
