"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Plays base64/data-URI audio through the Web Audio API so an AnalyserNode can feed the avatar's lip-sync.
 * Call `unlock()` from a click handler before the first `play()` so the browser allows audio output.
 */
export function useAudioPlayer() {
    const ctxRef = useRef<AudioContext | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const sourceRef = useRef<AudioBufferSourceNode | null>(null);
    const samplesRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
    const levelRef = useRef(0);
    const playIdRef = useRef(0);
    const [isSpeaking, setIsSpeaking] = useState(false);

    const ensureContext = useCallback(() => {
        if (!ctxRef.current) {
            const ctx = new AudioContext();
            const analyser = ctx.createAnalyser();
            analyser.fftSize = 1024;
            analyser.connect(ctx.destination);
            ctxRef.current = ctx;
            analyserRef.current = analyser;
            samplesRef.current = new Uint8Array(analyser.fftSize);
        }
        return ctxRef.current;
    }, []);

    const unlock = useCallback(() => {
        ensureContext().resume().catch(() => undefined);
    }, [ensureContext]);

    const stop = useCallback(() => {
        playIdRef.current++;
        const source = sourceRef.current;
        sourceRef.current = null;
        if (source) {
            source.onended = null;
            try {
                source.stop();
            } catch {
                // already stopped
            }
        }
        setIsSpeaking(false);
    }, []);

    const play = useCallback(
        async (src: string, playbackRate = 1) => {
            const ctx = ensureContext();
            const resumed = ctx.resume();
            stop();
            const playId = playIdRef.current;
            try {
                const arrayBuffer = await (await fetch(src)).arrayBuffer();
                const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
                await resumed;
                if (playId !== playIdRef.current || !analyserRef.current) return;

                const source = ctx.createBufferSource();
                source.buffer = audioBuffer;
                source.playbackRate.value = playbackRate;
                source.connect(analyserRef.current);
                source.onended = () => {
                    if (sourceRef.current === source) {
                        sourceRef.current = null;
                        setIsSpeaking(false);
                    }
                };
                sourceRef.current = source;
                setIsSpeaking(true);
                source.start();
            } catch {
                if (playId === playIdRef.current) setIsSpeaking(false);
            }
        },
        [ensureContext, stop]
    );

    const getLevel = useCallback(() => {
        const analyser = analyserRef.current;
        const samples = samplesRef.current;
        if (!analyser || !samples || !sourceRef.current) {
            levelRef.current *= 0.8;
            return levelRef.current < 0.01 ? 0 : levelRef.current;
        }
        analyser.getByteTimeDomainData(samples);
        let sum = 0;
        for (let i = 0; i < samples.length; i++) {
            const centered = (samples[i] - 128) / 128;
            sum += centered * centered;
        }
        const rms = Math.sqrt(sum / samples.length);
        const target = Math.min(1, rms * 4.5);
        levelRef.current += (target - levelRef.current) * 0.5;
        return levelRef.current;
    }, []);

    useEffect(() => {
        return () => {
            ctxRef.current?.close().catch(() => undefined);
            ctxRef.current = null;
        };
    }, []);

    return { play, stop, unlock, getLevel, isSpeaking };
}
