# Instrucciones para agentes

## Límites

- Presupuesto inicial: 0 €. No activar facturación, comprar dominios ni contratar servicios.
- No publicar, desplegar, fusionar a producción, activar analítica, formularios, pagos, cuentas, backend o almacenamiento remoto sin autorización expresa.
- No usar APIs de pago ni enviar fotos o datos del editor fuera del navegador.
- No inventar contactos, redes, cifras, licencias, testimonios, precios confirmados ni datos legales.
- No introducir secretos, dependencias innecesarias, archivos temporales ni `node_modules` en Git.
- No ejecutar scripts descargados de fuentes no revisadas.

## Proyecto y convenciones

- Astro estático (`output: static`), TypeScript, CSS y Canvas sin dependencias de interfaz externas.
- Node mínimo documentado en `.nvmrc`; usar npm y mantener `package-lock.json` actualizado con `package.json`.
- Mantener datos de marca en `src/config/site.ts` y el modelo/renderizador del carnet separados de su interfaz.
- Procesar archivos del usuario solo en memoria; no añadir localStorage, URLs de consulta, telemetría ni logs con campos o fotos.
- Los textos legales son borradores y las redes solo se muestran si existe un enlace verificado.
- Antes de modificar, revisar `git status`; conservar el README y los cambios previos.

## Comandos

```sh
npm ci --ignore-scripts
npm run dev -- --host 0.0.0.0
npm run test
npm run check
npm run build
```

## SEO y despliegue

Indexación por defecto desactivada mediante `PUBLIC_ALLOW_INDEXING=false`; no habilitar sin URL real, revisión legal y autorización. `robots.txt` no es control de acceso. Usa la guía de [DEPLOYMENT.md](DEPLOYMENT.md). No desplegar desde una sesión de desarrollo.

## Flujo de trabajo

Trabaja en la rama proporcionada por el entorno, conserva historial y deja cambios inspeccionables. Registra pruebas y limitaciones en `TESTING.md` y actualiza `PROJECT_STATUS.md` antes de cerrar cada sesión.
