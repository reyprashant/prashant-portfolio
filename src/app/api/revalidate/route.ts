/**
 * POST /api/revalidate: the CMS calls this after every admin save or delete.
 *
 * It expires the "cms" cache tag (src/lib/cms/content.ts), so the next visit
 * to any page fetches fresh content from the CMS. Authorised with the shared
 * secret CMS_REVALIDATE_SECRET (FRONTEND_REVALIDATE_SECRET on the CMS side).
 */
import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { CMS_TAG } from "@/lib/cms/content";
import { serverEnv } from "@/lib/env";

function authorised(request: Request): boolean {
  const secret = serverEnv.cmsRevalidateSecret;
  const sent = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!secret || sent.length !== secret.length) return false;
  return timingSafeEqual(Buffer.from(sent), Buffer.from(secret));
}

export async function POST(request: Request) {
  if (!authorised(request)) {
    return Response.json({ ok: false, error: "unauthorised" }, { status: 401 });
  }
  // expire: 0, so the very next request gets fresh content (no stale copy first).
  revalidateTag(CMS_TAG, { expire: 0 });
  return Response.json({
    ok: true,
    revalidated: [CMS_TAG],
    at: new Date().toISOString(),
  });
}
