"use client";

import { Clock, Loader2, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { fillTemplate, formatTime } from "../../../lib/listening/cloze";
import { fetchHistory, listeningErrorMessage, type ListeningHistoryItem } from "../../../lib/listening/service";
import { useLanguage } from "../../Context/LanguageContext";

type HistoryPanelProps = {
    open: boolean;
    onClose: () => void;
    /** Opens the chosen exercise for practice. Rejects when the exercise cannot be loaded. */
    onSelect: (exerciseId: number) => Promise<void>;
};

// The API returns UTC timestamps without a zone suffix; without one the browser would read them as local time.
function formatDate(value: string): string {
    const hasZone = /(Z|[+-]\d{2}:?\d{2})$/.test(value);
    return new Date(hasZone ? value : `${value}Z`).toLocaleDateString();
}

export default function HistoryPanel({ open, onClose, onSelect }: HistoryPanelProps) {
    const { t } = useLanguage();
    const text = t.listening;
    const closeRef = useRef<HTMLButtonElement>(null);

    const [items, setItems] = useState<ListeningHistoryItem[] | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [openingId, setOpeningId] = useState<number | null>(null);

    const load = useCallback((signal?: AbortSignal) => {
        setLoading(true);
        setError("");
        fetchHistory(signal)
            .then((list) => setItems(list))
            .catch((err: unknown) => {
                if (signal?.aborted) return;
                setError(`${text.historyLoadError} ${listeningErrorMessage(err)}`);
            })
            .finally(() => {
                if (!signal?.aborted) setLoading(false);
            });
    }, [text.historyLoadError]);

    // Reload every time the drawer opens so a freshly analysed exercise or a new score shows up.
    useEffect(() => {
        if (!open) return;
        const controller = new AbortController();
        load(controller.signal);
        closeRef.current?.focus();
        return () => controller.abort();
    }, [open, load]);

    useEffect(() => {
        if (!open) return;
        function handleKey(event: KeyboardEvent) {
            if (event.key === "Escape" && openingId === null) onClose();
        }
        document.addEventListener("keydown", handleKey);
        return () => document.removeEventListener("keydown", handleKey);
    }, [open, onClose, openingId]);

    async function handleSelect(id: number) {
        if (openingId !== null) return;
        setOpeningId(id);
        setError("");
        try {
            await onSelect(id);
        } catch (err) {
            setError(`${text.historyOpenError} ${listeningErrorMessage(err)}`);
        } finally {
            setOpeningId(null);
        }
    }

    if (!open) return null;

    return createPortal(
        <div className="fixed inset-0 z-50 flex">
            <div className="absolute inset-0 bg-black/40" aria-hidden="true" onClick={() => openingId === null && onClose()} />
            <aside
                role="dialog"
                aria-modal="true"
                aria-label={text.historyTitle}
                className="relative flex h-full w-full max-w-sm flex-col border-r border-gray-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900"
            >
                <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-slate-800">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-slate-100">{text.historyTitle}</h2>
                    <button
                        ref={closeRef}
                        type="button"
                        aria-label={text.historyClose}
                        onClick={onClose}
                        className="flex size-9 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 dark:text-slate-400 dark:hover:bg-slate-800"
                    >
                        <X size={18} />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-3">
                    {error && (
                        <div role="alert" className="mb-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
                            <p>{error}</p>
                            {items === null && (
                                <button type="button" onClick={() => load()} className="mt-2 underline">
                                    {text.historyRetry}
                                </button>
                            )}
                        </div>
                    )}

                    {loading && items === null && (
                        <div className="flex justify-center py-10 text-gray-400">
                            <Loader2 className="animate-spin" size={24} />
                        </div>
                    )}

                    {items !== null && items.length === 0 && (
                        <p className="py-10 text-center text-sm text-gray-500 dark:text-slate-400">{text.historyEmpty}</p>
                    )}

                    {items !== null && items.length > 0 && (
                        <ul className="space-y-2">
                            {items.map((item) => {
                                const isOpening = openingId === item.id;
                                return (
                                    <li key={item.id}>
                                        <button
                                            type="button"
                                            disabled={openingId !== null}
                                            onClick={() => void handleSelect(item.id)}
                                            className="w-full rounded-lg border border-gray-200 p-3 text-left transition-colors hover:border-indigo-400 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:hover:border-indigo-500 dark:hover:bg-slate-800"
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <span className="min-w-0 flex-1 truncate font-medium text-gray-900 dark:text-slate-100">
                                                    {item.title}
                                                </span>
                                                {isOpening && <Loader2 className="shrink-0 animate-spin text-indigo-600" size={16} />}
                                            </div>
                                            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500 dark:text-slate-400">
                                                <span>{formatDate(item.createdAt)}</span>
                                                <span className="inline-flex items-center gap-1">
                                                    <Clock size={12} /> {formatTime(item.durationSec)}
                                                </span>
                                                <span>{fillTemplate(text.historyQuestions, { count: item.sentenceCount })}</span>
                                            </p>
                                            <p className="mt-1 text-xs">
                                                {item.lastScore === null || item.lastTotalBlanks === null ? (
                                                    <span className="text-gray-400 dark:text-slate-500">{text.historyNeverDone}</span>
                                                ) : (
                                                    <span className="text-indigo-700 dark:text-indigo-300">
                                                        {fillTemplate(text.historyLastScore, {
                                                            score: item.lastScore,
                                                            total: item.lastTotalBlanks,
                                                            count: item.attemptCount,
                                                        })}
                                                    </span>
                                                )}
                                            </p>
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </div>
            </aside>
        </div>,
        document.body,
    );
}
