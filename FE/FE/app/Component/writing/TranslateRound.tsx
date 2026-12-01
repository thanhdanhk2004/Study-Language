"use client";

import { useState, type KeyboardEvent } from "react";
import { fillTemplate } from "../../../lib/listening/cloze";
import { gradeTranslation, wordSeparator, type SentenceStatus, type TranslationGrade } from "../../../lib/writing/grade";
import type { WritingSentence } from "../../../lib/writing/service";
import { useLanguage } from "../../Context/LanguageContext";
import type { RoundReport } from "./SentenceSession";

const STATUS_BADGE: Record<SentenceStatus, string> = {
    correct: "bg-green-50 text-green-800 dark:bg-green-950 dark:text-green-200",
    close: "bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-200",
    wrong: "bg-red-50 text-red-800 dark:bg-red-950 dark:text-red-200",
};

type TranslateRoundProps = {
    sentence: WritingSentence;
    onChecked: (report: RoundReport) => void;
};

/** Translation exercise: the learner types the sentence and every word is compared with the accepted answers. */
export default function TranslateRound({ sentence, onChecked }: TranslateRoundProps) {
    const { t } = useLanguage();
    const text = t.writing;

    const [value, setValue] = useState("");
    const [error, setError] = useState("");
    const [grade, setGrade] = useState<TranslationGrade | null>(null);

    const statusLabel: Record<SentenceStatus, string> = {
        correct: text.statusCorrect,
        close: text.statusClose,
        wrong: text.statusWrong,
    };

    function handleCheck() {
        if (!value.trim()) {
            setError(text.errTranslateEmpty);
            return;
        }
        const result = gradeTranslation(value, sentence.answers, sentence.language);
        setGrade(result);
        onChecked({ status: result.status, answer: result.answer });
    }

    function handleKey(event: KeyboardEvent<HTMLTextAreaElement>) {
        if (event.key !== "Enter" || event.shiftKey || grade) return;
        event.preventDefault();
        handleCheck();
    }

    return (
        <div className="space-y-4">
            <div>
                <p className="text-sm text-gray-500 dark:text-slate-400">{text.translateInstruction}</p>
                <p className="mt-1 text-xl font-medium text-gray-900 dark:text-slate-100">{sentence.prompt}</p>
            </div>

            <textarea
                rows={3}
                value={value}
                readOnly={grade !== null}
                autoComplete="off"
                spellCheck={false}
                aria-label={text.translateLabel}
                placeholder={text.translatePlaceholder}
                onChange={(event) => {
                    setValue(event.target.value);
                    setError("");
                }}
                onKeyDown={handleKey}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-base text-gray-900 outline-none focus:ring-2 focus:ring-indigo-500 read-only:bg-gray-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:read-only:bg-slate-800/60"
            />

            <div className="min-h-5 text-sm" aria-live="polite">
                {error && <p role="alert" className="text-red-600 dark:text-red-400">{error}</p>}
            </div>

            {grade && (
                <div className="space-y-3">
                    <div className="flex items-center gap-3 text-sm">
                        <span className={`rounded-md px-2.5 py-0.5 font-medium ${STATUS_BADGE[grade.status]}`}>
                            {statusLabel[grade.status]}
                        </span>
                        <span className="text-gray-500 dark:text-slate-400">
                            {fillTemplate(text.matchLabel, { percent: Math.round(grade.score * 100) })}
                        </span>
                    </div>

                    <p className="text-lg text-gray-900 dark:text-slate-100">
                        {grade.userWords.map((item, position) => (
                            <span
                                key={position}
                                className={
                                    item.matched
                                        ? "text-green-700 dark:text-green-400"
                                        : "text-red-600 line-through dark:text-red-400"
                                }
                            >
                                {item.word}
                                {wordSeparator(sentence.language)}
                            </span>
                        ))}
                    </p>

                    {grade.missing.length > 0 && (
                        <p className="flex flex-wrap items-center gap-1.5 text-sm text-gray-600 dark:text-slate-300">
                            {text.missingWords}:
                            {grade.missing.map((word, position) => (
                                <span
                                    key={position}
                                    className="rounded-md bg-amber-50 px-2 py-0.5 text-amber-800 dark:bg-amber-950 dark:text-amber-200"
                                >
                                    {word}
                                </span>
                            ))}
                        </p>
                    )}

                    <div className="border-t border-gray-200 pt-3 text-sm dark:border-slate-700">
                        <p className="text-gray-500 dark:text-slate-400">{text.acceptedAnswers}</p>
                        <ul className="mt-1 space-y-1">
                            {sentence.answers.map((answer) => (
                                <li key={answer} className="text-gray-900 dark:text-slate-100">{answer}</li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}

            {!grade && (
                <div className="flex justify-end">
                    <button
                        type="button"
                        onClick={handleCheck}
                        className="inline-flex min-h-11 items-center rounded-lg bg-indigo-600 px-5 text-sm font-medium text-white hover:bg-indigo-700"
                    >
                        {text.checkButton}
                    </button>
                </div>
            )}
        </div>
    );
}
