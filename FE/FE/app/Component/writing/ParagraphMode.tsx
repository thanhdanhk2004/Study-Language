"use client";

import { Loader2, RefreshCw, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { fillTemplate } from "../../../lib/listening/cloze";
import { countWords } from "../../../lib/writing/grade";
import {
    getParagraphUsage,
    PARAGRAPH_MAX_WORDS,
    PARAGRAPH_MIN_WORDS,
    submitParagraph,
    writingErrorMessage,
    type IssueCategory,
    type ParagraphFeedback,
    type ParagraphUsage,
} from "../../../lib/writing/service";
import { useLanguage } from "../../Context/LanguageContext";

const CATEGORY_STYLES: Record<IssueCategory, string> = {
    grammar: "bg-red-50 text-red-800 dark:bg-red-950 dark:text-red-200",
    vocabulary: "bg-indigo-50 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200",
    spelling: "bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-200",
    style: "bg-gray-100 text-gray-800 dark:bg-slate-800 dark:text-slate-200",
};

/** Free-form writing: the paragraph is graded by AI, limited to a few submissions per day. */
export default function ParagraphMode() {
    const { t, language } = useLanguage();
    const text = t.writing;

    const [topicIndex, setTopicIndex] = useState(0);
    const [value, setValue] = useState("");
    const [error, setError] = useState("");
    const [grading, setGrading] = useState(false);
    const [feedback, setFeedback] = useState<ParagraphFeedback | null>(null);
    // Stays null until the backend has told us; a failed lookup just hides the badge.
    const [usage, setUsage] = useState<ParagraphUsage | null>(null);

    const topic = text.topics[topicIndex % text.topics.length];
    const words = countWords(value);
    const quotaExhausted = usage !== null && usage.used >= usage.limit;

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

    async function handleSubmit() {
        if (words === 0) return setError(text.errParaEmpty);
        if (words < PARAGRAPH_MIN_WORDS) return setError(fillTemplate(text.errParaShort, { min: PARAGRAPH_MIN_WORDS }));
        if (words > PARAGRAPH_MAX_WORDS) return setError(fillTemplate(text.errParaLong, { max: PARAGRAPH_MAX_WORDS }));
        if (quotaExhausted) return setError(fillTemplate(text.errQuota, { limit: usage.limit }));

        setError("");
        setGrading(true);
        try {
            const result = await submitParagraph({ text: value.trim(), topic, uiLanguage: language });
            setFeedback(result.feedback);
            setUsage(result.usage);
        } catch (err) {
            setError(writingErrorMessage(err));
        } finally {
            setGrading(false);
        }
    }

    function handleWriteAnother() {
        setFeedback(null);
        setValue("");
        setError("");
        setTopicIndex((current) => current + 1);
    }

    const criteria: Array<[string, number]> = feedback
        ? [
              [text.critGrammar, feedback.criteria.grammar],
              [text.critVocabulary, feedback.criteria.vocabulary],
              [text.critCoherence, feedback.criteria.coherence],
              [text.critTask, feedback.criteria.task],
          ]
        : [];
    const categoryLabel: Record<IssueCategory, string> = {
        grammar: text.issueGrammar,
        vocabulary: text.issueVocabulary,
        spelling: text.issueSpelling,
        style: text.issueStyle,
    };

    return (
        <div className="space-y-4 rounded-xl border border-indigo-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                    <p className="text-sm text-gray-500 dark:text-slate-400">{text.topicLabel}</p>
                    <p className="mt-1 text-xl font-medium text-gray-900 dark:text-slate-100">{topic}</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                    {usage && (
                        <span className="rounded-lg bg-indigo-50 px-3 py-1 text-sm text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                            {fillTemplate(text.quotaLabel, { used: usage.used, limit: usage.limit })}
                        </span>
                    )}
                    {!feedback && (
                        <button
                            type="button"
                            onClick={() => setTopicIndex((current) => current + 1)}
                            className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-300"
                        >
                            <RefreshCw size={14} /> {text.newTopic}
                        </button>
                    )}
                </div>
            </div>

            <div>
                <textarea
                    rows={7}
                    value={value}
                    readOnly={feedback !== null || grading}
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
                    <span className={words > PARAGRAPH_MAX_WORDS ? "text-red-600 dark:text-red-400" : undefined}>
                        {fillTemplate(text.wordCount, { count: words, max: PARAGRAPH_MAX_WORDS })}
                    </span>
                    <span>{fillTemplate(text.wordRange, { min: PARAGRAPH_MIN_WORDS, max: PARAGRAPH_MAX_WORDS })} · {text.quotaHint}</span>
                </div>
            </div>

            <div className="min-h-5 text-sm" aria-live="polite">
                {error && <p role="alert" className="text-red-600 dark:text-red-400">{error}</p>}
            </div>

            {feedback ? (
                <div className="space-y-4 border-t border-gray-200 pt-4 dark:border-slate-700">
                    <div className="flex flex-wrap items-start gap-6">
                        <div className="min-w-20 text-center">
                            <p className="text-3xl font-semibold text-gray-900 dark:text-slate-100">{feedback.overallScore}</p>
                            <p className="text-xs text-gray-500 dark:text-slate-400">{text.overallScore}</p>
                        </div>
                        <div className="min-w-56 flex-1 space-y-2">
                            {criteria.map(([label, score]) => (
                                <div key={label} className="flex items-center gap-3 text-sm">
                                    <span className="w-24 shrink-0 text-gray-500 dark:text-slate-400">{label}</span>
                                    <div
                                        className="h-1.5 flex-1 rounded-full bg-gray-200 dark:bg-slate-800"
                                        role="progressbar"
                                        aria-label={label}
                                        aria-valuenow={score}
                                        aria-valuemin={0}
                                        aria-valuemax={10}
                                    >
                                        <div className="h-1.5 rounded-full bg-indigo-600" style={{ width: `${score * 10}%` }} />
                                    </div>
                                    <span className="w-10 text-right text-gray-900 dark:text-slate-100">{score}/10</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div>
                        <p className="mb-2 text-sm font-medium text-gray-700 dark:text-slate-300">
                            {feedback.issues.length === 0
                                ? text.noIssues
                                : fillTemplate(text.issuesTitle, { count: feedback.issues.length })}
                        </p>
                        <ul className="space-y-2">
                            {feedback.issues.map((issue, position) => (
                                <li key={position} className="rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-slate-700">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className={`rounded-md px-2 py-0.5 text-xs ${CATEGORY_STYLES[issue.category]}`}>
                                            {categoryLabel[issue.category]}
                                        </span>
                                        <span className="text-red-600 line-through dark:text-red-400">{issue.original}</span>
                                        <span aria-hidden="true">→</span>
                                        <span className="text-green-700 dark:text-green-400">{issue.suggestion}</span>
                                    </div>
                                    <p className="mt-1 text-gray-500 dark:text-slate-400">{issue.explanation}</p>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="rounded-lg bg-gray-50 p-3 dark:bg-slate-800">
                        <p className="text-xs text-gray-500 dark:text-slate-400">{text.rewrittenTitle}</p>
                        <p className="mt-1 text-gray-900 dark:text-slate-100">{feedback.rewritten}</p>
                    </div>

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
                        disabled={grading}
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
