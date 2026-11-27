import type { TransactionalEmailProvider } from "@rakazo/adapter-kit";
import type { Auth } from "@rakazo/auth";
import { publicSignInProviders } from "@rakazo/auth";
import type { AuthCapabilities } from "@rakazo/contracts";
import type { Hono } from "hono";
import type { BillingService } from "../billing/billing.js";
import type { AppEnv } from "../env.js";
import { nativePasskeys } from "../http/app-association.js";

/** `GET /api/auth/capabilities`: the sign-in options this deployment offers. */
export function mountAuthCapabilities(
  app: Hono,
  {
    env,
    auth,
    email,
    billing,
  }: {
    env: Pick<
      AppEnv,
      | "crispWebsiteId"
      | "demoAccount"
      | "desktopStackToken"
      | "oidc"
      | "passkeyAndroidCertFingerprints"
      | "passkeyAppleAppIds"
      | "passwordAuth"
      | "social"
      | "webOrigin"
    >;
    auth: Pick<Auth, "emailCodeSignIn" | "passkeyRpId" | "registrationOpen" | "ssoAvailability">;
    email: TransactionalEmailProvider | undefined;
    billing: BillingService | undefined;
  },
) {
  app.get("/api/auth/capabilities", (c) => {
    const registrationOpen = auth.registrationOpen(c.req.raw.headers);
    return c.json({
      sso: env.oidc
        ? { name: env.oidc.name, availability: auth.ssoAvailability() ?? "checking" }
        : null,
      providers: publicSignInProviders(env.social, env.oidc),
      passwordAuth: env.passwordAuth !== false,
      passwordReset: env.passwordAuth !== false && Boolean(email),
      resetUrl:
        env.passwordAuth !== false && email ? new URL("/reset-password", env.webOrigin).href : null,
      emailCode: auth.emailCodeSignIn,
      // Private hosted deployments must also send new visitors to sign-in. Leave the
      // ordinary open response unchanged; desktop admission can vary by request.
      registrationOpen: env.desktopStackToken || !registrationOpen ? registrationOpen : undefined,
      billing: Boolean(billing),
      passkeyRpId: auth.passkeyRpId,
      nativePasskeys: nativePasskeys(env, auth.passkeyRpId),
      crispWebsiteId: billing ? (env.crispWebsiteId ?? null) : null,
      demoAccount: env.demoAccount ?? null,
    } satisfies AuthCapabilities);
  });
}
