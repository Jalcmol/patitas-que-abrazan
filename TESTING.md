# Pruebas y verificación

Última ejecución: 2026-12-01, en Codex Cloud, Node 24.22.3. No interpretar una ruta compilada como funcionalidad verificada en un teléfono real.

## Comandos previstos

```sh
npm ci --ignore-scripts
npm run test
npm run check
npm run build
```

## Resultados

- `npm_config_cache=/tmp/pqa-npm-cache npm ci --ignore-scripts`: correcto; 269 paquetes instalados desde lockfile. No se ejecutaron scripts de instalación de dependencias.
- `npm run test`: 5 pruebas, 5 correctas.
- `npm run check`: 22 archivos, 0 errores, 0 warnings, 0 hints.
- `npm run build`: correcto; 10 rutas HTML estáticas, más `robots.txt` y `sitemap.xml` en `dist/`.
- `npm audit --audit-level=high`: 0 vulnerabilidades reportadas.
- Playwright con Chromium headless del entorno: 11 rutas respondieron 200; home y editor sin desbordamiento a 360/390/430/768/1280 px; menú móvil abre y cierra con Escape; foco inicial visible en el enlace «Saltar al contenido»; 0 controles del formulario sin etiqueta; 0 errores JS y 0 peticiones externas.
- En navegador: PNG válido cargado localmente y foto WebP de muestra generada digitalmente; GIF, HEIC, archivo vacío, >15 MB e imagen corrupta muestran errores; la foto previa se conserva ante error. Se comprobaron zoom, personalidad personalizada, tres diseños distintos, PNG 1080×1350 y 1080×1080, nombre saneado, fallback de share a descarga y reset.
- Contraste calculado para marrón/crema 8.62:1, marrón suave/crema 5.60:1, terracota/crema 5.18:1, salvia oscuro/papel 7.28:1 y blanco/salvia oscuro 7.40:1.
- Capturas headless: `artifacts/review/home-desktop.png`, `home-mobile.png`, `editor-desktop.png`, `editor-mobile.png`.

## Cobertura pendiente

- Validación de tipo, tamaño, archivo vacío y casos HEIC.
- Dimensiones de los dos formatos, fallback de formato desconocido, saneado de nombre y recorte proporcional.
- El aislamiento de red observado cubre la sesión automatizada. Los encabezados de `public/_headers` aún no se han validado en un host Cloudflare.

## Lista manual pendiente

- [ ] Probar JPEG/PNG/WebP con fotos verticales, horizontales y EXIF de móvil real.
- [ ] Probar Web Share compatible, cancelación y dispositivo Safari real. En Chromium headless se comprobó el fallback de descarga.
- [ ] Revisar navegación con lector de pantalla y controles con teclado en navegador visible.
- [ ] Probar físicamente en Android/iOS; las medidas anotadas son emulación de viewport.
- [ ] Lighthouse no se ejecutó; no se afirma puntuación.
- [ ] Revisar cabeceras una vez desplegado a un entorno autorizado.

La primera ejecución de `astro check` mostró la notificación de telemetría anónima del CLI. Las ejecuciones posteriores usan `ASTRO_TELEMETRY_DISABLED=1`; el bundle del sitio no integra analítica.

Actualiza esta página con fecha, comandos, resultados exactos y limitaciones tras cada ejecución.
