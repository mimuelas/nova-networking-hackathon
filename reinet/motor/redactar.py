"""ReiNet · el primer mensaje, redactado por Claude.

Claude no decide quién sale ni en qué orden: eso es código (sala.py, fuera.py). Aquí solo escribe, con los datos que ya
vienen citados, el mensaje que la persona de la sala mandaría. Devuelve también qué datos ha usado, para poder comprobarlo.

Necesita ANTHROPIC_API_KEY en reinet/.env y el paquete `anthropic` (pip install anthropic). Sin eso: "not connected".
"""
import json
import os

import fuera
import medir

fuera.PROVEEDORES.update({"anthropic": ("ANTHROPIC_API_KEY", "Claude writes the first message from facts already cited")})
MODELO = os.environ.get("REINET_MODELO", "claude-sonnet-5-5")
IDIOMAS = {"es": "Spanish from Spain, informal «tú»", "en": "English"}

SISTEMA = """You write the first message one professional sends to another they have never met, for ReiNet, a networking
product. The sender will read it, edit it and send it themselves; nothing is sent automatically.

You get a JSON with the sender, the recipient, the sender's goal and a list of facts about the recipient, each with its
source. Those facts are everything you know. A message built on a wrong fact embarrasses the sender, so:
- Use only what the JSON says. If a fact is about someone else (the recipient announcing that another person joined their
  company is news about their company, not a new job for them), describe it as it is.
- Open with the one fact that makes this message specific to this person, the most recent and concrete one.
- Say in one sentence why the sender is writing, tied to what the sender does or looks for. Do not invent an offer.
- Say in passing where the sender found them (their public LinkedIn profile or posts), so it is clear how they got to them.
- End with one small, easy question or ask. No meeting link, no pitch.
- Sound like a person: 50 to 90 words, plain sentences, no greeting formulas, no flattery, no emojis, no exclamation
  marks, no bullet points.
If the facts are too thin to write something specific, say so in "aviso" and write the most honest short message you can.

Reply with a JSON object only: {"mensaje": "...", "datos_usados": ["the facts you relied on, quoted from the input"],
"aviso": null or "one sentence"}."""


def mensaje(remitente, destinatario, hechos, objetivo=None, idioma="es", cliente=None):
    """remitente: {nombre, titular, ofrece, busca}; destinatario: {nombre, titular}; hechos: [{dato, fuente, cuando?, url?}]."""
    fuera.cargar_env()
    if idioma not in IDIOMAS:
        raise ValueError("idioma: es o en")
    base = {"modelo": MODELO, "idioma": idioma}
    if not hechos:
        return dict(base, modo="nothing to write from", mensaje=None, nota="No cited facts about this person; enrich the profile first.")
    if cliente is None:
        if not os.environ.get("ANTHROPIC_API_KEY"):
            return dict(base, modo="not connected", mensaje=None, nota="Add ANTHROPIC_API_KEY to reinet/.env.")
        try:
            import anthropic
        except ImportError:
            return dict(base, modo="not connected", mensaje=None, nota="Install the SDK: pip install anthropic")
        cliente = anthropic.Anthropic()
    entrada = {"language": IDIOMAS[idioma], "goal": objetivo, "sender": remitente, "recipient": destinatario, "facts": [{k: v for k, v in h.items() if k != "url"} for h in hechos[:12]]}  # sin el enlace: de su texto no se deduce nada
    r = cliente.beta.messages.create(
        model=MODELO, max_tokens=2000, system=SISTEMA,
        output_config={"effort": "low"}, thinking={"type": "between_tools"},  # texto corto: sin razonar antes, responde en segundos
        betas=["server-side-fallback-2026-07-01"], fallbacks="default",
        messages=[{"role": "user", "content": json.dumps(entrada, ensure_ascii=False)}])
    medir.llamada("claude", (r.usage.input_tokens * medir.TARIFAS["claude_entrada_mtok"] + r.usage.output_tokens * medir.TARIFAS["claude_salida_mtok"]) / 1e6)
    if r.stop_reason == "refusal":
        return dict(base, modo="declined", mensaje=None, nota="The model declined to write this message.")
    texto = "".join(b.text for b in r.content if b.type == "text").strip()
    if texto.startswith("```"):
        texto = texto.strip("`").removeprefix("json").strip()
    try:
        d = json.loads(texto)
    except ValueError:
        d = {"mensaje": texto, "datos_usados": [], "aviso": "The model did not return the expected format."}
    return dict(base, modo="live (claude)", modelo=r.model, mensaje=d.get("mensaje"), datos_usados=d.get("datos_usados") or [],
                aviso=d.get("aviso"), tokens={"entrada": r.usage.input_tokens, "salida": r.usage.output_tokens})


def calentar():
    """Carga el SDK en segundo plano al arrancar. En frío tarda unos 15 s en importarse; así no lo paga la primera petición."""
    import threading

    def _carga():
        try:
            fuera.cargar_env()
            if os.environ.get("ANTHROPIC_API_KEY"):
                import anthropic  # noqa: F401
        except Exception:
            pass
    threading.Thread(target=_carga, daemon=True).start()


def para_perfil(sala, persona, url, objetivo=None, idioma="es", leer=None, cliente=None):
    """De punta a punta: lee el perfil de fuera (cascada) y redacta el mensaje de la persona de la sala para él."""
    import enriquecer
    if persona not in sala.by:
        raise ValueError("persona: un id S-… de la sala")
    f = sala.persona(sala.by[persona])
    r = (leer or enriquecer.perfil)(url)
    pf = r.get("perfil") or {}
    hechos = [{"dato": f"{e.get('puesto')} at {e.get('empresa')}" + ("" if e.get("hasta") else " (current)"), "fuente": "LinkedIn profile"}
              for e in pf.get("experiencia") or [] if e.get("puesto")][:3]
    hechos += [{"dato": f"Posted about {t['tema']} (topic only, the text was not read)", "fuente": t["fuente"], "cuando": t.get("cuando"), "url": t.get("url")} for t in r.get("temas") or []][:4]
    hechos += [{"dato": f"Post: {h['texto']}", "fuente": h["fuente"], "cuando": h.get("cuando"), "url": h.get("url")} for h in (r.get("faceta_humana") or []) + (r.get("senales") or []) if h.get("texto")][:4]
    if pf.get("extracto"):
        hechos.append({"dato": pf["extracto"], "fuente": "public search result"})
    rem = {"nombre": f["nombre"], "a_que_se_dedica": f.get("rol"), "empresa": f.get("empresa"), "ofrece": f["sala"].get("ofrece"), "busca": f["sala"].get("busca")}
    out = mensaje(rem, {"nombre": pf.get("nombre"), "titular": pf.get("titular"), "ciudad": pf.get("ciudad")}, hechos, objetivo, idioma, cliente)
    return dict(out, para=pf.get("nombre"), url=r.get("url"), leido_con=r.get("modo"), hechos=hechos, aviso_datos=fuera.AVISO)
