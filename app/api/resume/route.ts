import { NextResponse } from "next/server";

import { getClientIp, hitRateLimit } from "@/lib/rate-limit";
import { getDb } from "@/lib/mongodb";

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RESUME_URL = "/nitheesh-rajendran-resume.pdf";

export async function POST(request: Request): Promise<NextResponse> {
  const ip = getClientIp(request);
  const retryAfter = await hitRateLimit("resume", ip, 10, 60 * 60 * 1000);
  if (retryAfter !== null) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please try again later." },
      { status: 429, headers: { "Retry-After": String(retryAfter) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  if (typeof body !== "object" || body === null) {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const { email, company, source } = body as Record<string, unknown>;

  // Honeypot — a hidden field real visitors never fill in.
  if (typeof company === "string" && company.trim().length > 0) {
    return NextResponse.json({ ok: true, url: RESUME_URL });
  }

  if (typeof email !== "string" || !email.trim()) {
    return NextResponse.json({ ok: false, error: "Email is required." }, { status: 400 });
  }

  const trimmedEmail = email.trim();
  if (trimmedEmail.length > 200 || !EMAIL_RE.test(trimmedEmail)) {
    return NextResponse.json({ ok: false, error: "Enter a valid email address." }, { status: 400 });
  }

  try {
    const db = await getDb();
    await db.collection("resume_leads").insertOne({
      email: trimmedEmail.toLowerCase(),
      source: typeof source === "string" ? source.slice(0, 200) : null,
      ip,
      userAgent: request.headers.get("user-agent") ?? null,
      createdAt: new Date(),
    });
  } catch (error) {
    console.error("Resume lead capture failed:", error);
    // Fail open — don't block a real visitor's download over a DB blip.
  }

  return NextResponse.json({ ok: true, url: RESUME_URL });
}
