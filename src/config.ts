// Single source of truth for every external URL and contact detail on the site.
// Change a value here and every page picks it up on the next build.

export const URLS = {
  appSignup: 'https://login.msgcrm.in/register',
  appLogin: 'https://login.msgcrm.in/login',
  helpCentre: 'https://login.msgcrm.in/help', // needs login for now
  apiDocs: '/developers',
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

export const PLANS = [
  {
    name: 'Business',
    monthly: 799,
    annual: 639,
    blurb: 'For growing businesses that want leads, automation and customer chats in one place.',
    accounts: 6,
    maxFile: '20 MB',
    featured: false,
    extras: ['Business Profile manager'],
  },
  {
    name: 'Premium',
    monthly: 999,
    annual: 799,
    blurb: 'Everything in Business, with more connected accounts and priority support for busy teams.',
    accounts: 20,
    maxFile: '15 MB',
    featured: true,
    extras: ['Priority support'],
  },
];

export const PLAN_FEATURES = [
  'Bulk messaging & campaigns',
  'AI chatbot (OpenAI & Gemini)',
  'Autoresponder',
  'Button, list & carousel messages',
  'Polls & form builder',
  'Template manager',
  'WhatsApp Meta (Cloud) API',
  'Number warmer',
  'Link generator & URL shortener',
  'OpenAI content & image generator',
  'Image editor',
  'Cloud import',
  'REST API access',
  '100 MB storage',
];
