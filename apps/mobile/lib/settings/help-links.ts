const OFFICIAL_APP = "https://aljwharah.ai";
const OFFICIAL_REPO = "https://github.com/Aljwharah-ai/xAl-jwharah/blob/main";

export const AJ_CONTACT_EMAILS = {
  aljwharah: "aljwharah@aljwharah.ai",
  info: "info@aljwharah.ai",
  ads: "ads@aljwharah.ai",
  sos: "sos@aljwharah.ai",
  admin: "admin@aljwharah.ai",
  support: "support@aljwharah.ai",
} as const;

export type AjContactEmail = (typeof AJ_CONTACT_EMAILS)[keyof typeof AJ_CONTACT_EMAILS];

export const AJ_CONTACT_LINKS = {
  guides: `${OFFICIAL_APP}/#aj-guides`,
  whatsapp: "https://wa.me/966580080809",
  license: `${OFFICIAL_REPO}/LICENSE`,
  notice: `${OFFICIAL_REPO}/NOTICE`,
} as const;
