"use client";

import {
    ArrowLeft,
    ArrowRight,
    ArrowUpDown,
    CheckCircle2,
    FileSpreadsheet,
    GripVertical,
    Image as ImageIcon,
    Layers,
    Lightbulb,
    Loader2,
    Pencil,
    Plus,
    RefreshCw,
    Settings,
    Trash2,
    X,
} from "lucide-react";

import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLanguage } from "../Context/LanguageContext";
import { authApis, endpoints } from "../../lib/api";
import { uploadImageToCloudinary } from "../../lib/cloudinary";
import { startPageLoading, stopPageLoading } from "./PageProgressBar";


type FlashcardWord = {
    id: string;
    flashcardId?: number;
    front: string;
    back: string;
    example: string;
    image?: string;
};

type FlashcardSetInfo = {
    name?: string;
    description?: string;
};

type FlashcardSetApiResponse = {
    value?: {
        flashcardSetName?: string;
        flashcardSetDescription?: string;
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

type DraftPayload = {
    cards: FlashcardWord[];
    visibleExampleIds: string[];
};

type SyncStatus = "idle" | "saving" | "saved" | "error";

const DRAFT_SYNC_DELAY_MS = 800;

function createEmptyCard(): FlashcardWord {
    return { id: crypto.randomUUID(), front: "", back: "", example: "" };
}

function getDraftStorageKey(flashcardSetId: number) {
    return `flashcardDraft:${flashcardSetId}`;
}

function cardSnapshot(card: FlashcardWord) {
    return JSON.stringify({ front: card.front, back: card.back, example: card.example, image: card.image ?? "" });
}

function hasContent(card: FlashcardWord) {
    return Boolean(card.front.trim() || card.back.trim() || card.example.trim());
}

export default function AddFlashcardWords() {
    const { t } = useLanguage();
    const router = useRouter();
    const params = useParams<{ id?: string }>();
    const searchParams = useSearchParams();

    const [flashcardSetId, setFlashcardSetId] = useState<number>(() => {
        if (params?.id) {
            const parsed = Number(params.id);
            if (!Number.isNaN(parsed)) return parsed;
        }
        return NaN;
    });

    useEffect(() => {
        let resolvedId = NaN;
        if (params?.id) {
            const parsed = Number(params.id);
            if (!Number.isNaN(parsed)) resolvedId = parsed;
        } else {
            const queryId = searchParams?.get("setId") || searchParams?.get("id");
            if (queryId) {
                const parsed = Number(queryId);
                if (!Number.isNaN(parsed)) resolvedId = parsed;
            } else if (typeof window !== "undefined") {
                const stored = sessionStorage.getItem("newFlashcardSetId");
                if (stored) {
                    const parsed = Number(stored);
                    if (!Number.isNaN(parsed)) resolvedId = parsed;
                }
            }
        }

        if (!Number.isNaN(resolvedId)) {
            setFlashcardSetId(resolvedId);
        } else {
            router.replace("/");
        }
    }, [params?.id, searchParams, router]);

    const [setInfo, setSetInfo] = useState<FlashcardSetInfo | null>(null);
    const [cards, setCards] = useState<FlashcardWord[]>([createEmptyCard()]);
    const [activeId, setActiveId] = useState(cards[0].id);
    const [isFlipped, setIsFlipped] = useState(false);
    const [visibleExampleIds, setVisibleExampleIds] = useState<Set<string>>(new Set());
    const [isDraftLoaded, setIsDraftLoaded] = useState(false);
    const [syncStatus, setSyncStatus] = useState<SyncStatus>("idle");
    const [isPublishing, setIsPublishing] = useState(false);
    const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
    const [editingField, setEditingField] = useState<"name" | "description" | null>(null);
    const [editValue, setEditValue] = useState("");
    const [imageTargetCardId, setImageTargetCardId] = useState<string | null>(null);
    const [uploadingImageId, setUploadingImageId] = useState<string | null>(null);
    const imageInputRef = useRef<HTMLInputElement | null>(null);
    const [isSavingSetInfo, setIsSavingSetInfo] = useState(false);
    const syncedSnapshotsRef = useRef<Map<string, string>>(new Map());
    const focusCardIdRef = useRef<string | null>(null);

    // After "Add card", focus the new card's first input so the user can type right away.
    useEffect(() => {
        const id = focusCardIdRef.current;
        if (!id) return;
        focusCardIdRef.current = null;
        const input = document.querySelector<HTMLInputElement>(`[data-card-id="${id}"] input`);
        input?.focus();
        input?.scrollIntoView({ block: "center", behavior: "smooth" });
    }, [cards]);

    const draftStorageKey = Number.isNaN(flashcardSetId) ? "" : getDraftStorageKey(flashcardSetId);

    // Load the flashcard set's info and words from the server.
    useEffect(() => {
        if (Number.isNaN(flashcardSetId)) {
            return;
        }

        let isCancelled = false;

        async function loadInitialData() {
            try {
                const [setResponse, listResponse] = await Promise.all([
                    authApis().get<FlashcardSetApiResponse>(endpoints.getFlashcardSet(flashcardSetId)),
                    authApis().get<FlashcardListApiResponse>(endpoints.getListFlashcard(flashcardSetId)),
                ]);

                if (isCancelled) {
                    return;
                }

                const setValue = setResponse.data?.value;
                setSetInfo({ name: setValue?.flashcardSetName, description: setValue?.flashcardSetDescription });

                const flashcards = listResponse.data?.value ?? [];
                if (flashcards.length) {
                    const serverCards: FlashcardWord[] = flashcards.map((card) => ({
                        id: crypto.randomUUID(),
                        flashcardId: card.flashcardId,
                        front: card.vobcabulary ?? "",
                        back: card.meaning ?? "",
                        example: card.example ?? "",
                        image: card.image ?? "",
                    }));
                    setCards(serverCards);
                    setActiveId(serverCards[0].id);
                    setVisibleExampleIds((prev) => {
                        const next = new Set(prev);
                        serverCards.forEach((card) => {
                            if (card.example.trim()) {
                                next.add(card.id);
                            }
                        });
                        return next;
                    });
                    serverCards.forEach((card) => {
                        if (card.flashcardId) {
                            syncedSnapshotsRef.current.set(card.id, cardSnapshot(card));
                        }
                    });
                }
            } catch {
                // ignore, keep whatever default state we already have
            }

            if (!isCancelled) {
                setIsDraftLoaded(true);
            }
        }

        loadInitialData();
        return () => {
            isCancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [flashcardSetId]);

    // Persist the draft locally immediately so it survives closing the browser or navigating back.
    useEffect(() => {
        if (!isDraftLoaded || Number.isNaN(flashcardSetId) || !draftStorageKey) {
            return;
        }
        try {
            const payload: DraftPayload = { cards, visibleExampleIds: Array.from(visibleExampleIds) };
            localStorage.setItem(draftStorageKey, JSON.stringify(payload));
        } catch {
            // ignore
        }
    }, [cards, visibleExampleIds, isDraftLoaded, draftStorageKey, flashcardSetId]);


    // Debounce-sync draft cards with the backend as soon as they have data.
    useEffect(() => {
        if (!isDraftLoaded || Number.isNaN(flashcardSetId)) {
            return;
        }
        const timeout = setTimeout(() => {
            syncDraftCards(flashcardSetId);
        }, DRAFT_SYNC_DELAY_MS);
        return () => clearTimeout(timeout);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [cards, isDraftLoaded, flashcardSetId]);

    async function syncDraftCards(setId: number) {
        const dirtyCards = cards.filter((card) => hasContent(card) && syncedSnapshotsRef.current.get(card.id) !== cardSnapshot(card));
        if (dirtyCards.length === 0) {
            return;
        }

        setSyncStatus("saving");
        try {
            for (const card of dirtyCards) {
                const snapshot = cardSnapshot(card);
                const body = {
                    flashcardSetId: setId,
                    vobcabulary: card.front,
                    meaning: card.back,
                    example: card.example,
                    image: card.image ?? "",
                    status: "draft",
                };

                if (card.flashcardId) {
                    await authApis().put(endpoints.updateFlashcard, { flashcardId: card.flashcardId, ...body });
                } else {
                    const response = await authApis().post<{ value?: number }>(endpoints.createFlashcard, body);
                    const newFlashcardId = response.data?.value;
                    setCards((prev) => prev.map((c) => (c.id === card.id ? { ...c, flashcardId: newFlashcardId } : c)));
                }
                syncedSnapshotsRef.current.set(card.id, snapshot);
            }
            setSyncStatus("saved");
        } catch {
            setSyncStatus("error");
        }
    }

    const activeCard = cards.find((card) => card.id === activeId) ?? cards[0];
    const activeIndex = cards.findIndex((card) => card.id === activeCard.id);

    function updateCard(id: string, field: "front" | "back" | "example", value: string) {
        setCards((prev) => prev.map((card) => (card.id === id ? { ...card, [field]: value } : card)));
    }

    function handleAddCard() {
        const newCard = createEmptyCard();
        focusCardIdRef.current = newCard.id;
        setCards((prev) => [...prev, newCard]);
        setActiveId(newCard.id);
    }

    function showExampleField(id: string) {
        setVisibleExampleIds((prev) => new Set(prev).add(id));
    }

    function handleChooseImage(id: string) {
        setImageTargetCardId(id);
        imageInputRef.current?.click();
    }

    async function handleImageFileChange(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        const cardId = imageTargetCardId;
        event.target.value = "";
        setImageTargetCardId(null);

        if (!file || !cardId) {
            return;
        }

        setUploadingImageId(cardId);
        try {
            const imageUrl = await uploadImageToCloudinary(file);
            setCards((prev) => prev.map((card) => (card.id === cardId ? { ...card, image: imageUrl } : card)));

            const card = cards.find((c) => c.id === cardId);
            if (card && card.flashcardId && !Number.isNaN(flashcardSetId)) {
                const updatedCard = { ...card, image: imageUrl };
                await authApis().put(endpoints.updateFlashcard, {
                    flashcardId: card.flashcardId,
                    flashcardSetId,
                    vobcabulary: updatedCard.front,
                    meaning: updatedCard.back,
                    example: updatedCard.example,
                    image: imageUrl,
                    status: "draft",
                });
                syncedSnapshotsRef.current.set(cardId, cardSnapshot(updatedCard));
            }
        } catch {
            setSyncStatus("error");
        } finally {
            setUploadingImageId(null);
        }
    }

    function handleRemoveImage(id: string) {
        setCards((prev) => prev.map((card) => (card.id === id ? { ...card, image: undefined } : card)));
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
        startPageLoading();
        router.push("/");
    }

    function openEditModal(field: "name" | "description") {
        setEditingField(field);
        setEditValue((field === "name" ? setInfo?.name : setInfo?.description) ?? "");
    }

    function closeEditModal() {
        setEditingField(null);
        setEditValue("");
    }

    async function handleUpdateSetInfo() {
        if (!editingField || Number.isNaN(flashcardSetId)) {
            return;
        }

        const payload: { Name?: string; Description?: string } = {};
        if (editingField === "name") {
            payload.Name = editValue;
        } else if (editingField === "description") {
            payload.Description = editValue;
        }

        setIsSavingSetInfo(true);
        try {
            await authApis().patch(endpoints.updateFlashcardSet(flashcardSetId), payload);
            setSetInfo((prev) => ({
                ...prev,
                ...(editingField === "name" ? { name: editValue } : { description: editValue }),
            }));
            closeEditModal();
        } catch {
            setSyncStatus("error");
        } finally {
            setIsSavingSetInfo(false);
        }
    }

    async function handleSaveAndContinue() {
        if (Number.isNaN(flashcardSetId)) {
            startPageLoading();
            router.push("/");
            return;
        }

        setIsPublishing(true);
        startPageLoading();
        const startTime = Date.now();
        try {
            console.log("Saving flashcards...", cards);
            for (const card of cards) {
                const body = {
                    flashcardSetId,
                    vobcabulary: card.front,
                    meaning: card.back,
                    example: card.example,
                    image: card.image ?? "",
                    status: "published",
                };

                if (card.flashcardId) {
                    await authApis().put(endpoints.updateFlashcard, { flashcardId: card.flashcardId, ...body });
                } else {
                    await authApis().post(endpoints.createFlashcard, body);
                }
            }

            await authApis().patch(endpoints.updateFlashcardSet(flashcardSetId), {
                Status: "published",
            });

            if (draftStorageKey) {
                localStorage.removeItem(draftStorageKey);
            }
            if (typeof window !== "undefined") {
                sessionStorage.removeItem("newFlashcardSetId");
            }

            // Đảm bảo hiệu ứng xoay (spinner) hiển thị tầm 3s (3000ms) trước khi hiện modal thành công
            const elapsed = Date.now() - startTime;
            const remaining = Math.max(0, 3000 - elapsed);
            if (remaining > 0) {
                await new Promise((resolve) => setTimeout(resolve, remaining));
            }

            setIsSuccessModalOpen(true);
        } catch {
            setSyncStatus("error");
        } finally {
            setIsPublishing(false);
            stopPageLoading();
        }
    }



    return (
        <div className="min-h-full bg-[#f7f8fc] px-4 py-6 text-slate-900 sm:px-6 lg:px-10 dark:bg-slate-950 dark:text-slate-100">
            <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageFileChange}
            />
            <div className="mx-auto max-w-7xl">
                <div>
                    <h1 className="flex items-center gap-2 text-xl font-bold tracking-normal">
                        {setInfo?.name ? <span className="text-blue-600">{setInfo.name}</span> : null}
                        <button
                            type="button"
                            onClick={() => openEditModal("name")}
                            aria-label={t.flashcardWords.editNameTitle}
                            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
                        >
                            <Pencil size={14} />
                        </button>
                    </h1>
                    <p className="mt-1 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                        {setInfo?.description}
                        <button
                            type="button"
                            onClick={() => openEditModal("description")}
                            aria-label={t.flashcardWords.editDescriptionTitle}
                            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
                        >
                            <Pencil size={14} />
                        </button>
                    </p>
                    {syncStatus !== "idle" ? (
                        <p className={`mt-1 text-xs font-medium ${syncStatus === "error" ? "text-red-500" : "text-slate-400"}`}>
                            {syncStatus === "saving" ? t.flashcardWords.draftSaving : syncStatus === "saved" ? t.flashcardWords.draftSaved : t.flashcardWords.draftError}
                        </p>
                    ) : null}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                        <button type="button" className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800">
                            <FileSpreadsheet size={16} />{t.flashcardWords.importFromExcel}
                        </button>

                    </div>

                </div>

                <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,2.3fr)_minmax(300px,1fr)]">
                    <div className="space-y-4">
                        {cards.map((card, index) => {
                            const isActive = card.id === activeId;
                            return (
                                <article
                                    key={card.id}
                                    data-card-id={card.id}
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
                                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                                                <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                                                    <div className={card.image ? "min-w-0 sm:flex-1" : "w-full"}>
                                                        <FieldTextarea
                                                            label={isActive ? t.flashcardWords.exampleLabel : undefined}
                                                            value={card.example}
                                                            placeholder={t.flashcardWords.examplePlaceholder}
                                                            onFocus={() => setActiveId(card.id)}
                                                            onChange={(value) => updateCard(card.id, "example", value)}
                                                            minHeightClassName={card.image ? "min-h-[128px]" : undefined}
                                                        />
                                                    </div>
                                                    {card.image ? (
                                                        <div className={`relative h-32 w-32 shrink-0 self-center sm:self-start ${isActive ? "sm:mt-6" : ""}`}>
                                                            <img
                                                                src={card.image}
                                                                alt=""
                                                                className="h-full w-full rounded-lg border border-slate-200 bg-white object-contain shadow-sm dark:border-slate-700 dark:bg-slate-800"
                                                            />
                                                            <button
                                                                type="button"
                                                                aria-label={t.flashcardWords.removeImage}
                                                                onClick={() => handleRemoveImage(card.id)}
                                                                className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-slate-800 text-white shadow-sm hover:bg-slate-900"
                                                            >
                                                                <X size={14} />
                                                            </button>
                                                        </div>
                                                    ) : null}
                                                </div>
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
                                                onClick={() => handleChooseImage(card.id)}
                                                disabled={uploadingImageId === card.id}
                                                className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:cursor-not-allowed disabled:opacity-60 dark:hover:bg-slate-800"
                                            >
                                                {uploadingImageId === card.id ? (
                                                    <Loader2 size={16} className="animate-spin" />
                                                ) : (
                                                    <ImageIcon size={16} />
                                                )}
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

                        <div className="flex justify-center">
                            <button
                                type="button"
                                onClick={handleAddCard}
                                className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
                            >
                                <Plus size={16} />{t.flashcardWords.addCard}
                            </button>
                        </div>
                        <p className="px-1 text-xs text-slate-400">
                            {t.flashcardWords.cardsCountLabel.replace("{count}", String(cards.length))}
                        </p>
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
                                        <div
                                            className={`flex w-full items-center gap-4 ${activeCard.image ? "justify-between text-left" : "justify-center text-center"
                                                }`}
                                        >
                                            <div className="min-w-0">
                                                <h3 className="text-2xl font-bold">{activeCard.back || "—"}</h3>
                                                {activeCard.example ? (
                                                    <div className="mt-4">
                                                        <p className="text-xs font-semibold text-blue-600">{t.flashcardWords.exampleSectionLabel}</p>
                                                        <p className="mt-1 text-sm font-medium">{activeCard.example}</p>
                                                    </div>
                                                ) : null}
                                            </div>
                                            {activeCard.image ? (
                                                <img
                                                    src={activeCard.image}
                                                    alt=""
                                                    className="h-24 w-24 shrink-0 rounded-lg border border-slate-200 bg-white object-contain shadow-sm dark:border-slate-700 dark:bg-slate-800"
                                                />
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
                        disabled={isPublishing}
                        className="inline-flex min-w-[160px] items-center justify-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-75"
                    >
                        {isPublishing ? (
                            <>
                                <Loader2 size={16} className="animate-spin" />
                                <span>{t.flashcardWords.saving}</span>
                            </>
                        ) : (
                            <>
                                <span>{t.flashcardWords.saveAndContinue}</span>
                                <ArrowRight size={16} />
                            </>
                        )}
                    </button>

                </div>
            </div>

            {isSuccessModalOpen && typeof document !== "undefined"
                ? createPortal(
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
                        <div className="w-full max-w-sm rounded-xl bg-white p-6 text-center shadow-2xl dark:bg-slate-900">
                            <CheckCircle2 size={40} className="mx-auto text-emerald-500" />
                            <h2 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">{t.flashcardWords.publishSuccessTitle}</h2>
                            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">{t.flashcardWords.publishSuccessMessage}</p>
                            <button
                                type="button"
                                onClick={() => {
                                    startPageLoading();
                                    router.push(`/flashcard-set/${flashcardSetId}`);
                                }}
                                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
                            >
                                {t.flashcardWords.continueButton}
                            </button>

                        </div>
                    </div>,
                    document.body
                )
                : null}

            {editingField && typeof document !== "undefined"
                ? createPortal(
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4" onClick={closeEditModal}>
                        <div
                            className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl dark:bg-slate-900"
                            onClick={(event) => event.stopPropagation()}
                        >
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                                {editingField === "name" ? t.flashcardWords.editNameTitle : t.flashcardWords.editDescriptionTitle}
                            </h2>
                            {editingField === "name" ? (
                                <input
                                    type="text"
                                    value={editValue}
                                    onChange={(event) => setEditValue(event.target.value)}
                                    className="mt-3 block w-full rounded-md border border-slate-200 bg-white p-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                                />
                            ) : (
                                <textarea
                                    value={editValue}
                                    onChange={(event) => setEditValue(event.target.value)}
                                    rows={3}
                                    className="mt-3 block w-full resize-y rounded-md border border-slate-200 bg-white p-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                                />
                            )}
                            <div className="mt-5 flex items-center justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={closeEditModal}
                                    disabled={isSavingSetInfo}
                                    className="inline-flex items-center gap-2 rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-70 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                                >
                                    {t.flashcardWords.cancelButton}
                                </button>
                                <button
                                    type="button"
                                    onClick={handleUpdateSetInfo}
                                    disabled={isSavingSetInfo}
                                    className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
                                >
                                    {t.flashcardWords.updateButton}
                                </button>
                            </div>
                        </div>
                    </div>,
                    document.body
                )
                : null}
        </div>
    );
}

function FieldInput({
    label,
    value,
    placeholder,
    disabled = false,
    onChange,
    onFocus,
}: {
    label?: string;
    value: string;
    placeholder: string;
    disabled?: boolean;
    onChange: (value: string) => void;
    onFocus: () => void;
}) {
    return (
        <div className="min-w-0">
            {label ? <label className="mb-1.5 block text-xs font-semibold text-slate-500 dark:text-slate-400">{label}</label> : null}
            <input
                type="text"
                value={value}
                disabled={disabled}
                placeholder={placeholder}
                onFocus={onFocus}
                onChange={(event) => onChange(event.target.value)}
                className="block w-full rounded-md border border-slate-200 bg-white p-3 text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:disabled:bg-slate-800/60 dark:disabled:text-slate-500"
            />
        </div>
    );
}

function FieldTextarea({
    label,
    value,
    placeholder,
    disabled = false,
    onChange,
    onFocus,
    minHeightClassName,
}: {
    label?: string;
    value: string;
    placeholder: string;
    disabled?: boolean;
    onChange: (value: string) => void;
    onFocus: () => void;
    minHeightClassName?: string;
}) {
    return (
        <div className="min-w-0">
            {label ? <label className="mb-1.5 block text-xs font-semibold text-slate-500 dark:text-slate-400">{label}</label> : null}
            <textarea
                value={value}
                disabled={disabled}
                placeholder={placeholder}
                onFocus={onFocus}
                onChange={(event) => onChange(event.target.value)}
                rows={3}
                className={`block w-full resize-y rounded-md border border-slate-200 bg-white p-3 text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:disabled:bg-slate-800/60 dark:disabled:text-slate-500 ${minHeightClassName ?? ""}`}
            />
        </div>
    );
}

