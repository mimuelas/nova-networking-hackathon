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
    save: '<path d="M6 4h12v17l-6-4-6 4V4Z"/>',
    bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4l2-2ZM10 20a2 2 0 0 0 4 0"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
    up: '<path d="M12 16V4M6 10l6-6 6 6M4 20h16"/>',
    down: '<path d="M12 4v12M6 10l6 6 6-6M4 20h16"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z"/>',
  };
  const ic = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;

  // ---------- fuentes ----------
  const SRC = { dataset: ['ds', 'dataset'], luma: ['lu', 'Luma · real'], 'perfil público': ['pub', 'public profile'], 'public profile': ['pub', 'public profile'], preparado: ['prep', 'prepared'], ejemplo: ['prep', 'example'], ficticio: ['prep', 'fictional'] };
  const tag = (f) => { const [c, l] = SRC[f] || ['prep', f]; return `<span class="tag ${c}">${esc(l)}</span>`; };
  const HF = { 'bio BuilderBase': 'BuilderBase', 'web propia': 'own site', GitHub: 'GitHub', prensa: 'press', 'web de la empresa': 'company', 'otra web': 'web', LinkedIn: 'LinkedIn', Nova: 'Nova' };
  const srcTag = (h) => { const l = HF[h.fuente] || h.fuente || 'source'; return h.url ? `<a class="tag pub" href="${esc(h.url)}" target="_blank" rel="noopener">${esc(l)}</a>` : `<span class="tag pub">${esc(l)}</span>`; };

  // ---------- líneas (barajas) ----------
  const DECKS = {
    reactivar: { label: 'Reconnect', k: 'R', c: '#111110', desc: "People you already know and haven't talked to in a while. Only shown when there is a reason to write today." },
    conocer: { label: 'Meet', k: 'C', c: '#111110', desc: 'Who is inside your target company and who can introduce you.' },
    rutas: { label: 'Paths', k: 'T', c: '#111110', desc: 'People who already walked the path you want, stop by stop.' },
    eventos: { label: 'Events', k: 'E', c: '#111110', desc: `Real Luma events in Madrid, checked on ${D.luma.consultado}.` },
    ficha: { label: 'Your profile', k: 'You', c: '#111110', desc: 'Everything public about you, each fact with its source. This is what ReiNet uses to recommend people.' },
    sala: { label: 'Who to message', k: 'S', c: '#111110', desc: 'People at the hackathon today worth messaging, with the reason and the first message. Pick what for.' },
    jurado: { label: 'Jury', k: 'J', c: '#111110', desc: 'What each jury member cares about and what you have in common.' },
  };
  Object.assign(DECKS, {
    vender: { label: 'Leads', k: 'L', c: '#111110', desc: 'People in the room who could buy what you offer, with the reason and the first message.' },
    contratar: { label: 'Hire', k: 'H', c: '#111110', desc: 'People in the room who could join you, and Nova for everyone outside it.' },
    socio: { label: 'Co-founder', k: 'Co', c: '#111110', desc: 'People whose skills complement yours and who want to build.' },
    inversion: { label: 'Investment', k: '€', c: '#111110', desc: 'People in the room who invest or bring founders and money together.' },
    modelos: { label: 'Role models', k: 'M', c: '#111110', desc: 'People who already walked a path like yours, stop by stop. Ask them how they did it.' },
  });
  const SC = D.sala_cifras || { personas: D.sala.length, datos: 0, objetivos: {} };
  const B = (D.feeds.EMPRESA || {}).busquedas || {};
  const BC = { recruiter: ['#111110', 'R'], freelance: ['#111110', 'F'], ponentes: ['#111110', 'P'] };
  Object.entries(B).forEach(([k, b]) => (DECKS[k] = { label: b.quien, k: BC[k][1], c: BC[k][0], desc: `Sample search: “${b.consulta}”${b.ciudad ? ' in ' + b.ciudad : ''}. Dataset profiles, with how they prefer to be contacted.` }));

  const initials = (n) => (n || '?').split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  const hue = (s) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360; return `hsl(48 3% ${26 + (h % 4) * 5}%)`; };
  // Foto si la hay (BuilderBase o LinkedIn); si no, iniciales.
  const avatar = (p, cls = '') => {
    const ini = `<span class="av ${cls}" style="--c:${hue((p && (p.id || p.nombre)) || '?')}">${esc(initials(p && p.nombre))}</span>`;
    return p && p.foto ? `<span class="avwrap ${cls}"><img class="av ph ${cls}" src="${esc(p.foto)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.classList.add('nf')">${ini}</span>` : ini;
  };
  // «hace» viene en español del LinkedIn leído: se traduce al pintarlo.
  const ago = (h) => String(h || '').replace(/semanas?/, (m) => (m.endsWith('s') ? 'weeks' : 'week')).replace(/meses/, 'months').replace(/\bmes\b/, 'month').replace(/d[ií]as?/, (m) => (m.endsWith('s') ? 'days' : 'day')).replace(/años?/, (m) => (m.endsWith('s') ? 'years' : 'year')).replace(/horas?/, (m) => (m.endsWith('s') ? 'hours' : 'hour')) + ' ago';
  const LG = window.LOGOS || {};
  const lg = (t) => LG[t] || esc(t); // logo real si lo hay; si no, la inicial
  const roundel = (txt, color, cls = '') => `<span class="rd ${cls}${LG[txt] ? ' lg' : ''}" style="--c:${color}">${lg(txt)}</span>`;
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
        <p class="hint">Tap your name: connect your accounts, confirm what we found, answer three questions and get your people.</p>
        <label class="search">${ic('search')}<input id="qs" placeholder="Your name or your team" autocomplete="off"></label>
        <div id="slist"></div>
      </section>
      <div class="sign">${LEMA}</div>
      <div class="net" aria-label="How ReiNet fits with what you already use">
        <div class="nrow">${roundel('S', '#63625d')}<span><b>Shakers</b> gives you projects inside its marketplace</span></div>
        <div class="nrow">${roundel('N', '#63625d')}<span><b>Nova</b> gives recruiters candidates</span></div>
        <div class="nrow hub">${roundel('Rn', '#ff5a1f', 'big')}<span><b>ReiNet</b> enriches each person with what they publish and tells you who to message and what to say</span></div>
      </div>
      <section class="sec"><h2>Or try a simulated person from the dataset</h2>
        <label class="search">${ic('search')}<input id="q" placeholder="Name, role, city or R0xx" autocomplete="off"></label>
        <div id="list"></div>
        <p class="hint">${D.selector.length} job seekers, simulated by the hackathon organisers (their data is in Spanish).</p>
      </section>
      <section class="sec biz"><h2>Hiring or sourcing?</h2>
        ${who({ id: 'EMPRESA', nombre: 'Company, recruiter or organiser' }, 'Find profiles with the reason and how to contact them', roundel('Rn', '#111110', 'av'))}
      </section>
      <footer class="note">Only public professional data, each fact with its source. No emails, phones or addresses in this version. <a href="live.html">Live agent</a> · <a href="how.html">How it works</a></footer>
    </div>`;
    const list = app.querySelector('#list');
    const n = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const render = (q) => {
      const items = D.selector.filter((p) => !q || n(`${p.nombre} ${p.rol} ${p.ciudad} ${p.id}`).includes(n(q))).slice(0, q ? 30 : 5);
      list.innerHTML = items.length ? items.map((p) => who(p, `${p.id} · ${p.rol} · ${p.ciudad}${p.id === D.demo ? ' · suggested for the demo' : ''}`)).join('') : '<p class="hint">Nobody matches that search.</p>';
      bind(list);
    };
    const bind = (root) => root.querySelectorAll('.who').forEach((b) => (b.onclick = () => (b.dataset.id.startsWith('S-') ? onboard : connect)(b.dataset.id)));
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
      ['N', 'Nova', `companies and careers of ${D.nova && D.nova.gente ? D.nova.gente + ' people in the room' : 'the room'}, read-only via its MCP`, 'real', 'ya'],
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
    const stop = ([b, nm, how, kind, g], k) => `<li class="stop ${g}" id="s${k}"><span class="badge">${lg(b)}</span><span class="sx"><b>${esc(nm)}</b><small>${esc(how)}</small></span><span class="st"><i class="k ${kind}">${kind === 'real' ? 'real' : 'simulated'}</i><em></em></span></li>`;
    const grp = (g) => srcs.map((x, k) => (x[4] === g ? stop(x, k) : '')).join('');
    app.innerHTML = `<div class="screen connect">
      <h1>${emp ? 'Connecting your tools' : 'Enriching your profile'}</h1>
      <p class="simnote">Simulated unless marked real. No account is connected in the demo.</p>
      <ol class="map">
        <li class="leg">You already use and pay for it · ReiNet talks to its MCP</li>${grp('ya')}
        <li class="leg">What ReiNet adds on top</li>${grp('suma')}
        <li class="stop end" id="send"><span class="badge">${lg('Rn')}</span><span class="sx"><b>Your feed</b><small id="imp">preparing…</small></span></li>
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

  // ---------- onboarding: conectar, confirmar lo que entendemos, tres preguntas ----------
  // Como Shakers: el MCP se añade a tu IA con una URL o un comando, y el onboarding pasa dentro del chat.
  // La web lo enseña paso a paso. Lo que no está conectado de verdad lleva la etiqueta «simulated».
  const MCP_URL = 'https://mcp.reinet.dev/mcp';
  const STEPS = ['Connect', 'About you', 'What for', 'Your people'];
  const steps = (n) => `<ol class="obsteps" aria-label="Step ${n + 1} of 4">${STEPS.map((s, i) => `<li class="${i < n ? 'done' : i === n ? 'on' : ''}"><i></i><small>${s}</small></li>`).join('')}</ol>`;
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem('reinet.' + k)); return v == null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('reinet.' + k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento: la demo sigue */ } },
  };
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const clean = (v) => String(v || '').replace(/^(Probable|Likely):\s*/i, '');
  const first = (s) => String(s || '').split(' ')[0];
  async function copy(t) { try { await navigator.clipboard.writeText(t); toast('Copied'); } catch (e) { toast('Select it and copy it by hand'); } }
  let ob = null;

  const AIS = [
    ['Claude', 'Claude web or Desktop → Settings → Connectors → Add custom connector → paste the URL.', MCP_URL, false],
    ['ChatGPT', 'Settings → Apps and connectors → Create (developer mode) → paste the URL.', MCP_URL, false],
    ['Claude Code', 'Run it in your terminal, from the repo folder. This one works today.', 'claude mcp add reinet -- python -I reinet/motor/mcp_server.py', true],
    ['Cursor · Codex', 'Add it to your MCP config file.', `{ "mcpServers": { "reinet": { "url": "${MCP_URL}" } } }`, false],
  ];
  const PROMPT = 'Connect to ReiNet and run my onboarding: read my public profile and the accounts I connect, tell me what you understood about me, ask me 3 questions about who I am looking for, and show me who to message this week, with the reason and a first message that I send myself.';

  // [grupo, insignia, nombre, qué lee, por dónde, encendido, real, resultado]
  function sourcesFor(f) {
    const d = f.ficha.profundo || {}, s = f.ficha.sala || {};
    const li = (s.enlaces || []).find((e) => e.tipo === 'linkedin');
    const gh = d.github;
    const deep = ['ahora', 'trayectoria', 'estudios', 'skills', 'proyectos', 'hackathons', 'premios', 'charlas', 'prensa', 'publicaciones', 'posts'].reduce((n, k) => n + (d[k] || []).length, 0);
    const nova = (s.hechos || []).some((h) => h.fuente === 'Nova');
    return [
      ['people', 'G', 'Gmail', 'who you write to and how often, plus event tickets. Never the message bodies', 'ReiNet connector', true, false, 'contacts and tickets'],
      ['people', 'Ca', 'Google Calendar · Outlook', 'who you met and when', 'ReiNet connector', true, false, 'meetings'],
      ['people', 'in', 'LinkedIn connections', 'who you know and where they work, with your own session, at human pace', 'Unipile, the engine Nova uses', false, false, 'connections'],
      ['people', 'Cr', 'CRM or Notion', 'the contacts you already track: HubSpot, Pipedrive, Attio, Notion', 'ReiNet connector', false, false, 'contacts'],
      ['people', 'Ph', 'Phone contacts', 'a vCard you export: names and companies only', 'file upload', false, false, 'contacts'],
      ['work', 'in', 'LinkedIn profile', li ? li.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '') : 'paste your profile link', 'public link', true, !!li, `${f.importado.linkedin || 0} facts`],
      ['work', 'BB', 'BuilderBase', 'your hackathon bio, written by you', 'public profile', true, true, `${(s.ofrece || []).length} offers · ${(s.busca || []).length} looking for`],
      ['work', 'GH', 'GitHub', 'your repos and what you build', 'public', !!gh, !!gh, gh ? `${(gh.repos || []).length} repos` : 'nothing found'],
      ['work', 'W', 'Your site, projects and press', 'what you link and what is published about your work', 'Firecrawl', true, true, `${deep} researched items`],
      ['work', 'N', 'Nova', 'your company: funding, size and team', 'its MCP, read-only', true, nova, nova ? 'company facts' : 'no company match'],
      ['work', 'S', 'Shakers', 'your freelance profile and projects', 'its MCP', false, false, 'profile'],
      ['events', 'Tk', 'Tickets in your inbox', 'Luma, Eventbrite, Meetup and Tito confirmations', 'from Gmail', true, false, 'events you go to'],
      ['events', 'L', 'Luma', `events in Madrid, checked on ${D.luma.consultado}`, 'public', true, true, `${(f.barajas.eventos || []).length} events for you`],
      ['events', 'Mu', 'Eventbrite · Meetup', 'groups and events you follow', 'ReiNet connector', false, false, 'groups'],
      ['voice', 'X', 'X · YouTube · podcasts', 'what you publish and who you talk to', 'public', false, false, 'posts'],
      ['voice', 'IG', 'Instagram', 'business accounts only, and only what is public', 'public', false, false, 'profile'],
    ];
  }

  function onboard(id) {
    const f = D.feeds[id];
    ob = { id, f, me: null, ask: null };
    const SRCS = sourcesFor(f);
    const GR = { people: ['Your people', 'who you already know'], work: ['Your work', 'what you do'], events: ['Your events', 'where you go'], voice: ['Your voice', 'what you publish'] };
    const k = (r) => `<i class="k ${r ? 'real' : 'sim'}">${r ? 'real' : 'simulated'}</i>`;
    app.innerHTML = `<div class="screen ob">
      <div class="obtop"><button class="iconbtn" id="back" aria-label="Back to start">${ic('back')}</button>${steps(0)}</div>
      <header class="obh"><h1>Connect once. Your agent reads, you decide.</h1>
        <p>Add ReiNet to the AI you already use, then choose what it can read. Nothing is ever sent on your behalf.</p></header>
      <section class="obsec"><h2>Add ReiNet to your AI</h2>
        <div class="aitabs" role="tablist">${AIS.map((a, i) => `<button role="tab" data-i="${i}" aria-selected="${i === 0}">${esc(a[0])}</button>`).join('')}</div>
        <div class="aibox" id="aibox"></div>
        <details class="prompt"><summary>No connectors? Paste this prompt in any chat</summary><p>${esc(PROMPT)}</p><button class="mini" id="cpp">${ic('copy')}Copy prompt</button></details>
        <p class="fine">Same pattern as Shakers: one URL or <code>npx shakers-cli mcp install</code>, and the onboarding happens inside your chat.</p>
      </section>
      <section class="obsec"><h2>Choose what it can read</h2>
        ${Object.entries(GR).map(([g, [t, s]]) => `<h3>${t}<small>${s}</small></h3><ul class="srcs">${SRCS.map((x, i) => x[0] === g ? `<li id="src${i}"><label><input type="checkbox" data-i="${i}"${x[5] ? ' checked' : ''}><span class="badge">${lg(x[1])}</span><span class="sx"><b>${esc(x[2])}</b><small>${esc(x[3])}</small><em>via ${esc(x[4])} ${k(x[6])}</em></span><span class="sw" aria-hidden="true"></span></label></li>` : '').join('')}</ul>`).join('')}
        <p class="fine">ReiNet's own connectors sign in to Gmail, Calendar, Notion or your CRM directly, read-only, with no third party in between. The same connection serves every agent you use. You can switch anything off later.</p>
      </section>
      <div class="obbar"><span id="cnt"></span><button class="go" id="read">Read my sources${ic('send')}</button></div>
    </div>`;
    app.querySelector('#back').onclick = home;
    const box = app.querySelector('#aibox');
    const tab = (i) => {
      const a = AIS[i];
      app.querySelectorAll('.aitabs button').forEach((b) => b.setAttribute('aria-selected', String(+b.dataset.i === i)));
      box.innerHTML = `<p>${esc(a[1])}</p><div class="code"><code>${esc(a[2])}</code><button class="mini" id="cpa">${ic('copy')}Copy</button></div><p class="fine">${a[3] ? '<i class="k real">real</i> Local MCP server in this repo: mi_ficha, a_quien_escribir, preparar_mensaje.' : '<i class="k sim">planned</i> Remote address once we deploy. Today the demo runs locally.'}</p>`;
      box.querySelector('#cpa').onclick = () => copy(a[2]);
    };
    app.querySelectorAll('.aitabs button').forEach((b) => (b.onclick = () => tab(+b.dataset.i)));
    tab(0);
    app.querySelector('#cpp').onclick = () => copy(PROMPT);
    const cnt = () => (app.querySelector('#cnt').textContent = `${app.querySelectorAll('.srcs input:checked').length} of ${SRCS.length} sources on`);
    app.querySelectorAll('.srcs input').forEach((x) => (x.onchange = cnt));
    cnt();
    app.querySelector('#read').onclick = async (e) => {
      e.currentTarget.disabled = true;
      app.querySelectorAll('.srcs input').forEach((x) => (x.disabled = true));
      const on = [...app.querySelectorAll('.srcs input:checked')].map((x) => +x.dataset.i);
      for (const i of on) {
        const li = app.querySelector('#src' + i);
        li.classList.add('reading');
        li.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        await sleep(160);
        li.classList.add('read');
        li.querySelector('label').insertAdjacentHTML('beforeend', `<span class="res">${esc(SRCS[i][7])}</span>`);
      }
      await sleep(450);
      obAbout();
    };
  }

  // Paso 2: «esto es lo que entendemos de ti». Se confirma o se corrige; lo que falta se pide en una línea.
  function obAbout() {
    const f = ob.f, q = f.quien, s = f.ficha.sala || {}, d = f.ficha.profundo || {};
    ob.me = ob.me || {
      rol: q.rol || '', donde: [q.empresa ? q.empresa.replace(/^team /, 'Team ') : '', f.ficha.ciudad || 'Madrid'].filter(Boolean).join(' · '),
      roles: [...(s.roles || [])].filter((r) => r !== 'jury'), sectores: [...(s.sectores || [])],
      ofrece: (s.ofrece || []).map(clean).join('\n'), busca: (s.busca || []).map(clean).join('\n'),
      skills: (d.skills || []).slice(0, 8), orig: clean((s.busca || [])[0] || ''),
    };
    const m = ob.me, now = (d.trayectoria || [])[0];
    const chips = (key, xs) => `<div class="chips ed" data-key="${key}">${xs.map((t) => `<button class="chip on" data-v="${esc(t)}" aria-pressed="true">${esc(t)}<span aria-hidden="true">×</span></button>`).join('')}<input class="addchip" placeholder="+ add" aria-label="Add"></div>`;
    const row = (label, src, body, cls = '') => `<div class="abrow ${cls}"><div class="abl"><span>${label}</span>${src}</div>${body}</div>`;
    const t = (l) => `<span class="tag pub">${l}</span>`;
    app.innerHTML = `<div class="screen ob">
      <div class="obtop"><button class="iconbtn" id="back" aria-label="Back">${ic('back')}</button>${steps(1)}</div>
      <header class="obh"><h1>This is what we understood about you.</h1><p>Fix anything that is wrong. It is what ReiNet will use to pick people for you.</p></header>
      <article class="about">
        <div class="abhead">${avatar(Object.assign({ id: ob.id }, q), 'big')}<div><b>${esc(q.nombre)}</b><small>${esc(f.importado.hechos)} sourced facts${now ? ' · now ' + esc(now.titulo) + (now.empresa ? ' at ' + esc(now.empresa) : '') : ''}</small></div></div>
        ${row('What you do', t('BuilderBase'), `<input class="fld" id="f_rol" value="${esc(m.rol)}">`)}
        ${row('Where', t('BuilderBase'), `<input class="fld" id="f_donde" value="${esc(m.donde)}">`)}
        ${row('Your role', t('engine'), chips('roles', m.roles))}
        ${row('Sectors', t('engine'), chips('sectores', m.sectores))}
        ${row('You offer', t('BuilderBase'), `<textarea class="fld" id="f_ofrece" rows="3" placeholder="What you can help others with">${esc(m.ofrece)}</textarea>`, m.ofrece ? '' : 'miss')}
        ${row('You look for', t('BuilderBase'), `<textarea class="fld" id="f_busca" rows="2" placeholder="We couldn't find this. One line is enough">${esc(m.busca)}</textarea>`, m.busca ? '' : 'miss')}
        ${m.skills.length ? row('Skills', t('LinkedIn'), `<div class="chips">${m.skills.map((x) => `<span class="chip">${esc(x)}</span>`).join('')}</div>`) : ''}
        ${!m.busca || !m.ofrece ? '<p class="warnbox">We are missing what you look for or offer. Add one line and your matches get much better.</p>' : ''}
      </article>
      <div class="obbar"><button class="ghost" id="full">See everything we found</button><button class="go" id="ok">That's me${ic('send')}</button></div>
    </div>`;
    app.querySelector('#back').onclick = () => onboard(ob.id);
    app.querySelectorAll('textarea.fld').forEach((t) => { const fit = () => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 4 + 'px'; }; t.oninput = fit; requestAnimationFrame(fit); });
    app.querySelectorAll('.chips.ed').forEach((box) => {
      box.querySelectorAll('.chip').forEach((c) => (c.onclick = () => c.remove()));
      const inp = box.querySelector('.addchip');
      inp.onkeydown = (e) => {
        if (e.key !== 'Enter' || !inp.value.trim()) return;
        inp.insertAdjacentHTML('beforebegin', `<button class="chip on" data-v="${esc(inp.value.trim())}" aria-pressed="true">${esc(inp.value.trim())}<span aria-hidden="true">×</span></button>`);
        inp.previousElementSibling.onclick = (ev) => ev.currentTarget.remove();
        inp.value = '';
      };
    });
    const save = () => {
      m.rol = app.querySelector('#f_rol').value.trim(); m.donde = app.querySelector('#f_donde').value.trim();
      m.ofrece = app.querySelector('#f_ofrece').value.trim(); m.busca = app.querySelector('#f_busca').value.trim();
      app.querySelectorAll('.chips.ed').forEach((b) => (m[b.dataset.key] = [...b.querySelectorAll('.chip')].map((c) => c.dataset.v)));
    };
    app.querySelector('#full').onclick = () => { save(); feed(ob.id, ob.f); };
    app.querySelector('#ok').onclick = () => { save(); obAsk(); };
  }

  // Paso 3: tres preguntas con chips, y una frase opcional que las rellena sola (como Nova).
  const GOALS = [['vender', 'Clients and leads'], ['contratar', 'Hire'], ['socio', 'Co-founder'], ['inversion', 'Investment'], ['eventos', 'Events and afterworks'], ['modelos', 'Role models and roadmaps']];
  const WHO = { Founders: ['founder'], 'Engineers and CTOs': ['engineering', 'data & AI'], Designers: ['design'], 'Product people': ['product'], 'Sales and growth': ['business'], Researchers: ['research'], Students: ['student'] };
  const WHEN = ['This week', 'This month', 'No rush'], WHERE = ['Madrid', 'Online', 'Anywhere'];
  const SECTS = ['AI', 'agents', 'B2B SaaS', 'fintech', 'health', 'marketing', 'education', 'developer tools', 'e-commerce', 'cybersecurity', 'creators', 'legal'];
  function parseAsk(t) {
    const n = norm(t), g = [], w = [], s = [];
    const on = (re, arr, v) => { if (re.test(n) && !arr.includes(v)) arr.push(v); };
    on(/client|customer|lead|sell|sales|buyer|vend|venta|businesses that|that want to see/, g, 'vender');
    on(/hire|hiring|contrat|recruit|talent|\bcto\b|developer|engineer|\bdev\b/, g, 'contratar');
    on(/co-?founder|cofundador|socio|partner/, g, 'socio');
    on(/invest|funding|\bfund|ronda|\bvc\b|angel|raise/, g, 'inversion');
    on(/event|afterwork|tardeo|meetup|drinks|conference|charla/, g, 'eventos');
    on(/\bmentor\b|role model|referente|roadmap|hoja de ruta|learn from|like me/, g, 'modelos');
    on(/founder|ceo|fundador/, w, 'Founders');
    on(/\bcto\b|engineer|developer|technical|tecnic|\bdev\b/, w, 'Engineers and CTOs');
    on(/design|disen/, w, 'Designers');
    on(/product/, w, 'Product people');
    on(/sales|growth|marketing|ventas/, w, 'Sales and growth');
    on(/research|investiga/, w, 'Researchers');
    SECTS.forEach((x) => on(new RegExp('\\b' + norm(x).replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&') + '\\b'), s, x));
    on(/\bia\b|\bai\b|inteligencia artificial/, s, 'AI');
    on(/online course|infoproduct|curso|mentoria|mentorship/, s, 'creators');
    const when = /this week|esta semana|today|hoy|tomorrow|manana/.test(n) ? 'This week' : /this month|este mes/.test(n) ? 'This month' : null;
    const where = /madrid/.test(n) ? 'Madrid' : /online|remote|remoto/.test(n) ? 'Online' : null;
    return { g, w, s, when, where };
  }
  function obAsk() {
    const m = ob.me;
    const guess = parseAsk(`${m.busca} ${m.ofrece}`);
    const a = ob.ask || { goals: guess.g.slice(0, 2), who: guess.w.slice(0, 2), sectors: [...new Set([...m.sectores.filter((x) => SECTS.includes(x)), ...guess.s])].slice(0, 3), when: 'This week', where: 'Madrid', frase: '' };
    if (!a.goals.length) a.goals = ['vender'];
    const sects = [...new Set([...m.sectores, ...SECTS])];
    const chip = (grp, v, l, onv) => `<button class="chip pick${onv ? ' on' : ''}" data-g="${grp}" data-v="${esc(v)}" aria-pressed="${onv}">${esc(l)}</button>`;
    app.innerHTML = `<div class="screen ob">
      <div class="obtop"><button class="iconbtn" id="back" aria-label="Back">${ic('back')}</button>${steps(2)}</div>
      <header class="obh"><h1>Three questions, then your people.</h1><p>We filled them in from your profile. Change anything, or say it in one sentence.</p></header>
      <label class="search frase">${ic('pen')}<input id="frase" placeholder="e.g. a technical co-founder in fintech, and AI events this week" value="${esc(a.frase)}" autocomplete="off"></label>
      <section class="obsec q"><h2><span class="qn">1</span>What are you looking for?</h2><div class="chips">${GOALS.map(([v, l]) => chip('goals', v, l, a.goals.includes(v))).join('')}</div></section>
      <section class="obsec q"><h2><span class="qn">2</span>Who?</h2><div class="chips">${Object.keys(WHO).map((v) => chip('who', v, v, a.who.includes(v))).join('')}</div>
        <div class="chips sm">${sects.map((v) => chip('sectors', v, v, a.sectors.includes(v))).join('')}</div></section>
      <section class="obsec q"><h2><span class="qn">3</span>When and where?</h2><div class="chips">${WHEN.map((v) => chip('when', v, v, a.when === v)).join('')}</div><div class="chips">${WHERE.map((v) => chip('where', v, v, a.where === v)).join('')}</div></section>
      <div class="thinking" id="think" hidden></div>
      <div class="obbar"><span id="sum"></span><button class="go" id="find">Find my people${ic('send')}</button></div>
    </div>`;
    app.querySelector('#back').onclick = obAbout;
    const single = { when: 1, where: 1 };
    const paint = () => {
      app.querySelectorAll('.chip.pick').forEach((c) => {
        const g = c.dataset.g, v = c.dataset.v;
        const onv = single[g] ? a[g] === v : a[g].includes(v);
        c.classList.toggle('on', onv); c.setAttribute('aria-pressed', String(onv));
      });
      app.querySelector('#find').disabled = !a.goals.length;
      app.querySelector('#sum').textContent = a.goals.length ? `${a.goals.length} ${a.goals.length === 1 ? 'goal' : 'goals'} · ${a.when.toLowerCase()} · ${a.where}` : 'Pick at least one goal';
    };
    app.querySelectorAll('.chip.pick').forEach((c) => (c.onclick = () => {
      const g = c.dataset.g, v = c.dataset.v;
      if (single[g]) a[g] = v; else a[g] = a[g].includes(v) ? a[g].filter((x) => x !== v) : [...a[g], v];
      paint();
    }));
    let tmo;
    app.querySelector('#frase').oninput = (e) => {
      clearTimeout(tmo);
      tmo = setTimeout(() => {
        a.frase = e.target.value;
        const p = parseAsk(a.frase), add = (k, xs) => xs.forEach((x) => { if (!a[k].includes(x)) a[k].push(x); });
        add('goals', p.g); add('who', p.w); add('sectors', p.s);
        if (p.when) a.when = p.when; if (p.where) a.where = p.where;
        paint();
        app.querySelectorAll('.chip.pick.on').forEach((c) => { c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); });
      }, 350);
    };
    paint();
    app.querySelector('#find').onclick = async () => {
      ob.ask = a;
      const th = app.querySelector('#think');
      th.hidden = false;
      const nb = D.nova && D.nova.busqueda;
      const lines = [`Reading ${SC.personas} people in the room`, a.goals.includes('contratar') && nb ? `Asking Nova: ${nb.total} profiles outside the room` : `Checking ${SC.datos} sourced facts`, a.goals.includes('eventos') ? 'Checking Luma for this week' : 'Ranking by your three answers', 'Drafting first messages'];
      th.innerHTML = lines.map((l) => `<p>${esc(l)}</p>`).join('');
      th.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      for (const p of th.querySelectorAll('p')) { p.classList.add('on'); await sleep(260); p.classList.add('ok'); }
      await sleep(250);
      results();
    };
  }

  // Paso 4: cada objetivo es una línea propia; se ordena con las respuestas, sin inventar datos.
  const dnc = () => store.get('dnc.' + (ob ? ob.id : ''), []);
  function hitsOf(c) {
    const a = ob.ask, p = c.persona || {}, s = (D.feeds[p.id] && D.feeds[p.id].ficha.sala) || p.sala || {};
    const roles = s.roles || [], secs = (s.sectores || []).map(norm);
    const out = [];
    a.who.forEach((w) => { if ((WHO[w] || []).some((r) => roles.includes(r))) out.push(w); });
    a.sectors.forEach((x) => { if (secs.includes(norm(x))) out.push(x); });
    return out;
  }
  function rank(cards) {
    const no = dnc();
    return cards.filter((c) => !c.persona || !no.includes(c.persona.id)).map((c) => Object.assign({}, c, { _hit: hitsOf(c) }))
      .sort((x, y) => y._hit.length - x._hit.length || (y.encaje ? y.encaje.pct : 0) - (x.encaje ? x.encaje.pct : 0));
  }
  function roleModels() {
    const mine = new Set(ob.ask.sectors.concat(ob.me.sectores).map(norm));
    const me = ob.f.quien, team = (me.empresa || '').replace(/^team /, '');
    const out = [];
    Object.entries(D.feeds).forEach(([pid, g]) => {
      if (!pid.startsWith('S-') || pid === ob.id || dnc().includes(pid)) return;
      const p = g.ficha, tr = (p.profundo || {}).trayectoria || [];
      if (tr.length < 3) return;
      const sec = ((p.sala || {}).sectores || []).filter((x) => mine.has(norm(x)));
      const founder = ((p.sala || {}).roles || []).includes('founder');
      if (!sec.length) return;
      out.push({ score: sec.length * 2 + (founder ? 3 : 0) + Math.min(tr.length, 6) / 2, pid, p, tr, sec, founder });
    });
    return out.sort((x, y) => y.score - x.score).slice(0, 6).map(({ score, pid, p, tr, sec, founder }) => {
      const a0 = tr[tr.length - 1], z = tr[0], fn = first(p.nombre);
      const at = (e) => `${e.titulo}${e.empresa ? ' at ' + e.empresa : ''}`;
      return {
        baraja: 'modelos', id: 'mod-' + pid, persona: Object.assign({ id: pid }, p),
        encaje: { pct: Math.min(92, Math.round((score / 15) * 100)), como: 'shared sectors 2 each · founder 3 · length of the path' },
        titular: at(z), por_que: `${fn} is now ${at(z)}, ${tr.length - 1} stops after starting out. Ask how they made the jump`,
        motivos: [...sec.map((x) => ({ texto: `Same sector as you: ${x}`, fuente: 'public profile' })), ...(founder ? [{ texto: 'Founded something: can tell you how', fuente: 'public profile' }] : [])],
        etapas2: tr.slice(0, 5).reverse(),
        primer_paso: { mensaje: `Hi ${fn}, I'm ${first(me.nombre)}${team ? ' from team ' + team : ''}. We're both at the Claude Community × Nova hackathon. You got to ${at(z)}, and I'm trying to make a similar jump. Could I ask you two questions about how you did it, at the next break?`, redactado_por: 'plantilla determinista', claude: { activo: false, nota: 'In the real version Claude rewrites it in your voice; it never changes who or why.' } },
      };
    });
  }
  function filterEvents(cards) {
    const a = ob.ask, lim = a.when === 'This week' ? '2026-12-20' : a.when === 'This month' ? '2027-01-12' : '9999';
    return cards.filter((c) => c.evento.inicio < lim && (a.where !== 'Online' || /online/i.test(c.evento.lugar)));
  }
  function results() {
    const f = ob.f, os = f.objetivos || {}, decks = {}, order = [];
    Object.values(os).forEach((cs) => cs.forEach((c) => { if (!c.persona.nombre && D.feeds[c.persona.id]) c.persona = D.feeds[c.persona.id].ficha; }));
    ob.ask.goals.forEach((g) => {
      if (g === 'eventos') decks.eventos = filterEvents(f.barajas.eventos || []);
      else if (g === 'modelos') decks.modelos = roleModels();
      else decks[g] = rank(os[g] || (Object.keys(os).length ? [] : f.barajas.sala || []));
      order.push(g);
    });
    order.push('sala', 'ficha');
    if (f.barajas.jurado) order.push('jurado');
    decks.sala = rank(f.barajas.sala || []);
    feed(ob.id, f, { order, decks });
  }

  // ---------- lo que tiene Apollo y nos faltaba: lista, seguimientos, señales, enriquecer tu CSV ----------
  const LK = () => 'list.' + state.id;
  const getList = () => store.get(LK(), []);
  function addToList(c, estado) {
    if (!c.persona) return;
    const p = c.persona.nombre ? c.persona : (D.feeds[c.persona.id] || {}).ficha || c.persona;
    const l = getList().filter((x) => x.pid !== p.id);
    const li = ((p.sala || {}).enlaces || []).find((e) => e.tipo === 'linkedin');
    const fu = estado === 'drafted' ? new Date(Date.parse('2026-12-12') + 5 * 864e5).toISOString().slice(0, 10) : null;
    l.unshift({ pid: p.id, nombre: p.nombre, rol: p.rol || '', foto: p.foto || '', pct: c.encaje ? c.encaje.pct : '', por_que: c.por_que || '', estado, seguimiento: fu, url: li ? li.url : '' });
    store.set(LK(), l);
    paintCounts();
  }
  function paintCounts() {
    const b = app.querySelector('#lst em');
    if (b) { const n = getList().length; b.textContent = n; b.hidden = !n; }
  }
  function signals() {
    const re = /hiring|we're looking|we are looking|estamos buscando|buscamos|join (our|the) team|launching|launch|raised|ronda/i;
    const out = [];
    Object.entries(D.feeds).forEach(([pid, g]) => {
      if (!pid.startsWith('S-') || (state && pid === state.id)) return;
      ((g.ficha.profundo || {}).posts || []).forEach((x) => {
        const t = String(x.texto || '').replace(/^.*?(han compartido esto|ha compartido esto|Editado •)\s*/i, '');
        if (re.test(t)) out.push({ pid, p: g.ficha, t, hace: x.hace, url: (g.ficha.profundo || {}).linkedin });
      });
    });
    return out;
  }
  function panel(html, cls = '') {
    const el = document.createElement('div');
    el.className = 'sheet';
    el.innerHTML = `<div class="in panel ${cls}" role="dialog" style="--c:${DECKS[state.deck].c}">${html}<div class="row"><button class="ghost" data-x>Close</button></div></div>`;
    app.appendChild(el);
    const close = () => el.remove();
    el.querySelectorAll('[data-x]').forEach((b) => (b.onclick = close));
    el.onclick = (e) => { if (e.target === el) close(); };
    return el;
  }
  const PRIV = `<details class="priv"><summary>${ic('shield')}How ReiNet stays on the right side of GDPR</summary><ol>
    <li><b>B2B only.</b> Professional data people publish themselves, each fact with its source. No personal email, phone or home address unless they give it to you.</li>
    <li><b>Legitimate interest, written down.</b> A short assessment (LIA) per use: why you write, why this person, why it does not hurt them.</li>
    <li><b>Say who you are and why.</b> Your name, your team and a reason tied to their work, in the first lines.</li>
    <li><b>Tell them where you found them</b> (GDPR art. 14) and give an easy way out in every first message.</li>
    <li><b>A no is forever.</b> Whoever says no goes to your do-not-contact list and never shows up again.</li>
    <li><b>You send it, one by one.</b> No mass mailing, no automation: at most 20 new people a day.</li>
    <li><b>Delete what goes nowhere.</b> No reply in 90 days, and their data leaves your list.</li></ol></details>`;
  function openList() {
    const l = getList();
    const due = l.filter((x) => x.seguimiento).length;
    const row = (x) => `<li>${avatar({ id: x.pid, nombre: x.nombre, foto: x.foto }, 'sm')}<span class="lt"><b>${esc(x.nombre)}</b><small>${esc(x.rol)}</small></span><span class="ls">${x.estado === 'drafted' ? `<i class="k real">messaged</i>${x.seguimiento ? `<small>follow up ${esc(new Date(x.seguimiento).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }))}</small>` : ''}` : '<i class="k sim">saved</i>'}</span></li>`;
    const el = panel(`<h3>Your list</h3><p class="fine">${l.length} ${l.length === 1 ? 'person' : 'people'} · ${due} follow-up${due === 1 ? '' : 's'} planned. Saved on this device only.</p>
      ${l.length ? `<ul class="plist">${l.map(row).join('')}</ul>` : '<p class="none">Nobody yet. Save a card or write a message and it lands here.</p>'}
      <div class="row"><button class="go" id="csv"${l.length ? '' : ' disabled'}>${ic('down')}Export CSV</button><button class="ghost" id="crm"${l.length ? '' : ' disabled'}>Send to my CRM</button></div>
      <h4>Enrich a list you already have</h4>
      <p class="fine">An event's attendee list, your CRM export, a spreadsheet of names or LinkedIn links. ReiNet fills in role, sourced facts and fit with you.</p>
      <div class="row"><label class="ghost up">${ic('up')}Upload CSV<input type="file" id="file" accept=".csv,.txt" hidden></label><button class="ghost" id="sample">Try a sample</button></div>
      <div id="enr"></div>${PRIV}`);
    const csv = el.querySelector('#csv');
    csv.onclick = () => {
      const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const rows = [['name', 'role', 'fit_pct', 'reason', 'status', 'follow_up', 'profile_url', 'source'], ...l.map((x) => [x.nombre, x.rol, x.pct, x.por_que, x.estado, x.seguimiento || '', x.url, 'ReiNet · public professional data'])];
      const blob = new Blob(['﻿' + rows.map((r) => r.map(q).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'reinet-list.csv'; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      toast('CSV downloaded');
    };
    el.querySelector('#crm').onclick = () => toast('Simulated: it goes to HubSpot, Pipedrive or Attio through the ReiNet connector');
    const enr = el.querySelector('#enr');
    el.querySelector('#file').onchange = async (e) => { const fl = e.target.files[0]; if (fl) enrich(enr, await fl.text()); };
    el.querySelector('#sample').onclick = () => {
      const others = D.sala.filter((p) => p.id !== state.id && !p.jurado).slice(3, 7).map((p) => p.nombre);
      enrich(enr, ['name', ...others, 'Ada Lovelace', 'https://www.linkedin.com/in/example-person'].join('\n'));
    };
  }
  function enrich(box, text) {
    const lines = text.split(/\r?\n/).map((r) => r.split(/[,;\t]/)[0].replace(/^"|"$/g, '').trim()).filter((x) => x && !/^(name|nombre|full name)$/i.test(x)).slice(0, 50);
    const mine = state.f._salaAll || state.f.barajas.sala || [];
    const find = (x) => {
      const n = norm(x);
      if (/linkedin\.com\/in\//.test(n)) {
        const slug = n.split('/in/')[1].replace(/\/.*$/, '');
        return D.sala.find((p) => (((D.feeds[p.id] || {}).ficha || {}).sala || { enlaces: [] }).enlaces.some((e) => norm(e.url).includes('/in/' + slug)));
      }
      const w = n.split(/\s+/).filter((t) => t.length > 1);
      return D.sala.find((p) => { const pn = norm(p.nombre); return w.length > 1 ? w.every((t) => pn.includes(t)) : pn === n; });
    };
    const rows = lines.map((x) => {
      const p = find(x);
      if (!p) return `<li class="miss"><span class="lt"><b>${esc(x)}</b><small>Not in this room. In the product: LinkedIn link plus web research, about 2 credits.</small></span><i class="k sim">not found</i></li>`;
      const g = D.feeds[p.id] || {}, c = mine.find((cc) => cc.persona && cc.persona.id === p.id);
      return `<li>${avatar(p, 'sm')}<span class="lt"><b>${esc(p.nombre)}</b><small>${esc(p.rol)} · ${(g.importado || {}).hechos || 0} sourced facts</small></span><span class="ls">${c && c.encaje ? `<b class="pct">${c.encaje.pct}%</b><small>fit</small>` : '<small>no clear fit</small>'}</span></li>`;
    });
    const ok = rows.filter((r) => !r.startsWith('<li class="miss"')).length;
    box.innerHTML = `<p class="fine"><b>${ok} of ${lines.length}</b> enriched from the room.</p><ul class="plist">${rows.join('')}</ul>`;
  }
  function openSignals() {
    const ss = signals();
    const rules = store.get('rules', { hiring: true, job: true, events: true, posts: false });
    const R = [['hiring', 'Someone who fits your answers posts that they are hiring'], ['job', 'A person on your list changes job or company'], ['events', 'A new event this week in Madrid with people from your list'], ['posts', 'A person on your list posts about your sector']];
    const el = panel(`<h3>Signals</h3><p class="fine">Reasons to write today, read from what people publish. In the product they arrive as alerts.</p>
      <ul class="plist sig">${ss.map((x, i) => `<li>${avatar(x.p, 'sm')}<span class="lt"><b>${esc(x.p.nombre)}</b><small>“${esc(x.t.slice(0, 110))}${x.t.length > 110 ? '…' : ''}”${x.hace ? ' · ' + esc(ago(x.hace)) : ''}</small></span><span class="ls">${x.url ? `<a class="tag pub" href="${esc(x.url)}" target="_blank" rel="noopener">LinkedIn</a>` : ''}<button class="mini" data-w="${i}">Write</button></span></li>`).join('')}</ul>
      <h4>Alert me when</h4><ul class="rules">${R.map(([k, l]) => `<li><label><input type="checkbox" data-r="${k}"${rules[k] ? ' checked' : ''}><span>${esc(l)}</span><span class="sw" aria-hidden="true"></span></label></li>`).join('')}</ul>
      <p class="fine"><i class="k sim">simulated</i> Alerts need the product running in the background. The signals above are real posts.</p>`);
    el.querySelectorAll('[data-r]').forEach((x) => (x.onchange = () => { rules[x.dataset.r] = x.checked; store.set('rules', rules); }));
    el.querySelectorAll('[data-w]').forEach((b) => (b.onclick = () => {
      const x = ss[+b.dataset.w], me = state.f.quien, team = (me.empresa || '').replace(/^team /, '');
      el.remove();
      sheet({ baraja: 'sala', persona: Object.assign({ id: x.pid }, x.p), por_que: 'Signal: ' + x.t.slice(0, 80), primer_paso: { mensaje: `Hi ${first(x.p.nombre)}, I'm ${first(me.nombre)}${team ? ' from team ' + team : ''}. We're both at the Claude Community × Nova hackathon, and I saw your post: “${x.t.slice(0, 70).trim()}…”. Could I steal five minutes at the next break to hear more?`, redactado_por: 'plantilla determinista', claude: { activo: false, nota: 'In the real version Claude rewrites it in your voice; it never changes who or why.' } } });
    }));
  }

  // ---------- feed ----------
  let state;
  function feed(id, f, opts) {
    if (opts) f = Object.assign({}, f, { barajas: Object.assign({}, f.barajas, opts.decks), _salaAll: opts.decks.sala });
    const q = f.quien;
    const ks = opts ? opts.order.filter((k) => k in DECKS && k in f.barajas) : Object.keys(f.barajas).filter((k) => k in DECKS);
    const first = opts ? ks[0] : 'ficha' in f.barajas ? 'ficha' : ks.find((k) => f.barajas[k].length) || ks[ks.length - 1];
    if (f.objetivos && !f._salaAll) {
      f._salaAll = f.barajas.sala;
      Object.values(f.objetivos).forEach((cs) => cs.forEach((c) => { if (!c.persona.nombre && D.feeds[c.persona.id]) c.persona = D.feeds[c.persona.id].ficha; }));
    }
    if (f._salaAll) f.barajas.sala = f._salaAll;
    state = { id, f, ks, deck: first, idx: {}, obj: null, opts };
    ks.forEach((k) => (state.idx[k] = 0));
    const src = q.fuente === 'dataset' ? 'dataset' : q.grupo === 'jurado' || q.fuente === 'sala' ? 'perfil público' : 'preparado';
    app.innerHTML = `<div class="screen feed">
      <div class="topbar"><button class="iconbtn" id="back" aria-label="Back to start">${ic('back')}</button>
        ${id === 'EMPRESA' ? '<span class="av sm" style="--c:#111110">Rn</span>' : avatar(Object.assign({ id }, q), 'sm')}
        <div class="me"><b>${esc(q.nombre)}</b><small>${esc(q.rol || q.cargo || '')}${q.empresa ? ' · ' + esc(q.empresa) : ''}</small></div>${id.startsWith('S-') ? `<button class="iconbtn cnt" id="sig" aria-label="Signals">${ic('bell')}<em>${signals().length}</em></button><button class="iconbtn cnt" id="lst" aria-label="Your list">${ic('list')}<em hidden></em></button>` : tag(src)}</div>
      <nav class="decks" id="decks" aria-label="Lines"></nav>
      <p class="deckdesc" id="desc"></p>
      <div class="objs" id="objs" role="group" aria-label="What you are looking for"></div>
      <div class="pile" id="pile"></div>
      <div class="actions"></div></div>`;
    app.querySelector('#back').onclick = opts ? obAsk : home;
    if (id.startsWith('S-')) { app.querySelector('#sig').onclick = openSignals; app.querySelector('#lst').onclick = openList; paintCounts(); }
    renderDecks(); renderPile();
  }
  function renderDecks() {
    const el = app.querySelector('#decks');
    el.innerHTML = state.ks.map((k) => { const d = DECKS[k]; return `<button data-k="${k}" class="${k === state.deck ? 'on' : ''}" style="--c:${d.c}" aria-pressed="${k === state.deck}"><span class="rd">${d.k}</span>${d.label}${k === 'ficha' ? '' : `<em>${state.f.barajas[k].length}</em>`}</button>`; }).join('');
    el.querySelectorAll('button').forEach((b) => (b.onclick = () => { state.deck = b.dataset.k; renderDecks(); renderPile(); }));
    const dsc = app.querySelector('#desc');
    const weak = state.deck === 'sala' && !!state.f.incompleto;
    const GL = { vender: 1, contratar: 1, socio: 1, inversion: 1, modelos: 1, eventos: 1 };
    const filt = state.opts && GL[state.deck] && ob && ob.ask ? [...ob.ask.who, ...ob.ask.sectors, ...(state.deck === 'eventos' ? [ob.ask.when, ob.ask.where] : [])] : [];
    dsc.textContent = weak ? "Your public profile is incomplete (you don't say what you look for or offer), so these matches are weaker. We still built a demo for you: complete your BuilderBase bio or LinkedIn and they get better."
      : state.deck === 'reactivar' && /^[JT]-/.test(state.id) ? "People you'll meet on 13 Dec at the hackathon, and why to write first." : DECKS[state.deck].desc;
    if (filt.length) dsc.insertAdjacentHTML('beforeend', ` <span class="filt">Your answers: ${esc(filt.join(' · '))}</span>`);
    dsc.classList.toggle('warn', weak);
    const on = el.querySelector('.on'); if (on) el.scrollTo({ left: on.offsetLeft - 12, behavior: 'smooth' });
    app.querySelector('.feed').style.setProperty('--c', DECKS[state.deck].c);
    renderObjs();
  }
  // Para qué buscas gente: contratar, vender, socio o inversión. Lo decide el motor; aquí solo se elige.
  function renderObjs() {
    const el = app.querySelector('#objs');
    const os = state.f.objetivos || {};
    const nb = D.nova && D.nova.busqueda;
    if (state.deck === 'contratar' && nb) { el.hidden = false; el.innerHTML = ''; el.appendChild(novaBox(nb)); return; }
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
    if (state.obj === 'contratar' && nb) el.appendChild(novaBox(nb));
  }
  function novaBox(nb) {
    const box = document.createElement('details');
    box.className = 'novaout';
    box.innerHTML = `<summary><span class="tag pub">Nova</span> Outside the room: <b>${nb.total}</b> matches on Nova from one sentence</summary>
      <div class="nbody"><p class="q">“${esc(nb.frase)}”</p><p class="crit">${esc(nb.criterios)}</p>
      <ul>${(nb.perfiles || []).map((x) => `<li><b>${esc(x.nombre)}</b> · ${esc(x.cargo)} @ ${esc(x.empresa)} · ${x.anos} yrs<em>${x.match}%</em></li>`).join('')}</ul>
      <p class="fine">${esc(nb.nota)}</p></div>`;
    return box;
  }

  // El trayecto de ti a esa persona: directo, por alguien, en frío o (en Rutas) parada a parada.
  function trayecto(c) {
    const p = c.persona;
    const st = (label, cls = '') => `<span class="tst ${cls}"><i></i><small>${esc(label)}</small></span>`;
    const seg = (cls, label) => `<span class="tseg ${cls}">${label ? `<small>${esc(label)}</small>` : ''}</span>`;
    const first = (s) => (s || '').split(' ')[0];
    if (c.baraja === 'rutas' || c.baraja === 'modelos') return '';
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
    const EV = (t) => (c.baraja !== 'eventos' ? t : String(t).replace('Evento real de esta semana en Madrid', 'A real event in Madrid this week').replace('Encaja con lo que buscas: ', 'Matches what you look for: ').replace('IA y producto', 'AI and product').replace('emprender y startups', 'building startups').replace('visibilidad', 'visibility').replace('deporte', 'sport').replace('cultura', 'culture').replace('conocer gente en tu ciudad', 'meeting people in your city').replace(' inscritos', ' registered').replace('gratis', 'free').replace('de pago', 'paid').replace(/^Ojo: es en Madrid y tú estás en (.*)$/, 'Heads-up: it is in Madrid and you are in $1'));
    const whyRaw = EV(c.por_que.replace(/^Motivo para escribir hoy: /, ''));
    const why = whyRaw.charAt(0).toUpperCase() + whyRaw.slice(1);
    const same = (t) => t.toLowerCase() === whyRaw.toLowerCase();
    const pr = (m, k) => `<li class="${k}"><span>${esc(EV(m.texto))}</span>${tag(m.fuente)}</li>`;
    const proofs = (c.motivos || []).map((m) => (same(m.texto) ? '' : pr(m, 'm'))).join('') + (c.contexto || []).filter((m) => m.tipo !== 'frio').map((m) => pr(m, 'cx')).join('');
    const route = c.etapas2 ? `<ol class="route">${c.etapas2.map((e) => `<li><b>${esc(e.titulo)}</b><small>${esc(e.empresa || '')}${e.fechas ? ' · ' + esc(e.fechas) : ''}</small></li>`).join('')}</ol>` : c.etapas ? `<ol class="route">${c.etapas.map((e) => `<li><b>${esc(e.puesto)}</b><small>${esc(e.empresa)} · ${esc(e.desde.slice(0, 4))}–${esc(e.hasta ? e.hasta.slice(0, 4) : 'now')}</small></li>`).join('')}</ol>` : '';
    const ev = c.evento ? `<a class="extlink" href="${esc(c.evento.url)}" target="_blank" rel="noopener">${ic('ext')}See on Luma ${tag('luma')}</a>` : '';
    return `<article class="card ${cls}" style="--c:${d.c}" data-id="${esc(c.id)}">
      <div class="stamp yes">Connect</div><div class="stamp no">Skip</div>
      <div class="head">${fit(c)}${head}${trayecto(c)}</div>
      <div class="body">${(c._hit || []).length ? `<p class="hit">Matches your answers: ${esc(c._hit.join(' · '))}</p>` : ''}<p class="why">${esc(why)} ${(() => { const m0 = (c.motivos || []).find((m) => same(m.texto)); return m0 ? tag(m0.fuente) : ''; })()}</p>${route}<ul class="proofs">${proofs}</ul>${p ? socialHTML(p) : ''}${ev}</div></article>`;
  }
  function fit(c) {
    return ''; // la marca no enseña puntuaciones de personas (brand book v1)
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
    const who = (id) => ((D.feeds[id] || {}).quien || {}).nombre;
    if ((d.ahora || []).length) h += `<h4>Building this weekend ${src('GitHub', d.ahora[0].url)}</h4>` + li(d.ahora, (x) => `${a(x.url, x.proyecto)}${(x.con || []).filter(who).length ? ` · with ${esc(x.con.filter(who).map(who).join(', '))}` : ''}${x.resumen ? `<small>${esc(x.resumen)}</small>` : ''}`);
    if ((d.contacto || []).length) h += `<h4>Contact they publish</h4>` + li(d.contacto, (x) => `<a href="mailto:${esc(x.email)}">${esc(x.email)}</a> ${src('where', x.url)}`);
    if ((d.trayectoria || []).length) h += `<h4>Career ${src('LinkedIn', d.linkedin)}</h4>` + li(d.trayectoria, (e) => `<b>${esc(e.titulo || '')}</b>${e.empresa ? ' · ' + esc(e.empresa) : ''}${e.fechas ? `<small>${esc(e.fechas)}</small>` : ''}`);
    if ((d.estudios || []).length) h += `<h4>Education</h4>` + li(d.estudios, (e) => `<b>${esc(e.centro)}</b>${e.titulo ? ' · ' + esc(e.titulo) : ''}`);
    if ((d.skills || []).length) h += `<h4>Skills</h4><div class="chips">${d.skills.map((t) => `<span class="chip">${esc(t)}</span>`).join('')}</div>`;
    if (d.github) h += `<h4>GitHub ${src('GitHub', d.github.url)}</h4>` + (d.github.bio ? `<p class="plainp">${esc(d.github.bio)}</p>` : '') + li(d.github.repos, (r) => `${a(r.url, r.nombre)}${r.desc ? ` — ${esc(r.desc)}` : ''}`);
    if ((d.proyectos || []).length) h += `<h4>Projects</h4>` + li(d.proyectos, (x) => `${a(x.url, x.nombre)}${x.rol ? ` · ${esc(x.rol)}` : ''}${x.resumen ? `<small>${esc(x.resumen)}</small>` : ''}`);
    const wins = [...(d.premios || []).map((x) => ({ t: x.titulo, u: x.url, s: x.fecha })), ...(d.hackathons || []).map((x) => ({ t: `${x.evento}${x.resultado ? ' — ' + x.resultado : ''}`, u: x.url, s: x.proyecto }))];
    if (wins.length) h += `<h4>Hackathons and awards</h4>` + li(wins, (x) => `${a(x.u, x.t)}${x.s ? `<small>${esc(x.s)}</small>` : ''}`);
    const said = [...(d.charlas || []).map((x) => ({ t: x.titulo, u: x.url, s: x.evento })), ...(d.prensa || []).map((x) => ({ t: x.titulo, u: x.url })), ...(d.publicaciones || []).map((x) => ({ t: x.titulo, u: x.url }))];
    if (said.length) h += `<h4>Talks, press and writing</h4>` + li(said, (x) => `${a(x.u, x.t)}${x.s ? `<small>${esc(x.s)}</small>` : ''}`);
    if ((d.posts || []).length) h += `<h4>Recently posted ${src('LinkedIn', d.linkedin)}</h4>` + li(d.posts, (x) => `“${esc(x.texto)}”${x.hace ? `<small>${esc(ago(x.hace))}</small>` : ''}`);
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
      acts.innerHTML = `<button class="pass" id="no">${ic('x')}Skip</button>${state.id.startsWith('S-') ? `<button class="pass sv" id="sv" aria-label="Save to your list">${ic('save')}</button>` : ''}<button class="go" id="yes">Write message${ic('send')}</button>`;
      acts.querySelector('#no').onclick = () => swipe(-1);
      acts.querySelector('#yes').onclick = () => swipe(1);
      if (acts.querySelector('#sv')) acts.querySelector('#sv').onclick = () => swipe(0);
    }
    const cards = state.f.barajas[state.deck];
    const i = state.idx[state.deck];
    const rest = cards.slice(i, i + 3);
    app.querySelectorAll('.actions button').forEach((b) => (b.disabled = !rest.length));
    const EMPTY = { inversion: 'Nobody in the room publishes that they invest. Better nothing than filler. In the product, Nova and company data list investors outside the room.', eventos: ob && ob.ask ? `No event matches “${ob.ask.when.toLowerCase()} · ${ob.ask.where}”. Go back and try “No rush” or “Anywhere”.` : 'No events for you this week.', modelos: 'Nobody in the room shares your sectors yet. Add a sector in step 2.' };
    if (!rest.length) {
      pile.innerHTML = `<div class="empty"><b>${cards.length ? "You've seen the whole line" : 'No stops on this line'}</b><span>${cards.length ? 'Try another line above.' : EMPTY[state.deck] ? EMPTY[state.deck] : state.deck === 'sala' && state.obj === 'inversion' ? 'Nobody in the room publishes that they invest. Better nothing than filler.' : state.deck === 'sala' && state.obj ? 'Nobody in the room fits this goal with a checkable reason.' : state.deck === 'sala' ? "You don't publish what you look for or offer. Add it to your BuilderBase bio and ReiNet will recommend people." : 'The engine found no checkable reason. Better nothing than filler.'}</span></div>`;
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
    el.style.transform = dir ? `translateX(${dir * 520}px) rotate(${dir * 14}deg)` : 'translateY(-560px) scale(.9)';
    if (dir) el.querySelector(dir > 0 ? '.stamp.yes' : '.stamp.no').style.opacity = 1;
    await sleep(220);
    state.idx[state.deck]++;
    renderPile();
    if (!dir) { addToList(c, 'saved'); toast('Saved to your list'); }
    if (dir > 0) sheet(c);
  }

  // ---------- hoja del primer paso ----------
  function sheet(c) {
    const s = c.primer_paso;
    const to = c.persona && c.persona.social && c.persona.social.email;
    const d = DECKS[c.baraja] || DECKS[state.deck];
    const real = !!(c.persona && c.persona.id && c.persona.id.startsWith('S-'));
    let msg = s.mensaje;
    if (real && ob && ob.me && ob.me.orig && ob.me.busca && ob.me.busca.split('\n')[0] !== ob.me.orig) msg = msg.replace(ob.me.orig, ob.me.busca.split('\n')[0]);
    const pp = real ? (D.feeds[c.persona.id] || {}).ficha || c.persona : null;
    const links = real ? ((pp.sala || {}).enlaces || []) : [];
    const li = links.find((e) => e.tipo === 'linkedin'), igl = links.find((e) => /instagram\.com/.test(e.url));
    const FOOT = `\n\n— I found your profile on ${li ? 'LinkedIn and ' : ''}BuilderBase. If you'd rather not hear from me, just reply “no” and I won't write again.`;
    const reach = real ? `<div class="srow">${ic('in')}<span class="sl">LinkedIn</span><span class="sv">${li ? `<a href="${esc(li.url)}" target="_blank" rel="noopener">${esc(li.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))}</a>` : '<span class="none">not published</span>'}</span>${li ? '<span class="tag pub">theirs</span>' : ''}</div>
      ${((pp.profundo || {}).contacto || []).length ? pp.profundo.contacto.map((x) => `<div class="srow">${ic('mail')}<span class="sl">Email</span><span class="sv"><a href="mailto:${esc(x.email)}">${esc(x.email)}</a></span><a class="tag pub" href="${esc(x.url)}" target="_blank" rel="noopener">they publish it</a></div>`).join('') : `<div class="srow">${ic('mail')}<span class="sl">Work email</span><span class="sv" id="em"><button class="mini" id="fe">Find it</button></span></div>`}
      <div class="srow">${ic('at')}<span class="sl">Instagram</span><span class="sv">${igl ? `<a href="${esc(igl.url)}" target="_blank" rel="noopener">their link</a>` : '<span class="none">only if they link it themselves: they don\'t</span>'}</span></div>` : '';
    const el = document.createElement('div');
    el.className = 'sheet';
    el.innerHTML = `<div class="in" role="dialog" aria-label="First step" style="--c:${d.c}">
      <h3>${c.baraja === 'eventos' ? 'Event ready' : 'First message to ' + esc((c.persona.nombre || '').split(' ')[0])}</h3>
      <p class="who2">${to ? `Para <code>${esc(to.valor)}</code> ${to.fuente === 'ficticio' ? tag('ficticio') : to.url ? `<a class="tag pub" href="${esc(to.url)}" target="_blank" rel="noopener">source</a>` : ''}` : c.persona ? 'No public email: message them on the profile they do publish, or find them at their table.' : esc(c.evento.nombre)}</p>
      <textarea aria-label="Message">${esc(msg)}</textarea>
      ${real ? `<div class="opts"><label class="chk"><input type="checkbox" id="gd" checked><span>Add where I found them and an easy way out <small>GDPR art. 14</small></span></label>
        <label class="chk"><input type="checkbox" id="fu" checked><span>Remind me to follow up in 5 days if there is no reply</span></label></div>
        <div class="reach"><h4>How to reach ${esc(first(c.persona.nombre))}</h4>${reach}</div>` : ''}
      <div class="row"><button class="go" id="cp">${ic('copy')}Copy message</button>${c.evento ? `<a class="ghost" href="${esc(c.evento.url)}" target="_blank" rel="noopener">${ic('ext')}Open on Luma</a>` : ''}<button class="ghost" id="cl">Keep browsing</button></div>
      <p class="fine"><b>You send it, one by one.</b> The agent never writes on your behalf. Drafted with a ${esc(s.redactado_por === 'plantilla determinista' ? 'deterministic template' : s.redactado_por)}${s.claude.activo ? ' and Claude' : ''}. ${esc(s.claude.nota)}${real ? ' B2B and legitimate interest: their professional data, a reason tied to their work, your name and an easy way out.' : ''}</p>
      ${real ? `<button class="linkbtn" id="dnc">Don't show me ${esc(first(c.persona.nombre))} again</button>` : ''}</div>`;
    app.appendChild(el);
    const close = () => el.remove();
    el.querySelector('#cl').onclick = close;
    el.onclick = (e) => { if (e.target === el) close(); };
    const ta = el.querySelector('textarea');
    if (real) {
      ta.value = msg + FOOT;
      el.querySelector('#gd').onchange = (e) => { ta.value = e.target.checked ? ta.value.replace(FOOT, '') + FOOT : ta.value.replace(FOOT, ''); };
      el.querySelector('#fe').onclick = async () => {
        const em = el.querySelector('#em');
        const st = ['Published by them? BuilderBase and their site: no', 'Company domain and the usual pattern: found', 'Verified with a provider: ContactOut, the one Nova uses'];
        em.innerHTML = '<ol class="wf"></ol>';
        for (const t of st) { em.firstChild.insertAdjacentHTML('beforeend', `<li>${esc(t)}</li>`); await sleep(380); }
        em.insertAdjacentHTML('beforeend', '<p class="fine"><i class="k sim">locked in the demo</i> In the product: work email only, verified, 1 credit, and only when you are about to write.</p>');
      };
      el.querySelector('#dnc').onclick = () => {
        const k = 'dnc.' + state.id, l = store.get(k, []);
        store.set(k, [...new Set([...l, c.persona.id])]);
        store.set(LK(), getList().filter((x) => x.pid !== c.persona.id));
        paintCounts(); close();
        toast(`${first(c.persona.nombre)} won't show up again`);
      };
    }
    el.querySelector('#cp').onclick = async () => {
      if (real) addToList(c, el.querySelector('#fu').checked ? 'drafted' : 'saved');
      try { await navigator.clipboard.writeText(ta.value); toast(real ? 'Copied and added to your list. Now you send it.' : 'Copied. Now you send it.'); } catch (e) { toast('Select the text and copy it by hand'); }
    };
    el.querySelector('#cp').focus();
  }

  const pre = new URLSearchParams(location.search).get('p');
  if (pre && D.feeds[pre]) feed(pre, D.feeds[pre]); else home();
})();
