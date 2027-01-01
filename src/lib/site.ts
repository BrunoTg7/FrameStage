const env = (v: string | undefined) => v?.trim() || "";
const isHttps = (value: string) => {
  try { return new URL(value).protocol === "https:"; } catch { return false; }
};

export const ADSENSE_CLIENT = /^ca-pub-\d{10,20}$/.test(env(process.env.NEXT_PUBLIC_ADSENSE_CLIENT)) ? env(process.env.NEXT_PUBLIC_ADSENSE_CLIENT) : "";
export const ADSENSE_SLOT = env(process.env.NEXT_PUBLIC_ADSENSE_SLOT);
export const OWNER = env(process.env.NEXT_PUBLIC_OWNER_NAME);
export const EMAIL = env(process.env.NEXT_PUBLIC_CONTACT_EMAIL);
/** Digits only, with country code: 5579999999999 */
export const WHATSAPP = env(process.env.NEXT_PUBLIC_WHATSAPP).replace(/\D/g, "");

/** Direct sponsor or affiliate banner for the showroom. Empty string hides the banner. */
const sponsorUrl = env(process.env.NEXT_PUBLIC_SPONSOR_URL);
const sponsorImage = env(process.env.NEXT_PUBLIC_SPONSOR_IMAGE);
export const SPONSOR = {
  name: env(process.env.NEXT_PUBLIC_SPONSOR_NAME).slice(0, 60),
  url: isHttps(sponsorUrl) ? sponsorUrl : "",
  image: isHttps(sponsorImage) || /^\/[\w./-]+$/.test(sponsorImage) ? sponsorImage : "",
};

/** Google Analytics 4 measurement ID. Managed ad networks read traffic from GA4. */
export const GA4_ID = /^G-[A-Z0-9]{6,12}$/.test(env(process.env.NEXT_PUBLIC_GA4_ID)) ? env(process.env.NEXT_PUBLIC_GA4_ID) : "";
/** Carbon Ads needs both the serve code and the placement name from the publisher dashboard. */
export const CARBON_SERVE = /^[\w-]{4,20}$/.test(env(process.env.NEXT_PUBLIC_CARBON_SERVE)) ? env(process.env.NEXT_PUBLIC_CARBON_SERVE) : "";
export const CARBON_PLACEMENT = /^[\w.-]{1,60}$/.test(env(process.env.NEXT_PUBLIC_CARBON_PLACEMENT)) ? env(process.env.NEXT_PUBLIC_CARBON_PLACEMENT) : "";
/** EthicalAds publisher ID. Policy: the only ad on the page, above the fold. */
export const ETHICALADS_PUBLISHER = /^[\w-]{1,60}$/.test(env(process.env.NEXT_PUBLIC_ETHICALADS_PUBLISHER)) ? env(process.env.NEXT_PUBLIC_ETHICALADS_PUBLISHER) : "";

/**
 * Only one ad network runs. Carbon is exclusive and EthicalAds allows one ad per page,
 * so with either of them active, image/video ads and the sponsor banner are hidden.
 */
export const AD_NETWORK: "carbon" | "ethical" | "" = CARBON_SERVE && CARBON_PLACEMENT ? "carbon" : ETHICALADS_PUBLISHER ? "ethical" : "";
