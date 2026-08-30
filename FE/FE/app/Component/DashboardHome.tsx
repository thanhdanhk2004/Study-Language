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

const activities = [
    { icon: BookOpen, iconClass: "bg-blue-600", title: "Studied 15 Psychology flashcards", meta: "2 hours ago · 8 cards" },
    { icon: Plus, iconClass: "bg-emerald-600", title: 'Created a new flashcard set "Spanish Verbs"', meta: "Yesterday · 24 cards" },
    { icon: GraduationCap, iconClass: "bg-violet-600", title: 'Completed "Week 1" of Spanish basics', meta: "Yesterday" },
    { icon: Trophy, iconClass: "bg-amber-500", title: 'Earned achievement "7-Day Streak"', meta: "3 days ago · 50 points" },
    { icon: Gamepad2, iconClass: "bg-rose-600", title: 'Played "Flashcard Race" game', meta: "4 days ago · 8 correct answers" },
];

const reviews = [
    { question: "What is classical conditioning?", category: "Psychology fundamentals", status: "Overdue", statusClass: "bg-rose-100 text-rose-700" },
    { question: "¿Cómo estás?", category: "Spanish basics", status: "Due today", statusClass: "bg-amber-100 text-amber-700" },
    { question: "What is the capital of France?", category: "World geography", status: "Due soon", statusClass: "bg-blue-100 text-blue-700" },
];

export default function DashboardHome() {
    return (
        <div className="min-h-full bg-[#f7f8fc] px-4 py-6 text-slate-900 sm:px-6 lg:px-10 dark:bg-slate-950 dark:text-slate-100">
            <div className="mx-auto max-w-6xl">
                <section className="flex flex-col gap-4 rounded-lg border border-slate-100 bg-white px-5 py-4 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
                    <div>
                        <h1 className="text-xl font-bold tracking-normal">Welcome back, learner</h1>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Your learning journey continues. Here&apos;s your progress and recommendations.</p>
                    </div>
                    <button type="button" className="inline-flex items-center justify-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"><Plus size={16} />Create New Flashcards</button>
                </section>

                <section className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard icon={LibraryBig} iconClass="bg-blue-100 text-blue-600" label="Total Flashcards" value="0" footer="View Library" />
                    <StatCard icon={Flame} iconClass="bg-emerald-100 text-emerald-600" label="Learning Streak" value="0 days" footer="Last studied: Today" />
                    <StatCard icon={Brain} iconClass="bg-violet-100 text-violet-600" label="Mastery Level" value="67%" progress />
                    <StatCard icon={Trophy} iconClass="bg-amber-100 text-amber-600" label="Total Points" value="0" footer="View Rewards" />
                </section>

                <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.8fr)_minmax(290px,0.9fr)]">
                    <section className="rounded-lg border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <h2 className="text-base font-bold">Recent Activity</h2>
                        <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
                            {activities.map(({ icon: Icon, iconClass, title, meta }) => <article key={title} className="flex gap-3 py-3 first:pt-1 last:pb-0"><span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-white ${iconClass}`}><Icon size={14} /></span><div className="min-w-0"><h3 className="truncate text-sm font-medium">{title}</h3><p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{meta}</p></div></article>)}
                        </div>
                    </section>

                    <div className="space-y-5">
                        <section className="rounded-lg border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"><h2 className="text-base font-bold">Quick Actions</h2><div className="mt-3 grid grid-cols-2 gap-2"><QuickAction icon={Upload} label="Upload Content" /><QuickAction icon={LibraryBig} label="My Library" /><QuickAction icon={Gamepad2} label="Play Games" /><QuickAction icon={GraduationCap} label="Learning Paths" /></div></section>
                        <section className="rounded-lg border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"><div className="flex items-center justify-between gap-3"><h2 className="text-base font-bold">Due For Review</h2><button type="button" className="text-xs font-semibold text-blue-600 hover:text-blue-700">View all</button></div><div className="mt-3 space-y-2">{reviews.map((review) => <article key={review.question} className="rounded-md border border-slate-100 px-3 py-2.5 dark:border-slate-800"><div className="flex items-start justify-between gap-2"><div className="min-w-0"><h3 className="truncate text-xs font-semibold">{review.question}</h3><p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{review.category}</p></div><span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${review.statusClass}`}>{review.status}</span></div></article>)}</div></section>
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