// Partner programme data: the only source for numbers on /partners and /partner-agreement.
// IMPORTANT: these values must match the backend (GET https://loginapi.msgcrm.in/api/public/partner-plans).
// Change them here and in the backend together. All prices are INR before 18% GST.
import { PLANS, PLAN_FEATURES } from '../config';

export const GST_RATE = 0.18;
export const AGREEMENT_VERSION = '2026-12-v1';
export const AGREEMENT_DATE = '3 December 2026';

export type PlanId = 'referral' | 'reseller' | 'free-whitelabel' | 'paid-whitelabel' | 'whitelabel-2yr';

export interface PartnerPlan {
  id: PlanId;
  name: string;
  fee: number; // ₹, before GST
  feeTerm: string; // what the fee covers
  feeLabel: string;
  feeNote?: string;
  bestFor: string;
  customersSee: string;
  whiteLabel: boolean;
  /** Your yearly cost per customer account, before GST. null = no cost (referral). */
  costStarter: number | null;
  costPremium: number | null;
  costNote?: string;
  monthly?: { starter: number; premium: number };
  includedAccounts: number;
  conditions: string;
  points: string[];
  popular?: boolean;
  priority: boolean;
  androidApp: string;
  support: string;
}

export const REFERRAL = { commission: 0.2, months: 12, payoutMin: 1000 };

export const PARTNER_PLANS: PartnerPlan[] = [
  {
    id: 'referral', name: 'Referral', fee: 0, feeTerm: '', feeLabel: '₹0',
    bestFor: 'Consultants who just want to recommend.',
    customersSee: 'MsgCRM', whiteLabel: false,
    costStarter: null, costPremium: null,
    costNote: 'No cost. You earn 20% of what your referred customers pay in their first 12 months.',
    includedAccounts: 0, conditions: 'None', priority: false, androidApp: '—',
    support: 'MsgCRM team',
    points: ['20% of what referred customers pay in their first 12 months', 'Payout once your balance passes ₹1,000', 'Your own referral link', 'Nothing to buy or set up'],
  },
  {
    id: 'reseller', name: 'Reseller', fee: 0, feeTerm: '', feeLabel: '₹0',
    bestFor: 'Selling without setting up a brand.',
    customersSee: 'MsgCRM', whiteLabel: false,
    costStarter: 2999, costPremium: 3999, monthly: { starter: 349, premium: 449 },
    includedAccounts: 0, conditions: 'None', priority: false, androidApp: '—',
    support: 'MsgCRM team (you can see the tickets)',
    points: ['Starter ₹2,999 · Premium ₹3,999 per customer per year', 'Or pay monthly: ₹349 / ₹449', 'You set the price your customers pay', 'Our team supports your customers'],
  },
  {
    id: 'free-whitelabel', name: 'Free White-label', fee: 0, feeTerm: 'platform fee', feeLabel: '₹0', feeNote: 'platform fee',
    bestFor: 'Starting your own brand with no upfront fee.',
    customersSee: 'Your brand and domain', whiteLabel: true,
    costStarter: 3499, costPremium: 4499,
    includedAccounts: 0,
    conditions: 'Go live by buying your first customer account. 3 paid customers in your first 3 months, then at least 1 live paid customer.',
    priority: false, androidApp: 'Add-on', support: 'You (first line), escalate to us',
    points: ['Your brand, logo and domain', 'Starter ₹3,499 · Premium ₹4,499 per customer per year', 'Go live with your first customer account', '3 paid customers in your first 3 months'],
  },
  {
    id: 'paid-whitelabel', name: 'Paid White-label', fee: 24999, feeTerm: 'year', feeLabel: '₹24,999', feeNote: 'per year',
    bestFor: 'Agencies with 10+ clients.',
    customersSee: 'Your brand and domain', whiteLabel: true,
    costStarter: 2499, costPremium: 3499, costNote: 'after the 10 included accounts',
    includedAccounts: 10, conditions: 'None', popular: true,
    priority: false, androidApp: 'Add-on', support: 'You (first line), escalate to us',
    points: ['10 Starter accounts included', 'Then Starter ₹2,499 · Premium ₹3,499 per year', 'Your brand, logo and domain', 'No minimum customer conditions'],
  },
  {
    id: 'whitelabel-2yr', name: '2-Year White-label', fee: 44999, feeTerm: '24 months', feeLabel: '₹44,999', feeNote: 'once, for 24 months',
    bestFor: 'Committed partners, best yearly value.',
    customersSee: 'Your brand and domain', whiteLabel: true,
    costStarter: 2499, costPremium: 3499, costNote: 'after the 25 included accounts',
    includedAccounts: 25, conditions: 'At least 1 live paid customer',
    priority: true, androidApp: 'Included', support: 'You (first line), priority escalation to us',
    points: ['25 Starter accounts included', 'About ₹22,500 a year', 'Priority support', 'Branded Android app included'],
  },
];

export const INCLUDED_NOTE = 'An included account can be used for Premium by paying only the difference.';

export const withGst = (n: number) => Math.round(n * (1 + GST_RATE));
export const inr = (n: number) => '₹' + n.toLocaleString('en-IN');

/** Customer plans partners sell: the same data as /pricing. */
export const CUSTOMER_PLANS = PLANS;
export const CUSTOMER_FEATURES = PLAN_FEATURES;

export const VOLUME_DISCOUNTS = [
  { from: 50, off: 0.1 },
  { from: 100, off: 0.2 },
];
export const MAX_FREE_TRIALS = 10;
export const READ_ONLY_AFTER_DAYS = 7;
export const DOMAIN_SLEEP_DAYS = 60;

export const BILLING_POINTS = [
  `${VOLUME_DISCOUNTS[0].off * 100}% off customer accounts from ${VOLUME_DISCOUNTS[0].from} live paid customers, ${VOLUME_DISCOUNTS[1].off * 100}% from ${VOLUME_DISCOUNTS[1].from}.`,
  'Customer accounts are billed yearly in advance, prorated to your billing date. The Reseller plan can also pay monthly.',
  `Up to ${MAX_FREE_TRIALS} customer trials at a time, free.`,
  'Upgrade your partner plan any time; the unused part of your current fee is credited. Downgrades apply at the end of the term.',
  `If a payment is unpaid ${READ_ONLY_AFTER_DAYS} days after it’s due, the affected customer panels become read-only until payment. Nothing is deleted.`,
  'GST invoice for every payment.',
];

export const ADDONS: { name: string; price: string; note?: string }[] = [
  { name: 'Extra WhatsApp number', price: '₹200/year', note: 'per customer' },
  { name: 'Extra agent', price: '₹200/year', note: 'per customer' },
  { name: 'Branded Android app', price: '₹2,999 setup, then ₹1,999/year', note: 'White-label only. Included in 2-Year White-label.' },
  { name: 'Branded landing page', price: '₹2,500 one-time' },
  { name: 'Branded user guide', price: '₹1,500 one-time' },
  { name: 'Landing page and user guide together', price: '₹3,499 one-time' },
];

/** Earnings example: first-year margin before GST at ₹599/month (₹7,188/year) per Starter customer. */
export const EARNINGS_PRICE_YEAR = 7188;
export const EARNINGS_COUNTS = [10, 25, 50] as const;
export const EARNINGS: Record<PlanId, [number, number, number]> = {
  referral: [14376, 35940, 71880],
  reseller: [41890, 104725, 209450],
  'free-whitelabel': [36890, 92225, 184450],
  'paid-whitelabel': [46881, 117216, 234441],
  'whitelabel-2yr': [26881, 134701, 251926],
};
export const EARNINGS_DISCLAIMER = 'Example only. You set your own prices, so your results will vary. Volume discounts not included.';

export const PLAN_OPTIONS: [string, string][] = [
  ['Referral', 'referral'],
  ['Reseller', 'reseller'],
  ['Free White-label', 'free-whitelabel'],
  ['Paid White-label', 'paid-whitelabel'],
  ['2-Year White-label', 'whitelabel-2yr'],
  ['Not sure yet, help me choose', 'not-sure'],
];

export const WHITE_LABEL_GETS = [
  'Your name, logo, colours, support contacts, terms and privacy links on the panel, login page, emails and notifications.',
  'Custom domain with free auto-renewing SSL, set up with one DNS record.',
  'Your own prices and payment collection (Razorpay, UPI, bank transfer).',
  'Partner dashboard: customers, renewals, revenue and your costs.',
  'Plan Builder for your own plans, trials and prices.',
  'Sales kit in your brand.',
];

export const FAQS: [string, string][] = [
  ['Who supports my customers?', 'On white-label plans you handle first-line support and escalate to us. On Reseller, tickets come to our team and you can see them.'],
  ['Will my customers see MsgCRM?', 'On white-label, the panel, login page, emails and the device name on the customer’s phone carry your brand. On Reseller and Referral, customers use MsgCRM.'],
  ['Is this the official WhatsApp Business API?', 'No. MsgCRM links a number with WhatsApp’s Linked Devices feature (scan a QR code & done), the same way WhatsApp Web works. WhatsApp can restrict numbers that are misused, and neither we nor you can lift a restriction. Sending unsolicited mass messages is not allowed, and accounts used for spam are suspended.'],
  ['Are there per-message fees?', 'No. Customers pay only their plan price.'],
  ['How do referral payouts work?', 'You earn 20% of what each referred customer pays in their first 12 months. You can request a payout once your balance passes ₹1,000; we pay by UPI or bank transfer.'],
  ['What if I don’t meet the Free White-label conditions?', 'You get a warning and your customers are never paused. If you have no live paid customer for 60 days, your custom domain sleeps until your next paid customer.'],
  ['Can I upgrade later?', 'Yes, any time. The unused part of your current fee is credited.'],
  ['Do I get a GST invoice?', 'Yes, for every payment.'],
];
