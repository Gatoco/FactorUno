#!/usr/bin/env bash
# Sondas de la demo pública de FactorUno. Uso: bash demo/verify-demo.sh [base]
# Verifica contra el servicio real (por defecto el público) lo que declara docs/demo-t420.md.
set -euo pipefail
B="${1:-https://factoruno.t420.dev/demo}"
SITE="https://factoruno.t420.dev"

code() { curl -s -o /dev/null -w '%{http_code}' "$@"; }
login() {
  curl -s -X POST "$B/api/auth/login" -H 'Content-Type: application/json' \
    -d "{\"usuario\":\"$1\",\"password\":\"$2\"}" \
    | python3 -c 'import sys,json;print(json.load(sys.stdin)["access_token"])'
}
falla() { echo "FAIL $1: $2"; exit 1; }

[ "$(code "$B/")" = 200 ] || falla S4 "$B/ no responde 200"
curl -s "$B/" | grep -q 'src="/demo/assets/' || falla S4 "la SPA no carga sus assets bajo /demo/"
[ "$(code "$B/api/calificaciones")" = 401 ] || falla S3 "sin token no responde 401"
[ "$(code -H 'Authorization: Bearer x' "$B/api/calificaciones")" = 401 ] || falla S3 "token inválido no responde 401"

TA=$(login analista demo-analista)
TC=$(login consulta demo-consulta)

N=$(curl -s "$B/api/calificaciones" -H "Authorization: Bearer $TC" \
  | python3 -c 'import sys,json;print(len(json.load(sys.stdin)))')
[ "$N" = 3 ] || echo "WARN S2: la base tiene $N registros, se esperaban 3 (resembrar con el comando de docs/demo-t420.md)"

[ "$(code -X POST "$B/api/calificaciones" -H "Authorization: Bearer $TC" -H 'Content-Type: application/json' \
  -d '{"ejercicio":2026,"mercado":"ACN","instrumento":"PROBE","fecha_pago":"2026-01-15","secuencia":0,"numero_dividendo":0,"tipo_sociedad":"A"}')" = 403 ] \
  || falla S3 "el rol consulta pudo escribir"

R=$(curl -s -X POST "$B/api/calificaciones" -H "Authorization: Bearer $TA" -H 'Content-Type: application/json' \
  -d '{"ejercicio":2026,"mercado":"ACN","instrumento":"PROBE","fecha_pago":"2026-01-15","secuencia":0,"numero_dividendo":0,"tipo_sociedad":"A"}')
ID=$(echo "$R" | python3 -c 'import sys,json;print(json.load(sys.stdin)["id"])') || falla S3 "el rol analista no pudo escribir"
[ "$(code -X DELETE "$B/api/calificaciones/$ID" -H "Authorization: Bearer $TA")" = 204 ] || falla S3 "el rol analista no pudo borrar"

curl -sI "$B/" | grep -qi '^content-security-policy:' || falla S4 "falta Content-Security-Policy"

if sudo -n docker inspect factoruno-demo-backend >/dev/null 2>&1; then
  [ "$(sudo -n docker inspect factoruno-demo-backend --format '{{json .HostConfig.PortBindings}}')" = '{}' ] \
    || falla S2 "el backend de la demo publica un puerto al host"
fi

P=$(curl -s "$SITE/")
# Here-string en vez de pipe: con `pipefail`, `echo | grep -q` corta por SIGPIPE al encontrar la coincidencia.
grep -q 'factoruno.t420.dev/demo' <<<"$P" || falla S5 "el CTA de la presentación no apunta a /demo/"
if grep -q '100.57.30.193' <<<"$P"; then falla S5 "la presentación todavía publica la IP muerta del lab AWS"; fi

echo OK
