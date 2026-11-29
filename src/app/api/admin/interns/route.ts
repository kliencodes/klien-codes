import { NextResponse } from "next/server";
import { deleteInternCredential, upsertInternCredential } from "@/lib/db";

function isAuthorized(password: unknown): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  return Boolean(expected && typeof password === "string" && password === expected);
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    if (!isAuthorized(body.password)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { internId, refNo, fullName, role, startDate, endDate, duration, mode, issueDate, signatory } =
      body;

    if (!internId || !refNo || !fullName || !role || !startDate || !endDate) {
      return NextResponse.json(
        { error: "Please fill all required intern fields." },
        { status: 400 }
      );
    }

    const saved = await upsertInternCredential({
      internId: String(internId),
      refNo: String(refNo),
      fullName: String(fullName),
      role: String(role),
      startDate: String(startDate),
      endDate: String(endDate),
      duration: String(duration || "90 Days (3 Months)"),
      mode: String(mode || "Remote (Work From Home)"),
      issueDate: String(issueDate || new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })),
      signatory: String(signatory || "Aarav Mehta — Managing Director & Head of Operations"),
      status: "Verified",
    });

    return NextResponse.json({ ok: true, record: saved });
  } catch (err) {
    console.error("Admin interns POST error:", err);
    return NextResponse.json({ error: "Failed to save intern record." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    if (!isAuthorized(body.password)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!body.internId) {
      return NextResponse.json({ error: "Missing internId" }, { status: 400 });
    }
    await deleteInternCredential(String(body.internId));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Admin interns DELETE error:", err);
    return NextResponse.json({ error: "Failed to delete intern record." }, { status: 500 });
  }
}
