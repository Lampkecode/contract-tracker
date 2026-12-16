// Default search filters for software/programming contracts.
// Configurable — change these to retarget what the refresh job pulls and what the
// default "Software" saved search matches. Nothing below is hardcoded into query logic.

// NAICS codes pulled from SAM.gov on each refresh (one API call per code).
//   541511 Custom Computer Programming Services
//   541512 Computer Systems Design Services
//   541513 Computer Facilities Management Services
//   541519 Other Computer Related Services
export const DEFAULT_NAICS = ['541511', '541512', '541513', '541519']

// PSC (Product Service Code) prefix used for client-side filtering. "D3" = the
// IT and Telecom services series (D301–D399). A prefix, so it matches the whole series.
export const DEFAULT_PSC_PREFIX = 'D3'

// How far back (days) the refresh job looks. SAM caps a single query at a 1-year span.
export const DEFAULT_LOOKBACK_DAYS = 90

// Cron schedule for the background refresh. Overridable via REFRESH_CRON env var.
export const REFRESH_CRON = process.env.REFRESH_CRON || '0 */6 * * *'

export const REFRESH_ON_STARTUP =
  (process.env.REFRESH_ON_STARTUP ?? 'true').toLowerCase() !== 'false'

// ---------------------------------------------------------------------------
// Solo-fit scoring config — tune these to change what counts as a good fit for
// a solo developer. All consumed by server/fit.ts; nothing is hardcoded there.
// ---------------------------------------------------------------------------

// Your eligibility. With no socioeconomic certification you can still bid on
// unrestricted notices and Total/Partial Small Business set-asides — but not on
// 8(a), SDVOSB, WOSB, HUBZone, or tribal set-asides. Flip a flag to true if you
// later earn a cert, and those become biddable.
export const SOLO_PROFILE = {
  smallBusiness: true,
  veteran: false, // SDVOSB / VOSB
  eightA: false, // 8(a)
  womenOwned: false, // WOSB / EDWOSB
  hubZone: false,
  tribal: false, // Buy Indian / ISBEE / IEE
}

// Notice types that are actually biddable work (vs. market research or already
// awarded). The default view shows only these; the refresh still caches everything.
export const BIDDABLE_NOTICE_TYPES = [
  'Combined Synopsis/Solicitation',
  'Solicitation',
  'Presolicitation',
]

// Below the SAP threshold a single developer can realistically deliver. We can't
// read an estimated value from the API, so notice type is the size proxy; this is
// only used to phrase reasons.
export const SIMPLIFIED_NOTICE_TYPES = ['Combined Synopsis/Solicitation']

// Keyword signals (case-insensitive substring match on title, refined by the
// description when it's been fetched). Order doesn't matter.
export const FIT_KEYWORDS = {
  // Custom build / dev work a solo dev + Claude can deliver.
  good: [
    'develop', 'development', 'application', ' app ', 'web ', 'website', 'web-based',
    'custom', 'software development', 'automation', 'automate', 'scripting', 'dashboard',
    'database', 'analytics', ' api', 'integration', 'integrate', 'migration',
    'migrate', 'modernization', 'modernize', 'portal', 'prototype', 'sbir', 'sttr',
    'proof of concept', 'machine learning', 'artificial intelligence',
  ],
  // Reselling / COTS / hardware — needs a vendor or distributor, not a developer.
  reselling: [
    'license', 'licenses', 'licensing', 'subscription', 'renewal', 'reseller', 'resale',
    'cots', 'off-the-shelf', 'support services', 'maintenance agreement', 'hardware',
    'equipment', 'appliance', 'install', 'brand name', 'manufacturer', 'supplies',
    'procurement of', 'purchase of',
  ],
  // Vehicles too large for a solo shop.
  tooBig: [
    'gwac', 'idiq', ' bpa', 'multiple award', 'multiple-award', 'enterprise-wide',
    'agency-wide', 'government-wide', 'nationwide', 'omnibus', 'indefinite delivery',
    'master contract', ' pool ',
  ],
  // Hard barriers for a solo, no-clearance shop.
  barrier: [
    'clearance', 'top secret', 'ts/sci', 'secret ', 'polygraph', 'on-site', 'onsite',
    'on site', 'bonding', 'performance bond', 'bid bond',
  ],
}

// Minimum solo-fit score shown by default (0–100). 0 = show everything.
export const MIN_FIT_DEFAULT = 0

// ---------------------------------------------------------------------------
// Ease rating config (1–5, 5 = easiest to build). Measures build effort for a
// solo dev + Claude. Consumed by server/ease.ts; tune freely.
// ---------------------------------------------------------------------------
export const EASE_KEYWORDS = {
  // Small, fixed-scope work — quick to deliver.
  simple: [
    'website', 'landing page', ' form', 'report', 'dashboard', 'scripting', 'script ',
    'update', ' fix', 'enhancement', 'prototype', 'proof of concept', 'single ',
    'one-time', 'small ', 'minor', 'brochure', 'flyer', 'spreadsheet', 'simple',
  ],
  // Large, involved, long-running, or many-moving-parts work — harder to deliver.
  hard: [
    'enterprise', 'system of systems', 'integration', 'migration', 'modernization',
    'platform', 'infrastructure', 'legacy', 'multiple', 'nationwide', 'agency-wide',
    'sustainment', 'o&m', 'operations and maintenance', 'help desk', '24/7', '24x7',
    'full lifecycle', 'end-to-end', 'cybersecurity', 'accreditation', 'ato ',
  ],
}

// Length (chars of cleaned description) and attachment-count buckets → ease nudges.
export const EASE_THRESHOLDS = {
  descShort: 800, // below this: simpler (+)
  descLong: 2500, // above this: harder (−)
  descHuge: 6000, // above this: much harder (−−)
  attachFew: 2, // ≤ this: simpler (+)
  attachMany: 6, // ≥ this: harder (−)
}
