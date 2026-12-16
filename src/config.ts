// Single source of truth for every external URL and contact detail on the site.
// Change a value here and every page picks it up on the next build.

export const URLS = {
  appSignup: 'https://login.msgcrm.in/register',
  appLogin: 'https://login.msgcrm.in/login',
  app: 'https://login.msgcrm.in/app', // install page for the phone app (Android APK + iPhone home-screen app)
  helpCentre: 'https://login.msgcrm.in/docs',
  apiDocs: 'https://login.msgcrm.in/docs/api', // full API reference
  developers: '/developers', // our own API overview page
  support: '/contact', // WhatsApp + email
  apiBase: 'https://loginapi.msgcrm.in/api/v1',
  openApiSpec: 'https://loginapi.msgcrm.in/api/v1/openapi.json',
  whatsapp: '919167696213', // communication number, digits only, used for wa.me links
  whatsappText: 'I want to know more about MsgCRM', // pre-filled WhatsApp message
  email: 'Connect@msgcrm.in',
};

export const SOCIAL = {
  instagram: 'https://www.instagram.com/msgcrm.in/',
  youtube: 'https://www.youtube.com/playlist?list=PLC35L9IoDTqOLYnbqbs5Znd1WDQydjG40',
  facebook: 'https://www.facebook.com/msgcrm.in',
};

export const waLink = (text: string | null = URLS.whatsappText) =>
  `https://wa.me/${URLS.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export const BIZ = {
  product: 'MsgCRM',
  legalName: 'RADHAMADHAV WEBSTORE LLP',
  brand: 'TheWebStore028',
  fullName: 'MsgCRM by TheWebStore028 (RADHAMADHAV WEBSTORE LLP)',
  gstin: '27ABJFR6148J1ZO',
  address: 'Palava, Thane, Maharashtra - 421204, India', // shown on the Contact page only
  region: 'Thane, Maharashtra, India',
  email: URLS.email,
  // Communication number: sales, support, WhatsApp
  phone: '+91 91676 96213',
  phoneRaw: '+919167696213',
  // Official / registered company number
  officialPhone: '+91 75671 25202',
  officialPhoneRaw: '+917567125202',
  whatsapp: waLink(),
  hours: 'Mon–Sat, 10:00 AM – 7:00 PM IST',
  site: 'https://msgcrm.in',
  founded: 'over 11 years',
  grievance: { name: 'Ankit Mahesh Panchal', email: 'Connect@msgcrm.in', phone: '+91 91676 96213', phoneRaw: '+919167696213' },
};

export const TRIAL_DAYS = 2;
export const LEGAL_UPDATED = '3 December 2026';

// Customer plans come from src/data/plans.json, a snapshot of the backend's public plans list
// (GET https://loginapi.msgcrm.in/api/public/plans). Don't edit prices here: change them in
// login.msgcrm.in/admin/plans and the "Sync plans" GitHub Action refreshes plans.json and redeploys.
// To refresh by hand: `npm run sync:plans`. null = unlimited.
import plansData from './data/plans.json';

export type Plan = {
  slug: string;
  name: string;
  price: number; // monthly, before GST
  yearly: number | null; // yearly price before GST (null = no yearly option)
  blurb: string;
  featured: boolean;
  limits: { numbers: number | null; messages: number | null; contacts: number | null; storageMb: number | null; team: number | null; campaigns: number | null; flows: number | null; apiCalls: number | null; aiTokens: number | null };
  features: string[];
};

// Website-only extras, keyed by plan slug (marketing text and the "Most popular" badge).
const PLAN_EXTRAS: Record<string, { blurb: string; featured?: boolean }> = {
  starter: { blurb: 'For small teams getting started with WhatsApp sales and support.' },
  premium: { blurb: 'Unlimited messages, contacts and campaigns for growing businesses.', featured: true },
};

// Backend feature keys -> labels shown on the site (in this order). White-label is for partners, not shown here.
const FEATURE_LABELS: [string, string][] = [
  ['developer_api', 'Developer API'], ['webhooks', 'Webhooks'], ['chatbot', 'Chatbot'], ['flow_builder', 'Flow builder'],
  ['ai_features', 'AI features'], ['group_tools', 'Group tools'], ['crm_pipeline', 'CRM pipeline'],
];

type RawPlan = (typeof plansData.plans)[number];
const toPlan = (r: RawPlan): Plan => {
  const l = r.limits as Record<string, number | null>;
  const f = r.features as Record<string, boolean>;
  const extra = PLAN_EXTRAS[r.slug] ?? { blurb: '' };
  return {
    slug: r.slug,
    name: r.name.replace(/\s+plan$/i, ''),
    price: r.price_monthly,
    yearly: r.price_yearly ?? null,
    blurb: extra.blurb,
    featured: !!extra.featured,
    limits: {
      numbers: l.numbers, messages: l.messages_per_month, contacts: l.contacts, storageMb: l.storage_mb,
      team: l.team_members, campaigns: l.campaigns_per_month, flows: l.chatbot_flows,
      apiCalls: l.api_calls_per_month, aiTokens: l.ai_tokens_per_month,
    },
    features: FEATURE_LABELS.filter(([k]) => f[k]).map(([, label]) => label),
  };
};

export const PLANS: Plan[] = [...plansData.plans].sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0) || a.price_monthly - b.price_monthly).map(toPlan);

/** Features every plan has (shown as "Both plans: ..."). */
export const PLAN_FEATURES = PLANS.length ? PLANS[0].features.filter((x) => PLANS.every((p) => p.features.includes(x))) : [];

// ---------- Ads, lead forms and tracking ----------
export const ADS = {
  leadEndpoint: 'https://loginapi.msgcrm.in/api/public/leads',
  metaPixelId: '1150244920930163', // Meta Pixel ID. Empty = pixel not loaded.
  turnstileSiteKey: '0x4AAAAAAGeFkFh6YO9Pf68s', // Cloudflare Turnstile site key. Empty = widget not shown.
  thankYouPath: '/thank-you',
  notFitPath: '/business-only',
  // TODO: add real customer quotes before showing social proof on /demo. Empty = section hidden.
  socialProof: [] as { quote: string; name: string; business: string }[],
};

export const DEMO_OPTIONS = {
  businessType: ['Shop / retail', 'E-commerce', 'Clinic / hospital', 'Coaching / education', 'Real estate', 'Restaurant', 'Salon / gym', 'Travel', 'Finance / insurance', 'Agency', 'Other business', 'Student / job seeker', 'Personal use'],
  teamSize: ['Just me', '2-5', '6-20', '20+'],
  monthlyCustomers: ['<100', '100-1,000', '1,000-10,000', '10,000+'],
  automate: [['campaigns', 'Campaigns'], ['chatbot', 'Chatbot'], ['team_inbox', 'Team inbox'], ['crm', 'CRM'], ['groups', 'Groups'], ['api', 'API']] as [string, string][],
};

export const PARTNER_OPTIONS = {
  clients: ['1-10', '11-50', '51-200', '200+'],
  services: [['digital_marketing', 'Digital marketing'], ['web_development', 'Websites / development'], ['messaging_marketing', 'Messaging & CRM'], ['software_it', 'Software / IT services'], ['consulting', 'Business consulting'], ['other', 'Other']] as [string, string][],
};
