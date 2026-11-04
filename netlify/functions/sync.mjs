import { getStore } from "@netlify/blobs";

const H = {
  "Content-Type": "application/json",
  "Cache-Control": "no-store",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};
const out = (body, status = 200) => new Response(body, { status, headers: H });

export default async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: H });
  const code = new URL(req.url).searchParams.get("code") || "";
  if (!/^[a-f0-9]{16,64}$/.test(code)) return out('{"error":"bad code"}', 400);

  const store = getStore({ name: "concert-sync", consistency: "strong" });

  if (req.method === "POST") {
    const body = await req.text();
    let j;
    try { j = JSON.parse(body); } catch (e) {}
    if (body.length > 200000 || !j || typeof j.v !== "string") return out('{"error":"bad body"}', 400);
    await store.setJSON(code, j);
    return out('{"ok":true}');
  }
  if (req.method !== "GET") return out('{"error":"method"}', 405);

  const v = await store.get(code, { type: "json" });
  return out(JSON.stringify(v ?? null));
};

export const config = { path: "/api/sync" };
