"use client";

import { History } from "lucide-react";
import { useState } from "react";
import { fetchExercise, type ListeningExercise } from "../../../lib/listening/service";
import { useLanguage } from "../../Context/LanguageContext";
import HistoryPanel from "./HistoryPanel";
import PracticeStep from "./PracticeStep";
import ReviewStep from "./ReviewStep";
import UploadStep from "./UploadStep";

type Step = "upload" | "review" | "practice";

// The review step is optional: it shows the whole transcript, so it only exists when the learner asked for it.
const STEPS_WITH_REVIEW: Step[] = ["upload", "review", "practice"];
const STEPS_WITHOUT_REVIEW: Step[] = ["upload", "practice"];

export default function ListeningPractice() {
    const { t } = useLanguage();
    const text = t.listening;

    const [step, setStep] = useState<Step>("upload");
    const [exercise, setExercise] = useState<ListeningExercise | null>(null);
    const [preferContentWords, setPreferContentWords] = useState(true);
    const [reviewEnabled, setReviewEnabled] = useState(false);
    // Bumped on every new run so PracticeStep remounts with fresh state.
    const [runId, setRunId] = useState(0);
    const [historyOpen, setHistoryOpen] = useState(false);

    const stepLabels: Record<Step, string> = {
        upload: text.stepUpload,
        review: text.stepReview,
        practice: text.stepPractice,
    };
    const steps = reviewEnabled ? STEPS_WITH_REVIEW : STEPS_WITHOUT_REVIEW;
    const currentIndex = steps.indexOf(step);

    function handleAnalyzed(next: ListeningExercise, prefer: boolean, reviewFirst: boolean) {
        setExercise(next);
        setPreferContentWords(prefer);
        setReviewEnabled(reviewFirst);
        if (reviewFirst) {
            setStep("review");
        } else {
            setRunId((current) => current + 1);
            setStep("practice");
        }
    }

    // Re-opens a saved exercise straight in practice mode. Throws on failure so the history panel can show the error.
    async function handleOpenFromHistory(exerciseId: number) {
        const saved = await fetchExercise(exerciseId);
        setExercise(saved);
        setReviewEnabled(false);
        setRunId((current) => current + 1);
        setStep("practice");
        setHistoryOpen(false);
    }

    function handleNewExercise() {
        setExercise(null);
        setStep("upload");
    }

    return (
        <div className="mx-auto w-full max-w-3xl space-y-4 p-4 sm:p-6">
            <div className="flex items-start gap-3">
                <button
                    type="button"
                    onClick={() => setHistoryOpen(true)}
                    className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg border border-gray-300 px-3 text-sm text-gray-700 hover:bg-gray-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                    <History size={16} /> {text.historyButton}
                </button>
                <div className="min-w-0">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">{text.title}</h1>
                    <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">{text.subtitle}</p>
                </div>
            </div>

            <HistoryPanel open={historyOpen} onClose={() => setHistoryOpen(false)} onSelect={handleOpenFromHistory} />

            <ol className="flex flex-wrap gap-2" aria-label="Steps">
                {steps.map((id, position) => {
                    const isCurrent = id === step;
                    const isReachable = exercise !== null && position < currentIndex;
                    const classes = `rounded-lg border px-3 py-1.5 text-sm ${
                        isCurrent
                            ? "border-indigo-600 bg-indigo-50 font-medium text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"
                            : isReachable
                              ? "border-gray-300 text-gray-700 hover:bg-gray-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                              : "border-gray-200 text-gray-400 dark:border-slate-800 dark:text-slate-600"
                    }`;
                    return (
                        <li key={id}>
                            {isReachable ? (
                                <button type="button" onClick={() => setStep(id)} className={classes}>
                                    {position + 1}. {stepLabels[id]}
                                </button>
                            ) : (
                                <span aria-current={isCurrent ? "step" : undefined} className={`inline-block ${classes}`}>
                                    {position + 1}. {stepLabels[id]}
                                </span>
                            )}
                        </li>
                    );
                })}
            </ol>

            {step === "upload" && <UploadStep onAnalyzed={handleAnalyzed} />}

            {step === "review" && exercise && (
                <ReviewStep
                    exercise={exercise}
                    preferContentWords={preferContentWords}
                    onChange={setExercise}
                    onBack={() => setStep("upload")}
                    onStart={() => {
                        setRunId((current) => current + 1);
                        setStep("practice");
                    }}
                />
            )}

            {step === "practice" && exercise && (
                <PracticeStep
                    key={runId}
                    exercise={exercise}
                    onRetry={() => setRunId((current) => current + 1)}
                    onNew={handleNewExercise}
                />
            )}
        </div>
    );
}
