const BASE = import.meta.env.BASE_URL.endsWith('/') ? import.meta.env.BASE_URL : import.meta.env.BASE_URL + '/';
/** Prefix an absolute site path ("/portfolio/") with the configured base. */
export function u(path = '/'): string {
  if (/^(https?:|mailto:|tel:|viber:|#)/.test(path)) return path;
  return BASE + path.replace(/^\//, '');
}
export function abs(path: string, site: URL | undefined): string {
  return new URL(u(path), site ?? 'https://kromly.com.ua').href;
}
/** Remove the configured base from a pathname (e.g. Astro.url.pathname). */
export function strip(path: string): string {
  return path.startsWith(BASE) ? '/' + path.slice(BASE.length) : path;
}
