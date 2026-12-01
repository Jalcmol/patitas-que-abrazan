import { site } from '../config/site';

const paths = [
  '/', '/herramientas/', '/herramientas/carnet-mascota/', '/productos/',
  '/productos/album-de-recuerdos/', '/sobre-nosotros/',
];

export function GET() {
  const urls = site.allowIndexing && site.url
    ? paths.map((path) => `<url><loc>${new URL(path, `${site.url}/`).toString()}</loc></url>`).join('')
    : '';
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
