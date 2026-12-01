"use client";

import { ArrowRight, Loader2, RotateCcw } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import type { SentenceStatus } from "../../../lib/writing/grade";
import type { WritingLanguage, WritingLevel } from "../../../lib/writing/preferences";
import { getSentence, writingErrorMessage, type SentenceMode, type WritingSentence } from "../../../lib/writing/service";
import { useLanguage } from "../../Context/LanguageContext";

/** What a round reports once the learner has checked their answer. */
export type RoundReport = {
    status: SentenceStatus;
    /** The accepted answer the learner is shown when they did not get it right. */
    answer: string;
};

type SentenceSessionProps = {
    mode: SentenceMode;
    /** Language being practised, sent to the API as `language`. */
    writingLanguage: WritingLanguage;
    level: WritingLevel;
    renderRound: (sentence: WritingSentence, onChecked: (report: RoundReport) => void) => ReactNode;
};

/** How many recent sentence ids we ask the API helper to avoid repeating. */
const RECENT_LIMIT = 20;

/**
 * Shared frame for the sentence exercises: fetches one sentence at a time and, after the learner checks it,
 * fetches the next one when they press "Next sentence". There is no fixed number of sentences: practice
 * goes on until the learner leaves. The exercise itself is supplied by `renderRound`, which must call
 * `onChecked` exactly once per sentence.
 */
// `mode` is part of the props so the parent can key sessions by it; fetching does not depend on it.
export default function SentenceSession({ writingLanguage, level, renderRound }: SentenceSessionProps) {
    const { t } = useLanguage();
    const text = t.writing;

    const [runId, setRunId] = useState(0);
    const [sentence, setSentence] = useState<WritingSentence | null>(null);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    // Bumped for every new sentence so the round component starts fresh.
    const [roundKey, setRoundKey] = useState(0);
    const [report, setReport] = useState<RoundReport | null>(null);
    const [recentIds, setRecentIds] = useState<number[]>([]);

    // First sentence of each run.
    useEffect(() => {
        let cancelled = false;
        getSentence(writingLanguage, level)
            .then((first) => {
                if (!cancelled) setSentence(first);
            })
            .catch((err: unknown) => {
                if (!cancelled) setLoadError(writingErrorMessage(err));
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [writingLanguage, level, runId]);

    function restart() {
        setSentence(null);
        setLoading(true);
        setLoadError("");
        setReport(null);
        setRecentIds([]);
        setRunId((current) => current + 1);
    }

    async function loadNext() {
        setLoading(true);
        setLoadError("");
        try {
            const next = await getSentence(writingLanguage, level, recentIds);
            setSentence(next);
            setRoundKey((current) => current + 1);
            setReport(null);
        } catch (err) {
            setLoadError(writingErrorMessage(err));
        } finally {
            setLoading(false);
        }
    }

    if (loadError) {
        return (
            <div className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
                <p role="alert">{text.loadError} {loadError}</p>
                <button
                    type="button"
                    // After a checked sentence, retry fetching the next one instead of starting over.
                    onClick={sentence && report ? loadNext : restart}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-red-300 px-4 text-red-700 hover:bg-red-100 dark:border-red-800 dark:text-red-200 dark:hover:bg-red-900"
                >
                    <RotateCcw size={16} /> {text.retryLoad}
                </button>
            </div>
        );
    }

    if (!sentence) {
        return (
            <div className="flex items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-white p-10 text-sm text-gray-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                <Loader2 className="animate-spin" size={18} /> {text.loading}
            </div>
        );
    }

    const current = sentence;

    function handleChecked(next: RoundReport) {
        setReport(next);
        setRecentIds((ids) => [...ids, current.id].slice(-RECENT_LIMIT));
    }

    return (
        <div className="space-y-4 rounded-xl border border-indigo-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div key={roundKey}>{renderRound(current, handleChecked)}</div>

            {report && (
                <div className="flex justify-end">
                    <button
                        type="button"
                        onClick={() => void loadNext()}
                        disabled={loading}
                        aria-busy={loading}
                        className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-indigo-600 px-5 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-70"
                    >
                        {text.nextSentence}
                        {loading ? <Loader2 className="animate-spin" size={16} /> : <ArrowRight size={16} />}
                    </button>
                </div>
            )}
        </div>
    );
}
