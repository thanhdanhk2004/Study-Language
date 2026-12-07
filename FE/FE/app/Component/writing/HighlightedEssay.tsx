"use client";

import { useMemo, useState } from "react";
import type { IssueCategory, WritingIssue } from "../../../lib/writing/service";

/** Badge colours per issue category, shared with the issue list. */
export const CATEGORY_STYLES: Record<IssueCategory, string> = {
    grammar: "bg-red-50 text-red-800 dark:bg-red-950 dark:text-red-200",
    vocabulary: "bg-indigo-50 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200",
    spelling: "bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-200",
    style: "bg-gray-100 text-gray-800 dark:bg-slate-800 dark:text-slate-200",
};

const HIGHLIGHT_STYLES: Record<IssueCategory, string> = {
    grammar: "bg-red-100 text-red-900 decoration-red-500 dark:bg-red-950 dark:text-red-100",
    vocabulary: "bg-indigo-100 text-indigo-900 decoration-indigo-500 dark:bg-indigo-950 dark:text-indigo-100",
    spelling: "bg-amber-100 text-amber-900 decoration-amber-500 dark:bg-amber-950 dark:text-amber-100",
    style: "bg-gray-200 text-gray-900 decoration-gray-500 dark:bg-slate-700 dark:text-slate-100",
};

type Segment = { text: string; issueIndex: number | null };

/**
 * Cuts the essay into plain pieces and pieces covered by an issue. Each issue claims the first place its
 * `original` appears that no other issue has taken; an issue that cannot be found is simply not highlighted.
 */
function buildSegments(text: string, issues: WritingIssue[]): Segment[] {
    const ranges: Array<{ start: number; end: number; issueIndex: number }> = [];

    issues.forEach((issue, issueIndex) => {
        if (!issue.original) return;
        let from = 0;
        while (from <= text.length - issue.original.length) {
            const start = text.indexOf(issue.original, from);
            if (start === -1) return;
            const end = start + issue.original.length;
            if (!ranges.some((range) => start < range.end && end > range.start)) {
                ranges.push({ start, end, issueIndex });
                return;
            }
            from = start + 1;
        }
    });

    ranges.sort((a, b) => a.start - b.start);

    const segments: Segment[] = [];
    let cursor = 0;
    for (const range of ranges) {
        if (range.start > cursor) segments.push({ text: text.slice(cursor, range.start), issueIndex: null });
        segments.push({ text: text.slice(range.start, range.end), issueIndex: range.issueIndex });
        cursor = range.end;
    }
    if (cursor < text.length) segments.push({ text: text.slice(cursor), issueIndex: null });
    return segments;
}

type Props = {
    text: string;
    issues: WritingIssue[];
    categoryLabel: Record<IssueCategory, string>;
    hint: string;
};

/** The learner's essay with every mistake highlighted; tapping one shows the fix and the explanation. */
export default function HighlightedEssay({ text, issues, categoryLabel, hint }: Props) {
    const [selected, setSelected] = useState<number | null>(null);
    const segments = useMemo(() => buildSegments(text, issues), [text, issues]);
    const hasHighlights = segments.some((segment) => segment.issueIndex !== null);
    const issue = selected === null ? null : issues[selected];

    return (
        <div>
            <p className="whitespace-pre-wrap break-words rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-base leading-relaxed text-gray-900 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100">
                {segments.map((segment, position) =>
                    segment.issueIndex === null ? (
                        <span key={position}>{segment.text}</span>
                    ) : (
                        <button
                            key={position}
                            type="button"
                            aria-expanded={selected === segment.issueIndex}
                            onClick={() => setSelected(selected === segment.issueIndex ? null : segment.issueIndex)}
                            className={`rounded px-0.5 underline decoration-wavy underline-offset-4 ${
                                HIGHLIGHT_STYLES[issues[segment.issueIndex].category]
                            } ${selected === segment.issueIndex ? "ring-2 ring-indigo-500" : ""}`}
                        >
                            {segment.text}
                        </button>
                    ),
                )}
            </p>

            {hasHighlights && !issue && <p className="mt-1 text-xs text-gray-400 dark:text-slate-500">{hint}</p>}

            {issue && (
                <div
                    role="status"
                    className="mt-2 rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-slate-700"
                >
                    <div className="flex flex-wrap items-center gap-2">
                        <span className={`rounded-md px-2 py-0.5 text-xs ${CATEGORY_STYLES[issue.category]}`}>
                            {categoryLabel[issue.category]}
                        </span>
                        <span className="text-red-600 line-through dark:text-red-400">{issue.original}</span>
                        <span aria-hidden="true">→</span>
                        <span className="text-green-700 dark:text-green-400">{issue.suggestion}</span>
                    </div>
                    <p className="mt-1 text-gray-500 dark:text-slate-400">{issue.explanation}</p>
                </div>
            )}
        </div>
    );
}
