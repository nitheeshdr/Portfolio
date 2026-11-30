"use client";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowDown,
  faCheck,
  faDownload,
} from "@fortawesome/free-solid-svg-icons";
import { useState, type FormEvent, type ReactNode } from "react";

type ResumeDownloadCtaProps = {
  /** Where this CTA is rendered, sent along for lead context (e.g. "blog:slug"). */
  source?: string;
};

type Status = "idle" | "open" | "submitting" | "done" | "error";

export function ResumeDownloadCta({ source }: ResumeDownloadCtaProps): ReactNode {
  const [status, setStatus] = useState<Status>("idle");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState(""); // honeypot
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    setStatus("submitting");
    setError(null);

    try {
      const res = await fetch("/api/resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, company, source }),
      });
      const data = (await res.json()) as { ok: boolean; url?: string; error?: string };

      if (!res.ok || !data.ok || !data.url) {
        setError(data.error ?? "Something went wrong. Please try again.");
        setStatus("error");
        return;
      }

      const link = document.createElement("a");
      link.href = data.url;
      link.download = "";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setStatus("done");
    } catch {
      setError("Something went wrong. Please try again.");
      setStatus("error");
    }
  }

  if (status === "idle") {
    return (
      <button
        type="button"
        onClick={() => setStatus("open")}
        className="focus-ring border-foreground/15 bg-foreground/3 hover:bg-foreground/6 text-foreground/80 inline-flex w-fit cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-[13px] font-medium tracking-tight transition-colors"
      >
        <FontAwesomeIcon icon={faDownload} className="h-3.5 w-3.5" aria-hidden="true" />
        Download my resume
      </button>
    );
  }

  if (status === "done") {
    return (
      <p className="text-foreground/60 flex items-center gap-2 text-[13px] tracking-tight">
        <FontAwesomeIcon icon={faCheck} className="h-3.5 w-3.5" aria-hidden="true" />
        Thanks — your download should start automatically.
      </p>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="border-foreground/10 bg-foreground/2 flex w-full max-w-sm flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center"
    >
      {/* Honeypot — hidden from real visitors */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        value={company}
        onChange={(e) => setCompany(e.target.value)}
        className="hidden"
        aria-hidden="true"
      />
      <input
        type="email"
        required
        placeholder="you@email.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="focus-ring border-foreground/15 bg-background text-foreground placeholder:text-foreground/40 w-full rounded-full border px-4 py-2 text-[13px] tracking-tight sm:flex-1"
      />
      <button
        type="submit"
        disabled={status === "submitting"}
        className="focus-ring bg-foreground text-background inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium tracking-tight transition-opacity disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status === "submitting" ? (
          "Sending…"
        ) : (
          <>
            <FontAwesomeIcon icon={faArrowDown} className="h-3 w-3" aria-hidden="true" />
            Get it
          </>
        )}
      </button>
      {error ? (
        <p className="text-[12px] tracking-tight text-red-500 sm:basis-full">{error}</p>
      ) : null}
    </form>
  );
}
