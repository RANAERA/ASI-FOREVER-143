import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { Mic, Plus, Square, Trash2, X } from "lucide-react";
import { useBook } from "@/lib/book";

export const Route = createFileRoute("/voices")({
  head: () => ({ meta: [{ title: "Voice notes — ALIFID" }] }),
  component: VoicesPage,
});

function VoicesPage() {
  const { book, ready, addVoiceNote, removeVoiceNote } = useBook();
  const [recording, setRecording] = useState(false);
  const [title, setTitle] = useState("");
  const [by, setBy] = useState("me");
  const mediaRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const reader = new FileReader();
        reader.onloadend = () => {
          const audio = reader.result as string;
          addVoiceNote({
            title: title.trim() || "Voice note",
            audio,
            by: by.trim() || "us",
          });
          setTitle("");
          setRecording(false);
        };
        reader.readAsDataURL(blob);
        stream.getTracks().forEach((t) => t.stop());
      };
      mediaRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      alert("Microphone permission is needed to record a voice note.");
    }
  };

  const stopRecording = () => {
    mediaRef.current?.stop();
  };

  if (!ready) return null;

  return (
    <div className="mx-auto w-full max-w-2xl space-y-8 px-1">
      <header className="space-y-2">
        <p className="text-xs font-medium tracking-widest text-primary uppercase">
          Your actual voice
        </p>
        <h1 className="font-display text-3xl text-foreground sm:text-4xl">Voice notes</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Record a short “good morning”, “I’m proud of you”, or anything that will hit harder than
          text. Both of you can add and listen.
        </p>
      </header>

      <div className="rounded-2xl border border-border/60 bg-card/50 p-4 space-y-3">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title (optional)"
          className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
          disabled={recording}
        />
        <input
          value={by}
          onChange={(e) => setBy(e.target.value)}
          placeholder="From (me / her / us)"
          className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
          disabled={recording}
        />
        <div className="flex gap-2">
          {!recording ? (
            <button
              type="button"
              onClick={startRecording}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground"
            >
              <Mic className="size-4" />
              Record
            </button>
          ) : (
            <button
              type="button"
              onClick={stopRecording}
              className="inline-flex items-center gap-2 rounded-full bg-destructive px-5 py-2.5 text-sm font-medium text-destructive-foreground"
            >
              <Square className="size-4" />
              Stop & save
            </button>
          )}
        </div>
        {recording && (
          <p className="text-xs text-primary animate-pulse">Recording… speak, then stop.</p>
        )}
      </div>

      <ul className="space-y-4">
        {book.voiceNotes.length === 0 && (
          <li className="rounded-2xl border border-dashed border-border/70 p-6 text-center text-sm text-muted-foreground">
            No voice notes yet. Record the first one.
          </li>
        )}
        {book.voiceNotes.map((v) => (
          <li
            key={v.id}
            className="rounded-2xl border border-border/60 bg-card/40 p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-medium text-foreground">{v.title}</p>
                <p className="text-xs text-muted-foreground">
                  From {v.by} · {new Date(v.createdAt).toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => removeVoiceNote(v.id)}
                className="text-muted-foreground hover:text-destructive"
                aria-label="Delete"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
            <audio controls src={v.audio} className="mt-3 w-full" />
          </li>
        ))}
      </ul>
    </div>
  );
}
