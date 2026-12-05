import { NextResponse, type NextRequest } from "next/server";
import { destroySession } from "@/lib/auth";
import { baseUrl } from "@/lib/oauth";

// POST only, so a link or image on another site can't sign people out.
export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (origin && origin !== new URL(baseUrl()).origin && origin !== req.nextUrl.origin) {
    return new NextResponse("Cross-site sign-out blocked.", { status: 403 });
  }
  await destroySession();
  return NextResponse.redirect(new URL("/", baseUrl()), 303);
}
