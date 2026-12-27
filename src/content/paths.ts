/** Prepends Astro's configured base path to a root-relative URL. */
export function withBase(path: string, base = import.meta.env.BASE_URL): string {
  const prefix = (base || '/').replace(/\/+$/, '');
  const clean = path.replace(/^\/+/, '');
  return `${prefix}/${clean}`;
}
