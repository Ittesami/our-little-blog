"use client";

import { useEffect, useRef, useState } from "react";
import { MAX_VOICE_SECONDS } from "@/lib/constants";

/**
 * Record, listen back, discard. Hands the finished clip to the parent; the parent clears it by
 * changing this component's `key`.
 */
export default function VoiceRecorder({ onChange }: { onChange: (clip: File | null) => void }) {
  const [state, setState] = useState<"idle" | "recording" | "ready">("idle");
  const [seconds, setSeconds] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef<number | null>(null);
  const urlRef = useRef<string | null>(null);

  function stop() {
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
  }

  // Release the microphone and the preview if the form goes away mid-recording.
  useEffect(() => {
    return () => {
      const recorder = recorderRef.current;
      if (recorder) {
        recorder.onstop = null;
        if (recorder.state === "recording") recorder.stop();
        recorder.stream.getTracks().forEach((t) => t.stop());
      }
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    };
  }, []);

  async function start() {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // Safari records mp4, Chrome and Firefox record webm. Low bitrate keeps two minutes small.
      const mimeType = ["audio/webm", "audio/mp4"].find((t) => MediaRecorder.isTypeSupported(t));
      const recorder = new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 48000 });
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (timerRef.current) window.clearInterval(timerRef.current);
        const type = (recorder.mimeType || mimeType || "audio/webm").split(";")[0];
        const clip = new File(chunks, type === "audio/mp4" ? "voice.m4a" : "voice.webm", { type });
        urlRef.current = URL.createObjectURL(clip);
        setPreviewUrl(urlRef.current);
        setState("ready");
        onChange(clip);
      };
      recorderRef.current = recorder;
      recorder.start();
      setSeconds(0);
      setState("recording");
      let elapsed = 0;
      timerRef.current = window.setInterval(() => {
        elapsed += 1;
        setSeconds(elapsed);
        if (elapsed >= MAX_VOICE_SECONDS) stop();
      }, 1000);
    } catch {
      setError("Couldn't use the microphone. Allow microphone access and try again.");
    }
  }

  function discard() {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
    setPreviewUrl(null);
    setState("idle");
    onChange(null);
  }

  const clock = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  const button =
    "flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-border px-4 text-sm transition-transform duration-150 active:scale-[0.97]";

  return (
    <div>
      {state === "idle" && (
        <button type="button" onClick={start} className={`${button} text-pink-deep`}>
          <span aria-hidden="true">🎙</span> Record a voice note
        </button>
      )}
      {state === "recording" && (
        <button type="button" onClick={stop} className={`${button} border-pink-deep bg-pink-deep text-white`}>
          <span aria-hidden="true">■</span> Stop recording {clock}
        </button>
      )}
      {state === "ready" && previewUrl && (
        <div className="flex items-center gap-2">
          <audio controls src={previewUrl} className="min-w-0 flex-1" />
          <button type="button" onClick={discard} className={`${button} text-muted`}>
            Discard
          </button>
        </div>
      )}
      {error && (
        <p role="alert" className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}