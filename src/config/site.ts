export const site = {
  name: 'Patitas que Abrazan',
  tagline: 'Porque sus huellas duran para siempre.',
  description:
    'Crea recuerdos únicos, divertidos y llenos de amor con tu compañero de cuatro patas.',
  url: import.meta.env.PUBLIC_SITE_URL?.replace(/\/$/, '') ?? '',
  allowIndexing: import.meta.env.PUBLIC_ALLOW_INDEXING === 'true',
  nav: [
    { href: '/', label: 'Inicio' },
    { href: '/herramientas/', label: 'Herramientas' },
    { href: '/productos/', label: 'Productos' },
    { href: '/sobre-nosotros/', label: 'Sobre nosotros' },
  ],
  socials: [] as { label: string; href: string }[],
};

export function canonicalFor(path: string): string | undefined {
  if (!site.url) return undefined;
  return new URL(path, `${site.url}/`).toString();
}
