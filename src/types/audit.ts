export type Tool = "seo" | "pagespeed" | "export";

export interface SeoData {
  url: string; // final URL, after redirects
  status: number;
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  ogSiteName: string;
  canonical: string;
  favicon: string;
  robots: string;
  viewport: string;
  hasHreflang: boolean;
  jsonLd: number;
  iframeBlocked: boolean;
  blockReason: string;
}

export type Strategy = "mobile" | "desktop";
export type Rating = "good" | "needs-improvement" | "poor";

export interface Vital {
  id: "LCP" | "CLS" | "INP" | "TBT" | "FCP" | "TTFB";
  display: string;
  rating: Rating;
  source: "field" | "lab"; // real visitors (CrUX) or Lighthouse simulation
}

export interface Opportunity {
  id: string;
  title: string;
  description: string;
  displayValue: string;
}

export interface PageSpeedData {
  url: string;
  strategy: Strategy;
  scores: { performance: number | null; accessibility: number | null; bestPractices: number | null; seo: number | null };
  vitals: Vital[];
  opportunities: Opportunity[];
}

export type ApiError = "invalid" | "limit" | "quota" | "failed";
