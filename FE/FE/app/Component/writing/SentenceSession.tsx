"use client";

import { ArrowRight, Loader2, RotateCcw, Trophy } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { fillTemplate } from "../../../lib/listening/cloze";
import type { SentenceStatus } from "../../../lib/writing/grade";
import { getSentences, writingErrorMessage, type SentenceMode, type WritingSentence } from "../../../lib/writing/service";
import { useLanguage } from "../../Context/LanguageContext";

/** What a round reports once the learner has checked their answer. */
export type RoundReport = {
    status: SentenceStatus;
    /** The accepted answer shown in the final review when the learner did not get it right. */
    answer: string;
};

type SentenceSessionProps = {
    mode: SentenceMode;
    renderRound: (sentence: WritingSentence, onChecked: (report: RoundReport) => void) => ReactNode;
};

type RoundResult = { sentence: WritingSentence; report: RoundReport };

/**
 * Shared frame for the sentence exercises: loads a set of sentences, shows progress, moves from one
 * sentence to the next and ends with a result screen. The exercise itself is supplied by `renderRound`,
 * which must call `onChecked` exactly once per sentence.
 */
export default function SentenceSession({ mode, renderRound }: SentenceSessionProps) {
    const { t, language } = useLanguage();
    const text = t.writing;

    const [runId, setRunId] = useState(0);
    const [sentences, setSentences] = useState<WritingSentence[] | null>(null);
    const [loadError, setLoadError] = useState("");
    const [index, setIndex] = useState(0);
    const [report, setReport] = useState<RoundReport | null>(null);
    const [results, setResults] = useState<RoundResult[]>([]);
    const [finished, setFinished] = useState(false);

    useEffect(() => {
        let cancelled = false;
        getSentences(mode, language)
            .then((list) => {
                if (!cancelled) setSentences(list);
            })
            .catch((err: unknown) => {
                if (!cancelled) setLoadError(writingErrorMessage(err));
            });
        return () => {
            cancelled = true;
        };
    }, [mode, language, runId]);

    function restart() {
        setSentences(null);
        setLoadError("");
        setIndex(0);
        setReport(null);
        setResults([]);
        setFinished(false);
        setRunId((current) => current + 1);
    }

    if (loadError) {
        return (
            <div className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
                <p role="alert">{text.loadError} {loadError}</p>
                <button
                    type="button"
                    onClick={restart}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-red-300 px-4 text-red-700 hover:bg-red-100 dark:border-red-800 dark:text-red-200 dark:hover:bg-red-900"
                >
                    <RotateCcw size={16} /> {text.retryLoad}
                </button>
            </div>
        );
    }

    if (!sentences) {
        return (
            <div className="flex items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-white p-10 text-sm text-gray-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                <Loader2 className="animate-spin" size={18} /> {text.loading}
            </div>
        );
    }

    const total = sentences.length;
    const sentence = sentences[Math.min(index, total - 1)];
    const score = results.filter((result) => result.report.status === "correct").length;

    function handleChecked(next: RoundReport) {
        setReport(next);
        setResults((current) => [...current, { sentence, report: next }]);
    }

    function handleNext() {
        if (index >= total - 1) {
            setFinished(true);
            return;
        }
        setIndex(index + 1);
        setReport(null);
    }

    if (finished) {
        const toReview = results.filter((result) => result.report.status !== "correct");
        return (
            <div className="space-y-4 rounded-xl border border-indigo-200 bg-white p-6 text-center dark:border-slate-800 dark:bg-slate-900">
                <Trophy className="mx-auto text-amber-500" size={40} />
                <h2 className="text-xl font-semibold text-gray-900 dark:text-slate-100">{text.resultTitle}</h2>
                <p className="text-gray-700 dark:text-slate-300">{fillTemplate(text.resultSummary, { score, total })}</p>
                <div className="mx-auto max-w-lg rounded-lg bg-gray-50 p-4 text-left dark:bg-slate-800">
                    <p className="mb-2 text-sm font-medium text-gray-700 dark:text-slate-300">{text.reviewSentences}</p>
                    {toReview.length === 0 ? (
                        <p className="text-sm text-green-700 dark:text-green-400">{text.noMistakes}</p>
                    ) : (
                        <ul className="space-y-2">
                            {toReview.map(({ sentence: item, report: itemReport }) => (
                                <li key={item.id} className="text-sm">
                                    <p className="text-gray-500 dark:text-slate-400">{item.prompt}</p>
                                    <p className="text-gray-900 dark:text-slate-100">{itemReport.answer}</p>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
                <button
                    type="button"
                    onClick={restart}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-indigo-600 px-5 text-sm font-medium text-white hover:bg-indigo-700"
                >
                    <RotateCcw size={16} /> {text.newSet}
                </button>
            </div>
        );
    }

    const progressPercent = ((index + (report ? 1 : 0)) / total) * 100;

    return (
        <div className="space-y-4 rounded-xl border border-indigo-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between text-sm text-gray-500 dark:text-slate-400">
                <span>{fillTemplate(text.sentenceOf, { current: index + 1, total })}</span>
                <span>
                    {text.scoreLabel}: <span className="font-semibold text-gray-900 dark:text-slate-100">{score}</span>
                </span>
            </div>
            <div
                className="h-1 rounded-full bg-gray-200 dark:bg-slate-800"
                role="progressbar"
                aria-valuenow={Math.round(progressPercent)}
                aria-valuemin={0}
                aria-valuemax={100}
            >
                <div className="h-1 rounded-full bg-indigo-600 transition-all" style={{ width: `${progressPercent}%` }} />
            </div>

            <div key={sentence.id}>{renderRound(sentence, handleChecked)}</div>

            {report && (
                <div className="flex justify-end">
                    <button
                        type="button"
                        onClick={handleNext}
                        className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-indigo-600 px-5 text-sm font-medium text-white hover:bg-indigo-700"
                    >
                        {index >= total - 1 ? text.seeResult : text.nextSentence} <ArrowRight size={16} />
                    </button>
                </div>
            )}
        </div>
    );
}
