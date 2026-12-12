"""ReiNet · cuánto cuesta y cuánto tarda una petición: llamadas por proveedor, aciertos de caché, milisegundos y dólares.

Solo se estima el coste donde hay una tarifa leída: Claude por tokens y la biblioteca de anuncios de Apify por anuncio.
Firecrawl y Unipile cuentan llamadas, no dólares: su precio depende del plan y no se ha comprobado.
Un contador para todo el proceso: vale para una demo con una persona delante, no para medir peticiones simultáneas.
"""
import threading
import time

TARIFAS = {"claude_entrada_mtok": 2.0, "claude_salida_mtok": 10.0,  # claude-sonnet-5-5, dólares por millón de tokens
           "apify_anuncio": 3.40 / 1000,                           # apify/facebook-ads-scraper, por anuncio
           "apify_perfil": 4.0 / 1000, "apify_post": 2.0 / 1000}   # harvestapi: perfil y post de LinkedIn (leído el 12/12/2026)
_L = threading.Lock()
_E = {"t0": time.perf_counter(), "llamadas": {}, "cache": 0, "usd": 0.0}


def inicio():
    with _L:
        _E.update(t0=time.perf_counter(), llamadas={}, cache=0, usd=0.0)


def llamada(proveedor, usd=0.0):
    with _L:
        _E["llamadas"][proveedor] = _E["llamadas"].get(proveedor, 0) + 1
        _E["usd"] += usd


def cache():
    with _L:
        _E["cache"] += 1


def meta():
    with _L:
        return {"llamadas": dict(_E["llamadas"]), "cache_hits": _E["cache"], "ms": round((time.perf_counter() - _E["t0"]) * 1000),
                "coste_est_usd": round(_E["usd"], 4), "coste_nota": "Claude and Apify ads only; search and LinkedIn reads are counted, not priced"}
