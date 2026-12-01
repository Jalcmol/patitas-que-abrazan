# Preparación de despliegue (no ejecutar sin autorización)

## Objetivo

Salida estática `dist/`. La opción prevista es Cloudflare Pages con un subdominio `pages.dev` gratuito si está disponible. No se compró dominio, no se creó cuenta/proyecto y no se desplegó este repositorio.

## Comprobaciones consultadas el 2026-12-01

- [Guía oficial de Astro para Cloudflare Pages](https://developers.cloudflare.com/pages/framework-guides/deploy-an-astro-site/) y [configuración de builds](https://developers.cloudflare.com/pages/configuration/build-configuration/) indican build `npm run build` y directorio `dist` para Astro estático. Para salida estática no se necesita adaptador Cloudflare; este proyecto no usa SSR ni Workers.
- [Límites oficiales de Pages](https://developers.cloudflare.com/pages/platform/limits/) consultados el 2026-12-01: plan Free publica hasta 500 builds al mes, una compilación concurrente, 20.000 archivos y 25 MiB por archivo estático; builds con límite de 20 minutos. Los recursos estáticos se sirven sin cuota de Functions porque no hay Functions en este proyecto. Verifica los límites vigentes y cualquier cambio de plan antes de conectar el repositorio.
- Pages asigna un subdominio `pages.dev` al crear el proyecto. El nombre puede no estar disponible. No se garantiza un nombre concreto ni se requiere comprar dominio.

## Valores de build

- Framework preset: Astro (o comando estático equivalente).
- Build command: `npm run build`.
- Build output directory: `dist`.
- Versión de Node compatible: 24 (mínimo Astro detectado `22.23.4`).
- `.npmrc` fija `ignore-scripts=true`; la instalación automática de npm debe respetar este ajuste. Se comprobó `npm ci --ignore-scripts` y el build funciona sin lifecycle scripts de dependencias.
- Variables públicas pendientes: `PUBLIC_SITE_URL` con la URL realmente asignada; `PUBLIC_ALLOW_INDEXING=false` mientras sea preview o falte revisión.

## Flujo cuando se autorice

1. Completar datos y revisión de `LEGAL_CHECKLIST.md`.
2. Confirmar la cuenta y el plan gratuito en Cloudflare; no introducir tarjeta ni habilitar facturación. Detenerse si la interfaz solicita un cargo o una actualización de pago.
3. Conectar GitHub a un proyecto Pages, seleccionar rama de producción y dejar los previews con `PUBLIC_ALLOW_INDEXING=false`.
4. Para una preview, usar la URL de preview que Cloudflare muestre y mantener `noindex`; robots no es control de acceso. Si se requiere privacidad real, protegerla con acceso autorizado.
5. Revisar móvil, HTTPS, cabeceras, rutas, descargas y logs antes de autorizar indexación.
6. Activar indexación solo con URL correcta, `PUBLIC_SITE_URL` confirmada y aprobación expresa. El sitemap y canonical se generan con ese dato.

## Reversión

Pages conserva deployments previos según el límite de retención vigente. Desde el panel de Pages, seleccionar un deployment anterior para volver a él; confirmar primero qué commit se restaura. No usar la conexión de Cloudflare en esta sesión ni ejecutar deploy.
