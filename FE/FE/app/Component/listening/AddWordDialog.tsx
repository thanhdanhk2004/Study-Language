"use client";

import { Loader2, Plus, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { fillTemplate } from "../../../lib/listening/cloze";
import {
    addWordToSets,
    fetchFlashcardLanguages,
    fetchFlashcardSets,
    type FlashcardLanguage,
    type FlashcardSetOption,
} from "../../../lib/listening/flashcardQuickAdd";
import { listeningErrorMessage } from "../../../lib/listening/service";
import { useLanguage } from "../../Context/LanguageContext";

type AddWordDialogProps = {
    word: string;
    example: string;
    languageCode: string;
    onClose: () => void;
    onAdded: (added: string[]) => void;
};

// Listening language code (en/zh/ja) -> language name in the flashcard list, to preselect it for a new set.
const LANGUAGE_HINTS: Record<string, RegExp> = {
    en: /english|anh/i,
    zh: /chinese|trung/i,
    ja: /japan|nhật|nhat/i,
};

export default function AddWordDialog({ word: initialWord, example: initialExample, languageCode, onClose, onAdded }: AddWordDialogProps) {
    const { t } = useLanguage();
    const text = t.listening;
    const meaningRef = useRef<HTMLTextAreaElement>(null);

    const [word, setWord] = useState(initialWord);
    const [meaning, setMeaning] = useState("");
    const [example, setExample] = useState(initialExample);
    const [sets, setSets] = useState<FlashcardSetOption[] | null>(null);
    const [languages, setLanguages] = useState<FlashcardLanguage[]>([]);
    const [selected, setSelected] = useState<number[]>([]);
    const [query, setQuery] = useState("");
    const [creating, setCreating] = useState(false);
    const [newName, setNewName] = useState("");
    const [newLanguageId, setNewLanguageId] = useState<number | null>(null);
    const [errors, setErrors] = useState<{ meaning?: string; sets?: string }>({});
    const [message, setMessage] = useState("");
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        const controller = new AbortController();
        meaningRef.current?.focus();
        Promise.all([fetchFlashcardSets(controller.signal), fetchFlashcardLanguages(controller.signal)])
            .then(([setList, languageList]) => {
                setSets(setList);
                setLanguages(languageList);
                const hint = LANGUAGE_HINTS[languageCode];
                setNewLanguageId((hint && languageList.find((item) => hint.test(item.name))?.id) ?? languageList[0]?.id ?? null);
            })
            .catch((err: unknown) => {
                if (controller.signal.aborted) return;
                setSets([]);
                setMessage(`${text.addWordLoadError} ${listeningErrorMessage(err)}`);
            });
        return () => controller.abort();
    }, [languageCode, text.addWordLoadError]);

    useEffect(() => {
        function handleKey(event: KeyboardEvent) {
            if (event.key === "Escape" && !isSaving) onClose();
        }
        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, [isSaving, onClose]);

    const visibleSets = useMemo(
        () => (sets ?? []).filter((set) => set.name.toLowerCase().includes(query.trim().toLowerCase())),
        [sets, query],
    );

    function toggleSet(id: number) {
        setSelected((current) => (current.includes(id) ? current.filter((value) => value !== id) : [...current, id]));
        setErrors((current) => ({ ...current, sets: undefined }));
    }

    async function handleSubmit() {
        const nextErrors: { meaning?: string; sets?: string } = {};
        if (!meaning.trim()) nextErrors.meaning = text.addWordMeaningRequired;
        const newSetLanguageId = creating && newName.trim() !== "" ? newLanguageId : null;
        if (selected.length === 0 && newSetLanguageId === null) nextErrors.sets = text.addWordSetRequired;
        setErrors(nextErrors);
        if (nextErrors.meaning || nextErrors.sets || !word.trim()) return;

        setIsSaving(true);
        setMessage("");
        try {
            const result = await addWordToSets({
                word: word.trim(),
                meaning: meaning.trim(),
                example: example.trim(),
                sets: (sets ?? []).filter((set) => selected.includes(set.id)),
                newSet: newSetLanguageId === null ? undefined : { name: newName.trim(), languageId: newSetLanguageId },
            });
            if (result.added.length === 0) {
                setMessage(fillTemplate(text.addWordDuplicate, { word: word.trim(), sets: result.skipped.join(", ") }));
                setIsSaving(false);
                return;
            }
            onAdded(result.added);
        } catch (err) {
            setMessage(`${text.addWordSaveError} ${listeningErrorMessage(err)}`);
            setIsSaving(false);
        }
    }

    const fieldClass =
        "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100";

    return createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4" onMouseDown={() => !isSaving && onClose()}>
            <div
                role="dialog"
                aria-modal="true"
                aria-label={text.addWordTitle}
                onMouseDown={(event) => event.stopPropagation()}
                className="max-h-[90vh] w-full max-w-md space-y-3 overflow-y-auto rounded-xl border border-gray-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900"
            >
                <div className="flex items-center justify-between">
                    <h2 className="font-semibold text-gray-900 dark:text-slate-100">{text.addWordTitle}</h2>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSaving}
                        aria-label={text.addWordCancel}
                        className="rounded-lg p-1 text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-800"
                    >
                        <X size={18} />
                    </button>
                </div>

                <label className="block text-xs text-gray-500 dark:text-slate-400">
                    {text.addWordFront}
                    <input value={word} onChange={(event) => setWord(event.target.value)} className={`${fieldClass} mt-1`} />
                </label>

                <label className="block text-xs text-gray-500 dark:text-slate-400">
                    {text.addWordMeaning}
                    <textarea
                        ref={meaningRef}
                        value={meaning}
                        rows={2}
                        placeholder={text.addWordMeaningPlaceholder}
                        onChange={(event) => {
                            setMeaning(event.target.value);
                            setErrors((current) => ({ ...current, meaning: undefined }));
                        }}
                        className={`${fieldClass} mt-1 ${errors.meaning ? "border-red-500 dark:border-red-500" : ""}`}
                    />
                    {errors.meaning && (
                        <span role="alert" className="mt-1 block text-red-600 dark:text-red-400">
                            {errors.meaning}
                        </span>
                    )}
                </label>

                <label className="block text-xs text-gray-500 dark:text-slate-400">
                    {text.addWordExample}
                    <textarea value={example} rows={2} onChange={(event) => setExample(event.target.value)} className={`${fieldClass} mt-1`} />
                </label>

                <div className="border-t border-gray-200 pt-3 dark:border-slate-800">
                    <p className="mb-2 text-xs text-gray-500 dark:text-slate-400">{text.addWordSets}</p>
                    <input
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder={text.addWordSearch}
                        aria-label={text.addWordSearch}
                        className={fieldClass}
                    />
                    <ul className="mt-2 max-h-40 overflow-y-auto">
                        {sets === null && (
                            <li className="flex items-center gap-2 px-2 py-2 text-sm text-gray-500">
                                <Loader2 size={14} className="animate-spin" />
                            </li>
                        )}
                        {sets !== null && visibleSets.length === 0 && (
                            <li className="px-2 py-2 text-sm text-gray-500 dark:text-slate-400">{text.addWordNoSets}</li>
                        )}
                        {visibleSets.map((set) => (
                            <li key={set.id}>
                                <label className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 hover:bg-gray-50 dark:hover:bg-slate-800">
                                    <input type="checkbox" checked={selected.includes(set.id)} onChange={() => toggleSet(set.id)} />
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate text-sm text-gray-900 dark:text-slate-100">{set.name}</span>
                                        <span className="block text-xs text-gray-400 dark:text-slate-500">
                                            {fillTemplate(text.addWordCards, { count: set.cardsCount })}
                                        </span>
                                    </span>
                                </label>
                            </li>
                        ))}
                    </ul>

                    {creating ? (
                        <div className="mt-2 space-y-2 rounded-lg bg-gray-50 p-3 dark:bg-slate-800">
                            <input
                                value={newName}
                                onChange={(event) => setNewName(event.target.value)}
                                placeholder={text.addWordNewSetName}
                                aria-label={text.addWordNewSetName}
                                className={fieldClass}
                            />
                            <select
                                value={newLanguageId ?? ""}
                                onChange={(event) => setNewLanguageId(Number(event.target.value))}
                                aria-label={text.addWordLanguage}
                                className={fieldClass}
                            >
                                {languages.map((item) => (
                                    <option key={item.id} value={item.id}>
                                        {item.name}
                                    </option>
                                ))}
                            </select>
                            <button
                                type="button"
                                onClick={() => {
                                    setCreating(false);
                                    setNewName("");
                                }}
                                className="text-xs text-gray-500 hover:underline dark:text-slate-400"
                            >
                                {text.addWordCancel}
                            </button>
                        </div>
                    ) : (
                        <button
                            type="button"
                            onClick={() => setCreating(true)}
                            className="mt-2 inline-flex items-center gap-2 px-2 py-1 text-sm text-indigo-600 hover:underline dark:text-indigo-400"
                        >
                            <Plus size={14} /> {text.addWordNewSet}
                        </button>
                    )}
                    {errors.sets && (
                        <p role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
                            {errors.sets}
                        </p>
                    )}
                </div>

                {message && (
                    <div
                        role="alert"
                        className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
                    >
                        {message}
                    </div>
                )}

                <div className="flex justify-end gap-2 pt-1">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSaving}
                        className="min-h-10 rounded-lg border border-gray-300 px-4 text-sm text-gray-700 hover:bg-gray-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                        {text.addWordCancel}
                    </button>
                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={isSaving}
                        className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
                    >
                        {isSaving && <Loader2 size={14} className="animate-spin" />}
                        {text.addWordSubmit}
                    </button>
                </div>
            </div>
        </div>,
        document.body,
    );
}
