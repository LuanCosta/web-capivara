import { API } from "@/lib/data";
import { votingPath } from "@/lib/voting-query";
import type { NextRequest } from "next/server";

// Preview and development hosts are outside the public API's CORS allowlist.
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const path = votingPath(params, params.get("candidateId") ?? undefined);
  if (!path) return new Response(null, { status: 400 });
  try {
    const response = await fetch(API + path, {
      cache: "no-store",
      signal: request.signal,
    });
    if (!response.ok) return new Response(null, { status: response.status });
    return new Response(response.body, {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=300",
      },
    });
  } catch {
    return new Response(null, { status: 503 });
  }
}
