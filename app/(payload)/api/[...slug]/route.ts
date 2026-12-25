import config from "@payload-config";
import { REST_DELETE, REST_GET, REST_OPTIONS, REST_PATCH, REST_POST, REST_PUT } from "@payloadcms/next/routes";
import { hasDb } from "@/lib/db";

type Handler = ReturnType<typeof REST_GET>;
const guard = (h: Handler): Handler => (hasDb ? h : async () => Response.json({ error: "No database" }, { status: 503 }));

export const GET = guard(REST_GET(config));
export const POST = guard(REST_POST(config));
export const DELETE = guard(REST_DELETE(config));
export const PATCH = guard(REST_PATCH(config));
export const PUT = guard(REST_PUT(config));
export const OPTIONS = guard(REST_OPTIONS(config));
