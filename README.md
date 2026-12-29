# SvelteKit · Gestor de tareas

Plantilla base full-stack construida con **SvelteKit 3**, **Svelte 5**, **TypeScript** y **Vercel**. Incluye una mini app de gestión de tareas en español, preferencias con cookies, catálogo de componentes, guía integrada y una demo aislada de las `remote functions` experimentales de SvelteKit 3.

El objetivo es servir como punto de partida reutilizable: funciona recién clonada, sin backend ni variables obligatorias, y todo el flujo de build y despliegue lo gestiona Vercel.

## Stack y versiones

Versiones exactas fijadas en `package.json` y bloqueadas en `package-lock.json`.

| Pieza          | Versión                          | Notas                                                                                                            |
| -------------- | -------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Node.js        | 26 LTS                           | `.nvmrc` y `engines.node >= 26`; `.npmrc` con `engine-strict=true`                                               |
| SvelteKit      | 3.7.0                            | Configuración en `vite.config.ts`; sin `svelte.config.js`                                                        |
| Svelte         | 5.63.0                           | Runes, snippets, attachments y modo runes forzado                                                                |
| Vite           | 8.4.6                            | Con `@sveltejs/vite-plugin-svelte` 7.4.0                                                                         |
| Adaptador      | `@sveltejs/adapter-vercel` 7.0.5 | Runtime `nodejs26.x`; sin `adapter-auto`                                                                         |
| TypeScript     | 6.0.3                            | Estricto; ver [Decisiones técnicas](#decisiones-técnicas)                                                        |
| `svelte-check` | 4.8.2                            | `svelte-kit sync && svelte-check`                                                                                |
| ESLint         | 10.17.0                          | `@eslint/js` 10.0.1, `typescript-eslint` 8.79.0, `eslint-plugin-svelte` 3.24.1 y `eslint-config-prettier` 10.2.0 |
| Prettier       | 3.10.3                           | `prettier-plugin-svelte` 4.2.0                                                                                   |
| Vitest         | 5.1.2                            | `@testing-library/svelte` 5.4.2, `jest-dom` 8.0.0, `user-event` 14.6.15 y `jsdom` 31.3.0                         |
| Playwright     | 1.66.1                           | Con `@axe-core/playwright` 4.14.1                                                                                |
| Valibot        | 1.6.0                            | Única dependencia de runtime; validación Standard Schema                                                         |

## Qué incluye

- **Inicio (`/`)**: hero de la plantilla, saludo SSR con el nombre de la cookie, estadísticas de tareas, objetivo semanal, tarea rápida, próximas tareas y siguiente paso recomendado.
- **Tareas (`/tareas`)**: CRUD completo con título, notas, prioridad, estado, vencimiento, búsqueda sin acentos, filtros por estado y prioridad, ordenación, estadísticas, validación accesible, confirmación al eliminar, restauración de ejemplos y vaciado de la lista con confirmación.
- **Preferencias (`/preferencias`)**: `form action` con validación en servidor (`fail(422, ...)`), cookie legible `sveltekit_prefs` con nombre, tema y objetivo semanal, y funcionamiento sin JavaScript.
- **Componentes (`/componentes`)**: catálogo interactivo de botones, badges, alertas, formularios, barras de progreso, estadísticas, pestañas ARIA con snippets, contador con `Spring`, diálogo nativo `<dialog>`, toast, tarjeta de tarea, estado vacío, iconos SVG y acordeón con `<details>`.
- **Laboratorio (`/laboratorio`)**: demo experimental de `query` + `await` dentro de `<svelte:boundary>`, `form` remoto con validación Valibot y `command` que guarda una cookie y refresca la query con single-flight.
- **Guía (`/guia`)**: documentación integrada de instalación, scripts, estructura, arquitectura, SvelteKit 3, remote functions, pruebas, despliegue y personalización.
- **Calidad y SEO**: metadatos por ruta, canonical, Open Graph con imagen propia, sitemap, `robots.txt`, 404 personalizada, enlace de salto, tema claro/oscuro/sistema sin destello, cabecera responsive con menú móvil accesible y auditoría axe WCAG 2.1 A/AA.

## Puesta en marcha

Requisitos: Node.js 26 LTS y npm.

```bash
nvm use
npm install
npm run dev
```

Abre `http://localhost:5173`.

### Scripts

```bash
npm run dev          # servidor de desarrollo con Vite
npm run build        # build de producción y salida para Vercel
npm run preview      # sirve el build de producción
npm run lint         # ESLint 10 con configuración plana
npm run lint:fix     # corrige lo que ESLint pueda arreglar
npm run typecheck    # svelte-kit sync + svelte-check
npm run format       # Prettier con plugin de Svelte
npm run format:check # comprueba el formato sin modificar
npm test             # Vitest + Testing Library (46 pruebas)
npm run test:watch   # Vitest en modo vigilancia
npm run test:e2e     # Playwright + axe-core (escritorio y móvil)
npm run check        # formato, lint, tipos, tests unitarios y build
```

## Variables de entorno

No hay variables obligatorias. Copia `.env.example` si quieres fijar la URL pública:

```bash
# Opcional. Si no se define, se usa https://sveltekit-opal-nu.vercel.app
PUBLIC_SITE_URL=
```

`PUBLIC_SITE_URL` se declara en `src/env.ts` con `defineEnvVars`, se importa desde `$app/env/public` y se valida: solo admite `http` o `https`, quita la barra final y se usa en canonical, Open Graph, `sitemap.xml` y `robots.txt`.

## Estructura del proyecto

```text
src/
  app.html                    # HTML base y script temprano de tema
  app.css                     # tokens, modo oscuro, utilidades y componentes globales
  app.d.ts                    # tipos globales de SvelteKit
  env.ts                      # defineEnvVars para PUBLIC_SITE_URL
  hooks.server.ts             # tema SSR según cookie y cabeceras de seguridad
  lib/
    components/               # Button, Badge, Alert, Tabs, TaskCard, TaskForm, ...
    icons/                    # Icon.svelte y Logo.svelte
    preferences/              # cookie, validación y resolución de tema
    tasks/                    # tipos, validación, storage, selectores y store runes
    dates.ts                  # fechas locales en español
    lab.ts                    # lógica pura del laboratorio
    site.ts, navigation.ts    # marca, metadatos y navegación
  routes/
    +layout.server.ts         # lee las preferencias de la cookie en SSR
    +layout.svelte            # cabecera, pie, tema y carga del store
    +page.svelte              # panel de inicio
    tareas/                   # gestor de tareas
    preferencias/             # form action + cookie
    componentes/              # catálogo de UI
    laboratorio/              # remote functions experimentales
    guia/                     # documentación integrada
    sitemap.xml/, robots.txt/ # endpoints de SEO
    +error.svelte             # 404 y errores personalizados
static/                       # favicon.svg y og.png
tests/                        # Vitest + Testing Library
e2e/                          # Playwright + axe-core
.github/dependabot.yml        # actualizaciones npm semanales agrupadas
```

## Arquitectura

### Tareas en `localStorage`

Las tareas se guardan bajo la clave versionada `sveltekit:tasks:v1` con la forma `{ version: 1, tasks: Task[] }`.

- `src/lib/tasks/storage.ts` parsea y sanea el JSON: descarta tareas inválidas, duplicadas o con versión desconocida, recorta textos fuera de rango y normaliza `completedAt`.
- `src/lib/tasks/tasks-store.svelte.ts` es un store con runes (`$state`) que se inicializa tras el montaje, por lo que el servidor no accede a `localStorage` ni hay errores de hidratación. Escucha el evento `storage` para sincronizar pestañas.
- `src/lib/tasks/selectors.ts` concentra filtros, ordenación, estadísticas, tarea siguiente y agrupación por estado.
- `src/lib/tasks/validation.ts` valida la entrada del formulario y se comparte con las pruebas.
- Los datos de ejemplo se generan con fechas relativas al día actual; puedes restaurarlos o vaciarlos desde `/tareas`.

### Preferencias con cookie y SSR

`/preferencias` envía un formulario a `+page.server.ts`. La action valida con las mismas reglas que la interfaz y:

- En caso de error devuelve `fail(422, { errors, values })` y repuebla los campos.
- Si todo es válido guarda la cookie legible `sveltekit_prefs` (JSON codificado, `Path=/`, `SameSite=Lax`, un año, `HttpOnly=false` porque no contiene datos sensibles).

`+layout.server.ts` lee la cookie en cada petición. `src/hooks.server.ts` usa `transformPageChunk` para escribir el tema resuelto en `data-theme` del HTML antes de enviarlo, incluso en envíos sin JavaScript; el script de `app.html` completa el caso de tema «sistema» antes del primer pintado. El botón de la cabecera actualiza la cookie y refresca los datos del layout.

### Formularios progresivos

El formulario de preferencias funciona con POST nativo y se mejora con `enhance` de `$app/forms` usando un attachment de Svelte 5 (`{@attach enhance(...)}`). El resto de formularios de la app son locales y validan antes de modificar el store.

## SvelteKit 3 en esta plantilla

- **Configuración en `vite.config.ts`:** adaptador, flags experimentales y opciones del compilador; no hay `svelte.config.js`.
- **Alias `#lib`:** declarado en `imports` de `package.json`; los imports llevan extensión `.js`.
- **`$app/state`:** `page.url` y `page.data` sustituyen a los stores de `$app/stores`.
- **`$app/env` + `defineEnvVars`:** variables declaradas y validadas en `src/env.ts`, importadas desde `$app/env/public`.
- **`tsconfig.json`:** extiende `$app/tsconfig`, activa `strict` y declara sus propios `include`.
- **Cookies:** API de SvelteKit (`cookies.get`/`cookies.set`), con `cookie` v2 por debajo.
- **Errores:** `error(status, message, extras)` y `+error.svelte` usando `page.status` y `page.error`.

### Remote functions experimentales

Se activan en `vite.config.ts`:

```ts
sveltekit({
  experimental: { remoteFunctions: true },
  compilerOptions: {
    runes: ({ filename }) => /* ... */,
    experimental: { async: true },
  },
});
```

En `src/routes/laboratorio/datos.remote.ts`:

- `recomendarSiguiente`: `query` con esquema Valibot; el componente `LabRecommendation.svelte` la consume con `await` dentro de un `<svelte:boundary>` con estados `pending` y `failed`.
- `registrarSugerencia`: `form` remoto con `fields.*.as(...)`, `issues()`, estado `pending` y resultado efímero; funciona sin JavaScript.
- `sellarRevision`: `command` que usa `getRequestEvent()` para leer y escribir la cookie `sveltekit_lab_revision` y llama a `obtenerRevision().refresh()` para actualizar la query en la misma petición.

Las funciones experimentales están aisladas en `/laboratorio`: la app principal no depende de ellas. La sugerencia no se persiste; la cookie de revisión caduca a los 7 días. Si SvelteKit cambia la API, puedes ajustar o eliminar esa ruta y quitar los flags sin afectar al resto de la plantilla.

## Datos de demostración y personalización

- **Marca, título y descripción:** `src/lib/site.ts`.
- **Navegación:** `src/lib/navigation.ts`.
- **Colores y tokens:** variables CSS en `src/app.css` (`--accent`, superficies, texto, estados, foco).
- **Tareas de ejemplo:** `SEED_TASKS` en `src/lib/tasks/storage.ts`.
- **Modelo y validación de tareas:** `src/lib/tasks/types.ts` y `validation.ts`.
- **Preferencias y cookie:** `src/lib/preferences/preferences.ts`.
- **Componentes:** `src/lib/components/` y su catálogo en `/componentes`.
- **Documentación integrada:** `src/routes/guia/+page.svelte`.
- **Laboratorio experimental:** `src/routes/laboratorio/`.

Para conectar un backend real, sustituye las acciones de `src/lib/tasks/tasks-store.svelte.ts` por llamadas a tu API o usa `load` y `form actions` de SvelteKit; las vistas consumen el store y los componentes existentes.

## Pruebas

```bash
npm run check
npm run test:e2e
npm audit
```

- **Vitest + Testing Library (46 pruebas):** fechas locales, validación de tareas, saneamiento y corrupción de `localStorage`, selectores de filtros/estadísticas/racha, preferencias, tema, lógica del laboratorio, configuración del sitio y componentes `TaskForm`, `TaskCard`, `FormDemo`, `QuickAddForm`, `Counter` y `Tabs`.
- **Playwright + axe-core (38 pruebas efectivas en escritorio y móvil; 2 se omiten según el proyecto):** rutas, títulos, canonical, Open Graph, 404, sitemap, robots, enlace de salto, tema persistente, menú móvil, CRUD de tareas con filtros y persistencia, reset y vaciado, preferencias con cookie y SSR, validación 422, funcionamiento sin JavaScript, catálogo de componentes, laboratorio experimental de extremo a extremo, axe WCAG 2.1 A/AA en todas las rutas y con diálogo/menú abiertos, ausencia de desbordamiento horizontal y de errores de consola.
- `npm audit` no reporta vulnerabilidades en el momento de preparar esta versión.

## Despliegue en Vercel

El flujo de build y despliegue lo lleva Vercel; el repositorio no incluye `.github/workflows/ci.yml`.

1. Importa el repositorio en Vercel (SvelteKit se detecta automáticamente; no hace falta `vercel.json`).
2. Opcional: añade `PUBLIC_SITE_URL` en **Settings → Environment Variables** para Production y Preview.
3. Despliega. Sin variable, la URL canónica es `https://sveltekit-opal-nu.vercel.app`.

El adaptador está configurado con `runtime: "nodejs26.x"`, por lo que las funciones usan Node 26 sin tocar el dashboard. Las previews de las ramas se generan con la integración de Git.

## Decisiones técnicas

- **TypeScript 6.0.3 en lugar de 7.1.2:** SvelteKit 3 y `svelte-check` 4.8.2 aceptan TypeScript 7, pero `typescript-eslint` 8.79.0 declara el peer `>=4.8.4 <6.1.0`. Usar 6.0.3 permite lint completo con reglas de tipos y coincide con el resto de plantillas. Dependabot abrirá una propuesta cuando haya soporte.
- **`tar` 8.2.3 forzado con `overrides`:** `@sveltejs/adapter-vercel` 7.0.5 depende de `@vercel/nft` → `@mapbox/node-pre-gyp`, que declara `tar ^7.4.0`. `tar` 7.x tiene avisos de seguridad de severidad alta; se fuerza `tar` 8.2.3 para dejar `npm audit` en 0 y se ha verificado el build de Vercel. Revisa el override cuando el adaptador actualice su dependencia.
- **Sin backend ni base de datos:** las tareas viven en `localStorage` y las preferencias en cookies; la plantilla funciona recién clonada y en cualquier preview.
- **Sin librería de UI:** tokens CSS y componentes propios con HTML nativo, accesibles y ligeros. Valibot es la única dependencia de runtime.
- **Reglas de ESLint desactivadas:** `svelte/no-useless-mustaches` (Prettier inserta `{" "}` al partir líneas con elementos inline) y `svelte/no-navigation-without-resolve` (la plantilla no usa `paths.base`; los enlaces internos son rutas absolutas). El resto de reglas recomendadas de TypeScript, Svelte y accesibilidad siguen activas.
- **Dependencias fijadas:** Dependabot abre PRs semanales agrupadas de npm. Revisa a mano las propuestas de SvelteKit, Svelte, Vite, TypeScript o `adapter-vercel` mayores.

## Licencia

Distribuido bajo la licencia MIT. Consulta el archivo [LICENSE](./LICENSE). Svelte y SvelteKit son proyectos de la Svelte Society publicados bajo licencia MIT y se consumen como dependencias npm. Valibot y el resto de dependencias mantienen sus licencias respectivas.
