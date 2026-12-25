import config from "@payload-config";
import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { getPayload } from "payload";
import { hasDb } from "@/lib/db";

/** Opens a page with unpublished changes, for signed-in admins and editors only. */
export async function GET(req: Request) {
  const to = new URL(req.url).searchParams.get("to") ?? "/en";
  if (!hasDb || !/^\/(en|ur|ar)(\/[a-z0-9-]+)*\/?$/.test(to)) return new Response("Not found", { status: 404 });
  const { user } = await (await getPayload({ config })).auth({ headers: req.headers });
  if (!user || user.role === "sales") return new Response("Sign in at /admin first", { status: 403 });
  (await draftMode()).enable();
  redirect(to);
}
