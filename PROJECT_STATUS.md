# Estado del proyecto

Actualizado: 2026-12-01

## Publicación y revisión

- Web de producción actual: https://patitas-que-abrazan.pages.dev/ (Cloudflare Pages, rama `main`).
- La primera iteración se fusionó en `main` mediante PR #1 (`efa2c36`).
- La postal navideña inicial está en la PR #2: https://github.com/Jalcmol/patitas-que-abrazan/pull/2. Sigue sin fusionar.
- Esta sesión mejora la misma rama `codex/postal-navidad`. No se fusiona ni se publica en producción desde esta sesión.

## Producto implementado

- Sitio estático Astro, editor Canvas para recuerdos de mascotas y tres diseños originales.
- La foto se procesa en el navegador; no se envía al servidor ni se conserva automáticamente.
- Cuarto diseño navideño con luces animadas, nieve, reno ilustrado, saludo editable y nombre de quien envía.
- Descarga y compartir como GIF animado para la postal navideña; los otros estilos siguen exportando PNG. El GIF se crea localmente y no requiere servicios ni dependencias de pago.
- El editor anima la vista previa salvo que el dispositivo solicite movimiento reducido. La web añade microinteracciones y movimiento suave con respeto a esa misma preferencia.
- Campanillas suaves opcionales, activadas manualmente. En navegadores compatibles se puede guardar un vídeo de 5 segundos con movimiento y sonido; el GIF no contiene audio.
- Selector independiente de acabado fotográfico: original, acuarela o cartoon. Son filtros gráficos aproximados de Canvas, sin inferencia de IA ni APIs externas.

## Verificación más reciente

- `npm run check`: 24 archivos; 0 errores, 0 warnings, 0 hints.
- `npm test`: 7 pruebas correctas, incluidas las transformaciones de píxeles de acuarela/cartoon.
- `npm run build`: correcto; 10 rutas estáticas.
- Se validó un GIF sintético de 400×500 y 24 fotogramas con `ffprobe` y decodificación completa con `ffmpeg` (872 841 bytes en esa muestra). Esto verifica el codificador, no equivale a probar compartir el GIF en un teléfono real.

## Pendiente

1. Revisar la PR #2 y su vista previa de Cloudflare si aparece en la conversación de GitHub.
2. Comprobar la vista animada, campanillas, exportación GIF/vídeo y menú de compartir en un teléfono Android/iOS.
3. Fusionar y publicar en producción solo cuando la persona usuaria lo autorice.
