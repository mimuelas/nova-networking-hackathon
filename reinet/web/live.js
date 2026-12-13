/* ReiNet · live agent. Cada paso llama a /api/tool, que ejecuta la misma herramienta que expone el MCP.
   Sin backend la página lo dice y enseña cómo arrancarlo: no finge resultados.
   El ritmo de las animaciones es de presentación (el motor contesta en milisegundos y el registro lo enseña):
   lo que se ve en cada fila sale de la respuesta real, no de un texto fijo. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pace = (ms) => wait(reduced ? 0 : ms);
  const st = { people: [], byId: {}, me: null, ficha: null, goal: undefined, recs: [], watching: false, day: 0, stats: null, run: 0 };
  const GOALS = [[null, 'Anyone I should meet'], ['contratar', 'Hire someone'], ['vender', 'Find clients'], ['socio', 'Find a co-founder'], ['inversion', 'Raise money']];
  const ICON = {
    search: '<svg class="i" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    rings: (cls) => `<svg class="rings ${cls}" viewBox="0 0 184 120" aria-hidden="true"><circle class="l" cx="67" cy="60" r="50"/><circle class="r" cx="117" cy="60" r="50"/><circle class="spark" cx="92" cy="60" r="12"/></svg>`,
  };
  const first = () => st.me.nombre.split(' ')[0];

  // ---------- backend ----------
  async function http(path, body) {
    const r = await fetch(path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : undefined);
    const j = await r.json();
    if (!r.ok) throw new Error(j.error || 'Request failed');
    return j;
  }
  function log(name, args, ms, out, bad) {
    const ul = $('#log');
    const idle = $('.idle', ul); if (idle) idle.remove();
    const li = document.createElement('li');
    li.innerHTML = `<div class="r1"><time>${new Date().toLocaleTimeString('en-GB')}</time><b>${esc(name)}</b><span class="ms${bad ? ' bad' : ''}">${bad ? 'failed' : ms + ' ms'}</span></div>`
      + (args ? `<div class="args">${esc(JSON.stringify(args))}</div>` : '') + `<div class="out">${esc(out)}</div>`;
    ul.prepend(li);
    $('#last').textContent = bad ? `${name} failed` : `${name} · ${ms} ms`;
  }
  async function tool(name, args, say) {
    try {
      const r = await http('/api/tool', { name, arguments: args });
      log(name, args, r.ms, say(r.result));
      return r.result;
    } catch (e) { log(name, args, 0, e.message, true); throw e; }
  }

  // ---------- pasos ----------
  function open(n) {
    for (let i = 1; i <= 5; i++) {
      const s = $('#s' + i);
      s.classList.toggle('locked', i > n);
      s.classList.toggle('done', i < n);
      s.classList.toggle('open', i === n);
    }
  }
  const av = (p, size = '') => {
    const ini = esc((p.nombre || '?').split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase());
    const cls = `avatar${size ? ' ' + size : ''}`;
    return p.foto ? `<img class="${cls}" src="${esc(p.foto)}" alt="" loading="lazy" onerror="this.outerHTML='<span class=&quot;${cls}&quot;>${ini}</span>'">` : `<span class="${cls}">${ini}</span>`;
  };

  // ---------- 1 · quién eres ----------
  function renderWho(q = '') {
    const n = q.trim().toLowerCase();
    const list = st.people.filter((p) => !p.jurado && (!n || (p.nombre + ' ' + (p.equipo || '')).toLowerCase().includes(n)));
    if (!$('#q')) {
      $('#b1').innerHTML = `<label class="search-box">${ICON.search}<input id="q" type="search" placeholder="Your name or your team" autocomplete="off" aria-label="Your name or your team"></label><div class="people" id="ppl"></div>`;
      $('#q').oninput = (e) => renderWho(e.target.value);
      $('#ppl').onclick = (e) => { const b = e.target.closest('.who'); if (b) connect(st.byId[b.dataset.id]); };
    }
    $('#ppl').innerHTML = list.length ? list.map((p) => `<button class="who" data-id="${esc(p.id)}">${av(p)}<span><b>${esc(p.nombre)}</b><small>${esc(p.equipo ? 'team ' + p.equipo : p.rol || '')}</small></span></button>`).join('')
      : `<p class="none">Nobody here is called “${esc(q)}”. Try a first name or the team.</p>`;
  }
  function reset() {
    st.run++; st.me = null; st.ficha = null; st.goal = undefined; st.watching = false;
    $('#b1').innerHTML = ''; renderWho(); open(1);
  }

  /* La conexión. Una llamada real (sala_ficha) y cinco filas que cuentan lo que ha devuelto.
     Las fuentes se leyeron antes del evento: aquí se enseña lo que hay de ti, no se rastrea nada en directo. */
  async function connect(p) {
    const run = ++st.run;
    st.me = p;
    const name = first();
    const ROWS = [
      [`Finding ${name} in the room`, (f) => `${f.nombre} · ${f.empresa || 'in the room'}`],
      ['Opening what LinkedIn says', (f) => {
        const d = f.profundo || {}, bits = [];
        if ((d.trayectoria || []).length) bits.push(`${d.trayectoria.length} roles`);
        if ((d.estudios || []).length) bits.push(`${d.estudios.length} schools`);
        if ((d.posts || []).length) bits.push(`${d.posts.length} recent posts`);
        return bits.length ? `LinkedIn: ${bits.join(', ')}` : 'LinkedIn: nothing public yet';
      }],
      ['Checking Nova', (f) => {
        const k = f.sala.hechos.filter((h) => /nova/i.test(h.fuente || '')).length;
        return k ? `Nova: ${k} career fact${k > 1 ? 's' : ''} confirmed` : 'Nova: nothing on you yet';
      }],
      ['Crossing events in Madrid', () => `Luma: ${st.stats.eventos} upcoming events`],
      ['Putting your profile together', (f) => `${f.sala.hechos.length} facts, each with its source`],
    ];
    const STEP = 1600, SPIN = 1050, ROW = 56;
    $('#b1').innerHTML = `<div class="sheet gen">${ICON.rings('play')}
      <h3 class="title">Getting you in, ${esc(name)}</h3>
      <div class="loader" role="progressbar" aria-label="Progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i id="bar"></i></div>
      <div class="tl" aria-live="polite"><ol id="tl">${ROWS.map(([t]) => `<li><span class="ic"><i class="spin"></i>${ICON.check}</span><span class="t">${esc(t)}…</span></li>`).join('')}</ol></div>
      <p class="fine">Read from public pages before the event. Nothing is scraped while you watch.</p></div>`;
    const call = tool('sala_ficha', { persona: p.id }, (r) => `${r.sala.hechos.length} sourced facts about ${r.nombre}`);
    call.catch(() => {});
    const rows = [...document.querySelectorAll('#tl li')], list = $('#tl'), bar = $('#bar'), pb = $('.loader');
    await pace(900); // los anillos se cruzan y se enciende el punto
    try {
      for (let i = 0; i < rows.length; i++) {
        if (run !== st.run) return;
        rows.forEach((r, k) => r.classList.toggle('next', k === i + 1));
        rows[i].classList.add('now');
        list.style.transform = `translateY(${-i * ROW}px)`;
        const pct = Math.round(((i + 1) / rows.length) * 100);
        bar.style.width = pct + '%'; pb.setAttribute('aria-valuenow', pct);
        const [f] = await Promise.all([call, pace(SPIN)]);
        if (run !== st.run) return;
        rows[i].classList.replace('now', 'ok');
        $('.t', rows[i]).textContent = ROWS[i][1](f);
        await pace(STEP - SPIN);
      }
      st.ficha = await call;
      if (run !== st.run) return;
      await pace(350);
      summary();
    } catch (e) {
      if (run !== st.run) return;
      $('#b1').innerHTML = `<p class="err">We could not open your profile. ${esc(e.message)}</p><div style="margin-top:10px"><button class="key sm" id="again">Try again</button></div>`;
      $('#again').onclick = reset;
    }
  }
  function summary() {
    const f = st.ficha, s = f.sala;
    const srcs = [...new Set(s.hechos.map((h) => h.fuente).filter(Boolean))];
    const pair = (k, v) => (v ? `<div class="pair"><span class="k">${k}</span><span class="v">${esc(v)}</span></div>` : '');
    $('#b1').innerHTML = `<div class="sheet sum">${av(st.me, 'xl')}
      <h3 class="title">This is what we know, ${esc(first())}</h3>
      <p class="role">${esc(f.rol || '')}</p>
      <div class="pairs">${pair('Team', (f.empresa || '').replace(/^team /, ''))}${pair('You look for', s.busca[0])}${pair('You offer', s.ofrece[0])}${pair('Read in', srcs.join(' · '))}</div>
      <div class="sum-act"><button class="key quiet" id="notme">Not me</button><button class="key primary" id="isme">That's me</button></div></div>`;
    $('#notme').onclick = reset;
    $('#isme').onclick = () => {
      $('#b1').innerHTML = `<div class="me">${av(st.me, 'lg')}<div><b>${esc(st.me.nombre)}</b><small>${esc(f.rol || '')}</small></div><button class="key quiet sm" id="chg">Change</button></div>`;
      $('#chg').onclick = reset;
      renderGoals(); open(2);
      $('#s2').scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
    };
  }

  // ---------- 2 · para qué has venido ----------
  function renderGoals() {
    $('#b2').innerHTML = `<div class="chips">${GOALS.map(([k, t]) => `<button class="chip" data-k="${k ?? ''}" aria-pressed="${st.goal === k}">${t}</button>`).join('')}</div>`;
    $('#b2').onclick = (e) => {
      const b = e.target.closest('.chip'); if (!b) return;
      st.goal = b.dataset.k || null;
      renderGoals(); loadRecs();
    };
  }

  // ---------- 3 · con quién hablar primero ----------
  async function loadRecs() {
    const run = ++st.run;
    open(3);
    const others = st.stats.personas - 1;
    const LINES = [`Comparing you with ${others} people`, 'Reading what each one is looking for', 'Dropping every reason without a source', 'Writing how to open with each one'];
    const STEP = 1500;
    $('#b3').innerHTML = `<div class="sheet gen">${ICON.rings('busy')}
      <h3 class="title">Looking through the room for you, ${esc(first())}</h3>
      <div class="loader" role="progressbar" aria-label="Progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i id="bar2" style="transition-duration:${STEP}ms"></i></div>
      <p class="gen-line out" id="gl" aria-live="polite"></p></div>`;
    $('#s3').scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' });
    const args = { persona: st.me.id, limite: 5 }; if (st.goal) args.objetivo = st.goal;
    const call = tool('sala_recomendaciones', args, (r) => `${r.length} people, chosen by code`);
    call.catch(() => {});
    try {
      const line = $('#gl'), bar = $('#bar2');
      for (let i = 0; i < LINES.length; i++) {
        if (run !== st.run) return;
        line.classList.add('out');
        await pace(i ? 320 : 0);
        line.textContent = LINES[i] + '…'; line.classList.remove('out');
        bar.style.width = Math.round(((i + 1) / LINES.length) * 100) + '%';
        await pace(STEP - (i ? 320 : 0));
      }
      st.recs = await call;
      if (run !== st.run) return;
      renderRecs();
      renderWatch(); renderUse(); open(4);
    } catch (e) {
      if (run !== st.run) return;
      $('#b3').innerHTML = `<p class="err">The engine did not answer. ${esc(e.message)}</p>`;
    }
  }
  function renderRecs() {
    if (!st.recs.length) {
      $('#b3').innerHTML = `<div class="empty">Nobody in the room fits that today. We don't fill the list to look busy: try another reason, or let ReiNet keep looking and it will tell you when someone does.</div><div id="out"></div>`;
      renderOutside();
      return;
    }
    $('#b3').innerHTML = `<div class="cards">${st.recs.map((c, i) => {
      const p = st.byId[c.persona.id] || c.persona;
      return `<article class="card" style="animation-delay:${i * 260}ms" data-i="${i}">
        <header>${av(p, 'lg')}<div><b>${esc(c.persona.nombre)}</b><small>${esc(c.persona.rol || '')}</small></div></header>
        <p class="why">${esc(c.por_que)}</p>
        <div class="facts">${c.motivos.slice(0, 3).map((m) => `<div class="fact"><span>${esc(m.dato)}</span><span class="s">${esc(m.fuente)}</span></div>`).join('')}${c.debil ? '<div class="fact"><span>They have published little, so take this one with care.</span><span class="s">note</span></div>' : ''}</div>
        <div class="hookbox"></div>
        <span class="label msg-l">A draft to open with. Change it until it sounds like you.</span>
        <p class="msg">${esc(c.primer_mensaje)}</p>
        <div class="acts"><button class="key sm" data-a="read">Read their posts</button><button class="key sm" data-a="copy">Copy draft</button></div>
        <p class="fine">It goes out from you, not from ReiNet. Nothing is sent from here.</p>
      </article>`;
    }).join('')}</div><div id="out"></div>`;
    renderOutside();
    $('#b3').onclick = async (e) => {
      const b = e.target.closest('button[data-a]'); if (!b) return;
      const card = b.closest('.card'), c = st.recs[+card.dataset.i];
      if (b.dataset.a === 'copy') {
        try { await navigator.clipboard.writeText($('.msg', card).textContent); b.textContent = 'Copied'; } catch { b.textContent = 'Select and copy'; }
        setTimeout(() => { b.textContent = 'Copy draft'; }, 1600);
        return;
      }
      b.disabled = true; b.textContent = 'Reading…';
      try {
        const [r] = await Promise.all([tool('leer_publicaciones', { persona: c.persona.id }, (x) => `${x.publicaciones_leidas} read · ${x.gancho ? 'something recent to mention' : 'nothing recent enough'}`), pace(1100)]);
        const box = $('.hookbox', card);
        if (!r.gancho) {
          box.innerHTML = `<div class="hook"><b>Nothing recent to mention.</b> Better a plain opening than a forced one, so the draft stays as it is.</div>`;
          b.textContent = 'Nothing recent';
          return;
        }
        const g = r.gancho;
        const when = g.cuando && /\d/.test(g.cuando) ? ` ${esc(g.cuando)} ago` : '';
        const tags = [...r.faceta_humana.map((h) => h.que), ...r.temas.slice(0, 3).map((t) => t.tema)];
        box.innerHTML = `<div class="hook"><b>They posted${when}.</b> ${esc(g.texto)}
          <div class="tags">${g.url ? `<a class="src" href="${esc(g.url)}" target="_blank" rel="noopener">${esc(g.fuente)}</a>` : `<span class="src">${esc(g.fuente)}</span>`}${tags.map((t) => `<span class="src">${esc(t)}</span>`).join('')}</div></div>`;
        const [a, rest] = c.primer_mensaje.split(/ (?=We're both at)/);
        $('.msg', card).innerHTML = `${esc(a)} <mark>${esc(g.texto)}</mark> ${esc(rest || '')}`;
        b.textContent = 'Draft updated';
      } catch { b.disabled = false; b.textContent = 'Read their posts'; }
    };
  }

  // ---------- 3b · fuera de la sala: buscador público + borrador de Claude, solo si la persona lo pide ----------
  function renderOutside() {
    const el = $('#out'); if (!el) return;
    el.innerHTML = `<div class="sheet watch" style="margin-top:18px"><h3>Beyond this room</h3>
      <p>The room is ${st.stats.personas} people. On request, ReiNet searches the public web for people outside it who fit what you came for. Read on demand, nothing stored.</p>
      <div class="wacts"><button class="key primary" data-o="find">Look outside the room</button></div><div id="outlist"></div></div>`;
    el.onclick = async (e) => {
      const b = e.target.closest('button[data-o]'); if (!b) return;
      if (b.dataset.o === 'find') return findOutside(b);
      const card = b.closest('.card');
      if (b.dataset.o === 'copy') {
        try { await navigator.clipboard.writeText($('.msg', card).textContent); b.textContent = 'Copied'; } catch { b.textContent = 'Select and copy'; }
        return;
      }
      draftOutside(b, card);
    };
  }
  async function findOutside(b) {
    const list = $('#outlist');
    b.disabled = true; b.textContent = 'Searching…';
    const args = { persona: st.me.id, limite: 5 }; if (st.goal) args.objetivo = st.goal;
    try {
      const r = await tool('buscar_fuera', args, (x) => `${(x.gente || []).length} people · ${x.modo}`);
      const gente = r.gente || [];
      if (!gente.length) {
        list.innerHTML = `<div class="empty" style="margin-top:14px">${esc(r.nota || 'Nobody outside the room came back with a reason we can show.')}</div>`;
      } else {
        list.innerHTML = `<div class="cards" style="margin-top:14px">${gente.map((g, i) => `<article class="card" style="animation-delay:${i * 180}ms" data-u="${esc(g.url)}">
          <header><div><b>${esc(g.nombre)}</b><small>${esc(g.titular || '')}</small></div></header>
          <p class="why">${esc(g.por_que)}</p>
          <div class="facts">${g.motivos.slice(0, 3).map((m) => `<div class="fact"><span>${esc(m.dato)}</span><span class="s">${esc(m.fuente)}</span></div>`).join('')}</div>
          <div class="hookbox"></div>
          <div class="acts"><button class="key sm" data-o="draft">Write a first message</button><a class="key sm" href="${esc(g.url)}" target="_blank" rel="noopener">Public profile</a></div>
        </article>`).join('')}</div><p class="fine">${esc(r.aviso || '')}</p>`;
      }
      b.textContent = 'Search again';
    } catch (err) {
      list.innerHTML = `<p class="err" style="margin-top:10px">${esc(err.message)}</p>`;
      b.textContent = 'Look outside the room';
    }
    b.disabled = false;
  }
  async function draftOutside(b, card) {
    const box = $('.hookbox', card);
    b.disabled = true; b.textContent = 'Reading and writing…';
    const args = { persona: st.me.id, url: card.dataset.u, idioma: 'en' }; if (st.goal) args.objetivo = st.goal;
    try {
      const r = await tool('redactar_mensaje', args, (x) => `${x.modo} · profile ${x.leido_con || 'not read'}`);
      if (!r.mensaje) {
        box.innerHTML = `<div class="hook"><b>No draft.</b> ${esc(r.nota || r.modo)}</div>`;
        b.disabled = false; b.textContent = 'Write a first message';
        return;
      }
      const cost = r.meta ? ` · ${(r.meta.ms / 1000).toFixed(1)} s · $${r.meta.coste_est_usd}` : '';
      box.innerHTML = `<span class="label msg-l">A draft by Claude, from these facts only. Change it until it sounds like you.</span>
        <p class="msg">${esc(r.mensaje)}</p>
        <div class="facts">${(r.datos_usados || []).map((d) => `<div class="fact"><span>${esc(d)}</span><span class="s">used</span></div>`).join('')}</div>
        ${r.aviso ? `<div class="hook"><b>Check before you send.</b> ${esc(r.aviso)}</div>` : ''}
        <div class="acts"><button class="key sm" data-o="copy">Copy draft</button></div>
        <p class="fine">${esc(r.modelo || 'Claude')}${cost}. It goes out from you, not from ReiNet. Nothing is sent from here.</p>`;
      b.textContent = 'Write it again'; b.disabled = false;
    } catch (err) {
      box.innerHTML = `<p class="err">${esc(err.message)}</p>`;
      b.disabled = false; b.textContent = 'Write a first message';
    }
  }

  // ---------- 4 · que siga mirando ----------
  const dayLabel = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); };
  function renderWatch() {
    const el = $('#b4');
    if (!st.watching) {
      el.innerHTML = `<div class="sheet watch"><h3>Let it keep looking</h3>
        <p>Every morning it compares the room, the events and what these people post with what it already told you. Only what is new, five things at most, each with its reason and a draft.</p>
        <form id="wf"><input type="email" id="we" required placeholder="you@company.com" aria-label="Where to write to you" value="you@example.com"><button class="key primary">Keep looking</button></form>
        <p class="fine">In this demo the address stays on this machine and no email goes out.</p><div id="werr"></div></div>`;
      $('#wf').onsubmit = async (e) => {
        e.preventDefault();
        const args = { persona: st.me.id, email: $('#we').value.trim() }; if (st.goal) args.objetivo = st.goal;
        try {
          await tool('vigia_activar', args, (r) => `on · cron ${r.cron}`);
          st.watching = true; st.day = 0; renderWatch();
        } catch (err) { $('#werr').innerHTML = `<p class="err" style="margin-top:10px">${esc(err.message)}</p>`; }
      };
      return;
    }
    el.innerHTML = `<div class="sheet watch"><h3>Looking for ${esc(first())}</h3>
      <div class="clock"><b>08:00</b><span id="cd">next check · ${dayLabel(1)}</span></div>
      <ul class="days" id="days"><li><time>${dayLabel(0)}</time><span><b>You are in.</b> Your first people are above.</span><span class="n">start</span></li></ul>
      <div class="wacts"><button class="key primary" id="adv">Jump to the next morning</button><button class="key quiet" id="stop">Stop looking</button></div>
      <p class="fine">The clock is moved by hand so you don't wait a night. The check is the same code the scheduled job runs.</p>
      <div id="mail"></div></div>`;
    $('#adv').onclick = advance;
    $('#stop').onclick = async () => {
      await tool('vigia_desactivar', { persona: st.me.id }, (r) => r.estado).catch(() => {});
      st.watching = false; renderWatch();
    };
  }
  async function advance() {
    const b = $('#adv'); b.disabled = true; b.textContent = 'Checking…';
    st.day += 1;
    // día 1: primer resumen; día 2: no cambia nada; día 3: aparece algo nuevo; después alterna
    const simular = st.day === 1 ? 0 : st.day % 2 ? (st.day === 3 ? 2 : 1) : 0;
    const body = { persona: st.me.id, simular, reiniciar: st.day === 1 };
    try {
      const [r] = await Promise.all([http('/api/vigia/ronda', body), pace(1200)]);
      const n = r.novedades.length;
      log('cron 08:00 → vigia.ronda', { persona: st.me.id }, r.ms, n ? `${n} new out of ${r.vigiladas} checked → email drafted` : `0 new out of ${r.vigiladas} checked → no email`);
      const li = document.createElement('li');
      li.innerHTML = n ? `<time>${dayLabel(st.day)} · 08:00</time><span><b>${n} new reason${n > 1 ? 's' : ''} to write.</b> ${esc(r.novedades.map((x) => x.titulo).slice(0, 2).join(' · '))}${n > 2 ? '…' : ''}</span><span class="n new">email</span>`
        : `<time>${dayLabel(st.day)} · 08:00</time><span class="quiet">Checked ${r.vigiladas} things. Nothing new, so no email.</span><span class="n">silent</span>`;
      $('#days').append(li);
      $('#cd').textContent = `next check · ${dayLabel(st.day + 1)}`;
      $('#mail').innerHTML = n ? `<div class="mail"><div class="bar"><b>${esc(r.correo.asunto)}</b><span>to ${esc(r.correo.para)}</span><em>draft, not sent</em></div><iframe title="The email it would send" sandbox srcdoc="${esc(r.correo.html)}"></iframe></div>` : '';
    } catch (e) { log('cron 08:00 → vigia.ronda', body, 0, e.message, true); }
    b.disabled = false; b.textContent = 'Jump to the next morning';
  }

  // ---------- 5 · dónde lo usas ----------
  function renderUse(tab = 'claude') {
    const P = {
      claude: `<p><b>Claude Code, Claude Desktop or Cursor.</b> One line adds ReiNet as an MCP server. Your AI gets the ${st.stats.tools} tools you just watched.</p>
        <pre><button class="cp">Copy</button>claude mcp add reinet -- python -I reinet/motor/mcp_server.py</pre>
        <p>Then ask in plain words. It keeps who and why exactly as ReiNet gives them, and rewrites the draft the way you write.</p>
        <pre><button class="cp">Copy</button>Who should I write to today? I'm ${esc(first())}. Don't send anything.</pre>`,
      email: `<p><b>Nothing to open.</b> The morning check is a scheduled job. This line is the whole thing:</p>
        <pre><button class="cp">Copy</button>0 8 * * *  cd reinet && python3 -I scripts/vigia.py --enviar</pre>
        <p>A check is plain code with no model call, so it costs close to nothing per person. When nothing changed, it says nothing.</p>`,
      agents: `<p><b>Any agent that speaks MCP over HTTP.</b> Same tools, a bearer token, one endpoint.</p>
        <pre><button class="cp">Copy</button>REINET_MCP_TOKEN=… python -I reinet/motor/mcp_server.py --http 8767
POST /mcp  {"jsonrpc":"2.0","id":1,"method":"tools/call",
  "params":{"name":"vigia_novedades","arguments":{"persona":"${esc(st.me.id)}"}}}</pre>
        <p>Sign-in per person (OAuth) comes before this is hosted for real.</p>`,
    };
    $('#b5').innerHTML = `<div class="chips" role="tablist">${[['claude', 'Your AI'], ['email', 'Your inbox'], ['agents', 'Other agents']].map(([k, t]) => `<button class="chip" role="tab" data-t="${k}" aria-selected="${k === tab}">${t}</button>`).join('')}</div><div class="sheet panel" role="tabpanel">${P[tab]}</div>`;
    $('#b5').onclick = (e) => {
      const t = e.target.closest('.chip'); if (t) return renderUse(t.dataset.t);
      const c = e.target.closest('.cp'); if (!c) return;
      const txt = c.parentNode.textContent.replace(/^(Copy|Copied)/, '');
      navigator.clipboard.writeText(txt).then(() => { c.textContent = 'Copied'; setTimeout(() => { c.textContent = 'Copy'; }, 1400); }).catch(() => {});
    };
    $('#s5').classList.remove('locked');
  }

  // ---------- arranque ----------
  const wide = matchMedia('(min-width: 1020px)');
  const fit = () => { if (wide.matches) $('#board').open = true; };
  wide.addEventListener('change', fit); fit();
  (async () => {
    const pill = $('#pill');
    try {
      st.stats = await http('/api/health');
      st.people = await http('/api/gente');
      st.people.forEach((p) => { st.byId[p.id] = p; });
      pill.className = 'status on'; pill.lastElementChild.textContent = `Engine on · ${st.stats.personas} people · ${st.stats.datos} facts with their source`;
      renderWho(); open(1);
    } catch {
      pill.className = 'status off'; pill.lastElementChild.textContent = 'Engine off';
      $('#line').hidden = true; $('#board').hidden = true;
      $('#offline').hidden = false;
      $('#offline').innerHTML = `<div class="sheet offline"><h2>The engine is not running</h2><p>This page only shows what the real engine answers, so without it there is nothing to show. Start it and reload:</p><pre><button class="cp" hidden></button>python -I reinet/scripts/serve.py</pre><p>Then open the address it prints, followed by <code>live.html</code>.</p></div>`;
    }
  })();
})();
