"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Plays one slice [startSec, endSec] of a single audio file, so the exercise never has to cut the file
 * into per-sentence clips. `playingKey` says which slice is playing, `progress` is 0..1 within it.
 */
export function useSegmentPlayer(audioUrl: string) {
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const frameRef = useRef<number | null>(null);
    const [playingKey, setPlayingKey] = useState<number | null>(null);
    const [progress, setProgress] = useState(0);

    const cancelFrame = useCallback(() => {
        if (frameRef.current !== null) {
            cancelAnimationFrame(frameRef.current);
            frameRef.current = null;
        }
    }, []);

    const stop = useCallback(() => {
        cancelFrame();
        audioRef.current?.pause();
        setPlayingKey(null);
        setProgress(0);
    }, [cancelFrame]);

    useEffect(() => {
        const audio = new Audio(audioUrl);
        audio.preload = "auto";
        audioRef.current = audio;
        return () => {
            cancelFrame();
            audio.pause();
            audio.removeAttribute("src");
            audio.load();
            audioRef.current = null;
        };
    }, [audioUrl, cancelFrame]);

    const play = useCallback(
        (key: number, startSec: number, endSec: number, rate = 1) => {
            const audio = audioRef.current;
            if (!audio) return;
            cancelFrame();

            audio.currentTime = startSec;
            audio.playbackRate = rate;
            setPlayingKey(key);
            setProgress(0);
            audio.play().catch(() => {
                setPlayingKey(null);
            });

            const span = Math.max(endSec - startSec, 0.01);
            const loop = () => {
                const current = audioRef.current;
                if (!current) return;
                if (current.currentTime >= endSec || current.ended) {
                    current.pause();
                    setPlayingKey(null);
                    setProgress(0);
                    frameRef.current = null;
                    return;
                }
                setProgress(Math.min(1, Math.max(0, (current.currentTime - startSec) / span)));
                frameRef.current = requestAnimationFrame(loop);
            };
            frameRef.current = requestAnimationFrame(loop);
        },
        [cancelFrame],
    );

    const toggle = useCallback(
        (key: number, startSec: number, endSec: number, rate = 1) => {
            if (playingKey === key) stop();
            else play(key, startSec, endSec, rate);
        },
        [play, stop, playingKey],
    );

    return { playingKey, progress, play, toggle, stop };
}
