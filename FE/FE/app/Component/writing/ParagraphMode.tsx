"use client";

import { History, Loader2, RefreshCw, Sparkles } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { fillTemplate } from "../../../lib/listening/cloze";
import { countWritten } from "../../../lib/writing/grade";
import { getParagraphLimits } from "../../../lib/writing/limits";
import type { WritingLanguage, WritingLevel } from "../../../lib/writing/preferences";
import {
    fetchParagraphSubmission,
    formatWritingDate,
    getParagraphTopic,
    getParagraphUsage,
    getWritingErrorStatus,
    submitParagraph,
    writingErrorMessage,
    type IssueCategory,
    type ParagraphFeedback,
    type ParagraphHistoryDetail,
    type ParagraphTopic,
    type ParagraphUsage,
} from "../../../lib/writing/service";
import { useLanguage } from "../../Context/LanguageContext";
import GradingOverlay from "./GradingOverlay";
import HighlightedEssay from "./HighlightedEssay";
import ParagraphFeedbackView from "./ParagraphFeedbackView";
import WritingHistoryPanel from "./WritingHistoryPanel";

type TopicState =
    | { status: "loading" }
    | { status: "ready"; topic: ParagraphTopic }
    | { status: "error"; message: string };

type Props = {
    writingLanguage: WritingLanguage;
    level: WritingLevel;
};

/** Free-form writing: the paragraph is graded by AI, limited to a few submissions per day. */
export default function ParagraphMode({ writingLanguage, level }: Props) {
    const { t, language } = useLanguage();
    const text = t.writing;

    const [topicState, setTopicState] = useState<TopicState>({ status: "loading" });
    const [value, setValue] = useState("");
    // The text that was actually graded (trimmed), which the highlights are positioned against.
    const [essay, setEssay] = useState("");
    const [error, setError] = useState("");
    const [grading, setGrading] = useState(false);
    const [feedback, setFeedback] = useState<ParagraphFeedback | null>(null);
    const [historyOpen, setHistoryOpen] = useState(false);
    // A past submission opened from the history; replaces the writing screen until closed.
    const [viewing, setViewing] = useState<ParagraphHistoryDetail | null>(null);
    // Stays null until the backend has told us; a failed lookup just hides the badge.
    const [usage, setUsage] = useState<ParagraphUsage | null>(null);
    // Only the newest topic request may update the screen.
    const topicRequest = useRef(0);

    const limits = getParagraphLimits(level, writingLanguage);
    const unit = limits.unit === "words" ? text.unitWords : text.unitChars;
    const length = countWritten(value, writingLanguage);
    const quotaExhausted = usage !== null && usage.used >= usage.limit;
    const topic = topicState.status === "ready" ? topicState.topic : null;
    const topicTitle = topic ? (language === "vi" ? topic.topicVietNamese : topic.topicEnglish) : "";

    const fetchTopic = useCallback(() => {
        const request = ++topicRequest.current;
        getParagraphTopic(writingLanguage, level).then(
            (next) => {
                if (request === topicRequest.current) setTopicState({ status: "ready", topic: next });
            },
            (err) => {
                if (request === topicRequest.current) setTopicState({ status: "error", message: writingErrorMessage(err) });
            },
        );
    }, [writingLanguage, level]);

    useEffect(() => {
        fetchTopic();
    }, [fetchTopic]);

    useEffect(() => {
        let cancelled = false;
        getParagraphUsage()
            .then((result) => {
                if (!cancelled) setUsage(result);
            })
            .catch(() => undefined);
        return () => {
            cancelled = true;
        };
    }, []);

    function reloadTopic() {
        setTopicState({ status: "loading" });
        fetchTopic();
    }

    async function handleSubmit() {
        if (!topic) return;
        if (length === 0) return setError(text.errParaEmpty);
        if (length < limits.min) return setError(fillTemplate(text.errParaShort, { min: limits.min, unit }));
        if (length > limits.max) return setError(fillTemplate(text.errParaLong, { max: limits.max, unit }));
        if (usage && quotaExhausted) return setError(fillTemplate(text.errQuota, { limit: usage.limit }));

        setError("");
        setGrading(true);
        try {
            const trimmed = value.trim();
            const result = await submitParagraph({
                topicId: topic.topicId,
                text: trimmed,
                language: writingLanguage,
                uiLanguage: language,
            });
            setEssay(trimmed);
            setFeedback(result.feedback);
            setUsage(result.usage);
        } catch (err) {
            const status = getWritingErrorStatus(err);
            if (status === 429) {
                // The server is the source of truth for the quota; refresh the badge from it.
                getParagraphUsage().then(setUsage).catch(() => undefined);
                setError(usage ? fillTemplate(text.errQuota, { limit: usage.limit }) : writingErrorMessage(err));
            } else if (status === 503) {
                setError(text.errAiBusy);
            } else {
                setError(writingErrorMessage(err));
            }
        } finally {
            setGrading(false);
        }
    }

    function handleWriteAnother() {
        setFeedback(null);
        setValue("");
        setEssay("");
        setError("");
        reloadTopic();
    }

    async function handleOpenFromHistory(submissionId: number) {
        const detail = await fetchParagraphSubmission(submissionId);
        setViewing(detail);
        setHistoryOpen(false);
    }

    const categoryLabel: Record<IssueCategory, string> = {
        grammar: text.issueGrammar,
        vocabulary: text.issueVocabulary,
        spelling: text.issueSpelling,
        style: text.issueStyle,
    };

    const historyPanel = (
        <WritingHistoryPanel open={historyOpen} onClose={() => setHistoryOpen(false)} onSelect={handleOpenFromHistory} />
    );

    // A past submission opened from the history: read-only, no quota used.
    if (viewing) {
        const pastTitle = language === "vi" ? viewing.topicVietNamese : viewing.topicEnglish;
        return (
            <div className="space-y-4 rounded-xl border border-indigo-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                {historyPanel}
                <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                        <p className="text-sm text-gray-500 dark:text-slate-400">
                            {fillTemplate(text.historyViewing, { date: formatWritingDate(viewing.submissionDate) })}
                        </p>
                        <p className="mt-1 text-xl font-medium text-gray-900 dark:text-slate-100">{pastTitle}</p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setHistoryOpen(true)}
                        className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-gray-300 px-3 text-sm text-gray-700 hover:bg-gray-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                        <History size={16} /> {text.historyButton}
                    </button>
                </div>
                <div>
                    <p className="mb-1 text-sm text-gray-500 dark:text-slate-400">{text.essayTitle}</p>
                    <HighlightedEssay
                        text={viewing.content}
                        issues={viewing.feedback.issues}
                        categoryLabel={categoryLabel}
                        hint={text.highlightHint}
                    />
                </div>
                <div className="border-t border-gray-200 pt-4 dark:border-slate-700">
                    <ParagraphFeedbackView feedback={viewing.feedback} />
                </div>
                <div className="flex justify-end">
                    <button
                        type="button"
                        onClick={() => setViewing(null)}
                        className="inline-flex min-h-11 items-center rounded-lg bg-indigo-600 px-5 text-sm font-medium text-white hover:bg-indigo-700"
                    >
                        {text.historyBack}
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-4 rounded-xl border border-indigo-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            {historyPanel}
            {grading && <GradingOverlay />}
            <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                    <p className="text-sm text-gray-500 dark:text-slate-400">{text.topicLabel}</p>
                    {topicState.status === "loading" && (
                        <p className="mt-1 flex items-center gap-2 text-gray-500 dark:text-slate-400">
                            <Loader2 className="animate-spin" size={16} /> {text.topicLoading}
                        </p>
                    )}
                    {topicState.status === "error" && (
                        <div className="mt-1 flex flex-wrap items-center gap-3">
                            <p role="alert" className="text-sm text-red-600 dark:text-red-400">{topicState.message}</p>
                            <button
                                type="button"
                                onClick={reloadTopic}
                                className="rounded-lg border border-gray-300 px-3 py-1 text-sm text-gray-700 hover:bg-gray-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                {text.retryLoad}
                            </button>
                        </div>
                    )}
                    {topic && <p className="mt-1 text-xl font-medium text-gray-900 dark:text-slate-100">{topicTitle}</p>}
                </div>
                <div className="flex flex-col items-end gap-2">
                    <button
                        type="button"
                        onClick={() => setHistoryOpen(true)}
                        disabled={grading}
                        className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-gray-300 px-3 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                        <History size={16} /> {text.historyButton}
                    </button>
                    {usage && (
                        <span className="rounded-lg bg-indigo-50 px-3 py-1 text-sm text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                            {fillTemplate(text.quotaLabel, { used: usage.used, limit: usage.limit })}
                        </span>
                    )}
                    {!feedback && (
                        <button
                            type="button"
                            onClick={reloadTopic}
                            disabled={grading || topicState.status === "loading"}
                            className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-indigo-600 disabled:opacity-50 dark:text-slate-400 dark:hover:text-indigo-300"
                        >
                            <RefreshCw size={14} /> {text.newTopic}
                        </button>
                    )}
                </div>
            </div>

            {feedback ? (
                <div>
                    <p className="mb-1 text-sm text-gray-500 dark:text-slate-400">{text.essayTitle}</p>
                    <HighlightedEssay
                        text={essay}
                        issues={feedback.issues}
                        categoryLabel={categoryLabel}
                        hint={text.highlightHint}
                    />
                </div>
            ) : (
                <div>
                    <textarea
                        rows={7}
                        value={value}
                        readOnly={grading}
                        autoComplete="off"
                        aria-label={text.paragraphLabel}
                        placeholder={text.paragraphPlaceholder}
                        onChange={(event) => {
                            setValue(event.target.value);
                            setError("");
                        }}
                        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-base text-gray-900 outline-none focus:ring-2 focus:ring-indigo-500 read-only:bg-gray-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:read-only:bg-slate-800/60"
                    />
                    <div className="mt-1 flex flex-wrap justify-between gap-2 text-xs text-gray-400 dark:text-slate-500">
                        <span className={length > limits.max ? "text-red-600 dark:text-red-400" : undefined}>
                            {fillTemplate(text.wordCount, { count: length, max: limits.max, unit })}
                        </span>
                        <span>
                            {fillTemplate(text.wordRange, { min: limits.min, max: limits.max, unit })} · {text.quotaHint}
                        </span>
                    </div>
                </div>
            )}

            <div className="min-h-5 text-sm" aria-live="polite">
                {error && <p role="alert" className="text-red-600 dark:text-red-400">{error}</p>}
            </div>

            {feedback ? (
                <div className="space-y-4 border-t border-gray-200 pt-4 dark:border-slate-700">
                    <ParagraphFeedbackView feedback={feedback} />

                    <div className="flex justify-end">
                        <button
                            type="button"
                            onClick={handleWriteAnother}
                            className="inline-flex min-h-11 items-center rounded-lg bg-indigo-600 px-5 text-sm font-medium text-white hover:bg-indigo-700"
                        >
                            {text.writeAnother}
                        </button>
                    </div>
                </div>
            ) : (
                <div className="flex justify-end">
                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={grading || !topic}
                        className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-indigo-600 px-5 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {grading ? <Loader2 className="animate-spin" size={16} /> : <Sparkles size={16} />}
                        {grading ? text.grading : text.submit}
                    </button>
                </div>
            )}
        </div>
    );
}
