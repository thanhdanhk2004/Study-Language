"use client";

import { PenLine, X } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import {
    WRITING_LANGUAGES,
    getWritingLanguage,
    isWritingLanguage,
    setWritingLanguage,
    type WritingLanguage,
} from "../../../lib/writing/preferences";
import { useLanguage } from "../../Context/LanguageContext";

type WritingLanguageModalProps = {
    isOpen: boolean;
    onClose: () => void;
    /** Called after the choice is saved. */
    onStart: (language: WritingLanguage) => void;
};

export default function WritingLanguageModal({ isOpen, ...props }: WritingLanguageModalProps) {
    if (!isOpen || typeof document === "undefined") return null;
    // Mounted fresh on every open, so it starts from the language chosen last time.
    return <WritingLanguageDialog {...props} />;
}

function WritingLanguageDialog({ onClose, onStart }: Omit<WritingLanguageModalProps, "isOpen">) {
    const { t } = useLanguage();
    const text = t.writing;
    const [selected, setSelected] = useState<WritingLanguage>(() => getWritingLanguage());

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") onClose();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [onClose]);

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setWritingLanguage(selected);
        onStart(selected);
    }

    return createPortal(
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="writing-language-title"
                className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl dark:bg-slate-900"
            >
                <div className="relative mb-2">
                    <h2
                        id="writing-language-title"
                        className="flex items-center justify-center gap-2 text-center text-lg font-bold text-slate-900 dark:text-white"
                    >
                        <PenLine size={20} className="text-indigo-600 dark:text-indigo-400" />
                        {text.pickTitle}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label={text.closeButton}
                        className="absolute right-0 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                        <X size={20} />
                    </button>
                </div>
                <p className="mb-5 text-center text-sm text-slate-500 dark:text-slate-400">{text.pickDescription}</p>

                <form className="space-y-5" onSubmit={handleSubmit}>
                    <div className="space-y-1.5">
                        <label
                            htmlFor="writing-language"
                            className="block text-sm font-medium text-slate-900 dark:text-white"
                        >
                            {text.pickLanguageLabel}
                        </label>
                        <select
                            id="writing-language"
                            value={selected}
                            autoFocus
                            onChange={(event) => {
                                if (isWritingLanguage(event.target.value)) setSelected(event.target.value);
                            }}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        >
                            {WRITING_LANGUAGES.map((option) => (
                                <option key={option} value={option}>
                                    {text.languageNames[option]}
                                </option>
                            ))}
                        </select>
                    </div>

                    <button
                        type="submit"
                        className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                    >
                        {text.startButton}
                    </button>
                </form>
            </div>
        </div>,
        document.body,
    );
}
