import axios from "axios";
import { authApis, endpoints } from "../api";
import { prepareAudioForUpload } from "./audio";
import { pickBlankIndexes } from "./cloze";

export const MAX_DURATION_SEC = 300;
export const MAX_FILE_MB = 25;
export const ACCEPTED_EXTENSIONS = ["mp3", "wav", "m4a", "ogg", "webm", "mp4"];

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

/** One row of the history list: a previously analysed exercise plus the learner's latest attempt. */
export type ListeningHistoryItem = {
    id: number;
    title: string;
    languageCode: string;
    durationSec: number;
    blankRatio: number;
    createdAt: string;
    sentenceCount: number;
    attemptCount: number;
    lastScore: number | null;
    lastTotalBlanks: number | null;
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

export function listeningErrorMessage(err: unknown): string {
    if (axios.isAxiosError(err)) {
        if (err.response?.status === 401) return "Chưa đăng nhập hoặc phiên đã hết hạn.";
        if (err.response?.status === 429) return "Bạn đã dùng hết lượt phân tích hôm nay. Hãy quay lại vào ngày mai.";
        const apiError = (err.response?.data as ApiResult<unknown> | undefined)?.error?.message;
        return apiError || err.message;
    }
    return err instanceof Error ? err.message : "Có lỗi xảy ra.";
}

/** True khi lỗi là do người dùng chủ động huỷ (axios cancel hoặc AbortError). */
export function isAnalyzeCancelled(err: unknown): boolean {
    return axios.isCancel(err) || (err instanceof DOMException && err.name === "AbortError");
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

/** Re-picks blanks for every sentence. Used by "re-roll" on the review screen. */
export function applyBlanks(
    sentences: ListeningSentence[],
    options: { ratio: number; seed: number; preferContentWords: boolean; languageCode?: string },
): ListeningSentence[] {
    return sentences.map((sentence) => ({
        ...sentence,
        blankIndexes: pickBlankIndexes(sentence.text, {
            ratio: options.ratio,
            seed: options.seed + sentence.order,
            preferContentWords: options.preferContentWords,
            languageCode: options.languageCode,
        }),
    }));
}

export async function analyzeAudio(input: AnalyzeInput, signal?: AbortSignal): Promise<ListeningExercise> {
    const audio = await prepareAudioForUpload(input.file);
    // Bước chuyển WAV chạy local, không huỷ được giữa chừng nên kiểm tra lại ngay sau đó.
    if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
    const form = new FormData();
    form.append("file", audio, audio.name);
    form.append("title", input.title);
    form.append("languageCode", input.languageCode);
    form.append("durationSec", String(Math.max(1, Math.ceil(input.durationSec))));
    form.append("blankRatio", String(input.blankRatio));
    form.append("preferContentWords", String(input.preferContentWords));

    // authApis() mặc định gửi JSON; phải ghi đè để axios giữ nguyên FormData (BE yêu cầu multipart/form-data).
    const response = await authApis().post<ApiResult<ListeningExercise>>(endpoints.createListeningExercise, form, {
        headers: { "Content-Type": "multipart/form-data" },
        signal,
    });
    if (!response.data?.isSuccess || !response.data.value) {
        throw new Error(response.data?.error?.message || "Không phân tích được audio.");
    }
    return response.data.value;
}

/** Persists the edits made on the review screen (fixed transcript text, toggled blanks). */
export async function saveExercise(exercise: ListeningExercise): Promise<void> {
    await authApis().put(endpoints.updateListeningExercise(exercise.id), {
        title: exercise.title,
        sentences: exercise.sentences.map(({ id, text, blankIndexes }) => ({ id, text, blankIndexes })),
    });
}

/** Exercises the current user has uploaded and analysed, newest first. */
export async function fetchHistory(signal?: AbortSignal): Promise<ListeningHistoryItem[]> {
    const response = await authApis().get<ApiResult<ListeningHistoryItem[]>>(endpoints.getListeningExercises, { signal });
    if (!response.data?.isSuccess || !response.data.value) {
        throw new Error(response.data?.error?.message || "Không tải được lịch sử.");
    }
    return response.data.value;
}

/** Loads one saved exercise (with sentences and blank positions) so the learner can practise it again. */
export async function fetchExercise(exerciseId: number): Promise<ListeningExercise> {
    const response = await authApis().get<ApiResult<ListeningExercise>>(endpoints.getListeningExercise(exerciseId));
    if (!response.data?.isSuccess || !response.data.value) {
        throw new Error(response.data?.error?.message || "Không tải được bài nghe.");
    }
    return response.data.value;
}

export async function submitAttempt(exerciseId: number, score: number, totalBlanks: number): Promise<void> {
    await authApis().post(endpoints.submitListeningAttempt(exerciseId), { score, totalBlanks });
}
