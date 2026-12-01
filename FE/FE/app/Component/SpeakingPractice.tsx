"use client";

import axios from "axios";
import { Loader2, Mic, PhoneOff, Play, Send, Settings, Square, Volume2, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { authApis, endpoints } from "../../lib/api";
import AvatarStage from "./avatar/AvatarStage";
import type { AvatarState } from "./avatar/types";
import { useAudioPlayer } from "./avatar/useAudioPlayer";

type ApiResult<T> = {
    isSuccess: boolean;
    value?: T;
    error?: { code?: string; message?: string };
};

type Character = {
    id: number;
    name: string;
    description: string;
    avatar: string;
};

type Language = {
    code: string;
    displayName: string;
    voices: string[];
};

type TurnResponse = {
    conversationId: number;
    userText?: string | null;
    replyText: string;
    replyAudioBase64?: string | null;
    audioMimeType: string;
};

type EndResponse = {
    conversationId: number;
    durationSeconds: number;
    summary?: string | null;
};

type ChatMessage = {
    id: number;
    role: "user" | "assistant";
    text: string;
    audioSrc?: string | null;
};

function errorMessage(err: unknown): string {
    if (axios.isAxiosError(err)) {
        if (err.response?.status === 401) return "Chưa đăng nhập hoặc phiên đã hết hạn.";
        const apiError = (err.response?.data as ApiResult<unknown> | undefined)?.error?.message;
        return apiError || err.message;
    }
    return err instanceof Error ? err.message : "Có lỗi xảy ra.";
}

function pickRecorderMimeType(): string {
    const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];
    return candidates.find((type) => MediaRecorder.isTypeSupported(type)) ?? "";
}

// "ja-JP-NanamiNeural" -> "Nanami (ja-JP)"
function voiceLabel(voice: string): string {
    const parts = voice.split("-");
    if (parts.length < 3) return voice;
    return `${parts.slice(2).join("-").replace(/Neural$/, "")} (${parts[0]}-${parts[1]})`;
}

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5];

export default function SpeakingPractice() {
    const [characters, setCharacters] = useState<Character[]>([]);
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [languages, setLanguages] = useState<Language[]>([]);
    const [languageCode, setLanguageCode] = useState("");
    const [topic, setTopic] = useState("");
    const [conversationId, setConversationId] = useState<number | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [textInput, setTextInput] = useState("");
    const [isLoadingCharacters, setIsLoadingCharacters] = useState(true);
    const [isBusy, setIsBusy] = useState(false);
    const [busyLabel, setBusyLabel] = useState("");
    const [isRecording, setIsRecording] = useState(false);
    const [summary, setSummary] = useState<EndResponse | null>(null);
    const [error, setError] = useState("");
    const [showSettings, setShowSettings] = useState(false);
    const [voiceOverride, setVoiceOverride] = useState("");
    const [playbackSpeed, setPlaybackSpeed] = useState(1);
    const [isBrowserSpeaking, setIsBrowserSpeaking] = useState(false);
    const [isSpeechSupported] = useState(() => typeof window !== "undefined" && "speechSynthesis" in window);

    const recorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);
    const bottomRef = useRef<HTMLDivElement>(null);
    const nextIdRef = useRef(1);
    const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
    const browserSpeakingRef = useRef(false);
    const { play, stop, unlock, getLevel, isSpeaking } = useAudioPlayer();

    const selectedCharacter = characters.find((c) => c.id === selectedId) ?? null;
    const selectedLanguage = languages.find((l) => l.code === languageCode) ?? null;
    const voiceOptions = [
        { id: "", label: "Theo nhân vật (mặc định)" },
        ...(selectedLanguage?.voices ?? []).map((voice) => ({ id: voice, label: voiceLabel(voice) })),
    ];
    const isActive = conversationId !== null && summary === null;
    const avatarState: AvatarState = isSpeaking || isBrowserSpeaking ? "speaking" : isBusy ? "thinking" : isRecording ? "listening" : "idle";
    const lastReply = [...messages].reverse().find((message) => message.role === "assistant")?.text;

    useEffect(() => {
        async function loadOptions() {
            try {
                const [characterResponse, languageResponse] = await Promise.all([
                    authApis().get<ApiResult<Character[]>>(endpoints.getSpeakingCharacters),
                    authApis().get<ApiResult<Language[]>>(endpoints.getSpeakingLanguages),
                ]);
                const characterList = characterResponse.data?.value ?? [];
                const languageList = languageResponse.data?.value ?? [];
                setCharacters(characterList);
                setLanguages(languageList);
                if (characterList.length > 0) setSelectedId(characterList[0].id);
                if (languageList.length > 0) setLanguageCode(languageList[0].code);
            } catch (err) {
                setError(errorMessage(err));
            } finally {
                setIsLoadingCharacters(false);
            }
        }
        loadOptions();
    }, []);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isBusy]);

    useEffect(() => {
        return () => {
            recorderRef.current?.stream.getTracks().forEach((track) => track.stop());
            if ("speechSynthesis" in window) window.speechSynthesis.cancel();
        };
    }, []);

    function playAudio(src: string) {
        play(src, playbackSpeed);
    }

    function stopAllAudio() {
        stop();
        utteranceRef.current = null;
        browserSpeakingRef.current = false;
        setIsBrowserSpeaking(false);
        if (isSpeechSupported) window.speechSynthesis.cancel();
    }

    function speakWithBrowser(text: string) {
        if (!isSpeechSupported || !text.trim()) return;
        stopAllAudio();
        const synth = window.speechSynthesis;
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = languageCode;
        utterance.rate = playbackSpeed;
        const voice = synth.getVoices().find((v) => v.lang.replace("_", "-").toLowerCase().startsWith(languageCode.toLowerCase()));
        if (voice) utterance.voice = voice;
        const finish = () => {
            if (utteranceRef.current !== utterance) return;
            utteranceRef.current = null;
            browserSpeakingRef.current = false;
            setIsBrowserSpeaking(false);
        };
        utterance.onstart = () => {
            if (utteranceRef.current !== utterance) return;
            browserSpeakingRef.current = true;
            setIsBrowserSpeaking(true);
        };
        utterance.onend = finish;
        utterance.onerror = finish;
        utteranceRef.current = utterance;
        synth.speak(utterance);
    }

    // Azure audio when the backend returned it, otherwise fall back to the browser's own voice.
    function playReply(text: string, audioSrc?: string | null) {
        if (audioSrc) {
            stopAllAudio();
            playAudio(audioSrc);
        } else {
            speakWithBrowser(text);
        }
    }

    // The browser voice can't feed the AnalyserNode, so the mouth is driven by a synthetic wave while it speaks.
    const getAvatarLevel = useCallback(() => {
        if (browserSpeakingRef.current) return 0.3 + 0.4 * Math.abs(Math.sin(performance.now() / 110));
        return getLevel();
    }, [getLevel]);

    function addMessage(role: ChatMessage["role"], text: string, audioSrc?: string | null) {
        setMessages((prev) => [...prev, { id: nextIdRef.current++, role, text, audioSrc }]);
    }

    function toAudioSrc(turn: TurnResponse): string | null {
        return turn.replyAudioBase64 ? `data:${turn.audioMimeType};base64,${turn.replyAudioBase64}` : null;
    }

    function selectLanguage(code: string) {
        setLanguageCode(code);
        // Voices belong to one language, so an override picked for another language no longer applies.
        setVoiceOverride("");
    }

    async function startConversation() {
        if (selectedId === null || !languageCode) return;
        unlock();
        setError("");
        setIsBusy(true);
        setBusyLabel("Đang bắt đầu hội thoại...");
        try {
            const response = await authApis().post<ApiResult<TurnResponse>>(endpoints.speakingConversations, {
                characterId: selectedId,
                languageCode,
                topic: topic.trim() || null,
                voiceId: voiceOverride || null,
            });
            const turn = response.data?.value;
            if (!response.data?.isSuccess || !turn) {
                setError(response.data?.error?.message || "Không bắt đầu được hội thoại.");
                return;
            }
            const audioSrc = toAudioSrc(turn);
            setConversationId(turn.conversationId);
            setSummary(null);
            setMessages([]);
            addMessage("assistant", turn.replyText, audioSrc);
            playReply(turn.replyText, audioSrc);
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setIsBusy(false);
        }
    }

    async function sendTurn(form: FormData, optimisticText?: string) {
        if (conversationId === null) return;
        setError("");
        setIsBusy(true);
        setBusyLabel("AI đang nghe và trả lời...");
        if (optimisticText) addMessage("user", optimisticText);
        if (voiceOverride) form.append("voiceId", voiceOverride);
        try {
            const response = await authApis().post<ApiResult<TurnResponse>>(
                endpoints.sendSpeakingTurn(conversationId),
                form,
                { headers: { "Content-Type": "multipart/form-data" } }
            );
            const turn = response.data?.value;
            if (!response.data?.isSuccess || !turn) {
                setError(response.data?.error?.message || "Gửi lượt nói thất bại.");
                return;
            }
            if (!optimisticText && turn.userText) addMessage("user", turn.userText);
            const audioSrc = toAudioSrc(turn);
            addMessage("assistant", turn.replyText, audioSrc);
            playReply(turn.replyText, audioSrc);
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setIsBusy(false);
        }
    }

    function handleSubmitText(event: FormEvent) {
        event.preventDefault();
        const text = textInput.trim();
        if (!text || isBusy || !isActive) return;
        unlock();
        stopAllAudio();
        setTextInput("");
        const form = new FormData();
        form.append("text", text);
        sendTurn(form, text);
    }

    async function startRecording() {
        unlock();
        stopAllAudio();
        setError("");
        if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
            setError("Trình duyệt không hỗ trợ ghi âm.");
            return;
        }
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mimeType = pickRecorderMimeType();
            const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
            chunksRef.current = [];
            recorder.ondataavailable = (event) => {
                if (event.data.size > 0) chunksRef.current.push(event.data);
            };
            recorder.onstop = () => {
                stream.getTracks().forEach((track) => track.stop());
                const type = recorder.mimeType || "audio/webm";
                const blob = new Blob(chunksRef.current, { type });
                if (blob.size === 0) return;
                const extension = type.includes("mp4") ? "mp4" : "webm";
                const form = new FormData();
                form.append("audio", blob, `speech.${extension}`);
                sendTurn(form);
            };
            recorderRef.current = recorder;
            recorder.start();
            setIsRecording(true);
        } catch {
            setError("Không truy cập được micro. Hãy cho phép quyền micro cho trang này.");
        }
    }

    function stopRecording() {
        recorderRef.current?.stop();
        setIsRecording(false);
    }

    async function endConversation() {
        if (conversationId === null) return;
        setError("");
        setIsBusy(true);
        setBusyLabel("Đang kết thúc và tóm tắt...");
        try {
            const response = await authApis().post<ApiResult<EndResponse>>(endpoints.endSpeakingConversation(conversationId));
            if (!response.data?.isSuccess || !response.data.value) {
                setError(response.data?.error?.message || "Không kết thúc được hội thoại.");
                return;
            }
            setSummary(response.data.value);
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setIsBusy(false);
        }
    }

    function resetConversation() {
        stopAllAudio();
        setConversationId(null);
        setMessages([]);
        setSummary(null);
        setError("");
    }

    return (
        <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">Luyện nói với AI</h1>
                <button
                    type="button"
                    onClick={() => setShowSettings((prev) => !prev)}
                    aria-label="Cài đặt giọng đọc"
                    aria-pressed={showSettings}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gray-200 text-gray-600 hover:bg-gray-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                    <Settings size={18} />
                </button>
            </div>

            {showSettings && (
                <div className="rounded-xl border border-indigo-200 bg-white p-4 space-y-4 dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex items-center justify-between">
                        <h2 className="font-semibold text-gray-900 dark:text-slate-100">Cài đặt</h2>
                        <button
                            type="button"
                            onClick={() => setShowSettings(false)}
                            aria-label="Đóng cài đặt"
                            className="text-gray-400 hover:text-gray-600 dark:hover:text-slate-200"
                        >
                            <X size={18} />
                        </button>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Đổi giọng đọc</label>
                        <select
                            value={voiceOverride}
                            onChange={(e) => setVoiceOverride(e.target.value)}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm bg-white text-gray-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                        >
                            {voiceOptions.map((voice) => (
                                <option key={voice.id} value={voice.id}>
                                    {voice.label}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Tốc độ phát giọng</label>
                        <select
                            value={playbackSpeed}
                            onChange={(e) => setPlaybackSpeed(Number(e.target.value))}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm bg-white text-gray-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                        >
                            {SPEED_OPTIONS.map((speed) => (
                                <option key={speed} value={speed}>
                                    {speed}x{speed === 1 ? " (mặc định)" : ""}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            )}

            {error && (
                <div
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm dark:border-red-900 dark:bg-red-950 dark:text-red-300"
                >
                    {error}
                </div>
            )}

            {selectedCharacter && (
                <AvatarStage
                    state={avatarState}
                    getLevel={getAvatarLevel}
                    characterName={selectedCharacter.name}
                    subtitle={conversationId !== null ? lastReply : undefined}
                />
            )}

            {conversationId === null && (
                <div className="rounded-xl border border-indigo-200 bg-white p-4 space-y-4 dark:border-slate-800 dark:bg-slate-900">
                    <h2 className="font-semibold text-gray-900 dark:text-slate-100">1. Chọn ngôn ngữ muốn luyện</h2>
                    {!isLoadingCharacters && (
                        <div className="flex flex-wrap gap-2">
                            {languages.map((language) => (
                                <button
                                    key={language.code}
                                    type="button"
                                    aria-pressed={languageCode === language.code}
                                    onClick={() => selectLanguage(language.code)}
                                    className={`min-h-11 rounded-full border px-4 text-sm font-medium transition-colors ${
                                        languageCode === language.code
                                            ? "border-indigo-600 bg-indigo-600 text-white"
                                            : "border-gray-300 text-gray-700 hover:bg-gray-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                                    }`}
                                >
                                    {language.displayName}
                                </button>
                            ))}
                        </div>
                    )}
                    <h2 className="font-semibold text-gray-900 dark:text-slate-100">2. Chọn nhân vật</h2>
                    {isLoadingCharacters ? (
                        <div className="flex items-center gap-2 text-gray-500"><Loader2 className="animate-spin" size={18} /> Đang tải...</div>
                    ) : characters.length === 0 ? (
                        <p className="text-sm text-gray-500">Chưa có nhân vật nào. Hãy kiểm tra migration và dữ liệu seed.</p>
                    ) : (
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            {characters.map((character) => (
                                <button
                                    key={character.id}
                                    type="button"
                                    aria-pressed={selectedId === character.id}
                                    onClick={() => setSelectedId(character.id)}
                                    className={`text-left rounded-lg border p-3 transition-colors ${
                                        selectedId === character.id
                                            ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-950"
                                            : "border-gray-200 hover:bg-gray-50 dark:border-slate-700 dark:hover:bg-slate-800"
                                    }`}
                                >
                                    <div className="font-semibold text-gray-900 dark:text-slate-100">{character.name}</div>
                                    <p className="mt-1 text-sm text-gray-600 dark:text-slate-300">{character.description}</p>
                                </button>
                            ))}
                        </div>
                    )}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">3. Chủ đề (không bắt buộc)</label>
                        <input
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            placeholder="Ví dụ: gọi đồ uống ở quán cà phê"
                            maxLength={200}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm bg-white text-gray-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                        />
                    </div>
                    <button
                        type="button"
                        onClick={startConversation}
                        disabled={isBusy || selectedId === null || !languageCode}
                        className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                    >
                        {isBusy ? <Loader2 className="animate-spin" size={16} /> : <Play size={16} />}
                        {isBusy ? busyLabel : "Bắt đầu hội thoại"}
                    </button>
                </div>
            )}

            {conversationId !== null && (
                <div className="rounded-xl border border-indigo-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex items-center justify-between border-b border-indigo-100 px-4 py-3 dark:border-slate-800">
                        <div>
                            <div className="font-semibold text-gray-900 dark:text-slate-100">
                                {summary ? "Đã kết thúc" : "Đang hội thoại"}
                            </div>
                            <div className="text-xs text-gray-500 dark:text-slate-400">
                                {[selectedLanguage?.displayName, topic.trim()].filter(Boolean).join(" · ")}
                            </div>
                        </div>
                        {isActive ? (
                            <button
                                type="button"
                                onClick={endConversation}
                                disabled={isBusy || isRecording}
                                className="inline-flex items-center gap-1 rounded-lg border border-red-300 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50 dark:border-red-900 dark:hover:bg-red-950"
                            >
                                <PhoneOff size={16} /> Kết thúc
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={resetConversation}
                                className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm text-white hover:bg-indigo-700"
                            >
                                Hội thoại mới
                            </button>
                        )}
                    </div>

                    <div className="h-96 overflow-y-auto space-y-3 p-4">
                        {messages.map((message) => (
                            <div key={message.id} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                                <div
                                    className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${
                                        message.role === "user"
                                            ? "bg-indigo-600 text-white"
                                            : "bg-gray-100 text-gray-900 dark:bg-slate-800 dark:text-slate-100"
                                    }`}
                                >
                                    <p className="whitespace-pre-wrap">{message.text}</p>
                                    {message.role === "assistant" && (message.audioSrc || isSpeechSupported) && (
                                        <button
                                            type="button"
                                            onClick={() => playReply(message.text, message.audioSrc)}
                                            className="mt-1 inline-flex items-center gap-1 text-xs text-indigo-600 hover:underline dark:text-indigo-400"
                                        >
                                            <Volume2 size={14} /> Nghe lại
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                        {isBusy && (
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                                <Loader2 className="animate-spin" size={16} /> {busyLabel}
                            </div>
                        )}
                        <div ref={bottomRef} />
                    </div>

                    {isActive && (
                        <div className="border-t border-indigo-100 p-3 dark:border-slate-800">
                            <form onSubmit={handleSubmitText} className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={isRecording ? stopRecording : startRecording}
                                    disabled={isBusy}
                                    aria-label={isRecording ? "Dừng ghi âm và gửi" : "Bấm để nói"}
                                    title={isRecording ? "Dừng và gửi" : "Bấm để nói"}
                                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white disabled:opacity-50 ${
                                        isRecording ? "bg-red-600 animate-pulse" : "bg-indigo-600 hover:bg-indigo-700"
                                    }`}
                                >
                                    {isRecording ? <Square size={16} /> : <Mic size={18} />}
                                </button>
                                <input
                                    value={textInput}
                                    onChange={(e) => setTextInput(e.target.value)}
                                    disabled={isBusy || isRecording}
                                    placeholder={isRecording ? "Đang ghi âm... bấm ô vuông để gửi" : "Hoặc gõ câu của bạn (để test không cần micro)"}
                                    className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm bg-white text-gray-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                                />
                                <button
                                    type="submit"
                                    disabled={isBusy || isRecording || !textInput.trim()}
                                    aria-label="Gửi tin nhắn"
                                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
                                >
                                    <Send size={16} />
                                </button>
                            </form>
                        </div>
                    )}
                </div>
            )}

            {summary && (
                <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-900 dark:border-green-900 dark:bg-green-950 dark:text-green-200">
                    <div className="font-semibold mb-1">Tổng kết · {summary.durationSeconds} giây</div>
                    <p className="whitespace-pre-wrap">{summary.summary || "(Không tạo được bản tóm tắt)"}</p>
                </div>
            )}

        </div>
    );
}
