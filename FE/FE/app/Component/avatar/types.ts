export type AvatarState = "idle" | "listening" | "thinking" | "speaking";

export type AvatarProps = {
    state: AvatarState;
    /** Smoothed loudness of the audio currently playing, 0..1. Called once per animation frame. */
    getLevel: () => number;
    characterName: string;
    /** Called when the avatar cannot be shown (e.g. the .vrm file fails to load) so the caller can fall back. */
    onError?: () => void;
    /** Called once the avatar has finished loading and is posed/framed, so the caller can hide its loading skeleton. */
    onReady?: () => void;
};
