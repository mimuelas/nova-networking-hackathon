/* ReiNet · interfaz. Las tarjetas y sus motivos vienen ya decididos por motor/motor.py (data.js).
   Dirección visual: señalética de transporte. Cada baraja es una línea; cada tarjeta, el trayecto de ti a esa persona. */
(function () {
  const D = window.REINET;
  const app = document.getElementById('app');
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const LEMA = 'MCP habla con MCP, agente con agente; al final, humano con humano.';

  // ---------- iconos (SVG propios, trazo 1.75) ----------
  const P = {
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    at: '<circle cx="12" cy="12" r="4"/><path d="M16 12v1.5a2.5 2.5 0 0 0 5 0V12a9 9 0 1 0-3.5 7.1"/>',
    in: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
    web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
    pen: '<path d="M4 20h4L19 9l-4-4L4 16v4ZM13.5 6.5l4 4"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    send: '<path d="M4 12h13M12 5l7 7-7 7"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  };
  const ic = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;

  // ---------- fuentes ----------
  const SRC = { dataset: ['ds', 'dataset'], luma: ['lu', 'Luma · real'], 'perfil público': ['pub', 'perfil público'], preparado: ['prep', 'preparado'], ejemplo: ['prep', 'ejemplo'], ficticio: ['prep', 'ficticio'] };
  const tag = (f) => { const [c, l] = SRC[f] || ['prep', f]; return `<span class="tag ${c}">${esc(l)}</span>`; };
  const HF = { 'bio BuilderBase': 'BuilderBase', 'web propia': 'su web', GitHub: 'GitHub', prensa: 'prensa', 'web de la empresa': 'empresa', 'otra web': 'web' };
  const srcTag = (h) => { const l = HF[h.fuente] || h.fuente || 'fuente'; return h.url ? `<a class="tag pub" href="${esc(h.url)}" target="_blank" rel="noopener">${esc(l)}</a>` : `<span class="tag pub">${esc(l)}</span>`; };

  // ---------- líneas (barajas) ----------
  const DECKS = {
    reactivar: { label: 'Reactivar', k: 'R', c: '#E8590C', desc: 'Gente que ya conoces y con la que no hablas hace tiempo. Solo sale si hay un motivo para escribir hoy.' },
    conocer: { label: 'Conocer', k: 'C', c: '#1D4ED8', desc: 'Quién está dentro de tu empresa objetivo y quién te lo puede presentar.' },
    rutas: { label: 'Rutas', k: 'T', c: '#0A8754', desc: 'Gente que ya hizo el camino que quieres, parada a parada.' },
    eventos: { label: 'Eventos', k: 'E', c: '#B5179E', desc: `Eventos reales de Luma en Madrid, consultados el ${D.luma.consultado}.` },
    ficha: { label: 'Tu ficha', k: 'Tú', c: '#0B1F3A', desc: 'Lo que hay público de ti, cada dato con su fuente. Es lo que ReiNet usa para recomendarte.' },
    sala: { label: 'En la sala', k: 'S', c: '#E8590C', desc: 'Gente que está hoy en el hackathon y con la que te conviene hablar, con el motivo.' },
    jurado: { label: 'Jurado', k: 'J', c: '#6D28D9', desc: 'Qué le importa a cada miembro del jurado y qué tienes en común con él.' },
  };
  const B = (D.feeds.EMPRESA || {}).busquedas || {};
  const BC = { recruiter: ['#0B1F3A', 'R'], freelance: ['#00838F', 'F'], ponentes: ['#6D28D9', 'P'] };
  Object.entries(B).forEach(([k, b]) => (DECKS[k] = { label: b.quien, k: BC[k][1], c: BC[k][0], desc: `Búsqueda de ejemplo: «${b.consulta}»${b.ciudad ? ' en ' + b.ciudad : ''}. Perfiles del dataset, con cómo prefieren que les escriban.` }));

  const initials = (n) => (n || '?').split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  const hue = (s) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360; return `hsl(${h} 42% 38%)`; };
  const roundel = (txt, color, cls = '') => `<span class="rd ${cls}" style="--c:${color}">${esc(txt)}</span>`;
  function toast(t) { const el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); el.textContent = t; app.appendChild(el); setTimeout(() => el.remove(), 1900); }

  // ---------- panel lateral (escritorio): QR + cifras, como un panel de salidas ----------
  const url = window.REINET_URL || location.href;
  const C = D.cifras;
  let qr = '';
  try { qr = MiniQR.svg(url); } catch (e) { qr = '<div class="qrerr">URL demasiado larga para el QR</div>'; }
  document.getElementById('side').innerHTML = `
    <div class="mark"><span class="dot"></span>ReiNet</div>
    <p class="lema">${LEMA}</p>
    <div class="qrbox"><div class="qr">${qr}</div><div><b>Escanea y elige quién eres</b><span class="url">${esc(url)}</span></div></div>
    <div class="board">
      <div class="row"><b>${C.mas_de_un_ano}<i>/${C.relaciones}</i></b><span>relaciones llevan más de un año sin hablarse</span></div>
      <div class="row"><b>${C.canal_antiguos_companeros}<i>vs ${C.canal_linkedin}</i></b><span>el canal que más ayuda: antiguos compañeros frente a LinkedIn (P6)</span></div>
      <div class="row"><b>${C.hoy.con_alguien}<i>/${C.buscan}</i></b><span>de los que buscan trabajo tienen a alguien dentro hoy de una empresa que quieren (${C.alguna_vez.con_alguien} si cuenta haber trabajado ahí)</span></div>
      <div class="row"><b>${C.hoy.directo}<i>+${C.hoy.dos_saltos}</i></b><span>le conocen directamente, y a dos saltos</span></div>
    </div>
    <p class="foot">Cifras recalculadas por <code>motor.cifras()</code> sobre el kit del hackathon (respuestas simuladas).</p>`;

  // ---------- inicio ----------
  function home() {
    const jur = D.prep.filter((p) => p.grupo === 'jurado');
    const eq = D.prep.filter((p) => p.grupo === 'equipo');
    const who = (p, sub, av) => `<button class="who" data-id="${p.id}">${av || `<span class="av" style="--c:${hue(p.id)}">${esc(initials(p.nombre))}</span>`}<span class="wt"><b>${esc(p.nombre)}</b><small>${esc(sub)}</small></span>${ic('send', 'go')}</button>`;
    app.innerHTML = `<div class="screen home">
      <header class="hero">
        <div class="mark"><span class="dot"></span>ReiNet</div>
        <h1>A quién escribir hoy, y por qué.</h1>
        <p>Un MCP que se conecta a lo que ya usas, recoge lo tuyo y te da resultados nuevos. No sustituye a tus plataformas: las complementa.</p>
      </header>
      <section class="sec sala"><h2>¿Estás en el hackathon? Busca tu nombre</h2>
        <p class="hint">${D.sala.length} personas de la sala, enriquecidas con lo que publican. Cada dato lleva su fuente.</p>
        <label class="search">${ic('search')}<input id="qs" placeholder="Tu nombre o tu equipo" autocomplete="off"></label>
        <div id="slist"></div>
      </section>
      <div class="sign">${LEMA}</div>
      <div class="net" aria-label="Cómo encaja ReiNet con lo que ya usas">
        <div class="nrow">${roundel('S', '#475569')}<span><b>Shakers</b> te da proyectos dentro de su marketplace</span></div>
        <div class="nrow">${roundel('N', '#475569')}<span><b>Nova</b> da candidatos a los recruiters</span></div>
        <div class="nrow hub">${roundel('Rn', '#E8590C', 'big')}<span><b>ReiNet</b> lee de los dos y suma personas, eventos y contactos que reactivar, en todas partes</span></div>
      </div>
      <section class="sec"><h2>O prueba con una persona simulada del dataset</h2>
        <label class="search">${ic('search')}<input id="q" placeholder="Nombre, rol, ciudad o R0xx" autocomplete="off"></label>
        <div id="list"></div>
        <p class="hint">${D.selector.length} personas que buscan trabajo, simuladas por la organización del hackathon.</p>
      </section>
      <section class="sec biz"><h2>¿Buscas perfiles?</h2>
        ${who({ id: 'EMPRESA', nombre: 'Empresa, recruiter u organizador' }, 'Encuentra perfiles con su motivo y cómo escribirles', roundel('Rn', '#0B1F3A', 'av'))}
      </section>
      <footer class="note">Jurado: solo datos profesionales públicos, cada uno con su fuente.</footer>
    </div>`;
    const list = app.querySelector('#list');
    const n = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const render = (q) => {
      const items = D.selector.filter((p) => !q || n(`${p.nombre} ${p.rol} ${p.ciudad} ${p.id}`).includes(n(q))).slice(0, q ? 30 : 5);
      list.innerHTML = items.length ? items.map((p) => who(p, `${p.id} · ${p.rol} · ${p.ciudad}${p.id === D.demo ? ' · recomendado para la demo' : ''}`)).join('') : '<p class="hint">Nadie coincide con esa búsqueda.</p>';
      bind(list);
    };
    const bind = (root) => root.querySelectorAll('.who').forEach((b) => (b.onclick = () => connect(b.dataset.id)));
    const slist = app.querySelector('#slist');
    const srender = (q) => {
      const items = D.sala.filter((p) => !q || n(`${p.nombre} ${p.equipo || ''} ${p.rol}`).includes(n(q))).slice(0, q ? 47 : 6);
      slist.innerHTML = items.length ? items.map((p) => who(p, p.jurado ? `Jurado · ${p.rol}` : `${p.equipo ? 'Equipo ' + p.equipo + ' · ' : ''}${p.rol}`)).join('') : '<p class="hint">Nadie de la sala con ese nombre.</p>';
      bind(slist);
    };
    bind(app); render(''); srender('');
    app.querySelector('#q').oninput = (e) => render(e.target.value);
    app.querySelector('#qs').oninput = (e) => srender(e.target.value);
  }

  // ---------- conexión: un mapa de línea que se enciende parada a parada ----------
  async function connect(id) {
    const f = D.feeds[id];
    const emp = id === 'EMPRESA';
    const sal = !!(f.importado && f.importado.sala);
    // [insignia, nombre, cómo, real|sim, grupo]: «ya» = lo que ya usa y paga; «suma» = lo que añade ReiNet
    const srcs = sal ? [
      ['N', 'Nova', 'tu perfil en su red de talento, por su MCP', 'sim', 'ya'],
      ['S', 'Shakers', 'tus proyectos y tu perfil, por su MCP', 'sim', 'ya'],
      ['in', 'LinkedIn', 'solo el enlace que publicas; no se scrapea', 'real', 'ya'],
      ['BB', 'BuilderBase', 'tu bio del hackathon, la que tú escribiste', 'real', 'suma'],
      ['W', 'Tu web y tus proyectos', 'Firecrawl lee lo que enlazas y lo que se publica de tu trabajo', 'real', 'suma'],
      ['%', 'Encaje con la sala', `${D.sala.length} personas, motor determinista, cada punto con su fuente`, 'real', 'suma'],
      ['L', 'Luma', `eventos en Madrid, consultados el ${D.luma.consultado}`, 'real', 'suma']] : emp ? [
      ['N', 'Nova Recruiter', 'tus búsquedas y candidatos, por su MCP', 'sim', 'ya'],
      ['in', 'LinkedIn y correo', 'tu sesión vía Unipile, el motor que usa Nova', 'sim', 'ya'],
      ['L', 'Luma', 'tus eventos y asistentes', 'sim', 'ya'],
      ['AI', 'Tu Claude o ChatGPT', 'pides la búsqueda en lenguaje normal, por MCP', 'sim', 'ya'],
      ['D', 'Dataset del hackathon', '200 perfiles: rol, área, mentoría, cómo escribirles', 'real', 'suma'],
      ['CO', 'Perfiles y empresas', 'ContactOut, el que usa Nova', 'sim', 'suma'],
      ['%', 'Encaje y motivo', 'motor determinista, cada punto con su fuente', 'real', 'suma']] : [
      ['N', 'Nova', 'tu perfil en su red de talento, por su MCP', 'sim', 'ya'],
      ['S', 'Shakers', 'tu perfil y tus proyectos, por su MCP', 'sim', 'ya'],
      ['in', 'LinkedIn y correo', 'tu sesión vía Unipile, el motor que usa Nova', 'sim', 'ya'],
      ['AI', 'Tu Claude o ChatGPT', 'por MCP', 'sim', 'ya'],
      ['D', 'Dataset del hackathon', 'historial, relaciones y empresas objetivo', 'real', 'suma'],
      ['L', 'Luma', `eventos en Madrid, consultados el ${D.luma.consultado}`, 'real', 'suma'],
      ['W', 'CV y web', 'Firecrawl lee tu web y tu bio', 'sim', 'suma'],
      ['IG', 'Instagram y perfiles públicos', 'Apify', 'sim', 'suma'],
      ['CO', 'Perfiles y empresas', 'ContactOut, el que usa Nova', 'sim', 'suma']];
    const stop = ([b, nm, how, kind, g], k) => `<li class="stop ${g}" id="s${k}"><span class="badge">${esc(b)}</span><span class="sx"><b>${esc(nm)}</b><small>${esc(how)}</small></span><span class="st"><i class="k ${kind}">${kind === 'real' ? 'real' : 'simulado'}</i><em></em></span></li>`;
    const grp = (g) => srcs.map((x, k) => (x[4] === g ? stop(x, k) : '')).join('');
    app.innerHTML = `<div class="screen connect">
      <h1>${emp ? 'Conectando tus herramientas' : 'Importando tu perfil'}</h1>
      <p class="simnote">Simulado salvo lo marcado como real. En la demo no se conecta ninguna cuenta.</p>
      <ol class="map">
        <li class="leg">Ya lo usas y lo pagas · ReiNet habla con su MCP</li>${grp('ya')}
        <li class="leg">Lo que ReiNet añade encima</li>${grp('suma')}
        <li class="stop end" id="send"><span class="badge">Rn</span><span class="sx"><b>Tu feed</b><small id="imp">preparando…</small></span></li>
      </ol></div>`;
    for (let k = 0; k < srcs.length; k++) {
      const el = app.querySelector('#s' + k), ya = srcs[k][4] === 'ya';
      el.classList.add('on'); el.querySelector('em').textContent = ya ? 'conectando' : 'añadiendo';
      await sleep(ya ? 150 : 200); el.classList.add('done'); el.querySelector('em').textContent = ya ? 'ya conectado' : 'añadido';
    }
    const im = f.importado;
    const end = app.querySelector('#send'); end.classList.add('on', 'done');
    app.querySelector('#imp').innerHTML = sal
      ? `${im.hechos} datos sobre ti con su fuente${im.fuera_bio ? `, ${im.fuera_bio} fuera de tu bio` : ''} ${tag('perfil público')}`
      : emp
      ? `${Object.keys(f.barajas).length} búsquedas de ejemplo listas`
      : im.experiencias != null
        ? `${im.experiencias} experiencias, ${im.contactos} contactos y ${im.empresas_objetivo} empresas objetivo importados ${tag('dataset')}`
        : `${im.publicaciones} ${im.publicaciones === 1 ? 'publicación pública importada' : 'publicaciones públicas importadas'} ${tag(im.fuente)}`;
    await sleep(1000);
    feed(id, f);
  }

  // ---------- feed ----------
  let state;
  function feed(id, f) {
    const q = f.quien;
    const ks = Object.keys(f.barajas).filter((k) => k in DECKS);
    const first = 'ficha' in f.barajas ? 'ficha' : ks.find((k) => f.barajas[k].length) || ks[ks.length - 1];
    state = { id, f, ks, deck: first, idx: {} };
    ks.forEach((k) => (state.idx[k] = 0));
    const src = q.fuente === 'dataset' ? 'dataset' : q.grupo === 'jurado' || q.fuente === 'sala' ? 'perfil público' : 'preparado';
    app.innerHTML = `<div class="screen feed">
      <div class="topbar"><button class="iconbtn" id="back" aria-label="Volver al inicio">${ic('back')}</button>
        <span class="av sm" style="--c:${id === 'EMPRESA' ? '#0B1F3A' : hue(id)}">${esc(id === 'EMPRESA' ? 'Rn' : initials(q.nombre))}</span>
        <div class="me"><b>${esc(q.nombre)}</b><small>${esc(q.rol || q.cargo || '')}${q.empresa ? ' · ' + esc(q.empresa) : ''}</small></div>${tag(src)}</div>
      <nav class="decks" id="decks" aria-label="Barajas"></nav>
      <p class="deckdesc" id="desc"></p>
      <div class="pile" id="pile"></div>
      <div class="actions"><button class="pass" id="no">${ic('x')}Pasar</button><button class="go" id="yes">Preparar mensaje${ic('send')}</button></div></div>`;
    app.querySelector('#back').onclick = home;
    app.querySelector('#no').onclick = () => swipe(-1);
    app.querySelector('#yes').onclick = () => swipe(1);
    renderDecks(); renderPile();
  }
  function renderDecks() {
    const el = app.querySelector('#decks');
    el.innerHTML = state.ks.map((k) => { const d = DECKS[k]; return `<button data-k="${k}" class="${k === state.deck ? 'on' : ''}" style="--c:${d.c}" aria-pressed="${k === state.deck}"><span class="rd">${d.k}</span>${d.label}${k === 'ficha' ? '' : `<em>${state.f.barajas[k].length}</em>`}</button>`; }).join('');
    el.querySelectorAll('button').forEach((b) => (b.onclick = () => { state.deck = b.dataset.k; renderDecks(); renderPile(); }));
    app.querySelector('#desc').textContent = state.deck === 'reactivar' && /^[JT]-/.test(state.id) ? 'Gente con la que coincides el 13-dic en el hackathon, y por qué escribirle antes.' : DECKS[state.deck].desc;
    const on = el.querySelector('.on'); if (on) el.scrollTo({ left: on.offsetLeft - 12, behavior: 'smooth' });
    app.querySelector('.feed').style.setProperty('--c', DECKS[state.deck].c);
  }

  // El trayecto de ti a esa persona: directo, por alguien, en frío o (en Rutas) parada a parada.
  function trayecto(c) {
    const p = c.persona;
    const st = (label, cls = '') => `<span class="tst ${cls}"><i></i><small>${esc(label)}</small></span>`;
    const seg = (cls, label) => `<span class="tseg ${cls}">${label ? `<small>${esc(label)}</small>` : ''}</span>`;
    const first = (s) => (s || '').split(' ')[0];
    if (c.baraja === 'rutas') return '';
    if (c.baraja === 'sala') return `<div class="tr">${st('Tú')}${seg('solid', p.empresa && p.empresa.startsWith('equipo') ? 'en la sala · ' + p.empresa : 'en la sala')}${st(first(p.nombre), 'end')}</div>`;
    if (c.baraja === 'jurado') return `<div class="tr">${st('Tú')}${seg('dashed', 'tu presentación del domingo')}${st(first(p.nombre), 'end')}</div>`;
    if (c.baraja === 'eventos') return `<div class="tr">${st('Tú')}${seg('solid', c.evento.inicio.slice(5, 10).split('-').reverse().join('/'))}${st(c.evento.lugar || 'Madrid', 'end sq')}</div>`;
    if (c.baraja === 'conocer') {
      const cx = (c.contexto || [])[0] || {};
      if (cx.tipo === 'dos_saltos') return `<div class="tr">${st('Tú')}${seg('solid')}${st(first(cx.via.nombre), 'via')}${seg('solid', 'te presenta')}${st(first(p.nombre), 'end')}</div>`;
      if (cx.tipo === 'directo') return `<div class="tr">${st('Tú')}${seg('solid', 'ya os conocéis')}${st(first(p.nombre), 'end')}</div>`;
      return `<div class="tr">${st('Tú')}${seg('dotted', 'en frío')}${st(first(p.nombre), 'end')}</div>`;
    }
    if (c.baraja === 'reactivar') {
      const lbl = /^[JT]-/.test(state.id) ? 'el 13-dic, en el hackathon' : c.titular.replace('Hace ', '').replace(' que no habláis', ' sin hablar');
      return `<div class="tr">${st('Tú')}${seg('dashed', lbl)}${st(first(p.nombre), 'end')}</div>`;
    }
    return `<div class="tr">${st('Tú')}${seg('dotted', 'en frío')}${st(first(p.nombre), 'end')}</div>`;
  }
  function cardHTML(c, cls) {
    const d = DECKS[c.baraja];
    const p = c.persona;
    const head = c.baraja === 'eventos'
      ? `<h2>${esc(c.titular)}</h2><p class="sub">${esc(new Date(c.evento.inicio).toLocaleString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid' }))} · ${esc(c.evento.lugar)}</p>`
      : `<h2>${esc(p.nombre)}</h2><p class="sub">${esc(p.rol || '')}${p.empresa ? ' · ' + esc(p.empresa) : ''}${p.ciudad ? ' · ' + esc(p.ciudad) : ''}</p>`;
    const whyRaw = c.por_que.replace(/^Motivo para escribir hoy: /, '');
    const why = whyRaw.charAt(0).toUpperCase() + whyRaw.slice(1);
    const same = (t) => t.toLowerCase() === whyRaw.toLowerCase();
    const pr = (m, k) => `<li class="${k}"><span>${esc(m.texto)}</span>${tag(m.fuente)}</li>`;
    const proofs = (c.motivos || []).map((m) => (same(m.texto) ? '' : pr(m, 'm'))).join('') + (c.contexto || []).filter((m) => m.tipo !== 'frio').map((m) => pr(m, 'cx')).join('');
    const route = c.etapas ? `<ol class="route">${c.etapas.map((e) => `<li><b>${esc(e.puesto)}</b><small>${esc(e.empresa)} · ${esc(e.desde.slice(0, 4))}–${esc(e.hasta ? e.hasta.slice(0, 4) : 'hoy')}</small></li>`).join('')}</ol>` : '';
    const ev = c.evento ? `<a class="extlink" href="${esc(c.evento.url)}" target="_blank" rel="noopener">${ic('ext')}Ver en Luma ${tag('luma')}</a>` : '';
    return `<article class="card ${cls}" style="--c:${d.c}" data-id="${esc(c.id)}">
      <div class="stamp yes">Conectar</div><div class="stamp no">Paso</div>
      <div class="head">${fit(c)}${head}${trayecto(c)}</div>
      <div class="body"><p class="why">${esc(why)} ${(() => { const m0 = (c.motivos || []).find((m) => same(m.texto)); return m0 ? tag(m0.fuente) : ''; })()}</p>${route}<ul class="proofs">${proofs}</ul>${p ? socialHTML(p) : ''}${ev}</div></article>`;
  }
  function fit(c) {
    return c.encaje ? `<div class="fit" title="${esc(c.encaje.como)}"><b>${c.encaje.pct}<i>%</i></b><span>encaje</span></div>` : '';
  }
  // Ficha. Persona real: solo lo que publica ella, con su fuente al lado; si no lo publica, se dice.
  function socialHTML(p) {
    if (p.sala) return salaHTML(p.sala, 'Lo que publica');
    const s = p.social;
    if (!s) return '';
    const real = !(p.id || '').startsWith('R');
    const row = (i, label, v, extra) => `<div class="srow">${i ? ic(i) : '<span class="i"></span>'}<span class="sl">${label}</span><span class="sv">${v}</span>${extra || ''}</div>`;
    const link = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t || u.replace(/^https?:\/\/(www\.)?/, ''))}</a>`;
    const src = (u) => (u ? `<a class="tag pub" href="${esc(u)}" target="_blank" rel="noopener">fuente</a>` : '');
    let h = '';
    if (real) {
      const no = '<span class="none">no lo publica</span>';
      h += row('mail', 'Email', s.email ? esc(s.email.valor) : no, s.email ? src(s.email.url) : '');
      h += row('at', 'Instagram', s.instagram ? esc(s.instagram.valor) : no, s.instagram ? src(s.instagram.url) : '');
      h += row('in', 'LinkedIn', s.linkedin ? link(s.linkedin) : no, s.linkedin ? '<span class="tag pub">suyo</span>' : '');
      if (s.web) h += row('web', 'Web', link(s.web), '<span class="tag pub">suya</span>');
      h += row('pin', 'Zona', s.zona ? esc(s.zona.valor) : no, s.zona ? src(s.zona.url) : '');
      (s.publica || []).forEach((x, i) => (h += row(i ? '' : 'pen', i ? '' : 'Publica', link(x.url, x.texto))));
      (s.en_comun || []).forEach((x, i) => (h += row(i ? '' : 'link', i ? '' : 'En común', link(x.url, x.texto))));
    } else {
      h += row('mail', 'Email', esc(s.email.valor), tag('ficticio'));
      h += row('at', 'Instagram', esc(s.instagram.valor), tag('ficticio'));
      h += row('in', 'LinkedIn', esc(s.linkedin.valor), tag('ficticio'));
      h += row('pin', 'Zona', esc(s.zona.valor), tag('dataset'));
      (s.publica || []).forEach((x, i) => (h += row(i ? '' : 'pen', i ? '' : 'Ofrece', esc(x.texto), tag('dataset'))));
      const com = s.en_comun.length ? s.en_comun : state && state.id === 'EMPRESA' ? [] : [{ texto: 'Nada en común comprobable', fuente: 'dataset' }];
      com.forEach((x, i) => (h += row(i ? '' : 'link', i ? '' : 'En común', esc(x.texto), tag(x.fuente))));
    }
    return `<section class="social"><h3>${real ? 'Lo que publica' : 'Ficha · persona simulada'}</h3>${h}</section>`;
  }
  // Ficha de una persona de la sala: hechos con su fuente, lo que ofrece y busca, y sus enlaces.
  function salaHTML(x, title) {
    const row = (i, label, v, extra) => `<div class="srow">${i ? ic(i) : '<span class="i"></span>'}<span class="sl">${label}</span><span class="sv">${v}</span>${extra || ''}</div>`;
    const ICL = { linkedin: 'in', web: 'web', github: 'link', proyecto: 'link', agenda: 'link' };
    let h = '';
    if ((x.hechos || []).length) h += `<ul class="proofs facts">${x.hechos.map((t) => `<li><span>${esc(t.texto)}</span>${srcTag(t)}</li>`).join('')}</ul>`;
    const lst = (t, xs) => (xs || []).length ? `<h4>${t}</h4><ul class="plain">${xs.map((v) => `<li>${esc(v.replace(/^Probable:\s*/i, ''))}${/^Probable/i.test(v) ? ' <span class="tag prep">deducido</span>' : ''}</li>`).join('')}</ul>` : '';
    h += lst('Ofrece', x.ofrece) + lst('Busca', x.busca);
    if ((x.enlaces || []).length) h += `<h4>Enlaces que publica</h4>` + x.enlaces.map((e) => row(ICL[e.tipo] || 'link', esc(e.tipo.charAt(0).toUpperCase() + e.tipo.slice(1)), `<a href="${esc(e.url)}" target="_blank" rel="noopener">${esc(e.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))}</a>`)).join('');
    if (!h) h = '<p class="none">No publica nada más que su nombre. Mejor nada que inventar.</p>';
    return `<section class="social"><h3>${esc(title)}</h3>${h}</section>`;
  }
  function fichaHTML() {
    const f = state.f.ficha, q = state.f.quien, im = state.f.importado;
    const chips = [...(f.sala.roles || []), ...(f.sala.sectores || [])].map((t) => `<span class="chip">${esc(t)}</span>`).join('');
    return `<article class="card top ficha" style="--c:${DECKS.ficha.c}">
      <div class="head"><h2>${esc(q.nombre)}</h2><p class="sub">${esc(q.rol)}${q.empresa ? ' · ' + esc(q.empresa) : ''}${f.ciudad ? ' · ' + esc(f.ciudad) : ''}</p>
        <p class="kpis"><b>${im.hechos}</b> datos con fuente<b>${im.fuera_bio}</b> fuera de tu bio<b>${(state.f.barajas.sala || []).length}</b> personas para ti</p>
        ${chips ? `<div class="chips">${chips}</div>` : ''}</div>
      <div class="body">${salaHTML(f.sala, 'Lo que hay público de ti')}
        <p class="fine">Solo datos profesionales que publicas tú o tu trabajo. Sin email, teléfono ni dirección. Si algo está mal, se corrige o se borra.</p></div></article>`;
  }
  function renderPile() {
    const pile = app.querySelector('#pile');
    const acts = app.querySelector('.actions');
    if (state.deck === 'ficha') {
      pile.innerHTML = fichaHTML();
      acts.innerHTML = `<button class="go" id="tosala">A quién hablar en la sala${ic('send')}</button>`;
      acts.querySelector('#tosala').onclick = () => { state.deck = 'sala'; renderDecks(); renderPile(); };
      return;
    }
    if (!acts.querySelector('#no')) {
      acts.innerHTML = `<button class="pass" id="no">${ic('x')}Pasar</button><button class="go" id="yes">Preparar mensaje${ic('send')}</button>`;
      acts.querySelector('#no').onclick = () => swipe(-1);
      acts.querySelector('#yes').onclick = () => swipe(1);
    }
    const cards = state.f.barajas[state.deck];
    const i = state.idx[state.deck];
    const rest = cards.slice(i, i + 3);
    app.querySelectorAll('.actions button').forEach((b) => (b.disabled = !rest.length));
    if (!rest.length) {
      pile.innerHTML = `<div class="empty"><b>${cards.length ? 'Has visto toda la línea' : 'Sin paradas en esta línea'}</b><span>${cards.length ? 'Prueba otra línea arriba.' : state.deck === 'sala' ? 'No publicas qué buscas ni qué ofreces. Escríbelo en tu bio de BuilderBase y ReiNet te recomienda gente.' : 'El motor no encontró un motivo comprobable. Mejor nada que relleno.'}</span></div>`;
      return;
    }
    pile.innerHTML = rest.map((c, k) => cardHTML(c, k === 0 ? 'top' : 'back' + k)).reverse().join('');
    drag(pile.querySelector('.card.top'));
  }
  function drag(el) {
    let x0 = null, dx = 0;
    el.onpointerdown = (e) => { if (e.target.closest('a')) return; x0 = e.clientX; el.setPointerCapture(e.pointerId); el.style.transition = 'none'; };
    el.onpointermove = (e) => {
      if (x0 === null) return; dx = e.clientX - x0;
      el.style.transform = `translateX(${dx}px) rotate(${dx / 22}deg)`;
      el.querySelector('.stamp.yes').style.opacity = Math.max(0, dx / 100);
      el.querySelector('.stamp.no').style.opacity = Math.max(0, -dx / 100);
    };
    el.onpointerup = () => {
      if (x0 === null) return; x0 = null; el.style.transition = '';
      if (Math.abs(dx) > 90) swipe(Math.sign(dx)); else { el.style.transform = ''; el.querySelectorAll('.stamp').forEach((s) => (s.style.opacity = 0)); }
      dx = 0;
    };
  }
  async function swipe(dir) {
    const el = app.querySelector('.card.top');
    if (!el) return;
    const c = state.f.barajas[state.deck][state.idx[state.deck]];
    el.style.transform = `translateX(${dir * 520}px) rotate(${dir * 14}deg)`;
    el.querySelector(dir > 0 ? '.stamp.yes' : '.stamp.no').style.opacity = 1;
    await sleep(220);
    state.idx[state.deck]++;
    renderPile();
    if (dir > 0) sheet(c);
  }

  // ---------- hoja del primer paso ----------
  function sheet(c) {
    const s = c.primer_paso;
    const to = c.persona && c.persona.social && c.persona.social.email;
    const d = DECKS[c.baraja];
    const el = document.createElement('div');
    el.className = 'sheet';
    el.innerHTML = `<div class="in" role="dialog" aria-label="Primer paso" style="--c:${d.c}">
      <h3>${c.baraja === 'eventos' ? 'Evento listo' : 'Primer mensaje para ' + esc((c.persona.nombre || '').split(' ')[0])}</h3>
      <p class="who2">${to ? `Para <code>${esc(to.valor)}</code> ${to.fuente === 'ficticio' ? tag('ficticio') : to.url ? `<a class="tag pub" href="${esc(to.url)}" target="_blank" rel="noopener">fuente</a>` : ''}` : c.persona ? 'No publica email: escríbele por el perfil que sí publica.' : esc(c.evento.nombre)}</p>
      <textarea aria-label="Mensaje">${esc(s.mensaje)}</textarea>
      <div class="row"><button class="go" id="cp">${ic('copy')}Copiar mensaje</button>${c.evento ? `<a class="ghost" href="${esc(c.evento.url)}" target="_blank" rel="noopener">${ic('ext')}Abrir en Luma</a>` : ''}<button class="ghost" id="cl">Seguir viendo</button></div>
      <p class="fine"><b>Lo envías tú.</b> El agente nunca escribe en tu nombre. Redactado con ${esc(s.redactado_por)}${s.claude.activo ? ' y Claude' : ''}. ${esc(s.claude.nota)}</p></div>`;
    app.appendChild(el);
    const close = () => el.remove();
    el.querySelector('#cl').onclick = close;
    el.onclick = (e) => { if (e.target === el) close(); };
    el.querySelector('#cp').onclick = async () => {
      try { await navigator.clipboard.writeText(el.querySelector('textarea').value); toast('Copiado. Ahora envíalo tú.'); } catch (e) { toast('Selecciona el texto y cópialo a mano'); }
    };
    el.querySelector('#cp').focus();
  }

  const pre = new URLSearchParams(location.search).get('p');
  if (pre && D.feeds[pre]) feed(pre, D.feeds[pre]); else home();
})();
