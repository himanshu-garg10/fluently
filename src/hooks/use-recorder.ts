"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Records the mic to a .webm data-URL and, at the same time, exposes a live
 * volume level (0–1) from the same stream so the on-screen waveform can move
 * with what the user is actually saying. One mic, two consumers.
 */
export interface Recorder {
  recording: boolean;
  elapsed: number; // seconds, live while recording
  audioUrl: string | null;
  error: string | null;
  /** live mic volume 0–1, 0 when not recording */
  level: number;
  start: () => Promise<void>;
  stop: () => Promise<string | null>;
  cancel: () => void;
}

function pickMime() {
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/ogg;codecs=opus",
    "audio/mp4",
  ];
  for (const c of candidates) {
    if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(c))
      return c;
  }
  return "";
}

function blobToDataURL(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

interface MutableRec {
  stream?: MediaStream;
  recorder?: MediaRecorder;
  chunks: BlobPart[];
  timer?: ReturnType<typeof setInterval>;
  raf?: number;
  ctx?: AudioContext;
  analyser?: AnalyserNode;
  timeData?: Uint8Array<ArrayBuffer>;
  smooth: number;
  lastPub: number;
}

export function useRecorder(): Recorder {
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [level, setLevel] = useState(0);

  const s = useRef<MutableRec>({ chunks: [], smooth: 0, lastPub: 0 });

  const cleanup = useCallback(() => {
    const m = s.current;
    if (m.timer) clearInterval(m.timer);
    if (m.raf) cancelAnimationFrame(m.raf);
    m.analyser?.disconnect();
    m.ctx?.close().catch(() => {});
    m.stream?.getTracks().forEach((t) => t.stop());
    m.stream = undefined;
    m.recorder = undefined;
    m.chunks = [];
    m.smooth = 0;
    m.lastPub = 0;
    setLevel(0);
  }, []);

  const stop = useCallback(async () => {
    const m = s.current;
    if (!m.recorder) return null;
    const recorder = m.recorder;
    const mime = recorder.mimeType || "audio/webm";

    const done = new Promise<void>((resolve) => {
      recorder.onstop = () => resolve();
    });
    if (recorder.state !== "inactive") recorder.stop();
    await done;

    const url = await blobToDataURL(new Blob(m.chunks, { type: mime }));
    cleanup();
    setRecording(false);
    setAudioUrl(url);
    return url;
  }, [cleanup]);

  const cancel = useCallback(() => {
    const m = s.current;
    if (m.recorder && m.recorder.state !== "inactive") {
      m.recorder.onstop = () => {};
      m.recorder.stop();
    }
    cleanup();
    setRecording(false);
    setAudioUrl(null);
    setElapsed(0);
    setError(null);
  }, [cleanup]);

  const start = useCallback(async () => {
    const m = s.current;
    setError(null);
    setAudioUrl(null);
    setElapsed(0);

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
    } catch {
      setError("Microphone access was denied. Allow the mic and try again.");
      return;
    }
    m.stream = stream;
    m.chunks = [];

    try {
      m.recorder = new MediaRecorder(stream, { mimeType: pickMime() });
      m.recorder.ondataavailable = (e) => {
        if (e.data.size) m.chunks.push(e.data);
      };
      m.recorder.start(250);
    } catch {
      stream.getTracks().forEach((t) => t.stop());
      setError("This browser cannot record audio.");
      return;
    }

    // Live volume meter, fed by the same stream.
    try {
      m.ctx = new AudioContext();
      m.analyser = m.ctx.createAnalyser();
      m.analyser.fftSize = 1024;
      m.analyser.smoothingTimeConstant = 0.5;
      m.ctx.createMediaStreamSource(stream).connect(m.analyser);
      m.timeData = new Uint8Array(new ArrayBuffer(m.analyser.fftSize));

      const tick = () => {
        if (!m.analyser || !m.timeData) return;
        m.analyser.getByteTimeDomainData(m.timeData);
        let sum = 0;
        for (let i = 0; i < m.timeData.length; i++) {
          const v = (m.timeData[i] - 128) / 128;
          sum += v * v;
        }
        const rms = Math.sqrt(sum / m.timeData.length);
        m.smooth += (Math.min(1, rms * 2.6) - m.smooth) * 0.4;
        // Only republish when the value actually moves, so quiet passages
        // don't re-render the page 60 times a second.
        if (Math.abs(m.smooth - m.lastPub) > 0.02) {
          m.lastPub = m.smooth;
          setLevel(m.smooth);
        }
        m.raf = requestAnimationFrame(tick);
      };
      m.raf = requestAnimationFrame(tick);
    } catch {
      // Level meter is a nicety; recording still works without it.
    }

    setRecording(true);
    const startedAt = Date.now();
    m.timer = setInterval(() => setElapsed((Date.now() - startedAt) / 1000), 200);
  }, []);

  useEffect(() => cleanup, [cleanup]);

  return { recording, elapsed, audioUrl, error, level, start, stop, cancel };
}
