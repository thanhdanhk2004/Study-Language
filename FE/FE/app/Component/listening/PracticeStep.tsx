"use client";

import { ArrowRight, Lightbulb, Pause, Play, RotateCcw, Trophy } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { fillTemplate, formatTime, gradeAnswer, tokenize, usesCharacterTokens, type BlankResult } from "../../../lib/listening/cloze";
import { submitAttempt, type ListeningExercise } from "../../../lib/listening/service";
import { useLanguage } from "../../Context/LanguageContext";
import { useSegmentPlayer } from "./useSegmentPlayer";

const SPEEDS = [0.75, 1, 1.25];

const RESULT_STYLES: Record<BlankResult, string> = {
    correct: "border-green-500 bg-green-50 text-green-800 dark:border-green-600 dark:bg-green-950 dark:text-green-200",
    close: "border-amber-500 bg-amber-50 text-amber-800 dark:border-amber-600 dark:bg-amber-950 dark:text-amber-200",
    wrong: "border-red-500 bg-red-50 text-red-800 dark:border-red-600 dark:bg-red-950 dark:text-red-200",
};

type PracticeStepProps = {
    exercise: ListeningExercise;
    /** Called once when the learner reaches the result screen (unlocks the review step for a new exercise). */
    onFinished: () => void;
    onRetry: () => void;
    onNew: () => void;
};

export default function PracticeStep({ exercise, onFinished, onRetry, onNew }: PracticeStepProps) {
    const { t } = useLanguage();
    const text = t.listening;
    const player = useSegmentPlayer(exercise.audioUrl);
    const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

    // A sentence with no blanks has nothing to practise, so it is skipped.
    const rounds = useMemo(() => exercise.sentences.filter((sentence) => sentence.blankIndexes.length > 0), [exercise]);
    const totalBlanks = useMemo(() => rounds.reduce((sum, sentence) => sum + sentence.blankIndexes.length, 0), [rounds]);

    const [index, setIndex] = useState(0);
    const [values, setValues] = useState<string[]>([]);
    const [hinted, setHinted] = useState<boolean[]>([]);
    const [results, setResults] = useState<BlankResult[] | null>(null);
    const [error, setError] = useState("");
    const [correctTotal, setCorrectTotal] = useState(0);
    const [hintsUsed, setHintsUsed] = useState(0);
    const [mistakes, setMistakes] = useState<string[]>([]);
    const [finished, setFinished] = useState(false);
    const [speed, setSpeed] = useState(1);

    const sentence = rounds[Math.min(index, rounds.length - 1)];
    const isCharacterLanguage = usesCharacterTokens(exercise.languageCode);
    const tokens = useMemo(
        () => tokenize(sentence?.text ?? "", exercise.languageCode),
        [sentence, exercise.languageCode],
    );
    const blanks = sentence?.blankIndexes ?? [];
    const score = Math.max(0, correctTotal - hintsUsed);

    useEffect(() => {
        inputRefs.current[0]?.focus();
    }, [index]);

    function handleCheck() {
        const typed = blanks.map((_, pos) => values[pos] ?? "");
        if (typed.every((value) => !value.trim())) {
            setError(text.errFillOne);
            return;
        }
        setError("");
        const graded = blanks.map((tokenIndex, pos) => gradeAnswer(typed[pos], tokens[tokenIndex].word));
        setResults(graded);
        setCorrectTotal((current) => current + graded.filter((result) => result === "correct").length);
        setMistakes((current) => [
            ...current,
            ...blanks.filter((_, pos) => graded[pos] !== "correct").map((tokenIndex) => tokens[tokenIndex].word),
        ]);
    }

    function handleHint() {
        const pos = blanks.findIndex((_, i) => !hinted[i]);
        if (pos === -1) return;
        setHinted((current) => {
            const next = [...current];
            next[pos] = true;
            return next;
        });
        setHintsUsed((current) => current + 1);
        inputRefs.current[pos]?.focus();
    }

    function handleNext() {
        player.stop();
        if (index >= rounds.length - 1) {
            setFinished(true);
            onFinished();
            // Saving the attempt is best-effort: a failure must not take the result screen away from the learner.
            void submitAttempt(exercise.id, score, totalBlanks).catch(() => undefined);
            return;
        }
        const upcoming = rounds[index + 1];
        setIndex(index + 1);
        setValues([]);
        setHinted([]);
        setResults(null);
        setError("");
        player.play(upcoming.id, upcoming.startSec, upcoming.endSec, speed);
    }

    function handleInputKey(event: KeyboardEvent<HTMLInputElement>, pos: number) {
        if (event.key !== "Enter") return;
        event.preventDefault();
        if (pos < blanks.length - 1) inputRefs.current[pos + 1]?.focus();
        else handleCheck();
    }

    if (rounds.length === 0) return null;

    if (finished) {
        const uniqueMistakes = [...new Set(mistakes.map((word) => word.toLowerCase()))];
        return (
            <div className="rounded-xl border border-indigo-200 bg-white p-6 space-y-4 text-center dark:border-slate-800 dark:bg-slate-900">
                <Trophy className="mx-auto text-amber-500" size={40} />
                <h2 className="text-xl font-semibold text-gray-900 dark:text-slate-100">{text.resultTitle}</h2>
                <p className="text-gray-700 dark:text-slate-300">
                    {fillTemplate(text.resultSummary, { score, total: totalBlanks })}
                </p>
                {hintsUsed > 0 && (
                    <p className="text-sm text-gray-500 dark:text-slate-400">{fillTemplate(text.hintsUsed, { count: hintsUsed })}</p>
                )}
                <div className="mx-auto max-w-md rounded-lg bg-gray-50 p-4 text-left dark:bg-slate-800">
                    <p className="mb-2 text-sm font-medium text-gray-700 dark:text-slate-300">{text.reviewWords}</p>
                    {uniqueMistakes.length === 0 ? (
                        <p className="text-sm text-green-700 dark:text-green-400">{text.noMistakes}</p>
                    ) : (
                        <div className="flex flex-wrap gap-2">
                            {uniqueMistakes.map((word) => (
                                <span
                                    key={word}
                                    className="rounded-md border border-red-200 bg-red-50 px-2 py-0.5 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200"
                                >
                                    {word}
                                </span>
                            ))}
                        </div>
                    )}
                </div>
                <div className="flex flex-wrap justify-center gap-2 pt-2">
                    <button
                        type="button"
                        onClick={onRetry}
                        className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-gray-300 px-4 text-sm text-gray-700 hover:bg-gray-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                        <RotateCcw size={16} /> {text.retry}
                    </button>
                    <button
                        type="button"
                        onClick={onNew}
                        className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-indigo-600 px-5 text-sm font-medium text-white hover:bg-indigo-700"
                    >
                        {text.newExercise}
                    </button>
                </div>
            </div>
        );
    }

    const isPlaying = player.playingKey === sentence.id;
    const missedWords = results ? blanks.filter((_, pos) => results[pos] !== "correct").map((i) => tokens[i].word) : [];
    const progressPercent = ((index + (results ? 1 : 0)) / rounds.length) * 100;

    return (
        <div className="rounded-xl border border-indigo-200 bg-white p-4 space-y-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between text-sm text-gray-500 dark:text-slate-400">
                <span>{fillTemplate(text.sentenceOf, { current: index + 1, total: rounds.length })}</span>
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

            <div className="flex items-center gap-3 rounded-lg bg-gray-50 p-3 dark:bg-slate-800">
                <button
                    type="button"
                    aria-label={isPlaying ? text.pauseSentence : text.playSentence}
                    onClick={() => player.toggle(sentence.id, sentence.startSec, sentence.endSec, speed)}
                    className="flex size-10 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white hover:bg-indigo-700"
                >
                    {isPlaying ? <Pause size={18} /> : <Play size={18} />}
                </button>
                <div className="min-w-0 flex-1">
                    <div className="h-1 rounded-full bg-gray-200 dark:bg-slate-700">
                        <div
                            className="h-1 rounded-full bg-indigo-600"
                            style={{ width: `${isPlaying ? player.progress * 100 : 0}%` }}
                        />
                    </div>
                    <p className="mt-1 font-mono text-xs text-gray-400 dark:text-slate-500">
                        {formatTime(sentence.startSec)} – {formatTime(sentence.endSec)}
                    </p>
                </div>
                <div className="flex items-center gap-1" role="group" aria-label={text.speedLabel}>
                    {SPEEDS.map((option) => (
                        <button
                            key={option}
                            type="button"
                            aria-pressed={speed === option}
                            onClick={() => setSpeed(option)}
                            className={`rounded-full border px-2.5 py-1 text-xs transition-colors ${
                                speed === option
                                    ? "border-indigo-600 bg-indigo-600 text-white"
                                    : "border-gray-300 text-gray-700 hover:bg-gray-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
                            }`}
                        >
                            {option}x
                        </button>
                    ))}
                </div>
            </div>

            <p
                className={`flex flex-wrap items-center gap-y-3 py-2 text-xl text-gray-900 dark:text-slate-100 ${
                    isCharacterLanguage ? "gap-x-0.5" : "gap-x-1.5"
                }`}
            >
                {tokens.map((token, tokenIndex) => {
                    const pos = blanks.indexOf(tokenIndex);
                    if (pos === -1) {
                        return (
                            <span key={tokenIndex}>
                                {token.prefix}
                                {token.word}
                                {token.suffix}
                            </span>
                        );
                    }
                    const result = results?.[pos];
                    return (
                        <span key={tokenIndex} className="inline-flex items-center">
                            {token.prefix}
                            <input
                                ref={(element) => {
                                    inputRefs.current[pos] = element;
                                }}
                                type="text"
                                value={values[pos] ?? ""}
                                disabled={results !== null}
                                autoComplete="off"
                                autoCapitalize="off"
                                spellCheck={false}
                                aria-label={`${pos + 1} / ${blanks.length}`}
                                placeholder={hinted[pos] ? `${token.word[0]}${"_".repeat(Math.max(0, token.word.length - 1))}` : ""}
                                onChange={(event) => {
                                    setError("");
                                    setValues((current) => {
                                        const next = [...current];
                                        next[pos] = event.target.value;
                                        return next;
                                    });
                                }}
                                onKeyDown={(event) => handleInputKey(event, pos)}
                                className={`h-9 ${isCharacterLanguage ? "w-12" : "w-28"} rounded-md border px-2 text-center text-base outline-none focus:ring-2 focus:ring-indigo-500 ${
                                    result
                                        ? RESULT_STYLES[result]
                                        : "border-gray-300 bg-white text-gray-900 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                                }`}
                            />
                            {token.suffix}
                        </span>
                    );
                })}
            </p>

            <div className="min-h-10 text-sm" aria-live="polite">
                {error && <p role="alert" className="text-red-600 dark:text-red-400">{error}</p>}
                {results &&
                    (missedWords.length === 0 ? (
                        <p className="text-green-700 dark:text-green-400">{fillTemplate(text.allCorrect, { count: blanks.length })}</p>
                    ) : (
                        <p className="text-gray-700 dark:text-slate-300">
                            {fillTemplate(text.someWrong, {
                                correct: blanks.length - missedWords.length,
                                total: blanks.length,
                                answers: missedWords.join(", "),
                            })}
                        </p>
                    ))}
            </div>

            <div className="flex items-center justify-between">
                <button
                    type="button"
                    onClick={handleHint}
                    disabled={results !== null || hinted.filter(Boolean).length >= blanks.length}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-gray-300 px-4 text-sm text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                    <Lightbulb size={16} /> {text.hintButton}
                </button>
                {results === null ? (
                    <button
                        type="button"
                        onClick={handleCheck}
                        className="inline-flex min-h-11 items-center rounded-lg bg-indigo-600 px-5 text-sm font-medium text-white hover:bg-indigo-700"
                    >
                        {text.checkButton}
                    </button>
                ) : (
                    <button
                        type="button"
                        onClick={handleNext}
                        className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-indigo-600 px-5 text-sm font-medium text-white hover:bg-indigo-700"
                    >
                        {index >= rounds.length - 1 ? text.seeResult : text.nextSentence} <ArrowRight size={16} />
                    </button>
                )}
            </div>
        </div>
    );
}
