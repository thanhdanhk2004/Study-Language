"use client";

import {
    ArrowLeft,
    ArrowRight,
    CheckCircle2,
    ChevronDown,
    Inbox,
    Layers,
    Loader2,
    NotebookText,
    RefreshCw,
    Shuffle,
    Sparkles,
    Star,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useLanguage } from "../Context/LanguageContext";
import { authApis, endpoints } from "../../lib/api";
import { startPageLoading, stopPageLoading } from "./PageProgressBar";

type StudyCard = {
    id: string;
    front: string;
    back: string;
    example: string;
    image?: string;
};

type SetInfo = {
    name?: string;
    description?: string;
    status?: string;
};

type FlashcardSetApiResponse = {
    value?: {
        flashcardSetName?: string;
        flashcardSetDescription?: string;
        flashcardSetStatus?: string;
    };
};

type FlashcardListApiResponse = {
    value?: Array<{
        flashcardId?: number;
        vobcabulary?: string;
        meaning?: string;
        example?: string;
        image?: string;
    }>;
};

const MASTERY_THRESHOLD = 5;

function getProgressStorageKey(flashcardSetId: number) {
    return `flashcardProgress:${flashcardSetId}`;
}

function shuffleArray<T>(items: T[]): T[] {
    const next = [...items];
    for (let i = next.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [next[i], next[j]] = [next[j], next[i]];
    }
    return next;
}

export default function FlashcardStudy() {
    const { t } = useLanguage();
    const router = useRouter();
    const params = useParams<{ id: string }>();

    const flashcardSetId = useMemo(() => {
        const parsed = Number(params?.id);
        return Number.isNaN(parsed) ? NaN : parsed;
    }, [params?.id]);

    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [setInfo, setSetInfo] = useState<SetInfo | null>(null);
    const [orderedCards, setOrderedCards] = useState<StudyCard[]>([]);
    const [progress, setProgress] = useState<Record<string, number>>({});
    const [hideMastered, setHideMastered] = useState(false);
    const [activeTab, setActiveTab] = useState<"study" | "all">("study");
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);
    const [starredCardIds, setStarredCardIds] = useState<Set<string>>(() => new Set());
    const [isSavingStar, setIsSavingStar] = useState(false);
    const [starErrorCardId, setStarErrorCardId] = useState<string | null>(null);

    useEffect(() => {
        if (Number.isNaN(flashcardSetId)) {
            router.replace("/");
            return;
        }

        let isCancelled = false;

        async function loadData() {
            setIsLoading(true);
            setLoadError(false);
            try {
                const [setResponse, listResponse] = await Promise.all([
                    authApis().get<FlashcardSetApiResponse>(endpoints.getFlashcardSet(flashcardSetId)),
                    authApis().get<FlashcardListApiResponse>(endpoints.getListFlashcard(flashcardSetId)),
                ]);

                if (isCancelled) {
                    return;
                }

                const setValue = setResponse.data?.value;
                const status = setValue?.flashcardSetStatus;

                if (status?.toLowerCase() === "draft") {
                    startPageLoading();
                    router.replace(`/flashcard-sets/edit/${flashcardSetId}`);
                    return;
                }

                setSetInfo({ name: setValue?.flashcardSetName, description: setValue?.flashcardSetDescription, status });

                const cards: StudyCard[] = (listResponse.data?.value ?? []).map((card, index) => ({
                    id: card.flashcardId !== undefined ? String(card.flashcardId) : `card-${index}`,
                    front: card.vobcabulary ?? "",
                    back: card.meaning ?? "",
                    example: card.example ?? "",
                    image: card.image ?? "",
                }));
                setOrderedCards(cards);
                setStarredCardIds(new Set());
                setStarErrorCardId(null);

                if (typeof window !== "undefined") {
                    try {
                        const stored = localStorage.getItem(getProgressStorageKey(flashcardSetId));
                        if (stored) {
                            setProgress(JSON.parse(stored));
                        }
                    } catch {
                        // ignore corrupted local progress
                    }
                }
            } catch {
                if (!isCancelled) {
                    setLoadError(true);
                }
            } finally {
                if (!isCancelled) {
                    setIsLoading(false);
                }
            }
        }

        loadData();
        return () => {
            isCancelled = true;
        };
    }, [flashcardSetId, router]);

    useEffect(() => {
        if (isLoading || Number.isNaN(flashcardSetId)) {
            return;
        }
        try {
            localStorage.setItem(getProgressStorageKey(flashcardSetId), JSON.stringify(progress));
        } catch {
            // ignore
        }
    }, [progress, isLoading, flashcardSetId]);

    const visibleCards = useMemo(() => {
        if (!hideMastered) {
            return orderedCards;
        }
        return orderedCards.filter((card) => (progress[card.id] ?? 0) < MASTERY_THRESHOLD);
    }, [orderedCards, hideMastered, progress]);

    useEffect(() => {
        if (currentIndex >= visibleCards.length) {
            setCurrentIndex(Math.max(0, visibleCards.length - 1));
        }
    }, [visibleCards.length, currentIndex]);

    useEffect(() => {
        setIsFlipped(false);
    }, [currentIndex, activeTab]);

    const currentCard = visibleCards[currentIndex];
    const currentReviewCount = currentCard ? progress[currentCard.id] ?? 0 : 0;

    const totalCards = orderedCards.length;
    const masteredCount = orderedCards.filter((card) => (progress[card.id] ?? 0) >= MASTERY_THRESHOLD).length;
    const notStartedCount = orderedCards.filter((card) => (progress[card.id] ?? 0) === 0).length;
    const inProgressCount = totalCards - masteredCount - notStartedCount;
    const currentCardIsStarred = currentCard ? starredCardIds.has(currentCard.id) : false;

    const goToRelativeIndex = useCallback((delta: number) => {
        setCurrentIndex((prev) => {
            if (visibleCards.length === 0) return 0;
            return (prev + delta + visibleCards.length) % visibleCards.length;
        });
    }, [visibleCards.length]);

    const handlePreviousCard = useCallback(() => {
        goToRelativeIndex(-1);
    }, [goToRelativeIndex]);

    const handleNextCard = useCallback(() => {
        goToRelativeIndex(1);
    }, [goToRelativeIndex]);

    useEffect(() => {
        function handleKeyDown(event: KeyboardEvent) {
            if (
                activeTab !== "study"
                || !currentCard
                || visibleCards.length <= 1
                || event.altKey
                || event.ctrlKey
                || event.metaKey
            ) {
                return;
            }

            const target = event.target;
            if (
                target instanceof HTMLElement
                && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
            ) {
                return;
            }

            if (event.key === ">" || (event.shiftKey && event.code === "Period")) {
                event.preventDefault();
                handleNextCard();
            } else if (event.key === "<" || (event.shiftKey && event.code === "Comma")) {
                event.preventDefault();
                handlePreviousCard();
            }
        }

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [activeTab, currentCard, handleNextCard, handlePreviousCard, visibleCards.length]);

    async function handleStarCurrentCard() {
        if (!currentCard || currentCardIsStarred || isSavingStar) return;

        const card = currentCard;
        setStarErrorCardId(null);
        setIsSavingStar(true);
        try {
            await authApis().put(endpoints.updateProgressFlashcard(card.id), { isStart: true });
            setStarredCardIds((prev) => new Set(prev).add(card.id));
        } catch {
            setStarErrorCardId(card.id);
        } finally {
            setIsSavingStar(false);
        }
    }

    function handleKnowThis() {
        if (!currentCard) return;
        setProgress((prev) => ({
            ...prev,
            [currentCard.id]: Math.min(MASTERY_THRESHOLD, (prev[currentCard.id] ?? 0) + 1),
        }));
        goToRelativeIndex(1);
    }

    function handleResetProgress() {
        if (!currentCard) return;
        setProgress((prev) => ({ ...prev, [currentCard.id]: 0 }));
    }

    function handleShuffle() {
        setOrderedCards((prev) => shuffleArray(prev));
        setCurrentIndex(0);
    }

    function handleBack() {
        startPageLoading();
        router.push("/");
    }

    function jumpToCard(cardId: string) {
        setHideMastered(false);
        setActiveTab("study");
        const index = orderedCards.findIndex((card) => card.id === cardId);
        if (index !== -1) {
            setCurrentIndex(index);
        }
    }

    if (isLoading) {
        return (
            <div className="flex min-h-full items-center justify-center bg-[#f7f8fc] px-4 py-16 dark:bg-slate-950">
                <Loader2 size={28} className="animate-spin text-blue-600" />
            </div>
        );
    }

    if (loadError) {
        return (
            <div className="flex min-h-full flex-col items-center justify-center gap-3 bg-[#f7f8fc] px-4 py-16 text-center dark:bg-slate-950">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{t.flashcardStudy.loadError}</p>
                <button
                    type="button"
                    onClick={handleBack}
                    className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
                >
                    <ArrowLeft size={16} />{t.flashcardStudy.backToDashboard}
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-full bg-[#f7f8fc] px-4 py-6 text-slate-900 sm:px-6 lg:px-10 dark:bg-slate-950 dark:text-slate-100">
            <div className="mx-auto max-w-6xl">
                {totalCards !== 0 && (
                    <div className="mb-6">
                        <h1 className="text-2xl font-bold tracking-normal text-blue-600">{setInfo?.name}</h1>
                    </div>
                )}

                {totalCards === 0 ? (
                    <div className="mt-8 flex flex-col items-center justify-center gap-2 rounded-lg border border-slate-100 bg-white py-16 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <Inbox size={28} className="text-slate-300 dark:text-slate-600" />
                        <p className="text-sm text-slate-500 dark:text-slate-400">{t.flashcardStudy.emptyState}</p>
                    </div>
                ) : (
                    <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,2.3fr)_minmax(280px,1fr)]">
                        <div className="space-y-4">
                            {activeTab === "study" ? (
                                <>
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <div className="flex flex-wrap items-center gap-3">

                                            <label className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300">
                                                <input
                                                    type="checkbox"
                                                    checked={hideMastered}
                                                    onChange={(event) => setHideMastered(event.target.checked)}
                                                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 dark:border-slate-600"
                                                />
                                                {t.flashcardStudy.hideMastered}
                                            </label>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={handleShuffle}
                                            className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                                        >
                                            <Shuffle size={16} />{t.flashcardStudy.shuffle}
                                        </button>
                                    </div>

                                    {currentCard ? (
                                        <>
                                            <div
                                                onClick={() => setIsFlipped((prev) => !prev)}
                                                className="relative flex min-h-[410px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 p-8 text-center text-white shadow-sm"
                                            >
                                                <button
                                                    type="button"
                                                    onClick={(event) => {
                                                        event.stopPropagation();
                                                        void handleStarCurrentCard();
                                                    }}
                                                    disabled={currentCardIsStarred || isSavingStar}
                                                    aria-label={currentCardIsStarred ? t.flashcardStudy.cardStarred : t.flashcardStudy.markCardStar}
                                                    aria-pressed={currentCardIsStarred}
                                                    title={currentCardIsStarred ? t.flashcardStudy.cardStarred : t.flashcardStudy.markCardStar}
                                                    className="absolute right-6 top-6 rounded p-1 text-white/60 transition-colors hover:text-amber-300 disabled:cursor-default disabled:hover:text-amber-300"
                                                >
                                                    {isSavingStar
                                                        ? <Loader2 size={20} className="animate-spin" />
                                                        : <Star size={20} fill={currentCardIsStarred ? "currentColor" : "none"} className={currentCardIsStarred ? "text-amber-300" : ""} />}
                                                </button>
                                                <Sparkles size={14} className="absolute bottom-8 left-8 text-white/40" />

                                                <div className="mt-6 max-w-lg">
                                                    <h2 className="text-3xl font-bold sm:text-4xl">
                                                        {isFlipped ? currentCard.back || "—" : currentCard.front || "—"}
                                                    </h2>
                                                    {isFlipped && currentCard.example ? (

                                                        <p className="mt-4 text-sm font-medium text-white/85">{currentCard.example}</p>
                                                    ) : null}

                                                </div>


                                            </div>

                                            {starErrorCardId === currentCard.id && (
                                                <p role="alert" className="text-center text-sm text-red-600 dark:text-red-400">
                                                    {t.flashcardStudy.starError}
                                                </p>
                                            )}

                                            <div className="flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                                                <button
                                                    type="button"
                                                    onClick={handlePreviousCard}
                                                    disabled={visibleCards.length <= 1}
                                                    className="inline-flex items-center gap-2 rounded-md border border-slate-200 px-3.5 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                                                >
                                                    <ArrowLeft size={16} />{t.flashcardStudy.previous}
                                                </button>
                                                <span className="text-sm text-slate-500 dark:text-slate-400">
                                                    {t.flashcardStudy.cardOfLabel
                                                        .replace("{current}", String(currentIndex + 1))
                                                        .replace("{total}", String(visibleCards.length))}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={handleNextCard}
                                                    disabled={visibleCards.length <= 1}
                                                    className="inline-flex items-center gap-2 rounded-md border border-slate-200 px-3.5 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                                                >
                                                    {t.flashcardStudy.next}<ArrowRight size={16} />
                                                </button>
                                            </div>
                                            <div className="flex flex-wrap items-center justify-center gap-3">
                                                <button
                                                    type="button"
                                                    onClick={handleKnowThis}
                                                    className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700"
                                                >
                                                    <CheckCircle2 size={16} />{t.flashcardStudy.iKnowThis}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={handleResetProgress}
                                                    className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                                                >
                                                    <RefreshCw size={16} />{t.flashcardStudy.resetProgress}
                                                </button>
                                            </div>

                                        </>
                                    ) : (
                                        <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-slate-100 bg-white py-16 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
                                            <CheckCircle2 size={28} className="text-emerald-500" />
                                            <p className="text-sm text-slate-500 dark:text-slate-400">{t.flashcardStudy.allMasteredState}</p>
                                        </div>
                                    )}
                                </>
                            ) : (
                                <div className="grid gap-3 sm:grid-cols-2">
                                    {orderedCards.map((card) => {
                                        const reviewCount = progress[card.id] ?? 0;
                                        const status = reviewCount >= MASTERY_THRESHOLD ? "mastered" : reviewCount > 0 ? "inProgress" : "notStarted";
                                        const badgeClass =
                                            status === "mastered"
                                                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
                                                : status === "inProgress"
                                                    ? "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300"
                                                    : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300";
                                        const badgeLabel =
                                            status === "mastered"
                                                ? t.flashcardStudy.mastered
                                                : status === "inProgress"
                                                    ? t.flashcardStudy.inProgress
                                                    : t.flashcardStudy.notStarted;
                                        return (
                                            <article
                                                key={card.id}
                                                onClick={() => jumpToCard(card.id)}
                                                className="cursor-pointer rounded-lg border border-slate-100 bg-white p-4 shadow-sm transition-colors hover:border-blue-200 hover:bg-blue-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/40 dark:hover:bg-blue-500/10"
                                            >
                                                <div className="flex items-start justify-between gap-2">
                                                    <h3 className="truncate text-sm font-semibold">{card.front || "—"}</h3>
                                                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${badgeClass}`}>
                                                        {badgeLabel}
                                                    </span>
                                                </div>
                                                <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">{card.back || "—"}</p>
                                            </article>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
                            <div className="inline-flex w-full items-center gap-1 rounded-full border border-slate-200 bg-white p-1 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                                <button
                                    type="button"
                                    onClick={() => setActiveTab("study")}
                                    className={`flex-1 rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${activeTab === "study"
                                        ? "bg-blue-600 text-white shadow-sm"
                                        : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                                        }`}
                                >
                                    {t.flashcardStudy.studyModeTab}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setActiveTab("all")}
                                    className="flex-1 rounded-full px-4 py-1.5 text-sm font-semibold text-slate-500 transition-colors hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                                >
                                    {t.flashcardStudy.allCardsTab}
                                </button>
                            </div>
                            <h2 className="text-base font-bold">{t.flashcardStudy.statsTitle}</h2>
                            <StatCard icon={Layers} iconClass="bg-blue-100 text-blue-600 dark:bg-blue-500/10 dark:text-blue-300" label={t.flashcardStudy.totalCards} value={totalCards} />
                            <StatCard icon={CheckCircle2} iconClass="bg-emerald-100 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300" label={t.flashcardStudy.mastered} value={masteredCount} />
                            <StatCard icon={NotebookText} iconClass="bg-amber-100 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300" label={t.flashcardStudy.inProgress} value={inProgressCount} />
                            <StatCard icon={Inbox} iconClass="bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300" label={t.flashcardStudy.notStarted} value={notStartedCount} />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

function StatCard({
    icon: Icon,
    iconClass,
    label,
    value,
}: {
    icon: typeof Layers;
    iconClass: string;
    label: string;
    value: number;
}) {
    return (
        <section className="flex items-center gap-3 rounded-lg border border-slate-100 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
                <p className="mt-0.5 text-xl font-bold">{value}</p>
            </div>
            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md ${iconClass}`}>
                <Icon size={17} />
            </span>
        </section>
    );
}
