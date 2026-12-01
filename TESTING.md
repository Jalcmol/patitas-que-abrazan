# Pruebas y verificación

Última ejecución: 2026-12-01, en Codex Cloud, Node 24.22.3.

## Comandos previstos

```sh
npm ci --ignore-scripts
npm run test
npm run check
npm run build
```

## Resultados actuales

- `npm run check`: correcto; 23 archivos, 0 errores, 0 warnings, 0 hints.
- `npm test`: 6 pruebas, 6 correctas. Incluye dimensiones, validación de foto, nombres, recorte y cabecera/bloques del GIF de varios fotogramas.
- `npm run build`: correcto; 10 rutas estáticas más `robots.txt` y `sitemap.xml`.
- GIF sintético de 400×500 y 24 fotogramas: `ffprobe` reconoce el formato y los 24 fotogramas; `ffmpeg` decodifica el archivo sin error. La muestra ocupó 872 841 bytes. Es una verificación del codificador LZW, no de la imagen Canvas del editor.
- La muestra ilustrada y el renderizado Canvas se compilan. La animación de vista previa respeta `prefers-reduced-motion`.

## Cobertura pendiente

- Probar la salida GIF real del editor con una foto subida y revisar tamaño, color y legibilidad en un móvil. El tamaño final depende de la foto.
- Probar compatibilidad de `navigator.share` con GIF en Safari iOS y Android. Si el navegador no puede compartir GIF, sigue disponible el botón de descarga.
- Probar físicamente el movimiento reducido en un dispositivo real.
- Revisar navegación con lector de pantalla y controles con teclado en navegador visible.
- No se ejecutó Lighthouse; no se afirma puntuación.
- Las pruebas previas de viewport y privacidad no equivalen a revisión física en dispositivos.

La fotografía y los datos del carnet siguen procesándose localmente; el GIF se codifica en memoria y no se envía a nuestros servidores.
