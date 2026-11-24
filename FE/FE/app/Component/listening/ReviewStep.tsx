"use client";

import { ArrowLeft, Check, Loader2, Pause, Pencil, Play, RefreshCw, X } from "lucide-react";
import { useEffect, useState } from "react";
import { fillTemplate, formatTime, pickBlankIndexes, tokenize, usesCharacterTokens } from "../../../lib/listening/cloze";
import {
    applyBlanks,
    listeningErrorMessage,
    saveExercise,
    type ListeningExercise,
    type ListeningSentence,
} from "../../../lib/listening/service";
import { useLanguage } from "../../Context/LanguageContext";
import AddWordDialog from "./AddWordDialog";
import { useSegmentPlayer } from "./useSegmentPlayer";

type ReviewStepProps = {
    exercise: ListeningExercise;
    preferContentWords: boolean;
    onBack: () => void;
    onStart: (exercise: ListeningExercise) => void;
};

export default function ReviewStep({ exercise: initialExercise, preferContentWords, onBack, onStart }: ReviewStepProps) {
    const { t } = useLanguage();
    const text = t.listening;
    // Local draft: edits only reach the parent (and the practice step) once they are saved.
    const [exercise, setExercise] = useState(initialExercise);
    const player = useSegmentPlayer(exercise.audioUrl);

    const [seed, setSeed] = useState(0);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [draft, setDraft] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState("");
    // Right-click on a word opens the "add to flashcard set" dialog; saved words get an underline.
    const [addTarget, setAddTarget] = useState<{ key: string; word: string; example: string } | null>(null);
    const [savedKeys, setSavedKeys] = useState<Set<string>>(new Set());
    const [notice, setNotice] = useState("");

    useEffect(() => {
        if (!notice) return;
        const timer = setTimeout(() => setNotice(""), 4000);
        return () => clearTimeout(timer);
    }, [notice]);

    const isCharacterLanguage = usesCharacterTokens(exercise.languageCode);
    const totalBlanks = exercise.sentences.reduce((sum, sentence) => sum + sentence.blankIndexes.length, 0);

    function updateSentence(id: number, patch: Partial<ListeningSentence>) {
        setExercise({
            ...exercise,
            sentences: exercise.sentences.map((sentence) => (sentence.id === id ? { ...sentence, ...patch } : sentence)),
        });
    }

    function toggleBlank(sentence: ListeningSentence, index: number) {
        const next = sentence.blankIndexes.includes(index)
            ? sentence.blankIndexes.filter((value) => value !== index)
            : [...sentence.blankIndexes, index].sort((a, b) => a - b);
        updateSentence(sentence.id, { blankIndexes: next });
        setError("");
    }

    function reroll() {
        const nextSeed = seed + 1;
        setSeed(nextSeed);
        setError("");
        setExercise({
            ...exercise,
            sentences: applyBlanks(exercise.sentences, {
                ratio: exercise.blankRatio,
                seed: nextSeed,
                preferContentWords,
                languageCode: exercise.languageCode,
            }),
        });
    }

    function startEditing(sentence: ListeningSentence) {
        player.stop();
        setEditingId(sentence.id);
        setDraft(sentence.text);
    }

    function saveEditing(sentence: ListeningSentence) {
        const cleaned = draft.replace(/\s+/g, " ").trim();
        if (!cleaned) return;
        if (cleaned !== sentence.text) {
            // The words changed, so the old indexes no longer point at the same words: pick again.
            updateSentence(sentence.id, {
                text: cleaned,
                blankIndexes: pickBlankIndexes(cleaned, {
                    ratio: exercise.blankRatio,
                    seed: seed + sentence.order,
                    preferContentWords,
                    languageCode: exercise.languageCode,
                }),
            });
        }
        setEditingId(null);
    }

    async function handleStart() {
        if (totalBlanks === 0) {
            setError(text.errNoBlanks);
            return;
        }
        setError("");
        setIsSaving(true);
        try {
            await saveExercise(exercise);
            onStart(exercise);
        } catch (err) {
            setError(`${text.saveError} ${listeningErrorMessage(err)}`);
            setIsSaving(false);
        }
    }

    return (
        <div className="rounded-xl border border-indigo-200 bg-white p-4 space-y-3 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h2 className="font-semibold text-gray-900 dark:text-slate-100">{exercise.title}</h2>
                    <p className="text-sm text-gray-500 dark:text-slate-400">
                        {fillTemplate(text.reviewSummary, { sentences: exercise.sentences.length, blanks: totalBlanks })}
                    </p>
                </div>
                <button
                    type="button"
                    onClick={reroll}
                    className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-gray-300 px-3 text-sm text-gray-700 hover:bg-gray-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                    <RefreshCw size={16} /> {text.reroll}
                </button>
            </div>
            <p className="text-sm text-gray-500 dark:text-slate-400">{text.reviewHint}</p>

            <ul className="divide-y divide-gray-200 border-t border-gray-200 dark:divide-slate-800 dark:border-slate-800">
                {exercise.sentences.map((sentence) => {
                    const isPlaying = player.playingKey === sentence.id;
                    const isEditing = editingId === sentence.id;
                    const tokens = tokenize(sentence.text, exercise.languageCode);

                    return (
                        <li key={sentence.id} className="flex items-start gap-3 py-3">
                            <span className="w-11 shrink-0 pt-1.5 font-mono text-xs text-gray-400 dark:text-slate-500">
                                {formatTime(sentence.startSec)}
                            </span>

                            <div className="min-w-0 flex-1">
                                {isEditing ? (
                                    <div className="space-y-2">
                                        <textarea
                                            value={draft}
                                            onChange={(event) => setDraft(event.target.value)}
                                            rows={2}
                                            aria-label={text.editSentence}
                                            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                                        />
                                        <div className="flex gap-2">
                                            <button
                                                type="button"
                                                onClick={() => saveEditing(sentence)}
                                                disabled={!draft.trim()}
                                                className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm text-white hover:bg-indigo-700 disabled:opacity-60"
                                            >
                                                <Check size={14} /> {text.saveSentence}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setEditingId(null)}
                                                className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                                            >
                                                <X size={14} /> {text.cancelEdit}
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <p className="leading-9 text-gray-900 dark:text-slate-100">
                                        {tokens.map((token, index) => {
                                            const isBlank = sentence.blankIndexes.includes(index);
                                            return (
                                                <span key={index}>
                                                    {token.prefix}
                                                    <button
                                                        type="button"
                                                        aria-pressed={isBlank}
                                                        onClick={() => toggleBlank(sentence, index)}
                                                        onContextMenu={(event) => {
                                                            event.preventDefault();
                                                            setAddTarget({
                                                                key: `${sentence.id}:${index}`,
                                                                word: token.word,
                                                                example: sentence.text,
                                                            });
                                                        }}
                                                        className={`rounded-md border px-1.5 py-0.5 transition-colors ${
                                                            isBlank
                                                                ? "border-indigo-300 bg-indigo-100 text-indigo-800 dark:border-indigo-700 dark:bg-indigo-950 dark:text-indigo-200"
                                                                : "border-transparent hover:bg-gray-100 dark:hover:bg-slate-800"
                                                        } ${savedKeys.has(`${sentence.id}:${index}`) ? "border-b-2 border-b-emerald-500" : ""}`}
                                                    >
                                                        {token.word}
                                                    </button>
                                                    {token.suffix}
                                                    {!isCharacterLanguage && " "}
                                                </span>
                                            );
                                        })}
                                    </p>
                                )}
                            </div>

                            {!isEditing && (
                                <div className="flex shrink-0 gap-1">
                                    <button
                                        type="button"
                                        aria-label={isPlaying ? text.pauseSentence : text.playSentence}
                                        onClick={() => player.toggle(sentence.id, sentence.startSec, sentence.endSec)}
                                        className="rounded-lg border border-gray-300 p-2 text-gray-700 hover:bg-gray-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                                    >
                                        {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                                    </button>
                                    <button
                                        type="button"
                                        aria-label={text.editSentence}
                                        onClick={() => startEditing(sentence)}
                                        className="rounded-lg border border-gray-300 p-2 text-gray-700 hover:bg-gray-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                                    >
                                        <Pencil size={16} />
                                    </button>
                                </div>
                            )}
                        </li>
                    );
                })}
            </ul>

            {notice && (
                <div
                    role="status"
                    className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300"
                >
                    {notice}
                </div>
            )}

            {error && (
                <div
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
                >
                    {error}
                </div>
            )}

            <div className="flex justify-between pt-1">
                <button
                    type="button"
                    onClick={onBack}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-gray-300 px-4 text-sm text-gray-700 hover:bg-gray-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                    <ArrowLeft size={16} /> {text.backButton}
                </button>
                <button
                    type="button"
                    onClick={handleStart}
                    disabled={isSaving}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-indigo-600 px-5 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {isSaving && <Loader2 className="animate-spin" size={16} />}
                    {text.startPractice}
                </button>
            </div>

            {addTarget && (
                <AddWordDialog
                    word={addTarget.word}
                    example={addTarget.example}
                    languageCode={exercise.languageCode}
                    onClose={() => setAddTarget(null)}
                    onAdded={(addedSets) => {
                        setSavedKeys((current) => new Set(current).add(addTarget.key));
                        setNotice(fillTemplate(text.addWordSaved, { word: addTarget.word, sets: addedSets.join(", ") }));
                        setAddTarget(null);
                    }}
                />
            )}
        </div>
    );
}
