"use client";

import { useEffect, useRef } from "react";
import type { AvatarProps } from "./types";

type Palette = {
    skin: string;
    skinShade: string;
    hair: string;
    top: string;
    accent: string;
    hairStyle: "long" | "short";
};

const PALETTES: Record<string, Palette> = {
    emma: { skin: "#fde1c8", skinShade: "#f3c49a", hair: "#ff5fa2", top: "#9333ea", accent: "#ffd166", hairStyle: "long" },
    james: { skin: "#f3c8a0", skinShade: "#e3ab7e", hair: "#2563eb", top: "#f59e0b", accent: "#22d3ee", hairStyle: "short" },
    sophie: { skin: "#fbd8c0", skinShade: "#efbb95", hair: "#facc15", top: "#10b981", accent: "#f472b6", hairStyle: "long" },
};

const DEFAULT_PALETTE = PALETTES.emma;

function randomBlinkDelay() {
    return 2000 + Math.random() * 3000;
}

function prefersReducedMotion() {
    return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

/** Chibi-style character: oversized head, big eyes, bouncy squash-and-stretch while speaking, bobbing while listening/thinking. */
export default function SvgAvatar({ state, getLevel, characterName }: AvatarProps) {
    const palette = PALETTES[characterName.toLowerCase()] ?? DEFAULT_PALETTE;

    const stateRef = useRef(state);
    const getLevelRef = useRef(getLevel);
    const characterRef = useRef<SVGGElement>(null);
    const bodyRef = useRef<SVGGElement>(null);
    const headRef = useRef<SVGGElement>(null);
    const shadowRef = useRef<SVGEllipseElement>(null);
    const leftEyeRef = useRef<SVGGElement>(null);
    const rightEyeRef = useRef<SVGGElement>(null);
    const leftPupilRef = useRef<SVGGElement>(null);
    const rightPupilRef = useRef<SVGGElement>(null);
    const browsRef = useRef<SVGGElement>(null);
    const mouthOpenRef = useRef<SVGEllipseElement>(null);
    const mouthSmileRef = useRef<SVGPathElement>(null);
    const leftArmRef = useRef<SVGGElement>(null);
    const rightArmRef = useRef<SVGGElement>(null);

    useEffect(() => {
        stateRef.current = state;
        getLevelRef.current = getLevel;
    }, [state, getLevel]);

    useEffect(() => {
        const motionScale = prefersReducedMotion() ? 0.15 : 1;

        let frame = 0;
        let blinkAt = performance.now() + randomBlinkDelay();
        let blinkStart = -1;
        const BLINK_MS = 160;
        let browLift = 0;
        let tilt = 0;
        let lookX = 0;
        let lookY = 0;
        let bounce = 0;
        let squash = 0;
        let wave = 0;

        const tick = (now: number) => {
            const current = stateRef.current;
            const level = getLevelRef.current();
            const t = now / 1000;

            if (blinkStart < 0 && now >= blinkAt) blinkStart = now;
            let eyeScale = 1;
            if (blinkStart >= 0) {
                const progress = (now - blinkStart) / BLINK_MS;
                if (progress >= 1) {
                    blinkStart = -1;
                    blinkAt = now + randomBlinkDelay();
                } else {
                    eyeScale = 1 - Math.sin(progress * Math.PI) * 0.92;
                }
            }
            const eyeTransform = (cx: number) => `translate(${cx} 100) scale(1 ${eyeScale}) translate(${-cx} -100)`;
            leftEyeRef.current?.setAttribute("transform", eyeTransform(72));
            rightEyeRef.current?.setAttribute("transform", eyeTransform(128));

            const targetTilt = current === "listening" ? 5 : current === "thinking" ? -4 : 0;
            const targetBrow = current === "thinking" ? -4 : current === "listening" ? -2 : 0;
            const targetLookX = current === "thinking" ? 3 : 0;
            const targetLookY = current === "thinking" ? -3 : 0;
            tilt += (targetTilt * motionScale - tilt) * 0.08;
            browLift += (targetBrow - browLift) * 0.12;
            lookX += (targetLookX - lookX) * 0.12;
            lookY += (targetLookY - lookY) * 0.12;

            // Playful bounce + squash-and-stretch: the whole character hops to the beat of its own voice.
            const targetBounce = current === "speaking" ? level * 10 * motionScale : current === "listening" ? 2 * motionScale : 0;
            const targetSquash = current === "speaking" ? level * 0.16 * motionScale : 0;
            bounce += (targetBounce - bounce) * 0.3;
            squash += (targetSquash - squash) * 0.3;
            const hop = Math.abs(Math.sin(t * (current === "speaking" ? 9 : 1.6))) * bounce;
            const scaleY = 1 - squash + Math.sin(t * (current === "speaking" ? 9 : 1.6)) * squash * 0.3;
            const scaleX = 1 + (1 - scaleY) * 0.6;
            characterRef.current?.setAttribute("transform", `translate(100 ${-hop}) scale(${scaleX} ${scaleY}) translate(-100 0)`);
            shadowRef.current?.setAttribute("transform", `translate(100 236) scale(${1 - hop * 0.012} 1) translate(-100 -236)`);

            const sway = Math.sin(t * 0.9) * 1.2 * motionScale;
            headRef.current?.setAttribute("transform", `translate(0 ${Math.sin(t * 1.3) * 0.8 * motionScale}) rotate(${tilt + sway * 0.5} 100 128)`);
            bodyRef.current?.setAttribute("transform", `translate(0 ${Math.sin(t * 1.3) * 1.2 * motionScale})`);
            browsRef.current?.setAttribute("transform", `translate(0 ${browLift})`);
            const pupilTransform = `translate(${lookX} ${lookY})`;
            leftPupilRef.current?.setAttribute("transform", pupilTransform);
            rightPupilRef.current?.setAttribute("transform", pupilTransform);

            // A little arm wave while speaking, for extra cheer.
            const targetWave = current === "speaking" ? Math.sin(t * 9) * 12 * motionScale : 0;
            wave += (targetWave - wave) * 0.3;
            leftArmRef.current?.setAttribute("transform", `rotate(${-wave} 48 178)`);
            rightArmRef.current?.setAttribute("transform", `rotate(${wave} 152 178)`);

            const open = current === "speaking" ? Math.min(1, level * 1.3) : 0;
            const mouth = mouthOpenRef.current;
            const smile = mouthSmileRef.current;
            if (mouth && smile) {
                if (open > 0.06) {
                    mouth.setAttribute("ry", String(3 + open * 13));
                    mouth.setAttribute("rx", String(14 - open * 2));
                    mouth.style.opacity = "1";
                    smile.style.opacity = "0";
                } else {
                    mouth.style.opacity = "0";
                    smile.style.opacity = "1";
                }
            }

            frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, []);

    const { skin, skinShade, hair, top, accent, hairStyle } = palette;

    return (
        <svg viewBox="0 0 200 240" className="h-full w-auto" role="img" aria-label={`Nhân vật ${characterName}`}>
            <ellipse ref={shadowRef} cx="100" cy="236" rx="46" ry="7" fill="#000000" opacity="0.15" />

            <g ref={characterRef}>
                <g ref={bodyRef}>
                    {/* Chibi body: short and round so the oversized head reads as cute, not realistic. */}
                    <path d="M40 238 C40 196 64 182 100 182 C136 182 160 196 160 238 Z" fill={top} />
                    <path d="M84 182 L100 202 L116 182 Z" fill={accent} opacity="0.9" />

                    <g ref={leftArmRef}>
                        <ellipse cx="42" cy="192" rx="14" ry="17" fill={top} />
                        <circle cx="38" cy="206" r="10" fill={skin} />
                    </g>
                    <g ref={rightArmRef}>
                        <ellipse cx="158" cy="192" rx="14" ry="17" fill={top} />
                        <circle cx="162" cy="206" r="10" fill={skin} />
                    </g>
                </g>

                <g ref={headRef}>
                    {/* Oversized round head: the defining chibi proportion. */}
                    <circle cx="54" cy="130" r="10" fill={skinShade} />
                    <circle cx="146" cy="130" r="10" fill={skinShade} />
                    <circle cx="100" cy="118" r="62" fill={skin} />

                    {hairStyle === "long" ? (
                        <>
                            <circle cx="36" cy="108" r="19" fill={hair} />
                            <circle cx="164" cy="108" r="19" fill={hair} />
                            <path d="M40 92 C40 46 68 34 100 34 C132 34 160 46 160 92 C144 72 124 58 100 58 C76 58 56 72 40 92 Z" fill={hair} />
                        </>
                    ) : (
                        <path d="M38 96 C38 44 70 26 100 26 C130 26 162 44 162 96 C144 76 122 62 100 62 C78 62 56 76 38 96 Z" fill={hair} />
                    )}

                    <circle cx="68" cy="146" r="11" fill="#f28b82" opacity="0.32" />
                    <circle cx="132" cy="146" r="11" fill="#f28b82" opacity="0.32" />

                    <g ref={leftEyeRef}>
                        <ellipse cx="72" cy="120" rx="13" ry="16" fill="#ffffff" />
                        <g ref={leftPupilRef}>
                            <circle cx="72" cy="123" r="8" fill="#2b2a33" />
                            <circle cx="75" cy="119" r="2.6" fill="#ffffff" />
                        </g>
                    </g>
                    <g ref={rightEyeRef}>
                        <ellipse cx="128" cy="120" rx="13" ry="16" fill="#ffffff" />
                        <g ref={rightPupilRef}>
                            <circle cx="128" cy="123" r="8" fill="#2b2a33" />
                            <circle cx="131" cy="119" r="2.6" fill="#ffffff" />
                        </g>
                    </g>

                    <g ref={browsRef} stroke={hair} strokeWidth="3.4" strokeLinecap="round" fill="none">
                        <path d="M58 98 Q72 91 86 97" />
                        <path d="M114 97 Q128 91 142 98" />
                    </g>

                    <path
                        ref={mouthSmileRef}
                        d="M82 158 Q100 172 118 158"
                        stroke="#a8453f"
                        strokeWidth="3.4"
                        strokeLinecap="round"
                        fill="none"
                        style={{ transition: "opacity 80ms" }}
                    />
                    <ellipse ref={mouthOpenRef} cx="100" cy="161" rx="14" ry="3" fill="#7a1f2b" style={{ opacity: 0 }} />
                </g>
            </g>

            {state === "thinking" && (
                <g fill={accent} stroke={top} strokeWidth="1">
                    <circle cx="160" cy="48" r="4" className="motion-safe:animate-pulse" />
                    <circle cx="175" cy="34" r="5.5" className="motion-safe:animate-pulse" style={{ animationDelay: "200ms" }} />
                    <circle cx="192" cy="18" r="7" className="motion-safe:animate-pulse" style={{ animationDelay: "400ms" }} />
                </g>
            )}
        </svg>
    );
}
