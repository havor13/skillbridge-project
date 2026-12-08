import nodemailer from "nodemailer";

// Emails you when a request arrives, sent through your Gmail account (SMTP + App Password).
// Skips quietly if GMAIL_USER or GMAIL_APP_PASSWORD isn't set, so the app works without it.
export async function notifyNewRequest(r) {
  const user = process.env.GMAIL_USER;
  const pass = (process.env.GMAIL_APP_PASSWORD || "").replace(/\s+/g, "");
  if (!user || !pass) return;
  const to = process.env.NOTIFY_EMAIL || user;

  const service = r.kind === "service";
  const site = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
  const lines = [
    `${service ? "New service request" : "New training registration"}: ${r.item}`,
    "",
    `Name: ${r.name}`,
    `Phone/WhatsApp: ${r.phone}`,
    r.whenNeeded && `Needed: ${r.whenNeeded}`,
    r.town && `Area: ${r.town}`,
    r.level && `Experience: ${r.level}`,
    r.details && `\nDetails:\n${r.details}`,
    site && `\nOpen dashboard: ${site}/admin`,
  ].filter(Boolean);

  try {
    const transport = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user, pass },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 10000,
    });
    await transport.sendMail({
      from: `SkillBridge <${user}>`,
      to,
      subject: `${service ? "Service request" : "Training sign-up"}: ${r.item}`,
      text: lines.join("\n"),
    });
  } catch (e) {
    console.error("Email alert failed:", e);
  }
}
