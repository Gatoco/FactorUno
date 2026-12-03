# FactorUno — Informe Evaluación 3 (Unidad 3: Implementación de la solución)

| | |
|---|---|
| **Asignatura** | Proyecto Integrado (TIHI43) — INACAP Sede Talca |
| **Empresa solicitante** | nuam |
| **Proyecto** | Mantenedor de Calificaciones Tributarias — FactorUno |
| **Repositorio** | https://github.com/Gatoco/FactorUno |
| **Fecha** | Viernes 4 de diciembre de 2026 |

## 1. La problemática

Los corredores de bolsa reciben cada año, de las empresas en que invierten, la información tributaria de sus dividendos en **PDF sin un formato estándar**. Esos montos hay que convertirlos en **factores de calificación tributaria**: cada factor es la proporción que representa una categoría sobre el total de montos (columnas 8 a 19). El proceso hoy es manual, repetitivo y propenso a errores, y un factor mal calculado o una suma que supera 1 produce una declaración tributaria incorrecta.

**Qué resuelve FactorUno:** ingreso de montos o factores, cálculo automático con redondeo a 8 decimales, validación de que la suma de factores (columnas 8 a 19) no supere 1, carga masiva por CSV con actualización por llave de negocio, y auditoría de cada operación.

## 2. Alcance implementado

| Historia del HDU | Qué hace el sistema | Evidencia automatizada |
|---|---|---|
| HU-1 Mantenedor | Grilla con filtros por mercado, origen y período | `test_filtros_por_mercado_origen_y_periodo` |
| HU-2/3 Ingreso con montos | Crea una calificación y calcula sus factores | `test_flujo_crud_completo`, CP-44 |
| HU-4 Calcular | Recalcula factores desde los montos | `test_endpoint_calcular_recalcula_y_audita` |
| HU-5 Ingreso por factores | Acepta factores directos y valida la suma | CP-38, CP-43 |
| HU-6 Modificar / eliminar | Edición parcial y eliminación de a una | `test_flujo_crud_completo`, CP-41, CP-42 |
| HU-7/8/10 Carga masiva | CSV de montos o factores; actualiza si la llave existe | `test_carga_csv_inserta_y_es_idempotente_por_llave`, CP-21 |
| HU-11 Fuente de ingreso | Columna `fuente`: manual, archivo o sistema | CP-45 |
| Auditoría | Registro de INSERT, UPDATE, DELETE y CARGA con usuario | `test_auditoria_registra_insert_update_delete` |

HU-9 (ventana de carga con previsualización) es interfaz y **no tiene prueba automatizada**; solo se verifica a mano.

## 3. Configuración del entorno de trabajo

**Requisitos:** Python 3.12 o superior, Node.js 20 o superior, npm, git.

```bash
# 1. Obtener el código
git clone https://github.com/Gatoco/FactorUno && cd FactorUno

# 2. Variables de entorno (la clave JWT es obligatoria: no hay valor por defecto)
export FACTORUNO_SECRET=$(openssl rand -hex 32)
export FACTORUNO_SEED_DEMO=1                       # crea los usuarios de demostración
export FACTORUNO_ADMIN_PASSWORD='<clave-admin>'
export FACTORUNO_ANALISTA_PASSWORD='<clave-analista>'
export FACTORUNO_CONSULTA_PASSWORD='<clave-consulta>'

# 3. Backend (puerto 8000)
cd backend
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/uvicorn app.main:app --port 8000

# 4. Frontend (otra terminal, puerto 5173)
cd frontend
npm ci
npm run dev
```

**Comprobación del entorno:**

| Paso | Comando | Resultado esperado |
|---|---|---|
| API protegida | `curl -i localhost:8000/api/calificaciones` | `401` |
| Login | `curl -X POST localhost:8000/api/auth/login -H 'Content-Type: application/json' -d '{"usuario":"analista","password":"<clave-analista>"}'` | `200` con `access_token` |
| Frontend compila | `cd frontend && npx vite build` | `built in` sin errores |

**Con Docker:** `docker compose up --build` (variables en el entorno o en un archivo `.env`); abre `http://localhost:5173`, y la API queda en el puerto 8001.

| Roles | Permisos |
|---|---|
| `admin` | Todo |
| `analista` | Lectura, escritura y auditoría |
| `consulta` | Solo lectura |

> **Verificado el 3-dic-2026:** pasos 1 a 4 sin Docker (login, 401 sin token, API respondiendo) y compilación del frontend. **No verificado en esta revisión:** `docker compose` (el usuario de la máquina de desarrollo no tiene permiso sobre el socket de Docker) ni el despliegue en AWS.

## 4. Implementación

| Capa | Archivo | Responsabilidad |
|---|---|---|
| API | `backend/app/main.py` | Rutas REST, validación de entrada con Pydantic, manejo de errores (422 y 409) |
| Servicio | `backend/app/servicio.py` | Casos de uso: CRUD, carga CSV, auditoría |
| Reglas | `backend/app/reglas.py` | Cálculo de factores, redondeo a 8 decimales, validaciones del HDU |
| Datos | `backend/app/db.py` | Esquema SQLite, llave única de negocio, claves foráneas con borrado en cascada |
| Seguridad | `backend/app/auth.py` | JWT, bcrypt, roles |
| Nube | `backend/app/aws_ext.py` | Espejo de auditoría en DynamoDB y exportes a S3 |

**Patrones de seguridad aplicados:** autenticación JWT con clave obligatoria; contraseñas con bcrypt; autorización por rol; CORS restringido a métodos y cabeceras necesarios; validación de rangos, tipos y largos en todo dato de entrada; consultas SQL parametrizadas (el único nombre de columna dinámico del `UPDATE` sale de una lista fija); auditoría con usuario autenticado.

**Base de datos:** tablas `calificaciones`, `montos`, `factores` y `auditoria`; índice único sobre la llave de negocio (ejercicio, mercado, instrumento, fecha de pago, secuencia, número de dividendo, tipo de sociedad); restricciones `CHECK` en tipo de sociedad, origen, fuente y columna (8 a 37); montos y factores en tablas separadas con una fila por columna, sin repetir datos de la calificación.

## 5. Plan de pruebas

**Objetivo:** demostrar que el sistema cumple las reglas del HDU y que los errores de uso se rechazan con un mensaje claro, sin fallas internas.

**Niveles:** unitarias (reglas puras), integrales (API completa con base SQLite temporal por prueba y autenticación real) y de rendimiento (carga de 500 registros).

**Criterio de aceptación:** 100% de las pruebas pasan y la cobertura de `app/` no baja de 90%.

**Cobertura de las pruebas de impacto del HDU:**

| Prueba de impacto del HDU | Casos que la cubren |
|---|---|
| Ingresar o modificar por monto | `test_flujo_crud_completo`, `test_modificar_montos_recalcula_factores`, CP-44 |
| Ingresar o modificar por factor | CP-38, CP-43 |
| Carga masiva: si existe, actualiza; si no, agrega | `test_carga_csv_inserta_y_es_idempotente_por_llave` |
| Suma de factores 8 a 19 menor o igual a 1 | `TestValidarSumaFactores`, CP-38, CP-21 |
| Fila inválida no debe tumbar la carga | `test_carga_csv_reporta_filas_invalidas`, CP-21 |
| Información local para cada corredor | **Sin prueba.** Ver recomendación R1 |
| No alterar la información de la Bolsa | **Sin prueba.** El sistema no se conecta a datos de la Bolsa |

**Casos de borde incluidos:** suma exactamente igual a 1; suma de montos igual a 0; redondeo en el empate del octavo decimal; montos negativos; columnas fuera de 8 a 37; fechas en tres formatos; tipo de sociedad en minúscula; llave duplicada; archivo CSV vacío o sin encabezados (CP-46).

## 6. Protocolo de ejecución

1. Preparar el entorno según la sección 3 (usar `.venv` del backend).
2. Ejecutar `cd backend && .venv/bin/python -m pytest tests -q --cov=app`.
3. Registrar total de pruebas, fallos y cobertura por módulo.
4. Para cada defecto: ejecutar la prueba de regresión contra el código anterior (debe **fallar**) y contra el código corregido (debe **pasar**). Se hizo apartando los cambios con `git stash`.
5. Prueba de humo manual contra la API en ejecución (sección 7.2).

## 7. Resultados

### 7.1 Suite automatizada (ejecutada el 3-dic-2026)

| Resultado | Valor |
|---|---|
| Pruebas | **118 ejecutadas, 118 exitosas, 0 fallidas** (99 de la EV2 + 19 de la EV3: 17 de regresión y 2 de cobertura de requisitos) |
| Tiempo | 100 s |
| Cobertura total de `app/` | **95%** |

| Módulo | Cobertura |
|---|---|
| `reglas.py` | 100% |
| `servicio.py` | 98% |
| `main.py` | 96% |
| `auth.py` | 92% |
| `db.py` | 90% |
| `aws_ext.py` | 82% |

### 7.2 Prueba de humo manual (API real con `uvicorn`)

| Acción | Esperado | Obtenido |
|---|---|---|
| Listar sin token | 401 | 401 |
| Crear con `tipo_sociedad: "a"` y monto en la columna 20 | 201, tipo `A`, factor 20 = 0.25 | 201, `A`, 0.25 |
| Crear la misma llave de nuevo | 409 | 409 con mensaje claro |
| Factores 0.7 y 0.5 (suma 1.2) | 422 | 422 «La suma de los factores de la columna 8 a la 19 es 1.20000000 y no puede superar 1.» |

## 8. Comparación de resultados obtenidos y esperados

Al escribir las pruebas contra el código de la EV2 se encontraron **8 discrepancias**. Todas se reprodujeron, se corrigieron en la raíz y quedaron cubiertas por una prueba que falla con el código anterior (verificado: **las 17 pruebas de regresión fallaban antes y pasan ahora**). Las dos pruebas restantes de la EV3 (CP-45 y CP-46) cubren requisitos que ya funcionaban y solo faltaba probar.

| Caso | Esperado | Obtenido antes | Causa raíz | Corrección |
|---|---|---|---|---|
| CP-08 | Rechazar montos negativos | Los aceptaba y generaba factores negativos | `calcular_factores` no validaba el signo | Validación en reglas y `Monto ≥ 0` en la API |
| CP-09 | Factores 20 a 37 calculados (la pantalla pide montos de 8 a 37) | Factor 20 = 0 aunque se ingresara monto; los montos 20 a 37 se descartaban sin aviso | Solo se leían y guardaban las columnas 8 a 19 | Se calculan y guardan las columnas 8 a 37 |
| CP-21 | Una fila con suma mayor a 1 se reporta y el resto se carga | Todo el archivo fallaba | La validación estaba fuera del `try` de cada fila | Validación dentro del `try` por fila |
| CP-38 | 422 con mensaje de validación | HTTP 500 | `ValueError` sin manejador | Manejador global que responde 422 |
| CP-39 | 409 por llave duplicada | HTTP 500 | `IntegrityError` sin manejador | Manejador que distingue UNIQUE (409) de otras restricciones (422) |
| CP-40 | `tipo_sociedad` en minúscula se normaliza | HTTP 500 | El esquema aceptaba `a`, pero la base solo permite `A` o `C` | Normalización a mayúscula en el esquema |
| CP-41/42 | `PUT` conserva las restricciones de la creación | HTTP 500 o dato inválido guardado | Al redefinir los campos en `CalificacionUpdate` se perdían sus restricciones | Restricciones repetidas en el modelo de actualización |
| CP-47 | Al ingresar montos desde la pantalla, los factores se calculan | Los factores quedaban en 0 hasta pulsar «Calcular factores» (detectado en la prueba de interfaz) | La pantalla envía `factores: {}` y el servicio solo calculaba cuando el valor era `None` | Se calcula cuando los factores vienen vacíos |

**Dos decisiones de diseño que se respetaron:**
- La única regla de suma del HDU rige las columnas 8 a 19. Se probó una regla adicional («cada factor menor o igual a 1») y se **retiró**, porque contradecía una prueba existente de la EV2 y no es un requisito del HDU.
- Una prueba de la EV2 exigía que el CSV mapeara montos solo de 8 a 19. Se actualizó a 8 a 37, porque codificaba el defecto CP-09.

## 9. Validación de resultados y recomendaciones

**Validación:** los resultados se consideran válidos porque (a) las 118 pruebas pasan, (b) las 17 pruebas de regresión fallan sin la corrección, y (c) la prueba de humo contra la API en ejecución coincide con lo esperado.

| N.º | Recomendación | Motivo | Esfuerzo |
|---|---|---|---|
| R1 | Agregar `corredor_id` al modelo y filtrar por el usuario del token | El HDU exige información local por corredor; hoy el aislamiento depende de desplegar una base por corredor | Medio |
| R2 | Confirmar con nuam si la suma aplica a las columnas 8 a 16 o 8 a 19 | HU-4 y HU-5 dicen «8 al 16»; las pruebas del HDU y el código usan 8 a 19 | Bajo |
| R3 | Ejecutar `pytest` en GitHub Actions en cada push | Hoy las pruebas se corren a mano | Bajo |
| R4 | Limitar intentos de login por usuario y por IP | Reduce el riesgo de fuerza bruta | Bajo |
| R5 | Agregar pruebas de interfaz (por ejemplo Playwright) | El frontend no tiene pruebas automatizadas; HU-9 solo se verifica a mano | Medio |
| R6 | Subir la cobertura de `aws_ext.py` (82%) | Es el módulo menos cubierto | Bajo |
| R7 | Automatizar el despliegue y probarlo con `docker compose` en CI | El despliegue y Docker no se pudieron verificar en esta revisión | Medio |

## 10. Limitaciones conocidas

- El despliegue en AWS (Learner Lab) no respondía el 3-dic-2026; depende de que el laboratorio esté encendido.
- El frontend no tiene pruebas automatizadas.
- La separación entre corredores es por despliegue, no por usuario (R1).
- El rendimiento se midió con 500 registros; no se probó con volúmenes mayores.
