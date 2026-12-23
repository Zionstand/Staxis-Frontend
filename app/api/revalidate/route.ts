import crypto from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

function secretsMatch(provided: string | null, expected: string): boolean {
  if (!provided) return false;
  const bufA = Buffer.from(provided, "utf8");
  const bufB = Buffer.from(expected, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * On-demand ISR cache revalidation endpoint (Contract 2).
 *
 * Called by `staxis-backend`'s `RevalidateService` when admins mutate plans,
 * tracks, bundles, blog posts, SEO entries, or careers.
 */
export async function POST(request: NextRequest) {
  const configuredSecret = process.env.REVALIDATE_SECRET?.trim();
  if (!configuredSecret) {
    return NextResponse.json(
      { error: "Revalidation not configured" },
      { status: 503 },
    );
  }

  const providedSecret = request.headers.get("x-revalidate-secret");
  if (!secretsMatch(providedSecret, configuredSecret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { tags?: unknown; paths?: unknown };
  try {
    const parsed = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json(
        { error: "Invalid JSON payload" },
        { status: 400 },
      );
    }
    body = parsed as { tags?: unknown; paths?: unknown };
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload" },
      { status: 400 },
    );
  }

  const tags = Array.isArray(body.tags)
    ? Array.from(
        new Set(
          body.tags.filter(
            (t): t is string => typeof t === "string" && t.trim().length > 0,
          ).map((t) => t.trim()),
        ),
      )
    : [];

  const paths = Array.isArray(body.paths)
    ? Array.from(
        new Set(
          body.paths
            .filter(
              (p): p is string =>
                typeof p === "string" && p.trim().startsWith("/"),
            )
            .map((p) => p.trim()),
        ),
      )
    : [];

  for (const tag of tags) {
    revalidateTag(tag, { expire: 0 });
  }
  for (const path of paths) {
    revalidatePath(path);
  }

  return NextResponse.json({ revalidated: true, tags, paths });
}
