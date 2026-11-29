"use client";

import { useState } from "react";
import QRCode from "qrcode";
import {
  Check,
  Copy,
  Database,
  Download,
  FileText,
  Loader2,
  Lock,
  MessageSquare,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import type { InternCredential, StoredBrief, StoredQuery } from "@/lib/db";
import { siteConfig } from "@/config/site";

export default function AdminInboxPage() {
  const [password, setPassword] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [storage, setStorage] = useState("");
  const [queries, setQueries] = useState<StoredQuery[]>([]);
  const [briefs, setBriefs] = useState<StoredBrief[]>([]);
  const [interns, setInterns] = useState<InternCredential[]>([]);
  const [tab, setTab] = useState<"queries" | "briefs" | "interns">("queries");
  const [copiedId, setCopiedId] = useState("");

  // New Intern Form State
  const [savingIntern, setSavingIntern] = useState(false);
  const [internMsg, setInternMsg] = useState("");
  const [form, setForm] = useState({
    internId: "",
    refNo: "",
    fullName: "",
    role: "Web Development Intern",
    startDate: "",
    endDate: "",
    duration: "90 Days (3 Months)",
    mode: "Remote (Work From Home)",
    issueDate: new Date().toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    }),
  });

  const fetchLeads = async (pwd: string) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: pwd }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to unlock inbox.");
      setStorage(json.storage || "");
      setQueries(json.queries || []);
      setBriefs(json.briefs || []);
      setInterns(json.interns || []);
      setUnlocked(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddIntern = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingIntern(true);
    setInternMsg("");
    try {
      const res = await fetch("/api/admin/interns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, ...form }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save intern.");
      setInternMsg(`Saved ${json.record.fullName} (${json.record.internId}).`);
      setForm((prev) => ({
        ...prev,
        internId: "",
        refNo: "",
        fullName: "",
        startDate: "",
        endDate: "",
      }));
      await fetchLeads(password);
    } catch (err) {
      setInternMsg(err instanceof Error ? err.message : "Error saving record.");
    } finally {
      setSavingIntern(false);
    }
  };

  const handleDeleteIntern = async (internId: string) => {
    if (!confirm(`Delete verification record ${internId}?`)) return;
    await fetch("/api/admin/interns", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password, internId }),
    });
    await fetchLeads(password);
  };

  const downloadQrPng = async (internId: string) => {
    const verifyUrl = `${siteConfig.domainUrl}/verify?id=${encodeURIComponent(internId)}`;
    const dataUrl = await QRCode.toDataURL(verifyUrl, {
      width: 512,
      margin: 2,
      color: { dark: "#111113", light: "#FFFFFF" },
    });
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = `QR-${internId}.png`;
    link.click();
  };

  const copyVerifyLink = async (internId: string) => {
    const verifyUrl = `${siteConfig.domainUrl}/verify?id=${encodeURIComponent(internId)}`;
    await navigator.clipboard.writeText(verifyUrl);
    setCopiedId(internId);
    setTimeout(() => setCopiedId(""), 1800);
  };

  if (!unlocked) {
    return (
      <section className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-16">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] p-6 sm:p-8">
          <div className="flex items-center gap-2 font-mono text-xs text-[var(--accent-text)]">
            <Lock className="h-4 w-4" />
            <span>KLIEN CODES // PRIVATE ADMIN</span>
          </div>
          <h1 className="mt-3 font-display text-2xl font-bold text-[var(--text-primary)]">
            Admin Dashboard
          </h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Enter your <code className="font-mono text-xs">ADMIN_PASSWORD</code>{" "}
            to manage queries, project briefs, and intern verification records.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchLeads(password);
            }}
            className="mt-6 space-y-4"
          >
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Admin password"
              required
              className="h-11 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
            />
            {error && <p className="text-xs text-[var(--status-error)]">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary)] text-sm font-semibold text-[#FAFAFA] hover:bg-[var(--accent-primary-hover)] disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Unlock Dashboard"}
            </button>
          </form>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-12">
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs text-[var(--accent-text)]">
            <Database className="h-3.5 w-3.5" />
            <span>STORAGE: {storage.toUpperCase()}</span>
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-[var(--text-primary)]">
            Klien Codes Admin
          </h1>
        </div>

        <button
          type="button"
          onClick={() => fetchLeads(password)}
          disabled={loading}
          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-1)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] p-1 sm:inline-flex">
        <button
          type="button"
          onClick={() => setTab("queries")}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold ${
            tab === "queries"
              ? "bg-[var(--accent-primary)] text-[#FAFAFA]"
              : "text-[var(--text-secondary)]"
          }`}
        >
          <MessageSquare className="h-3.5 w-3.5" />
          <span>Quick Queries ({queries.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setTab("briefs")}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold ${
            tab === "briefs"
              ? "bg-[var(--accent-primary)] text-[#FAFAFA]"
              : "text-[var(--text-secondary)]"
          }`}
        >
          <FileText className="h-3.5 w-3.5" />
          <span>Project Briefs ({briefs.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setTab("interns")}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold ${
            tab === "interns"
              ? "bg-[var(--accent-primary)] text-[#FAFAFA]"
              : "text-[var(--text-secondary)]"
          }`}
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>Intern Credentials ({interns.length})</span>
        </button>
      </div>

      {/* Tab Content */}
      <div className="mt-6 space-y-5">
        {tab === "queries" &&
          (queries.length === 0 ? (
            <p className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] p-8 text-center text-sm text-[var(--text-muted)]">
              No quick queries submitted yet.
            </p>
          ) : (
            queries.map((q) => (
              <div
                key={q.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[var(--text-muted)]">
                  <span className="text-[var(--accent-text)]">{q.id}</span>
                  <span>{new Date(q.createdAt).toLocaleString()}</span>
                </div>
                <h2 className="mt-2 font-display text-lg font-semibold text-[var(--text-primary)]">
                  {q.name}{" "}
                  <span className="font-mono text-xs font-normal text-[var(--text-secondary)]">
                    &lt;{q.email}&gt;
                  </span>
                </h2>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-secondary)]">
                  {q.query}
                </p>
              </div>
            ))
          ))}

        {tab === "briefs" &&
          (briefs.length === 0 ? (
            <p className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] p-8 text-center text-sm text-[var(--text-muted)]">
              No project briefs submitted yet.
            </p>
          ) : (
            briefs.map((b) => (
              <div
                key={b.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[var(--text-muted)]">
                  <span className="text-[var(--accent-text)]">{b.id}</span>
                  <span>{new Date(b.createdAt).toLocaleString()}</span>
                </div>
                <h2 className="mt-2 font-display text-lg font-semibold text-[var(--text-primary)]">
                  {b.name} {b.company ? `(${b.company})` : ""}{" "}
                  <span className="font-mono text-xs font-normal text-[var(--text-secondary)]">
                    &lt;{b.email}&gt;
                  </span>
                </h2>
                <div className="mt-3 flex flex-wrap gap-2 font-mono text-[11px]">
                  <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-2.5 py-0.5 text-[var(--text-primary)]">
                    {b.engagementModel}
                  </span>
                  <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-2.5 py-0.5 text-[var(--text-secondary)]">
                    {b.timeline}
                  </span>
                  <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-2.5 py-0.5 text-[var(--accent-text)]">
                    {b.budgetRange}
                  </span>
                </div>
                <p className="mt-2 text-xs text-[var(--text-muted)]">
                  Services: {b.services.join(", ")}
                </p>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-secondary)]">
                  {b.brief}
                </p>
              </div>
            ))
          ))}

        {tab === "interns" && (
          <div className="space-y-6">
            {/* Add Intern Credential Form */}
            <form
              onSubmit={handleAddIntern}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] p-6"
            >
              <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[var(--accent-text)] uppercase">
                <Plus className="h-4 w-4" />
                <span>Add / Update Verified Intern</span>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <input
                  required
                  placeholder="Full Name (e.g. Nitin Kumar)"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="h-10 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm"
                />
                <input
                  required
                  placeholder="Intern ID (e.g. KC-INT-2026-0148)"
                  value={form.internId}
                  onChange={(e) => setForm({ ...form, internId: e.target.value })}
                  className="h-10 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 font-mono text-xs"
                />
                <input
                  required
                  placeholder="Ref. No. (e.g. KC/HR/ICL/2026/0148)"
                  value={form.refNo}
                  onChange={(e) => setForm({ ...form, refNo: e.target.value })}
                  className="h-10 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 font-mono text-xs"
                />
                <input
                  required
                  placeholder="Role (e.g. Web Development Intern)"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="h-10 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm"
                />
                <input
                  required
                  placeholder="Start Date (e.g. June 21, 2026)"
                  value={form.startDate}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  className="h-10 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm"
                />
                <input
                  required
                  placeholder="End Date (e.g. September 18, 2026)"
                  value={form.endDate}
                  onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                  className="h-10 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm"
                />
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-[var(--status-success)]">{internMsg}</span>
                <button
                  type="submit"
                  disabled={savingIntern}
                  className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-5 text-xs font-semibold text-[#FAFAFA] hover:bg-[var(--accent-primary-hover)] disabled:opacity-60"
                >
                  {savingIntern ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Credential"}
                </button>
              </div>
            </form>

            {/* Issued Credentials List */}
            <div className="space-y-3">
              {interns.map((intern) => (
                <div
                  key={intern.internId}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                      <span className="font-semibold text-[var(--accent-text)]">
                        {intern.internId}
                      </span>
                      <span className="text-[var(--text-muted)]">·</span>
                      <span className="text-[var(--text-secondary)]">{intern.refNo}</span>
                    </div>
                    <h3 className="mt-1 font-display text-lg font-semibold text-[var(--text-primary)]">
                      {intern.fullName}{" "}
                      <span className="text-sm font-normal text-[var(--text-secondary)]">
                        — {intern.role}
                      </span>
                    </h3>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      {intern.startDate} to {intern.endDate} ({intern.duration}) · {intern.mode}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => downloadQrPng(intern.internId)}
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3 text-xs font-semibold text-[#FAFAFA] hover:bg-[var(--accent-primary-hover)]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download QR PNG</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => copyVerifyLink(intern.internId)}
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-2)] px-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
                    >
                      {copiedId === intern.internId ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[var(--status-success)]" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy Link</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteIntern(intern.internId)}
                      aria-label={`Delete ${intern.internId}`}
                      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-muted)] hover:border-[var(--status-error)] hover:text-[var(--status-error)]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
