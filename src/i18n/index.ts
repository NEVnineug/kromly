import { uk } from './uk';
import { en } from './en';
import type { Lang } from '../data/site';
export const dicts = { uk, en };
export const t = (lang: Lang) => dicts[lang];

export const ROUTES = {
  home: { uk: '/', en: '/en/' },
  about: { uk: '/pro-nas/', en: '/en/about-us/' },
  portfolio: { uk: '/portfolio/', en: '/en/portfolioen/' },
  blog: { uk: '/blog/', en: '/en/blogen/' },
  contacts: { uk: '/kontakty/', en: '/en/contacts/' },
  policy: { uk: '/polityka-konfidenczijnosti/', en: '/en/privacy-policy/' },
  sitemap: { uk: '/karta-sajtu/', en: '/en/site-map/' },
  post: {
    uk: '/tendentsii-v-dyzaini-mebliv-innovatsiini-materialy-ta-tekhnolohii/',
    en: '/en/tendentsii-v-dyzaini-mebliv-innovatsiini-materialy-ta-tekhnolohii-2/',
  },
} as const;
export type RouteKey = keyof typeof ROUTES;
