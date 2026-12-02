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
  whatsapp: '919152346237', // digits only, used for wa.me links
  email: 'Connect@msgcrm.in',
};

export const waLink = (text?: string) =>
  `https://wa.me/${URLS.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export const BIZ = {
  product: 'MsgCRM',
  legalName: 'RadhaMadhav WebStore LLP',
  brand: 'TheWebStore028',
  address: 'Thane, Maharashtra - 421204, India',
  email: URLS.email,
  phone: '+91 91523 46237',
  phoneRaw: '+919152346237',
  whatsapp: waLink(),
  hours: 'Mon–Sat, 9 AM – 7 PM IST',
  site: 'https://msgcrm.in',
};

export const TRIAL_DAYS = 2;
export const LEGAL_UPDATED = '2 December 2026';

// Mirrors login.msgcrm.in/admin/plans. null = unlimited.
export type Plan = {
  name: string;
  price: number;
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
    blurb: 'For small teams getting started with WhatsApp sales and support.',
    featured: false,
    limits: { numbers: 2, messages: 10000, contacts: 10000, storageMb: null, team: 2, campaigns: 100, flows: 10, apiCalls: 10000, aiTokens: null },
    features: PLAN_FEATURES,
  },
  {
    name: 'Premium',
    price: 799,
    blurb: 'Unlimited messages, contacts and campaigns for growing businesses.',
    featured: true,
    limits: { numbers: 5, messages: null, contacts: null, storageMb: null, team: 5, campaigns: null, flows: null, apiCalls: null, aiTokens: null },
    features: PLAN_FEATURES,
  },
];
