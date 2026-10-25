"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import SvgAvatar from "./SvgAvatar";
import type { AvatarProps, AvatarState } from "./types";

const VrmAvatar = dynamic(() => import("./VrmAvatar"), { ssr: false });

const STATE_LABEL: Record<AvatarState, string> = {
    idle: "Sẵn sàng",
    listening: "Đang nghe bạn",
    thinking: "Đang suy nghĩ...",
    speaking: "Đang nói",
};

const STATE_DOT: Record<AvatarState, string> = {
    idle: "bg-gray-400",
    listening: "bg-red-500 animate-pulse",
    thinking: "bg-amber-500 animate-pulse",
    speaking: "bg-green-500 animate-pulse",
};

// null = no model file; cached so switching characters doesn't re-probe the server.
const modelCache = new Map<string, string | null>();

async function findModel(characterName: string): Promise<string | null> {
    const key = characterName.toLowerCase();
    if (modelCache.has(key)) return modelCache.get(key) ?? null;

    let found: string | null = null;
    for (const candidate of [`/models/${key}.vrm`, "/models/default.vrm"]) {
        try {
            const response = await fetch(candidate, { method: "HEAD" });
            const type = response.headers.get("content-type") ?? "";
            if (response.ok && !type.includes("text/html")) {
                found = candidate;
                break;
            }
        } catch {
            // try the next candidate
        }
    }
    modelCache.set(key, found);
    return found;
}

type AvatarStageProps = Omit<AvatarProps, "onError"> & {
    /** Latest line spoken by the character, shown as a subtitle. */
    subtitle?: string;
};

/** Shows the 3D VRM character when a model exists in /public/models, otherwise the built-in 2D SVG character. */
export default function AvatarStage({ state, getLevel, characterName, subtitle }: AvatarStageProps) {
    const [resolved, setResolved] = useState<{ name: string; url: string | null } | null>(null);
    const [failedUrl, setFailedUrl] = useState<string | null>(null);
    const [probing, setProbing] = useState(true);
    const [vrmReady, setVrmReady] = useState(false);

    useEffect(() => {
        let cancelled = false;
        setProbing(true);
        findModel(characterName).then((url) => {
            if (!cancelled) {
                setResolved({ name: characterName, url });
                setProbing(false);
            }
        });
        return () => {
            cancelled = true;
        };
    }, [characterName]);

    // Ignore a result that belongs to the previously selected character.
    const modelUrl = resolved?.name === characterName ? resolved.url : null;
    const useVrm = modelUrl !== null && modelUrl !== failedUrl;

    useEffect(() => {
        setVrmReady(false);
    }, [modelUrl]);

    const showSkeleton = probing || (useVrm && !vrmReady);

    return (
        <div className="relative h-72 sm:h-80 overflow-hidden rounded-xl border border-indigo-200 bg-gradient-to-b from-indigo-50 to-white dark:border-slate-800 dark:from-slate-800 dark:to-slate-900">
            <div className="flex h-full w-full items-end justify-center">
                {useVrm ? (
                    <VrmAvatar
                        key={modelUrl}
                        modelUrl={modelUrl}
                        state={state}
                        getLevel={getLevel}
                        characterName={characterName}
                        onError={() => setFailedUrl(modelUrl)}
                        onReady={() => setVrmReady(true)}
                    />
                ) : (
                    <SvgAvatar state={state} getLevel={getLevel} characterName={characterName} />
                )}
            </div>

            {showSkeleton && (
                <div
                    aria-hidden="true"
                    className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-indigo-50 to-white dark:from-slate-800 dark:to-slate-900"
                >
                    <div className="h-24 w-24 rounded-full bg-indigo-200/70 motion-safe:animate-pulse dark:bg-slate-700/70" />
                </div>
            )}
            {showSkeleton && (
                <span className="sr-only" role="status">
                    Đang tải nhân vật…
                </span>
            )}

            <div className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-xs font-medium text-gray-700 shadow-sm backdrop-blur dark:bg-slate-900/80 dark:text-slate-200">
                <span className={`h-2 w-2 rounded-full ${STATE_DOT[state]}`} />
                {characterName} · {STATE_LABEL[state]}
            </div>

            {subtitle && (
                <div className="absolute inset-x-3 bottom-3 rounded-lg bg-black/60 px-3 py-2 text-center text-sm text-white backdrop-blur-sm">
                    <p className="line-clamp-3">{subtitle}</p>
                </div>
            )}
        </div>
    );
}
