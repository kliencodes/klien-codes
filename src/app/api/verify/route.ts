import { NextResponse } from "next/server";
import { findInternCredential } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = (searchParams.get("id") || "").trim();

    if (!id || id.length < 4 || id.length > 80) {
      return NextResponse.json(
        { verified: false, error: "Please enter a valid Intern ID or Reference Number." },
        { status: 400 }
      );
    }

    const record = await findInternCredential(id);
    if (!record) {
      return NextResponse.json({ verified: false }, { status: 404 });
    }

    return NextResponse.json({
      verified: true,
      record: {
        internId: record.internId,
        refNo: record.refNo,
        fullName: record.fullName,
        role: record.role,
        startDate: record.startDate,
        endDate: record.endDate,
        duration: record.duration,
        mode: record.mode,
        issueDate: record.issueDate,
        signatory: record.signatory,
        status: record.status,
      },
    });
  } catch (err) {
    console.error("Verify API error:", err);
    return NextResponse.json(
      { verified: false, error: "Verification service temporarily unavailable." },
      { status: 500 }
    );
  }
}
