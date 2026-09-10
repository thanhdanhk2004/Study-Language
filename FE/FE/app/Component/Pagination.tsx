"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

type PaginationProps = {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    previousLabel: string;
    nextLabel: string;
    className?: string;
};

function getPageNumbers(current: number, total: number): Array<number | "ellipsis"> {
    if (total <= 1) {
        return [1];
    }
    const pages: Array<number | "ellipsis"> = [1];
    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);

    if (start > 2) {
        pages.push("ellipsis");
    }
    for (let page = start; page <= end; page++) {
        pages.push(page);
    }
    if (end < total - 1) {
        pages.push("ellipsis");
    }
    pages.push(total);
    return pages;
}

export default function Pagination({
    currentPage,
    totalPages,
    onPageChange,
    previousLabel,
    nextLabel,
    className = "",
}: PaginationProps) {
    if (totalPages <= 1) {
        return null;
    }

    return (
        <nav className={`flex items-center justify-center gap-1 ${className}`}>
            <button
                type="button"
                onClick={() => onPageChange(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
                <ChevronLeft size={14} />{previousLabel}
            </button>

            {getPageNumbers(currentPage, totalPages).map((page, index) =>
                page === "ellipsis" ? (
                    <span key={`ellipsis-${index}`} className="px-1.5 text-xs text-slate-400">
                        …
                    </span>
                ) : (
                    <button
                        key={page}
                        type="button"
                        onClick={() => onPageChange(page)}
                        className={`h-8 w-8 rounded-md text-xs font-semibold transition-colors ${page === currentPage
                            ? "bg-blue-600 text-white shadow-sm"
                            : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                            }`}
                    >
                        {page}
                    </button>
                )
            )}

            <button
                type="button"
                onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
                {nextLabel}<ChevronRight size={14} />
            </button>
        </nav>
    );
}
