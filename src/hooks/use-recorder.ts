"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { startRecording, type RecordingSession } from "@/lib/web-speech";

export function useRecorder() {
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const sessionRef = useRef<RecordingSession | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = useCallback(async () => {
    const session = sessionRef.current;
    if (!session) return null;
    sessionRef.current = null;
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setRecording(false);
    try {
      const url = await session.stop();
      setAudioUrl(url);
      return url;
    } catch {
      setError("Could not finish the recording.");
      return null;
    }
  }, []);

  const cancel = useCallback(() => {
    sessionRef.current?.cancel();
    sessionRef.current = null;
    if (timerRef.current) clearInterval(timerRef.current);
    setRecording(false);
    setAudioUrl(null);
    setElapsed(0);
  }, []);

  const start = useCallback(async () => {
    setError(null);
    setAudioUrl(null);
    setElapsed(0);
    try {
      const session = await startRecording();
      sessionRef.current = session;
      setRecording(true);
      const startedAt = Date.now();
      timerRef.current = setInterval(
        () => setElapsed((Date.now() - startedAt) / 1000),
        200,
      );
    } catch {
      setError("Microphone access was denied. Allow the mic and try again.");
    }
  }, []);

  useEffect(
    () => () => {
      sessionRef.current?.cancel();
      if (timerRef.current) clearInterval(timerRef.current);
    },
    [],
  );

  return { recording, elapsed, audioUrl, error, start, stop, cancel };
}
