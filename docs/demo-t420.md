# Demo pública de FactorUno

La app real (FastAPI + SQLite + React) corriendo en el ThinkPad t420, servida bajo
`https://factoruno.t420.dev/demo/`, en el mismo origen que la presentación del
proyecto. No depende de AWS: DynamoDB y S3 quedan deshabilitados en este stack.

## Entrar

| Usuario | Contraseña | Rol |
| --- | --- | --- |
| `analista` | `demo-analista` | escritura (crear, editar, borrar, cargar CSV, auditoría) |
| `consulta` | `demo-consulta` | solo lectura |
| `admin` | privada | operación de la demo; no se publica |

La base viene sembrada con el lote `demo/carga-montos-demo.csv` (3 registros) más el
material de `demo/certificados-ejemplo.md`. La demo es de uso libre: sus datos son
descartables y se pueden borrar entre visitas.

## Cómo está armado

| Pieza | Dónde | Detalle |
| --- | --- | --- |
| `factoruno-demo-web` | `127.0.0.1:8105` | nginx (imagen propia) sirve la SPA compilada con `--base=/demo/` y hace de proxy de `/demo/api/` al backend |
| `factoruno-demo-backend` | red interna, `:8000` | FastAPI + SQLite en el volumen `factoruno_demo_db` |
| Ingress del túnel `morris` | `/etc/cloudflared/config.yml` | regla `path: ^/demo(/|$)` → `localhost:8105`, **antes** de la regla de `factoruno.t420.dev` → `:8086` |
| Presentación | `morris-web` `:8086` | sin cambios de imagen; su CTA apunta a `/demo/` |

La base de la API del frontend sale de `import.meta.env.BASE_URL`, así que el mismo
código sirve en `/api` (build normal) y en `/demo/api` (build con `--base=/demo/`).

## Desplegar o reconstruir

Los secretos no se versionan: se pasan por entorno en cada despliegue. Las tres
contraseñas deben ser las publicadas arriba (si cambian, el volumen conserva los
usuarios ya sembrados y las credenciales de la página dejarían de servir).

```bash
cd ~/proyectos/FactorUno
FACTORUNO_SECRET="$(openssl rand -hex 32)" \
FACTORUNO_ADMIN_PASSWORD='<privada>' \
FACTORUNO_ANALISTA_PASSWORD='demo-analista' \
FACTORUNO_CONSULTA_PASSWORD='demo-consulta' \
sudo -E docker compose -f docker-compose.demo.yml up -d --build
```

`FACTORUNO_SECRET` se regenera en cada `up`: los usuarios pueden tener que volver a
entrar, nada más. Un `docker restart` no lo cambia.

## Sembrar los datos de la demo

Una sola vez por volumen, con el token de `admin`:

```bash
B=http://127.0.0.1:8105
T=$(curl -s -X POST $B/demo/api/auth/login -H 'Content-Type: application/json' \
  -d '{"usuario":"admin","password":"<privada>"}' | python3 -c 'import sys,json;print(json.load(sys.stdin)["access_token"])')
curl -s -X POST "$B/demo/api/carga?tipo=montos" -H "Authorization: Bearer $T" \
  -F "archivo=@demo/carga-montos-demo.csv"
```

## Verificar

```bash
bash demo/verify-demo.sh                          # contra el público
bash demo/verify-demo.sh http://127.0.0.1:8105/demo   # contra el contenedor
```

Recorre lo que declara este documento: SPA y assets bajo `/demo/`, 401 sin token, los
dos logins publicados, 3 registros sembrados, escritura prohibida para `consulta`,
escritura y borrado permitidos para `analista` (deja la base como estaba), cabeceras
CSP, backend sin puerto publicado, y que la presentación apunte a `/demo/` sin la IP
muerta del lab AWS. El contrato de la base de la API tiene su propio chequeo:

```bash
node frontend/scripts/check-api-base.mjs   # /api en el build normal, /demo/api con --base=/demo/
```

Comprobaciones sueltas:

```bash
sudo docker ps --filter name=factoruno-demo --format '{{.Names}}\t{{.Status}}\t{{.Ports}}'
curl -s -o /dev/null -w '%{http_code}\n' https://factoruno.t420.dev/demo/
```

El `/` del contenedor responde 404 a propósito: solo se publica `/demo/`.
Si el túnel se reinicia sin la regla, `https://factoruno.t420.dev/demo/` cae en la
presentación estática y devuelve su `index.html`.

## Apagar

```bash
sudo docker compose -f docker-compose.demo.yml down      # conserva el volumen
sudo docker compose -f docker-compose.demo.yml down -v   # borra la base de la demo
```

El servicio tiene `restart: unless-stopped`, así que sobrevive a reinicios del t420.
