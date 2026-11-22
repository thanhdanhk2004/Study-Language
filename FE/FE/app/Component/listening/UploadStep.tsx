"use client";

import { FileAudio, FolderOpen, Loader2, UploadCloud, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { fillTemplate, formatTime, pickBlankIndexes, tokenize, usesCharacterTokens } from "../../../lib/listening/cloze";
import {
    ACCEPTED_EXTENSIONS,
    MAX_DURATION_SEC,
    MAX_FILE_MB,
    analyzeAudio,
    isAnalyzeCancelled,
    listeningErrorMessage,
    readAudioDuration,
    type ListeningExercise,
} from "../../../lib/listening/service";
import { useLanguage } from "../../Context/LanguageContext";

// Sample sentence for the blank-ratio preview, one per audio language.
const SAMPLE_SENTENCES: Record<string, string> = {
    en: "The weather in Tokyo is usually warm during the summer months.",
    zh: "东京的夏天天气通常非常温暖，我们都很喜欢。",
    ja: "東京の夏は天気がいつもとても暖かいので、私たちはみんな好きです。",
};

const AUDIO_LANGUAGES = [
    { code: "en", label: "English" },
    { code: "zh", label: "Chinese" },
    { code: "ja", label: "Japanese" },
];

type UploadStepProps = {
    onAnalyzed: (exercise: ListeningExercise, preferContentWords: boolean, reviewFirst: boolean) => void;
};

function fileExtension(name: string): string {
    return name.split(".").pop()?.toLowerCase() ?? "";
}

function formatSize(bytes: number): string {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function UploadStep({ onAnalyzed }: UploadStepProps) {
    const { t } = useLanguage();
    const text = t.listening;
    const inputRef = useRef<HTMLInputElement>(null);
    const dialogRef = useRef<HTMLDivElement>(null);
    const cancelRef = useRef<HTMLButtonElement>(null);
    const abortRef = useRef<AbortController | null>(null);

    const [file, setFile] = useState<File | null>(null);
    const [durationSec, setDurationSec] = useState(0);
    const [title, setTitle] = useState("");
    const [languageCode, setLanguageCode] = useState("en");
    const [ratio, setRatio] = useState(50);
    const [preferContentWords, setPreferContentWords] = useState(true);
    // Off by default: reviewing shows the whole transcript, which defeats the point of a dictation.
    const [reviewFirst, setReviewFirst] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [isReading, setIsReading] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [error, setError] = useState("");

    // Huỷ request đang chạy nếu component bị gỡ (huỷ một request đã xong thì không có tác dụng).
    useEffect(() => () => abortRef.current?.abort(), []);

    // Khi đang phân tích: khoá cuộn, đưa focus vào popup và chặn Tab để không thao tác được phần phía sau.
    useEffect(() => {
        if (!isAnalyzing) return;
        const previouslyFocused = document.activeElement as HTMLElement | null;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        dialogRef.current?.focus();

        const keepFocus = (event: globalThis.KeyboardEvent) => {
            if (event.key === "Tab") {
                event.preventDefault();
                cancelRef.current?.focus();
            }
        };
        document.addEventListener("keydown", keepFocus);

        return () => {
            document.removeEventListener("keydown", keepFocus);
            document.body.style.overflow = previousOverflow;
            previouslyFocused?.focus();
        };
    }, [isAnalyzing]);

    const acceptedTypes = ACCEPTED_EXTENSIONS.map((ext) => ext.toUpperCase()).join(", ");

    const preview = useMemo(() => {
        const sample = SAMPLE_SENTENCES[languageCode] ?? SAMPLE_SENTENCES.en;
        const tokens = tokenize(sample, languageCode);
        const blanks = new Set(pickBlankIndexes(sample, { ratio, preferContentWords, languageCode }));
        return tokens.map((token, index) => ({ ...token, isBlank: blanks.has(index) }));
    }, [ratio, preferContentWords, languageCode]);

    async function selectFile(candidate: File | undefined) {
        if (!candidate) return;
        setError("");

        if (!ACCEPTED_EXTENSIONS.includes(fileExtension(candidate.name))) {
            setError(fillTemplate(text.errType, { types: acceptedTypes }));
            return;
        }
        if (candidate.size > MAX_FILE_MB * 1024 * 1024) {
            setError(fillTemplate(text.errSize, { mb: MAX_FILE_MB }));
            return;
        }

        setIsReading(true);
        try {
            const duration = await readAudioDuration(candidate);
            if (duration > MAX_DURATION_SEC) {
                setError(fillTemplate(text.errDuration, { minutes: MAX_DURATION_SEC / 60 }));
                return;
            }
            setFile(candidate);
            setDurationSec(duration);
            setTitle((current) => current || candidate.name.replace(/\.[^.]+$/, ""));
        } catch (err) {
            setError(listeningErrorMessage(err));
        } finally {
            setIsReading(false);
        }
    }

    function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
        void selectFile(event.target.files?.[0]);
        event.target.value = "";
    }

    function handleDrop(event: DragEvent<HTMLDivElement>) {
        event.preventDefault();
        setIsDragging(false);
        void selectFile(event.dataTransfer.files?.[0]);
    }

    function handleDropZoneKey(event: KeyboardEvent<HTMLDivElement>) {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            inputRef.current?.click();
        }
    }

    async function handleAnalyze() {
        if (!file) {
            setError(text.errNoFile);
            return;
        }
        if (!title.trim()) {
            setError(text.errNoTitle);
            return;
        }
        setError("");
        setIsAnalyzing(true);
        const controller = new AbortController();
        abortRef.current = controller;
        try {
            const exercise = await analyzeAudio(
                {
                    file,
                    title: title.trim(),
                    languageCode,
                    durationSec,
                    blankRatio: ratio,
                    preferContentWords,
                },
                controller.signal,
            );
            if (controller.signal.aborted) return; // đã huỷ trong lúc chờ, bỏ kết quả
            onAnalyzed(exercise, preferContentWords, reviewFirst);
        } catch (err) {
            if (controller.signal.aborted || isAnalyzeCancelled(err)) return; // người dùng huỷ nên không báo lỗi
            setError(listeningErrorMessage(err));
            setIsAnalyzing(false);
        }
    }

    function handleCancel() {
        abortRef.current?.abort();
        abortRef.current = null;
        setIsAnalyzing(false); // đóng popup ngay, không chờ request kết thúc
    }

    const ratioPresets = [
        { label: text.ratioEasy, value: 30 },
        { label: text.ratioMedium, value: 50 },
        { label: text.ratioHard, value: 70 },
    ];

    return (
        <div className="space-y-4">
            <div className="rounded-xl border border-indigo-200 bg-white p-4 space-y-3 dark:border-slate-800 dark:bg-slate-900">
                <div
                    role="button"
                    tabIndex={0}
                    onClick={() => inputRef.current?.click()}
                    onKeyDown={handleDropZoneKey}
                    onDragOver={(event) => {
                        event.preventDefault();
                        setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    className={`flex cursor-pointer flex-col items-center gap-1 rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                        isDragging
                            ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950"
                            : "border-gray-300 hover:bg-gray-50 dark:border-slate-700 dark:hover:bg-slate-800"
                    }`}
                >
                    {isReading ? (
                        <Loader2 className="animate-spin text-indigo-600" size={32} />
                    ) : (
                        <UploadCloud className="text-indigo-600 dark:text-indigo-400" size={32} />
                    )}
                    <p className="font-medium text-gray-900 dark:text-slate-100">{text.dropTitle}</p>
                    <p className="text-sm text-gray-500 dark:text-slate-400">
                        {fillTemplate(text.dropHint, {
                            types: acceptedTypes,
                            minutes: MAX_DURATION_SEC / 60,
                            mb: MAX_FILE_MB,
                        })}
                    </p>
                    <span className="mt-2 inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-700 dark:border-slate-700 dark:text-slate-200">
                        <FolderOpen size={16} /> {text.chooseFile}
                    </span>
                    <input
                        ref={inputRef}
                        type="file"
                        accept={`audio/*,${ACCEPTED_EXTENSIONS.map((ext) => `.${ext}`).join(",")}`}
                        onChange={handleInputChange}
                        className="hidden"
                    />
                </div>

                {file && (
                    <div className="flex items-center gap-3 rounded-lg bg-gray-50 px-3 py-2 dark:bg-slate-800">
                        <FileAudio className="shrink-0 text-gray-500 dark:text-slate-400" size={20} />
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm text-gray-900 dark:text-slate-100">{file.name}</p>
                            <p className="text-xs text-gray-500 dark:text-slate-400">
                                {formatTime(durationSec)} · {formatSize(file.size)}
                            </p>
                        </div>
                        <button
                            type="button"
                            aria-label={text.removeFile}
                            onClick={() => {
                                setFile(null);
                                setDurationSec(0);
                            }}
                            className="rounded p-1 text-gray-500 hover:bg-gray-200 dark:text-slate-400 dark:hover:bg-slate-700"
                        >
                            <X size={16} />
                        </button>
                    </div>
                )}
            </div>

            <div className="rounded-xl border border-indigo-200 bg-white p-4 space-y-4 dark:border-slate-800 dark:bg-slate-900">
                <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                        <label htmlFor="listening-title" className="mb-1 block text-sm font-medium text-gray-700 dark:text-slate-300">
                            {text.titleLabel}
                        </label>
                        <input
                            id="listening-title"
                            type="text"
                            value={title}
                            maxLength={100}
                            placeholder={text.titlePlaceholder}
                            onChange={(event) => setTitle(event.target.value)}
                            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                        />
                    </div>
                    <div>
                        <label htmlFor="listening-language" className="mb-1 block text-sm font-medium text-gray-700 dark:text-slate-300">
                            {text.audioLanguage}
                        </label>
                        <select
                            id="listening-language"
                            value={languageCode}
                            onChange={(event) => setLanguageCode(event.target.value)}
                            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                        >
                            {AUDIO_LANGUAGES.map((language) => (
                                <option key={language.code} value={language.code}>
                                    {language.label}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div>
                    <label htmlFor="listening-ratio" className="mb-1 block text-sm font-medium text-gray-700 dark:text-slate-300">
                        {text.ratioLabel}
                    </label>
                    <div className="flex items-center gap-3">
                        <input
                            id="listening-ratio"
                            type="range"
                            min={20}
                            max={80}
                            step={10}
                            value={ratio}
                            onChange={(event) => setRatio(Number(event.target.value))}
                            className="flex-1 accent-indigo-600"
                        />
                        <span className="w-12 text-right text-sm font-semibold text-gray-900 dark:text-slate-100">{ratio}%</span>
                    </div>
                    <div className="mt-2 flex gap-2">
                        {ratioPresets.map((preset) => (
                            <button
                                key={preset.value}
                                type="button"
                                aria-pressed={ratio === preset.value}
                                onClick={() => setRatio(preset.value)}
                                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                                    ratio === preset.value
                                        ? "border-indigo-600 bg-indigo-600 text-white"
                                        : "border-gray-300 text-gray-700 hover:bg-gray-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                                }`}
                            >
                                {preset.label} {preset.value}%
                            </button>
                        ))}
                    </div>
                </div>

                <div className="rounded-lg bg-gray-50 px-4 py-3 dark:bg-slate-800">
                    <p className="mb-1 text-xs text-gray-500 dark:text-slate-400">{text.previewLabel}</p>
                    <p className="text-base leading-9 text-gray-900 dark:text-slate-100" aria-live="polite">
                        {preview.map((token, index) => (
                            <span key={index}>
                                {token.prefix}
                                {token.isBlank ? (
                                    <span className="inline-block min-w-12 select-none border-b-2 border-gray-400 text-transparent dark:border-slate-500">
                                        {token.word}
                                    </span>
                                ) : (
                                    token.word
                                )}
                                {token.suffix}
                                {!usesCharacterTokens(languageCode) && " "}
                            </span>
                        ))}
                    </p>
                </div>

                <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-slate-300">
                    <input
                        type="checkbox"
                        checked={preferContentWords}
                        onChange={(event) => setPreferContentWords(event.target.checked)}
                        className="size-4 accent-indigo-600"
                    />
                    {text.preferContent}
                </label>

                <div>
                    <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-slate-300">
                        <input
                            type="checkbox"
                            checked={reviewFirst}
                            aria-describedby="listening-review-hint"
                            onChange={(event) => setReviewFirst(event.target.checked)}
                            className="size-4 accent-indigo-600"
                        />
                        {text.reviewFirst}
                    </label>
                    <p id="listening-review-hint" className="mt-1 ml-6 text-xs text-gray-500 dark:text-slate-400">
                        {text.reviewFirstHint}
                    </p>
                </div>

                {error && (
                    <div
                        role="alert"
                        className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
                    >
                        {error}
                    </div>
                )}

                <div className="flex justify-end">
                    <button
                        type="button"
                        onClick={handleAnalyze}
                        disabled={isAnalyzing || isReading}
                        className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-indigo-600 px-5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isAnalyzing && <Loader2 className="animate-spin" size={16} />}
                        {isAnalyzing ? text.analyzing : text.analyze}
                    </button>
                </div>
            </div>

            {isAnalyzing &&
                createPortal(
                    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
                        <div
                            ref={dialogRef}
                            role="alertdialog"
                            aria-modal="true"
                            aria-labelledby="listening-analyzing-title"
                            aria-describedby="listening-analyzing-hint"
                            tabIndex={-1}
                            className="w-full max-w-sm space-y-3 rounded-2xl border border-indigo-200 bg-white p-6 text-center shadow-xl outline-none dark:border-slate-700 dark:bg-slate-900"
                        >
                            <Loader2 className="mx-auto animate-spin text-indigo-600 dark:text-indigo-400" size={40} />
                            <h2 id="listening-analyzing-title" className="text-lg font-semibold text-gray-900 dark:text-slate-100">
                                {text.analyzingTitle}
                            </h2>
                            <p id="listening-analyzing-hint" className="text-sm text-gray-500 dark:text-slate-400">
                                {text.analyzingHint}
                            </p>
                            <button
                                ref={cancelRef}
                                type="button"
                                onClick={handleCancel}
                                className="mt-2 inline-flex min-h-10 items-center rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                {text.cancelAnalyze}
                            </button>
                        </div>
                    </div>,
                    document.body,
                )}
        </div>
    );
}
