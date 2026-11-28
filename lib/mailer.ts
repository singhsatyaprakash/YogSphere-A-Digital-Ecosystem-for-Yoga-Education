import nodemailer from "nodemailer";

let transporter: ReturnType<typeof nodemailer.createTransport> | null = null;

function getTransporter() {
  if (transporter) {
    return transporter;
  }

  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const port = Number(process.env.SMTP_PORT || 465);
  const secureSetting = process.env.SMTP_SECURE?.toLowerCase();

  if (!host) throw new Error("SMTP_HOST is not set");
  if (!user) throw new Error("SMTP_USER is not set");
  if (!pass) throw new Error("SMTP_PASS is not set");
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("SMTP_PORT must be a valid port number");
  }
  if (secureSetting && secureSetting !== "true" && secureSetting !== "false") {
    throw new Error("SMTP_SECURE must be true or false");
  }

  transporter = nodemailer.createTransport({
    host,
    port,
    secure: secureSetting ? secureSetting === "true" : port === 465,
    auth: { user, pass },
  });

  return transporter;
}

export async function sendEmail({
  to,
  subject,
  html,
  text,
}: {
  to: string;
  subject: string;
  html: string;
  text: string;
}) {
  const user = process.env.SMTP_USER;
  if (!user) {
    throw new Error("SMTP_USER is not set");
  }

  return getTransporter().sendMail({
    from: {
      name: process.env.SMTP_FROM_NAME || "YogSphere",
      address: user,
    },
    to,
    subject,
    html,
    text,
  });
}
