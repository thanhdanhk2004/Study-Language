"use client";

import { ChevronDown, Globe, Info, Languages, PenLine, Shuffle, type LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import {
    DEFAULT_WRITING_LANGUAGE,
    WRITING_LEVELS,
    getWritingLanguage,
    type WritingLanguage,
    type WritingLevel,
} from "../../../lib/writing/preferences";
import { USE_PARAGRAPH_MOCK } from "../../../lib/writing/service";
import { useLanguage } from "../../Context/LanguageContext";
import WritingLanguageModal from "./WritingLanguageModal";
import OrderRound from "./OrderRound";
import ParagraphMode from "./ParagraphMode";
import SentenceSession from "./SentenceSession";
import TranslateRound from "./TranslateRound";

type Mode = "order" | "translate" | "paragraph";

export default function WritingPractice() {
    const { t, language } = useLanguage();
    const text = t.writing;

    const [mode, setMode] = useState<Mode>("order");
    const [level, setLevel] = useState<WritingLevel>(1);
    const [writingLanguage, setWritingLanguageState] = useState<WritingLanguage>(DEFAULT_WRITING_LANGUAGE);
    const [pickerOpen, setPickerOpen] = useState(false);

    // localStorage is only available in the browser, so read the saved choice after mount.
    // The sidebar popup fires "writing-language-change" when the choice changes on this page.
    useEffect(() => {
        const sync = () => setWritingLanguageState(getWritingLanguage());
        sync();
        window.addEventListener("writing-language-change", sync);
        return () => window.removeEventListener("writing-language-change", sync);
    }, []);

    const levelLabels: Record<WritingLevel, string> = { 1: text.level1, 2: text.level2, 3: text.level3 };
    const sessionKey = `${language}-${writingLanguage}-${level}`;

    const modes: Array<{ id: Mode; label: string; icon: LucideIcon }> = [
        { id: "order", label: text.modeOrder, icon: Shuffle },
        { id: "translate", label: text.modeTranslate, icon: Languages },
        { id: "paragraph", label: text.modeParagraph, icon: PenLine },
    ];

    return (
        <div className="mx-auto w-full max-w-3xl space-y-4 p-4 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3 sm:flex-nowrap">
                <div className="min-w-0 sm:flex-1">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">{text.title}</h1>
                    <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">{text.subtitle}</p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                    <button
                        type="button"
                        onClick={() => setPickerOpen(true)}
                        title={text.changeLanguage}
                        aria-label={`${text.changeLanguage}: ${text.languageNames[writingLanguage]}`}
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-sm font-medium text-indigo-700 hover:bg-indigo-100 dark:border-indigo-900 dark:bg-indigo-950 dark:text-indigo-300 dark:hover:bg-indigo-900"
                    >
                        <Globe size={16} />
                        {text.languageNames[writingLanguage]}
                    </button>

                    <label className="sr-only" htmlFor="writing-level">
                        {text.levelLabel}
                    </label>
                    <div className="relative">
                        <select
                            id="writing-level"
                            value={level}
                            onChange={(event) => setLevel(Number(event.target.value) as WritingLevel)}
                            className="min-h-10 appearance-none rounded-lg border border-gray-300 bg-white py-1.5 pl-3 pr-9 text-sm font-medium text-gray-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                        >
                            {WRITING_LEVELS.map((value) => (
                                <option key={value} value={value}>
                                    {text.levelLabel} {value} · {levelLabels[value]}
                                </option>
                            ))}
                        </select>
                        <ChevronDown
                            size={16}
                            aria-hidden="true"
                            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-slate-400"
                        />
                    </div>
                </div>
            </div>

            <WritingLanguageModal
                isOpen={pickerOpen}
                onClose={() => setPickerOpen(false)}
                onStart={(chosen) => {
                    setWritingLanguageState(chosen);
                    setPickerOpen(false);
                }}
            />

            {mode === "paragraph" && USE_PARAGRAPH_MOCK && (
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
                    key={`order-${sessionKey}`}
                    mode="order"
                    writingLanguage={writingLanguage}
                    level={level}
                    renderRound={(sentence, onChecked) => <OrderRound sentence={sentence} onChecked={onChecked} />}
                />
            )}
            {mode === "translate" && (
                <SentenceSession
                    key={`translate-${sessionKey}`}
                    mode="translate"
                    writingLanguage={writingLanguage}
                    level={level}
                    renderRound={(sentence, onChecked) => <TranslateRound sentence={sentence} onChecked={onChecked} />}
                />
            )}
            {mode === "paragraph" && <ParagraphMode key={`paragraph-${language}`} />}
        </div>
    );
}
