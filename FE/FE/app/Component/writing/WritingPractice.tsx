"use client";

import { Info, Languages, PenLine, Shuffle, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { USE_MOCK } from "../../../lib/writing/service";
import { useLanguage } from "../../Context/LanguageContext";
import OrderRound from "./OrderRound";
import ParagraphMode from "./ParagraphMode";
import SentenceSession from "./SentenceSession";
import TranslateRound from "./TranslateRound";

type Mode = "order" | "translate" | "paragraph";

export default function WritingPractice() {
    const { t, language } = useLanguage();
    const text = t.writing;

    const [mode, setMode] = useState<Mode>("order");

    const modes: Array<{ id: Mode; label: string; icon: LucideIcon }> = [
        { id: "order", label: text.modeOrder, icon: Shuffle },
        { id: "translate", label: text.modeTranslate, icon: Languages },
        { id: "paragraph", label: text.modeParagraph, icon: PenLine },
    ];

    return (
        <div className="mx-auto w-full max-w-3xl space-y-4 p-4 sm:p-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">{text.title}</h1>
                <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">{text.subtitle}</p>
            </div>

            {USE_MOCK && (
                <div
                    role="note"
                    className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200"
                >
                    <Info className="mt-0.5 shrink-0" size={16} />
                    {text.demoBanner}
                </div>
            )}

            <div className="flex flex-wrap gap-2" role="group" aria-label={text.modeGroup}>
                {modes.map(({ id, label, icon: Icon }) => {
                    const isCurrent = id === mode;
                    return (
                        <button
                            key={id}
                            type="button"
                            aria-pressed={isCurrent}
                            onClick={() => setMode(id)}
                            className={`inline-flex min-h-10 items-center gap-2 rounded-lg border px-3 py-1.5 text-sm ${
                                isCurrent
                                    ? "border-indigo-600 bg-indigo-50 font-medium text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"
                                    : "border-gray-300 text-gray-700 hover:bg-gray-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                            }`}
                        >
                            <Icon size={16} /> {label}
                        </button>
                    );
                })}
            </div>

            {/* Keyed so switching mode or UI language starts a fresh session instead of reusing stale prompts. */}
            {mode === "order" && (
                <SentenceSession
                    key={`order-${language}`}
                    mode="order"
                    renderRound={(sentence, onChecked) => <OrderRound sentence={sentence} onChecked={onChecked} />}
                />
            )}
            {mode === "translate" && (
                <SentenceSession
                    key={`translate-${language}`}
                    mode="translate"
                    renderRound={(sentence, onChecked) => <TranslateRound sentence={sentence} onChecked={onChecked} />}
                />
            )}
            {mode === "paragraph" && <ParagraphMode key={`paragraph-${language}`} />}
        </div>
    );
}
