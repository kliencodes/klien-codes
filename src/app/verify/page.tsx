"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Loader2,
  Search,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { siteConfig } from "@/config/site";

interface VerifiedRecord {
  internId: string;
  refNo: string;
  fullName: string;
  role: string;
  startDate: string;
  endDate: string;
  duration: string;
  mode: string;
  issueDate: string;
  signatory: string;
  status: string;
}

function VerifyPortalContent() {
  const searchParams = useSearchParams();
  const initialId = searchParams.get("id") || "";

  const [inputId, setInputId] = useState(initialId);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [record, setRecord] = useState<VerifiedRecord | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const runLookup = async (code: string) => {
    const trimmed = code.trim();
    if (!trimmed) return;
    setLoading(true);
    setSearched(true);
    setErrorMsg("");
    setRecord(null);

    try {
      const res = await fetch(`/api/verify?id=${encodeURIComponent(trimmed)}`);
      const json = await res.json();
      if (res.ok && json.verified && json.record) {
        setRecord(json.record);
      } else {
        setErrorMsg(
          json.error ||
            "No official Klien Codes credential matched this Intern ID or Reference Number."
        );
      }
    } catch {
      setErrorMsg("Unable to reach verification server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialId) {
      setInputId(initialId);
      runLookup(initialId);
    }
  }, [initialId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runLookup(inputId);
  };

  return (
    <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:py-20">
      <div className="text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-3.5 py-1.5 font-mono text-xs font-semibold text-[var(--accent-text)] uppercase">
          <ShieldCheck className="h-4 w-4" />
          <span>Official Credential Verification</span>
        </div>
        <h1 className="mt-4 font-display text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
          Verify a Klien Codes Letter or Certificate
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
          Employers, universities, and institutions can verify the authenticity
          of any Klien Codes internship letter using the Intern ID or Reference
          Number printed on the document.
        </p>
      </div>

      {/* Search Form */}
      <form
        onSubmit={handleSubmit}
        className="mt-8 flex flex-col gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] p-4 sm:flex-row sm:p-5"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            value={inputId}
            onChange={(e) => setInputId(e.target.value)}
            placeholder="Enter Intern ID (e.g. KC-INT-2026-0147) or Ref. No."
            required
            className="h-12 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] pr-4 pl-10 font-mono text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-6 text-sm font-semibold text-[#FAFAFA] transition-colors hover:bg-[var(--accent-primary-hover)] disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Checking...</span>
            </>
          ) : (
            <span>Verify Credential</span>
          )}
        </button>
      </form>

      {/* Result Card */}
      {searched && !loading && record && (
        <div className="mt-8 overflow-hidden rounded-2xl border-2 border-[var(--status-success)]/50 bg-[var(--bg-surface-1)] shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--status-success)]/10 px-6 py-4">
            <div className="flex items-center gap-2.5 text-[var(--status-success)]">
              <CheckCircle2 className="h-5 w-5" />
              <span className="font-mono text-xs font-bold tracking-wider uppercase">
                AUTHENTIC CREDENTIAL · {record.status.toUpperCase()}
              </span>
            </div>
            <span className="font-mono text-xs text-[var(--text-muted)]">
              Issued: {record.issueDate}
            </span>
          </div>

          <div className="p-6 sm:p-8">
            <p className="font-mono text-xs text-[var(--text-muted)] uppercase">
              Recipient
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
              {record.fullName}
            </h2>
            <p className="mt-1 text-sm font-medium text-[var(--accent-text)]">
              {record.role} · {siteConfig.brandName}
            </p>

            <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-[var(--border-subtle)] pt-6 text-sm sm:grid-cols-2">
              <div>
                <dt className="font-mono text-[11px] text-[var(--text-muted)] uppercase">
                  Intern ID
                </dt>
                <dd className="mt-1 font-mono font-semibold text-[var(--text-primary)]">
                  {record.internId}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] text-[var(--text-muted)] uppercase">
                  Reference Number
                </dt>
                <dd className="mt-1 font-mono font-semibold text-[var(--text-primary)]">
                  {record.refNo}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] text-[var(--text-muted)] uppercase">
                  Internship Tenure
                </dt>
                <dd className="mt-1 font-medium text-[var(--text-primary)]">
                  {record.startDate} – {record.endDate}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] text-[var(--text-muted)] uppercase">
                  Duration &amp; Mode
                </dt>
                <dd className="mt-1 font-medium text-[var(--text-primary)]">
                  {record.duration} · {record.mode}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="font-mono text-[11px] text-[var(--text-muted)] uppercase">
                  Authorized Signatory
                </dt>
                <dd className="mt-1 font-medium text-[var(--text-primary)]">
                  {record.signatory}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      )}

      {searched && !loading && !record && (
        <div className="mt-8 rounded-2xl border border-[var(--status-error)]/40 bg-[var(--status-error)]/10 p-6 text-center">
          <ShieldAlert className="mx-auto h-9 w-9 text-[var(--status-error)]" />
          <h2 className="mt-3 font-display text-xl font-semibold text-[var(--text-primary)]">
            Record Not Found
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-secondary)]">
            {errorMsg}
          </p>
        </div>
      )}
    </section>
  );
}

export default function VerifyPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 py-20 text-center font-mono text-xs text-[var(--text-muted)]">
          Loading verification portal...
        </div>
      }
    >
      <VerifyPortalContent />
    </Suspense>
  );
}
