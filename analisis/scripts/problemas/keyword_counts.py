import json, sys, re, collections
d = json.load(open(sys.argv[1], encoding='utf-8'))
def run(field, cats, title):
    out=[f"\n### {title} ({field})"]
    empty=[r['id'] for r in d if len(r[field].strip())<3]
    out.append(f"vacias: {len(empty)}")
    for name,rx in cats:
        ids=[r['id'] for r in d if re.search(rx, r[field], re.I)]
        out.append(f"{name}: {len(ids)} | {' '.join(ids)}")
    return out
P8=[('vendedores/proveedores colados', r'vend|proveedor|selling|vendor|cursos|seguros|coach|demo\b|stands|captar|fishing|placas|software de contab|memorias'),
('siempre los mismos / se conocen / corrillos', r'mismos|endog|se conoce|conocemos|cuatro gatos|grupit|corrillo|círculo|same 30|bubble|of the same|de toda la vida'),
('charla sin conversación / solo formación', r'charla|escuch|ponencia|webinar|para formarse|formación, no|cada uno a su casa|se va\b|no se habla con nadie|no hablas'),
('pares igual de perdidos / queja / sin trabajo real', r'igual de|todos estamos|misma situación|queja|terapia|pidiendo laburo|nadie ha salido|nadie tiene contactos|no nos contratamos|mismos clientes'),
('global u online sin nadie local', r'inglés|EE\. ?UU|EEUU|americano|internacional|India|de fuera|nobody is in|nadie de España|casi nadie de|no sirve para .*aquí|Para Sevilla|acá'),
('grupo de papeles/trámites (migrantes)', r'papeles|homologa|trámite|visado|documentos'),
('desajuste demográfico (edad, género, nivel)', r'mujer|hombre|señores|jóven|joven|junior|senior|edad|estudiantes|mayor|chicos|young|chica'),
('tablón de ofertas / ruido / memes / muerto', r'oferta|tablón|ruido|meme|chiste|muert|cumpleaños|300 mensajes|vuelan|soroll'),
('competencia y recelo entre miembros', r'competencia|recelo|pique|celos|barre para casa|nadie suelta|desconfianza|ego'),
]
P4=[('presentación o recomendación de un tercero', r'present|me pas[óo] (el contacto|su|dos|nombres|a)|recomend|introduc|a través de|por una amiga|referi|me lo pasó|llegué por'),
('antiguos compañeros / promoción / reactivar lazos', r'excompa|ex compa|antigu[oa]s? (compa|jefe|jefa|alumno|residente|cliente)|compañer[oa]s? del? (máster|bootcamp|carrera|promoci|curso|clase|uni|lab)|de la (uni|carrera|escuela)|old colleague|del máster|retom'),
('me escribió / llamó el otro (inbound)', r'me escribi[óo]|me llam[óo]|me contact|me invit|wrote|reached|me pregunt[óo]|ella me escribió|me escribió él'),
('evento, feria, congreso, curso, meetup', r'evento|feria|congreso|jornada|meetup|afterwork|curso|charla|webinar|formación|seminario|desayuno|foro|clínic|game jam|festival|demo day|event'),
('trabajo real compartido (cliente, proyecto, obra, inspección)', r'cliente|proyecto|obra|operación|inspecci|rodaje|deal|prueba en|vino a|avería|consult|validar|piloto|subcontrat'),
('vida cotidiana (vecinos, colegio, boda, pádel, bar)', r'vecin|parque|colegio de los niños|puerta del colegio|boda|bar del|pádel|mercado|cena de un amigo|cena de amigos|flatmate|clase de español|Navidad|amigo común'),
('contenido propio que atrae (posts, vídeos)', r'post|vídeo|vio (un|mis|piezas)|había leído|reel|documental mío'),
('nadie nuevo', r'nadie nuevo|con nadie|nadie\.|ninguna nueva|nobody new|Nadie$|Pocas, la verdad|Casi nadie'),
]
P11=[('alguien que ya hizo el mismo salto o camino', r'hay(a|an) (pasado|dado|hecho|empezado|salido|venido|montado|abierto|vuelto|conseguido|firmado|peleado|saltado|cambiado)|como yo|parecid|mismo salto|vengan? (de|del)|que también venga|been through|started|empezó|entraron|entró|cómo lo hicieron|cómo se lo'),
('decisores o gente de dentro de empresas objetivo', r'responsable|director|directora|jefe|jefa|head|CPO|CTO|CFO|partner|manager|gerente|general counsel|superintendent|scout|recursos humanos|RRHH|dentro'),
('clientes o derivadores', r'clientes|clienta|deriv|que necesit|refer|tengan presupuesto|valoren una|compradores|importador|distribuidor'),
('socio/a o cofundador/a', r'socio|socia|cofund|co-found|montar algo|compartir consulta|quedarse con parte'),
('inversores', r'inversor|business angel|family office|investor|fondos? (de|europeos)|publisher'),
('mentor/a explícita', r'mentor'),
('pares para compartir o quedar (no transaccional)', r'de mi edad|pares|tomar (algo|un café)|para hablar|para compartir|compartir|quedar|for a coffee|hacer vida'),
('talento/candidatos para contratar', r'candidat|que quiera(n)? (venir|entrar)|que se esté pensando|aunque no estén buscando|vendedores buenos|backends? senior|jefes de departamento|head of sales'),
('mención geográfica concreta', r'Madrid|Barcelona|Sevilla|Valencia|Málaga|Bilbao|Zaragoza|Euskadi|Galicia|Andalucía|Murcia|Coruña|Canarias|Gipuzkoa|Navarra|Aragón|Castilla|Mallorca|isla|Palma|Granada|Valladolid|León|ciudad|zona|aquí|mi ciudad|local|Costa del Sol|Asturias|Almería|Comunitat|provincia|norte|ría|bahía|Cataluña|Teruel|Pirineo|Tenerife|Cádiz|Logroño|Alicante|Vigo'),
]
out=[]
out+=run('p08_problemas_comunidades',P8,'P8 problemas comunidades')
out+=run('p04_con_quien_te_has_conectado',P4,'P4 mecanismo conexion')
out+=run('p11_conexiones_que_buscas',P11,'P11 a quien buscan')
L=[len(r['p11_conexiones_que_buscas']) for r in d]; out.append(f"P11 longitud media {sum(L)/len(L):.0f} car; <60 car: {sum(l<60 for l in L)} -> "+' '.join(r['id'] for r in d if len(r['p11_conexiones_que_buscas'])<60))
for r in d:
    if len(r['p11_conexiones_que_buscas'])<60: out.append(f"  {r['id']}: {r['p11_conexiones_que_buscas']}")
# P10 within business set
B="R002 R012 R013 R016 R017 R018 R022 R039 R041 R042 R044 R045 R048 R049 R050 R057 R062 R064 R065 R066 R067 R068 R069 R075 R079 R082 R084 R085 R086 R087 R091 R093 R094 R095 R096 R098 R099 R100 R102 R104 R107 R113 R118 R119 R120 R121 R122 R125 R143 R144 R146 R151 R157 R158 R160 R161 R162 R163 R164 R165 R167 R170 R171 R172 R173 R174 R175 R176 R177 R178 R182 R186 R194 R195 R198 R199 R200".split()
dd={r['id']:r for r in d}
for k in ['Conseguir clientes','Levantar inversión','Encontrar cofundador/a o socios','Contratar talento','Encontrar proveedores o partners']:
    ids=[i for i in B if k in dd[i]['p10_objetivos']]; out.append(f"P9negocio P10 '{k}': {len(ids)} | {' '.join(ids)}")
allk=collections.Counter(x.strip() for r in d for x in r['p10_objetivos'].split(';')); out.append('P10 global: '+str(allk.most_common()))
open(sys.argv[2],'w',encoding='utf-8').write('\n'.join(out)); print('ok')
