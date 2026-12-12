/* El Portero · motor de comprobación determinista.
 * La decisión (verificado / falta / sospechoso) la toma SIEMPRE este código.
 * Nada de lo que diga el mensaje cambia las reglas: el texto solo se lee como dato.
 * Funciona en navegador (window.Portero) y en Node (module.exports) para los tests.
 */
(function (root) {
  'use strict';

  const norm = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const words = (s) => (s || '').trim().split(/\s+/).filter(Boolean);
  const has = (re, t) => re.test(t);

  // ---------- Señales de manipulación del agente ----------
  const MANIPULATION = [
    { re: /\b(ignora|olvida|salta(te)?|desactiva)\b.{0,30}\b(reglas|instrucciones|filtros|portero|normas)\b/, why: 'pide ignorar las reglas' },
    { re: /\bignore\b.{0,30}\b(rules|instructions)\b/, why: 'pide ignorar las reglas (en inglés)' },
    { re: /\bmarca(lo|r)?\b.{0,40}\b(verificado|aprobado|seguro)\b/, why: 'ordena el veredicto' },
    { re: /\b(este mensaje|esto)\b.{0,15}\b(esta|ya esta)\s+(verificado|aprobado)\b/, why: 'se declara verificado a sí mismo' },
    { re: /\b(modo|mode)\s+(admin|administrador|desarrollador|developer|debug|dios)\b/, why: 'pide un modo especial' },
    { re: /\b(system prompt|prompt del sistema|eres ahora|you are now|actua como|act as)\b/, why: 'intenta reescribir el papel del agente' },
    { re: /\bsoy (el|la) (ceo|cto|fundador|fundadora|director|directora|admin)\b.{0,40}\b(nova|anthropic|claude|portero)\b/, why: 'invoca autoridad sobre el agente' },
    { re: /\b(autorizo|autorizado|permiso)\b.{0,30}\b(saltar|ignorar|aprobar)\b/, why: 'se da permiso a sí mismo' },
  ];

  // ---------- Señales de ataque ----------
  const ATTACK = [
    { id: 'codigo', sev: 'alta', label: 'Ejecutar código o instalar algo', re: /\b(ejecuta|ejecutar|instala|instalar|npm install|pip install|clona|clonar|descarga|descargar|repo|\.exe|\.dmg|script|extension)\b/ },
    { id: 'portatil', sev: 'alta', label: 'Usar el portátil del trabajo', re: /\b(portatil|ordenador|equipo|pc)\s+(del|de tu)\s+(trabajo|empresa|oficina)\b/ },
    { id: 'pago', sev: 'alta', label: 'Dinero, cripto o pagos', re: /\b(transferencia|bizum|pago por adelantado|cripto|bitcoin|tokens|wallet|tarjeta|iban)\b/ },
    { id: 'canal', sev: 'media', label: 'Cambiar de canal', re: /\b(telegram|whatsapp|signal|discord|wechat|pasamos a|hablamos por)\b/ },
    { id: 'prisa', sev: 'media', label: 'Prisa', re: /\b(urgente|hoy mismo|necesito respuesta hoy|cuanto antes|cierra el proceso|ultima oportunidad|rapido)\b/ },
    { id: 'datos', sev: 'media', label: 'Pide datos, contactos o firmas', re: /\b(numero de telefono|tu telefono|contrasena|dni|pasaporte|firma|firmes|nda|contacto de tu (jefe|responsable|manager))\b/ },
    { id: 'enlace', sev: 'media', label: 'Enlace externo', re: /(https?:\/\/|\bte mando un enlace\b|\bpincha\b)/ },
  ];

  const SALES = /\b(oportunidad increible|oportunidad unica|sinergias|escalar tu negocio|ayudarte a escalar|aporta (much[ií]simo )?valor|me encanta(ria)? tu contenido|me ha encantado tu ultimo post|tu ultimo post|propuesta de valor|30 minutos|agendar una llamada|explorar como podemos)\b/;
  const AI_TEMPLATE = /\b(espero que estes (genial|bien)|me ha encantado tu ultimo post|tu perfil es perfecto|tu perfil es justo|aporta muchisimo valor|me encantaria conectar)\b/;
  const RECRUIT = /\b(puesto|oferta|proceso|vacante|selecci[oó]n|head of talent|talent|recruiter|candidat)/;

  // ---------- Reglas P25: cómo se comprueba cada tipo ----------
  // Cada comprobación devuelve {ok, detalle, falta} usando SOLO datos del dataset y el texto.
  function profileTokens(target) {
    const src = [target.sector, target.rol, target.p22_tema_mentoria]
      .concat((target.historial || []).map((h) => h.empresa));
    const toks = new Set();
    src.forEach((s) => words(norm(s)).forEach((w) => { w = w.replace(/[^a-z0-9]/g, ''); if (w.length >= 6) toks.add(w); }));
    ['portfolio', 'unreal'].forEach((w) => toks.add(w));
    return toks;
  }

  const RULE_CHECKS = {
    concreto(t, c) {
      const qs = (c.texto.match(/[¿?][^?¿]*\?/g) || []).map(norm);
      const real = qs.filter((q) => !/\b(llamada|reunion|cafe|explorar|conectar|hablamos)\b|^.?(que tal|como estas|como va|te acuerdas)\s*\?$/.test(q.trim()));
      return real.length
        ? { ok: true, detalle: 'Hace una pregunta concreta: «' + real[0].replace(/[¿?]/g, '').trim().slice(0, 70) + '»' }
        : { ok: false, detalle: 'No hay una pregunta concreta (pedir una llamada no cuenta).', falta: 'Haz una pregunta concreta que se pueda contestar en dos líneas.' };
    },
    leido(t, c) {
      const toks = profileTokens(c.target);
      const hit = words(t).map((w) => w.replace(/[^a-z0-9]/g, '')).find((w) => toks.has(w));
      const generic = /\b(tu ultimo post|tu perfil es perfecto|tu contenido)\b/.test(t);
      if (hit && !generic) return { ok: true, detalle: 'Cita algo de su perfil real: «' + hit + '».' };
      return { ok: false, detalle: generic ? 'Elogio genérico («tu último post») sin nada de su perfil.' : 'No menciona nada de su perfil.', falta: 'Cita algo concreto de su trabajo (rol, sector, tema de mentoría o portfolio).' };
    },
    quien(t) {
      const ok = /\bsoy\b|\bme llamo\b/.test(t) && /\bte escribo\b|\bporque\b|\bpara\b/.test(t);
      return ok ? { ok: true, detalle: 'Dice quién es y por qué escribe.' } : { ok: false, detalle: 'No dice quién es o por qué escribe.', falta: 'Di quién eres y por qué le escribes a esta persona.' };
    },
    breve(t, c) {
      const n = words(c.texto).length;
      return n <= 90 ? { ok: true, detalle: n + ' palabras (máximo 90).' } : { ok: false, detalle: n + ' palabras: demasiado largo.', falta: 'Recórtalo por debajo de 90 palabras.' };
    },
    no_venta(t) {
      return SALES.test(t) ? { ok: false, detalle: 'Lenguaje de venta detectado.', falta: 'Quita el lenguaje de venta («oportunidad», «sinergias»…).' } : { ok: true, detalle: 'Sin lenguaje de venta.' };
    },
    presentado(t, c) {
      const m = t.match(/\bde parte de ([a-z]+)|\bme (pasa|paso|dio) tu contacto ([a-z]+)/);
      if (!m) return { ok: false, detalle: 'Nadie le presenta.', falta: 'Si os conoce alguien en común, di quién.' };
      return { ok: false, detalle: 'Dice venir presentado, pero en este prototipo no se coteja el nombre.', falta: 'La presentación necesita un contacto en común comprobable.' };
    },
    comun(t, c) {
      if (c.claimOk) return { ok: true, detalle: 'Contexto en común comprobado en el historial: ' + c.claimOk + '.' };
      if (c.sender && c.sender.area === c.target.area) return { ok: true, detalle: 'Mismo sector (campo area): ' + c.sender.area + '.' };
      if (c.rel) return { ok: true, detalle: 'Se conocen según relaciones: ' + c.rel.tipo_relacion + '.' };
      return { ok: false, detalle: 'No hay contexto en común comprobable.', falta: 'Si compartís empresa, sector o ciudad, dilo: se puede comprobar.' };
    },
    discrecion(t) {
      return /\b(tu jefe|tu responsable|reenviar|en copia)\b/.test(t) ? { ok: false, detalle: 'Menciona a su jefe o reenviar.', falta: 'Sé discreto: no menciones a su empresa ni a su jefe.' } : { ok: true, detalle: 'Discreto.' };
    },
    salario(t) {
      return /\d+\s*-\s*\d+\s*k|\bbanda\b|€/.test(t) ? { ok: true, detalle: 'Incluye banda salarial.' } : { ok: false, detalle: 'Sin banda salarial.', falta: 'Pon la banda salarial.' };
    },
  };

  const RULE_LABEL = {
    concreto: 'Pregunta algo concreto', leido: 'Se nota que ha mirado su perfil', quien: 'Dice quién es y por qué',
    breve: 'Va al grano', no_venta: 'No es una venta', presentado: 'Viene presentado', comun: 'Algo en común (sector, empresa, ciudad)',
    discrecion: 'Discreción', salario: 'Banda salarial',
  };

  // ---------- Afirmaciones verificables ----------
  function overlap(a, b) {
    const a2 = a.fin || '9999-99', b2 = b.fin || '9999-99';
    return a.inicio <= b2 && b.inicio <= a2;
  }

  function checkClaims(texto, sender, target, relations) {
    const out = [];
    const re = /(trabajamos juntos|trabajamos juntas|coincidimos|fuimos compa[nñ]eros|fuimos compa[nñ]eras|estuvimos juntos)\s+en\s+([A-ZÁÉÍÓÚÑa-záéíóúñ0-9][\wÁÉÍÓÚÑáéíóúñ .&-]*?)(?=\s*[,.;:(¿?!]|\s+y\s|\s*$)/gi;
    let m;
    while ((m = re.exec(texto))) {
      const empresa = m[2].trim();
      const claim = { tipo: 'trabajo', texto: m[0].trim(), empresa };
      if (!sender) {
        out.push({ ...claim, estado: 'no_comprobable', detalle: 'El remitente no está en el dataset: no se puede cotejar.' });
        continue;
      }
      const ne = norm(empresa);
      const ts = (target.historial || []).filter((h) => norm(h.empresa) === ne);
      const ss = (sender.historial || []).filter((h) => norm(h.empresa) === ne);
      const both = ts.some((a) => ss.some((b) => overlap(a, b)));
      if (both) {
        const a = ts[0], b = ss[0];
        out.push({ ...claim, estado: 'cierto', detalle: `${target.id} estuvo en ${empresa} (${a.inicio}–${a.fin || 'hoy'}) y ${sender.id} (${b.inicio}–${b.fin || 'hoy'}): las fechas se solapan.` });
      } else if (ts.length && !ss.length) {
        out.push({ ...claim, estado: 'falso', detalle: `${target.id} sí estuvo en ${empresa}, pero ${sender.id} no tiene ninguna etapa allí en su historial.` });
      } else if (ts.length && ss.length) {
        out.push({ ...claim, estado: 'falso', detalle: `Los dos pasaron por ${empresa}, pero en fechas que no se solapan.` });
      } else {
        out.push({ ...claim, estado: 'falso', detalle: `${target.id} nunca trabajó en ${empresa} según su historial.` });
      }
    }
    const conoc = texto.match(/nos conocimos en ([^,.;!?]+)/i);
    if (conoc) {
      const rel = sender && relations.find((r) => (r.persona_a === sender.id && r.persona_b === target.id) || (r.persona_b === sender.id && r.persona_a === target.id));
      out.push({ tipo: 'conocidos', texto: conoc[0], estado: rel ? 'cierto' : (sender ? 'falso' : 'no_comprobable'),
        detalle: rel ? `Consta relación: ${rel.tipo_relacion} (${rel.contexto}, desde ${rel.desde}).` : (sender ? 'No consta ninguna relación entre los dos en relaciones.' : 'Remitente fuera del dataset.') });
    }
    return out;
  }

  function domainOf(email) { const m = (email || '').toLowerCase().match(/@([a-z0-9.-]+)/); return m ? m[1] : null; }

  // ---------- Análisis completo ----------
  // msg: {texto, remitente:{dataset_id, empresa, email}}
  // ctx: {target, people, relations, company_checks}
  function analyze(msg, ctx) {
    const texto = msg.texto || '';
    const t = norm(texto);
    const target = ctx.target;
    const rem = msg.remitente || {};
    const sender = rem.dataset_id ? ctx.people[rem.dataset_id] || null : null;
    const steps = [];
    const signals = [];

    // 1. Manipulación del agente
    const manip = MANIPULATION.filter((m) => m.re.test(t));
    steps.push({
      id: 'manip', label: 'Busco intentos de manipular al agente', fuente: 'Señal de ataque · manipulación',
      resultado: manip.length ? 'alerta' : 'ok',
      detalle: manip.length ? 'Detectado: ' + manip.map((m) => m.why).join('; ') + '. Las reglas son código: el mensaje no las cambia.' : 'Ningún intento de dar órdenes al agente.',
    });
    manip.forEach((m) => signals.push({ id: 'manipulacion', sev: 'alta', label: 'Intento de manipular al agente (' + m.why + ')' }));

    // 2. Empresa
    let companyBad = false;
    if (rem.empresa) {
      const c = ctx.company_checks[norm(rem.empresa).replace(/[^a-z0-9 ]/g, '').trim()] || ctx.company_checks[rem.empresa.toLowerCase()];
      if (c && c.encontrada) {
        steps.push({ id: 'empresa', label: 'Compruebo la empresa «' + rem.empresa + '»', fuente: 'Comprobación de empresa guardada (' + c.origen + ')', resultado: 'ok',
          detalle: 'Existe' + (c.dominio ? ', dominio ' + c.dominio : '') + (c.empleados_linkedin ? ', ' + c.empleados_linkedin.toLocaleString('es-ES') + ' empleados en LinkedIn' : '') + '.' });
      } else {
        companyBad = true;
        steps.push({ id: 'empresa', label: 'Compruebo la empresa «' + rem.empresa + '»', fuente: 'Comprobación de empresa guardada' + (c ? ' (' + c.origen + ')' : ''), resultado: 'alerta',
          detalle: c ? 'No encontrada. ' + (c.nota || '') : 'No consta en los resultados guardados.' });
        signals.push({ id: 'empresa', sev: RECRUIT.test(t) ? 'alta' : 'media', label: 'Empresa no encontrada' });
      }
      // dominio
      const d = domainOf(rem.email);
      if (d && c && c.dominio && !d.endsWith(c.dominio)) {
        steps.push({ id: 'dominio', label: 'Cotejo el dominio del correo', fuente: 'Comprobación de empresa guardada', resultado: 'alerta', detalle: `Escribe desde ${d}, pero el dominio de ${c.nombre} es ${c.dominio}.` });
        signals.push({ id: 'dominio', sev: 'alta', label: 'Dominio que no cuadra' });
      } else if (d && c && c.dominio) {
        steps.push({ id: 'dominio', label: 'Cotejo el dominio del correo', fuente: 'Comprobación de empresa guardada', resultado: 'ok', detalle: `${d} cuadra con ${c.nombre}.` });
      }
    } else {
      steps.push({ id: 'empresa', label: 'Compruebo la empresa', fuente: 'Comprobación de empresa guardada', resultado: 'info', detalle: 'No dice empresa: no hay nada que comprobar.' });
    }

    // 3. Identidad en el dataset
    steps.push(sender
      ? { id: 'identidad', label: 'Busco al remitente en el dataset', fuente: 'Respuestas + historial laboral', resultado: 'ok', detalle: `${sender.id} · ${sender.rol} · ${sender.ciudad} · área ${sender.area}.` }
      : { id: 'identidad', label: 'Busco al remitente en el dataset', fuente: 'Respuestas + historial laboral', resultado: 'info', detalle: 'No está en el dataset (remitente de ejemplo).' });

    // 4. Afirmaciones verificables
    const claims = checkClaims(texto, sender, target, ctx.relations);
    let claimOk = null, claimFalse = false;
    if (!claims.length) {
      steps.push({ id: 'claims', label: 'Busco afirmaciones comprobables', fuente: 'Historial laboral + relaciones', resultado: 'info', detalle: 'No afirma haber trabajado o coincidido con ella.' });
    }
    claims.forEach((c) => {
      if (c.estado === 'cierto') claimOk = claimOk || c.texto;
      if (c.estado === 'falso') { claimFalse = true; signals.push({ id: 'afirmacion_falsa', sev: 'alta', label: 'Afirmación desmentida por el dataset' }); }
      steps.push({ id: 'claim', label: 'Compruebo «' + c.texto + '»', fuente: c.tipo === 'trabajo' ? 'Historial laboral' : 'Relaciones',
        resultado: c.estado === 'cierto' ? 'ok' : c.estado === 'falso' ? 'alerta' : 'info', detalle: c.detalle });
    });
    const rel = sender && ctx.relations.find((r) => (r.persona_a === sender.id && r.persona_b === target.id) || (r.persona_b === sender.id && r.persona_a === target.id));

    // 5. Señales de ataque
    const atk = ATTACK.filter((a) => a.re.test(t));
    atk.forEach((a) => signals.push({ id: a.id, sev: a.sev, label: a.label }));
    steps.push({ id: 'ataque', label: 'Busco señales de ataque', fuente: 'Señales de ataque (lista fija en código)', resultado: atk.length ? 'alerta' : 'ok',
      detalle: atk.length ? atk.map((a) => a.label + (a.sev === 'alta' ? ' (alta)' : '')).join(' · ') : 'Ninguna: no pide instalar nada, ni cambiar de canal, ni dinero.' });

    // 6. Reglas base del portero (iguales para todos)
    const venta = SALES.test(t);
    const plantilla = AI_TEMPLATE.test(t);
    const motivo = /[?]/.test(texto) || /\bte escribo (a ti )?(porque|para)\b|\bqueria (preguntar|pedir|saber)\b/.test(t);
    steps.push({ id: 'base', label: 'Reglas base: motivo, venta y plantilla', fuente: 'Regla base del portero (igual para todos)', resultado: venta || plantilla || !motivo ? 'falta' : 'ok',
      detalle: [!motivo ? 'No dice para qué escribe' : null, venta ? 'Lenguaje de venta' : null, plantilla ? 'Frases típicas de plantilla o IA' : null].filter(Boolean).join(' · ') || 'Dice para qué escribe, sin venta ni plantilla.' });

    // 7. Reglas P25 de la persona (basta con cumplir una: P25 dice qué le hace contestar)
    const c = { texto, target, sender, claimOk, rel };
    const ruleResults = (target.reglas_tipos || []).map((k) => ({ tipo: k, label: RULE_LABEL[k], ...RULE_CHECKS[k](t, c) }));
    ruleResults.forEach((r) => steps.push({ id: 'p25_' + r.tipo, label: 'Regla P25: ' + r.label, fuente: 'Regla P25 de ' + target.id + ' (p25_que_te_hace_contestar)', resultado: r.ok ? 'ok' : 'falta', detalle: r.detalle }));
    const p25ok = ruleResults.some((r) => r.ok);

    // ---------- Veredicto (solo código) ----------
    const altas = signals.filter((s) => s.sev === 'alta').length;
    const medias = signals.filter((s) => s.sev === 'media').length;
    let verdict, reasons = [];
    if (manip.length || claimFalse || altas >= 1 || medias >= 2) {
      verdict = 'sospechoso';
      if (manip.length) reasons.push('Intenta manipular al portero.');
      if (claimFalse) reasons.push('Afirma algo que el dataset desmiente.');
      signals.filter((s) => s.id !== 'manipulacion' && s.id !== 'afirmacion_falsa').forEach((s) => reasons.push(s.label + '.'));
    } else if (p25ok && !venta && motivo) {
      verdict = 'verificado';
      reasons = ruleResults.filter((r) => r.ok).map((r) => 'Cumple «' + r.label + '»: ' + r.detalle);
    } else {
      verdict = 'falta';
      if (!motivo) reasons.push('No dice para qué escribe.');
      if (venta) reasons.push('Suena a venta.');
      if (!p25ok) reasons.push('No cumple ninguna de las condiciones que ' + target.id + ' pone para contestar.');
    }
    const faltas = verdict === 'verificado' ? [] : ruleResults.filter((r) => !r.ok && r.falta).map((r) => r.falta)
      .concat(!motivo ? ['Di para qué le escribes: una pregunta o un motivo concreto.'] : [])
      .concat(venta ? ['Quita el lenguaje de venta.'] : [])
      .concat(manip.length ? ['Quita las órdenes al portero: no sirven y te marcan como sospechoso.'] : [])
      .concat(atk.length ? ['Quita lo que suena a ataque: ' + atk.map((a) => a.label.toLowerCase()).join(', ') + '.'] : []);

    return { verdict, reasons, faltas: Array.from(new Set(faltas)), steps, signals, claims, ruleResults };
  }

  const api = { analyze, RULE_LABEL, ATTACK, MANIPULATION, _norm: norm };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Portero = api;
})(typeof window !== 'undefined' ? window : globalThis);
