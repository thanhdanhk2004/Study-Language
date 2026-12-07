"use client";

import { fillTemplate } from "../../../lib/listening/cloze";
import type { IssueCategory, ParagraphFeedback } from "../../../lib/writing/service";
import { useLanguage } from "../../Context/LanguageContext";
import { CATEGORY_STYLES } from "./HighlightedEssay";

/** Score, criteria bars, issue list and rewrite of a graded paragraph. Shared by the result screen and the history. */
export default function ParagraphFeedbackView({ feedback }: { feedback: ParagraphFeedback }) {
    const { t } = useLanguage();
    const text = t.writing;

    const criteria: Array<[string, number]> = [
        [text.critGrammar, feedback.criteria.grammar],
        [text.critVocabulary, feedback.criteria.vocabulary],
        [text.critCoherence, feedback.criteria.coherence],
        [text.critCohesion, feedback.criteria.cohesion],
        [text.critTaskAchievement, feedback.criteria.taskAchievement],
    ];
    const categoryLabel: Record<IssueCategory, string> = {
        grammar: text.issueGrammar,
        vocabulary: text.issueVocabulary,
        spelling: text.issueSpelling,
        style: text.issueStyle,
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-start gap-6">
                <div className="min-w-20 text-center">
                    <p className="text-3xl font-semibold text-gray-900 dark:text-slate-100">{feedback.overallScore}</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400">{text.overallScore}</p>
                </div>
                <div className="min-w-56 flex-1 space-y-2">
                    {criteria.map(([label, score]) => (
                        <div key={label} className="flex items-center gap-3 text-sm">
                            <span className="w-24 shrink-0 text-gray-500 dark:text-slate-400">{label}</span>
                            <div
                                className="h-1.5 flex-1 rounded-full bg-gray-200 dark:bg-slate-800"
                                role="progressbar"
                                aria-label={label}
                                aria-valuenow={score}
                                aria-valuemin={0}
                                aria-valuemax={10}
                            >
                                <div className="h-1.5 rounded-full bg-indigo-600" style={{ width: `${score * 10}%` }} />
                            </div>
                            <span className="w-10 text-right text-gray-900 dark:text-slate-100">{score}/10</span>
                        </div>
                    ))}
                </div>
            </div>

            <div>
                <p className="mb-2 text-sm font-medium text-gray-700 dark:text-slate-300">
                    {feedback.issues.length === 0
                        ? text.noIssues
                        : fillTemplate(text.issuesTitle, { count: feedback.issues.length })}
                </p>
                <ul className="space-y-2">
                    {feedback.issues.map((issue, position) => (
                        <li key={position} className="rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-slate-700">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className={`rounded-md px-2 py-0.5 text-xs ${CATEGORY_STYLES[issue.category]}`}>
                                    {categoryLabel[issue.category]}
                                </span>
                                <span className="text-red-600 line-through dark:text-red-400">{issue.original}</span>
                                <span aria-hidden="true">→</span>
                                <span className="text-green-700 dark:text-green-400">{issue.suggestion}</span>
                            </div>
                            <p className="mt-1 text-gray-500 dark:text-slate-400">{issue.explanation}</p>
                        </li>
                    ))}
                </ul>
            </div>

            <div className="rounded-lg bg-gray-50 p-3 dark:bg-slate-800">
                <p className="text-xs text-gray-500 dark:text-slate-400">{text.rewrittenTitle}</p>
                <p className="mt-1 whitespace-pre-wrap text-gray-900 dark:text-slate-100">{feedback.rewritten}</p>
            </div>
        </div>
    );
}
