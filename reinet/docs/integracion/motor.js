// Browser client for the ReiNet data engine running on this machine (python -I reinet/scripts/serve.py --local).
// For prototypes/app: same ids (S-…) as reinet/web/data.js. Local only: there is no token here on purpose.
window.ReiNetMotor = (() => {
  const BASE = window.REINET_MOTOR || 'http://127.0.0.1:8766';
  const TIMEOUT = { buscar_fuera: 30000, enriquecer_perfil: 30000, redactar_mensaje: 30000, anuncios_marca: 60000 };

  async function tool(name, args) {
    let res;
    try {
      res = await fetch(BASE + '/api/tool', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, arguments: args || {} }),
        signal: AbortSignal.timeout(TIMEOUT[name] || 20000),
      });
    } catch (e) {
      throw new Error('The data engine is not running. Start it with: python -I reinet/scripts/serve.py --local');
    }
    const json = await res.json().catch(() => null);
    if (!res.ok || !json || !json.result) throw new Error((json && json.error) || 'The data engine answered ' + res.status);
    return json.result;
  }

  // True when the result carries real data; otherwise show result.nota.
  const isLive = (r) => /^(live|cached)/.test((r && r.modo) || '');
  const up = () => fetch(BASE + '/api/health', { signal: AbortSignal.timeout(3000) }).then((r) => r.ok, () => false);

  return { tool, isLive, up };
})();
