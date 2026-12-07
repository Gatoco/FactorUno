# Demo de FactorUno publicada en factoruno.t420.dev/demo

App real (FastAPI + SQLite + React) self-hosted en el t420 bajo la ruta `/demo/`
del mismo origen de la presentación. Sin AWS Learner Lab.

## Specs

S1. Pedido del usuario, verbatim: «necesito para la app de proyecto integrado, poder
ingresar a hacer una demo de la app pero dentro de la pag factoruno.t420.dev».

S2. La demo es **la app real self-hosted en el t420** (decisión del usuario entre
app real / demo estática simulada / embebida en iframe): backend FastAPI + SQLite +
SPA React, con datos sembrados y auditoría reales; sin AWS.

S3. Acceso **público con usuarios sembrados** (decisión del usuario entre público /
solo lectura / contraseña). Credenciales de demo visibles en la página; el usuario
`admin` queda fuera de la página.

S4. La demo vive bajo la ruta `/demo/` de `https://factoruno.t420.dev`, en el mismo
origen que la presentación; el resto del sitio no cambia y no se reconstruye la
imagen de `morris-web`.

S5. La URL muerta `http://100.57.30.193` del CTA «Probar la demo» se reemplaza por
la nueva ruta.

## Tasks

| ID | Spec | Ruta | Estado | Evidencia |
| --- | --- | --- | --- | --- |
| T1 | S4 | inline | hecho | build raíz → `E0="/"` ⇒ `/api`; build demo → `E0="/demo/"` ⇒ `/demo/api`; commit `feat(demo)` |
| T2 | S4 | inline | hecho | `/demo/` 200 con `src="/demo/assets/..."`, assets 200, `/` 404; 301 relativo (`absolute_redirect off`) |
| T3 | S2,S3 | inline | hecho | `factoruno-demo-web` en `127.0.0.1:8105`, `factoruno-demo-backend` interno, volumen `factoruno_demo_db`; login analista/consulta 200 |
| T4 | S2 | inline | hecho | `POST /demo/api/carga?tipo=montos` → `{"insertados":3}`; `GET /demo/api/calificaciones` → 3 registros |
| T5 | S1,S4 | sudo + túnel | hecho | regla `path: ^/demo(/|$)` → `localhost:8105` en `/etc/cloudflared/config.yml` (backup `.bak-*`); `sv restart cloudflared`; público 200 |
| T6 | S5 | inline | hecho | `Cierre.astro` y `Producto.astro` → `factoruno.t420.dev/demo`; 0 apariciones de `100.57.30.193` publicadas |
| T7 | S2,S3 | inline | hecho | `docs/demo-t420.md` + sección «Demo pública» en `README.md` |
| T8 | S1-S5 | inline | hecho | local y público: `/demo/` 200, login 200, presentación intacta 200 |
| T9 | S1-S5 | gentle-ai-verify | hecho | veredicto PASS en los 5 grupos (seguridad, contrato de `api.js`, entrega/entorno, honestidad del doc, presentación); dejó las dos sondas de `28a7899` |

T1. `frontend/src/api.js` deriva la base de la API de `import.meta.env.BASE_URL`
(dev y build por defecto siguen en `/api`; build con `--base=/demo/` usa `/demo/api`).

T2. Build de la demo: `frontend/Dockerfile.demo` + `frontend/nginx-demo.conf`
(SPA servida bajo `/demo/`, proxy `/demo/api/` → backend del stack demo).

T3. `docker-compose.demo.yml`: backend demo (SQLite en volumen propio, seeds de
usuarios, sin DynamoDB/S3, sin puerto publicado) + frontend demo en
`127.0.0.1:8105`. Secretos en `.env.demo` (ignorado por git).

T4. Sembrado de datos de demo (`demo/seed-demo.sh`): lote `carga-montos-demo.csv`
vía `POST /api/carga` y verificación de registros.

T5. Ingress del túnel: regla `path: ^/demo(/|$)` → `http://localhost:8105` antes de
la regla de `factoruno.t420.dev` → `:8086`, y `sv restart cloudflared`.

T6. `~/morris-web/src/components/factoruno-show/Cierre.astro`: CTA y nota a la nueva
ruta; republicación solo del subárbol `factoruno/` (astro build + docker cp).

T7. Documentación: `docs/demo-t420.md`, línea en `README.md` y `.env.demo.example`.

T8. Verificación: local contra `127.0.0.1:8105`, público contra
`https://factoruno.t420.dev/demo/`, y que la presentación siga sirviendo.

## Log

L1. «necesito para la app de proyecto integrado, poder ingresar a hacer una demo de
la app pero dentro de la pag factoruno.t420.dev»

L2. Decisiones del usuario: app real self-hosted en el t420 (no demo estática, no
iframe) y acceso público con usuarios sembrados.

L3. Restricciones del entorno medidas: `morris-web` tiene el árbol sucio con trabajo
ajeno (`git status` 20+ archivos) → no se reconstruye su imagen; el ruteo por ruta se
hace en el ingress del túnel. Puertos 8100-8104 y 8086-8099 ocupados → 8105 libre.
`docker` y `cloudflared` requieren sudo (passwordless disponible).

L4. «un momento que la app está teniendo cambios, ve de nuevo a ver bien la app» — había
un rediseño de UI sin commitear (Login, SumaMedidor, tokens, layout, components). Se
devolvió el checkout a `ev3-frontend-moderno` para no secuestrar esos commits y se
esperó, a pedido del usuario, a que el rediseño quedara commiteado (`011d143`).

L5. «ahora mira la ultima version de la app» — árbol limpio salvo el cambio de `api.js`.
La app quedó reestructurada en `components/`, `pages/` y `lib/`, sin router y sin rutas
absolutas que rompan bajo `/demo/`; el build de la demo no requirió cambios extra.

L6. YAML del compose: los mensajes `:?` con `:` interno rompían el mapeo → valores
entre comillas y separador por coma.

L7. Publicación de la presentación sin reconstruir la imagen: `astro build --outDir
/tmp/fx-demo` + `docker cp` solo del subárbol `factoruno/` (el resto del árbol de
`morris-web` sigue sin publicar). La IP muerta también aparecía en el chrome falso de
`Producto.astro:97`, no solo en el CTA.

L8. Verificación independiente: PASS en los cinco grupos. Quedan como sondas
repetibles `demo/verify-demo.sh` (recorre el doc contra el servicio real) y
`frontend/scripts/check-api-base.mjs` (build normal → `/api`, build demo →
`/demo/api`). El primer intento de `verify-demo.sh` falló por SIGPIPE: con
`set -o pipefail`, `echo "$P" | grep -q` corta la tubería al encontrar la
coincidencia; se cambió a here-string.
