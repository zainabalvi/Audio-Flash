"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

    
const API_URL =   process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
const TOKEN_KEY = "audio_flash_token";

type RecorderStatus = "idle" | "recording" | "paused" | "stopped";

type Flashcard = {
  question: string;
  answer: string;
  category: string;
};

const transcriptionLanguages = [
  { label: "Auto Detect", value: "auto" },
  { label: "English", value: "en" },
  { label: "Urdu", value: "ur" },
  { label: "Hindi", value: "hi" },
  { label: "Arabic", value: "ar" },
  { label: "Spanish", value: "es" },
  { label: "French", value: "fr" },
];

const supportedLanguages = [
  "English",
  "Urdu",
  "Chinese (Simplified)",
  "Arabic",
  "Hindi",
  "Spanish",
  "French",
  "German",
  "Japanese",
  "Korean",
];

function getErrorMessage(data: unknown, fallback: string): string {
  if (
    typeof data === "object" &&
    data !== null &&
    "detail" in data &&
    typeof data.detail === "string"
  ) {
    return data.detail;
  }

  if (
    typeof data === "object" &&
    data !== null &&
    "message" in data &&
    typeof data.message === "string"
  ) {
    return data.message;
  }

  return fallback;
}

export default function MeetingRecorderPage() {
  const [status, setStatus] = useState<RecorderStatus>("idle");
  const [seconds, setSeconds] = useState(0);
  const [audioUrl, setAudioUrl] = useState("");
  const [recordingBlob, setRecordingBlob] = useState<Blob | null>(null);

  const [transcript, setTranscript] = useState("");
  const [transcriptionLanguage, setTranscriptionLanguage] =
    useState("auto");
  const [notesLanguage, setNotesLanguage] = useState("English");
  const [notes, setNotes] = useState("");

  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [busy, setBusy] = useState(false);
  const [savingCards, setSavingCards] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const recordingBlobRef = useRef<Blob | null>(null);
  const busyRef = useRef(false);

  const formattedTime = [
    Math.floor(seconds / 3600),
    Math.floor((seconds % 3600) / 60),
    seconds % 60,
  ]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const clearGeneratedContent = useCallback(() => {
    setNotes("");
    setFlashcards([]);
  }, []);

  // Keep the timer running only while the recorder is recording.
  useEffect(() => {
    if (status === "recording") {
      timerRef.current = setInterval(() => {
        setSeconds((current) => current + 1);
      }, 1000);
    } else {
      clearTimer();
    }

    return clearTimer;
  }, [status, clearTimer]);

  // Revoke the previous audio URL when a new URL is created or the
  // component unmounts.
  useEffect(() => {
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  // Stop the microphone and timer when leaving the page.
  useEffect(() => {
    return () => {
      clearTimer();

      const recorder = mediaRecorderRef.current;

      if (recorder && recorder.state !== "inactive") {
        recorder.onstop = null;

        try {
          recorder.stop();
        } catch {
          // The recorder may already have stopped.
        }
      }

      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, [clearTimer]);

  async function startRecording() {
    setError("");
    setMessage("");
    setTranscript("");
    setNotes("");
    setFlashcards([]);
    setRecordingBlob(null);
    recordingBlobRef.current = null;
    chunksRef.current = [];
    setSeconds(0);

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(
          "Your browser does not support microphone recording. Try the latest version of Chrome."
        );
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

      streamRef.current = stream;

      let recorder: MediaRecorder;

      if (
        typeof MediaRecorder !== "undefined" &&
        MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
      ) {
        recorder = new MediaRecorder(stream, {
          mimeType: "audio/webm;codecs=opus",
        });
      } else if (
        typeof MediaRecorder !== "undefined" &&
        MediaRecorder.isTypeSupported("audio/ogg;codecs=opus")
      ) {
        recorder = new MediaRecorder(stream, {
          mimeType: "audio/ogg;codecs=opus",
        });
      } else if (
        typeof MediaRecorder !== "undefined" &&
        MediaRecorder.isTypeSupported("audio/mp4")
      ) {
        recorder = new MediaRecorder(stream, {
          mimeType: "audio/mp4",
        });
      } else {
        recorder = new MediaRecorder(stream);
      }

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onerror = () => {
        setError("A recording error occurred. Please try again.");
        setStatus("stopped");
        stream.getTracks().forEach((track) => track.stop());
      };

      recorder.onstop = () => {
        const mimeType = recorder.mimeType || "audio/webm";

        const blob = new Blob(chunksRef.current, {
          type: mimeType,
        });

        recordingBlobRef.current = blob;
        setRecordingBlob(blob);

        if (blob.size > 0) {
          const newUrl = URL.createObjectURL(blob);
          setAudioUrl((previousUrl) => {
            if (previousUrl) {
              URL.revokeObjectURL(previousUrl);
            }

            return newUrl;
          });

          setMessage("Recording completed. Play it back or make flashcards.");
        } else {
          setError(
            "The recording is empty. Please record again and speak into your microphone."
          );
        }

        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        setStatus("stopped");
      };

      recorder.start();
      setStatus("recording");
      setMessage("Recording started. Speak clearly into your microphone.");
    } catch (err) {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;

      setStatus("idle");
      setError(
        err instanceof Error
          ? err.message
          : "Could not access the microphone. Please allow microphone permission."
      );
    }
  }

  function pauseRecording() {
    const recorder = mediaRecorderRef.current;

    if (recorder && recorder.state === "recording") {
      recorder.pause();
      setStatus("paused");
      setMessage("Recording paused.");
    }
  }

  function resumeRecording() {
    const recorder = mediaRecorderRef.current;

    if (recorder && recorder.state === "paused") {
      recorder.resume();
      setStatus("recording");
      setMessage("Recording resumed.");
    }
  }

  function stopRecording() {
    const recorder = mediaRecorderRef.current;

    if (recorder && recorder.state !== "inactive") {
      recorder.stop();
      clearTimer();
      setStatus("stopped");
    }
  }

  function startNewRecording() {
    clearTimer();

    const recorder = mediaRecorderRef.current;

    if (recorder && recorder.state !== "inactive") {
      try {
        recorder.stop();
      } catch {
        // The recorder may already be stopped.
      }
    }

    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    mediaRecorderRef.current = null;
    chunksRef.current = [];
    recordingBlobRef.current = null;

    setRecordingBlob(null);
    setAudioUrl((previousUrl) => {
      if (previousUrl) {
        URL.revokeObjectURL(previousUrl);
      }

      return "";
    });

    setStatus("idle");
    setSeconds(0);
    setTranscript("");
    setNotes("");
    setFlashcards([]);
    setMessage("");
    setError("");
  }

  function getAudioFile(blob: Blob): File {
    const mimeType = blob.type.toLowerCase();

    let extension = "webm";

    if (mimeType.includes("ogg")) {
      extension = "ogg";
    } else if (mimeType.includes("mp4") || mimeType.includes("m4a")) {
      extension = "m4a";
    } else if (mimeType.includes("wav")) {
      extension = "wav";
    } else if (mimeType.includes("mpeg") || mimeType.includes("mp3")) {
      extension = "mp3";
    }

    return new File([blob], `meeting-recording.${extension}`, {
      type: blob.type || "audio/webm",
    });
  }

  async function transcribeRecording(): Promise<string | null> {
    const blob = recordingBlobRef.current ?? recordingBlob;

    if (!blob || blob.size === 0) {
      setError("No recording is available. Please record audio first.");
      return null;
    }

    setError("");
    setMessage("Uploading audio and transcribing your recording...");

    try {
      const formData = new FormData();
      formData.append("file", getAudioFile(blob));

      if (transcriptionLanguage !== "auto") {
        formData.append("language", transcriptionLanguage);
      }

      const response = await fetch(`${API_URL}/api/audio/transcribe`, {
        method: "POST",
        body: formData,
      });

      const data: unknown = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, "Transcription failed. Please try again.")
        );
      }

      const returnedText =
        typeof data === "object" &&
        data !== null &&
        "text" in data &&
        typeof data.text === "string"
          ? data.text
          : typeof data === "object" &&
              data !== null &&
              "transcript" in data &&
              typeof data.transcript === "string"
            ? data.transcript
            : "";

      if (!returnedText.trim()) {
        throw new Error(
          "The transcription service returned no text. Please check your recording and try again."
        );
      }

      setTranscript(returnedText);
      clearGeneratedContent();
      setMessage("Transcription complete.");
      return returnedText;
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Transcription failed."
      );
      setMessage("");
      return null;
    }
  }

  async function makeFlashcardsFromRecording() {
    if (busyRef.current) {
      return;
    }

    busyRef.current = true;
    setBusy(true);
    setError("");
    setMessage("Preparing your recording...");

    try {
      // Use the returned transcript directly. Do not rely on the transcript
      // state updating before flashcard generation starts.
      const sourceTranscript = await transcribeRecording();

      if (!sourceTranscript) {
        return;
      }

      await createFlashcardPreview(sourceTranscript);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  async function transcribeOnly() {
    if (busyRef.current) {
      return;
    }

    busyRef.current = true;
    setBusy(true);
    setError("");

    try {
      await transcribeRecording();
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  async function generateNotes() {
    if (!transcript.trim()) {
      setError("Please transcribe your recording before generating notes.");
      return;
    }

    setError("");
    setMessage("Generating notes...");
    setBusy(true);

    try {
      const response = await fetch(`${API_URL}/api/notes/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          transcript,
          language: notesLanguage,
        }),
      });

      const data: unknown = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, "Could not generate notes.")
        );
      }

      const formattedSummaryAndNotes =
        typeof data === "object" &&
        data !== null &&
        "summary" in data &&
        typeof data.summary === "string"
          ? [
              `Summary\n${data.summary.trim()}`,
              ...("important_notes" in data && Array.isArray(data.important_notes)
                ? data.important_notes
                    .filter(
                      (note: unknown): note is { heading: string; content: string } =>
                        typeof note === "object" &&
                        note !== null &&
                        "heading" in note &&
                        typeof note.heading === "string" &&
                        "content" in note &&
                        typeof note.content === "string"
                    )
                    .map(
                      (note) =>
                        `${note.heading.trim()}\n${note.content.trim()}`
                    )
                : []),
            ].join("\n\n")
          : "";

      const generatedNotes =
        formattedSummaryAndNotes ||
        (typeof data === "object" &&
        data !== null &&
        "notes" in data &&
        typeof data.notes === "string"
          ? data.notes
          : typeof data === "object" &&
              data !== null &&
              "content" in data &&
              typeof data.content === "string"
            ? data.content
            : typeof data === "object" &&
                data !== null &&
                "text" in data &&
                typeof data.text === "string"
              ? data.text
              : "");

      if (!generatedNotes.trim()) {
        throw new Error(
          "The notes service returned no notes. Check the backend response format."
        );
      }

      setNotes(generatedNotes);
      setMessage(`Notes generated in ${notesLanguage}.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not generate notes."
      );
      setMessage("");
    } finally {
      setBusy(false);
    }
  }

  async function createFlashcardPreview(
    sourceTranscript: string = transcript
  ) {
    if (!sourceTranscript.trim()) {
      setError("Please transcribe the meeting first.");
      return;
    }

    setError("");
    setMessage("Generating flashcards from your transcript...");

    try {
      const response = await fetch(`${API_URL}/api/flashcards/preview`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          transcript: sourceTranscript,
          language: notesLanguage,
        }),
      });

      const data: unknown = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, "Could not generate flashcards.")
        );
      }

      const returnedCards =
        typeof data === "object" &&
        data !== null &&
        "flashcards" in data &&
        Array.isArray(data.flashcards)
          ? data.flashcards
          : typeof data === "object" &&
              data !== null &&
              "cards" in data &&
              Array.isArray(data.cards)
            ? data.cards
            : [];

      const cleanedCards: Flashcard[] = returnedCards
        .filter(
          (card: unknown) =>
            typeof card === "object" &&
            card !== null &&
            "question" in card &&
            "answer" in card
        )
        .map((card: Record<string, unknown>) => ({
          question: String(card.question ?? ""),
          answer: String(card.answer ?? ""),
          category: String(card.category ?? "concept"),
        }))
        .filter((card: Flashcard) => card.question.trim() && card.answer.trim());

      if (cleanedCards.length === 0) {
        throw new Error(
          "No flashcards were returned. Try a longer or clearer transcript."
        );
      }

      setFlashcards(cleanedCards);
      setMessage(
        `${cleanedCards.length} flashcards generated. Review and edit them before saving.`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not generate flashcards."
      );
      setMessage("");
    }
  }

  function updateFlashcard(
    index: number,
    field: keyof Flashcard,
    value: string
  ) {
    setFlashcards((current) =>
      current.map((card, cardIndex) =>
        cardIndex === index ? { ...card, [field]: value } : card
      )
    );
  }

  function addFlashcard() {
    setFlashcards((current) => [
      ...current,
      {
        question: "",
        answer: "",
        category: "concept",
      },
    ]);
  }

  function removeFlashcard(index: number) {
    setFlashcards((current) =>
      current.filter((_, cardIndex) => cardIndex !== index)
    );
  }

  async function saveReviewedFlashcards() {
    if (flashcards.length === 0) {
      setError("There are no flashcards to save.");
      return;
    }

    const incompleteCard = flashcards.some(
      (card) => !card.question.trim() || !card.answer.trim()
    );

    if (incompleteCard) {
      setError("Please fill in every flashcard question and answer before saving.");
      return;
    }

    const token =
      typeof window !== "undefined"
        ? localStorage.getItem(TOKEN_KEY)
        : null;

    if (!token) {
      setError("Please log in before saving flashcards.");
      return;
    }

    setSavingCards(true);
    setError("");
    setMessage("Saving your reviewed flashcards...");

    try {
      const response = await fetch(
        `${API_URL}/api/flashcards/save-reviewed`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            flashcards: flashcards.map((card) => ({
              question: card.question.trim(),
              answer: card.answer.trim(),
              category: card.category,
            })),
          }),
        }
      );

      const data: unknown = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, "Could not save your flashcards.")
        );
      }

      setMessage("Flashcards saved successfully!");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save flashcards."
      );
      setMessage("");
    } finally {
      setSavingCards(false);
    }
  }

  function downloadTextFile(filename: string, content: string) {
    const blob = new Blob([content], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function downloadNotesAsText() {
    if (!notes.trim()) {
      setError("Generate notes before downloading them.");
      return;
    }

    downloadTextFile("meeting-notes.txt", notes);
  }

  function downloadNotesAsPDF() {
    if (!notes.trim()) {
      setError("Generate notes before downloading them.");
      return;
    }

    const printWindow = window.open("", "_blank");

    if (!printWindow) {
      setError("Your browser blocked the print window. Allow pop-ups and try again.");
      return;
    }

    const escapedNotes = notes
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

    printWindow.document.open();
    printWindow.document.write(`
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <title>Meeting Notes</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              margin: 40px;
              line-height: 1.7;
              color: #222;
            }
            h1 {
              color: #6d28d9;
              margin-bottom: 24px;
            }
            pre {
              white-space: pre-wrap;
              overflow-wrap: break-word;
              font-family: Arial, sans-serif;
              font-size: 12pt;
            }
            @media print {
              body { margin: 20px; }
            }
          </style>
        </head>
        <body>
          <h1>Meeting Notes</h1>
          <pre>${escapedNotes}</pre>
          <script>
            window.onload = function () {
              window.print();
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
    setMessage("Choose Save as PDF in the print dialog.");
  }

  function handleTranscriptChange(value: string) {
    setTranscript(value);
    clearGeneratedContent();
    setMessage("");
    setError("");
  }

  function handleNotesLanguageChange(value: string) {
    setNotesLanguage(value);
    clearGeneratedContent();
    setMessage("");
    setError("");
  }

  return (
    <main className="min-h-screen bg-[#f8f7ff] px-4 py-8 text-gray-800 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/dashboard"
              className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-violet-700 hover:text-violet-900"
            >
              <span aria-hidden="true">←</span> Back to Dashboard
            </Link>

            <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              Meeting Recorder
            </h1>

            <p className="mt-2 max-w-2xl text-gray-600">
              Record a lecture, transcribe it, create notes in your preferred
              language, and turn the recording into editable study flashcards.
            </p>
          </div>

          <div className="rounded-2xl border border-violet-100 bg-white px-4 py-3 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
              Recording time
            </p>
            <p className="mt-1 font-mono text-2xl font-bold text-violet-700">
              {formattedTime}
            </p>
          </div>
        </header>

        {(message || error) && (
          <div
            role={error ? "alert" : "status"}
            className={`mb-6 rounded-xl border px-4 py-3 text-sm ${
              error
                ? "border-red-200 bg-red-50 text-red-700"
                : "border-violet-200 bg-violet-50 text-violet-800"
            }`}
          >
            {error || message}
          </div>
        )}

        <section className="mb-6 rounded-2xl border border-violet-100 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-5 flex items-start gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-2xl">
              🎙️
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Live Meeting Recorder
              </h2>
              <p className="mt-1 text-sm text-gray-600">
                Allow microphone access when your browser asks for permission.
              </p>
            </div>
          </div>

          <div className="mb-6 flex min-h-20 items-center justify-center gap-1 overflow-hidden rounded-xl bg-violet-50 px-4">
            {Array.from({ length: 35 }, (_, index) => (
              <span
                key={index}
                className={`w-1 rounded-full bg-violet-400 ${
                  status === "recording" ? "animate-pulse" : ""
                }`}
                style={{
                  height: `${
                    status === "recording"
                      ? 12 + ((index * 17 + seconds * 7) % 42)
                      : 8 + ((index * 13) % 18)
                  }px`,
                }}
              />
            ))}
          </div>

          <div className="mb-5 text-center">
            <span
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${
                status === "recording"
                  ? "bg-red-50 text-red-700"
                  : status === "paused"
                    ? "bg-amber-50 text-amber-700"
                    : status === "stopped"
                      ? "bg-gray-100 text-gray-700"
                      : "bg-violet-50 text-violet-700"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  status === "recording"
                    ? "animate-pulse bg-red-500"
                    : status === "paused"
                      ? "bg-amber-500"
                      : status === "stopped"
                        ? "bg-gray-500"
                        : "bg-violet-500"
                }`}
              />
              {status === "recording"
                ? "Recording..."
                : status === "paused"
                  ? "Recording paused"
                  : status === "stopped"
                    ? "Recording stopped"
                    : "Ready to record"}
            </span>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            {status === "idle" && (
              <button
                type="button"
                onClick={startRecording}
                className="rounded-xl bg-violet-600 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-violet-700"
              >
                🎙️ Start Recording
              </button>
            )}

            {status === "recording" && (
              <>
                <button
                  type="button"
                  onClick={pauseRecording}
                  className="rounded-xl bg-amber-500 px-6 py-3 font-semibold text-white transition hover:bg-amber-600"
                >
                  ⏸ Pause
                </button>

                <button
                  type="button"
                  onClick={stopRecording}
                  className="rounded-xl bg-red-600 px-6 py-3 font-semibold text-white transition hover:bg-red-700"
                >
                  ⏹ Stop Recording
                </button>
              </>
            )}

            {status === "paused" && (
              <>
                <button
                  type="button"
                  onClick={resumeRecording}
                  className="rounded-xl bg-violet-600 px-6 py-3 font-semibold text-white transition hover:bg-violet-700"
                >
                  ▶ Resume
                </button>

                <button
                  type="button"
                  onClick={stopRecording}
                  className="rounded-xl bg-red-600 px-6 py-3 font-semibold text-white transition hover:bg-red-700"
                >
                  ⏹ Stop Recording
                </button>
              </>
            )}

            {status === "stopped" && (
              <button
                type="button"
                onClick={startNewRecording}
                disabled={busy || savingCards}
                className="rounded-xl border border-violet-200 bg-white px-6 py-3 font-semibold text-violet-700 transition hover:bg-violet-50 disabled:opacity-50"
              >
                ＋ New Recording
              </button>
            )}
          </div>

          {audioUrl && status === "stopped" && (
            <div className="mt-7 border-t border-gray-100 pt-6">
              <h3 className="mb-3 font-semibold text-gray-900">
                Recording Playback
              </h3>

              <audio controls src={audioUrl} className="w-full">
                Your browser does not support audio playback.
              </audio>

              <button
                type="button"
                onClick={makeFlashcardsFromRecording}
                disabled={busy || savingCards || !recordingBlob}
                className="mt-4 w-full rounded-xl bg-violet-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {busy
                  ? "Transcribing and Generating Flashcards..."
                  : "✨ Make Flashcards"}
              </button>

              <p className="mt-2 text-center text-sm text-gray-500">
                Automatically transcribes your recording, generates flashcards,
                and lets you review and edit them before saving.
              </p>
            </div>
          )}
        </section>

        <section className="mb-6 rounded-2xl border border-violet-100 bg-white p-5 shadow-sm sm:p-7">
          <h2 className="text-xl font-bold text-gray-900">
            Transcript
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            You can transcribe your recording or edit the transcript here.
          </p>

          <div className="mt-5">
            <label
              htmlFor="transcription-language"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Transcription language
            </label>

            <select
              id="transcription-language"
              value={transcriptionLanguage}
              onChange={(event) => {
                setTranscriptionLanguage(event.target.value);
                handleTranscriptChange("");
              }}
              disabled={busy}
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
            >
              {transcriptionLanguages.map((language) => (
                <option key={language.value} value={language.value}>
                  {language.label}
                </option>
              ))}
            </select>
          </div>

          <textarea
            value={transcript}
            onChange={(event) => handleTranscriptChange(event.target.value)}
            placeholder="Your transcript will appear here after transcription. You can also type or edit it manually..."
            rows={8}
            className="mt-4 w-full resize-y rounded-xl border border-gray-200 bg-white p-4 leading-7 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
          />

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={transcribeOnly}
              disabled={busy || !recordingBlob}
              className="rounded-xl border border-violet-200 bg-white px-5 py-3 font-semibold text-violet-700 transition hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? "Please wait..." : "Transcribe Audio"}
            </button>

            <button
              type="button"
              onClick={() =>
                downloadTextFile("meeting-transcript.txt", transcript)
              }
              disabled={!transcript.trim()}
              className="rounded-xl border border-gray-200 bg-white px-5 py-3 font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              ↓ Download Transcript
            </button>
          </div>
        </section>

        <section className="mb-6 rounded-2xl border border-violet-100 bg-white p-5 shadow-sm sm:p-7">
          <h2 className="text-xl font-bold text-gray-900">
            Multilingual Lecture Notes
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            Generate notes from your transcript in the language you choose.
          </p>

          <div className="mt-5">
            <label
              htmlFor="notes-language"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Notes language
            </label>

            <select
              id="notes-language"
              value={notesLanguage}
              onChange={(event) =>
                handleNotesLanguageChange(event.target.value)
              }
              disabled={busy}
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
            >
              {supportedLanguages.map((language) => (
                <option key={language} value={language}>
                  {language}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={generateNotes}
              disabled={busy || !transcript.trim()}
              className="rounded-xl bg-violet-600 px-5 py-3 font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? "Generating..." : "📝 Generate Notes"}
            </button>

            <button
              type="button"
              onClick={downloadNotesAsText}
              disabled={!notes.trim()}
              className="rounded-xl border border-gray-200 bg-white px-5 py-3 font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              ↓ Download TXT
            </button>

            <button
              type="button"
              onClick={downloadNotesAsPDF}
              disabled={!notes.trim()}
              className="rounded-xl border border-gray-200 bg-white px-5 py-3 font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              ↓ Save as PDF
            </button>
          </div>

          <label
            htmlFor="meeting-notes"
            className="mb-2 mt-5 block text-sm font-semibold text-gray-700"
          >
            Edit your notes
          </label>

          <textarea
            id="meeting-notes"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Your generated notes will appear here. You can edit them before downloading."
            rows={10}
            className="w-full resize-y rounded-xl border border-gray-200 bg-white p-4 leading-7 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
          />
        </section>

        <section className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Review Your Flashcards
              </h2>
              <p className="mt-1 text-sm text-gray-600">
                Edit questions and answers, change categories, add cards, or
                remove cards before saving.
              </p>
            </div>

            <span className="rounded-full bg-violet-100 px-3 py-1 text-sm font-semibold text-violet-800">
              {flashcards.length} cards
            </span>
          </div>

          {flashcards.length === 0 ? (
            <div className="mt-5 rounded-xl border border-dashed border-violet-200 bg-violet-50/50 px-5 py-8 text-center">
              <div className="text-3xl">🗂️</div>
              <p className="mt-3 font-semibold text-gray-800">
                No flashcards generated yet
              </p>
              <p className="mt-1 text-sm text-gray-600">
                Stop a recording and click Make Flashcards, or transcribe or
                enter a transcript and generate flashcards from it.
              </p>

              <button
                type="button"
                onClick={() => createFlashcardPreview()}
                disabled={busy || !transcript.trim()}
                className="mt-4 rounded-xl bg-violet-600 px-5 py-3 font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Generate from Transcript
              </button>
            </div>
          ) : (
            <div className="mt-5 space-y-5">
              {flashcards.map((card, index) => (
                <article
                  key={`flashcard-${index}`}
                  className="rounded-xl border border-gray-200 p-4 sm:p-5"
                >
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <h3 className="font-bold text-gray-800">
                      Flashcard {index + 1}
                    </h3>

                    <button
                      type="button"
                      onClick={() => removeFlashcard(index)}
                      className="rounded-lg px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                      aria-label={`Remove flashcard ${index + 1}`}
                    >
                      Remove
                    </button>
                  </div>

                  <label
                    htmlFor={`question-${index}`}
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Question
                  </label>
                  <textarea
                    id={`question-${index}`}
                    value={card.question}
                    onChange={(event) =>
                      updateFlashcard(index, "question", event.target.value)
                    }
                    rows={2}
                    className="mb-4 w-full resize-y rounded-xl border border-gray-200 p-3 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  />

                  <label
                    htmlFor={`answer-${index}`}
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Answer
                  </label>
                  <textarea
                    id={`answer-${index}`}
                    value={card.answer}
                    onChange={(event) =>
                      updateFlashcard(index, "answer", event.target.value)
                    }
                    rows={3}
                    className="mb-4 w-full resize-y rounded-xl border border-gray-200 p-3 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  />

                  <label
                    htmlFor={`category-${index}`}
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Category
                  </label>
                  <select
                    id={`category-${index}`}
                    value={card.category}
                    onChange={(event) =>
                      updateFlashcard(index, "category", event.target.value)
                    }
                    className="w-full rounded-xl border border-gray-200 bg-white px-3 py-3 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  >
                    <option value="concept">Concept</option>
                    <option value="definition">Definition</option>
                    <option value="formula">Formula</option>
                  </select>
                </article>
              ))}

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={addFlashcard}
                  className="rounded-xl border border-violet-200 bg-white px-5 py-3 font-semibold text-violet-700 transition hover:bg-violet-50"
                >
                  ＋ Add Flashcard
                </button>

                <button
                  type="button"
                  onClick={saveReviewedFlashcards}
                  disabled={savingCards || busy || flashcards.length === 0}
                  className="rounded-xl bg-violet-600 px-5 py-3 font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {savingCards ? "Saving..." : "✓ Save Reviewed Flashcards"}
                </button>
              </div>
            </div>
          )}
        </section>

        <footer className="py-8 text-center text-sm text-gray-500">
          Audio Flash · Record, learn, and revise.
        </footer>
      </div>
    </main>
  );
}