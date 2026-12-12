/**
 * Store a contact form message in the CMS admin (Contact > Contact submissions).
 *
 * Server-to-server: POST /api/v1/contact/ with CMS_API_TOKEN. The visitor's IP
 * is sent only so the CMS can rate-limit; it stores a salted hash, not the
 * address. Returns true when the CMS accepted the message.
 */
import { serverEnv } from "@/lib/env";

export type ContactMessage = {
  name: string;
  email: string;
  organisation?: string;
  topic: string;
  message: string;
};

export async function storeContactMessage(
  data: ContactMessage,
  clientIp: string,
): Promise<boolean> {
  if (!serverEnv.cmsUrl || !serverEnv.cmsApiToken) return false;
  try {
    const response = await fetch(`${serverEnv.cmsUrl}/api/v1/contact/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${serverEnv.cmsApiToken}`,
      },
      body: JSON.stringify({ ...data, clientIp }),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    if (!response.ok)
      console.error(`[contact] CMS refused the message: HTTP ${response.status}`);
    return response.ok;
  } catch (error) {
    console.error("[contact] CMS unreachable", error);
    return false;
  }
}
