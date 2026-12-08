import images from '../data/images.json';
import { u } from './url';

export interface ImgInfo { id: string; w: number; h: number; sizes: number[]; c: string }
const DB = images as Record<string, ImgInfo>;

export function imgInfo(key: string): ImgInfo {
  const i = DB[key];
  if (!i) throw new Error('Unknown image: ' + key);
  return i;
}
export function imgAttrs(key: string, sizes = '100vw') {
  const i = imgInfo(key);
  const set = i.sizes.map((s) => `${u(`/img/p/${i.id}-${s}.webp`)} ${Math.min(s, i.w)}w`).join(', ');
  const mid = i.sizes.includes(1280) ? 1280 : i.sizes[i.sizes.length - 1];
  return {
    src: u(`/img/p/${i.id}-${mid}.webp`),
    srcset: set,
    sizes,
    width: i.w,
    height: i.h,
    style: `background-color:${i.c}`,
  };
}
export function imgUrl(key: string, size = 1280) {
  const i = imgInfo(key);
  const s = i.sizes.includes(size) ? size : i.sizes[i.sizes.length - 1];
  return u(`/img/p/${i.id}-${s}.webp`);
}
