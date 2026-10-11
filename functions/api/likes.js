// GET /api/likes - returns current like count
// POST /api/likes - increments like count (one per IP per day)
export async function onRequestGet(context) {
  const { env } = context;
  try {
    const count = await env.SMP_KV.get("site_likes");
    return new Response(JSON.stringify({ likes: parseInt(count || "0") }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ likes: 0 }), {
      headers: { "Content-Type": "application/json" },
    });
  }
}

export async function onRequestPost(context) {
  const { env, request } = context;
  try {
    // Simple rate limit: one like per IP per day
    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    const today = new Date().toISOString().split("T")[0];
    const key = `like_${ip}_${today}`;
    
    const already = await env.SMP_KV.get(key);
    if (already) {
      const count = await env.SMP_KV.get("site_likes");
      return new Response(JSON.stringify({ likes: parseInt(count || "0"), already: true }), {
        headers: { "Content-Type": "application/json" },
      });
    }
    
    await env.SMP_KV.put(key, "1", { expirationTtl: 86400 });
    
    let count = parseInt(await env.SMP_KV.get("site_likes") || "0");
    count++;
    await env.SMP_KV.put("site_likes", count.toString());
    
    return new Response(JSON.stringify({ likes: count }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: "Failed" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
