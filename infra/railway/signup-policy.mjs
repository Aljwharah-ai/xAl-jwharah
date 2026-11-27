import { resolve } from "node:path";

// Use exact, complete addresses, not a bare domain or wildcard granting a whole audience.
const EXACT_EMAIL =
  /^[a-z0-9.!#$%&'+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i;

export function railwaySignupPolicy(env) {
  const mode = env.AJ_ALLOWLIST_SIGNUP?.trim();
  if (!mode || mode === "false") return "false";
  if (mode !== "true") throw new Error("AJ_ALLOWLIST_SIGNUP must be true or false");

  const addresses = env.SIGNUP_ALLOWLIST?.split(",").map((address) => address.trim()) ?? [];
  if (
    !addresses.length ||
    !addresses.every(
      (address) =>
        EXACT_EMAIL.test(address) && !address.toLowerCase().endsWith("@messaging.invalid"),
    )
  ) {
    throw new Error(
      "AJ_ALLOWLIST_SIGNUP requires a nonempty SIGNUP_ALLOWLIST of exact email addresses",
    );
  }
  // These deployment switches have admission paths separate from email/password.
  if (env.OIDC_ALLOW_SIGNUP_BYPASS === "true" || env.MESSAGING_OPEN_SIGNUP === "true") {
    throw new Error("AJ_ALLOWLIST_SIGNUP cannot be combined with an open signup bypass");
  }

  const smtpUrl = env.SMTP_URL?.trim();
  const provider = env.EMAIL_PROVIDER?.trim() || (smtpUrl ? "smtp" : "none");
  const configured =
    provider === "smtp"
      ? Boolean(smtpUrl && /^smtps?:\/\//i.test(smtpUrl))
      : provider === "resend"
        ? Boolean(env.EMAIL_API_KEY?.trim())
        : false;
  if (!configured || !env.EMAIL_FROM?.trim()) {
    throw new Error("AJ_ALLOWLIST_SIGNUP requires account verification email (SMTP or Resend)");
  }
  return "true";
}

if (process.argv[1] && import.meta.filename === resolve(process.argv[1])) {
  try {
    process.stdout.write(railwaySignupPolicy(process.env));
  } catch (error) {
    // Only static configuration errors are returned; never print credentials or addresses.
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  }
}
