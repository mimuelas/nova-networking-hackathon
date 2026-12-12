/* Punto de entrada de Claude en la versión real. DESACTIVADO en este prototipo.
 *
 * Qué hará Claude:   redactar la explicación del veredicto en lenguaje natural
 *                    y proponer una reescritura del mensaje para quien escribe.
 * Qué NO hará nunca: decidir si pasa o no. El veredicto llega ya calculado por
 *                    js/engine.js y se pasa congelado (Object.freeze). La respuesta de Claude
 *                    solo se pinta como texto; la interfaz ignora cualquier veredicto que diga.
 *
 * Para activarlo (MVP del domingo): un backend mínimo que guarde la clave (nunca en el
 * navegador) y exponga POST /api/explicar {mensaje, veredicto, pruebas} -> {explicacion, reescritura}.
 * Modelo sugerido: claude-sonnet-5-5 (rápido para la demo). Prompt: «Explica este veredicto
 * usando solo estas pruebas. No cambies el veredicto. Propón una reescritura que cumpla lo que falta.»
 */
(function (root) {
  const CLAUDE_ENABLED = false;
  const ENDPOINT = '/api/explicar';

  async function explicar(mensaje, resultado) {
    const frozen = Object.freeze({ verdict: resultado.verdict, reasons: [...resultado.reasons], faltas: [...resultado.faltas] });
    if (!CLAUDE_ENABLED) return { activo: false, explicacion: null, reescritura: null, veredicto: frozen.verdict };
    const r = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mensaje, resultado: frozen }) });
    const j = await r.json();
    return { activo: true, explicacion: String(j.explicacion || ''), reescritura: String(j.reescritura || ''), veredicto: frozen.verdict };
  }
  root.ClaudeHook = { CLAUDE_ENABLED, explicar };
})(window);
