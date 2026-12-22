<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# AGENTS.md — Michi Sushi Granada

Michi Sushi Granada es la plataforma web de un restaurante de sushi en Granada. Este repositorio contiene el frontend Next.js, que consume un backend REST externo. Permite explorar la carta y reservar; los administradores gestionan reservas y productos, con autenticación mediante Google, ubicación con Google Maps y sincronización con Uber Eats.

## Stack y estructura

- Next.js 16 App Router, React 19, TypeScript estricto y Tailwind CSS 4; dependencias fijadas en `package-lock.json`.
- `app/`: rutas, layouts y estilos globales. `app/layout.tsx` carga el perfil inicial y monta el proveedor de usuario y la navegación.
- `common/`: tipos, mappers y componentes de páginas, formularios, layout y UI reutilizable.
- `shadcn/components/`: UI compartida basada en Radix/shadcn. Los aliases de `components.json` no reflejan completamente las rutas reales; comprueba los imports antes de generar componentes.
- `service/`: clientes de API (`ProductService`, `ReservationService`, `UserService`). `lib/server-actions.ts`: acciones de servidor que los utilizan y revalidan rutas.
- El alias TypeScript `@/*` apunta a la raíz del repositorio.

## Comandos

```bash
npm ci
npm run dev
npm test                                   # batería completa (tsx --test), solo antes de cada commit
npx tsx --test tests/<nombre>.test.ts      # solo los archivos de prueba indicados
npm run lint
npx tsc --noEmit
npm run build
npm run start
```

Las pruebas TypeScript usan el runner integrado de Node mediante `tsx` y están en `tests/` con el patrón `*.test.ts`. Durante el trabajo, ejecuta solo los archivos de prueba afectados por los cambios (`npx tsx --test tests/a.test.ts tests/b.test.ts`); la batería completa `npm test` se ejecuta una sola vez, justo antes de cada commit (y en la validación final de una spec SDD), nunca al terminar una tarea o una feature. Configura `BACKEND_URL` para las funciones que llaman al backend.

## Convenciones

- Conserva en español los textos visibles al usuario, como en las rutas y componentes existentes.
- Sigue los patrones cercanos: componentes React en `.tsx`, imports internos con `@/` y clases Tailwind para estilos.
- Reutiliza los tipos de `common/types/` y los servicios existentes para llamadas al backend; evita duplicar lógica de API en componentes.
- Tipografías en `app/fonts/font.ts` (Montserrat global, Bricolage Grotesque (peso 500, utilidad `font-nav`) en los enlaces del menú (`NavLinks`), Questrial editorial con la utilidad `font-editorial`, nunca `questrial.className`, que anula `italic`/`font-*`; titulares con trazo `.categoria-titulo`: `font-editorial font-normal` (Questrial solo tiene 400; `font-medium` la emborrona); solo fuentes con licencia que permita redistribuirlas, como OFL, porque el repositorio es público); textos sobre fondo oscuro: `font-normal` (400) en cuerpo base, `font-medium` (500) en `text-xs/sm` atenuados; nunca `font-light`/`font-extralight` en texto funcional (lema italic y decorativos exentos).
- CTA primario de las secciones de home: `.btn-michi-primary` en `app/globals.css` (pill sake, elevación hover, focus-ring y flecha `ArrowRight` con `group-hover`); solo secciones, sin duplicar el `className` largo.
- Botones primarios de páginas internas (no home): `bg-primary` + `.btn-michi-glow` (`app/globals.css`: halo, elevación al hover y movimiento reducido); `.btn-michi-primary` sigue reservado a las secciones de home.
- Avisos con Sonner 2.0.8 en tema oscuro fijo, sin `next-themes`; el `<Toaster>` se monta en `app/layout.tsx` antes de `UserProvider` con `duration={TOAST_DURATION_MS}` (3 s, `common/utils/toast-config.ts`) para todos los avisos; no fijes `duration` por aviso.
- Paneles `Sheet`: `showCloseButton={false}` y, como primer hijo, un botón propio «Cerrar panel».
- La inicial y el rol salen solo de `common/utils/profile-identity.ts` (`getInitial`, `getRolePresentation`); solo `ROLE_ADMIN` es admin y esa lógica no se duplica en componentes.
- Decorativos pesados que solo se ven desde un breakpoint (gatito Lottie de `/about`): se montan con `next/dynamic` (`ssr: false`) tras `matchMedia` vía `useSyncExternalStore` (`ResponsiveCatLottie`, `common/utils/cat-lottie-media.ts`), nunca solo con `hidden md:block`, que los descarga igual en móvil. El velo oscuro fijo de página es `PageDarkBackdrop` y comparte degradado (`DARK_BACKDROP_GRADIENT_CLASS`) con el de la home.
- Tooltips con trigger táctil: usa `TapTooltip` (`common/components/ui/TapTooltip.tsx`); el `Tooltip` de Radix sin controlar se cierra con el clic que sigue al toque. En iconos que ejecutan una acción, `Tooltip` normal y el toque ejecuta.
- Un disparador `asChild` de Radix (`TooltipTrigger`, `CollapsibleTrigger`, `SheetTrigger`…) nunca recibe su hijo desde un componente de servidor: el hijo llega diferido por Flight, el `Slot` lo pinta como `null` en SSR y `next dev` falla al hidratar; el componente que lo monta lleva `"use client"`.
- View Transitions activas (`experimental.viewTransition`): usa `<ViewTransition>` de `react` con `default="none"` y `transitionTypes` explícitos en `router.push/replace`; CSS en `app/globals.css` con regla de movimiento reducido.
- Menú de categorías de la carta (`CategoryMenu` + `CategoryMenuView`): divulgación sin portal (`Collapsible` con `forceMount`); sus 10 `<a href>` van siempre en el HTML servido y se pliegan con `hidden`. `href`, opción marcada y clic normal salen solo de `getCategoryMenuItems`, `decideCategoryPress` e `isPlainClick`. No uses `Select`, `DropdownMenu`, `Popover` ni `NavigationMenu` de Radix para navegación que deba rastrearse (montan el contenido solo al abrir y, salvo `NavigationMenu`, en un portal que no se pinta en el servidor).
- Tira de chips de subcategoría (`SubcategoryChips` + `SubcategoryChipsView`): `role="group"` «Subcategorías» de botones con `aria-pressed`, sin chip «Todas»; sin chip elegido se ve toda la principal y volver a pulsar el elegido lo quita (sin `subcategory` ni `page`). Una sola parada de Tab (flechas con vuelta, Inicio/Fin); chip visible, pulsación y parada de Tab salen solo de `resolveChipBase`, `decideChipPress` y `getChipTabStop`. No uses `ToggleGroup` de Radix (`type="single"` la expone como radios).

## Reglas de dominio / trampas conocidas

- Los servicios leen `process.env.BACKEND_URL`. Las peticiones autenticadas obtienen la cookie `token` y la reenvían al backend.
- `app/auth/route.ts` toma `token` de la query y lo guarda como cookie; logout está en `lib/server-actions.ts` y delega el borrado en `lib/session-cookie.ts`. Comprueba estos puntos antes de cambiar el flujo de autenticación.
- `getProfile()` tiene un tiempo límite de 5 s (`AbortController`); si se agota, se trata como sin sesión. No quites el límite.
- `logout()` devuelve un booleano y no llama a `revalidatePath` (borrar la cookie ya re-renderiza); el cliente recarga solo si devuelve `true`, mediante `createLogoutFlow`/`createLogoutController` (`common/utils/logout-flow.ts`) con límite de 5 s.
- Las marcas `michi.auth.*` de `sessionStorage` (`pendingLogin`, `loggedOut`) guardan solo la hora en ms, caducan a los 10 min y se borran al leerlas; nunca llevan datos personales. Si se añade una marca nueva, actualiza los textos de cookies y privacidad.
- Estados de reserva: `CONFIRMED`, `CANCELLED` (cancelación manual, `DELETE /reservations/{id}`) y `FINISHED` (automático a los 30 min del inicio en Europe/Madrid, vía `PATCH /reservations/{id}/finish`, solo admin). El marcado lo dispara el frontend al cargar las vistas de admin (`lib/admin-reservations.ts`); no hay tarea programada. Usa `isInactiveReservation` (`common/utils/reservation-day.ts`) para filtrar.
- Las fechas de reserva viajan a las server actions como `yyyy-MM-dd` formateadas en cliente (`toReservationDateKey` en `common/utils/reservation-day.ts`); nunca pases un `Date` (el servidor corre en UTC y desplaza el día).
- Festivos bloqueados en reservas (lista abierta: recurrentes `RECURRING_RESERVATION_HOLIDAYS` —solo 25/12 por defecto— + puntuales `SPECIFIC_RESERVATION_HOLIDAYS` `yyyy-MM-dd`), cierres de cenas (`RECURRING_NO_DINNER_DATES` —24/12 y 31/12, corte `DINNER_SHIFT_START` `18:00`— vía `filterHoursForDate`, `isNoDinnerDateKey`, `isDinnerStartTime`) y salto de fecha por defecto salen solo de `common/utils/reservation-holidays.ts` (`isHolidayBlockedDate`, `isHolidayBlockedDateKey`, `getNextAvailableReservationDate`, `getHolidayNoticeState`, `isTodayBlockedHoliday`); se aplican en `ReservationCalendar`, `formSchema`, `shouldRequestHours`, `app/reservation/page.tsx`, `app/reservation/edit/page.tsx`, `createReservation`, `updateReservation`, el aviso superior `ReservationHolidayNotice` (visible desde 7 días antes en `Europe/Madrid`) y el ocultado de `ReservationStatusBadge` el propio día del festivo completo, sin duplicar la lista.
- Los productos inactivos los filtra el backend según la sesión (la cookie `token` → `User-Role` en el gateway; `ROLE_ADMIN` lo ve todo). Las lecturas de productos de `ProductService` reenvían la cookie `token`; no ocultes inactivos con CSS/JS en el frontend. `GET /products/{id}` no filtra.
- URL de la carta: salen solo de `common/mappers/category-route.mapper.ts` (tabla fija slug ↔ categoría) y `common/utils/product-query.ts` (`buildProductHref`, `parseProductLocation`, `resolveLegacyProductRedirect`, `getCategoryMenuItems`); nunca se escribe `?category=` en una dirección del sitio; subcategoría y alérgenos en minúsculas con guion, alérgenos separados por comas. Redirecciones (308) y 404 de `/product` se deciden en la página antes de cualquier `Suspense` (sin `loading.tsx`). Tras acciones de administración, la carta se revalida solo con `revalidateProductPages()` (`lib/product-revalidation.ts`, layout de `/product`).
- 404 global en español: `app/not-found.tsx` (dentro del layout raíz, con `robots: null` para que la única meta `robots` sea la `noindex` de Next). Las cabeceras de seguridad de `vercel.json` cubren también `/product/:path*` (misma lista que la entrada de las secciones; mantenlas idénticas).
- La implementación del backend no está aquí. No inventes endpoints ni payloads; verifica los cambios de contrato contra el código y el comportamiento esperado del backend.
- La foto de producto solo se pide si su `public_id` está en el mapa de versiones de Cloudinary (`hasProductPhoto`); mapa `null` (desconocido: sin credenciales, error o lista truncada) → URL sin versión. Tras borrar, nunca se pide la URL sin versión: la sirven en caché el CDN, `/_next/image` y el navegador.
- Dominio canónico SEO: `https://michisushigranada.es` (apex sin `www`, también en `metadataBase`); `robots.txt` y `sitemap.xml` se generan en `app/robots.ts` y `app/sitemap.ts`, nunca en `public/`. En Vercel: `www` → apex 308 configurado en Project → Domains (no en `vercel.json`; no añadas `redirects` duplicados); `http` → `https` lo fuerza la plataforma; previews/local exentos.
- Al cambiar el contenido, el título/descripción o el JSON-LD de una página indexable, actualiza su `lastModified` en `app/sitemap.ts` (fecha real `yyyy-MM-dd`, una por URL); sin `priority` ni `changeFrequency`, que Google ignora.
- La imagen principal de la home es `public/portada.jpg`: se declara en `og:image`/`twitter:image` (`app/layout.tsx`) y en `primaryImageOfPage`/`image` de `lib/schema.ts`, y se ve en la sección «Sobre nosotros» de la home. Si cambias la portada, actualiza todos esos puntos.
- Los enlaces de direcciones de Google Maps («Cómo llegar», `MICHI_DIRECTIONS_URL` en `common/utils/location.ts`) usan como destino el nombre del negocio + la dirección (texto con `encodeURIComponent`), nunca coordenadas (Google las convierte en el negocio más cercano) ni enlaces cortos `maps.app.goo.gl`.

## Forma de trabajar

- Antes de modificar código, lee `AGENTS.md`, `MEMORY.md` y `docs/constitution.md`. Si la tarea pertenece a una spec, lee también su `spec.md`, `plan.md` y `tasks.md`; implementa solo requisitos aprobados.
- Para cambios en varias rutas, contratos de API o autenticación, identifica primero los entrypoints y servicios afectados; mantén el cambio acotado al objetivo.
- Cuando la tarea use Spec-Driven Development, sigue `.agents/skills/sdd/SKILL.md` y los comandos de `.opencode/commands/`: no avances de fase sin aprobación y, al implementar, trabaja en una sola tarea aprobada cada vez.
- Al terminar, resume los cambios y las comprobaciones ejecutadas, indicando las que no se pudieron ejecutar.
- Solo `implementer` puede cargar libremente skills instaladas vía `skill` cuando ayude a la tarea, respetando spec, plan y constitución; `coordinator`, `planner`, `reviewer` y `trainer` solo usan la skill `sdd`.
- Los cambios muy pequeños (los que se piden con `/feature`) pueden no actualizar la spec vigente a la que afectan. Antes de empezar, pregunta al usuario si confirma aprobar la feature directamente, sin actualizar la spec: si confirma, impleméntala sin cambiar la spec; si no, sigue el cambio de requisitos del flujo SDD (spec primero).

## Commits

- Haz commit y push solo cuando el usuario lo apruebe de forma explícita; nunca por iniciativa propia.
- Usa Conventional Commits con el formato `tipo: [ÁMBITO]: Descripción en español.` (por ejemplo, `style: [CALENDAR]: Eliminar el doble recuadro del calendario.`). Los tipos habituales son `feat`, `fix`, `style`, `docs`, `refactor`, `test` y `chore`.
- Un commit por cambio lógico; añade solo los archivos de ese cambio y no incluyas cambios ajenos.
- Sin línea `Co-Authored-By` ni otras atribuciones de IA en los mensajes de commit.
- Los tests no se versionan (`.gitignore` ignora `tests/`): no los añadas con `git add -f`.

## Límites

- ✅ Reutiliza tipos y servicios existentes y ejecuta las verificaciones relevantes.
- ⚠️ Consulta antes de añadir dependencias o cambiar contratos de datos/API o el flujo de autenticación.
- 🚫 No omitas la verificación de cada tarea (pruebas afectadas, `npm run lint` y `npx tsc --noEmit`) ni la batería completa `npm test` justo antes de cada commit.

## Verificación

- Durante el trabajo, ejecuta solo los archivos de prueba afectados por los cambios: `npx tsx --test <archivos de prueba>`.
- Al terminar cada tarea con cambios de código, ejecuta los archivos de prueba afectados (deben quedar en verde), `npm run lint` y `npx tsc --noEmit`; no ejecutes la batería completa al terminar una tarea ni una feature (`/feature`). Si no hay cambios de código, no hace falta.
- Ejecuta la batería completa `npm test` una sola vez, justo antes de cada commit; esta verificación no se omite nunca y, si falla, no se hace commit. En SDD también se ejecuta al cerrar una spec completa, en la validación final RF por RF de `reviewer`. Si los commits los hace el usuario, recuérdale que la ejecute antes. Añade `npm run build` si el cambio afecta al build, rutas o configuración.
- En tareas SDD, escribe primero las pruebas (en rojo) y comprueba el rojo y el verde ejecutando solo esos archivos con `npx tsx --test <archivos de prueba>`; comunica cualquier limitación del entorno.
- Para cambios de interfaz, comprueba el comportamiento en navegador. Si Chrome DevTools MCP está conectado, úsalo; si no está disponible, indícalo y describe qué verificación alternativa pudiste hacer.
- La verificación end-to-end de páginas y acciones que llaman al backend requiere `BACKEND_URL` y un backend accesible.

## Memoria

- Lee `MEMORY.md` al empezar. Al cerrar cada fase SDD aprobada, actualízalo con el estado, las decisiones y los aprendizajes útiles; mantenlo en un máximo de 50 líneas y nunca incluyas datos sensibles.
- SDD está definido en `.agents/skills/sdd/SKILL.md`; los flujos invocables están en `.opencode/commands/` (incluye comandos para spec, plan, tareas, implementación y validación).
- Existe `docs/constitution.md`. Si una tarea SDD requiere una spec inexistente, inicia el flujo para redactarla y espera aprobación antes de continuar.
- Si algo se convierte en una regla permanente, propón moverlo a `AGENTS.md` en lugar de dejarlo en la memoria.
