<div align="center">

# Mantenedor de Calificaciones Tributarias

**FactorUno** — registra los montos que un corredor de bolsa recibe de sus empresas<br>
y los convierte en **factores de calificación tributaria**, con historial completo y trazable.

Proyecto del ramo **Proyecto Integrado** (INACAP 2026), inspirado en un requerimiento real de **nuam**,<br>
el holding que une las bolsas de Santiago, Lima y Colombia.

[![Python](https://img.shields.io/badge/Python-3.13-3776AB?logo=python&logoColor=white&style=for-the-badge)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.141-009688?logo=fastapi&logoColor=white&style=for-the-badge)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black&style=for-the-badge)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white&style=for-the-badge)](https://vitejs.dev/)
[![SQLite](https://img.shields.io/badge/SQLite-3-003B57?logo=sqlite&logoColor=white&style=for-the-badge)](https://www.sqlite.org/)
[![Docker](https://img.shields.io/badge/Docker-29-2496ED?logo=docker&logoColor=white&style=for-the-badge)](https://www.docker.com/)

[![Sitio](https://img.shields.io/badge/sitio-factoruno.t420.dev-00c853?style=for-the-badge)](https://factoruno.t420.dev)
[![Pruebas](https://img.shields.io/badge/pruebas-118%20✓-2ea44f?style=for-the-badge)](#pruebas)
[![Cobertura](https://img.shields.io/badge/cobertura-95%25-2ea44f?style=for-the-badge)](#pruebas)

</div>

---

## Cómo funciona

Del documento del SII al log de auditoría — cada monto se ingresa una vez y termina como factor trazable:

```text
   SII · DJ 1948  ─┐
   Certificados   ─┼──▶  Ingreso  ──▶  Cálculo  ──▶  Mantenedor  ──▶  Auditoría
   Archivos       ─┘     manual · CSV  8.º decimal   grilla           log
```

## Stack tecnológico

| Capa | Tecnología | Rol |
|------|-----------|-----|
| Frontend | React + Vite | Grilla, formularios y carga de archivos |
| Backend | Python + FastAPI | API REST y reglas de negocio |
| Proxy | nginx | Sirve la interfaz y reenvía `/api` |
| Base de datos | SQLite | Calificaciones, montos, factores, auditoría y usuarios |
| Nube | AWS EC2 · DynamoDB · S3 | Despliegue, espejo de auditoría y exportes |
| Deploy | Docker / Compose | Ambiente reproducible |

## Características

- **Mantenedor en grilla** — filtros por mercado, origen y período comercial.
- **Doble vía de ingreso** — la carga manual de los 29 campos de montos o un CSV con vista previa.
- **Cálculo trazable** — `factor = monto ÷ suma de las columnas 8 a 19`, redondeado al 8.º decimal; la suma de los factores 8–19 nunca supera 1.
- **Carga masiva tolerante** — guarda las filas válidas y reporta cada fila con error y su motivo.
- **Llave de negocio única** — la misma calificación no se puede guardar dos veces.
- **Roles** — `admin`, `analista` (lee y escribe) y `consulta` (solo lee).
- **Auditoría completa** — cada ingreso, modificación, eliminación y carga queda registrada con usuario y fecha.

## Arquitectura

Navegador (React) → nginx → API FastAPI → SQLite. En AWS, la auditoría se replica en DynamoDB y los exportes van a S3.
Un solo `docker compose up` levanta el sistema completo:

```text
┌─────────────────────── Docker Compose ───────────────────────┐
│                                                              │
│   ┌────────────────┐    REST     ┌────────────────┐          │
│   │    Frontend    │ ─────────▶  │    Backend     │          │
│   │  React + Vite  │             │ Python+FastAPI │          │
│   └────────────────┘             └───────┬────────┘          │
│                                          │                   │
│                                  ┌───────▼────────┐          │
│                                  │     SQLite     │          │
│                                  └────────────────┘          │
└──────────────────────────────────────────────────────────────┘
```

## Ejecución

### Con Docker (recomendado)

```bash
cp .env.example .env    # completar la configuración (ver el archivo)
docker compose up --build
```

Abrir [http://localhost:5173](http://localhost:5173). La API queda en `http://localhost:8001/api`.

### Sin Docker

Backend:

```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --port 8000
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

## Demo pública

La app está desplegada y abierta en [factoruno.t420.dev/demo](https://factoruno.t420.dev/demo/)
(usuario `analista` / `demo-analista` para escribir, `consulta` / `demo-consulta` para
solo lectura). Cómo está armada, cómo se reconstruye y cómo se siembra su base:
[docs/demo-t420.md](docs/demo-t420.md).

## Seguridad

| Control | Implementación |
|---|---|
| Autenticación | JWT HS256 que vence en 8 h; la app no arranca sin `FACTORUNO_SECRET` |
| Contraseñas | bcrypt con sal |
| Autorización | Cada endpoint revisa el rol del token |
| Entrada | Validación con Pydantic (tipo, rango y largo) |
| Inyección SQL | Consultas parametrizadas, sin concatenar valores |
| Navegador | CORS restringido, CSP y cabeceras de seguridad en nginx |

Detalle en [docs/seguridad](docs/seguridad/).

## Estructura

```text
factoruno/
├── backend/                 API FastAPI, reglas de negocio y datos
│   ├── app/                 rutas, modelos y lógica
│   └── tests/               pruebas automatizadas
├── frontend/                interfaz React + Vite
│   └── src/                 grilla, formularios, carga CSV
├── docs/                    seguridad, ayuda y demo pública
├── docker-compose.yml       ambiente reproducible
└── README.md
```

## Pruebas

```bash
cd backend
.venv/bin/python -m pytest tests -q --cov=app
```

**118 pruebas** (unitarias, integrales y de rendimiento), todas exitosas, con **95%** de cobertura de `app/`.
Incluyen 17 pruebas de regresión: cada una falla con el código anterior a su corrección y pasa con el actual.

## Licencia

Proyecto académico — ramo Proyecto Integrado, INACAP 2026.

---

<div align="center">
<sub><strong>FactorUno</strong> · Proyecto Integrado · INACAP 2026<br>
Una sola fuente de verdad tributaria</sub>
</div>
