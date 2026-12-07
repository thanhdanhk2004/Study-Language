"use client";

import { Loader2 } from "lucide-react";
import { createPortal } from "react-dom";
import { useLanguage } from "../../Context/LanguageContext";

/** Blocks the screen while a paragraph is being graded. It has no close button on purpose: the request is already running. */
export default function GradingOverlay() {
    const { t } = useLanguage();
    const text = t.writing;

    if (typeof document === "undefined") return null;

    return createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
            <div
                role="alertdialog"
                aria-modal="true"
                aria-busy="true"
                aria-labelledby="grading-overlay-title"
                aria-describedby="grading-overlay-hint"
                className="w-full max-w-sm rounded-xl bg-white p-6 text-center shadow-2xl dark:bg-slate-900"
            >
                <Loader2 className="mx-auto animate-spin text-indigo-600 dark:text-indigo-400" size={40} aria-hidden="true" />
                <h2 id="grading-overlay-title" className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                    {text.gradingWaitTitle}
                </h2>
                <p id="grading-overlay-hint" className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {text.gradingWaitHint}
                </p>
            </div>
        </div>,
        document.body,
    );
}
