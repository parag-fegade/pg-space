// =========================================================================
// Supabase Edge Function: email the team when a new enquiry is saved.
//
// Triggered by a Database Webhook (Dashboard › Database › Webhooks) on
// INSERT into public.enquiries. Sends a plain-text email via Resend
// (https://resend.com). Setup steps are in README.md, section 2.
//
// Secrets (Dashboard › Edge Functions › Secrets):
//   RESEND_API_KEY   API key from resend.com
//   NOTIFY_EMAIL     where enquiries go, e.g. enquiries@yourdomain.com
//   FROM_EMAIL       sender on a domain verified in Resend, e.g. "Space PG <website@yourdomain.com>"
//   WEBHOOK_SECRET   any long random string; also set as the webhook's x-webhook-secret header
// =========================================================================

type Enquiry = {
  id: string;
  room_label: string | null;
  name: string;
  phone: string;
  email: string | null;
  gender: string | null;
  sharing: string | null;
  move_in: string | null;
  occupation: string | null;
  message: string | null;
  created_at: string;
};

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });

  // Only accept calls from our own database webhook
  const secret = Deno.env.get("WEBHOOK_SECRET");
  if (!secret || req.headers.get("x-webhook-secret") !== secret) {
    return new Response("Unauthorized", { status: 401 });
  }

  const payload = await req.json().catch(() => null);
  const e: Enquiry | undefined = payload?.record;
  if (payload?.type !== "INSERT" || payload?.table !== "enquiries" || !e) {
    return new Response("Ignored", { status: 200 });
  }

  const lines = [
    `New enquiry from the Space PG website`,
    ``,
    `Room:        ${e.room_label || "General enquiry"}`,
    `Name:        ${e.name}`,
    `Phone:       ${e.phone}`,
    `Email:       ${e.email || "-"}`,
    `Gender:      ${e.gender || "-"}`,
    `Sharing:     ${e.sharing || "-"}`,
    `Move-in:     ${e.move_in || "-"}`,
    `Occupation:  ${e.occupation || "-"}`,
    ``,
    `Message:`,
    e.message || "-",
    ``,
    `Received: ${new Date(e.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}`,
    `Manage enquiries in the admin panel: /admin`,
  ];

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${Deno.env.get("RESEND_API_KEY")}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: Deno.env.get("FROM_EMAIL"),
      to: [Deno.env.get("NOTIFY_EMAIL")],
      subject: `New enquiry: ${e.name}${e.room_label ? " · " + e.room_label : ""}`.slice(0, 150),
      text: lines.join("\n"),
      // "Reply" in your inbox goes straight to the visitor, if they gave an email
      ...(e.email ? { reply_to: e.email } : {}),
    }),
  });

  if (!res.ok) {
    console.error("Resend error", res.status, await res.text());
    return new Response("Email failed", { status: 502 });
  }
  return new Response("Sent", { status: 200 });
});
