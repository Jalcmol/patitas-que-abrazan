# Estado del proyecto

Actualizado: 2026-12-01

## Fase

Fase 0 inspeccionada; MVP implementado y preparado para revisión local. El checkout procede de `Jalcmol/patitas-que-abrazan`, rama `main`, commit inicial `fc3d1cb`. La rama estaba limpia antes de trabajar y solo incluía el README. Los cambios están guardados en el commit local `d2dc306` de la rama `codex/foto-muestras-realistas`. El push HTTPS fue rechazado por GitHub con HTTP 403 para `Jalcmol`; el conector GitHub tampoco lista repositorios accesibles. Sin merge ni despliegue.

## Implementado en esta sesión

- Base estática Astro, configuración Node/npm, tokens visuales, cabecera responsive y pie de página.
- Modelo puro para formatos, validación de imagen y nombres; renderizador Canvas con tres composiciones.
- Foto de mascota fotorrealista generada digitalmente, optimizada como WebP y marcada como muestra; ejemplos de estilos con encuadres y marcos distintos. SVG original alternativo conservado.
- Editor: campos con límites, JPG/PNG/WebP hasta 15 MB, ajuste de encuadre, formatos 1080×1350 y 1080×1080, descarga y compartir con fallback.
- Páginas de inicio, herramientas, productos, álbum conceptual, sobre nosotros, contacto, borradores legales y 404.
- `robots.txt` y sitemap que requieren `PUBLIC_ALLOW_INDEXING=true` y URL base.
- Documentación operativa, SEO, marca, marketing, legales, métricas e imágenes.
- Cabeceras de seguridad preparadas en `public/_headers`; aún no se han aplicado en un host real.

## Hechos y bloqueos

- Node disponible: `24.22.3`, npm `11.19.1`; Astro `7.4.13` requiere Node `>=22.23.4`, compatible con el runtime.
- Red del runtime sin coste: configurada como unrestricted. Registro npm accesible con caché temporal en `/tmp`.
- Aún no hay URL real, identidad legal, contacto oficial, cuentas sociales confirmadas, analítica ni proveedor de alojamiento configurado.
- `npm ci --ignore-scripts`: correcto, 269 paquetes instalados desde lockfile.
- `npm run test`: 5/5 pruebas correctas. `npm run check`: 22 archivos, cero errores/avisos. `npm run build`: correcto, 10 páginas HTML estáticas.
- `npm audit --audit-level=high`: 0 vulnerabilidades reportadas.
- Pruebas Playwright headless: 11 rutas devuelven 200; anchos 360, 390, 430, 768 y 1280 sin desbordamiento; 0 peticiones externas y 0 errores JS. Se probaron carga local, formatos, estilos, descarga y fallback.
- Capturas simuladas guardadas en `artifacts/review/` (ignoradas por Git). No equivalen a revisión en dispositivos físicos.
- La primera ejecución de `astro check` mostró la telemetría anónima del CLI. Los scripts de Astro ahora definen `ASTRO_TELEMETRY_DISABLED=1`; la web no contiene analítica.
- No se ejecutó Lighthouse ni se probó en teléfono real. No se probó EXIF de cámara ni Web Share en un dispositivo compatible.

## Próximos pasos

1. Habilita acceso de escritura del entorno a `Jalcmol/patitas-que-abrazan` para poder subir la rama local y abrir el PR; después revisa cambios y capturas.
2. Prueba el editor desde un teléfono real con una foto propia.
3. Completa datos legales, contacto y URL real antes de habilitar indexación.
4. Autoriza por separado el despliegue cuando estés conforme; en esta sesión no se publicó.
