"use client";

import { X } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { useLanguage } from "../Context/LanguageContext";
import { authApis, endpoints } from "../../lib/api";

type CreateFlashcardModalProps = {
    isOpen: boolean;
    onClose: () => void;
    onCreate?: (data: { name: string; description: string; language: string }) => void | Promise<void>;
};

type LanguageOption = {
    value: string;
    label: string;
};

type LanguagesApiResponse = Array<{
    languageID: number;
    name: string;
}>;

export default function CreateFlashcardModal({ isOpen, onClose, onCreate }: CreateFlashcardModalProps) {
    const { t } = useLanguage();
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [language, setLanguage] = useState("");
    const [errors, setErrors] = useState<{ name?: string; language?: string }>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [languageOptions, setLanguageOptions] = useState<LanguageOption[]>([]);
    const [isLoadingLanguages, setIsLoadingLanguages] = useState(false);
    const [languageLoadError, setLanguageLoadError] = useState<string | null>(null);

    useEffect(() => {
        if (!isOpen) {
            setName("");
            setDescription("");
            setLanguage("");
            setErrors({});
            setIsSubmitting(false);
            setSubmitError(null);
            return;
        }

        let isCancelled = false;

        async function fetchLanguages() {
            setIsLoadingLanguages(true);
            setLanguageLoadError(null);

            try {
                const response = await authApis().get<LanguagesApiResponse>(endpoints.getLanguages);
                if (isCancelled) {
                    return;
                }

                setLanguageOptions(
                    response.data.map((item) => ({
                        value: String(item.languageID),
                        label: item.name,
                    }))
                );
            } catch {
                if (!isCancelled) {
                    setLanguageOptions([]);
                    setLanguageLoadError("Unable to load languages");
                }
            } finally {
                if (!isCancelled) {
                    setIsLoadingLanguages(false);
                }
            }
        }

        fetchLanguages();

        return () => {
            isCancelled = true;
        };
    }, [isOpen]);



    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const nextErrors: { name?: string; language?: string } = {};
        if (!name.trim()) {
            nextErrors.name = t.flashcardModal.nameRequiredError;
        }
        if (!language) {
            nextErrors.language = t.flashcardModal.languageRequiredError;
        }

        setErrors(nextErrors);
        setSubmitError(null);

        if (Object.keys(nextErrors).length > 0) {
            return;
        }

        setIsSubmitting(true);
        try {
            await onCreate?.({ name: name.trim(), description: description.trim(), language });
            onClose();
        } catch {
            setSubmitError(t.flashcardModal.createError);
        } finally {
            setIsSubmitting(false);
        }
    }

    if (!isOpen || typeof document === "undefined") {
        return null;
    }

    return createPortal(
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
            onClick={onClose}
        >
            <div
                className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl dark:bg-slate-900"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="relative mb-5">
                    <h2 className="text-center text-lg font-bold text-slate-900 dark:text-white">
                        {t.flashcardModal.title}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close modal"
                        className="absolute right-0 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                        <X size={18} />
                    </button>
                </div>

                <form className="space-y-4" noValidate onSubmit={handleSubmit}>
                    <div>
                        <label htmlFor="flashcard-name" className="block text-sm font-medium text-slate-900 dark:text-white">
                            {t.flashcardModal.nameLabel} <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            id="flashcard-name"
                            name="name"
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            placeholder={t.flashcardModal.namePlaceholder}
                            className={`mt-1.5 block w-full rounded-lg border bg-slate-50 p-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-800 dark:text-white ${errors.name ? "border-red-500" : "border-slate-300 dark:border-slate-600"
                                }`}
                        />
                        <div className="mt-1 flex items-center justify-between">
                            {errors.name ? (
                                <p className="text-xs text-red-500">{errors.name}</p>
                            ) : (
                                <span />
                            )}
                        </div>
                    </div>

                    <div>
                        <label htmlFor="flashcard-description" className="block text-sm font-medium text-slate-900 dark:text-white">
                            {t.flashcardModal.descriptionLabel}
                        </label>
                        <textarea
                            id="flashcard-description"
                            name="description"
                            value={description}
                            onChange={(event) => setDescription(event.target.value)}
                            placeholder={t.flashcardModal.descriptionPlaceholder}
                            rows={3}
                            className="mt-1.5 block w-full resize-none rounded-lg border border-slate-300 bg-slate-50 p-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                        />
                    </div>

                    <div>
                        <label htmlFor="flashcard-language" className="block text-sm font-medium text-slate-900 dark:text-white">
                            {t.flashcardModal.languageLabel} <span className="text-red-500">*</span>
                        </label>
                        <select
                            id="flashcard-language"
                            name="language"
                            value={language}
                            onChange={(event) => setLanguage(event.target.value)}
                            disabled={isLoadingLanguages || Boolean(languageLoadError)}
                            className={`mt-1.5 block w-full rounded-lg border bg-slate-50 p-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-800 dark:text-white ${errors.language ? "border-red-500" : "border-slate-300 dark:border-slate-600"
                                }`}
                        >
                            <option value="">
                                {isLoadingLanguages ? "Loading languages..." : languageLoadError ?? t.flashcardModal.languagePlaceholder}
                            </option>
                            {languageOptions.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                        {errors.language ? <p className="mt-1 text-xs text-red-500">{errors.language}</p> : null}
                    </div>

                    <div className="mt-2 flex justify-end gap-2">
                        {submitError ? <p className="mr-auto self-center text-xs text-red-500">{submitError}</p> : null}
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isSubmitting}
                            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:cursor-pointer dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                            {t.flashcardModal.cancelButton}
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 hover:cursor-pointer"
                        >
                            {isSubmitting ? "..." : t.flashcardModal.createButton}
                        </button>
                    </div>
                </form>
            </div>
        </div>,
        document.body
    );
}
