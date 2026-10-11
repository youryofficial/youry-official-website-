// POST /api/subscribe - stores email for newsletter
export async function onRequestPost(context) {
  const { env, request } = context;
  try {
    const { email } = await request.json();
    
    if (!email || !email.includes("@")) {
      return new Response(JSON.stringify({ error: "Valid email required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }
    
    const clean = email.trim().toLowerCase();
    const key = `sub_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    
    await env.SMP_KV.put(key, JSON.stringify({
      email: clean,
      date: new Date().toISOString(),
    }));
    
    // Also maintain a list for easy export
    let list = await env.SMP_KV.get("subscribers_list");
    let emails = list ? JSON.parse(list) : [];
    if (!emails.includes(clean)) {
      emails.push(clean);
      await env.SMP_KV.put("subscribers_list", JSON.stringify(emails));
    }
    
    return new Response(JSON.stringify({ success: true }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: "Failed" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
