import type { Lang } from './i18n';

/**
 * Offline fallback bundled with the app. ADR 0005: a help button that needs the network is broken —
 * signal, data or the server fail exactly when it is needed most.
 *
 * The server `hotlines` table is the up-to-date copy; use it when it loads, otherwise this.
 * That table has only one language for `name`/`hours` — add translations before the app reads it
 * (docs/db.md).
 *
 * Within a country: emergency first, then the adult mental-health line, then under-18 lines in their
 * own group. Hours are static text; the app never computes whether a line is open now. Hours are
 * written as words so screen readers read them correctly. Proper names stay untranslated;
 * descriptions are translated. Every number and its source: docs/hotlines-sources.md.
 */
type Localized = Record<Lang, string>;

export type Hotline = {
  country: string;
  name: Localized;
  phone?: string;
  /** Number for text messages; the screen opens `sms:` with it. */
  sms?: string;
  url?: string;
  hours?: Localized;
  /** Line for people under 18, shown in its own group. */
  minor?: true;
};

/** Date the list was last checked against docs/hotlines-sources.md; shown on the help screen. */
export const HOTLINES_REVIEWED = '2026-12-07';

const ALL_DAY: Localized = { vi: '24 giờ, mọi ngày', en: '24 hours, every day', ja: '24時間・毎日' };
const EMERGENCY: Localized = { vi: 'Cấp cứu', en: 'Emergency', ja: '救急' };

/** Country shown first: the device region if listed, otherwise by app language. */
export const topCountry = (region: string | undefined, lang: Lang): string =>
  region && HOTLINES_FALLBACK.some((h) => h.country === region) ? region : ({ vi: 'VN', ja: 'JP', en: 'US' } as const)[lang];

export const HOTLINES_FALLBACK: Hotline[] = [
  { country: 'VN', name: EMERGENCY, phone: '115', hours: ALL_DAY },
  {
    country: 'VN',
    name: {
      vi: 'Đường dây nóng Ngày Mai (sức khoẻ tâm thần)',
      en: 'Ngày Mai Hotline (mental health)',
      ja: 'Ngày Mai（心の健康相談）',
    },
    phone: '096 306 1414',
    hours: {
      vi: 'Thứ Tư đến Chủ nhật, 13:00–20:30',
      en: 'Wednesday to Sunday, 13:00–20:30',
      ja: '水曜〜日曜、13:00〜20:30',
    },
  },
  {
    country: 'VN',
    name: {
      vi: 'Tổng đài Quốc gia Bảo vệ Trẻ em',
      en: 'National Child Protection Hotline',
      ja: '子ども保護全国ホットライン',
    },
    phone: '111',
    hours: ALL_DAY,
    minor: true,
  },
  { country: 'JP', name: EMERGENCY, phone: '119', hours: ALL_DAY },
  {
    country: 'JP',
    name: {
      vi: 'よりそいホットライン (tư vấn mọi nỗi lo, nói tiếng Nhật; miễn phí)',
      en: 'Yorisoi Hotline (any hardship, in Japanese; free)',
      ja: 'よりそいホットライン（無料）',
    },
    phone: '0120-279-338',
    hours: ALL_DAY,
  },
  {
    country: 'JP',
    name: {
      vi: 'いのちの電話 (nói tiếng Nhật; miễn phí)',
      en: 'Inochi no Denwa (in Japanese; free)',
      ja: 'いのちの電話（無料）',
    },
    phone: '0120-783-556',
    url: 'https://www.inochinodenwa.org',
    hours: {
      vi: '16:00–21:00 mỗi ngày; ngày 10 hằng tháng từ 8:00 đến 8:00 sáng hôm sau',
      en: '16:00–21:00 every day; from 8:00 on the 10th of each month to 8:00 the next morning',
      ja: '毎日16:00〜21:00、毎月10日は8:00〜翌8:00',
    },
  },
  {
    country: 'JP',
    name: {
      vi: 'こころの健康相談統一ダイヤル (sức khoẻ tâm thần, nói tiếng Nhật)',
      en: 'こころの健康相談統一ダイヤル (mental health, in Japanese)',
      ja: 'こころの健康相談統一ダイヤル（日本語）',
    },
    phone: '0570-064-556',
    hours: { vi: 'Tuỳ tỉnh, thành', en: 'Varies by prefecture', ja: '都道府県により異なる' },
  },
  {
    country: 'JP',
    name: {
      vi: 'TELL Lifeline (nói tiếng Anh)',
      en: 'TELL Lifeline (in English)',
      ja: 'TELL Lifeline（英語）',
    },
    phone: '0800-300-8355',
    url: 'https://telljp.com',
    // Phone hours differ per weekday with a mid-day break (telljp.com/tell-hours), so point to the site.
    hours: {
      vi: 'Thay đổi theo ngày, xem telljp.com',
      en: 'Varies by day, see telljp.com',
      ja: '曜日により異なる（telljp.comを参照）',
    },
  },
  { country: 'US', name: EMERGENCY, phone: '911', hours: ALL_DAY },
  {
    country: 'US',
    name: {
      vi: '988 Suicide & Crisis Lifeline',
      en: '988 Suicide & Crisis Lifeline',
      ja: '988 Suicide & Crisis Lifeline',
    },
    phone: '988',
    sms: '988',
    url: 'https://988lifeline.org',
    hours: ALL_DAY,
  },
  { country: 'GB', name: EMERGENCY, phone: '999', hours: ALL_DAY },
  {
    country: 'GB',
    name: { vi: 'Samaritans', en: 'Samaritans', ja: 'Samaritans' },
    phone: '116 123',
    url: 'https://samaritans.org',
    hours: ALL_DAY,
  },
];
