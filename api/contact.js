// Vercel serverless function: emails contact-form messages to the studio via Resend.
// Required environment variables (Vercel → Project → Settings → Environment Variables):
//   RESEND_API_KEY    – API key from https://resend.com
//   CONTACT_TO_EMAIL  – inbox that receives messages (e.g. the owner's email)
// Optional:
//   CONTACT_FROM_EMAIL – verified sender, e.g. "Nava Aesthetics <hello@yourdomain.com>"
//                        (defaults to Resend's onboarding@resend.dev for testing)

const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  let body = req.body || {};
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  const { name = "", email = "", phone = "", service = "", preferred = "", message = "", company = "" } = body;

  // Honeypot: bots fill the hidden "company" field
  if (company) return res.status(200).json({ ok: true });

  if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message.trim()) {
    return res.status(400).json({ error: "Name, valid email and message are required." });
  }
  if (name.length > 120 || email.length > 200 || phone.length > 40 || message.length > 4000) {
    return res.status(400).json({ error: "Message too long." });
  }

  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!key || !to) return res.status(503).json({ error: "Contact form is not configured yet." });

  const html = `
    <h2>New website inquiry — Nava Aesthetics</h2>
    <p><strong>Name:</strong> ${esc(name)}</p>
    <p><strong>Email:</strong> ${esc(email)}</p>
    <p><strong>Phone:</strong> ${esc(phone) || "—"}</p>
    <p><strong>Interested in:</strong> ${esc(service) || "General question"}</p>
    <p><strong>Preferred contact:</strong> ${esc(preferred)}</p>
    <p><strong>Message:</strong><br>${esc(message).replace(/\n/g, "<br>")}</p>`;

  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL || "Nava Aesthetics Website <onboarding@resend.dev>",
        to: [to],
        reply_to: email,
        subject: `New inquiry from ${name}${service ? " — " + service : ""}`,
        html,
      }),
    });
    if (!r.ok) throw new Error(await r.text());
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("Contact form error:", err);
    return res.status(502).json({ error: "Could not send message." });
  }
};
