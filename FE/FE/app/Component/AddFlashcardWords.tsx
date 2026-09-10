"use client";

import {
    ArrowLeft,
    ArrowRight,
    ArrowUpDown,
    FileSpreadsheet,
    GripVertical,
    Image as ImageIcon,
    Layers,
    Lightbulb,
    Plus,
    RefreshCw,
    Settings,
    Trash2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useLanguage } from "../Context/LanguageContext";

type FlashcardWord = {
    id: string;
    front: string;
    back: string;
    example: string;
};

type PendingFlashcardSet = {
    name: string;
    description: string;
    language: string;
};

function createEmptyCard(): FlashcardWord {
    return { id: crypto.randomUUID(), front: "", back: "", example: "" };
}

export default function AddFlashcardWords() {
    const { t } = useLanguage();
    const router = useRouter();
    const [pendingSet, setPendingSet] = useState<PendingFlashcardSet | null>(null);
    const [cards, setCards] = useState<FlashcardWord[]>([createEmptyCard()]);
    const [activeId, setActiveId] = useState(cards[0].id);
    const [isFlipped, setIsFlipped] = useState(false);
    const [visibleExampleIds, setVisibleExampleIds] = useState<Set<string>>(new Set());

    useEffect(() => {
        try {
            const stored = sessionStorage.getItem("pendingFlashcardSet");
            if (stored) {
                setPendingSet(JSON.parse(stored) as PendingFlashcardSet);
            }
        } catch {
            // ignore
        }
    }, []);

    const activeCard = cards.find((card) => card.id === activeId) ?? cards[0];
    const activeIndex = cards.findIndex((card) => card.id === activeCard.id);

    function updateCard(id: string, field: "front" | "back" | "example", value: string) {
        setCards((prev) => prev.map((card) => (card.id === id ? { ...card, [field]: value } : card)));
    }

    function handleAddCard() {
        const newCard = createEmptyCard();
        setCards((prev) => [...prev, newCard]);
        setActiveId(newCard.id);
    }

    function showExampleField(id: string) {
        setVisibleExampleIds((prev) => new Set(prev).add(id));
    }

    function handleRemoveCard(id: string) {
        setCards((prev) => {
            if (prev.length <= 1) {
                return prev;
            }
            const next = prev.filter((card) => card.id !== id);
            if (id === activeId) {
                setActiveId(next[0].id);
            }
            return next;
        });
    }

    function handleBack() {
        router.back();
    }

    function handleSaveAndContinue() {
        try {
            sessionStorage.setItem("flashcardWords", JSON.stringify(cards));
        } catch {
            // ignore
        }
        router.push("/");
    }

    return (
        <div className="min-h-full bg-[#f7f8fc] px-4 py-6 text-slate-900 sm:px-6 lg:px-10 dark:bg-slate-950 dark:text-slate-100">
            <div className="mx-auto max-w-7xl">
                <div>
                    <h1 className="text-xl font-bold tracking-normal">

                        {pendingSet?.name ? <span className="text-blue-600">{pendingSet.name}</span> : null}
                    </h1>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t.flashcardWords.subtitle}</p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={handleAddCard}
                            className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
                        >
                            <Plus size={16} />{t.flashcardWords.addCard}
                        </button>
                        <button type="button" className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800">
                            <FileSpreadsheet size={16} />{t.flashcardWords.importFromExcel}
                        </button>

                    </div>

                </div>

                <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,2.3fr)_minmax(300px,1fr)]">
                    <div className="space-y-4">
                        {cards.map((card, index) => {
                            const isActive = card.id === activeId;
                            return (
                                <article
                                    key={card.id}
                                    onFocus={() => setActiveId(card.id)}
                                    className={`rounded-xl border p-5 transition-colors ${isActive
                                        ? "border-indigo-200 bg-indigo-50/60 dark:border-indigo-500/40 dark:bg-indigo-500/10"
                                        : "border-slate-100 bg-white dark:border-slate-800 dark:bg-slate-900"
                                        }`}
                                >
                                    <div className="flex items-start gap-3">
                                        <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center text-slate-400">
                                            {isActive ? (
                                                <GripVertical size={16} />
                                            ) : (
                                                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                                                    {index + 1}
                                                </span>
                                            )}
                                        </span>

                                        <div className="grid min-w-0 flex-1 gap-4">
                                            <div className="grid gap-4 sm:grid-cols-2">
                                                <FieldInput
                                                    label={isActive ? t.flashcardWords.frontLabel : undefined}
                                                    value={card.front}
                                                    placeholder={t.flashcardWords.frontPlaceholder}
                                                    onFocus={() => setActiveId(card.id)}
                                                    onChange={(value) => updateCard(card.id, "front", value)}
                                                />
                                                <FieldInput
                                                    label={isActive ? t.flashcardWords.backLabel : undefined}
                                                    value={card.back}
                                                    placeholder={t.flashcardWords.backPlaceholder}
                                                    onFocus={() => setActiveId(card.id)}
                                                    onChange={(value) => updateCard(card.id, "back", value)}
                                                />
                                            </div>
                                            {visibleExampleIds.has(card.id) ? (
                                                <FieldTextarea
                                                    label={isActive ? t.flashcardWords.exampleLabel : undefined}
                                                    value={card.example}
                                                    placeholder={t.flashcardWords.examplePlaceholder}
                                                    onFocus={() => setActiveId(card.id)}
                                                    onChange={(value) => updateCard(card.id, "example", value)}
                                                />
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setActiveId(card.id);
                                                        showExampleField(card.id);
                                                    }}
                                                    className="inline-flex w-fit items-center gap-1.5 rounded-md border border-dashed border-slate-300 px-3 py-2 text-xs font-semibold text-slate-500 hover:border-blue-400 hover:text-blue-600 dark:border-slate-600 dark:text-slate-400 dark:hover:border-blue-500 dark:hover:text-blue-400"
                                                >
                                                    <Plus size={14} />{t.flashcardWords.addExampleButton}
                                                </button>
                                            )}
                                        </div>

                                        <div className="flex shrink-0 items-center gap-1">
                                            <button
                                                type="button"
                                                aria-label={t.flashcardWords.addImage}
                                                className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
                                            >
                                                <ImageIcon size={16} />
                                            </button>
                                            <button
                                                type="button"
                                                aria-label={t.flashcardWords.deleteCard}
                                                onClick={() => handleRemoveCard(card.id)}
                                                className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>

                                    {isActive ? (
                                        <p className="mt-2 pl-9 text-xs text-slate-400">
                                            {t.flashcardWords.cardsCountLabel.replace("{count}", String(cards.length))}
                                        </p>
                                    ) : null}
                                </article>
                            );
                        })}

                        <div className="flex items-center justify-between px-1 text-xs text-slate-400">
                            <span>{t.flashcardWords.cardsCountLabel.replace("{count}", String(cards.length))}</span>

                        </div>
                    </div>

                    <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
                        <section className="rounded-lg border border-slate-100 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                            <div className="flex items-center justify-between">
                                <h2 className="text-sm font-bold text-slate-500 dark:text-slate-400">{t.flashcardWords.previewTitle}</h2>
                                <button
                                    type="button"
                                    onClick={() => setIsFlipped((prev) => !prev)}
                                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700"
                                >
                                    <RefreshCw size={13} />{t.flashcardWords.flipCard}
                                </button>
                            </div>

                            <div
                                onClick={() => setIsFlipped((prev) => !prev)}
                                className="mt-4 flex min-h-[180px] cursor-pointer items-center justify-center rounded-lg border border-slate-100 p-4 text-center dark:border-slate-800"
                            >
                                {activeCard.front || activeCard.back || activeCard.example ? (
                                    isFlipped ? (
                                        <div>
                                            <h3 className="text-2xl font-bold">{activeCard.back || "—"}</h3>
                                            {activeCard.example ? (
                                                <div className="mt-4">
                                                    <p className="text-xs font-semibold text-blue-600">{t.flashcardWords.exampleSectionLabel}</p>
                                                    <p className="mt-1 text-sm font-medium">{activeCard.example}</p>
                                                </div>
                                            ) : null}
                                        </div>
                                    ) : (
                                        <h3 className="text-2xl font-bold">{activeCard.front || "—"}</h3>
                                    )
                                ) : (
                                    <p className="text-sm text-slate-400">{t.flashcardWords.emptyPreview}</p>
                                )}
                            </div>

                            {cards.length > 1 ? (
                                <div className="mt-4 flex items-center justify-center gap-1.5">
                                    {cards.map((card) => (
                                        <button
                                            key={card.id}
                                            type="button"
                                            aria-label={card.front || card.id}
                                            onClick={() => setActiveId(card.id)}
                                            className={`h-1.5 rounded-full transition-all ${card.id === activeCard.id ? "w-4 bg-blue-600" : "w-1.5 bg-slate-200 dark:bg-slate-700"
                                                }`}
                                        />
                                    ))}
                                </div>
                            ) : null}
                        </section>

                        <section className="rounded-lg border border-sky-100 bg-sky-50 p-4 dark:border-sky-500/20 dark:bg-sky-500/10">
                            <div className="flex items-center gap-1.5 text-sm font-semibold text-sky-700 dark:text-sky-300">
                                <Lightbulb size={14} />{t.flashcardWords.tipsTitle}
                            </div>
                            <p className="mt-1.5 text-xs text-sky-700/80 dark:text-sky-300/80">{t.flashcardWords.tipsBody}</p>
                        </section>
                    </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                    <button
                        type="button"
                        onClick={handleBack}
                        className="inline-flex items-center gap-2 rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                        <ArrowLeft size={16} />{t.flashcardWords.back}
                    </button>
                    <button
                        type="button"
                        onClick={handleSaveAndContinue}
                        className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
                    >
                        {t.flashcardWords.saveAndContinue}<ArrowRight size={16} />
                    </button>
                </div>
            </div>
        </div>
    );
}

function FieldInput({
    label,
    value,
    placeholder,
    onChange,
    onFocus,
}: {
    label?: string;
    value: string;
    placeholder: string;
    onChange: (value: string) => void;
    onFocus: () => void;
}) {
    return (
        <div className="min-w-0">
            {label ? <label className="mb-1.5 block text-xs font-semibold text-slate-500 dark:text-slate-400">{label}</label> : null}
            <input
                type="text"
                value={value}
                placeholder={placeholder}
                onFocus={onFocus}
                onChange={(event) => onChange(event.target.value)}
                className="block w-full rounded-md border border-slate-200 bg-white p-3 text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
        </div>
    );
}

function FieldTextarea({
    label,
    value,
    placeholder,
    onChange,
    onFocus,
}: {
    label?: string;
    value: string;
    placeholder: string;
    onChange: (value: string) => void;
    onFocus: () => void;
}) {
    return (
        <div className="min-w-0">
            {label ? <label className="mb-1.5 block text-xs font-semibold text-slate-500 dark:text-slate-400">{label}</label> : null}
            <textarea
                value={value}
                placeholder={placeholder}
                onFocus={onFocus}
                onChange={(event) => onChange(event.target.value)}
                rows={2}
                className="block w-full resize-y rounded-md border border-slate-200 bg-white p-3 text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
        </div>
    );
}
