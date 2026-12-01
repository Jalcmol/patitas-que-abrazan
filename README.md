# Patitas que Abrazan

Plataforma digital en español para celebrar el vínculo con las mascotas. El MVP incluye un generador gratuito de carnets decorativos; las fotos se procesan en el navegador y no se envían a servidores.

## Requisitos

- Node.js `>=22.23.4` (versión comprobada en Codex Cloud: `24.22.3`).
- npm `11.19.1` en el entorno de desarrollo.

## Empezar

```sh
npm ci --ignore-scripts
npm run dev -- --host 0.0.0.0
```

Para revisar desde el móvil en Codex Cloud, inicia el servidor en el puerto `3000` y abre la URL de preview del entorno. La preview no es un sitio publicado y puede requerir que Codex esté abierto.

## Comprobaciones

```sh
npm run test
npm run check
npm run build
npm run preview -- --host 0.0.0.0
```

Build estático en `dist/`. El árbol de dependencias queda fijado en `package-lock.json`; después de clonar, usa `npm ci`. Los scripts de Astro desactivan su telemetría de CLI en esta configuración. Consulta [TESTING.md](TESTING.md) para resultados reales.

## MVP y privacidad

- Astro estático, TypeScript, CSS moderno y Canvas en el cliente.
- `.npmrc` desactiva scripts de ciclo de vida de dependencias durante la instalación.
- No hay backend, cuenta, base de datos, compra ni checkout.
- El editor acepta JPG, PNG y WebP hasta 15 MB, incluye una foto ficticia de muestra generada digitalmente, ajustar encuadre y exportar PNG vertical o cuadrado.
- No se añade analítica, publicidad, formularios, cookies de medición ni enlaces sociales sin verificar.
- Los datos técnicos del alojamiento pueden incluir IP en los registros del proveedor. El procesamiento local de la fotografía no significa que toda la infraestructura deje de tratar datos técnicos.
- La indexación y el sitemap están desactivados por defecto. Completa los datos de despliegue y revisión legal antes de habilitarlos.

## Documentación del proyecto

Lee [AGENTS.md](AGENTS.md) y [PROJECT_STATUS.md](PROJECT_STATUS.md) antes de continuar. Planes de marca, SEO, marketing, legales, métricas e imágenes están enlazados desde esos documentos.
