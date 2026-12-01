import {
    BookOpen,
    Brain,
    Check,
    Combine,
    Eye,
    Flame,
    Gamepad2,
    GraduationCap,
    Headphones,
    Languages,
    Layers3,
    LibraryBig,
    Mic2,
    Pencil,
    Plus,
    ShieldCheck,
    Sparkles,
    Upload,
    type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "../Context/LanguageContext";
import CreateFlashcardModal from "./CreateFlashcardModal";
import MergeFlashcardSetsModal, { type MergeCandidate } from "./MergeFlashcardSetsModal";
import Pagination from "./Pagination";
import { useAuth } from "../Context/AuthContext";
import { authApis, endpoints } from "../../lib/api";
import { startPageLoading } from "./PageProgressBar";


type ProfileApiResponse = {
    value?: {
        fullName?: string;
    };
};

type DashboardStats = {
    totalFlashcards: number;
    totalFlashcardSets: number;
    totalFlashcardSetsStudied: number;
    currentStreak: number;
};

type DashboardApiResponse = {
    isSuccess?: boolean;
    value?: DashboardStats;
};

type FlashcardSet = {
    flashcardSetId?: number;
    id?: number;
    flashcardSetName?: string;
    flashcardSetDescription?: string;
    flashcardSetStatus?: string;
    cardsCount?: number;
    totalCards?: number;
    wordCount?: number;
};

type FlashcardSetsApiResponse = {
    value?: {
        flashcardSets?: FlashcardSet[];
        totalItem?: number;
        totalFlashcards?: number;
    };
};

type SharedFlashcardSet = {
    shareId: number;
    flashcardSetId: number;
    flashcardSetName?: string;
    flashcardSetDescription?: string | null;
    ownerName?: string | null;
    permissionId?: number;
    permissionName?: string;
    message?: string | null;
    totalCards?: number;
    learnedCards?: number;
};

type SharedFlashcardSetsApiResponse = {
    isSuccess?: boolean;
    value?: {
        flashcardSets?: SharedFlashcardSet[];
        totalItem?: number;
    };
};

type DashboardTab = "mine" | "shared";

const FLASHCARD_SETS_PAGE_SIZE = 10;
const SHARED_SETS_PAGE_SIZE = 10;
const SEEN_SHARES_STORAGE_KEY = "seenSharedFlashcardShareIds";

function readSeenShareIds(): number[] {
    try {
        const parsed: unknown = JSON.parse(localStorage.getItem(SEEN_SHARES_STORAGE_KEY) ?? "[]");
        return Array.isArray(parsed) ? parsed.filter((id): id is number => typeof id === "number") : [];
    } catch {
        return [];
    }
}

function writeSeenShareIds(ids: number[]) {
    try {
        localStorage.setItem(SEEN_SHARES_STORAGE_KEY, JSON.stringify(ids));
    } catch {
        // storage unavailable, the "new" marker simply won't persist
    }
}

const SET_ICONS: Array<{ icon: LucideIcon; iconClass: string }> = [
    { icon: Layers3, iconClass: "bg-blue-600" },
    { icon: BookOpen, iconClass: "bg-emerald-600" },
    { icon: Languages, iconClass: "bg-violet-600" },
    { icon: Headphones, iconClass: "bg-amber-500" },
    { icon: Mic2, iconClass: "bg-rose-600" },
    { icon: Sparkles, iconClass: "bg-cyan-600" },
];

export default function DashboardHome() {
    const { t } = useLanguage();
    const router = useRouter();
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const { isLogin } = useAuth();
    const [fullname, setFullname] = useState<string | undefined>(undefined);
    const [flashcardSets, setFlashcardSets] = useState<FlashcardSet[]>([]);
    const [totalItems, setTotalItems] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const createdSetIdRef = useRef<number | null>(null);
    const [activeTab, setActiveTab] = useState<DashboardTab>("mine");
    const [sharedSets, setSharedSets] = useState<SharedFlashcardSet[]>([]);
    const [sharedTotal, setSharedTotal] = useState(0);
    const [sharedPage, setSharedPage] = useState(1);
    const [sharedError, setSharedError] = useState(false);
    const [seenShareIds, setSeenShareIds] = useState<number[]>([]);
    const [stats, setStats] = useState<DashboardStats | null>(null);

    const currentStreak = stats?.currentStreak ?? 0;
    const studiedPercent = stats && stats.totalFlashcardSets > 0
        ? Math.round((stats.totalFlashcardSetsStudied / stats.totalFlashcardSets) * 100)
        : 0;

    const totalPages = Math.max(1, Math.ceil(totalItems / FLASHCARD_SETS_PAGE_SIZE));
    const sharedTotalPages = Math.max(1, Math.ceil(sharedTotal / SHARED_SETS_PAGE_SIZE));
    const newSharedCount = sharedSets.filter((set) => !seenShareIds.includes(set.shareId)).length;

    // Merge: the selection lives here (not per tab/page) so it survives pagination and tab switches.
    const [selectionMode, setSelectionMode] = useState(false);
    const [selectedSets, setSelectedSets] = useState<MergeCandidate[]>([]);
    const [isMergeOpen, setIsMergeOpen] = useState(false);
    const selectedIds = new Set(selectedSets.map((set) => set.id));
    const selectedCardsKnown = selectedSets.length > 0 && selectedSets.every((set) => set.totalCards !== undefined);
    const selectedCards = selectedSets.reduce((sum, set) => sum + (set.totalCards ?? 0), 0);

    function toggleSelected(candidate: MergeCandidate) {
        setSelectedSets((current) =>
            current.some((set) => set.id === candidate.id)
                ? current.filter((set) => set.id !== candidate.id)
                : [...current, candidate]
        );
    }

    function selectionKeyDown(event: ReactKeyboardEvent, candidate: MergeCandidate) {
        if (event.key === " " || event.key === "Enter") {
            event.preventDefault();
            toggleSelected(candidate);
        }
    }

    function exitSelectionMode() {
        setSelectionMode(false);
        setSelectedSets([]);
        setIsMergeOpen(false);
    }

    function handleMerged(newFlashcardSetId: number) {
        exitSelectionMode();
        startPageLoading();
        // The merged set is a draft, so land on its edit page (same as opening a draft from this list).
        router.push(`/flashcard-sets/edit/${newFlashcardSetId}`);
    }

    function openSharedSet(set: SharedFlashcardSet) {
        const next = seenShareIds.includes(set.shareId) ? seenShareIds : [...seenShareIds, set.shareId];
        if (next !== seenShareIds) {
            setSeenShareIds(next);
            writeSeenShareIds(next);
        }
        startPageLoading();
        router.push(`/flashcard-set/${set.flashcardSetId}`);
    }

    const reviews = [
        { question: t.dashboard.review1Question, category: t.dashboard.review1Category, status: t.dashboard.overdue, statusClass: "bg-rose-100 text-rose-700" },
        { question: t.dashboard.review2Question, category: t.dashboard.review2Category, status: t.dashboard.dueToday, statusClass: "bg-amber-100 text-amber-700" },
        { question: t.dashboard.review3Question, category: t.dashboard.review3Category, status: t.dashboard.dueSoon, statusClass: "bg-blue-100 text-blue-700" },
    ];

    useEffect(() => {
        if (!isLogin) {
            return;
        }

        const fetchProfile = async () => {
            try {
                const api = authApis();
                const response = await api.get<ProfileApiResponse>(endpoints.getProfile);
                setFullname(response.data?.value?.fullName);
            } catch {
                // ignore, keep default avatar
            }
        };
        fetchProfile();
    }, [isLogin]);

    useEffect(() => {
        if (!isLogin) {
            return;
        }

        const fetchStats = async () => {
            try {
                const response = await authApis().get<DashboardApiResponse>(endpoints.getDashboard);
                setStats(response.data?.isSuccess ? response.data.value ?? null : null);
            } catch {
                setStats(null);
            }
        };
        fetchStats();
    }, [isLogin]);

    useEffect(() => {
        if (!isLogin) {
            return;
        }

        const fetchFlashcardSets = async () => {
            try {
                const response = await authApis().get<FlashcardSetsApiResponse>(endpoints.getFlashcardSets, {
                    params: {
                        page: currentPage,
                        pageNumber: FLASHCARD_SETS_PAGE_SIZE,
                    },
                });
                const value = response.data?.value;
                setFlashcardSets(value?.flashcardSets ?? []);
                setTotalItems(value?.totalItem ?? value?.totalFlashcards ?? 0);
            } catch {
                setFlashcardSets([]);
                setTotalItems(0);
            }
        };
        fetchFlashcardSets();
    }, [currentPage, isLogin]);

    useEffect(() => {
        if (!isLogin) {
            return;
        }

        const fetchSharedSets = async () => {
            try {
                const response = await authApis().get<SharedFlashcardSetsApiResponse>(endpoints.getSharedFlashcardSets, {
                    params: {
                        page: sharedPage,
                        pageSize: SHARED_SETS_PAGE_SIZE,
                    },
                });
                const value = response.data?.value;
                setSharedSets(value?.flashcardSets ?? []);
                setSharedTotal(value?.totalItem ?? 0);
                setSeenShareIds(readSeenShareIds());
                setSharedError(response.data?.isSuccess === false);
            } catch {
                setSharedSets([]);
                setSharedTotal(0);
                setSharedError(true);
            }
        };
        fetchSharedSets();
    }, [sharedPage, isLogin]);


    return (
        <div className="min-h-full bg-[#f7f8fc] px-4 py-6 text-slate-900 sm:px-6 lg:px-10 dark:bg-slate-950 dark:text-slate-100">
            <div className="mx-auto max-w-6xl">
                <section className="flex flex-col gap-4 rounded-lg border border-slate-100 bg-white px-5 py-4 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
                    <div>
                        <h1 className="text-xl font-bold tracking-normal">{t.dashboard.welcome}, {fullname ? fullname : "learner"}</h1>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t.dashboard.welcomeSubtitle}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            aria-pressed={selectionMode}
                            onClick={() => (selectionMode ? exitSelectionMode() : setSelectionMode(true))}
                            className={`inline-flex items-center justify-center gap-2 rounded-md border px-4 py-2 text-sm font-semibold shadow-sm transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${selectionMode
                                ? "border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-200"
                                : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                                }`}
                        >
                            <Combine size={16} />{t.mergeModal.openButton}
                        </button>
                        <button type="button" onClick={() => setIsCreateModalOpen(true)} className="inline-flex items-center justify-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"><Plus size={16} />{t.dashboard.createButton}</button>
                    </div>
                </section>

                <CreateFlashcardModal
                    isOpen={isCreateModalOpen}
                    onClose={() => setIsCreateModalOpen(false)}
                    onCreate={async (data) => {
                        const response = await authApis().post<{ value?: number }>(endpoints.createFlashcardSet, data);
                        createdSetIdRef.current = response.data?.value ?? null;
                    }}
                    onSuccess={() => {
                        if (createdSetIdRef.current !== null) {
                            if (typeof window !== "undefined") {
                                sessionStorage.setItem("newFlashcardSetId", String(createdSetIdRef.current));
                            }
                            startPageLoading();
                            router.push("/flashcard-sets/new");
                        }
                    }}
                />

                <section className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard icon={Layers3} iconClass="bg-amber-100 text-amber-600" label={t.dashboard.totalSets} value={String(stats?.totalFlashcardSets ?? 0)} footer={t.dashboard.viewLibrary} />
                    <StatCard icon={LibraryBig} iconClass="bg-violet-100 text-violet-600" label={t.dashboard.studiedSets} value={`${stats?.totalFlashcards ?? 0}`} />
                    <StatCard icon={Brain} iconClass="bg-blue-100 text-blue-600" label={t.dashboard.totalFlashcards} value={String(stats?.totalFlashcardSetsStudied ?? 0)} footer={t.dashboard.viewLibrary} />
                    <StatCard icon={Flame} iconClass="bg-emerald-100 text-emerald-600" label={t.dashboard.learningStreak} value={`${currentStreak} ${t.dashboard.daysUnit}`} footer={currentStreak > 0 ? t.dashboard.streakKeepGoing : t.dashboard.streakStart} />
                </section>

                <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.8fr)_minmax(290px,0.9fr)]">
                    <section className="flex min-h-[30rem] flex-col rounded-lg border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <h2 className="text-base font-bold text-center">{t.dashboard.flashcardSetsTitle}</h2>
                        <div role="tablist" aria-label={t.dashboard.flashcardSetsTitle} className="mt-3 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                            <TabButton id="tab-mine" panelId="panel-sets" selected={activeTab === "mine"} onSelect={() => setActiveTab("mine")}>
                                {t.dashboard.mineTab}
                            </TabButton>
                            <TabButton id="tab-shared" panelId="panel-sets" selected={activeTab === "shared"} onSelect={() => setActiveTab("shared")}>
                                {t.dashboard.sharedTab}
                                {newSharedCount > 0 ? (
                                    <span aria-hidden="true" className="ml-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-blue-600 px-1.5 text-xs font-semibold text-white">
                                        {newSharedCount}
                                    </span>
                                ) : null}
                            </TabButton>
                        </div>
                        <p role="status" aria-live="polite" className="sr-only">
                            {newSharedCount > 0 ? t.dashboard.sharedNewCount.replace("{count}", String(newSharedCount)) : ""}
                        </p>
                        <div id="panel-sets" role="tabpanel" aria-labelledby={activeTab === "mine" ? "tab-mine" : "tab-shared"} className="flex flex-1 flex-col">
                            {activeTab === "shared" ? (
                                <>
                                    {sharedError ? (
                                        <p role="alert" className="mt-4 text-center text-sm text-red-600 dark:text-red-400">{t.dashboard.sharedLoadError}</p>
                                    ) : sharedSets.length > 0 ? (
                                        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                            {sharedSets.map((set) => (
                                                <SharedSetCard
                                                    key={set.shareId}
                                                    set={set}
                                                    isNew={!seenShareIds.includes(set.shareId)}
                                                    onOpen={() => openSharedSet(set)}
                                                    labels={t.dashboard}
                                                    selectionMode={selectionMode}
                                                    selected={selectedIds.has(set.flashcardSetId)}
                                                    selectLabel={t.mergeModal.selectSetLabel.replace("{name}", set.flashcardSetName || "Untitled set")}
                                                    onToggle={() => toggleSelected({
                                                        id: set.flashcardSetId,
                                                        name: set.flashcardSetName || "Untitled set",
                                                        totalCards: set.totalCards,
                                                        isShared: true,
                                                    })}
                                                />
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="mt-6 text-center">
                                            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{t.dashboard.sharedEmpty}</p>
                                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t.dashboard.sharedEmptyHint}</p>
                                        </div>
                                    )}
                                    {sharedTotalPages > 1 ? (
                                        <Pagination
                                            currentPage={sharedPage}
                                            totalPages={sharedTotalPages}
                                            onPageChange={setSharedPage}
                                            previousLabel={t.dashboard.paginationPrevious}
                                            nextLabel={t.dashboard.paginationNext}
                                            className="mt-auto pt-4"
                                        />
                                    ) : null}
                                </>
                            ) : (
                                <>
                                    {flashcardSets.length > 0 ? (
                                        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                            {flashcardSets.map((set, index) => {
                                                const { icon: Icon, iconClass } = SET_ICONS[index % SET_ICONS.length];
                                                const name = set.flashcardSetName || "Untitled set";
                                                const status = set.flashcardSetStatus ?? "unknown";
                                                const cardsCount = set.cardsCount ?? set.totalCards ?? set.wordCount;
                                                const meta = set.flashcardSetDescription || (cardsCount !== undefined ? t.dashboard.cardsCountLabel.replace("{count}", String(cardsCount)) : "");
                                                const setId = set.flashcardSetId ?? set.id;
                                                const isDraft = status?.toLowerCase() === "draft";
                                                const candidate: MergeCandidate | null = setId === undefined ? null : { id: setId, name, totalCards: cardsCount, isShared: false };
                                                const selected = setId !== undefined && selectedIds.has(setId);
                                                return (
                                                    <article
                                                        key={setId ?? `${name}-${index}`}
                                                        onClick={() => {
                                                            if (setId === undefined) return;
                                                            if (selectionMode) {
                                                                if (candidate) toggleSelected(candidate);
                                                                return;
                                                            }
                                                            startPageLoading();
                                                            if (isDraft) {
                                                                router.push(`/flashcard-sets/edit/${setId}`);
                                                            } else {
                                                                router.push(`/flashcard-set/${setId}`);
                                                            }
                                                        }}
                                                        {...(selectionMode && candidate
                                                            ? {
                                                                role: "checkbox",
                                                                "aria-checked": selected,
                                                                "aria-label": t.mergeModal.selectSetLabel.replace("{name}", name),
                                                                tabIndex: 0,
                                                                onKeyDown: (event: ReactKeyboardEvent) => selectionKeyDown(event, candidate),
                                                            }
                                                            : {})}
                                                        className={`group relative flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors hover:border-blue-200 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-600 dark:hover:border-blue-500/40 dark:hover:bg-blue-500/10 ${selected
                                                            ? "border-blue-500 bg-blue-50 dark:border-blue-500/60 dark:bg-blue-500/10"
                                                            : "border-slate-100 bg-white dark:border-slate-800 dark:bg-slate-900"
                                                            }`}
                                                    >
                                                        {selectionMode ? <SelectIndicator selected={selected} /> : null}
                                                        <NameTooltip text={`${name}${isDraft ? " (Draft)" : ""}`} />
                                                        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-white transition-transform group-hover:scale-105 ${iconClass}`}>
                                                            <Icon size={18} />
                                                        </span>
                                                        <div className="min-w-0">
                                                            <h3 className="truncate text-sm font-medium">{name} {isDraft ? "(Draft)" : ""}</h3>
                                                            {meta ? <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">{meta}</p> : null}
                                                        </div>
                                                    </article>
                                                );
                                            })}
                                        </div>
                                    ) : (

                                        <div className="mt-3 flex flex-col items-center gap-3">
                                            <p className="text-center text-sm text-slate-500 dark:text-slate-400">{t.dashboard.noFlashcardSets}</p>
                                            <button type="button" onClick={() => setIsCreateModalOpen(true)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"><Plus size={16} />{t.dashboard.createButton}</button>
                                        </div>
                                    )}

                                    {totalPages > 1 ? (
                                        <Pagination
                                            currentPage={currentPage}
                                            totalPages={totalPages}
                                            onPageChange={setCurrentPage}
                                            previousLabel={t.dashboard.paginationPrevious}
                                            nextLabel={t.dashboard.paginationNext}
                                            className="mt-auto pt-4"
                                        />
                                    ) : null}
                                </>
                            )}
                        </div>
                    </section>

                    <div className="space-y-5">
                        <section className="rounded-lg border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"><h2 className="text-base font-bold text-center">{t.dashboard.quickActions}</h2><div className="mt-3 grid grid-cols-2 gap-2"><QuickAction icon={Upload} label={t.dashboard.uploadContent} /><QuickAction icon={LibraryBig} label={t.dashboard.myLibrary} /><QuickAction icon={Gamepad2} label={t.dashboard.playGames} /><QuickAction icon={GraduationCap} label={t.dashboard.learningPaths} /></div></section>
                        <section className="rounded-lg border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"><div className="flex items-center justify-between gap-3"><h2 className="text-base font-bold">{t.dashboard.dueForReview}</h2><button type="button" className="text-xs font-semibold text-blue-600 hover:text-blue-700">{t.dashboard.viewAll}</button></div><div className="mt-3 space-y-2">{reviews.map((review) => <article key={review.question} className="rounded-md border border-slate-100 px-3 py-2.5 dark:border-slate-800"><div className="flex items-start justify-between gap-2"><div className="min-w-0"><h3 className="truncate text-xs font-semibold">{review.question}</h3><p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{review.category}</p></div><span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${review.statusClass}`}>{review.status}</span></div></article>)}</div></section>
                    </div>
                </div>

                {selectionMode ? (
                    <section
                        aria-label={t.mergeModal.openButton}
                        className="sticky bottom-4 z-30 mt-5 flex flex-col gap-3 rounded-lg border border-blue-200 bg-white px-4 py-3 shadow-lg sm:flex-row sm:items-center sm:justify-between dark:border-blue-500/40 dark:bg-slate-900"
                    >
                        <div className="min-w-0">
                            <p role="status" aria-live="polite" className="text-sm font-semibold">
                                {selectedSets.length === 0
                                    ? t.mergeModal.selectionHint
                                    : `${t.mergeModal.selectionCount.replace("{count}", String(selectedSets.length))}${selectedCardsKnown ? ` · ${t.mergeModal.selectionCards.replace("{count}", String(selectedCards))}` : ""}`}
                            </p>
                            {selectedSets.length === 1 ? (
                                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{t.mergeModal.selectionNeedMore}</p>
                            ) : null}
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            {selectedSets.length > 0 ? (
                                <button
                                    type="button"
                                    onClick={() => setSelectedSets([])}
                                    className="rounded-md px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600 dark:text-slate-300 dark:hover:bg-slate-800"
                                >
                                    {t.mergeModal.clearSelection}
                                </button>
                            ) : null}
                            <button
                                type="button"
                                onClick={exitSelectionMode}
                                className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                {t.mergeModal.exitSelection}
                            </button>
                            <button
                                type="button"
                                onClick={() => setIsMergeOpen(true)}
                                disabled={selectedSets.length < 2}
                                className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <Combine size={16} />{t.mergeModal.continueButton}
                            </button>
                        </div>
                    </section>
                ) : null}

                {isMergeOpen ? (
                    <MergeFlashcardSetsModal
                        sets={selectedSets}
                        onSetsChange={setSelectedSets}
                        onClose={() => setIsMergeOpen(false)}
                        onMerged={handleMerged}
                    />
                ) : null}
            </div>
        </div>
    );
}

function SelectIndicator({ selected }: { selected: boolean }) {
    return (
        <span
            aria-hidden="true"
            className={`mt-2.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 transition-colors ${selected
                ? "border-blue-600 bg-blue-600 text-white"
                : "border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900"
                }`}
        >
            {selected ? <Check size={14} strokeWidth={3} /> : null}
        </span>
    );
}

function StatCard({ icon: Icon, iconClass, label, value, footer, progress }: { icon: LucideIcon; iconClass: string; label: string; value: string; footer?: string; progress?: number }) {
    return <section className="rounded-lg border border-slate-100 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"><div className="flex items-start gap-3"><span className={`flex h-8 w-8 items-center justify-center rounded-md ${iconClass}`}><Icon size={17} /></span><div><p className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p><p className="mt-0.5 text-xl font-bold">{value}</p></div></div>{progress !== undefined ? <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"><span className="block h-full rounded-full bg-violet-600 transition-[width]" style={{ width: `${progress}%` }} /></div> : <p className="mt-3 text-xs font-semibold text-blue-600">{footer}{footer?.startsWith("View") ? " →" : ""}</p>}</section>;
}

function QuickAction({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
    return <button type="button" className="flex min-h-20 flex-col items-center justify-center gap-2 rounded-md border border-slate-100 text-xs font-semibold transition-colors hover:border-blue-200 hover:bg-blue-50 dark:border-slate-800 dark:hover:bg-slate-800"><Icon size={18} className="text-blue-600" />{label}</button>;
}

function TabButton({ id, panelId, selected, onSelect, children }: { id: string; panelId: string; selected: boolean; onSelect: () => void; children: React.ReactNode }) {
    return (
        <button
            type="button"
            role="tab"
            id={id}
            aria-selected={selected}
            aria-controls={panelId}
            onClick={onSelect}
            className={`inline-flex min-h-11 items-center justify-center rounded-md px-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${selected
                ? "bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                }`}
        >
            {children}
        </button>
    );
}

type DashboardLabels = ReturnType<typeof useLanguage>["t"]["dashboard"];

function permissionBadge(permissionName: string | undefined, labels: DashboardLabels): { icon: LucideIcon; label: string; className: string } {
    switch (permissionName?.toLowerCase()) {
        case "writer":
            return { icon: Pencil, label: labels.permissionWriter, className: "bg-blue-50 text-blue-800 dark:bg-blue-500/15 dark:text-blue-200" };
        case "admin":
            return { icon: ShieldCheck, label: labels.permissionAdmin, className: "bg-violet-50 text-violet-800 dark:bg-violet-500/15 dark:text-violet-200" };
        default:
            return { icon: Eye, label: permissionName?.toLowerCase() === "viewer" || !permissionName ? labels.permissionViewer : permissionName, className: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200" };
    }
}

function NameTooltip({ text }: { text: string }) {
    return (
        <span
            role="tooltip"
            className="pointer-events-none absolute bottom-full left-3 z-20 mb-2 w-max max-w-xs whitespace-normal break-words rounded-md bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity delay-150 group-hover:opacity-100 group-focus-visible:opacity-100 dark:bg-slate-700"
        >
            {text}
        </span>
    );
}

function SharedSetCard({ set, isNew, onOpen, labels, selectionMode, selected, selectLabel, onToggle }: {
    set: SharedFlashcardSet;
    isNew: boolean;
    onOpen: () => void;
    labels: DashboardLabels;
    selectionMode: boolean;
    selected: boolean;
    selectLabel: string;
    onToggle: () => void;
}) {
    const badge = permissionBadge(set.permissionName, labels);
    const BadgeIcon = badge.icon;
    const total = set.totalCards ?? 0;
    const learned = Math.min(set.learnedCards ?? 0, total);
    const percent = total > 0 ? Math.round((learned / total) * 100) : 0;
    const message = set.message?.trim();

    return (
        <button
            type="button"
            onClick={selectionMode ? onToggle : onOpen}
            {...(selectionMode ? { role: "checkbox", "aria-checked": selected, "aria-label": selectLabel } : {})}
            className={`group relative flex w-full flex-col gap-2 rounded-lg border p-3 text-left transition-colors hover:border-blue-200 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-600 dark:hover:border-blue-500/40 dark:hover:bg-blue-500/10 ${selected
                ? "border-blue-500 bg-blue-50 dark:border-blue-500/60 dark:bg-blue-500/10"
                : "border-slate-100 bg-white dark:border-slate-800 dark:bg-slate-900"
                }`}
        >
            <NameTooltip text={set.flashcardSetName || "Untitled set"} />
            <span className="flex items-start justify-between gap-2">
                {selectionMode ? <SelectIndicator selected={selected} /> : null}
                <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{set.flashcardSetName || "Untitled set"}</span>
                    {set.ownerName ? (
                        <span className="mt-0.5 block truncate text-xs text-slate-500 dark:text-slate-400">{labels.sharedBy.replace("{name}", set.ownerName)}</span>
                    ) : null}
                </span>
                {isNew ? (
                    <span className="shrink-0 rounded-full bg-blue-600 px-2 py-0.5 text-xs font-semibold text-white">{labels.newBadge}</span>
                ) : null}
            </span>

            {message ? (
                <span className="line-clamp-1 text-xs italic text-slate-600 dark:text-slate-300">“{message}”</span>
            ) : null}

            <span className="flex items-center justify-between gap-2">
                <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${badge.className}`}>
                    <BadgeIcon size={12} aria-hidden="true" />{badge.label}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                    {labels.learnedProgress.replace("{learned}", String(learned)).replace("{total}", String(total))}
                </span>
            </span>
            <span
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
                aria-label={labels.learnedProgress.replace("{learned}", String(learned)).replace("{total}", String(total))}
                className="block h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"
            >
                <span className="block h-full rounded-full bg-violet-600" style={{ width: `${percent}%` }} />
            </span>
        </button>
    );
}
