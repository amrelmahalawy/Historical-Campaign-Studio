import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { sweepAllUnusedUploads } from "@/lib/media/art";

export const maxDuration = 60;

const digest = (s: string) => createHash("sha256").update(s).digest();

/**
 * Nightly clean-up of abandoned uploads, called by Vercel Cron (vercel.json) with
 * "Authorization: Bearer <CRON_SECRET>". Without CRON_SECRET set, nobody can run it.
 */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const given = req.headers.get("authorization") ?? "";
  if (!secret || !timingSafeEqual(digest(given), digest(`Bearer ${secret}`))) {
    return NextResponse.json({ error: "Not allowed." }, { status: 401 });
  }
  return NextResponse.json({ deleted: await sweepAllUnusedUploads() });
}
