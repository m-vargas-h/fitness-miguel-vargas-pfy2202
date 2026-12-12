# Pulso Fit · Seguimiento de entrenamientos

Aplicación React para explorar entrenamientos, revisar sus ejercicios y llevar un plan con las sesiones completadas. Incluye linting con **ESLint**, pruebas unitarias e integradas con **Jest** y **React Testing Library**, y pruebas end-to-end (E2E) con **Cypress**. Todas las llamadas al backend (API REST de entrenamientos y API GraphQL de ejercicios) se simulan con **MSW (Mock Service Worker)**, tanto en Jest como en el navegador que usa Cypress.

**Sitio publicado:** https://m-vargas-h.github.io/fitness-miguel-vargas-pfy2202/

## Resultado

| Tipo de prueba | Herramientas | Archivos | Pruebas | Estado |
|----------------|--------------|:--------:|:-------:|:------:|
| Unitarias e integradas | Jest + React Testing Library + MSW | 27 | 128 | ✅ todas aprobadas |
| End-to-end (E2E) | Cypress + MSW en el navegador | 1 | 7 | ✅ todas aprobadas |
| Linting | ESLint | — | — | ✅ sin errores |

### Cobertura de las pruebas unitarias

| Métrica | Cobertura | Requerido |
|---------|-----------|-----------|
| Sentencias (% Stmts) | **100 %** | 70 % |
| Funciones (% Funcs) | **100 %** | 70 % |
| Líneas (% Lines) | **100 %** | 70 % |
| Ramas (% Branch) | 99,59 % | — |

El umbral del 70 % está configurado en `coverageThreshold`: si alguna de las tres métricas baja de ese valor, `npm run test:coverage` termina con error.

<img src="docs/capturas/cobertura/cobertura-terminal-1.png" alt="Resultado de npm run test:coverage en la terminal (inicio de la tabla)" width="700">
<img src="docs/capturas/cobertura/cobertura-terminal-2.png" alt="Resultado de npm run test:coverage en la terminal (final de la tabla y resumen)" width="700">

<img src="docs/capturas/cobertura/cobertura-html.png" alt="Reporte HTML de cobertura" width="700">

### Pruebas E2E

<img src="docs/capturas/cypress/cypress-open.png" alt="Cypress con las 7 pruebas E2E aprobadas" width="700">

<img src="docs/capturas/cypress/cypress-run.png" alt="Resultado de npm run cypress:run en la terminal" width="700">

### Linting

<img src="docs/capturas/lint/eslint.png" alt="npm run lint sin errores" width="700">

## Ejecutar las pruebas

```bash
npm install
```

### Linting (ESLint)

```bash
npm run lint
```

### Pruebas unitarias (Jest)

```bash
npm test                  # ejecuta todas las pruebas
npm run test:coverage     # pruebas + reporte de cobertura
```

Con cobertura, la tabla se muestra en la terminal y además se genera un reporte HTML en `coverage/lcov-report/index.html` (la carpeta `coverage` está en `.gitignore`).

### Pruebas E2E (Cypress)

Igual que en la guía, se usan **dos terminales**: una con la aplicación y otra con Cypress.

```bash
# Terminal 1: aplicación en http://localhost:5173/fitness-miguel-vargas-pfy2202/
npm run dev

# Terminal 2: interfaz de Cypress (E2E Testing → navegador → fitness.cy.js)
npx cypress open          # o: npm run cypress:open

# Terminal 2: ejecución sin interfaz, con el resumen en la terminal
npm run cypress:run
```

## Linting con ESLint

La configuración está en `eslint.config.js` (formato *flat config* de ESLint 10, el que usa Vite). Parte de las reglas recomendadas de JavaScript, las reglas de hooks de React y Fast Refresh, y agrega reglas propias del proyecto:

| Regla | Nivel | Para qué |
|-------|:-----:|----------|
| `capitalized-comments` | error | Los comentarios comienzan con mayúscula (el ejemplo de la guía) |
| `no-console` | warn | Avisa si queda un `console.log` antes de publicar |
| `eqeqeq` | error | Obliga a usar `===` y `!==` |
| `prefer-const` / `no-var` | error | Variables con `const` cuando no se reasignan y nunca con `var` |
| `no-unused-vars` | error | Variables sin uso, salvo las que comienzan con `_` (argumentos que se ignoran a propósito) |

Además:
- Cada tipo de archivo tiene sus variables globales: navegador para la app, Jest (`describe`, `test`, `expect`, `jest`) para `src/__tests__/` y Cypress (`describe`, `it`, `cy`, `Cypress`) para `cypress/`. Así no hace falta desactivar `no-undef` en las pruebas E2E.
- Se ignoran `dist`, `coverage` y `public/mockServiceWorker.js` (generado por MSW).
- Al agregar `capitalized-comments`, ESLint detectó tres comentarios en minúscula que venían del proyecto anterior (`src/api/cache.js`) y se corrigieron.

**Integración con VS Code:** `.vscode/settings.json` activa la corrección automática al guardar (`"source.fixAll.eslint": "always"`), como indica la guía, y `.vscode/extensions.json` recomienda las extensiones de ESLint y Tailwind CSS.

## Pruebas E2E con Cypress

Las pruebas están en `cypress/e2e/fitness.cy.js`. Cada una abre la aplicación real en el navegador y la recorre como lo haría un usuario: hace clic en el menú y las tarjetas, escribe en el buscador, agrega entrenamientos al plan y revisa lo que aparece en pantalla.

| # | Prueba | Flujo del usuario | Integración que valida |
|:-:|--------|-------------------|------------------------|
| 1 | Inicio y categorías | Ve el menú y las 4 categorías; al elegir "Fuerza (3)" se abre el listado filtrado (`?categoria=Fuerza`) | REST `GET /api/entrenamientos` |
| 2 | Listado, filtros y orden | Revisa título, duración y categoría de las 9 tarjetas, filtra por HIIT, busca "GLUTEOS" sin tildes, busca sin resultados, limpia los filtros y ordena por duración | REST `GET /api/entrenamientos` |
| 3 | Detalle de un entrenamiento | Abre "Fuerza tren superior", revisa los 4 ejercicios (`4 × 10 rep.`, 60 kcal…) y el total de 185 kcal; luego abre un entrenamiento sin ejercicios | REST `GET /api/entrenamientos/:id` + GraphQL `ObtenerEjercicios` |
| 4 | Registrar sesiones | Agrega HIIT Tabata, el contador del menú sube a 1, registra 2 sesiones (40 min, 450 kcal, 2 de 4), recarga y el progreso sigue, deshace una sesión y quita el entrenamiento | Estado global (Context + `localStorage`) |
| 5 | Quitar uno de dos entrenamientos | Con HIIT Tabata y Fuerza tren superior en el plan registra una sesión de cada uno (1 h 5 min, 410 kcal); al quitar HIIT Tabata, el otro sigue con su sesión y los totales bajan a 45 min y 185 kcal | Estado global y recálculo de totales |
| 6 | Error del servidor | Elige "Error 500" en el simulador del pie de página, ve el mensaje de error, vuelve a "Normal", pulsa Reintentar y se cargan los entrenamientos | Manejo de errores con MSW |
| 7 | Recursos inexistentes | Abre un entrenamiento que no existe (404 sin opción de reintentar) y una ruta inexistente (página no encontrada) | REST 404 + rutas |

| Inicio | Listado y filtros | Detalle |
|:------:|:-----------------:|:-------:|
| <img src="docs/capturas/cypress/e2e-1-inicio.png" alt="Prueba E2E 1: inicio y categorías" width="260"> | <img src="docs/capturas/cypress/e2e-2-listado.png" alt="Prueba E2E 2: listado, filtros y orden" width="260"> | <img src="docs/capturas/cypress/e2e-3-detalle.png" alt="Prueba E2E 3: detalle con ejercicios" width="260"> |

| Registrar sesiones | Quitar uno de dos: antes | Quitar uno de dos: después |
|:------------------:|:------------------------:|:--------------------------:|
| <img src="docs/capturas/cypress/e2e-4-sesiones.png" alt="Prueba E2E 4: registrar sesiones" width="260"> | <img src="docs/capturas/cypress/e2e-5-quitar-antes.png" alt="Prueba E2E 5 antes de quitar: 2 entrenamientos, 1 h 5 min y 410 kcal" width="260"> | <img src="docs/capturas/cypress/e2e-5-quitar-despues.png" alt="Prueba E2E 5 después de quitar: 1 entrenamiento, 45 min y 185 kcal" width="260"> |

| Error y reintento | Recursos inexistentes |
|:-----------------:|:---------------------:|
| <img src="docs/capturas/cypress/e2e-6-error.png" alt="Prueba E2E 6: error 500 y reintento" width="260"> | <img src="docs/capturas/cypress/e2e-7-no-existe.png" alt="Prueba E2E 7: entrenamiento y página inexistentes" width="260"> |

En la prueba 5 se comprueban los totales exactos antes de quitar HIIT Tabata (2 entrenamientos, 1 h 5 min y 410 kcal) y después (1 entrenamiento, 45 min y 185 kcal).

### Buenas prácticas aplicadas (guía de la semana)

- **Perspectiva del usuario:** las pruebas hacen clic en enlaces y botones por su texto visible ("Ver ejercicios", "✓ Registrar sesión", "Reintentar").
- **Selectores resistentes al cambio:** los elementos clave tienen `data-testid` (`tarjeta-entrenamiento`, `tabla-ejercicios`, `total-calorias`, `item-plan`, `resumen-plan`…). El comando personalizado `cy.porTestId('...')` los busca.
- **Pruebas reproducibles e independientes:** Cypress limpia `localStorage` y `sessionStorage` antes de cada prueba, así que todas parten con el plan vacío y el simulador en "Normal". Ninguna depende del resultado de otra.
- **Mocks de las dependencias externas:** las APIs las responde MSW con datos fijos, por eso las pruebas pueden comprobar valores exactos (cantidad de tarjetas, calorías, minutos y totales antes y después de cada cambio).
- **Flujos exitosos y casos de error:** las pruebas 6 y 7 cubren el error 500, el reintento, el 404 de la API y una ruta inexistente.

### Cómo funciona MSW en las pruebas E2E

- `src/main.jsx` inicia el worker de MSW (`src/mocks/browser.js` + `public/mockServiceWorker.js`) **antes** de renderizar la aplicación. Así, el navegador que abre Cypress recibe las respuestas de los mismos handlers que usan las pruebas unitarias (`src/mocks/handlers.js`).
- La prueba 6 usa el **simulador del pie de página**, que cambia la respuesta de todos los endpoints. El escenario se guarda en `sessionStorage`, por eso se mantiene después de `cy.reload()`.

### Configuración de Cypress

| Archivo | Contenido |
|---------|-----------|
| `cypress.config.js` | `baseUrl` con la dirección de `npm run dev` (incluye la base del sitio), así las pruebas usan `cy.visit('/entrenamientos')` |
| `cypress/e2e/fitness.cy.js` | Las 7 pruebas E2E |
| `cypress/support/commands.js` | Comandos personalizados: `cy.porTestId(id)` y `cy.abrirEntrenamiento(id)` |
| `cypress/support/e2e.js` | Carga los comandos antes de cada archivo de pruebas |
| `package.json` | Scripts `cypress:open` y `cypress:run` |
| `.gitignore` | Excluye `cypress/videos` y `cypress/screenshots` |

## Pruebas unitarias e integradas (Jest + RTL)

### Tecnologías

| Herramienta | Uso |
|-------------|-----|
| Jest 30 | Ejecuta las pruebas, aserciones (`expect`), funciones simuladas (`jest.fn`, `jest.spyOn`), relojes simulados y cobertura |
| React Testing Library 16 | Renderiza componentes y hooks, y busca elementos como los ve el usuario (rol, texto, etiqueta) |
| `@testing-library/user-event` | Simula interacciones reales: clics, escritura, selección de opciones, pasar el mouse |
| `@testing-library/jest-dom` | Aserciones sobre el DOM: `toBeInTheDocument`, `toHaveAttribute`, `toBeDisabled`… |
| MSW 2 (`msw/node`) | Responde las peticiones REST y GraphQL durante las pruebas |
| `jest-fixed-jsdom` | Entorno jsdom con `fetch`, `Response` y `TextEncoder` de Node, que MSW 2 necesita |
| Babel | Compila JSX e `import.meta.env` solo para Jest (Vite compila la app por su cuenta) |

### Configuración

| Archivo | Contenido |
|---------|-----------|
| `package.json` → `"jest"` | Entorno `jest-fixed-jsdom`, archivo de preparación, transformación con Babel, mapeo de `.css`, archivos incluidos en la cobertura y umbral mínimo (`coverageThreshold`) |
| `babel.config.cjs` | Presets de Babel para Node y JSX, y reemplazo de `import.meta.env` |
| `src/setupTests.js` | Carga `jest-dom`, sube a 3 segundos la espera de `findBy`/`waitFor` (las páginas se cargan con `React.lazy`) e inicia el servidor MSW; después de cada prueba restablece los handlers, el escenario del simulador y el almacenamiento |
| `src/mocks/server.js` | `setupServer` de MSW con los mismos handlers que usa el navegador |
| `src/test-utils/renderizar.jsx` | `renderizar(ui, { ruta })`: monta un componente con Apollo, el plan de entrenamiento y `MemoryRouter`, igual que `App`. `guardarPlan()` e `itemPlan()` preparan un plan guardado en `localStorage` |

**Archivos fuera de la cobertura** (`collectCoverageFrom`): solo los que no se pueden ejecutar en Jest o que son las propias pruebas.

| Archivo | Motivo |
|---------|--------|
| `src/main.jsx` | Arranque de la app: inicia el Service Worker de MSW, que solo existe en el navegador. Lo verifican las pruebas E2E |
| `src/mocks/browser.js` | `setupWorker` de MSW para el navegador (en Jest se usa `server.js`) |
| `src/setupTests.js`, `src/test-utils/`, `src/__tests__/` | Código de las pruebas |

Los datos del mock (`mocks/datos/`), los handlers, el escenario y `server.js` **sí** se incluyen. La única rama sin cubrir es `EN_PRUEBAS === false` en `mocks/handlers.js`: el retraso de 600 ms que solo se aplica en el navegador.

### Simulación del backend con MSW

Las pruebas usan los mismos handlers de la aplicación (`src/mocks/handlers.js`), así que validan el frontend contra las mismas respuestas que se ven en el navegador. No se simula `fetch` con `jest.fn()` ni se usa `MockedProvider` de Apollo: las peticiones salen realmente y MSW las responde.

| API | Endpoint / consulta | Respuesta |
|-----|---------------------|-----------|
| REST | `GET /api/entrenamientos` | 9 entrenamientos: título, duración, categoría (Cardio, Fuerza, HIIT, Flexibilidad), nivel, descripción y equipamiento |
| REST | `GET /api/entrenamientos/:id` | Un entrenamiento, o 404 con mensaje si no existe |
| GraphQL | `query ObtenerEjercicios($entrenamientoId: ID!)` | Ejercicios: nombre, músculo, series, repeticiones o segundos, descanso y calorías. Error `NOT_FOUND` si el entrenamiento no existe |

- **Sin retraso en las pruebas:** el retraso de 600 ms del mock se omite cuando `NODE_ENV` es `test`.
- **Errores por prueba:** `server.use(...)` reemplaza un handler solo durante una prueba, por ejemplo un estado 500, una falla de red o un `errors` de GraphQL. También se usa el escenario del simulador (`cambiarEscenario`).
- **Ninguna petición sin mock:** el servidor se inicia con `onUnhandledRequest: 'error'`, así una llamada sin handler hace fallar la prueba.

```js
// Ejemplo: la actualización de los ejercicios (GraphQL) falla y el usuario reintenta
server.use(graphql.query('ObtenerEjercicios', () => HttpResponse.json({}, { status: 500 })))
await userEvent.click(screen.getByRole('button', { name: '↻ Actualizar' }))
const alerta = await screen.findByRole('alert')
expect(alerta).toHaveTextContent('El servidor tuvo un problema')

server.resetHandlers()
await userEvent.click(within(alerta).getByRole('button', { name: 'Reintentar' }))
expect(await screen.findByText('4 ejercicios')).toBeInTheDocument()
```

### Organización de las pruebas

Las pruebas están en `src/__tests__/`, con la misma estructura de carpetas que el código que prueban. Cada archivo comienza con un comentario que explica qué valida.

| Archivo | Pruebas | Qué valida |
|---------|:------:|------------|
| `App.test.jsx` | 1 | La app completa carga el inicio con las 4 categorías desde la API REST |
| `api/cache.test.js` | 6 | Vigencia, petición compartida, cancelación sin suscriptores, respuesta tardía de una petición cancelada y guardado |
| `api/clienteApi.test.js` | 9 | Lista y detalle, 404, 500, falla de red, respuesta que no es JSON, cancelación, tiempo agotado y error HTTP sin cuerpo JSON |
| `api/entrenamientosApi.test.js` | 4 | Caché por entrenamiento al recibir la lista, precarga omitida, precarga fallida y formato inválido |
| `api/errores.test.js` | 5 | `ErrorApi` (título, sugerencia, si se puede reintentar) y traducción de estados HTTP |
| `graphql/cliente.test.js` | 2 | Tiempo límite del cliente Apollo, con y sin señal de cancelación |
| `graphql/errores.test.js` | 5 | Tiempo agotado, falla de red, error desconocido, respuesta que no es JSON y `errors` vacío |
| `hooks/useConsulta.test.jsx` | 3 | Cambio de ruta con el componente montado, componente desmontado antes de la respuesta y cancelación |
| `mocks/escenario.test.js` | 7 | Cambio de escenario, valor inválido y escenario recuperado de `sessionStorage` al recargar (también sin acceso a él) |
| `mocks/handlers.test.js` | 2 | Escenarios "Error 500" y "Respuesta lenta" (con reloj simulado) |
| `utils/formato.test.js` | 8 | Plurales, duración en minutos y horas, series × repeticiones/segundos, fecha y suma |
| `utils/plan.test.js` | 3 | Totales del plan y sesiones de los últimos 7 días para la meta semanal |
| `utils/validaciones.test.js` | 11 | Formato de entrenamientos, ejercicios y elementos del plan |
| `context/PlanProvider.test.jsx` | 8 | Agregar sin duplicar, registrar y deshacer sesiones, quitar, vaciar, plan guardado inválido y `localStorage` bloqueado |
| `components/Boton.test.jsx` | 2 | Botón o enlace según sus props |
| `components/EstadosCarga.test.jsx` | 2 | Indicadores de carga con valores por defecto y personalizados |
| `components/EtiquetaCategoria.test.jsx` | 2 | Color por categoría y color por defecto |
| `components/Header.test.jsx` | 4 | Menú, enlace activo según la ruta y contador de entrenamientos del plan |
| `components/ResumenPlan.test.jsx` | 2 | Indicadores, barra de la meta semanal y meta cumplida |
| `components/SimuladorBackend.test.jsx` | 2 | Cambio de escenario del backend y guardado en `sessionStorage` |
| `components/pages/Home.test.jsx` | 3 | Error y reintento, accesos por categoría y progreso del plan |
| `components/pages/Entrenamientos.test.jsx` | 10 | Carga, tarjetas, filtro por categoría (también desde la URL), búsqueda sin tildes, orden, limpiar filtros, marca "En tu plan", precarga y datos de respaldo |
| `components/pages/Entrenamientos.errores.test.jsx` | 3 | Formato inválido, error 500 y sin conexión con "Reintentar" (archivo aparte para partir sin caché) |
| `components/pages/DetalleEntrenamiento.test.jsx` | 17 | Datos por REST, ejercicios por GraphQL, agregar al plan, 404, reintentos, actualización (correcta y fallida), 7 tipos de error GraphQL y datos de respaldo con la caché vencida |
| `components/pages/MiPlan.test.jsx` | 5 | Plan vacío, lista, registrar sesiones con totales, deshacer, quitar y vaciar |
| `components/pages/NoEncontrada.test.jsx` | 1 | Una ruta inexistente muestra la página 404 dentro del layout |
| `flujos/SeguirPlan.test.jsx` | 1 | Flujo completo: inicio → categoría → detalle → agregar al plan → registrar la sesión |

Criterios seguidos:
- Los elementos se buscan **por rol y nombre accesible** (`getByRole('button', { name: 'Reintentar' })`) y no por clases CSS, igual que los encontraría un usuario o un lector de pantalla.
- Cada prueba deja todo como lo encontró: `setupTests.js` restablece handlers, escenario, `localStorage` y `sessionStorage`.
- Además del caso correcto, se prueban los estados de **carga, error, lista vacía y datos de respaldo**.

### Mejoras según la retroalimentación de la semana 7

| Oportunidad de mejora | Qué se hizo |
|-----------------------|-------------|
| Agregar un caso E2E que quite un elemento y compruebe que el resto se mantiene y el total se recalcula | Prueba E2E 5: con dos entrenamientos en el plan se quita uno; el otro conserva su sesión y los totales pasan de 1 h 5 min y 410 kcal a 45 min y 185 kcal |
| Usar el desglose de Jest para cubrir las ramas pendientes | Nuevas pruebas para los valores por defecto de los indicadores de carga, el hook `useConsulta`, los escenarios del mock, la caché y los errores de GraphQL. La cobertura de ramas sube de 94,69 % a **99,59 %** y sentencias, funciones y líneas quedan en 100 % |

## Diferencias con el ejemplo de la guía

| Guía | Este proyecto | Motivo |
|------|---------------|--------|
| Create React App con `npm start` en `http://localhost:3000` | Vite con `npm run dev` en `http://localhost:5173/fitness-miguel-vargas-pfy2202/` | El proyecto usa Vite y se publica en GitHub Pages bajo un subdirectorio |
| ESLint configurado en `eslintConfig` de `package.json` | `eslint.config.js` | ESLint 10 usa el formato *flat config*; las reglas son las mismas |
| `fetch` simulado con `jest.fn()` y GraphQL con `MockedProvider` | MSW para REST y GraphQL | Las instrucciones piden MSW para todas las integraciones con el backend |
| Pruebas unitarias junto a cada componente | Carpeta `src/__tests__/` | Separa las pruebas del código de la aplicación |
| URL completa en cada `cy.visit` | `baseUrl` en `cypress.config.js` | La dirección se define una sola vez |

## La aplicación

| Ruta | Página | Datos |
|------|--------|-------|
| `/` | Inicio: accesos por categoría y progreso del plan | REST `/api/entrenamientos` |
| `/entrenamientos` | Listado: filtro por categoría, búsqueda y orden por duración | REST `/api/entrenamientos` |
| `/entrenamientos/:entrenamientoId` | Detalle: datos generales, tabla de ejercicios con el total de calorías y "Agregar a mi plan" | REST `/api/entrenamientos/:id` + GraphQL `ObtenerEjercicios` |
| `/mi-plan` | Mi plan: registrar y deshacer sesiones, totales de tiempo y calorías, y meta semanal de 4 sesiones | Estado global (Context + `localStorage`) |
| `*` | No encontrada | — |

| Inicio | Entrenamientos |
|:------:|:--------------:|
| <img src="docs/capturas/app/inicio.png" alt="Página de inicio" width="400"> | <img src="docs/capturas/app/entrenamientos.png" alt="Listado de entrenamientos" width="400"> |

| Detalle | Mi plan |
|:-------:|:-------:|
| <img src="docs/capturas/app/detalle.png" alt="Detalle con la tabla de ejercicios" width="400"> | <img src="docs/capturas/app/mi-plan.png" alt="Mi plan con sesiones registradas" width="400"> |

**Tecnologías:** React 19 + Vite, React Router v7, Apollo Client 4, MSW 2 y Tailwind CSS v4.

El selector del pie de página (*Simular respuesta del servidor*) cambia la respuesta de todos los endpoints: normal, error 500, sin conexión, respuesta lenta o formato inválido. Las pruebas unitarias y la prueba E2E de errores lo usan para revisar el manejo de errores.

### Estructura del proyecto

```
cypress/
├── e2e/            Pruebas E2E (fitness.cy.js)
└── support/        Comandos personalizados y soporte de Cypress
src/
├── __tests__/      Pruebas unitarias e integradas (Jest + React Testing Library)
├── api/            Cliente REST, rutas de entrenamientos, caché y errores
├── components/     Componentes reutilizables (tarjetas, tabla de ejercicios, resumen, layout)
│   └── pages/      Home, Entrenamientos, DetalleEntrenamiento, MiPlan, NoEncontrada
├── constants/      Configuración de la API, meta semanal y colores por categoría
├── context/        Contexto y proveedor del plan de entrenamiento
├── graphql/        Cliente Apollo, consulta gql y traducción de errores
├── hooks/          useConsulta (REST), useConsultaGraphql (Apollo), usePlan
├── mocks/          Handlers REST y GraphQL, worker (navegador), server (pruebas) y datos
├── routes/         Definición de rutas
├── test-utils/     Render con proveedores para las pruebas
├── utils/          Formato, totales del plan y validaciones
└── setupTests.js   Preparación de Jest y MSW
cypress.config.js   Configuración de Cypress
eslint.config.js    Configuración de ESLint
```

## Instalación y ejecución

```bash
npm install
npm run dev               # servidor de desarrollo
npm run lint              # revisión con ESLint
npm run test:coverage     # pruebas unitarias con cobertura
npm run cypress:run       # pruebas E2E (con npm run dev corriendo)
npm run build             # build de producción
```

## Despliegue

```bash
npm run deploy
```

Genera el build y lo publica en la rama `gh-pages`. El build incluye `404.html`, para que al recargar una ruta interna en GitHub Pages siga funcionando, y `mockServiceWorker.js`, para que MSW responda las APIs también en el sitio publicado. En el repositorio: **Settings → Pages → Deploy from a branch → `gh-pages` / `(root)`**.
