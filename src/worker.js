// Sends contact form messages to the site owner. The inbox address is the CONTACT_TO secret in Cloudflare,
// so it never appears in this public repository or on the site.
const reply = (status, message) => Response.json({ ok: status === 200, message }, { status });
const oneLine = v => v.replace(/[\u0000-\u001f\u007f]+/g, " ").trim();

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/contact") return env.ASSETS.fetch(request);
    if (request.method !== "POST") return reply(405, "Please use the contact form.");
    if (request.headers.get("Origin") !== url.origin) return reply(403, "Please use the contact form on the site.");
    if (Number(request.headers.get("Content-Length")) > 50000) return reply(413, "That message is too long.");

    const { success } = await env.CONTACT_LIMIT.limit({ key: request.headers.get("CF-Connecting-IP") || "unknown" });
    if (!success) return reply(429, "Too many messages. Please wait a minute and try again.");

    let form;
    try { form = await request.formData(); } catch { return reply(400, "Please fill in the form and try again."); }
    const field = k => { const v = form.get(k); return typeof v === "string" ? v : ""; };
    // "website" is hidden from people, so only bots fill it in.
    if (field("website")) return reply(200, "Thanks! Your message has been sent.");

    const name = oneLine(field("name")), email = oneLine(field("email")), message = field("message").trim();
    if (!name || !email || !message) return reply(400, "Please fill in your name, email and message.");
    if (name.length > 100 || email.length > 254 || message.length > 5000) return reply(400, "That message is too long.");
    if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(email)) return reply(400, "Please check your email address.");

    try {
      await env.EMAIL.send({
        to: env.CONTACT_TO,
        from: { email: "contact@thesidehustlelady.com", name: "The Side Hustle Lady website" },
        replyTo: { email, name },
        subject: `Website message from ${name}`,
        text: `Name: ${name}\nEmail: ${email}\n\n${message}\n\n--\nSent from the contact form on thesidehustlelady.com. Press Reply to answer ${name}.`,
      });
    } catch (e) {
      console.error("Contact email failed", e.code, e.message);
      return reply(502, "Sorry, your message couldn't be sent. Please try again later.");
    }
    return reply(200, "Thanks! Your message has been sent.");
  },
};
