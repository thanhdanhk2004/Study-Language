"use client";

import { Info } from "lucide-react";
import { useState } from "react";
import { USE_MOCK, type ListeningExercise } from "../../../lib/listening/service";
import { useLanguage } from "../../Context/LanguageContext";
import PracticeStep from "./PracticeStep";
import ReviewStep from "./ReviewStep";
import UploadStep from "./UploadStep";

type Step = "upload" | "review" | "practice";

// The review step is optional: it shows the whole transcript, so it only exists when the learner asked for it.
const STEPS_WITH_REVIEW: Step[] = ["upload", "review", "practice"];
const STEPS_WITHOUT_REVIEW: Step[] = ["upload", "practice"];

function releaseAudio(exercise: ListeningExercise | null) {
    // In demo mode the audio is a blob URL created in this tab; with a real backend it is a server URL.
    if (USE_MOCK && exercise) URL.revokeObjectURL(exercise.audioUrl);
}

export default function ListeningPractice() {
    const { t } = useLanguage();
    const text = t.listening;

    const [step, setStep] = useState<Step>("upload");
    const [exercise, setExercise] = useState<ListeningExercise | null>(null);
    const [preferContentWords, setPreferContentWords] = useState(true);
    const [reviewEnabled, setReviewEnabled] = useState(false);
    // Bumped on every new run so PracticeStep remounts with fresh state.
    const [runId, setRunId] = useState(0);

    const stepLabels: Record<Step, string> = {
        upload: text.stepUpload,
        review: text.stepReview,
        practice: text.stepPractice,
    };
    const steps = reviewEnabled ? STEPS_WITH_REVIEW : STEPS_WITHOUT_REVIEW;
    const currentIndex = steps.indexOf(step);

    function handleAnalyzed(next: ListeningExercise, prefer: boolean, reviewFirst: boolean) {
        releaseAudio(exercise);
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

    function handleNewExercise() {
        releaseAudio(exercise);
        setExercise(null);
        setStep("upload");
    }

    return (
        <div className="mx-auto w-full max-w-3xl space-y-4 p-4 sm:p-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">{text.title}</h1>
                <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">{text.subtitle}</p>
            </div>

            {USE_MOCK && (
                <div
                    role="note"
                    className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200"
                >
                    <Info className="mt-0.5 shrink-0" size={16} />
                    {text.demoBanner}
                </div>
            )}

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
