import nodemailer from 'nodemailer';

export async function sendEmail({
  to,
  subject,
  text,
  html,
}: {
  to: string;
  subject: string;
  text: string;
  html?: string;
}) {
  const host = process.env.SMTP_HOST;
  if (!host) {
    return { delivered: false, reason: 'SMTP_HOST is not configured' };
  }

  const transporter = nodemailer.createTransport({
    host,
    requireTLS: process.env.SMTP_REQUIRE_TLS === "1",
    port: Number(process.env.SMTP_PORT || 1025),
    secure: process.env.SMTP_SECURE === '1',
    auth:
      process.env.SMTP_USER && process.env.SMTP_PASSWORD
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD }
        : undefined,
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM || 'MetricFlow <no-reply@metricflow.local>',
    to,
    subject,
    text,
    html,
  });

  return { delivered: true };
}
