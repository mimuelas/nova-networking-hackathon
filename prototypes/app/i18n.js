// Interface language: Spanish (the source) or English.
// Which one: ?lang=en|es in the address (kept for next time), else the choice made in Settings or on the start
// screen, else the phone's language (iOS passes it to Safari): Spanish for es/ca/eu/gl, English for anything else.
// How: the app keeps writing Spanish; in English this layer translates what lands on screen (text, placeholders,
// aria-labels, titles) from the dictionary in en.js, exact strings first and then patterns with {0}, {1}… for
// the parts that carry a name or a number. Strings it does not know stay as they are.
// Loaded before every other script.
var REINET_LOCALE = "es-ES";
window.ReiNetI18n = (() => {
  const KEY = "uiLang"; // not "reinet…": «Reiniciar la demo» wipes those and must keep the language
  const asked = new URLSearchParams(location.search).get("lang");
  if (asked === "en" || asked === "es") { try { localStorage.setItem(KEY, asked); } catch {} }
  // once kept, the parameter leaves the address: a later switch in the sheet must not be undone by it on reload
  if (asked) { const u = new URL(location.href); u.searchParams.delete("lang"); history.replaceState(history.state, "", u); }
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch {}
  const phone = (navigator.languages && navigator.languages[0]) || navigator.language || "es";
  const lang = saved === "en" || saved === "es" ? saved : /^(es|ca|eu|gl)\b/i.test(phone) ? "es" : "en";
  REINET_LOCALE = lang === "en" ? "en-GB" : "es-ES";
  document.documentElement.lang = lang;
  const set = (l) => { try { localStorage.setItem(KEY, l); } catch {} location.reload(); };

  const exact = new Map(), patterns = [];
  const norm = (s) => s.replace(/\s+/g, " ").trim();
  if (lang === "en") {
    const dict = window.REINET_EN || {};
    for (const [es, en] of Object.entries(dict)) {
      if (!en) continue;
      const k = norm(es);
      if (!/\{\d+\}/.test(k)) { exact.set(k, en); continue; }
      const src = k.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\\?\{(\d+)\\?\}/g, "{$1}");
      const order = [];
      const re = new RegExp(`^${src.replace(/\{(\d+)\}/g, (_, n) => { order.push(+n); return "(.+?)"; })}$`, "s");
      const weight = k.replace(/\{\d+\}/g, "").trim().length;
      if (weight >= 4) patterns.push({ re, order, en, weight }); // a pattern with almost no words would match anything
    }
    patterns.sort((a, b) => b.weight - a.weight); // the most specific pattern wins
  }
  const memo = new Map();
  // a filled-in part: known as it is, or as a comma list of known words («IA y producto, deporte»); else left alone
  const word = (v) => exact.get(norm(v)) || null;
  const part = (v) => word(v) || (v.includes(", ") && v.split(", ").every(word) ? v.split(", ").map(word).join(", ") : v);
  // one string, as it shows: exact, else a pattern whose captured parts are translated too when known
  function tr(s) {
    if (lang !== "en" || !s) return s;
    const core = norm(s);
    if (!core) return s;
    let out = memo.get(core);
    if (out === undefined) {
      out = exact.get(core) || null;
      if (!out) { const n = /^(\d+) de (\d+)$/.exec(core); if (n) out = `${n[1]} of ${n[2]}`; } // «1 de 5»: too short for a pattern
      if (!out) for (const p of patterns) {
        const m = p.re.exec(core);
        if (!m) continue;
        const parts = {};
        p.order.forEach((n, i) => { parts[n] = part(m[i + 1]); });
        out = p.en.replace(/\{(\d+)\}/g, (_, n) => (parts[n] ?? ""));
        break;
      }
      memo.set(core, out);
    }
    if (!out) return s;
    const lead = s.match(/^\s*/)[0], trail = s.match(/\s*$/)[0];
    return lead + out + trail;
  }

  if (lang === "en") {
    const ATTRS = ["placeholder", "aria-label", "title", "alt"];
    // attributes are translated everywhere but script/style and [data-no-i18n]; text also leaves alone what people type
    const skip = (el) => el && el.closest && el.closest("script, style, [data-no-i18n]");
    const skipText = (el) => el && el.closest && el.closest("textarea, script, style, [contenteditable], [data-no-i18n]");
    const doText = (n) => { if (skipText(n.parentElement)) return; const v = tr(n.data); if (v !== n.data) n.data = v; };
    const doAttrs = (el) => { for (const a of ATTRS) { const v = el.getAttribute(a); if (v) { const t = tr(v); if (t !== v) el.setAttribute(a, t); } } };
    const walk = (root) => {
      if (root.nodeType === 3) return doText(root);
      if (root.nodeType !== 1 || skip(root)) return;
      doAttrs(root);
      const it = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
      for (let n = it.nextNode(); n; n = it.nextNode()) {
        if (n.nodeType === 3) doText(n);
        else if (!skip(n)) doAttrs(n);
      }
    };
    new MutationObserver((muts) => {
      for (const m of muts) {
        if (m.type === "characterData") doText(m.target);
        else if (m.type === "attributes") { if (!skip(m.target)) doAttrs(m.target); }
        else m.addedNodes.forEach(walk);
      }
    }).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    document.addEventListener("DOMContentLoaded", () => walk(document.body));
    if (document.body) walk(document.body);
  }

  return { lang, set, t: tr };
})();
// for strings the app animates letter by letter (they must be translated before they are typed)
window.T = (s) => window.ReiNetI18n.t(s);
