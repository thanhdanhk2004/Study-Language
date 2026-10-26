"use client";

import { ImagePlus, Loader2, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { useLanguage } from "../Context/LanguageContext";
import { authApis, endpoints } from "../../lib/api";
import { uploadImageToCloudinary } from "../../lib/cloudinary";

export type EditableFlashcard = {
    id: string;
    front: string;
    back: string;
    example: string;
    image?: string;
};

type UpdateFlashcardApiResponse = {
    isSuccess?: boolean;
};

type EditFlashcardModalProps = {
    card: EditableFlashcard;
    flashcardSetId: number;
    onClose: () => void;
    onSaved: (card: EditableFlashcard) => void;
};

// Mount with key={card.id} so the form state is re-initialised for each card.
export default function EditFlashcardModal({ card, flashcardSetId, onClose, onSaved }: EditFlashcardModalProps) {
    const { t } = useLanguage();
    const fieldId = useId();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [front, setFront] = useState(card.front);
    const [back, setBack] = useState(card.back);
    const [example, setExample] = useState(card.example);
    const [image, setImage] = useState(card.image ?? "");
    const [isUploading, setIsUploading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState("");
    const isBusy = isUploading || isSaving;

    useEffect(() => {
        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape" && !isBusy) {
                onClose();
            }
        }
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isBusy, onClose]);

    async function handleImageFileChange(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) return;

        setError("");
        setIsUploading(true);
        try {
            setImage(await uploadImageToCloudinary(file));
        } catch (uploadError) {
            console.error(uploadError);
            setError(t.flashcardWords.imageUploadError);
        } finally {
            setIsUploading(false);
        }
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (isBusy) return;

        const nextCard: EditableFlashcard = {
            ...card,
            front: front.trim(),
            back: back.trim(),
            example: example.trim(),
            image,
        };
        if (!nextCard.front || !nextCard.back) {
            setError(t.flashcardStudy.requiredFieldsError);
            return;
        }

        setError("");
        setIsSaving(true);
        try {
            const response = await authApis().put<UpdateFlashcardApiResponse>(endpoints.updateFlashcard, {
                flashcardId: Number(card.id),
                flashcardSetId,
                vobcabulary: nextCard.front,
                meaning: nextCard.back,
                example: nextCard.example,
                image: nextCard.image,
                // The backend resets the card to draft unless this is "published".
                status: "published",
            });
            if (response.data?.isSuccess === false) {
                setError(t.flashcardStudy.updateCardError);
                return;
            }
            onSaved(nextCard);
        } catch {
            setError(t.flashcardStudy.updateCardError);
        } finally {
            setIsSaving(false);
        }
    }

    if (typeof document === "undefined") {
        return null;
    }

    const inputClassName = "mt-1.5 block w-full rounded-md border border-slate-200 bg-white p-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-70 dark:border-slate-700 dark:bg-slate-950 dark:text-white";
    const labelClassName = "text-sm font-semibold text-slate-700 dark:text-slate-200";

    return createPortal(
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
            onClick={() => {
                if (!isBusy) onClose();
            }}
        >
            <form
                role="dialog"
                aria-modal="true"
                aria-labelledby={`${fieldId}-title`}
                onSubmit={handleSubmit}
                onClick={(event) => event.stopPropagation()}
                className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-2xl dark:bg-slate-900"
            >
                <div className="flex items-start justify-between gap-3">
                    <h2 id={`${fieldId}-title`} className="text-lg font-bold text-slate-900 dark:text-white">
                        {t.flashcardStudy.editCard}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isBusy}
                        aria-label={t.flashcardWords.cancelButton}
                        className="-m-1.5 rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                    >
                        <X size={18} />
                    </button>
                </div>

                <div className="mt-4 space-y-4">
                    <div>
                        <label htmlFor={`${fieldId}-front`} className={labelClassName}>{t.flashcardWords.frontLabel}</label>
                        <input
                            id={`${fieldId}-front`}
                            type="text"
                            value={front}
                            onChange={(event) => setFront(event.target.value)}
                            placeholder={t.flashcardWords.frontPlaceholder}
                            disabled={isSaving}
                            autoFocus
                            className={inputClassName}
                        />
                    </div>
                    <div>
                        <label htmlFor={`${fieldId}-back`} className={labelClassName}>{t.flashcardWords.backLabel}</label>
                        <input
                            id={`${fieldId}-back`}
                            type="text"
                            value={back}
                            onChange={(event) => setBack(event.target.value)}
                            placeholder={t.flashcardWords.backPlaceholder}
                            disabled={isSaving}
                            className={inputClassName}
                        />
                    </div>
                    <div>
                        <label htmlFor={`${fieldId}-example`} className={labelClassName}>{t.flashcardWords.exampleLabel}</label>
                        <textarea
                            id={`${fieldId}-example`}
                            value={example}
                            onChange={(event) => setExample(event.target.value)}
                            placeholder={t.flashcardWords.examplePlaceholder}
                            disabled={isSaving}
                            rows={3}
                            className={`${inputClassName} resize-y`}
                        />
                    </div>
                    <div>
                        <span className={labelClassName}>{t.flashcardStudy.imageLabel}</span>
                        <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={handleImageFileChange} />
                        {image ? (
                            <div className="mt-1.5 flex items-center gap-4">
                                <div className="relative h-28 w-28 shrink-0">
                                    <img
                                        src={image}
                                        alt={front}
                                        className="h-full w-full rounded-lg border border-slate-200 bg-white object-contain p-1 shadow-sm dark:border-slate-700 dark:bg-slate-800"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setImage("")}
                                        disabled={isBusy}
                                        aria-label={t.flashcardWords.removeImage}
                                        title={t.flashcardWords.removeImage}
                                        className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-slate-800 text-white shadow-sm hover:bg-slate-900 disabled:opacity-60"
                                    >
                                        <X size={14} />
                                    </button>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    disabled={isBusy}
                                    className="inline-flex items-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                                >
                                    {isUploading ? <Loader2 size={16} className="animate-spin" /> : <ImagePlus size={16} />}
                                    {t.flashcardStudy.changeImage}
                                </button>
                            </div>
                        ) : (
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={isBusy}
                                className="mt-1.5 flex w-full items-center justify-center gap-2 rounded-md border border-dashed border-slate-300 px-3 py-6 text-sm font-semibold text-slate-500 hover:border-blue-400 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-600 dark:text-slate-400 dark:hover:border-blue-500 dark:hover:text-blue-400"
                            >
                                {isUploading ? <Loader2 size={16} className="animate-spin" /> : <ImagePlus size={16} />}
                                {t.flashcardWords.addImage}
                            </button>
                        )}
                    </div>
                </div>

                {error ? (
                    <p role="alert" className="mt-4 text-sm text-red-600 dark:text-red-400">{error}</p>
                ) : null}

                <div className="mt-6 flex items-center justify-end gap-2">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isBusy}
                        className="inline-flex items-center gap-2 rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-70 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                        {t.flashcardWords.cancelButton}
                    </button>
                    <button
                        type="submit"
                        disabled={isBusy}
                        className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
                    >
                        {isSaving ? <Loader2 size={16} className="animate-spin" /> : null}
                        {isSaving ? t.flashcardWords.saving : t.flashcardWords.updateButton}
                    </button>
                </div>
            </form>
        </div>,
        document.body
    );
}
