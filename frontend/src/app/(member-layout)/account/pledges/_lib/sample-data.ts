import type { DeliveryReport, MyPledge, SurveyAnswers } from './types';

/*
 * Design sample data for "My pledges". The backend has no endpoints yet;
 * replace this file with `_lib/api.ts` fetchers built on `basicFetch` once it does.
 */

export const SAMPLE_PLEDGES: MyPledge[] = [
  {
    id: 'lumen',
    title: 'Lumen — Modular Desk Lamp',
    status: 'HELD',
    amount: 110,
    meta: 'Lumen Lamp · ends Nov 16',
    tier: 'Lumen Lamp',
    region: 'Türkiye · $8',
    pledgedOn: 'Nov 7, 2026',
    tone: 'sage',
    note: 'Held from your wallet until the deadline. Collected if the goal is met, released otherwise.',
    hasSurvey: false,
    shipment: null,
  },
  {
    id: 'orbit',
    title: 'Orbit Mini — Pocket Weather Station',
    status: 'HELD',
    amount: 135,
    meta: 'Explorer kit · ends Nov 12',
    tier: 'Explorer kit',
    region: 'Türkiye · $10',
    pledgedOn: 'Oct 30, 2026',
    tone: 'olive',
    note: 'Held from your wallet until the deadline.',
    hasSurvey: false,
    shipment: null,
  },
  {
    id: 'garden',
    title: 'Paper Garden — Pop-up Book',
    status: 'CAPTURED',
    amount: 40,
    meta: 'Signed edition · funded Dec 15',
    tier: 'Signed edition',
    region: 'Türkiye · $5',
    pledgedOn: 'Nov 21, 2026',
    tone: 'sand',
    note: 'Funded — your pledge was collected. Answer the survey so the creator can ship your copy.',
    hasSurvey: true,
    shipment: null,
  },
  {
    id: 'kite',
    title: 'Northwind — Foldable Kite',
    status: 'CAPTURED',
    amount: 72,
    meta: 'Kite + bag · funded Sep 2',
    tier: 'Kite + bag',
    region: 'Türkiye · $7',
    pledgedOn: 'Aug 11, 2026',
    tone: 'sky',
    note: 'Funded and shipped.',
    hasSurvey: false,
    shipment: {
      steps: [
        { label: 'Preparing', detail: 'Aug 20 · address copied from your profile', done: true },
        { label: 'Shipped', detail: 'Aug 28 · Yurtiçi Kargo', done: true },
        { label: 'Delivered', detail: 'Marked delivered Sep 9 · estimated Sep 15', done: true },
      ],
      carrier: 'Tracking 7340 9918 22 · delivered to Çankaya, Ankara',
    },
  },
  {
    id: 'pines',
    title: 'Hollow Pines — Board Game',
    status: 'REFUNDED',
    amount: 60,
    meta: 'Base game · ended Oct 28',
    tier: 'Base game',
    region: 'Türkiye · $9',
    pledgedOn: 'Oct 2, 2026',
    tone: 'peach',
    note: 'The campaign didn’t reach its goal. Your $60.00 was released back to your wallet.',
    hasSurvey: false,
    shipment: null,
  },
];

/** Delivery reports already filed, keyed by pledge id. */
export const SAMPLE_DELIVERY_REPORTS: Record<string, DeliveryReport> = {
  kite: {
    status: 'In review',
    date: 'Sep 12',
    text: 'Tracking says delivered on Sep 9, but the parcel never arrived at my address.',
  },
};

/** Prefilled answers of the Paper Garden shipping survey. */
export const SAMPLE_SURVEY_ANSWERS: SurveyAnswers = {
  address: 'Üniversiteler Mah. 1598. Cad. No 12, 06800 Çankaya, Ankara, Türkiye',
  phone: '+90 532 000 00 00',
  copies: '1',
  bookplate: 'yes',
};
