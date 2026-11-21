const TARGET_RATE = 16000; // Whisper tự hạ về 16 kHz nên không cần chất lượng cao hơn
const SKIP_BELOW_BYTES = 3 * 1024 * 1024; // file nhỏ thì gửi nguyên bản

/**
 * Giải mã audio (kể cả track audio trong mp4), đưa về mono 16 kHz rồi đóng gói WAV.
 * File mp4 21 MB (có video) còn khoảng 7 MB. Nếu trình duyệt không giải mã được thì gửi file gốc.
 */
export async function prepareAudioForUpload(file: File): Promise<File> {
    if (file.size <= SKIP_BELOW_BYTES) return file;
    try {
        const context = new AudioContext();
        let decoded: AudioBuffer;
        try {
            decoded = await context.decodeAudioData(await file.arrayBuffer());
        } finally {
            void context.close();
        }

        // OfflineAudioContext 1 kênh sẽ tự trộn stereo thành mono và resample về 16 kHz.
        const offline = new OfflineAudioContext(1, Math.max(1, Math.ceil(decoded.duration * TARGET_RATE)), TARGET_RATE);
        const source = offline.createBufferSource();
        source.buffer = decoded;
        source.connect(offline.destination);
        source.start();
        const rendered = await offline.startRendering();

        const baseName = file.name.replace(/\.[^.]+$/, "");
        return new File([encodeWav(rendered.getChannelData(0), TARGET_RATE)], `${baseName}.wav`, { type: "audio/wav" });
    } catch {
        return file;
    }
}

function encodeWav(samples: Float32Array, sampleRate: number): ArrayBuffer {
    const dataSize = samples.length * 2;
    const buffer = new ArrayBuffer(44 + dataSize);
    const view = new DataView(buffer);
    const writeText = (offset: number, text: string) => {
        for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
    };

    writeText(0, "RIFF");
    view.setUint32(4, 36 + dataSize, true);
    writeText(8, "WAVE");
    writeText(12, "fmt ");
    view.setUint32(16, 16, true); // kích thước khối fmt
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, 1, true); // mono
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true); // byte/giây
    view.setUint16(32, 2, true); // byte/mẫu
    view.setUint16(34, 16, true); // 16 bit
    writeText(36, "data");
    view.setUint32(40, dataSize, true);

    for (let i = 0; i < samples.length; i++) {
        const sample = Math.max(-1, Math.min(1, samples[i]));
        view.setInt16(44 + i * 2, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
    }
    return buffer;
}
