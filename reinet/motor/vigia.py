"""ReiNet · el vigía: el agente que sigue trabajando cuando cierras la app.

No está encendido 24/7. Lo despierta una tarea programada (cron, el Programador de tareas de Windows o un Worker con
cron trigger), mira qué ha cambiado desde la última vez para cada persona suscrita y solo escribe si hay algo nuevo:
- alguien nuevo que encaja con lo que busca (mismo motor determinista que la web);
- un evento de Luma en los próximos días que encaja con sus temas;
- una persona de su lista que acaba de publicar algo (excusa natural para escribirle), con el gancho ya preparado.

Cada novedad lleva su motivo y su fuente. El correo es un borrador en out/vigia/ y solo se envía con --enviar y un SMTP
configurado en el entorno (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM). El estado (suscripciones y lo ya
avisado) vive en out/vigia/, fuera de git: lleva emails.
"""
import html
import json
import os
import smtplib
from datetime import datetime, timedelta, timezone
from email.message import EmailMessage
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "out" / "vigia"
TOPE = 5          # novedades por correo: más es ruido
POST_DIAS = 14    # un post de un contacto cuenta como novedad si tiene menos de esto
EVENTO_DIAS = 10  # eventos de Luma en esta ventana


# El motor de eventos escribe en español (el dataset lo está); el correo de la demo va en inglés, como la web.
_EN = [("Encaja con lo que buscas: ", "Matches what you look for: "), ("IA y producto", "AI and product"),
       ("emprender y startups", "building startups"), ("visibilidad", "visibility"), ("deporte", "sport"),
       ("cultura", "culture"), ("conocer gente en tu ciudad", "meeting people in your city")]


def _en(t):
    for a, b in _EN:
        t = t.replace(a, b)
    return t


def _hace(t):
    """«2 días» → «2 days» (LinkedIn en español da la antigüedad así)."""
    for a, b in (("hora", "hour"), ("día", "day"), ("dia", "day"), ("semana", "week"), ("mes", "month"), ("año", "year")):
        if a in (t or ""):
            n = (t.split() or ["1"])[0]
            return f"{n} {b}{'' if n == '1' else 's'}"
    return t


def _now():
    return datetime.now(timezone.utc)


def _read(p, d):
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else d


def _write(p, d):
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")


class Vigia:
    def __init__(self, motor, sala, social, out=OUT):
        self.M, self.S, self.X, self.out = motor, sala, social, Path(out)
        self.f_subs, self.f_estado = self.out / "suscripciones.json", self.out / "estado.json"

    # ---------- suscripción ----------
    def suscribir(self, persona, email, objetivo=None, frecuencia="daily"):
        if persona not in self.S.by:
            raise ValueError(f"Persona desconocida en la sala: {persona}")
        if "@" not in (email or ""):
            raise ValueError("Falta un email válido")
        if objetivo and objetivo not in ("contratar", "vender", "socio", "inversion"):
            raise ValueError("objetivo: contratar, vender, socio o inversion")
        subs = _read(self.f_subs, {})
        subs[persona] = {"email": email, "objetivo": objetivo, "frecuencia": frecuencia, "desde": _now().isoformat(timespec="seconds")}
        _write(self.f_subs, subs)
        return {"persona": persona, "objetivo": objetivo, "frecuencia": frecuencia, "estado": "watching",
                "cron": "0 8 * * *" if frecuencia == "daily" else "0 * * * *",
                "nota": "You'll only get an email when there is something new. Reply STOP to any email to switch it off."}

    def baja(self, persona):
        subs = _read(self.f_subs, {})
        sub = subs.pop(persona, None)
        _write(self.f_subs, subs)
        return {"persona": persona, "estado": "stopped" if sub else "was not subscribed"}

    def suscripciones(self):
        return _read(self.f_subs, {})

    # ---------- qué hay ahora ----------
    def candidatas(self, k, objetivo=None, ahora=None):
        """Todo lo que hoy merecería un aviso, con id estable. Determinista."""
        ahora = ahora or _now()
        a = self.S.by[k]
        out = []
        for c in self.S.en_sala(k, objetivo=objetivo) if not self.S.es_jurado(a) else []:
            if c.get("debil"):
                continue
            p = c["persona"]
            out.append({"id": f"match:{p['id']}", "tipo": "match", "titulo": f"{p['nombre']} fits what you're looking for",
                        "por_que": c["por_que"], "fuente": "ReiNet engine", "persona": p["id"], "peso": c["score"],
                        "mensaje": self.S.mensaje(k, c)})
            r = self.X.analizar(p["id"])
            g, ultimo = r.get("gancho"), [x for x in self.X.items_sala(p["id"]) if x["dias"] is not None and x["dias"] <= POST_DIAS]
            if g and ultimo and g.get("fuente") == "LinkedIn post":
                out.append({"id": f"post:{p['id']}:{g['cuando']}", "tipo": "post", "titulo": f"{p['nombre']} just posted ({_hace(g['cuando'])} ago)",
                            "por_que": g["texto"], "fuente": "LinkedIn post", "url": g.get("url"), "persona": p["id"], "peso": c["score"] + 1,
                            "mensaje": f"Hi {p['nombre'].split()[0]}, {g['texto'][0].lower()}{g['texto'][1:]} Would love to swap notes."})
        # Eventos de Luma: mismo cruce de temas que la web, solo los que aún no han pasado.
        self.M.prep[k] = {"temas": [self.S.temas_evento(k)], "cargo": a.get("titular") or "", "ciudad": "Madrid"}
        try:
            evs = self.M.eventos(k)
        finally:
            self.M.prep.pop(k, None)
        for c in evs:
            e = c.get("evento") or {}
            ini = e.get("inicio")
            try:
                t = datetime.fromisoformat(ini.replace("Z", "+00:00")) if ini else None
            except ValueError:
                t = None
            if not t or not (ahora <= t <= ahora + timedelta(days=EVENTO_DIAS)):
                continue
            out.append({"id": f"evento:{e.get('url') or e.get('nombre')}", "tipo": "event", "titulo": e.get("nombre"),
                        "por_que": _en((c.get("motivos") or [{}])[0].get("texto") or "A real event in Madrid this week"), "fuente": f"Luma, checked {self.M.luma['consultado']}", "url": e.get("url"),
                        "cuando": ini, "peso": c.get("score", 1)})
        out.sort(key=lambda x: (-x["peso"], x["id"]))
        return out

    # ---------- qué es nuevo ----------
    def revisar(self, k, ahora=None, marcar=False, simular=0):
        """Novedades desde el último aviso. marcar=True las da por avisadas. simular=N finge que las N primeras no se habían visto."""
        sub = self.suscripciones().get(k) or {}
        estado = _read(self.f_estado, {})
        vistos = set((estado.get(k) or {}).get("vistos") or [])
        cand = self.candidatas(k, sub.get("objetivo"), ahora)
        if simular:
            vistos = (vistos | {c["id"] for c in cand}) - {c["id"] for c in cand[:simular]}
        nuevas = [c for c in cand if c["id"] not in vistos][:TOPE]
        primera = k not in estado
        if marcar:  # todo lo que hay hoy queda visto: el siguiente aviso solo saldrá si cambia algo
            estado[k] = {"vistos": sorted(vistos | {c["id"] for c in cand}), "ultima": (ahora or _now()).isoformat(timespec="seconds")}
            _write(self.f_estado, estado)
        return {"persona": k, "primera_vez": primera, "novedades": nuevas, "total_vigiladas": len(cand),
                "accion": "email" if nuevas else "nothing new, no email"}

    # ---------- el correo ----------
    def correo(self, k, rev, email=None):
        nombre = self.S.by[k]["nombre"].split()[0]
        n = len(rev["novedades"])
        asunto = f"ReiNet · {n} new reason{'s' if n != 1 else ''} to reach out today"
        filas_t, filas_h = [], []
        ico = {"match": "Person", "post": "Just posted", "event": "Event"}
        for c in rev["novedades"]:
            filas_t.append(f"- [{ico[c['tipo']]}] {c['titulo']}\n  Why: {c['por_que']}\n  Source: {c['fuente']}"
                           + (f" {c['url']}" if c.get("url") else "") + (f"\n  Draft: {c['mensaje']}" if c.get("mensaje") else ""))
            src = html.escape(c["fuente"]) + (f' · <a href="{html.escape(c["url"])}">open</a>' if c.get("url") else "")
            draft = f'<p style="margin:6px 0 0;padding:8px;background:#f4f4f2;border-radius:6px">{html.escape(c["mensaje"])}</p>' if c.get("mensaje") else ""
            filas_h.append(f'<tr><td style="padding:14px 0;border-top:1px solid #e6e6e3"><small style="color:#e8590c;font-weight:600">{ico[c["tipo"]].upper()}</small>'
                           f'<div style="font-weight:600;margin:2px 0">{html.escape(c["titulo"])}</div><div>{html.escape(c["por_que"])}</div>'
                           f'<small style="color:#777">{src}</small>{draft}</td></tr>')
        pie = "You get this because you switched on ReiNet's watcher. Reply STOP and it stops. Every reason has its source; ReiNet never writes to anyone for you."
        texto = f"Hi {nombre},\n\nWhile you were away, ReiNet found this:\n\n" + "\n\n".join(filas_t) + f"\n\n{pie}\n"
        cuerpo = (f'<div style="font-family:system-ui,sans-serif;max-width:560px;margin:auto;color:#1b1b1b"><p style="font-weight:700;font-size:18px">'
                  f'<span style="color:#e8590c">●</span> ReiNet</p><p>Hi {html.escape(nombre)}, while you were away ReiNet found this:</p>'
                  f'<table style="width:100%;border-collapse:collapse">{"".join(filas_h)}</table><p style="color:#777;font-size:12px">{html.escape(pie)}</p></div>')
        msg = EmailMessage()
        msg["Subject"], msg["To"], msg["From"] = asunto, email or "you@example.com", os.environ.get("SMTP_FROM", "ReiNet <watcher@reinet.local>")
        msg.set_content(texto)
        msg.add_alternative(cuerpo, subtype="html")
        return msg

    def guardar(self, k, msg):
        stamp = _now().strftime("%Y%m%d-%H%M%S-%f")
        self.out.mkdir(parents=True, exist_ok=True)
        p = self.out / f"{k}_{stamp}.eml"
        p.write_bytes(bytes(msg))
        h = self.out / f"{k}_{stamp}.html"
        h.write_text(msg.get_body(("html",)).get_content(), encoding="utf-8")
        return {"eml": str(p), "html": str(h)}

    @staticmethod
    def enviar(msg):
        host = os.environ.get("SMTP_HOST")
        if not host:
            raise RuntimeError("Sin SMTP_HOST: el correo queda como borrador en out/vigia/")
        with smtplib.SMTP(host, int(os.environ.get("SMTP_PORT", "587")), timeout=30) as s:
            s.starttls()
            if os.environ.get("SMTP_USER"):
                s.login(os.environ["SMTP_USER"], os.environ.get("SMTP_PASS", ""))
            s.send_message(msg)

    def ronda(self, enviar=False, simular=0, ahora=None):
        """Lo que hace cada despertar del cron: todas las suscripciones, un correo como mucho por persona."""
        res = []
        for k, sub in self.suscripciones().items():
            if k not in self.S.by:
                continue
            rev = self.revisar(k, ahora=ahora, marcar=True, simular=simular)
            fila = {"persona": k, "novedades": len(rev["novedades"]), "accion": rev["accion"]}
            if rev["novedades"]:
                msg = self.correo(k, rev, sub["email"])
                fila.update(self.guardar(k, msg))
                if enviar:
                    self.enviar(msg)
                    fila["enviado"] = True
            res.append(fila)
        return res
