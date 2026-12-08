import raw from '../data/projects.json';
import type { Lang } from '../data/site';

export interface Block { type: 'p' | 'h' | 'lead' | 'list'; text?: string; items?: string[] }
export interface Meta { label: string; value: string; href: string | null }
interface LangData { slug: string; title: string; meta: Meta[]; blocks: Block[]; metaTitle?: string; metaDesc?: string | null }
export interface RawProject extends LangData {
  category: CatKey; excerpt: string | null; cover: string; images: string[]; en?: LangData;
}
export type CatKey = 'kvartiri' | 'kliniki' | 'ofisi' | 'horeca';

export const CATS: Record<CatKey, { uk: string; en: string; enSlug: string; ukShort: string }> = {
  kvartiri: { uk: 'Квартири', en: 'Flats', enSlug: 'flats', ukShort: 'Житло' },
  kliniki: { uk: 'Клініки', en: 'Clinics', enSlug: 'clinics', ukShort: 'Медицина' },
  ofisi: { uk: 'Офіси', en: 'Offices', enSlug: 'offices', ukShort: 'Комерція' },
  horeca: { uk: 'HoReCa', en: 'HoReCa', enSlug: 'horeca-en', ukShort: 'HoReCa' },
};
export const CAT_ORDER: CatKey[] = ['kvartiri', 'kliniki', 'ofisi', 'horeca'];

export const projects = raw as unknown as RawProject[];

export interface View {
  key: string; // uk slug (stable id)
  slug: string; title: string; category: CatKey; excerpt: string | null;
  cover: string; images: string[]; meta: Meta[]; blocks: Block[]; url: string; catName: string;
}

export function catUrl(c: CatKey, lang: Lang) {
  return lang === 'uk' ? `/projects/${c}/` : `/en/projects/${CATS[c].enSlug}/`;
}

export function view(p: RawProject, lang: Lang): View | null {
  const d = lang === 'uk' ? p : p.en;
  if (!d) return null;
  return {
    key: p.slug,
    slug: d.slug,
    title: d.title,
    category: p.category,
    excerpt: lang === 'uk' ? p.excerpt : null,
    cover: p.cover,
    images: p.images,
    meta: d.meta,
    blocks: d.blocks,
    url: lang === 'uk' ? `/project/${d.slug}/` : `/en/project/${d.slug}/`,
    catName: CATS[p.category][lang],
  };
}

const rank = (slug: string) => { const i = FEATURED.indexOf(slug); return i < 0 ? 100 : i; };
export function list(lang: Lang, cat?: CatKey): View[] {
  return projects
    .filter((p) => !cat || p.category === cat)
    .map((p, i) => ({ p, i }))
    .sort((a, b) => rank(a.p.slug) - rank(b.p.slug) || a.i - b.i)
    .map(({ p }) => p)
    .map((p) => view(p, lang))
    .filter((v): v is View => !!v);
}

/** Curated selection for the home page (strongest photography first). */
export const FEATURED = [
  'dizajn-retsepshnu-axel-clinic-v-stili-minimalizmu',
  'rozrobka-dyzajnu-kuhni-u-zhk-varshavskyj',
  'sportyvnyj-kompleks-resource',
  'ridne_horeca',
  'dizajn-tokar-dental-clinic',
  'ofis-u-bk-parus',
  'klinika-diavita',
];

/** Representative project per direction (used for direction tiles). */
export const CAT_COVER: Record<CatKey, string> = {
  kvartiri: 'rozrobka-dyzajnu-kuhni-u-zhk-varshavskyj',
  kliniki: 'dizajn-retsepshnu-axel-clinic-v-stili-minimalizmu',
  ofisi: 'ofis-u-bk-parus',
  horeca: 'ridne_horeca',
};

export function featured(lang: Lang): View[] {
  return FEATURED.map((k) => projects.find((p) => p.slug === k)!)
    .map((p) => view(p, lang))
    .filter((v): v is View => !!v);
}

export function byKey(key: string, lang: Lang) {
  const p = projects.find((x) => x.slug === key);
  return p ? view(p, lang) : null;
}

/** Manufacturers mentioned in project specifications. */
export const BRANDS = ['Egger', 'Blum', 'Kronospan', 'Swiss Krono', 'Pfleiderer', 'Ferro Fiori', 'Hettich', 'ADS', 'Lumine', 'Mean Well'];

export const CLIENTS = [
  'Axel Clinic', 'Denysenko Clinic', 'TOKAR Dental Clinic', 'Kaminskyi Clinic', 'Diavita',
  'Mandryk International School', 're:source', 'Ridne', 'Teplo',
];
