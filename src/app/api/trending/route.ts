import { NextRequest, NextResponse } from "next/server";
import { getHomeTrending } from "@/lib/trending-discovery";

export async function GET(request: NextRequest) {
  try {
    const ranking = await getHomeTrending();
    // Older home pages still expect a list of people.
    return NextResponse.json(
      request.nextUrl.searchParams.get("view") === "home"
        ? ranking
        : ranking.politicians,
      { headers: { "Cache-Control": "public, max-age=60" } },
    );
  } catch {
    return NextResponse.json(
      { error: "Radar indisponível." },
      {
        status: 503,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }
}
