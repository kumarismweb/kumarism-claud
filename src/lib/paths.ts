export function sitePath(path = ''): string {
  const configuredBase = import.meta.env.BASE_URL;
  const base = configuredBase.endsWith('/') ? configuredBase : `${configuredBase}/`;
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(path)) return path;
  return `${base}${path.replace(/^\/+/, '')}`;
}

export function absoluteSiteUrl(path = ''): string {
  return new URL(sitePath(path), import.meta.env.SITE).toString();
}
