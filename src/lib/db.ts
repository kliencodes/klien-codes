import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { neon } from "@neondatabase/serverless";

const DATA_DIR = process.env.VERCEL
  ? path.join("/tmp", "klien-codes-data")
  : path.join(process.cwd(), "data");

export interface StoredQuery {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  query: string;
}

export interface StoredBrief {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  company?: string;
  services: string[];
  engagementModel: string;
  timeline: string;
  budgetRange: string;
  brief: string;
}

export interface InternCredential {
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
  createdAt: string;
}

export type BotStep = "idle" | "awaiting_name" | "awaiting_contact" | "awaiting_query";

export interface WhatsAppSession {
  phone: string;
  step: BotStep;
  draftName: string;
  draftContact: string;
}

const DEFAULT_INTERNS: InternCredential[] = [
  {
    internId: "KC-INT-2026-0147",
    refNo: "KC/HR/ICL/2026/0147",
    fullName: "Nitin Kumar",
    role: "Web Development Intern",
    startDate: "June 21, 2026",
    endDate: "September 18, 2026",
    duration: "90 Days (3 Months)",
    mode: "Remote",
    issueDate: "September 20, 2026",
    signatory: "Managing Director & Head of Operations",
    status: "Verified",
    createdAt: "2026-11-29T10:00:00.000Z",
  },
  {
    internId: "KC-INT-2026-0219",
    refNo: "KC/HR/ICL/2026/0219",
    fullName: "Ritik Saini",
    role: "Python, Backend & AI Intern",
    startDate: "June 3, 2026",
    endDate: "August 31, 2026",
    duration: "90 Days (3 Months)",
    mode: "Remote",
    issueDate: "September 2, 2026",
    signatory: "Team Head – Engineering",
    status: "Verified",
    createdAt: "2026-11-29T15:30:00.000Z",
  },
  {
    internId: "KC-INT-2026-0284",
    refNo: "KC/HR/ICL/2026/0284",
    fullName: "Vaibhav Saxena",
    role: "Java & Backend Development Intern",
    startDate: "June 10, 2026",
    endDate: "September 7, 2026",
    duration: "90 Days (3 Months)",
    mode: "Remote",
    issueDate: "September 14, 2026",
    signatory: "Team Head – Engineering",
    status: "Verified",
    createdAt: "2026-12-04T17:15:00.000Z",
  },
  {
    internId: "KC-INT-2026-0362",
    refNo: "KC/HR/ICL/2026/0362",
    fullName: "Nitin Kumar",
    role: "Web Development Intern",
    startDate: "June 15, 2026",
    endDate: "September 12, 2026",
    duration: "90 Days (3 Months)",
    mode: "Remote",
    issueDate: "September 16, 2026",
    signatory: "Team Head – Engineering",
    status: "Verified",
    createdAt: "2026-12-04T17:34:00.000Z",
  },
  {
    internId: "KC-INT-2026-0418",
    refNo: "KC/HR/ICL/2026/0418",
    fullName: "Piyush Shon",
    role: "Web Development Intern",
    startDate: "June 15, 2026",
    endDate: "September 12, 2026",
    duration: "90 Days (3 Months)",
    mode: "Remote",
    issueDate: "September 16, 2026",
    signatory: "Team Head – Engineering",
    status: "Verified",
    createdAt: "2026-12-04T17:36:00.000Z",
  },
];

function getSql() {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  return url ? neon(url) : null;
}

let tablesReady = false;

async function ensureTables() {
  const sql = getSql();
  if (!sql || tablesReady) return;

  await sql`
    CREATE TABLE IF NOT EXISTS quick_queries (
      id TEXT PRIMARY KEY,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      query TEXT NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS project_briefs (
      id TEXT PRIMARY KEY,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      company TEXT,
      services JSONB NOT NULL DEFAULT '[]'::jsonb,
      engagement_model TEXT NOT NULL,
      timeline TEXT NOT NULL,
      budget_range TEXT NOT NULL,
      brief TEXT NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS whatsapp_sessions (
      phone TEXT PRIMARY KEY,
      step TEXT NOT NULL DEFAULT 'idle',
      draft_name TEXT NOT NULL DEFAULT '',
      draft_contact TEXT NOT NULL DEFAULT '',
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS intern_credentials (
      intern_id TEXT PRIMARY KEY,
      ref_no TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      duration TEXT NOT NULL,
      mode TEXT NOT NULL,
      issue_date TEXT NOT NULL,
      signatory TEXT NOT NULL DEFAULT 'Managing Director & Head of Operations',
      status TEXT NOT NULL DEFAULT 'Verified',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  // Ensure built-in verified intern credentials exist (safe idempotent insert)
  for (const intern of DEFAULT_INTERNS) {
    await sql`
      INSERT INTO intern_credentials (
        intern_id, ref_no, full_name, role, start_date, end_date,
        duration, mode, issue_date, signatory, status
      )
      VALUES (
        ${intern.internId},
        ${intern.refNo},
        ${intern.fullName},
        ${intern.role},
        ${intern.startDate},
        ${intern.endDate},
        ${intern.duration},
        ${intern.mode},
        ${intern.issueDate},
        ${intern.signatory},
        ${intern.status}
      )
      ON CONFLICT (intern_id) DO NOTHING
    `;
  }

  await sql`
    UPDATE intern_credentials
    SET signatory = 'Managing Director & Head of Operations'
    WHERE signatory LIKE '%Aarav Mehta%'
  `;

  await sql`
    UPDATE intern_credentials
    SET issue_date = 'September 20, 2026'
    WHERE intern_id = 'KC-INT-2026-0147' AND issue_date = 'November 29, 2026'
  `;

  await sql`
    UPDATE intern_credentials
    SET mode = 'Remote'
    WHERE intern_id = 'KC-INT-2026-0147' AND mode = 'Remote (Work From Home)'
  `;

  tablesReady = true;
}

async function readLocalJson<T>(filename: string): Promise<T[]> {
  try {
    const raw = await fs.readFile(path.join(DATA_DIR, filename), "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeLocalJson<T>(filename: string, items: T[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(
    path.join(DATA_DIR, filename),
    JSON.stringify(items, null, 2),
    "utf8"
  );
}

async function appendLocalJson<T>(filename: string, record: T): Promise<T> {
  const existing = await readLocalJson<T>(filename);
  existing.unshift(record);
  await writeLocalJson(filename, existing);
  return record;
}

const memorySessions = new Map<string, WhatsAppSession>();

export async function getWhatsAppSession(phone: string): Promise<WhatsAppSession> {
  const sql = getSql();
  if (sql) {
    await ensureTables();
    const rows = await sql`
      SELECT phone, step, draft_name, draft_contact
      FROM whatsapp_sessions
      WHERE phone = ${phone}
      LIMIT 1
    `;
    if (rows.length > 0) {
      const r = rows[0];
      return {
        phone: String(r.phone),
        step: (String(r.step) as BotStep) || "idle",
        draftName: String(r.draft_name || ""),
        draftContact: String(r.draft_contact || ""),
      };
    }
    return { phone, step: "idle", draftName: "", draftContact: "" };
  }

  return (
    memorySessions.get(phone) || {
      phone,
      step: "idle",
      draftName: "",
      draftContact: "",
    }
  );
}

export async function saveWhatsAppSession(session: WhatsAppSession): Promise<void> {
  const sql = getSql();
  if (sql) {
    await ensureTables();
    await sql`
      INSERT INTO whatsapp_sessions (phone, step, draft_name, draft_contact, updated_at)
      VALUES (${session.phone}, ${session.step}, ${session.draftName}, ${session.draftContact}, NOW())
      ON CONFLICT (phone)
      DO UPDATE SET
        step = EXCLUDED.step,
        draft_name = EXCLUDED.draft_name,
        draft_contact = EXCLUDED.draft_contact,
        updated_at = NOW()
    `;
    return;
  }

  memorySessions.set(session.phone, session);
}

export async function clearWhatsAppSession(phone: string): Promise<void> {
  await saveWhatsAppSession({
    phone,
    step: "idle",
    draftName: "",
    draftContact: "",
  });
}

export async function saveQuickQuery(input: {
  name: string;
  email: string;
  query: string;
}): Promise<StoredQuery> {
  const record: StoredQuery = {
    id: `qry_${crypto.randomUUID().slice(0, 8)}`,
    createdAt: new Date().toISOString(),
    ...input,
  };

  const sql = getSql();
  if (sql) {
    await ensureTables();
    await sql`
      INSERT INTO quick_queries (id, created_at, name, email, query)
      VALUES (${record.id}, ${record.createdAt}, ${record.name}, ${record.email}, ${record.query})
    `;
    return record;
  }

  return appendLocalJson("queries.json", record);
}

export async function saveProjectBrief(input: {
  name: string;
  email: string;
  company?: string;
  services: string[];
  engagementModel: string;
  timeline: string;
  budgetRange: string;
  brief: string;
}): Promise<StoredBrief> {
  const record: StoredBrief = {
    id: `brf_${crypto.randomUUID().slice(0, 8)}`,
    createdAt: new Date().toISOString(),
    ...input,
  };

  const sql = getSql();
  if (sql) {
    await ensureTables();
    await sql`
      INSERT INTO project_briefs (
        id, created_at, name, email, company, services,
        engagement_model, timeline, budget_range, brief
      )
      VALUES (
        ${record.id},
        ${record.createdAt},
        ${record.name},
        ${record.email},
        ${record.company || ""},
        ${JSON.stringify(record.services)}::jsonb,
        ${record.engagementModel},
        ${record.timeline},
        ${record.budgetRange},
        ${record.brief}
      )
    `;
    return record;
  }

  return appendLocalJson("briefs.json", record);
}

export async function getAllQueries(): Promise<StoredQuery[]> {
  const sql = getSql();
  if (sql) {
    await ensureTables();
    const rows = await sql`
      SELECT id, created_at, name, email, query
      FROM quick_queries
      ORDER BY created_at DESC
      LIMIT 200
    `;
    return rows.map((r) => ({
      id: String(r.id),
      createdAt: new Date(String(r.created_at)).toISOString(),
      name: String(r.name),
      email: String(r.email),
      query: String(r.query),
    }));
  }
  return readLocalJson<StoredQuery>("queries.json");
}

export async function getAllBriefs(): Promise<StoredBrief[]> {
  const sql = getSql();
  if (sql) {
    await ensureTables();
    const rows = await sql`
      SELECT id, created_at, name, email, company, services,
             engagement_model, timeline, budget_range, brief
      FROM project_briefs
      ORDER BY created_at DESC
      LIMIT 200
    `;
    return rows.map((r) => ({
      id: String(r.id),
      createdAt: new Date(String(r.created_at)).toISOString(),
      name: String(r.name),
      email: String(r.email),
      company: r.company ? String(r.company) : "",
      services: Array.isArray(r.services) ? r.services.map(String) : [],
      engagementModel: String(r.engagement_model),
      timeline: String(r.timeline),
      budgetRange: String(r.budget_range),
      brief: String(r.brief),
    }));
  }
  return readLocalJson<StoredBrief>("briefs.json");
}

function mapInternRow(r: Record<string, unknown>): InternCredential {
  return {
    internId: String(r.intern_id),
    refNo: String(r.ref_no),
    fullName: String(r.full_name),
    role: String(r.role),
    startDate: String(r.start_date),
    endDate: String(r.end_date),
    duration: String(r.duration),
    mode: String(r.mode),
    issueDate: String(r.issue_date),
    signatory: String(r.signatory),
    status: String(r.status || "Verified"),
    createdAt: new Date(String(r.created_at || new Date().toISOString())).toISOString(),
  };
}

export async function findInternCredential(lookup: string): Promise<InternCredential | null> {
  const q = lookup.trim();
  if (!q) return null;

  const sql = getSql();
  if (sql) {
    await ensureTables();
    const rows = await sql`
      SELECT *
      FROM intern_credentials
      WHERE LOWER(intern_id) = LOWER(${q})
         OR LOWER(ref_no) = LOWER(${q})
      LIMIT 1
    `;
    return rows.length > 0 ? mapInternRow(rows[0]) : null;
  }

  let local = await readLocalJson<InternCredential>("interns.json");
  if (local.length === 0) {
    local = DEFAULT_INTERNS;
    await writeLocalJson("interns.json", local);
  }
  return (
    local.find(
      (i) =>
        i.internId.toLowerCase() === q.toLowerCase() ||
        i.refNo.toLowerCase() === q.toLowerCase()
    ) || null
  );
}

export async function getAllInternCredentials(): Promise<InternCredential[]> {
  const sql = getSql();
  if (sql) {
    await ensureTables();
    const rows = await sql`
      SELECT *
      FROM intern_credentials
      ORDER BY created_at DESC
      LIMIT 500
    `;
    return rows.map((r) => mapInternRow(r));
  }

  let local = await readLocalJson<InternCredential>("interns.json");
  if (local.length === 0) {
    local = DEFAULT_INTERNS;
    await writeLocalJson("interns.json", local);
  }
  return local;
}

export async function upsertInternCredential(
  input: Omit<InternCredential, "createdAt">
): Promise<InternCredential> {
  const record: InternCredential = {
    ...input,
    internId: input.internId.trim().toUpperCase(),
    refNo: input.refNo.trim().toUpperCase(),
    status: input.status || "Verified",
    createdAt: new Date().toISOString(),
  };

  const sql = getSql();
  if (sql) {
    await ensureTables();
    await sql`
      INSERT INTO intern_credentials (
        intern_id, ref_no, full_name, role, start_date, end_date,
        duration, mode, issue_date, signatory, status
      )
      VALUES (
        ${record.internId},
        ${record.refNo},
        ${record.fullName},
        ${record.role},
        ${record.startDate},
        ${record.endDate},
        ${record.duration},
        ${record.mode},
        ${record.issueDate},
        ${record.signatory},
        ${record.status}
      )
      ON CONFLICT (intern_id)
      DO UPDATE SET
        ref_no = EXCLUDED.ref_no,
        full_name = EXCLUDED.full_name,
        role = EXCLUDED.role,
        start_date = EXCLUDED.start_date,
        end_date = EXCLUDED.end_date,
        duration = EXCLUDED.duration,
        mode = EXCLUDED.mode,
        issue_date = EXCLUDED.issue_date,
        signatory = EXCLUDED.signatory,
        status = EXCLUDED.status
    `;
    return record;
  }

  const existing = await getAllInternCredentials();
  const filtered = existing.filter(
    (i) => i.internId.toLowerCase() !== record.internId.toLowerCase()
  );
  filtered.unshift(record);
  await writeLocalJson("interns.json", filtered);
  return record;
}

export async function deleteInternCredential(internId: string): Promise<void> {
  const id = internId.trim();
  const sql = getSql();
  if (sql) {
    await ensureTables();
    await sql`DELETE FROM intern_credentials WHERE LOWER(intern_id) = LOWER(${id})`;
    return;
  }
  const existing = await getAllInternCredentials();
  const filtered = existing.filter((i) => i.internId.toLowerCase() !== id.toLowerCase());
  await writeLocalJson("interns.json", filtered);
}

export function isPostgresConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL || process.env.POSTGRES_URL);
}
