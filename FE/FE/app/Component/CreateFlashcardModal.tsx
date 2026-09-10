"use client";

import { CheckCircle2, X, XCircle } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { useLanguage } from "../Context/LanguageContext";
import { authApis, endpoints } from "../../lib/api";

type ResultState = { type: "success" | "error"; message: string } | null;

type CreateFlashcardModalProps = {
    isOpen: boolean;
    onClose: () => void;
    onCreate?: (data: { name: string; description: string; language: string }) => void | Promise<void>;
    onSuccess?: () => void;
};

type LanguageOption = {
    value: string;
    label: string;
};

type LanguagesApiResponse = Array<{
    languageID: number;
    name: string;
}>;

export default function CreateFlashcardModal({ isOpen, onClose, onCreate, onSuccess }: CreateFlashcardModalProps) {
    const { t } = useLanguage();
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [language, setLanguage] = useState("");
    const [errors, setErrors] = useState<{ name?: string; language?: string }>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [languageOptions, setLanguageOptions] = useState<LanguageOption[]>([]);
    const [isLoadingLanguages, setIsLoadingLanguages] = useState(false);
    const [languageLoadError, setLanguageLoadError] = useState<string | null>(null);
    const [result, setResult] = useState<ResultState>(null);
    const [isResultVisible, setIsResultVisible] = useState(false);

    useEffect(() => {
        if (!isOpen) {
            setName("");
            setDescription("");
            setLanguage("");
            setErrors({});
            setIsSubmitting(false);
            setResult(null);
            setIsResultVisible(false);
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



    function validateName(value: string) {
        const message = value.trim() ? undefined : t.flashcardModal.nameRequiredError;
        setErrors((prev) => ({ ...prev, name: message }));
        return message;
    }

    function validateLanguage(value: string) {
        const message = value ? undefined : t.flashcardModal.languageRequiredError;
        setErrors((prev) => ({ ...prev, language: message }));
        return message;
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const nameError = validateName(name);
        const languageError = validateLanguage(language);

        if (nameError || languageError) {
            return;
        }

        setIsSubmitting(true);
        try {
            await onCreate?.({ name: name.trim(), description: description.trim(), language });
            showResult({ type: "success", message: t.flashcardModal.createSuccess });
        } catch {
            showResult({ type: "error", message: t.flashcardModal.createError });
        } finally {
            setIsSubmitting(false);
        }
    }

    const RESULT_AUTO_DISMISS_MS = 3000;

    function showResult(next: ResultState) {
        setResult(next);
        requestAnimationFrame(() => setIsResultVisible(true));
    }

    function dismissResult() {
        setIsResultVisible(false);
        const wasSuccess = result?.type === "success";
        setTimeout(() => {
            setResult(null);
            if (wasSuccess) {
                onClose();
                onSuccess?.();
            }
        }, 200);
    }

    useEffect(() => {
        if (result?.type !== "success" || !isResultVisible) {
            return;
        }
        const timer = setTimeout(dismissResult, RESULT_AUTO_DISMISS_MS);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [result, isResultVisible]);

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
                            onChange={(event) => {
                                const value = event.target.value;
                                setName(value);
                                if (errors.name) {
                                    validateName(value);
                                }
                            }}
                            onBlur={(event) => validateName(event.target.value)}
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
                            onChange={(event) => {
                                const value = event.target.value;
                                setLanguage(value);
                                if (errors.language) {
                                    validateLanguage(value);
                                }
                            }}
                            onBlur={(event) => validateLanguage(event.target.value)}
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

            {result ? (
                <div
                    className={`fixed inset-0 z-[60] flex items-center justify-center bg-black/50 px-4 transition-opacity duration-200 ${isResultVisible ? "opacity-100" : "opacity-0"
                        }`}
                    onClick={(event) => event.stopPropagation()}
                >
                    <div
                        className={`w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-2xl transition-all duration-200 dark:bg-slate-900 ${isResultVisible ? "scale-100 opacity-100" : "scale-95 opacity-0"
                            }`}
                    >
                        <div
                            className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full ${result.type === "success"
                                ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"
                                : "bg-red-100 text-red-600 dark:bg-red-500/10 dark:text-red-400"
                                }`}
                        >
                            {result.type === "success" ? <CheckCircle2 size={36} /> : <XCircle size={36} />}
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                            {result.type === "success" ? t.flashcardModal.resultSuccessTitle : t.flashcardModal.resultErrorTitle}
                        </h3>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{result.message}</p>
                        {result.type === "success" ? (
                            <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-emerald-100 dark:bg-emerald-500/10">
                                <div
                                    className={`h-full rounded-full bg-emerald-500 transition-[width] ease-linear ${isResultVisible ? "w-0" : "w-full"
                                        }`}
                                    style={{ transitionDuration: isResultVisible ? `${RESULT_AUTO_DISMISS_MS}ms` : "0ms" }}
                                />
                            </div>
                        ) : null}
                        <button
                            type="button"
                            onClick={dismissResult}
                            className={`mt-5 w-full rounded-lg px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:cursor-pointer ${result.type === "success"
                                ? "bg-emerald-600 hover:bg-emerald-700"
                                : "bg-blue-600 hover:bg-blue-700"
                                }`}
                        >
                            {result.type === "success" ? t.flashcardModal.continueNowButton : t.flashcardModal.cancelButton}
                        </button>
                    </div>
                </div>
            ) : null}
        </div>,
        document.body
    );
}
