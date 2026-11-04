"use client";

import { CheckCircle2, Loader2, Send, ShieldCheck, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { useLanguage } from "../Context/LanguageContext";
import { authApis, endpoints } from "../../lib/api";

type ShareApiResponse = {
    isSuccess?: boolean;
    value?: boolean;
    error?: { message?: string } | null;
};

type SharePermission = {
    sharePermissionId: number;
    permissionName: string;
};

type PermissionsApiResponse = {
    isSuccess?: boolean;
    value?: SharePermission[] | null;
    error?: { message?: string } | null;
};

type CheckStatus = "idle" | "valid" | "invalid";

type ShareFlashcardSetModalProps = {
    flashcardSetId: number;
    onClose: () => void;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MESSAGE_MAX_LENGTH = 500;

function permissionDisplayName(
    permissionName: string,
    labels: { permissionViewer: string; permissionWriter: string; permissionAdmin: string }
) {
    switch (permissionName.toLowerCase()) {
        case "viewer":
            return labels.permissionViewer;
        case "writer":
            return labels.permissionWriter;
        case "admin":
            return labels.permissionAdmin;
        default:
            return permissionName;
    }
}

function parseEmails(raw: string) {
    return raw.split(/[\s,;]+/).map((item) => item.trim().toLowerCase()).filter(Boolean);
}

export default function ShareFlashcardSetModal({ flashcardSetId, onClose }: ShareFlashcardSetModalProps) {
    const { t } = useLanguage();
    const text = t.shareModal;
    const permissionLabels = t.dashboard;
    const fieldId = useId();
    const inputRef = useRef<HTMLInputElement>(null);
    const [emails, setEmails] = useState<string[]>([]);
    const [draft, setDraft] = useState("");
    const [message, setMessage] = useState("");
    const [status, setStatus] = useState<CheckStatus>("idle");
    const [notFound, setNotFound] = useState<string[]>([]);
    const [error, setError] = useState("");
    const [isChecking, setIsChecking] = useState(false);
    const [isSharing, setIsSharing] = useState(false);
    const [isShared, setIsShared] = useState(false);
    const [permissions, setPermissions] = useState<SharePermission[]>([]);
    const [permissionId, setPermissionId] = useState<number | null>(null);
    const [isLoadingPermissions, setIsLoadingPermissions] = useState(true);
    const [permissionsFailed, setPermissionsFailed] = useState(false);
    const [permissionsReloadKey, setPermissionsReloadKey] = useState(0);
    const isBusy = isChecking || isSharing;

    const hasInvalidFormat = emails.some((email) => !EMAIL_PATTERN.test(email));
    const canCheck = (emails.length > 0 || draft.trim() !== "") && !hasInvalidFormat && !isBusy;
    const canShare = status === "valid" && emails.length > 0 && draft.trim() === "" && permissionId !== null && !isBusy;

    useEffect(() => {
        let cancelled = false;
        async function loadPermissions() {
            setIsLoadingPermissions(true);
            setPermissionsFailed(false);
            try {
                const { data } = await authApis().get<PermissionsApiResponse>(endpoints.getSharePermissions);
                if (cancelled) return;
                const list = data?.isSuccess && Array.isArray(data.value) ? data.value : [];
                if (list.length === 0) {
                    setPermissionsFailed(true);
                    return;
                }
                setPermissions(list);
                // Default to the first (least privileged) permission so sharing never grants more than intended.
                setPermissionId((current) => current ?? list[0].sharePermissionId);
            } catch {
                if (!cancelled) setPermissionsFailed(true);
            } finally {
                if (!cancelled) setIsLoadingPermissions(false);
            }
        }
        loadPermissions();
        return () => {
            cancelled = true;
        };
    }, [permissionsReloadKey]);

    useEffect(() => {
        function handleKeyDown(event: globalThis.KeyboardEvent) {
            if (event.key === "Escape" && !isBusy) {
                onClose();
            }
        }
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isBusy, onClose]);

    function resetCheck() {
        setStatus("idle");
        setNotFound([]);
        setError("");
    }

    function commitDraft(raw = draft): string[] {
        const tokens = parseEmails(raw);
        if (tokens.length === 0) {
            setDraft("");
            return emails;
        }
        const next = [
            ...emails,
            ...tokens.filter((token, index) => !emails.includes(token) && tokens.indexOf(token) === index),
        ];
        setEmails(next);
        setDraft("");
        resetCheck();
        return next;
    }

    function handleDraftChange(value: string) {
        resetCheck();
        if (/[\s,;]/.test(value)) {
            commitDraft(value);
        } else {
            setDraft(value);
        }
    }

    function handleInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
        if (event.key === "Enter") {
            event.preventDefault();
            if (draft.trim()) commitDraft();
        } else if (event.key === "Backspace" && draft === "" && emails.length > 0) {
            setEmails(emails.slice(0, -1));
            resetCheck();
        }
    }

    function removeEmail(email: string) {
        setEmails(emails.filter((item) => item !== email));
        resetCheck();
        inputRef.current?.focus();
    }

    async function handleCheck() {
        if (!canCheck) return;
        const list = commitDraft();
        if (list.length === 0) return;
        if (list.some((email) => !EMAIL_PATTERN.test(email))) {
            setError(text.invalidFormat);
            return;
        }

        setIsChecking(true);
        resetCheck();
        try {
            const { data } = await authApis().get<ShareApiResponse>(endpoints.checkShareEmails(flashcardSetId), {
                params: { emails: list.join(",") },
            });
            if (data?.isSuccess && data.value !== false) {
                setStatus("valid");
                return;
            }
            const errorMessage = data?.error?.message ?? "";
            const missing = errorMessage.includes(":") ? parseEmails(errorMessage.split(":").slice(1).join(":")) : [];
            setStatus("invalid");
            setNotFound(missing);
            setError(missing.length ? `${text.emailsNotFound} ${missing.join(", ")}` : text.checkError);
        } catch {
            setStatus("invalid");
            setError(text.checkError);
        } finally {
            setIsChecking(false);
        }
    }

    async function handleShare() {
        if (!canShare) return;
        setIsSharing(true);
        setError("");
        try {
            const { data } = await authApis().post<ShareApiResponse>(endpoints.shareFlashcardSet(flashcardSetId), {
                flashcardSetID: flashcardSetId,
                shareWithEmail: emails.join(","),
                message: message.trim() || null,
                permissionID: permissionId,
            });
            if (data?.isSuccess === false) {
                setError(data.error?.message || text.shareError);
                return;
            }
            setIsShared(true);
        } catch {
            setError(text.shareError);
        } finally {
            setIsSharing(false);
        }
    }

    if (typeof document === "undefined") {
        return null;
    }

    const secondaryButton = "inline-flex items-center gap-2 rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800";

    return createPortal(
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
            onClick={() => {
                if (!isBusy) onClose();
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby={`${fieldId}-title`}
                onClick={(event) => event.stopPropagation()}
                className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-2xl dark:bg-slate-900"
            >
                <div className="flex items-start justify-between gap-3">
                    <h2 id={`${fieldId}-title`} className="text-lg font-bold text-slate-900 dark:text-white">
                        {text.title}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isBusy}
                        aria-label={text.closeButton}
                        className="-m-1.5 rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                    >
                        <X size={18} />
                    </button>
                </div>

                {isShared ? (
                    <>
                        <p role="status" className="mt-6 flex items-center gap-2 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 size={18} />{text.shareSuccess}
                        </p>
                        <div className="mt-6 flex justify-end">
                            <button
                                type="button"
                                onClick={onClose}
                                className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                            >
                                {text.closeButton}
                            </button>
                        </div>
                    </>
                ) : (
                    <>
                        <label htmlFor={`${fieldId}-email`} className="mt-4 block text-sm font-semibold text-slate-700 dark:text-slate-200">
                            {text.emailLabel}
                        </label>
                        <div
                            onClick={() => inputRef.current?.focus()}
                            className="mt-1.5 flex max-h-40 flex-wrap gap-2 overflow-y-auto rounded-md border border-slate-200 bg-white p-2 focus-within:ring-2 focus-within:ring-blue-500 dark:border-slate-700 dark:bg-slate-950"
                        >
                            {emails.map((email) => {
                                const isBad = !EMAIL_PATTERN.test(email) || notFound.includes(email);
                                return (
                                    <span
                                        key={email}
                                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-sm font-medium ${isBad
                                            ? "bg-red-50 text-red-700 ring-1 ring-red-300 dark:bg-red-500/15 dark:text-red-200 dark:ring-red-400/40"
                                            : "bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-200"
                                            }`}
                                    >
                                        {email}
                                        <button
                                            type="button"
                                            onClick={() => removeEmail(email)}
                                            disabled={isBusy}
                                            aria-label={`${text.removeEmail} ${email}`}
                                            className="rounded-full p-0.5 hover:bg-black/10 disabled:opacity-50 dark:hover:bg-white/10"
                                        >
                                            <X size={12} />
                                        </button>
                                    </span>
                                );
                            })}
                            <input
                                id={`${fieldId}-email`}
                                ref={inputRef}
                                type="text"
                                inputMode="email"
                                autoComplete="off"
                                autoFocus
                                value={draft}
                                onChange={(event) => handleDraftChange(event.target.value)}
                                onKeyDown={handleInputKeyDown}
                                onBlur={() => {
                                    if (draft.trim()) commitDraft();
                                }}
                                disabled={isBusy}
                                placeholder={emails.length === 0 ? text.emailPlaceholder : ""}
                                aria-describedby={`${fieldId}-hint`}
                                className="min-w-[10rem] flex-1 bg-transparent p-1 text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
                            />
                        </div>
                        <p id={`${fieldId}-hint`} className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                            {text.hint}
                        </p>

                        <label htmlFor={`${fieldId}-permission`} className="mt-4 block text-sm font-semibold text-slate-700 dark:text-slate-200">
                            {text.permissionLabel}
                        </label>
                        <select
                            id={`${fieldId}-permission`}
                            value={permissionId ?? ""}
                            onChange={(event) => setPermissionId(Number(event.target.value))}
                            disabled={isBusy || isLoadingPermissions || permissions.length === 0}
                            className="mt-1.5 w-full rounded-md border border-slate-200 bg-white p-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                        >
                            {permissions.length === 0 ? (
                                <option value="">{isLoadingPermissions ? text.permissionLoading : text.permissionLoadError}</option>
                            ) : null}
                            {permissions.map((permission) => (
                                <option key={permission.sharePermissionId} value={permission.sharePermissionId}>
                                    {permissionDisplayName(permission.permissionName, permissionLabels)}
                                </option>
                            ))}
                        </select>
                        {permissionsFailed ? (
                            <p role="alert" className="mt-1.5 flex items-center gap-2 text-xs text-red-600 dark:text-red-400">
                                {text.permissionLoadError}
                                <button
                                    type="button"
                                    onClick={() => setPermissionsReloadKey((key) => key + 1)}
                                    className="font-semibold underline hover:no-underline"
                                >
                                    {text.permissionRetry}
                                </button>
                            </p>
                        ) : null}

                        <label htmlFor={`${fieldId}-message`} className="mt-4 block text-sm font-semibold text-slate-700 dark:text-slate-200">
                            {text.messageLabel}
                        </label>
                        <textarea
                            id={`${fieldId}-message`}
                            value={message}
                            onChange={(event) => setMessage(event.target.value)}
                            disabled={isBusy}
                            maxLength={MESSAGE_MAX_LENGTH}
                            rows={3}
                            placeholder={text.messagePlaceholder}
                            className="mt-1.5 w-full resize-none rounded-md border border-slate-200 bg-white p-2 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                        />
                        <p className="mt-1 text-right text-xs text-slate-500 dark:text-slate-400">
                            {message.length}/{MESSAGE_MAX_LENGTH}
                        </p>

                        {error ? (
                            <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">{error}</p>
                        ) : null}
                        {status === "valid" ? (
                            <p role="status" className="mt-3 flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400">
                                <CheckCircle2 size={16} />{text.checkSuccess}
                            </p>
                        ) : null}

                        <div className="mt-6 flex flex-wrap items-center justify-end gap-2">
                            <button type="button" onClick={onClose} disabled={isBusy} className={secondaryButton}>
                                {text.cancelButton}
                            </button>
                            <button type="button" onClick={handleCheck} disabled={!canCheck} className={secondaryButton}>
                                {isChecking ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} />}
                                {isChecking ? text.checking : text.checkButton}
                            </button>
                            <button
                                type="button"
                                onClick={handleShare}
                                disabled={!canShare}
                                className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {isSharing ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                                {isSharing ? text.sharing : text.shareButton}
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>,
        document.body
    );
}
