"""Regression tests for the defects found and fixed before Evaluation 3 (CP-08 .. CP-44).

Each case was reproduced against the Evaluation 2 code (expected result vs. obtained
result is documented in docs/informe/06-pruebas.md) and is now a permanent guard.
"""
import pytest
from fastapi.testclient import TestClient

from app import db, reglas
from app.main import app

ANALISTA = {"usuario": "analista", "password": "Analista1234!"}
CABECERA_FACTORES = ("ejercicio,mercado,instrumento,fecha,secuencia,numero_dividendo,"
                     "tipo_sociedad,factor_8,factor_9")


@pytest.fixture()
def client(tmp_path, monkeypatch):
    monkeypatch.setattr(db, "DB_PATH", tmp_path / "test_ev3.db")
    # raise_server_exceptions=False: an unhandled error is seen as HTTP 500, as in production.
    with TestClient(app, raise_server_exceptions=False) as c:
        yield c


@pytest.fixture()
def headers(client):
    r = client.post("/api/auth/login", json=ANALISTA)
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def _nueva(**campos):
    base = {"ejercicio": 2024, "mercado": "N", "instrumento": "TEST", "fecha_pago": "2024-01-15",
            "secuencia": 1, "numero_dividendo": 0, "tipo_sociedad": "A", "montos": {}}
    base.update(campos)
    return base


def _crear(client, headers, **campos):
    return client.post("/api/calificaciones", json=_nueva(**campos), headers=headers)


# --- reglas puras -----------------------------------------------------------


def test_cp08_montos_negativos_se_rechazan():
    with pytest.raises(ValueError, match="negativos"):
        reglas.calcular_factores({8: -10, 9: 20})


def test_cp09_montos_20_a_37_generan_factor():
    f = reglas.calcular_factores({8: 50, 9: 50, 20: 25})
    assert f[20] == 0.25


# --- carga CSV --------------------------------------------------------------


def test_cp21_fila_con_suma_mayor_a_uno_no_tumba_la_carga(client, headers):
    csv = "\n".join([CABECERA_FACTORES,
                     "2024,N,MALA,2024-05-10,1,1,A,0.9,0.9",
                     "2024,N,BUENA,2024-05-10,2,1,A,0.4,0.6"]) + "\n"
    r = client.post("/api/carga?tipo=factores", headers=headers,
                    files={"archivo": ("f.csv", csv, "text/csv")})
    assert r.status_code == 200, r.text
    cuerpo = r.json()
    assert cuerpo["insertados"] == 1 and len(cuerpo["errores"]) == 1 and "fila 2" in cuerpo["errores"][0]


# --- contrato HTTP ----------------------------------------------------------


def test_cp38_suma_de_factores_mayor_a_uno_responde_422(client, headers):
    r = _crear(client, headers, factores={"8": 0.7, "9": 0.5})
    assert r.status_code == 422 and "no puede superar 1" in r.json()["detail"]


def test_cp39_llave_duplicada_responde_409(client, headers):
    assert _crear(client, headers).status_code == 201
    assert _crear(client, headers).status_code == 409


def test_cp40_tipo_sociedad_en_minuscula_se_normaliza(client, headers):
    r = _crear(client, headers, tipo_sociedad="a")
    assert r.status_code == 201 and r.json()["tipo_sociedad"] == "A"


def test_cp41_modificar_con_tipo_sociedad_invalido_responde_422(client, headers):
    rid = _crear(client, headers).json()["id"]
    assert client.put(f"/api/calificaciones/{rid}", json={"tipo_sociedad": "Z"},
                      headers=headers).status_code == 422


@pytest.mark.parametrize("campo,valor", [("ejercicio", 1999), ("mercado", "ABCD"),
                                         ("origen", "otro"), ("secuencia", -1)])
def test_cp42_modificar_conserva_las_restricciones_de_la_creacion(client, headers, campo, valor):
    rid = _crear(client, headers).json()["id"]
    assert client.put(f"/api/calificaciones/{rid}", json={campo: valor},
                      headers=headers).status_code == 422


@pytest.mark.parametrize("payload", [
    {"montos": {"8": -5}},        # monto negativo
    {"montos": {"7": 1}},         # columna fuera de 8..37
    {"montos": {"38": 1}},
    {"factores": {"8": -0.1}},    # factor negativo
])
def test_cp43_montos_y_factores_fuera_de_rango_responden_422(client, headers, payload):
    assert _crear(client, headers, **payload).status_code == 422


def test_cp44_montos_20_a_37_se_guardan_y_generan_factor(client, headers):
    r = _crear(client, headers, montos={"8": 50, "9": 50, "20": 25})
    assert r.status_code == 201, r.text
    d = r.json()
    assert d["montos"]["20"] == 25 and d["factores"]["20"] == 0.25


# --- cobertura adicional de requisitos del HDU --------------------------------


def test_cp45_fuente_distingue_ingreso_manual_y_por_archivo(client, headers):
    assert _crear(client, headers).json()["fuente"] == "manual"
    csv = ("ejercicio,mercado,instrumento,fecha,secuencia,numero_dividendo,tipo_sociedad,monto_8\n"
           "2024,N,DESDE_CSV,2024-01-15,5,0,A,10\n")
    r = client.post("/api/carga?tipo=montos", headers=headers,
                    files={"archivo": ("m.csv", csv, "text/csv")})
    assert r.status_code == 200, r.text
    filas = {c["instrumento"]: c["fuente"] for c in client.get("/api/calificaciones", headers=headers).json()}
    assert filas == {"TEST": "manual", "DESDE_CSV": "archivo"}


def test_cp46_csv_sin_encabezados_responde_400(client, headers):
    r = client.post("/api/carga?tipo=montos", headers=headers,
                    files={"archivo": ("vacio.csv", "", "text/csv")})
    assert r.status_code == 400


def test_cp47_factores_vacios_con_montos_se_calculan_al_crear(client, headers):
    # El frontend envia factores={} al crear; debe calcularse igual que si faltara.
    r = _crear(client, headers, montos={"8": 60, "9": 40}, factores={})
    assert r.status_code == 201, r.text
    f = r.json()["factores"]
    assert (f["8"], f["9"]) == (0.6, 0.4)
