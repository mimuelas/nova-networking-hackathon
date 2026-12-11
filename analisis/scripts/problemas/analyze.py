import json, sys, collections, re
d = {r['id']: r for r in json.load(open(sys.argv[1], encoding='utf-8'))}
# Manual assignment after reading all 200 rows (P2,P8,P9,P11,P12,P13)
A = """R001 1 2 8b|R002 4 9 6|R003 1 6|R004 7 5 3 8a|R005 2 7 8a|R006 5|R007 6 3 2|R008 5|R009 7 5 2|R010 1 6
R011 1 6|R012 9 8a 2 4|R013 2 3 9|R014 8b 2|R015 8a 5|R016 6 4 9 8a|R017 9 6 8a|R018 9 6 8b|R019 4 8a|R020 3 8a
R021 7 6 8a|R022 9|R023 5 8a|R024 1|R025 7 6 3 8a|R026 2 7 6 5|R027 2 7 8a 5|R028 8b 3|R029 8b 5|R030 8a 6
R031 7 5|R032 3 6 8a|R033 3|R034 4 3 7|R035 8a 3|R036 1 6 2|R037 1 8b 3|R038 3 6 7|R039 2 9 8a|R040 8a 5
R041 9 7 8a|R042 9 7|R043 1 2|R044 9 8b|R045 9 8a|R046 7 5|R047 4 2 3|R048 2 9 8a|R049 9 4|R050 9
R051 6 5 3 2|R052 4 7 8b 8a 3|R053 8b 8a 6|R054 8b 7 3 5|R055 1 7 6 5|R056 1 7|R057 1 4 9|R058 6 1 3 8a|R059 2 7 1 3|R060 1 3 2
R061 8b|R062 9 6 7|R063 4 3|R064 9 8a|R065 9 5 8b|R066 9 7|R067 9|R068 9 8a|R069 9|R070 3
R071 2 3 8a|R072 8b|R073 6 8a|R074 2 4|R075 9 6 2|R076 1 6|R077 1 3 8b 5|R078 1 4|R079 9 4 7|R080 2 1
R081 2 6 5|R082 7 9 5|R083 4 3 8a|R084 9 2 6|R085 9 7 1|R086 3 2 9 6|R087 9 6 7 2|R088 1 7|R089 7 3 6|R090 1 7
R091 9 7 1|R092 1 5|R093 9 4 6|R094 9 8a 8b|R095 9 6 5|R096 9 8a|R097 3 6 8a 5|R098 9 8b 8a|R099 9 3 6|R100 9 7 8b 4
R101 1 4 3|R102 9 2|R103 7 5 8b|R104 9 6 8a|R105 1 3 2 4|R106 2 8a|R107 9 8b 8a|R108 4 8b 5|R109 8b 1 2|R110 7 3 5
R111 2 3|R112 3|R113 9 4|R114 6 3 8b 5|R115 3 8b|R116 1 2|R117 3 1 2|R118 9 6 8a|R119 9 4|R120 9 2 1
R121 9 8b 6|R122 9 6|R123 8b 8a|R124 8b 8a 3|R125 4 9 3 6|R126 7 3 6 5|R127 4 7 8b|R128 5 7 8b|R129 2 3 8a|R130 4 6 3
R131 2 8a|R132 8b 2 6|R133 3 8a 7|R134 3 8a 5|R135 7 3 8a|R136 8b 3 5|R137 2 3 6|R138 3 8b|R139 8b 6|R140 3 2
R141 3 7 8b 4|R142 3 2|R143 9 8a|R144 9 3 8b|R145 3 8a|R146 9 7|R147 8b 1|R148 8b 8a 4|R149 3 5|R150 7 3
R151 9 6 3|R152 2 6 8b|R153 3 4 8a|R154 2 3 7 6|R155 3 8a 6|R156 2 7 6|R157 5 9|R158 9 2 8a 6|R159 1 8b 3|R160 9 7 6
R161 9 6 7|R162 7 9 5|R163 9|R164 8b 9 3|R165 9 3 5 6|R166 7 5 4|R167 9 6 1|R168 2 8b|R169 7 3 8a|R170 9 6 4
R171 4 9|R172 9|R173 9 8a|R174 9 2|R175 9 8b|R176 9 6|R177 2 9|R178 7 9 6|R179 1 4 7|R180 1 2 7
R181 2 8a|R182 2 6 9 8b|R183 2 8a|R184 2 1 6|R185 2 8b 7|R186 9 6|R187 2 5 7 8a|R188 1 7 6|R189 5 6 8b|R190 6 5
R191 1 7|R192 1 8b|R193 8b 3 6|R194 9 8b 4|R195 9 8b 6|R196 7|R197 7 3|R198 9 6 7|R199 4 3 9|R200 4 6 9"""
assign = collections.defaultdict(set)
for blk in re.split(r'[|\n]', A):
    p = blk.split()
    if not p: continue
    for c in p[1:]:
        assign[p[0]].add(c)
        if c in ('8a','8b'): assign[p[0]].add('8')
assert len(assign) == 200, len(assign)
SEG = {
 'discrecion': 'R029 R031 R045 R050 R071 R072 R083 R112 R129 R139 R155 R179',
 'mujer_entorno_masculino': 'R015 R037 R071 R097 R107 R117 R123 R133 R136 R144 R148 R149 R150 R164',
 'vuelta_tras_cuidados_o_maternidad': 'R110 R139 R164 R175 R123',
 'despido_o_cierre_reciente': 'R011 R170 R196 R197 R198 R016 R173',
 'recruiters_candidatos_no_contestan': 'R062 R151 R167 R170 R186 R198 R075',
}
NAMES = {'1':'Mercado oculto','2':'Red en el sitio equivocado','3':'Perfil que no se traduce','4':'Edadismo 45+','5':'Nadie a quien preguntar','6':'Al vacio (sin respuesta / no avanza)','7':'Apuro de pedir y venderse','8':'Eventos: no sirven o no puedo ir','8a':'  8a no sirven','8b':'  8b no puedo ir (tiempo/horario/distancia)','9':'Negocio: clientes, socios, inversion, talento'}
BIG = {'Madrid','Barcelona'}
def prof(ids):
    rs=[d[i] for i in ids]; n=len(rs)
    def top(k,m=4):
        c=collections.Counter(r[k] for r in rs); return ', '.join(f'{a} {b}' for a,b in c.most_common(m))
    big=sum(r['ciudad'] in BIG for r in rs)
    p14=sum(r['p14_satisfaccion_red'] for r in rs)/n; p15=sum(r['p15_comodidad_networking'] for r in rs)/n
    pay=collections.Counter(r['p18_pagaria'] for r in rs)
    payyes=sum(v for k,v in pay.items() if k.startswith('Sí')); emp=pay.get('Solo si lo paga mi empresa',0)
    yes=[r['id'] for r in rs if r['p19_acepta_entrevista']=='Sí']
    return (f"  area: {top('area',5)}\n  seniority: {top('seniority')}\n  P1: {top('p01_situacion_laboral',4)}\n  edad: {top('edad_rango',5)}\n"
            f"  Madrid/Barcelona: {big} de {n}\n  P14 media {p14:.2f}  P15 media {p15:.2f}\n  P18 paga individuo: {payyes} de {n}; solo empresa: {emp}; no: {pay.get('No',0)}\n  P19=Si ({len(yes)}): {' '.join(yes)}")
out=[]
allr=list(d.values())
out.append(f"BASE: P14 media {sum(r['p14_satisfaccion_red'] for r in allr)/200:.2f} P15 media {sum(r['p15_comodidad_networking'] for r in allr)/200:.2f}; Madrid/Barcelona {sum(r['ciudad'] in BIG for r in allr)} de 200; P18 sí {sum(r['p18_pagaria'].startswith('Sí') for r in allr)}, empresa {sum(r['p18_pagaria']=='Solo si lo paga mi empresa' for r in allr)}, no {sum(r['p18_pagaria']=='No' for r in allr)}")
for k in ['1','2','3','4','5','6','7','8','8a','8b','9']:
    ids=sorted(i for i,s in assign.items() if k in s)
    out.append(f"\n## P{k} {NAMES[k]}: {len(ids)} de 200\n  ids: {' '.join(ids)}\n"+prof(ids))
for s,v in SEG.items():
    ids=v.split(); out.append(f"\n## SEG {s}: {len(ids)}\n  ids: {' '.join(ids)}\n"+prof(ids))
# P1 situation vs categories
out.append("\n## P18 valores: "+str(collections.Counter(r['p18_pagaria'] for r in allr)))
out.append("## P1 valores: "+str(collections.Counter(r['p01_situacion_laboral'] for r in allr)))
nc=collections.Counter(len([c for c in s if c not in('8a','8b')]) for s in assign.values()); out.append("## categorias por persona: "+str(sorted(nc.items())))
open(sys.argv[2],'w',encoding='utf-8').write('\n'.join(out)); print('ok')
