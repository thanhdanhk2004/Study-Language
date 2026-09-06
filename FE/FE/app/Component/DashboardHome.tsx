import {
    BookOpen,
    Brain,
    Flame,
    Gamepad2,
    GraduationCap,
    LibraryBig,
    Plus,
    Trophy,
    Upload,
    type LucideIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "../Context/LanguageContext";
import CreateFlashcardModal from "./CreateFlashcardModal";
import { useAuth } from "../Context/AuthContext";
import { authApis, endpoints } from "../../lib/api";

type ProfileApiResponse = {
    value?: {
        fullName?: string;
    };
};

export default function DashboardHome() {
    const { t } = useLanguage();
    const router = useRouter();
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const { isLogin } = useAuth();
    const [fullname, setFullname] = useState<string | undefined>(undefined);
    const [flashcardSets, setFlashcardSets] = useState<Array<any>>([]);

    const activities = [
        { icon: BookOpen, iconClass: "bg-blue-600", title: t.dashboard.activity1Title, meta: t.dashboard.activity1Meta },
        { icon: Plus, iconClass: "bg-emerald-600", title: t.dashboard.activity2Title, meta: t.dashboard.activity2Meta },
        { icon: GraduationCap, iconClass: "bg-violet-600", title: t.dashboard.activity3Title, meta: t.dashboard.activity3Meta },
        { icon: Trophy, iconClass: "bg-amber-500", title: t.dashboard.activity4Title, meta: t.dashboard.activity4Meta },
        { icon: Gamepad2, iconClass: "bg-rose-600", title: t.dashboard.activity5Title, meta: t.dashboard.activity5Meta },
    ];

    const reviews = [
        { question: t.dashboard.review1Question, category: t.dashboard.review1Category, status: t.dashboard.overdue, statusClass: "bg-rose-100 text-rose-700" },
        { question: t.dashboard.review2Question, category: t.dashboard.review2Category, status: t.dashboard.dueToday, statusClass: "bg-amber-100 text-amber-700" },
        { question: t.dashboard.review3Question, category: t.dashboard.review3Category, status: t.dashboard.dueSoon, statusClass: "bg-blue-100 text-blue-700" },
    ];

    useEffect(() => {
        if (isLogin) {
            const fetchProfile = async () => {
                try {
                    const api = authApis();
                    const response = await api.get<ProfileApiResponse>(endpoints.getProfile);
                    setFullname(response.data?.value?.fullName);
                } catch (e) {
                    // ignore, keep default avatar
                }
            };
            fetchProfile();

            const fetchFlashcardSets = async () => {
                try {
                    const api = authApis();
                    const response = await api.get(endpoints.getFlashcardSets);
                    setFlashcardSets(response.data?.value || []);
                    console.log(response.data?.value || []); // handle the response as needed
                } catch (e) {
                    // ignore errors
                }
            };
            fetchFlashcardSets();
        }
    }, [isLogin])


    return (
        <div className="min-h-full bg-[#f7f8fc] px-4 py-6 text-slate-900 sm:px-6 lg:px-10 dark:bg-slate-950 dark:text-slate-100">
            <div className="mx-auto max-w-6xl">
                <section className="flex flex-col gap-4 rounded-lg border border-slate-100 bg-white px-5 py-4 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
                    <div>
                        <h1 className="text-xl font-bold tracking-normal">{t.dashboard.welcome}, {fullname ? fullname : "learner"}</h1>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t.dashboard.welcomeSubtitle}</p>
                    </div>
                    <button type="button" onClick={() => setIsCreateModalOpen(true)} className="inline-flex items-center justify-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"><Plus size={16} />{t.dashboard.createButton}</button>
                </section>

                <CreateFlashcardModal
                    isOpen={isCreateModalOpen}
                    onClose={() => setIsCreateModalOpen(false)}
                    onCreate={async (data) => {
                        const response = await authApis().post(endpoints.createFlashcardSet, data);
                        sessionStorage.setItem("pendingFlashcardSet", JSON.stringify(data));
                        router.push("/flashcard-sets/new");
                    }}
                />

                <section className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard icon={LibraryBig} iconClass="bg-blue-100 text-blue-600" label={t.dashboard.totalFlashcards} value="0" footer={t.dashboard.viewLibrary} />
                    <StatCard icon={Flame} iconClass="bg-emerald-100 text-emerald-600" label={t.dashboard.learningStreak} value="0 days" footer={t.dashboard.lastStudied} />
                    <StatCard icon={Brain} iconClass="bg-violet-100 text-violet-600" label={t.dashboard.masteryLevel} value="67%" progress />
                    <StatCard icon={Trophy} iconClass="bg-amber-100 text-amber-600" label={t.dashboard.totalPoints} value="0" footer={t.dashboard.viewRewards} />
                </section>

                <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.8fr)_minmax(290px,0.9fr)]">
                    <section className="rounded-lg border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <h2 className="text-base font-bold text-center">{t.dashboard.recentActivity}</h2>
                        <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
                            {activities.map(({ icon: Icon, iconClass, title, meta }) => <article key={title} className="flex gap-3 py-3 first:pt-1 last:pb-0"><span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-white ${iconClass}`}><Icon size={14} /></span><div className="min-w-0"><h3 className="truncate text-sm font-medium">{title}</h3><p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{meta}</p></div></article>)}
                        </div>
                    </section>

                    <div className="space-y-5">
                        <section className="rounded-lg border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"><h2 className="text-base font-bold text-center">{t.dashboard.quickActions}</h2><div className="mt-3 grid grid-cols-2 gap-2"><QuickAction icon={Upload} label={t.dashboard.uploadContent} /><QuickAction icon={LibraryBig} label={t.dashboard.myLibrary} /><QuickAction icon={Gamepad2} label={t.dashboard.playGames} /><QuickAction icon={GraduationCap} label={t.dashboard.learningPaths} /></div></section>
                        <section className="rounded-lg border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"><div className="flex items-center justify-between gap-3"><h2 className="text-base font-bold">{t.dashboard.dueForReview}</h2><button type="button" className="text-xs font-semibold text-blue-600 hover:text-blue-700">{t.dashboard.viewAll}</button></div><div className="mt-3 space-y-2">{reviews.map((review) => <article key={review.question} className="rounded-md border border-slate-100 px-3 py-2.5 dark:border-slate-800"><div className="flex items-start justify-between gap-2"><div className="min-w-0"><h3 className="truncate text-xs font-semibold">{review.question}</h3><p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{review.category}</p></div><span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${review.statusClass}`}>{review.status}</span></div></article>)}</div></section>
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatCard({ icon: Icon, iconClass, label, value, footer, progress = false }: { icon: LucideIcon; iconClass: string; label: string; value: string; footer?: string; progress?: boolean }) {
    return <section className="rounded-lg border border-slate-100 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"><div className="flex items-start gap-3"><span className={`flex h-8 w-8 items-center justify-center rounded-md ${iconClass}`}><Icon size={17} /></span><div><p className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p><p className="mt-0.5 text-xl font-bold">{value}</p></div></div>{progress ? <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"><span className="block h-full w-2/3 rounded-full bg-violet-600" /></div> : <p className="mt-3 text-xs font-semibold text-blue-600">{footer}{footer?.startsWith("View") ? " →" : ""}</p>}</section>;
}

function QuickAction({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
    return <button type="button" className="flex min-h-20 flex-col items-center justify-center gap-2 rounded-md border border-slate-100 text-xs font-semibold transition-colors hover:border-blue-200 hover:bg-blue-50 dark:border-slate-800 dark:hover:bg-slate-800"><Icon size={18} className="text-blue-600" />{label}</button>;
}