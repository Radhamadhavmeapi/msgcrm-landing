// Single source of truth for every external URL and contact detail on the site.
// Change a value here and every page picks it up on the next build.

export const URLS = {
  appSignup: 'https://login.msgcrm.in/register',
  appLogin: 'https://login.msgcrm.in/login',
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

// Mirrors login.msgcrm.in/admin/plans. null = unlimited.
export type Plan = {
  name: string;
  price: number; // monthly, before GST
  yearly: number | null; // yearly price before GST (null = no yearly option)
  blurb: string;
  featured: boolean;
  limits: { numbers: number | null; messages: number | null; contacts: number | null; storageMb: number | null; team: number | null; campaigns: number | null; flows: number | null; apiCalls: number | null; aiTokens: number | null };
  features: string[];
};

export const PLAN_FEATURES = ['Developer API', 'Webhooks', 'Chatbot', 'Flow builder', 'AI features', 'Group tools', 'CRM pipeline'];

export const PLANS: Plan[] = [
  {
    name: 'Starter',
    price: 599,
    yearly: 3999,
    blurb: 'For small teams getting started with WhatsApp sales and support.',
    featured: false,
    limits: { numbers: 2, messages: 10000, contacts: 10000, storageMb: 250, team: 2, campaigns: 100, flows: 10, apiCalls: 15000, aiTokens: null },
    features: PLAN_FEATURES,
  },
  {
    name: 'Premium',
    price: 799,
    yearly: 5999,
    blurb: 'Unlimited messages, contacts and campaigns for growing businesses.',
    featured: true,
    limits: { numbers: 5, messages: null, contacts: null, storageMb: null, team: 5, campaigns: null, flows: null, apiCalls: null, aiTokens: null },
    features: PLAN_FEATURES,
  },
];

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
