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

- `npm run check`: correcto; 24 archivos, 0 errores, 0 warnings, 0 hints.
- `npm test`: 7 pruebas, 7 correctas. Incluye dimensiones, validación de foto, nombres, recorte, cabecera/bloques del GIF y filtros de acuarela/cartoon.
- `npm run build`: correcto; 10 rutas estáticas más `robots.txt` y `sitemap.xml`.
- GIF sintético de 400×500 y 24 fotogramas: `ffprobe` reconoce el formato y los 24 fotogramas; `ffmpeg` decodifica el archivo sin error. La muestra ocupó 872 841 bytes. Es una verificación del codificador LZW, no de la imagen Canvas del editor.
- La muestra ilustrada y el renderizado Canvas se compilan. La animación de vista previa respeta `prefers-reduced-motion`.
- Los filtros fotográficos trabajan sobre píxeles locales y pasan pruebas unitarias con muestras sintéticas. La calidad visual debe revisarse con fotos reales.
- El código de campanillas y vídeo compila; no se pudo validar la captura de medios en un teléfono desde esta ejecución.

## Cobertura pendiente

- Probar la salida GIF real del editor con una foto subida y revisar tamaño, color y legibilidad en un móvil. El tamaño final depende de la foto.
- Revisar con fotos reales el efecto de acuarela y cartoon; son filtros gráficos ligeros, no transferencia de estilo basada en IA.
- Probar compatibilidad de `navigator.share` con GIF en Safari iOS y Android. Si el navegador no puede compartir GIF, sigue disponible el botón de descarga.
- Probar en móviles la generación del vídeo de 5 segundos con Web Audio/MediaRecorder, sus codecs y el volumen de las campanillas. El botón aparece solo si el navegador declara soporte.
- Probar físicamente el movimiento reducido en un dispositivo real.
- Revisar navegación con lector de pantalla y controles con teclado en navegador visible.
- No se ejecutó Lighthouse; no se afirma puntuación.
- Las pruebas previas de viewport y privacidad no equivalen a revisión física en dispositivos.

La fotografía y los datos del carnet siguen procesándose localmente; el GIF se codifica en memoria y no se envía a nuestros servidores.
