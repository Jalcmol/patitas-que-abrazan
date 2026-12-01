# Plan SEO

No se han consultado volúmenes ni dificultades y no se atribuyen cifras a estas consultas. Son hipótesis semánticas para orientar la revisión.

| Página | Consulta inicial | Intención | Título propuesto | Enlaces internos |
|---|---|---|---|---|
| `/` | carnet de mascota personalizado | Descubrir una herramienta | Recuerdos y herramientas para tu mascota | Herramientas, carnet, álbum |
| `/herramientas/carnet-mascota/` | carnet para gatos gratis; crear carnet de mascota online | Crear y descargar | Crea un carnet de mascota gratis | Inicio, herramientas |
| `/herramientas/` | carnet divertido para gatos | Encontrar herramientas | Herramientas gratuitas para mascotas | Carnet, inicio |
| `/productos/album-de-recuerdos/` | recuerdos personalizados para mascotas; álbum de recuerdos de mi gato | Explorar un concepto | Mi historia contigo · álbum de recuerdos | Productos, carnet |
| `/sobre-nosotros/` | Patitas que Abrazan | Conocer la marca | Sobre Patitas que Abrazan | Inicio, herramientas |

## Técnica y control

- HTML semántico, un H1 descriptivo, etiquetas de página y enlaces internos útiles.
- Canonical solo si `PUBLIC_SITE_URL` contiene la URL real. `PUBLIC_ALLOW_INDEXING` debe continuar en `false` hasta completar legal y publicación.
- `robots.txt` desautoriza rastreo por defecto; no protege contenido ni debe usarse como control de acceso. El sitemap solo incorpora URL cuando indexación y dominio están configurados.
- Privacidad, aviso legal, contacto y 404 permanecen `noindex`; no se añaden al sitemap.
- No se crea schema de producto, valoraciones, precios disponibles ni organización con datos no verificados.

## Investigación gratuita

1. Reunir sugerencias de búsquedas manuales y preguntas reales de la audiencia, sin tratarlas como volumen.
2. Tras publicar y tener visitas, configurar Search Console con autorización y revisar consultas, páginas e impresiones.
3. Comparar la intención con la herramienta y mejorar instrucciones útiles; no generar páginas en serie.
4. Anotar fecha y cambios observados. No afirmar volumen o dificultad sin herramienta y fuente que los midan.
