"use client";

import { ArrowDown, ArrowUp, Combine, Info, Loader2, X } from "lucide-react";
import { useEffect, useId, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { useLanguage } from "../Context/LanguageContext";
import { authApis, endpoints } from "../../lib/api";

export type MergeCandidate = {
    id: number;
    name: string;
    /** Only known for shared sets today; the "mine" list does not return a card count. */
    totalCards?: number;
    isShared: boolean;
};

type MergeApiResponse = {
    isSuccess?: boolean;
    value?: number;
    error?: { message?: string } | null;
};

type LanguagesApiResponse = Array<{
    languageID: number;
    name: string;
}>;

type MergeFlashcardSetsModalProps = {
    sets: MergeCandidate[];
    onSetsChange: (sets: MergeCandidate[]) => void;
    onClose: () => void;
    onMerged: (newFlashcardSetId: number) => void;
};

const NAME_MAX_LENGTH = 100;
const DESCRIPTION_MAX_LENGTH = 500;
const MIN_SETS = 2;
const MAX_SETS = 20;

type MergeLabels = ReturnType<typeof useLanguage>["t"]["mergeModal"];

// The backend answers in English; map its known failures to localized text instead of showing them raw.
function mapMergeError(message: string, text: MergeLabels) {
    if (/different languages/i.test(message)) return text.languageMismatch;
    if (/not found/i.test(message)) return text.setNotFound;
    if (/at least/i.test(message)) return text.minSets;
    if (/at most/i.test(message)) return text.maxSets;
    return text.mergeError;
}

export default function MergeFlashcardSetsModal({ sets, onSetsChange, onClose, onMerged }: MergeFlashcardSetsModalProps) {
    const { t } = useLanguage();
    const text = t.mergeModal;
    const fieldId = useId();
    const [name, setName] = useState(() => sets.map((set) => set.name).join(" + ").slice(0, NAME_MAX_LENGTH));
    const [description, setDescription] = useState("");
    const [languageId, setLanguageId] = useState("");
    const [languageOptions, setLanguageOptions] = useState<Array<{ value: string; label: string }>>([]);
    const [languageLoadFailed, setLanguageLoadFailed] = useState(false);
    const [nameError, setNameError] = useState("");
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const allCountsKnown = sets.length > 0 && sets.every((set) => set.totalCards !== undefined);
    const totalCards = allCountsKnown ? sets.reduce((sum, set) => sum + (set.totalCards ?? 0), 0) : null;
    const hasLanguageIssue = error === text.languageMismatch;
    const tooFew = sets.length < MIN_SETS;
    const tooMany = sets.length > MAX_SETS;

    useEffect(() => {
        let cancelled = false;
        async function loadLanguages() {
            try {
                const { data } = await authApis().get<LanguagesApiResponse>(endpoints.getLanguages);
                if (cancelled) return;
                setLanguageOptions(data.map((item) => ({ value: String(item.languageID), label: item.name })));
            } catch {
                if (!cancelled) setLanguageLoadFailed(true);
            }
        }
        loadLanguages();
        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape" && !isSubmitting) {
                onClose();
            }
        }
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isSubmitting, onClose]);

    function moveSet(index: number, delta: -1 | 1) {
        const target = index + delta;
        if (target < 0 || target >= sets.length) return;
        const next = [...sets];
        [next[index], next[target]] = [next[target], next[index]];
        onSetsChange(next);
    }

    function removeSet(id: number) {
        onSetsChange(sets.filter((set) => set.id !== id));
        setError("");
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (isSubmitting) return;

        if (!name.trim()) {
            setNameError(text.nameRequired);
            return;
        }
        if (tooFew) {
            setError(text.minSets);
            return;
        }
        if (tooMany) {
            setError(text.maxSets);
            return;
        }

        setIsSubmitting(true);
        setError("");
        setNameError("");
        try {
            const { data } = await authApis().post<MergeApiResponse>(endpoints.mergeFlashcardSets, {
                sourceSetIds: sets.map((set) => set.id),
                name: name.trim(),
                description: description.trim(),
                language: languageId ? Number(languageId) : null,
            });
            if (data?.isSuccess === false || typeof data?.value !== "number" || data.value <= 0) {
                setError(mapMergeError(data?.error?.message ?? "", text));
                setIsSubmitting(false);
                return;
            }
            // Stay in the "submitting" state: the caller navigates away and a second click must not merge twice.
            onMerged(data.value);
        } catch {
            setError(text.mergeError);
            setIsSubmitting(false);
        }
    }

    if (typeof document === "undefined") {
        return null;
    }

    const iconButton = "rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200";
    const inputClass = "mt-1.5 w-full rounded-md border bg-white p-2 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500 disabled:opacity-50 dark:bg-slate-950 dark:text-white";

    return createPortal(
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
            onClick={() => {
                if (!isSubmitting) onClose();
            }}
        >
            <form
                role="dialog"
                aria-modal="true"
                aria-labelledby={`${fieldId}-title`}
                onClick={(event) => event.stopPropagation()}
                onSubmit={handleSubmit}
                noValidate
                className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-2xl dark:bg-slate-900"
            >
                <div className="flex items-start justify-between gap-3">
                    <h2 id={`${fieldId}-title`} className="text-lg font-bold text-slate-900 dark:text-white">
                        {text.title}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSubmitting}
                        aria-label={text.closeButton}
                        className="-m-1.5 rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                    >
                        <X size={18} />
                    </button>
                </div>

                <label htmlFor={`${fieldId}-name`} className="mt-4 block text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {text.nameLabel} <span aria-hidden="true" className="text-red-600">*</span>
                </label>
                <input
                    id={`${fieldId}-name`}
                    type="text"
                    autoFocus
                    autoComplete="off"
                    value={name}
                    onChange={(event) => {
                        setName(event.target.value);
                        if (nameError) setNameError("");
                    }}
                    disabled={isSubmitting}
                    maxLength={NAME_MAX_LENGTH}
                    placeholder={text.namePlaceholder}
                    aria-required="true"
                    aria-invalid={nameError ? true : undefined}
                    aria-describedby={nameError ? `${fieldId}-name-error` : undefined}
                    className={`${inputClass} ${nameError ? "border-red-400" : "border-slate-200 dark:border-slate-700"}`}
                />
                {nameError ? (
                    <p id={`${fieldId}-name-error`} role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">{nameError}</p>
                ) : null}

                <label htmlFor={`${fieldId}-description`} className="mt-4 block text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {text.descriptionLabel}
                </label>
                <textarea
                    id={`${fieldId}-description`}
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    disabled={isSubmitting}
                    maxLength={DESCRIPTION_MAX_LENGTH}
                    rows={2}
                    placeholder={text.descriptionPlaceholder}
                    className={`${inputClass} resize-none border-slate-200 dark:border-slate-700`}
                />

                <p id={`${fieldId}-order`} className="mt-4 text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {text.orderLabel}
                </p>
                <ol aria-labelledby={`${fieldId}-order`} className="mt-1.5 max-h-56 space-y-1.5 overflow-y-auto">
                    {sets.map((set, index) => (
                        <li
                            key={set.id}
                            className="flex items-center gap-2 rounded-md border border-slate-100 bg-slate-50 px-2.5 py-1.5 dark:border-slate-800 dark:bg-slate-950"
                        >
                            <span aria-hidden="true" className="w-5 shrink-0 text-center text-xs font-semibold text-slate-500 dark:text-slate-400">{index + 1}</span>
                            <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-medium text-slate-900 dark:text-slate-100">{set.name}</span>
                                {set.isShared || set.totalCards !== undefined ? (
                                    <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                                        {[
                                            set.isShared ? text.sharedMarker : null,
                                            set.totalCards !== undefined ? text.selectionCards.replace("{count}", String(set.totalCards)) : null,
                                        ].filter(Boolean).join(" · ")}
                                    </span>
                                ) : null}
                            </span>
                            <button type="button" onClick={() => moveSet(index, -1)} disabled={isSubmitting || index === 0} aria-label={`${text.moveUp}: ${set.name}`} className={iconButton}>
                                <ArrowUp size={16} />
                            </button>
                            <button type="button" onClick={() => moveSet(index, 1)} disabled={isSubmitting || index === sets.length - 1} aria-label={`${text.moveDown}: ${set.name}`} className={iconButton}>
                                <ArrowDown size={16} />
                            </button>
                            <button type="button" onClick={() => removeSet(set.id)} disabled={isSubmitting} aria-label={`${text.removeSet}: ${set.name}`} className={iconButton}>
                                <X size={16} />
                            </button>
                        </li>
                    ))}
                </ol>

                <label htmlFor={`${fieldId}-language`} className="mt-4 block text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {text.languageLabel}
                </label>
                <select
                    id={`${fieldId}-language`}
                    value={languageId}
                    onChange={(event) => {
                        setLanguageId(event.target.value);
                        if (hasLanguageIssue) setError("");
                    }}
                    disabled={isSubmitting}
                    aria-invalid={hasLanguageIssue ? true : undefined}
                    className={`${inputClass} ${hasLanguageIssue ? "border-red-400" : "border-slate-200 dark:border-slate-700"}`}
                >
                    <option value="">{text.languageAuto}</option>
                    {languageOptions.map((option) => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                </select>
                {languageLoadFailed ? (
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{text.languageLoadError}</p>
                ) : null}

                <p className="mt-4 flex items-start gap-2 rounded-md bg-blue-50 p-2.5 text-xs text-blue-900 dark:bg-blue-500/10 dark:text-blue-100">
                    <Info size={14} aria-hidden="true" className="mt-0.5 shrink-0" />
                    <span>
                        {totalCards !== null ? `${text.totalCards.replace("{count}", String(totalCards))} ` : ""}
                        {text.note}
                    </span>
                </p>

                {tooFew && !error ? (
                    <p role="status" className="mt-3 text-sm text-amber-700 dark:text-amber-300">{text.minSets}</p>
                ) : null}
                {tooMany && !error ? (
                    <p role="status" className="mt-3 text-sm text-amber-700 dark:text-amber-300">{text.maxSets}</p>
                ) : null}
                {error ? (
                    <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">{error}</p>
                ) : null}

                <div className="mt-6 flex flex-wrap items-center justify-end gap-2">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSubmitting}
                        className="inline-flex items-center gap-2 rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                        {text.cancelButton}
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting || tooFew || tooMany}
                        className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <Combine size={16} />}
                        {isSubmitting ? text.merging : text.mergeButton}
                    </button>
                </div>
            </form>
        </div>,
        document.body
    );
}
