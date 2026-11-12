import axios from "axios";
import { authApis, endpoints } from "../api";
import { pickBlankIndexes, tokenize } from "./cloze";

export const MAX_DURATION_SEC = 300;
export const MAX_FILE_MB = 25;
export const ACCEPTED_EXTENSIONS = ["mp3", "wav", "m4a", "ogg", "webm"];

/**
 * The backend for this feature is not built yet. While NEXT_PUBLIC_LISTENING_MOCK is not "false" the
 * service below fakes the Whisper analysis with a built-in sample transcript so the UI can be used.
 */
export const USE_MOCK = process.env.NEXT_PUBLIC_LISTENING_MOCK !== "false";

export type ListeningSentence = {
    id: number;
    order: number;
    text: string;
    startSec: number;
    endSec: number;
    /** Indexes into tokenize(text) that the learner must fill in. */
    blankIndexes: number[];
};

export type ListeningExercise = {
    id: number;
    title: string;
    languageCode: string;
    audioUrl: string;
    durationSec: number;
    blankRatio: number;
    sentences: ListeningSentence[];
};

export type AnalyzeInput = {
    file: File;
    title: string;
    languageCode: string;
    durationSec: number;
    blankRatio: number;
    preferContentWords: boolean;
};

type ApiResult<T> = {
    isSuccess: boolean;
    value?: T;
    error?: { code?: string; message?: string };
};

const MOCK_TRANSCRIPT = [
    "The weather in Tokyo is usually warm during the summer months.",
    "Many tourists visit the city to enjoy local food and culture.",
    "She decided to take a long walk along the river.",
    "The train was crowded, but everyone stayed calm and polite.",
    "After lunch, we explored a quiet temple near the station.",
    "He bought a small gift for his sister before leaving.",
    "It started to rain, so we waited inside a tiny café.",
    "The best part of the trip was meeting friendly people.",
];

export function listeningErrorMessage(err: unknown): string {
    if (axios.isAxiosError(err)) {
        if (err.response?.status === 401) return "Chưa đăng nhập hoặc phiên đã hết hạn.";
        if (err.response?.status === 429) return "Bạn đã dùng hết lượt phân tích hôm nay. Hãy quay lại vào ngày mai.";
        const apiError = (err.response?.data as ApiResult<unknown> | undefined)?.error?.message;
        return apiError || err.message;
    }
    return err instanceof Error ? err.message : "Có lỗi xảy ra.";
}

export function readAudioDuration(file: File): Promise<number> {
    return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const audio = new Audio();
        const cleanup = () => URL.revokeObjectURL(url);
        audio.preload = "metadata";
        audio.onloadedmetadata = () => {
            const duration = audio.duration;
            cleanup();
            if (Number.isFinite(duration)) resolve(duration);
            else reject(new Error("Không đọc được thời lượng file."));
        };
        audio.onerror = () => {
            cleanup();
            reject(new Error("Không đọc được file audio này."));
        };
        audio.src = url;
    });
}

/** Re-picks blanks for every sentence. Used by "re-roll" and by the mock analysis. */
export function applyBlanks(
    sentences: ListeningSentence[],
    options: { ratio: number; seed: number; preferContentWords: boolean },
): ListeningSentence[] {
    return sentences.map((sentence) => ({
        ...sentence,
        blankIndexes: pickBlankIndexes(sentence.text, {
            ratio: options.ratio,
            seed: options.seed + sentence.order,
            preferContentWords: options.preferContentWords,
        }),
    }));
}

function mockAnalyze(input: AnalyzeInput): ListeningExercise {
    const wordCounts = MOCK_TRANSCRIPT.map((text) => tokenize(text).length);
    const totalWords = wordCounts.reduce((sum, count) => sum + count, 0);
    let cursor = 0;
    const sentences: ListeningSentence[] = MOCK_TRANSCRIPT.map((text, index) => {
        const length = (wordCounts[index] / totalWords) * input.durationSec;
        const sentence: ListeningSentence = {
            id: index + 1,
            order: index + 1,
            text,
            startSec: cursor,
            endSec: cursor + length,
            blankIndexes: [],
        };
        cursor += length;
        return sentence;
    });

    return {
        id: Date.now(),
        title: input.title,
        languageCode: input.languageCode,
        audioUrl: URL.createObjectURL(input.file),
        durationSec: input.durationSec,
        blankRatio: input.blankRatio,
        sentences: applyBlanks(sentences, {
            ratio: input.blankRatio,
            seed: 0,
            preferContentWords: input.preferContentWords,
        }),
    };
}

export async function analyzeAudio(input: AnalyzeInput): Promise<ListeningExercise> {
    if (USE_MOCK) {
        await new Promise((resolve) => setTimeout(resolve, 1400));
        return mockAnalyze(input);
    }

    const form = new FormData();
    form.append("file", input.file, input.file.name);
    form.append("title", input.title);
    form.append("languageCode", input.languageCode);
    form.append("blankRatio", String(input.blankRatio));
    form.append("preferContentWords", String(input.preferContentWords));

    const response = await authApis().post<ApiResult<ListeningExercise>>(endpoints.createListeningExercise, form);
    if (!response.data?.isSuccess || !response.data.value) {
        throw new Error(response.data?.error?.message || "Không phân tích được audio.");
    }
    return response.data.value;
}

/** Persists the edits made on the review screen (fixed transcript text, toggled blanks). */
export async function saveExercise(exercise: ListeningExercise): Promise<void> {
    if (USE_MOCK) return;
    await authApis().put(endpoints.updateListeningExercise(exercise.id), {
        title: exercise.title,
        sentences: exercise.sentences.map(({ id, text, blankIndexes }) => ({ id, text, blankIndexes })),
    });
}

export async function submitAttempt(exerciseId: number, score: number, totalBlanks: number): Promise<void> {
    if (USE_MOCK) return;
    await authApis().post(endpoints.submitListeningAttempt(exerciseId), { score, totalBlanks });
}
