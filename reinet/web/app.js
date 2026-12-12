/* ReiNet · interfaz. Las tarjetas y sus motivos vienen ya decididos por motor/motor.py (data.js).
   Dirección visual: señalética de transporte. Cada baraja es una línea; cada tarjeta, el trayecto de ti a esa persona. */
(function () {
  const D = window.REINET;
  const app = document.getElementById('app');
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const LEMA = 'MCP talks to MCP, agent to agent; in the end, human to human.';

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
  const SRC = { dataset: ['ds', 'dataset'], luma: ['lu', 'Luma · real'], 'perfil público': ['pub', 'public profile'], 'public profile': ['pub', 'public profile'], preparado: ['prep', 'prepared'], ejemplo: ['prep', 'example'], ficticio: ['prep', 'fictional'] };
  const tag = (f) => { const [c, l] = SRC[f] || ['prep', f]; return `<span class="tag ${c}">${esc(l)}</span>`; };
  const HF = { 'bio BuilderBase': 'BuilderBase', 'web propia': 'own site', GitHub: 'GitHub', prensa: 'press', 'web de la empresa': 'company', 'otra web': 'web', LinkedIn: 'LinkedIn', Nova: 'Nova' };
  const srcTag = (h) => { const l = HF[h.fuente] || h.fuente || 'source'; return h.url ? `<a class="tag pub" href="${esc(h.url)}" target="_blank" rel="noopener">${esc(l)}</a>` : `<span class="tag pub">${esc(l)}</span>`; };

  // ---------- líneas (barajas) ----------
  const DECKS = {
    reactivar: { label: 'Reconnect', k: 'R', c: '#E8590C', desc: "People you already know and haven't talked to in a while. Only shown when there is a reason to write today." },
    conocer: { label: 'Meet', k: 'C', c: '#1D4ED8', desc: 'Who is inside your target company and who can introduce you.' },
    rutas: { label: 'Paths', k: 'T', c: '#0A8754', desc: 'People who already walked the path you want, stop by stop.' },
    eventos: { label: 'Events', k: 'E', c: '#B5179E', desc: `Real Luma events in Madrid, checked on ${D.luma.consultado}.` },
    ficha: { label: 'Your profile', k: 'You', c: '#0B1F3A', desc: 'Everything public about you, each fact with its source. This is what ReiNet uses to recommend people.' },
    sala: { label: 'Who to message', k: 'S', c: '#E8590C', desc: 'People at the hackathon today worth messaging, with the reason and the first message. Pick what for.' },
    jurado: { label: 'Jury', k: 'J', c: '#6D28D9', desc: 'What each jury member cares about and what you have in common.' },
  };
  const SC = D.sala_cifras || { personas: D.sala.length, datos: 0, objetivos: {} };
  const B = (D.feeds.EMPRESA || {}).busquedas || {};
  const BC = { recruiter: ['#0B1F3A', 'R'], freelance: ['#00838F', 'F'], ponentes: ['#6D28D9', 'P'] };
  Object.entries(B).forEach(([k, b]) => (DECKS[k] = { label: b.quien, k: BC[k][1], c: BC[k][0], desc: `Sample search: “${b.consulta}”${b.ciudad ? ' in ' + b.ciudad : ''}. Dataset profiles, with how they prefer to be contacted.` }));

  const initials = (n) => (n || '?').split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  const hue = (s) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360; return `hsl(${h} 42% 38%)`; };
  // Foto si la hay (BuilderBase o LinkedIn); si no, iniciales.
  const avatar = (p, cls = '') => {
    const ini = `<span class="av ${cls}" style="--c:${hue((p && (p.id || p.nombre)) || '?')}">${esc(initials(p && p.nombre))}</span>`;
    return p && p.foto ? `<span class="avwrap ${cls}"><img class="av ph ${cls}" src="${esc(p.foto)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.classList.add('nf')">${ini}</span>` : ini;
  };
  const roundel = (txt, color, cls = '') => `<span class="rd ${cls}" style="--c:${color}">${esc(txt)}</span>`;
  function toast(t) { const el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); el.textContent = t; app.appendChild(el); setTimeout(() => el.remove(), 1900); }

  // ---------- panel lateral (escritorio): QR + cifras, como un panel de salidas ----------
  const url = window.REINET_URL || location.href;
  const C = D.cifras;
  let qr = '';
  try { qr = MiniQR.svg(url); } catch (e) { qr = '<div class="qrerr">URL too long for the QR</div>'; }
  document.getElementById('side').innerHTML = `
    <div class="mark"><span class="dot"></span>ReiNet</div>
    <p class="lema">${LEMA}</p>
    <div class="qrbox"><div class="qr">${qr}</div><div><b>Scan and find yourself</b><span class="url">${esc(url)}</span></div></div>
    <div class="board">
      <div class="row"><b>${C.mas_de_un_ano}<i>/${C.relaciones}</i></b><span>relationships have gone more than a year without a word</span></div>
      <div class="row"><b>${C.canal_antiguos_companeros}<i>vs ${C.canal_linkedin}</i></b><span>the channel that helps most: former colleagues vs LinkedIn (Q6)</span></div>
      <div class="row"><b>${C.hoy.con_alguien}<i>/${C.buscan}</i></b><span>job seekers already know someone inside a company they want (${C.alguna_vez.con_alguien} counting past colleagues)</span></div>
      <div class="row"><b>${C.hoy.directo}<i>+${C.hoy.dos_saltos}</i></b><span>know them directly, plus two hops away</span></div>
    </div>
    <p class="foot">Figures recomputed by <code>motor.cifras()</code> on the hackathon kit (simulated answers).</p>`;

  // ---------- inicio ----------
  function home() {
    const jur = D.prep.filter((p) => p.grupo === 'jurado');
    const eq = D.prep.filter((p) => p.grupo === 'equipo');
    const who = (p, sub, av) => `<button class="who" data-id="${p.id}">${av || avatar(p)}<span class="wt"><b>${esc(p.nombre)}</b><small>${esc(sub)}</small></span>${ic('send', 'go')}</button>`;
    app.innerHTML = `<div class="screen home">
      <header class="hero">
        <div class="mark"><span class="dot"></span>ReiNet</div>
        <h1>Who to message today, and what to say.</h1>
        <p>The full profile of any professional: what they do, what they look for, what they offer and what to write to them. Every fact with its source.</p>
      </header>
      <section class="sec sala"><h2>At the hackathon? Find yourself</h2>
        <p class="kpis"><b>${SC.personas}</b> people<b>${SC.datos}</b> sourced facts</p>
        <p class="hint">The whole room, enriched with what each person publishes. Tap your team.</p>
        <label class="search">${ic('search')}<input id="qs" placeholder="Your name or your team" autocomplete="off"></label>
        <div id="slist"></div>
      </section>
      <div class="sign">${LEMA}</div>
      <div class="net" aria-label="How ReiNet fits with what you already use">
        <div class="nrow">${roundel('S', '#475569')}<span><b>Shakers</b> gives you projects inside its marketplace</span></div>
        <div class="nrow">${roundel('N', '#475569')}<span><b>Nova</b> gives recruiters candidates</span></div>
        <div class="nrow hub">${roundel('Rn', '#E8590C', 'big')}<span><b>ReiNet</b> enriches each person with what they publish and tells you who to message and what to say</span></div>
      </div>
      <section class="sec"><h2>Or try a simulated person from the dataset</h2>
        <label class="search">${ic('search')}<input id="q" placeholder="Name, role, city or R0xx" autocomplete="off"></label>
        <div id="list"></div>
        <p class="hint">${D.selector.length} job seekers, simulated by the hackathon organisers (their data is in Spanish).</p>
      </section>
      <section class="sec biz"><h2>Hiring or sourcing?</h2>
        ${who({ id: 'EMPRESA', nombre: 'Company, recruiter or organiser' }, 'Find profiles with the reason and how to contact them', roundel('Rn', '#0B1F3A', 'av'))}
      </section>
      <footer class="note">Only public professional data, each fact with its source. No emails, phones or addresses in this version.</footer>
    </div>`;
    const list = app.querySelector('#list');
    const n = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const render = (q) => {
      const items = D.selector.filter((p) => !q || n(`${p.nombre} ${p.rol} ${p.ciudad} ${p.id}`).includes(n(q))).slice(0, q ? 30 : 5);
      list.innerHTML = items.length ? items.map((p) => who(p, `${p.id} · ${p.rol} · ${p.ciudad}${p.id === D.demo ? ' · suggested for the demo' : ''}`)).join('') : '<p class="hint">Nobody matches that search.</p>';
      bind(list);
    };
    const bind = (root) => root.querySelectorAll('.who').forEach((b) => (b.onclick = () => connect(b.dataset.id)));
    const slist = app.querySelector('#slist');
    // La sala por grupos: el jurado primero y luego cada equipo con su nombre, para encontrarse en dos toques.
    const groups = (() => {
      const g = [['Jury', D.sala.filter((p) => p.jurado)]];
      const teams = {};
      D.sala.filter((p) => !p.jurado).forEach((p) => (teams[p.equipo || 'No team yet'] ||= []).push(p));
      Object.keys(teams).sort((a, b) => (a === 'No team yet') - (b === 'No team yet') || a.localeCompare(b, 'en', { sensitivity: 'base' })).forEach((t) => g.push([t, teams[t]]));
      return g;
    })();
    const srender = (q) => {
      if (q) {
        const items = D.sala.filter((p) => n(`${p.nombre} ${p.equipo || ''} ${p.rol}`).includes(n(q)));
        slist.innerHTML = items.length ? items.map((p) => who(p, p.jurado ? `Jury · ${p.rol}` : `${p.equipo ? 'Team ' + p.equipo + ' · ' : ''}${p.rol}`)).join('') : '<p class="hint">Nobody in the room with that name.</p>';
        bind(slist);
        return;
      }
      slist.innerHTML = `<div class="grps">${groups.map(([t, ps], i) => `<button class="grp${i === 0 ? ' jury' : ''}" data-g="${i}" aria-expanded="false"><span>${esc(t)}</span><em>${ps.length}</em></button>`).join('')}</div><div id="gbody"></div>`;
      slist.querySelectorAll('.grp').forEach((b) => (b.onclick = () => {
        const open = b.getAttribute('aria-expanded') === 'true';
        slist.querySelectorAll('.grp').forEach((x) => x.setAttribute('aria-expanded', 'false'));
        const body = slist.querySelector('#gbody');
        if (open) { body.innerHTML = ''; return; }
        b.setAttribute('aria-expanded', 'true');
        const [t, ps] = groups[+b.dataset.g];
        body.innerHTML = `<h3 class="gtitle">${esc(t === 'Jury' ? 'Jury' : t === 'No team yet' ? t : 'Team ' + t)}</h3>` + ps.map((p) => who(p, p.rol)).join('');
        bind(body);
      }));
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
      ['N', 'Nova', 'your profile in its talent network, via its MCP', 'sim', 'ya'],
      ['S', 'Shakers', 'your projects and profile, via its MCP', 'sim', 'ya'],
      ['in', 'LinkedIn', 'headline, company, studies, summary and photo, read in our own browser', 'real', 'suma'],
      ['BB', 'BuilderBase', 'your hackathon bio, written by you', 'real', 'suma'],
      ['W', 'Your site and projects', 'Firecrawl reads what you link and what is published about your work', 'real', 'suma'],
      ['%', 'Fit with the room', `${D.sala.length} people, deterministic engine, every point with its source`, 'real', 'suma'],
      ['L', 'Luma', `events in Madrid, checked on ${D.luma.consultado}`, 'real', 'suma']] : emp ? [
      ['N', 'Nova Recruiter', 'your searches and candidates, via its MCP', 'sim', 'ya'],
      ['in', 'LinkedIn and email', 'your session via Unipile, the engine Nova uses', 'sim', 'ya'],
      ['L', 'Luma', 'your events and attendees', 'sim', 'ya'],
      ['AI', 'Your Claude or ChatGPT', 'ask for the search in plain language, via MCP', 'sim', 'ya'],
      ['D', 'Hackathon dataset', '200 profiles: role, area, mentoring, how to contact them', 'real', 'suma'],
      ['CO', 'Profiles and companies', 'ContactOut, the one Nova uses', 'sim', 'suma'],
      ['%', 'Fit and reason', 'deterministic engine, every point with its source', 'real', 'suma']] : [
      ['N', 'Nova', 'your profile in its talent network, via its MCP', 'sim', 'ya'],
      ['S', 'Shakers', 'your profile and projects, via its MCP', 'sim', 'ya'],
      ['in', 'LinkedIn and email', 'your session via Unipile, the engine Nova uses', 'sim', 'ya'],
      ['AI', 'Your Claude or ChatGPT', 'via MCP', 'sim', 'ya'],
      ['D', 'Hackathon dataset', 'work history, relationships and target companies', 'real', 'suma'],
      ['L', 'Luma', `events in Madrid, checked on ${D.luma.consultado}`, 'real', 'suma'],
      ['W', 'CV and site', 'Firecrawl reads your site and bio', 'sim', 'suma'],
      ['IG', 'Instagram and public profiles', 'Apify', 'sim', 'suma'],
      ['CO', 'Profiles and companies', 'ContactOut, the one Nova uses', 'sim', 'suma']];
    const stop = ([b, nm, how, kind, g], k) => `<li class="stop ${g}" id="s${k}"><span class="badge">${esc(b)}</span><span class="sx"><b>${esc(nm)}</b><small>${esc(how)}</small></span><span class="st"><i class="k ${kind}">${kind === 'real' ? 'real' : 'simulated'}</i><em></em></span></li>`;
    const grp = (g) => srcs.map((x, k) => (x[4] === g ? stop(x, k) : '')).join('');
    app.innerHTML = `<div class="screen connect">
      <h1>${emp ? 'Connecting your tools' : 'Enriching your profile'}</h1>
      <p class="simnote">Simulated unless marked real. No account is connected in the demo.</p>
      <ol class="map">
        <li class="leg">You already use and pay for it · ReiNet talks to its MCP</li>${grp('ya')}
        <li class="leg">What ReiNet adds on top</li>${grp('suma')}
        <li class="stop end" id="send"><span class="badge">Rn</span><span class="sx"><b>Your feed</b><small id="imp">preparing…</small></span></li>
      </ol></div>`;
    for (let k = 0; k < srcs.length; k++) {
      const el = app.querySelector('#s' + k), ya = srcs[k][4] === 'ya';
      el.classList.add('on'); el.querySelector('em').textContent = ya ? 'connecting' : 'adding';
      await sleep(ya ? 150 : 200); el.classList.add('done'); el.querySelector('em').textContent = ya ? 'connected' : 'added';
    }
    const im = f.importado;
    const end = app.querySelector('#send'); end.classList.add('on', 'done');
    app.querySelector('#imp').innerHTML = sal
      ? `${im.hechos} sourced facts about you${im.fuera_bio ? `, ${im.fuera_bio} beyond your bio` : ''} ${tag('public profile')}`
      : emp
      ? `${Object.keys(f.barajas).length} sample searches ready`
      : im.experiencias != null
        ? `${im.experiencias} roles, ${im.contactos} contacts and ${im.empresas_objetivo} target companies imported ${tag('dataset')}`
        : `${im.publicaciones} public ${im.publicaciones === 1 ? 'post' : 'posts'} imported ${tag(im.fuente)}`;
    await sleep(1000);
    feed(id, f);
  }

  // ---------- feed ----------
  let state;
  function feed(id, f) {
    const q = f.quien;
    const ks = Object.keys(f.barajas).filter((k) => k in DECKS);
    const first = 'ficha' in f.barajas ? 'ficha' : ks.find((k) => f.barajas[k].length) || ks[ks.length - 1];
    if (f.objetivos && !f._salaAll) {
      f._salaAll = f.barajas.sala;
      Object.values(f.objetivos).forEach((cs) => cs.forEach((c) => { if (!c.persona.nombre && D.feeds[c.persona.id]) c.persona = D.feeds[c.persona.id].ficha; }));
    }
    if (f._salaAll) f.barajas.sala = f._salaAll;
    state = { id, f, ks, deck: first, idx: {}, obj: null };
    ks.forEach((k) => (state.idx[k] = 0));
    const src = q.fuente === 'dataset' ? 'dataset' : q.grupo === 'jurado' || q.fuente === 'sala' ? 'perfil público' : 'preparado';
    app.innerHTML = `<div class="screen feed">
      <div class="topbar"><button class="iconbtn" id="back" aria-label="Back to start">${ic('back')}</button>
        ${id === 'EMPRESA' ? '<span class="av sm" style="--c:#0B1F3A">Rn</span>' : avatar(Object.assign({ id }, q), 'sm')}
        <div class="me"><b>${esc(q.nombre)}</b><small>${esc(q.rol || q.cargo || '')}${q.empresa ? ' · ' + esc(q.empresa) : ''}</small></div>${tag(src)}</div>
      <nav class="decks" id="decks" aria-label="Lines"></nav>
      <p class="deckdesc" id="desc"></p>
      <div class="objs" id="objs" role="group" aria-label="What you are looking for"></div>
      <div class="pile" id="pile"></div>
      <div class="actions"><button class="pass" id="no">${ic('x')}Skip</button><button class="go" id="yes">Write message${ic('send')}</button></div></div>`;
    app.querySelector('#back').onclick = home;
    app.querySelector('#no').onclick = () => swipe(-1);
    app.querySelector('#yes').onclick = () => swipe(1);
    renderDecks(); renderPile();
  }
  function renderDecks() {
    const el = app.querySelector('#decks');
    el.innerHTML = state.ks.map((k) => { const d = DECKS[k]; return `<button data-k="${k}" class="${k === state.deck ? 'on' : ''}" style="--c:${d.c}" aria-pressed="${k === state.deck}"><span class="rd">${d.k}</span>${d.label}${k === 'ficha' ? '' : `<em>${state.f.barajas[k].length}</em>`}</button>`; }).join('');
    el.querySelectorAll('button').forEach((b) => (b.onclick = () => { state.deck = b.dataset.k; renderDecks(); renderPile(); }));
    const dsc = app.querySelector('#desc');
    const weak = state.deck === 'sala' && !!state.f.incompleto;
    dsc.textContent = weak ? "Your public profile is incomplete (you don't say what you look for or offer), so these matches are weaker. We still built a demo for you: complete your BuilderBase bio or LinkedIn and they get better."
      : state.deck === 'reactivar' && /^[JT]-/.test(state.id) ? "People you'll meet on 13 Dec at the hackathon, and why to write first." : DECKS[state.deck].desc;
    dsc.classList.toggle('warn', weak);
    const on = el.querySelector('.on'); if (on) el.scrollTo({ left: on.offsetLeft - 12, behavior: 'smooth' });
    app.querySelector('.feed').style.setProperty('--c', DECKS[state.deck].c);
    renderObjs();
  }
  // Para qué buscas gente: contratar, vender, socio o inversión. Lo decide el motor; aquí solo se elige.
  function renderObjs() {
    const el = app.querySelector('#objs');
    const os = state.f.objetivos || {};
    if (state.deck !== 'sala' || !Object.keys(os).length) { el.innerHTML = ''; el.hidden = true; return; }
    el.hidden = false;
    const opts = [[null, 'All'], ...Object.keys(os).map((k) => [k, SC.objetivos[k] || k])];
    el.innerHTML = opts.map(([k, l]) => `<button data-o="${k || ''}" class="${state.obj === k ? 'on' : ''}" aria-pressed="${state.obj === k}">${esc(l)}${k ? `<em>${os[k].length}</em>` : ''}</button>`).join('');
    el.querySelectorAll('button').forEach((b) => (b.onclick = () => {
      state.obj = b.dataset.o || null;
      state.f.barajas.sala = state.obj ? os[state.obj] : state.f._salaAll;
      state.idx.sala = 0;
      renderDecks(); renderPile();
    }));
    // Hire: fuera de la sala, la misma frase en Nova Recruiter (búsqueda real, solo lectura, sin créditos).
    const nb = D.nova && D.nova.busqueda;
    if (state.obj === 'contratar' && nb) {
      const box = document.createElement('details');
      box.className = 'novaout';
      box.innerHTML = `<summary><span class="tag pub">Nova</span> Outside the room: <b>${nb.total}</b> matches on Nova from one sentence</summary>
        <div class="nbody"><p class="q">“${esc(nb.frase)}”</p><p class="crit">${esc(nb.criterios)}</p>
        <ul>${(nb.perfiles || []).map((x) => `<li><b>${esc(x.nombre)}</b> · ${esc(x.cargo)} @ ${esc(x.empresa)} · ${x.anos} yrs<em>${x.match}%</em></li>`).join('')}</ul>
        <p class="fine">${esc(nb.nota)}</p></div>`;
      el.appendChild(box);
    }
  }

  // El trayecto de ti a esa persona: directo, por alguien, en frío o (en Rutas) parada a parada.
  function trayecto(c) {
    const p = c.persona;
    const st = (label, cls = '') => `<span class="tst ${cls}"><i></i><small>${esc(label)}</small></span>`;
    const seg = (cls, label) => `<span class="tseg ${cls}">${label ? `<small>${esc(label)}</small>` : ''}</span>`;
    const first = (s) => (s || '').split(' ')[0];
    if (c.baraja === 'rutas') return '';
    if (c.baraja === 'sala') return `<div class="tr">${st('You')}${seg('solid', p.empresa && p.empresa.startsWith('team') ? 'in the room · ' + p.empresa : 'in the room')}${st(first(p.nombre), 'end')}</div>`;
    if (c.baraja === 'jurado') return `<div class="tr">${st('You')}${seg('dashed', 'your pitch on Sunday')}${st(first(p.nombre), 'end')}</div>`;
    if (c.baraja === 'eventos') return `<div class="tr">${st('You')}${seg('solid', c.evento.inicio.slice(5, 10).split('-').reverse().join('/'))}${st(c.evento.lugar || 'Madrid', 'end sq')}</div>`;
    if (c.baraja === 'conocer') {
      const cx = (c.contexto || [])[0] || {};
      if (cx.tipo === 'dos_saltos') return `<div class="tr">${st('You')}${seg('solid')}${st(first(cx.via.nombre), 'via')}${seg('solid', 'introduces you')}${st(first(p.nombre), 'end')}</div>`;
      if (cx.tipo === 'directo') return `<div class="tr">${st('You')}${seg('solid', 'you already know each other')}${st(first(p.nombre), 'end')}</div>`;
      return `<div class="tr">${st('You')}${seg('dotted', 'cold')}${st(first(p.nombre), 'end')}</div>`;
    }
    if (c.baraja === 'reactivar') {
      const lbl = /^[JT]-/.test(state.id) ? '13 Dec, at the hackathon' : c.titular.replace('Hace ', '').replace(' que no habláis', ' sin hablar');
      return `<div class="tr">${st('You')}${seg('dashed', lbl)}${st(first(p.nombre), 'end')}</div>`;
    }
    return `<div class="tr">${st('You')}${seg('dotted', 'cold')}${st(first(p.nombre), 'end')}</div>`;
  }
  function cardHTML(c, cls) {
    const d = DECKS[c.baraja];
    const p = c.persona;
    const head = c.baraja === 'eventos'
      ? `<h2>${esc(c.titular)}</h2><p class="sub">${esc(new Date(c.evento.inicio).toLocaleString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid' }))} · ${esc(c.evento.lugar)}</p>`
      : `${p.foto ? avatar(p, 'big') : ''}<h2>${esc(p.nombre)}</h2><p class="sub">${esc(p.rol || '')}${p.empresa ? ' · ' + esc(p.empresa) : ''}${p.ciudad ? ' · ' + esc(p.ciudad) : ''}</p>`;
    const whyRaw = c.por_que.replace(/^Motivo para escribir hoy: /, '');
    const why = whyRaw.charAt(0).toUpperCase() + whyRaw.slice(1);
    const same = (t) => t.toLowerCase() === whyRaw.toLowerCase();
    const pr = (m, k) => `<li class="${k}"><span>${esc(m.texto)}</span>${tag(m.fuente)}</li>`;
    const proofs = (c.motivos || []).map((m) => (same(m.texto) ? '' : pr(m, 'm'))).join('') + (c.contexto || []).filter((m) => m.tipo !== 'frio').map((m) => pr(m, 'cx')).join('');
    const route = c.etapas ? `<ol class="route">${c.etapas.map((e) => `<li><b>${esc(e.puesto)}</b><small>${esc(e.empresa)} · ${esc(e.desde.slice(0, 4))}–${esc(e.hasta ? e.hasta.slice(0, 4) : 'now')}</small></li>`).join('')}</ol>` : '';
    const ev = c.evento ? `<a class="extlink" href="${esc(c.evento.url)}" target="_blank" rel="noopener">${ic('ext')}See on Luma ${tag('luma')}</a>` : '';
    return `<article class="card ${cls}" style="--c:${d.c}" data-id="${esc(c.id)}">
      <div class="stamp yes">Connect</div><div class="stamp no">Skip</div>
      <div class="head">${fit(c)}${head}${trayecto(c)}</div>
      <div class="body"><p class="why">${esc(why)} ${(() => { const m0 = (c.motivos || []).find((m) => same(m.texto)); return m0 ? tag(m0.fuente) : ''; })()}</p>${route}<ul class="proofs">${proofs}</ul>${p ? socialHTML(p) : ''}${ev}</div></article>`;
  }
  function fit(c) {
    return c.encaje ? `<div class="fit" title="${esc(c.encaje.como)}"><b>${c.encaje.pct}<i>%</i></b><span>${c.debil ? 'weak fit' : 'fit'}</span></div>` : '';
  }
  // Ficha. Persona real: solo lo que publica ella, con su fuente al lado; si no lo publica, se dice.
  function socialHTML(p) {
    if (p.sala) return salaHTML(p.sala, 'What they publish', p.profundo);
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
      h += row('in', 'LinkedIn', s.linkedin ? link(s.linkedin) : no, s.linkedin ? '<span class="tag pub">theirs</span>' : '');
      if (s.web) h += row('web', 'Web', link(s.web), '<span class="tag pub">theirs</span>');
      h += row('pin', 'Area', s.zona ? esc(s.zona.valor) : no, s.zona ? src(s.zona.url) : '');
      (s.publica || []).forEach((x, i) => (h += row(i ? '' : 'pen', i ? '' : 'Publishes', link(x.url, x.texto))));
      (s.en_comun || []).forEach((x, i) => (h += row(i ? '' : 'link', i ? '' : 'In common', link(x.url, x.texto))));
    } else {
      h += row('mail', 'Email', esc(s.email.valor), tag('ficticio'));
      h += row('at', 'Instagram', esc(s.instagram.valor), tag('ficticio'));
      h += row('in', 'LinkedIn', esc(s.linkedin.valor), tag('ficticio'));
      h += row('pin', 'Area', esc(s.zona.valor), tag('dataset'));
      (s.publica || []).forEach((x, i) => (h += row(i ? '' : 'pen', i ? '' : 'Offers', esc(x.texto), tag('dataset'))));
      const com = s.en_comun.length ? s.en_comun : state && state.id === 'EMPRESA' ? [] : [{ texto: 'Nothing checkable in common', fuente: 'dataset' }];
      com.forEach((x, i) => (h += row(i ? '' : 'link', i ? '' : 'In common', esc(x.texto), tag(x.fuente))));
    }
    return `<section class="social"><h3>${real ? 'What they publish' : 'Profile · simulated person'}</h3>${h}</section>`;
  }
  // Ficha de una persona de la sala: hechos con su fuente, lo que ofrece y busca, y sus enlaces.
  // Lo que investigó el equipo en LinkedIn y en la web: trayectoria, estudios, GitHub, proyectos, hackathons, premios y posts.
  function deepHTML(d) {
    if (!d || !Object.keys(d).length) return '';
    const a = (u, t) => u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>` : esc(t);
    const li = (xs, f) => (xs || []).length ? `<ul class="plain deep">${xs.map((x) => `<li>${f(x)}</li>`).join('')}</ul>` : '';
    const src = (l, u) => u ? `<a class="tag pub" href="${esc(u)}" target="_blank" rel="noopener">${esc(l)}</a>` : `<span class="tag pub">${esc(l)}</span>`;
    let h = '';
    if ((d.trayectoria || []).length) h += `<h4>Career ${src('LinkedIn', d.linkedin)}</h4>` + li(d.trayectoria, (e) => `<b>${esc(e.titulo || '')}</b>${e.empresa ? ' · ' + esc(e.empresa) : ''}${e.fechas ? `<small>${esc(e.fechas)}</small>` : ''}`);
    if ((d.estudios || []).length) h += `<h4>Education</h4>` + li(d.estudios, (e) => `<b>${esc(e.centro)}</b>${e.titulo ? ' · ' + esc(e.titulo) : ''}`);
    if ((d.skills || []).length) h += `<h4>Skills</h4><div class="chips">${d.skills.map((t) => `<span class="chip">${esc(t)}</span>`).join('')}</div>`;
    if (d.github) h += `<h4>GitHub ${src('GitHub', d.github.url)}</h4>` + (d.github.bio ? `<p class="plainp">${esc(d.github.bio)}</p>` : '') + li(d.github.repos, (r) => `${a(r.url, r.nombre)}${r.desc ? ` — ${esc(r.desc)}` : ''}`);
    if ((d.proyectos || []).length) h += `<h4>Projects</h4>` + li(d.proyectos, (x) => `${a(x.url, x.nombre)}${x.rol ? ` · ${esc(x.rol)}` : ''}${x.resumen ? `<small>${esc(x.resumen)}</small>` : ''}`);
    const wins = [...(d.premios || []).map((x) => ({ t: x.titulo, u: x.url, s: x.fecha })), ...(d.hackathons || []).map((x) => ({ t: `${x.evento}${x.resultado ? ' — ' + x.resultado : ''}`, u: x.url, s: x.proyecto }))];
    if (wins.length) h += `<h4>Hackathons and awards</h4>` + li(wins, (x) => `${a(x.u, x.t)}${x.s ? `<small>${esc(x.s)}</small>` : ''}`);
    const said = [...(d.charlas || []).map((x) => ({ t: x.titulo, u: x.url, s: x.evento })), ...(d.prensa || []).map((x) => ({ t: x.titulo, u: x.url })), ...(d.publicaciones || []).map((x) => ({ t: x.titulo, u: x.url }))];
    if (said.length) h += `<h4>Talks, press and writing</h4>` + li(said, (x) => `${a(x.u, x.t)}${x.s ? `<small>${esc(x.s)}</small>` : ''}`);
    if ((d.posts || []).length) h += `<h4>Recently posted ${src('LinkedIn', d.linkedin)}</h4>` + li(d.posts, (x) => `“${esc(x.texto)}”${x.hace ? `<small>${esc(x.hace)} ago</small>` : ''}`);
    return h ? `<section class="social deepsec"><h3>Researched profile</h3>${h}</section>` : '';
  }
  function salaHTML(x, title, deep) {
    const row = (i, label, v, extra) => `<div class="srow">${i ? ic(i) : '<span class="i"></span>'}<span class="sl">${label}</span><span class="sv">${v}</span>${extra || ''}</div>`;
    const ICL = { linkedin: 'in', web: 'web', github: 'link', proyecto: 'link', agenda: 'link' };
    let h = '';
    if ((x.hechos || []).length) h += `<ul class="proofs facts">${x.hechos.map((t) => `<li><span>${esc(t.texto)}</span>${srcTag(t)}</li>`).join('')}</ul>`;
    const lst = (t, xs) => (xs || []).length ? `<h4>${t}</h4><ul class="plain">${xs.map((v) => `<li>${esc(v.replace(/^(Probable|Likely):\s*/i, ''))}${/^(Probable|Likely)/i.test(v) ? ' <span class="tag prep">inferred</span>' : ''}</li>`).join('')}</ul>` : '';
    h += lst('Offers', x.ofrece) + lst('Looking for', x.busca);
    if ((x.enlaces || []).length) h += `<h4>Links they publish</h4>` + x.enlaces.map((e) => row(ICL[e.tipo] || 'link', esc(e.tipo.charAt(0).toUpperCase() + e.tipo.slice(1)), `<a href="${esc(e.url)}" target="_blank" rel="noopener">${esc(e.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))}</a>`)).join('');
    if (!h) h = '<p class="none">Nothing public beyond the name. Better nothing than made up.</p>';
    return `<section class="social"><h3>${esc(title)}</h3>${h}</section>${deepHTML(deep)}`;
  }
  function fichaHTML() {
    const f = state.f.ficha, q = state.f.quien, im = state.f.importado;
    const chips = [...(f.sala.roles || []), ...(f.sala.sectores || [])].map((t) => `<span class="chip">${esc(t)}</span>`).join('');
    return `<article class="card top ficha" style="--c:${DECKS.ficha.c}">
      <div class="head">${avatar(Object.assign({ id: state.id }, q), 'big')}<h2>${esc(q.nombre)}</h2><p class="sub">${esc(q.rol)}${q.empresa ? ' · ' + esc(q.empresa) : ''}${f.ciudad ? ' · ' + esc(f.ciudad) : ''}</p>
        <p class="kpis"><b>${im.hechos}</b> sourced facts<b>${im.linkedin || 0}</b> from LinkedIn<b>${(state.f.barajas.sala || []).length}</b> people for you</p>
        ${state.f.incompleto ? '<p class="warnbox">Incomplete profile: you don’t publish what you look for or offer, so your matches are weaker. We still built your demo.</p>' : ''}
        ${chips ? `<div class="chips">${chips}</div>` : ''}</div>
      <div class="body">${salaHTML(f.sala, 'Everything public about you', f.profundo)}
        <p class="fine">Only professional data you or your work publish. No email, phone or address in this version. If something is wrong, it gets fixed or deleted.</p></div></article>`;
  }
  function renderPile() {
    const pile = app.querySelector('#pile');
    const acts = app.querySelector('.actions');
    if (state.deck === 'ficha') {
      pile.innerHTML = fichaHTML();
      acts.innerHTML = `<button class="go" id="tosala">Who to message${ic('send')}</button>`;
      acts.querySelector('#tosala').onclick = () => { state.deck = 'sala'; renderDecks(); renderPile(); };
      return;
    }
    if (!acts.querySelector('#no')) {
      acts.innerHTML = `<button class="pass" id="no">${ic('x')}Skip</button><button class="go" id="yes">Write message${ic('send')}</button>`;
      acts.querySelector('#no').onclick = () => swipe(-1);
      acts.querySelector('#yes').onclick = () => swipe(1);
    }
    const cards = state.f.barajas[state.deck];
    const i = state.idx[state.deck];
    const rest = cards.slice(i, i + 3);
    app.querySelectorAll('.actions button').forEach((b) => (b.disabled = !rest.length));
    if (!rest.length) {
      pile.innerHTML = `<div class="empty"><b>${cards.length ? "You've seen the whole line" : 'No stops on this line'}</b><span>${cards.length ? 'Try another line above.' : state.deck === 'sala' && state.obj === 'inversion' ? 'Nobody in the room publishes that they invest. Better nothing than filler.' : state.deck === 'sala' && state.obj ? 'Nobody in the room fits this goal with a checkable reason.' : state.deck === 'sala' ? "You don't publish what you look for or offer. Add it to your BuilderBase bio and ReiNet will recommend people." : 'The engine found no checkable reason. Better nothing than filler.'}</span></div>`;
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
    el.innerHTML = `<div class="in" role="dialog" aria-label="First step" style="--c:${d.c}">
      <h3>${c.baraja === 'eventos' ? 'Event ready' : 'First message to ' + esc((c.persona.nombre || '').split(' ')[0])}</h3>
      <p class="who2">${to ? `Para <code>${esc(to.valor)}</code> ${to.fuente === 'ficticio' ? tag('ficticio') : to.url ? `<a class="tag pub" href="${esc(to.url)}" target="_blank" rel="noopener">source</a>` : ''}` : c.persona ? 'No public email: message them on the profile they do publish, or find them at their table.' : esc(c.evento.nombre)}</p>
      <textarea aria-label="Message">${esc(s.mensaje)}</textarea>
      <div class="row"><button class="go" id="cp">${ic('copy')}Copy message</button>${c.evento ? `<a class="ghost" href="${esc(c.evento.url)}" target="_blank" rel="noopener">${ic('ext')}Open on Luma</a>` : ''}<button class="ghost" id="cl">Keep browsing</button></div>
      <p class="fine"><b>You send it.</b> The agent never writes on your behalf. Drafted with a ${esc(s.redactado_por === 'plantilla determinista' ? 'deterministic template' : s.redactado_por)}${s.claude.activo ? ' and Claude' : ''}. ${esc(s.claude.nota)}</p></div>`;
    app.appendChild(el);
    const close = () => el.remove();
    el.querySelector('#cl').onclick = close;
    el.onclick = (e) => { if (e.target === el) close(); };
    el.querySelector('#cp').onclick = async () => {
      try { await navigator.clipboard.writeText(el.querySelector('textarea').value); toast('Copied. Now you send it.'); } catch (e) { toast('Select the text and copy it by hand'); }
    };
    el.querySelector('#cp').focus();
  }

  const pre = new URLSearchParams(location.search).get('p');
  if (pre && D.feeds[pre]) feed(pre, D.feeds[pre]); else home();
})();
