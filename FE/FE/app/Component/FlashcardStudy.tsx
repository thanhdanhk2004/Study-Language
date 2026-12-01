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
    Pencil,
    RefreshCw,
    Share2,
    Shuffle,
    Star,
    Volume2,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useLanguage } from "../Context/LanguageContext";
import { authApis, endpoints } from "../../lib/api";
import { startPageLoading, stopPageLoading } from "./PageProgressBar";
import EditFlashcardModal from "./EditFlashcardModal";
import ShareFlashcardSetModal from "./ShareFlashcardSetModal";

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
    languageId?: number;
};

type FlashcardSetApiResponse = {
    value?: {
        flashcardSetName?: string;
        flashcardSetDescription?: string;
        flashcardSetStatus?: string;
        languageId?: number;
    };
};

type FlashcardListApiResponse = {
    value?: Array<{
        flashcardId?: number;
        vobcabulary?: string;
        meaning?: string;
        example?: string;
        image?: string;
        isLearned?: boolean;
        isStared?: boolean;
    }>;
};

const MASTERY_THRESHOLD = 5;

// Keyed by the Language table's LanguageID.
const SPEECH_LANG_BY_LANGUAGE_ID: Record<number, string> = {
    1: "en-US",
    2: "ja-JP",
    3: "zh-CN",
};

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
    const [originalCards, setOriginalCards] = useState<StudyCard[]>([]);
    const [isShuffled, setIsShuffled] = useState(false);
    const [progress, setProgress] = useState<Record<string, number>>({});
    const [hideMastered, setHideMastered] = useState(false);
    const [showStarredOnly, setShowStarredOnly] = useState(false);
    const [activeTab, setActiveTab] = useState<"study" | "all">("study");
    const [currentIndex, setCurrentIndex] = useState(0);
    const [flippedCardId, setFlippedCardId] = useState<string | null>(null);
    const cardSceneRef = useRef<HTMLDivElement>(null);
    const navDirectionRef = useRef<1 | -1>(1);
    const previousCardIdRef = useRef<string | null>(null);
    const [starredCardIds, setStarredCardIds] = useState<Set<string>>(() => new Set());
    const [isSavingStar, setIsSavingStar] = useState(false);
    const [starErrorCardId, setStarErrorCardId] = useState<string | null>(null);
    // The card (and its audio button) only renders after data loads on the client, so this never causes a hydration mismatch.
    const [isSpeechSupported] = useState(() => typeof window !== "undefined" && "speechSynthesis" in window);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [editingCard, setEditingCard] = useState<StudyCard | null>(null);
    const [isShareOpen, setIsShareOpen] = useState(false);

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

                setSetInfo({ name: setValue?.flashcardSetName, description: setValue?.flashcardSetDescription, status, languageId: setValue?.languageId });

                const rawCards = listResponse.data?.value ?? [];
                const cards: StudyCard[] = rawCards.map((card, index) => ({
                    id: card.flashcardId !== undefined ? String(card.flashcardId) : `card-${index}`,
                    front: card.vobcabulary ?? "",
                    back: card.meaning ?? "",
                    example: card.example ?? "",
                    image: card.image ?? "",
                }));
                setOriginalCards(cards);
                setOrderedCards(cards);
                setIsShuffled(false);

                const serverStarredIds = rawCards
                    .filter((card) => card.isStared)
                    .map((card, index) => (card.flashcardId !== undefined ? String(card.flashcardId) : `card-${index}`));
                setStarredCardIds(new Set(serverStarredIds));
                setStarErrorCardId(null);

                const serverProgressFloor: Record<string, number> = {};
                rawCards.forEach((card, index) => {
                    if (card.isLearned) {
                        const id = card.flashcardId !== undefined ? String(card.flashcardId) : `card-${index}`;
                        serverProgressFloor[id] = MASTERY_THRESHOLD;
                    }
                });

                let localProgress: Record<string, number> = {};
                if (typeof window !== "undefined") {
                    try {
                        const stored = localStorage.getItem(getProgressStorageKey(flashcardSetId));
                        if (stored) {
                            localProgress = JSON.parse(stored);
                        }
                    } catch {
                        // ignore corrupted local progress
                    }
                }

                const mergedProgress: Record<string, number> = { ...localProgress };
                for (const [id, value] of Object.entries(serverProgressFloor)) {
                    mergedProgress[id] = Math.max(mergedProgress[id] ?? 0, value);
                }
                setProgress(mergedProgress);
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
        return orderedCards.filter((card) => {
            if (hideMastered && (progress[card.id] ?? 0) >= MASTERY_THRESHOLD) return false;
            if (showStarredOnly && !starredCardIds.has(card.id)) return false;
            return true;
        });
    }, [orderedCards, hideMastered, progress, showStarredOnly, starredCardIds]);

    useEffect(() => {
        if (currentIndex >= visibleCards.length) {
            setCurrentIndex(Math.max(0, visibleCards.length - 1));
        }
    }, [visibleCards.length, currentIndex]);

    useEffect(() => {
        setFlippedCardId(null);
    }, [currentIndex, activeTab]);

    const currentCard = visibleCards[currentIndex];
    const currentCardId = currentCard?.id;
    // Keyed by card id so a new card never animates in from the previous card's flipped state (which would reveal its answer).
    const isFlipped = currentCard ? flippedCardId === currentCard.id : false;

    useEffect(() => {
        const previousId = previousCardIdRef.current;
        previousCardIdRef.current = currentCardId ?? null;
        const scene = cardSceneRef.current;
        if (!scene || !currentCardId || !previousId || previousId === currentCardId) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const direction = navDirectionRef.current;
        scene.animate(
            [
                { transform: `translateX(${direction * 24}px)` },
                { transform: "translateX(0)" },
            ],
            { duration: 240, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
        );
    }, [currentCardId]);

    // Stop reading the previous word when the card changes or the page unmounts.
    useEffect(() => {
        return () => {
            if (typeof window !== "undefined" && "speechSynthesis" in window) {
                window.speechSynthesis.cancel();
            }
            setIsSpeaking(false);
        };
    }, [currentCardId]);

    const handleSpeakWord = useCallback((word?: string) => {
        const trimmed = word?.trim();
        if (!trimmed || !isSpeechSupported) return;

        const synth = window.speechSynthesis;
        synth.cancel();

        const lang = SPEECH_LANG_BY_LANGUAGE_ID[setInfo?.languageId ?? 1] ?? "en-US";
        const utterance = new SpeechSynthesisUtterance(trimmed);
        utterance.lang = lang;
        utterance.rate = 0.9;
        const voice = synth.getVoices().find((v) => v.lang.replace("_", "-").toLowerCase().startsWith(lang.toLowerCase()));
        if (voice) {
            utterance.voice = voice;
        }
        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);
        synth.speak(utterance);
    }, [isSpeechSupported, setInfo?.languageId]);

    // Auto-read the front word whenever it becomes the visible face: on card change, and when flipping back -> front.
    useEffect(() => {
        if (!currentCard || isFlipped) return;
        handleSpeakWord(currentCard.front);
    }, [currentCardId, isFlipped, currentCard, handleSpeakWord]);

    const currentReviewCount = currentCard ? progress[currentCard.id] ?? 0 : 0;

    const totalCards = orderedCards.length;
    const masteredCount = orderedCards.filter((card) => (progress[card.id] ?? 0) >= MASTERY_THRESHOLD).length;
    const inProgressCount = totalCards - masteredCount;
    const currentCardIsStarred = currentCard ? starredCardIds.has(currentCard.id) : false;
    const currentCardIsLearned = currentReviewCount >= MASTERY_THRESHOLD;

    const goToRelativeIndex = useCallback((delta: number) => {
        navDirectionRef.current = delta < 0 ? -1 : 1;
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
                || editingCard
                || isShareOpen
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

            if (event.key === " ") {
                event.preventDefault();
                if (event.repeat) return;
                const cardId = currentCard.id;
                setFlippedCardId((prev) => (prev === cardId ? null : cardId));
                return;
            }

            if (visibleCards.length <= 1) return;

            if (event.key === "ArrowRight") {
                event.preventDefault();
                handleNextCard();
            } else if (event.key === "ArrowLeft") {
                event.preventDefault();
                handlePreviousCard();
            }
        }

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [activeTab, currentCard, editingCard, isShareOpen, handleNextCard, handlePreviousCard, visibleCards.length]);

    async function handleStarCurrentCard() {
        if (!currentCard || isSavingStar) return;

        const card = currentCard;
        const nextStarred = !currentCardIsStarred;
        setStarErrorCardId(null);
        setIsSavingStar(true);
        try {
            await authApis().put(endpoints.updateProgressFlashcard(card.id), { isStared: nextStarred });
            setStarredCardIds((prev) => {
                const next = new Set(prev);
                if (nextStarred) {
                    next.add(card.id);
                } else {
                    next.delete(card.id);
                }
                return next;
            });
        } catch {
            setStarErrorCardId(card.id);
        } finally {
            setIsSavingStar(false);
        }
    }

    function handleSpeakCurrentCard() {
        handleSpeakWord(currentCard?.front);
    }

    const handleCloseEditCard = useCallback(() => setEditingCard(null), []);

    function handleCardSaved(updated: StudyCard) {
        const replace = (cards: StudyCard[]) => cards.map((card) => (card.id === updated.id ? updated : card));
        setOrderedCards(replace);
        setOriginalCards(replace);
        setEditingCard(null);
    }

    function handleKnowThis() {
        if (!currentCard) return;
        const card = currentCard;
        authApis().put(endpoints.updateProgressFlashcard(card.id), { isLearned: true }).catch(() => {
            // best-effort sync; local progress still updates
        });
        setProgress((prev) => {
            return { ...prev, [card.id]: MASTERY_THRESHOLD };
        });
        goToRelativeIndex(1);
    }

    function handleResetProgress() {
        navDirectionRef.current = -1;
        setCurrentIndex(0);
    }

    function handleShuffle() {
        if (isShuffled) {
            setOrderedCards(originalCards);
            setIsShuffled(false);
        } else {
            setOrderedCards(shuffleArray(originalCards));
            setIsShuffled(true);
        }
        navDirectionRef.current = 1;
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
            navDirectionRef.current = 1;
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
                    <div className="mb-6 flex flex-wrap items-center justify-center gap-3 sm:relative">
                        <h1 className="text-2xl font-bold tracking-normal text-blue-600 lg:px-60">{setInfo?.name}</h1>
                        <div className="flex items-center gap-2 lg:absolute lg:right-0">
                            <button
                                type="button"
                                onClick={() => {
                                    startPageLoading();
                                    router.push(`/flashcard-sets/edit/${flashcardSetId}`);
                                }}
                                className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                <Pencil size={16} />{t.flashcardStudy.editSet}
                            </button>
                            <button
                                type="button"
                                onClick={() => setIsShareOpen(true)}
                                className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                <Share2 size={16} />{t.shareModal.openButton}
                            </button>
                        </div>
                    </div>
                )}

                {totalCards === 0 ? (
                    <div className="mt-8 flex flex-col items-center justify-center gap-2 rounded-lg border border-slate-100 bg-white py-16 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <Inbox size={28} className="text-slate-300 dark:text-slate-600" />
                        <p className="text-sm text-slate-500 dark:text-slate-400">{t.flashcardStudy.emptyState}</p>
                    </div>
                ) : (
                    <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,2.3fr)_minmax(280px,1fr)]">
                        <div className="space-y-4">
                            {activeTab === "study" ? (
                                <>
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <div className="flex flex-wrap items-center gap-3">

                                            <label className="flex items-center gap-2 text-[15px] font-semibold text-slate-600 dark:text-slate-300">
                                                <input
                                                    type="checkbox"
                                                    checked={hideMastered}
                                                    onChange={(event) => setHideMastered(event.target.checked)}
                                                    className="h-4 w-4 cursor-pointer rounded border-slate-300 accent-blue-600 [color-scheme:light] dark:border-slate-600 dark:[color-scheme:dark]"
                                                />
                                                {t.flashcardStudy.hideMastered}
                                            </label>
                                            <label className="flex items-center gap-2 text-[15px] font-semibold text-slate-600 dark:text-slate-300">
                                                <input
                                                    type="checkbox"
                                                    checked={showStarredOnly}
                                                    onChange={(event) => setShowStarredOnly(event.target.checked)}
                                                    className="h-4 w-4 cursor-pointer rounded border-slate-300 accent-blue-600 [color-scheme:light] dark:border-slate-600 dark:[color-scheme:dark]"
                                                />
                                                {t.flashcardStudy.starredOnly}
                                            </label>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={handleShuffle}
                                            aria-pressed={isShuffled}
                                            className={`inline-flex items-center gap-2 rounded-md border px-3.5 py-2 text-sm font-semibold transition-all duration-300 ${isShuffled
                                                ? "border-blue-300 bg-blue-50 text-blue-700 hover:bg-blue-100 dark:border-blue-400/40 dark:bg-blue-500/15 dark:text-blue-200 dark:hover:bg-blue-500/25"
                                                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                                                }`}
                                        >
                                            <Shuffle size={16} className={`transition-transform duration-500 motion-reduce:transition-none ${isShuffled ? "rotate-180" : ""}`} />{t.flashcardStudy.shuffle}
                                        </button>
                                    </div>

                                    {currentCard ? (
                                        <>
                                            {(() => {
                                                const starButton = (
                                                    <button
                                                        type="button"
                                                        onClick={(event) => {
                                                            event.stopPropagation();
                                                            void handleStarCurrentCard();
                                                        }}
                                                        disabled={isSavingStar}
                                                        aria-label={currentCardIsStarred ? t.flashcardStudy.cardStarred : t.flashcardStudy.markCardStar}
                                                        aria-pressed={currentCardIsStarred}
                                                        title={currentCardIsStarred ? t.flashcardStudy.cardStarred : t.flashcardStudy.markCardStar}
                                                        className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.14] text-[#C9DAFF] transition-colors hover:text-amber-300 disabled:cursor-default disabled:hover:text-amber-300 dark:bg-white/10"
                                                    >
                                                        {isSavingStar
                                                            ? <Loader2 size={20} className="animate-spin" />
                                                            : <Star size={20} fill={currentCardIsStarred ? "currentColor" : "none"} className={currentCardIsStarred ? "text-amber-300" : ""} />}
                                                    </button>
                                                );
                                                const cardActions = (
                                                    <div className="absolute right-4 top-4 z-10 flex items-center gap-2">
                                                        {starButton}
                                                        <button
                                                            type="button"
                                                            onClick={(event) => {
                                                                event.stopPropagation();
                                                                setEditingCard(currentCard);
                                                            }}
                                                            aria-label={t.flashcardStudy.editCard}
                                                            title={t.flashcardStudy.editCard}
                                                            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.14] text-[#C9DAFF] transition-colors hover:text-white dark:bg-white/10"
                                                        >
                                                            <Pencil size={18} />
                                                        </button>
                                                    </div>
                                                );
                                                const audioButton = isSpeechSupported ? (
                                                    <button
                                                        type="button"
                                                        onClick={(event) => {
                                                            event.stopPropagation();
                                                            handleSpeakCurrentCard();
                                                        }}
                                                        aria-label={t.flashcardStudy.playPronunciation}
                                                        title={t.flashcardStudy.playPronunciation}
                                                        className={`absolute left-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.14] transition-colors hover:text-white dark:bg-white/10 ${isSpeaking ? "text-white" : "text-[#C9DAFF]"}`}
                                                    >
                                                        <Volume2 size={20} className={isSpeaking ? "animate-pulse motion-reduce:animate-none" : ""} />
                                                    </button>
                                                ) : null;
                                                const progressPercent = ((currentIndex + 1) / visibleCards.length) * 100;

                                                return (
                                                    <div
                                                        ref={cardSceneRef}
                                                        onClick={() => setFlippedCardId((prev) => (prev === currentCard.id ? null : currentCard.id))}
                                                        className="h-[380px] cursor-pointer perspective-[1200px]"
                                                    >
                                                        <div
                                                            key={currentCard.id}
                                                            className={`relative h-full transition-transform duration-500 ease-[cubic-bezier(0.4,0.2,0.2,1)] transform-3d motion-reduce:transition-none ${isFlipped ? "rotate-y-180" : ""}`}
                                                        >
                                                            <CardFace
                                                                text={currentCard.front}
                                                                isHidden={isFlipped}
                                                                actions={cardActions}
                                                                audioButton={audioButton}
                                                                progressPercent={progressPercent}
                                                            />
                                                            <CardFace
                                                                text={currentCard.back}
                                                                example={currentCard.example}
                                                                image={currentCard.image}
                                                                isBack
                                                                isHidden={!isFlipped}
                                                                actions={cardActions}
                                                                progressPercent={progressPercent}
                                                            />
                                                        </div>
                                                    </div>
                                                );
                                            })()}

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
                                                {!currentCardIsLearned && (
                                                    <button
                                                        type="button"
                                                        onClick={handleKnowThis}
                                                        className="cursor-pointer inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700"
                                                    >
                                                        <CheckCircle2 size={16} />{t.flashcardStudy.iKnowThis}
                                                    </button>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={handleResetProgress}
                                                    className="cursor-pointer inline-flex items-center gap-2 rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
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
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                                    className={`flex-1 rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${activeTab === "all"
                                        ? "bg-blue-600 text-white shadow-sm"
                                        : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                                        }`}
                                >
                                    {t.flashcardStudy.allCardsTab}
                                </button>
                            </div>
                            <h2 className="text-lg font-extrabold">{t.flashcardStudy.statsTitle}</h2>
                            <StatCard icon={Layers} iconClass="bg-blue-100 text-blue-600 dark:bg-blue-500/10 dark:text-blue-300" label={t.flashcardStudy.totalCards} value={totalCards} />
                            <StatCard icon={CheckCircle2} iconClass="bg-emerald-100 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300" label={t.flashcardStudy.mastered} value={masteredCount} />
                            <StatCard icon={NotebookText} iconClass="bg-amber-100 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300" label={t.flashcardStudy.inProgress} value={inProgressCount} />
                            <StatCard icon={Star} iconClass="bg-rose-100 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300" label={t.flashcardStudy.starredCards} value={starredCardIds.size} />
                        </div>
                    </div>
                )}
            </div>

            {editingCard ? (
                <EditFlashcardModal
                    key={editingCard.id}
                    card={editingCard}
                    flashcardSetId={flashcardSetId}
                    onClose={handleCloseEditCard}
                    onSaved={handleCardSaved}
                />
            ) : null}
            {isShareOpen ? (
                <ShareFlashcardSetModal flashcardSetId={flashcardSetId} onClose={() => setIsShareOpen(false)} />
            ) : null}
        </div>
    );
}

function CardFace({
    text,
    example,
    image,
    isBack = false,
    isHidden,
    actions,
    audioButton,
    progressPercent,
}: {
    text: string;
    example?: string;
    image?: string;
    isBack?: boolean;
    isHidden: boolean;
    actions: ReactNode;
    audioButton?: ReactNode;
    progressPercent: number;
}) {
    // Tracked by URL so a new image (e.g. after editing the card) gets another chance to load.
    const [failedImage, setFailedImage] = useState<string | null>(null);
    const showImage = Boolean(image) && failedImage !== image;

    return (
        <div
            aria-hidden={isHidden}
            inert={isHidden}
            className={`absolute inset-0 flex flex-col items-center justify-center overflow-hidden rounded-2xl bg-[linear-gradient(140deg,#1E3A8A_0%,#1E4FD1_52%,#2F6FEB_100%)] p-8 text-center text-[#F8FAFF] shadow-[0_28px_56px_-24px_rgba(30,64,175,0.55),0_8px_18px_-8px_rgba(30,64,175,0.3)] ring-1 ring-inset ring-white/10 backface-hidden dark:bg-[linear-gradient(140deg,#13204A_0%,#1A3484_55%,#1F4BC4_100%)] dark:text-[#F1F5FF] dark:shadow-[0_30px_60px_-28px_rgba(37,99,235,0.55)] dark:ring-blue-400/20 ${isBack ? "rotate-y-180" : ""}`}
        >
            <div aria-hidden="true" className="pointer-events-none absolute -left-[120px] -top-[180px] h-[420px] w-[420px] rounded-full bg-blue-300/20 blur-[70px] dark:bg-blue-400/15" />
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-[160px] -right-[100px] h-[360px] w-[360px] rounded-full bg-sky-400/35 blur-[80px] dark:bg-cyan-400/20" />
            {audioButton}
            {actions}

            {showImage ? (
                // Top padding keeps the image panel clear of the star/edit buttons.
                <div className="relative z-10 grid h-full w-full grid-cols-2 items-center gap-4 pt-6 sm:gap-8">
                    <div className="min-w-0">
                        <h2 className="break-words text-2xl font-bold leading-tight tracking-[-0.01em] sm:text-4xl">{text || "—"}</h2>
                        {example ? (
                            <p className="mt-3 break-words text-sm font-medium text-[#BFD4FF] sm:text-base dark:text-[#A9C2F5]">{example}</p>
                        ) : null}
                    </div>
                    <div className="flex h-full max-h-[260px] min-h-0 items-center justify-center rounded-xl bg-white/[0.08] p-4 ring-1 ring-inset ring-white/15">
                        <img
                            src={image}
                            alt=""
                            onError={() => setFailedImage(image ?? null)}
                            className="max-h-full max-w-full object-contain"
                        />
                    </div>
                </div>
            ) : (
                <div className="relative z-10 max-w-2xl">
                    <h2 className="break-words text-4xl font-bold leading-tight tracking-[-0.01em] sm:text-5xl">{text || "—"}</h2>
                    {example ? (
                        <p className="mt-3 text-base font-medium text-[#BFD4FF] dark:text-[#A9C2F5]">{example}</p>
                    ) : null}
                </div>
            )}

            <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[5px] bg-white/[0.14] dark:bg-white/[0.08]">
                <div
                    className="h-full rounded-r bg-sky-300 transition-[width] duration-300 dark:bg-sky-400"
                    style={{ width: `${progressPercent}%` }}
                />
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
                <p className="text-[13px] font-semibold text-slate-500 dark:text-slate-400">{label}</p>
                <p className="mt-1 text-[26px] font-extrabold leading-tight">{value}</p>
            </div>
            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md ${iconClass}`}>
                <Icon size={17} />
            </span>
        </section>
    );
}
