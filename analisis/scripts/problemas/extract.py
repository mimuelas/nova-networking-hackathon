import json, sys
d = json.load(open(sys.argv[1], encoding='utf-8'))
F = [('id','id'),('genero','gen'),('edad_rango','edad'),('ciudad','ciudad'),('area','area'),('sector','sector'),('rol_actual','rol'),('seniority','sen'),('tipo_empresa','emp'),('cambios_recientes','CAMBIOS'),
('p01_situacion_laboral','P1'),('p02_situacion_detalle','P2'),('p04_con_quien_te_has_conectado','P4'),('p07_comunidades','P7'),('p08_problemas_comunidades','P8'),('p09_reto_profesional','P9'),('p10_objetivos','P10'),('p11_conexiones_que_buscas','P11'),('p12_mayor_frustracion','P12'),('p13_que_has_probado','P13'),('p14_satisfaccion_red','P14'),('p15_comodidad_networking','P15'),('p19_acepta_entrevista','P19')]
with open(sys.argv[2],'w',encoding='utf-8') as o:
    for r in d:
        head = ' | '.join(str(r.get(k,'')) for k,_ in F[:9])
        o.write('=== '+head+f" | P1={r['p01_situacion_laboral']} | P14={r['p14_satisfaccion_red']} P15={r['p15_comodidad_networking']} P19={r['p19_acepta_entrevista']}\n")
        for k,lab in F[9:]:
            if lab in ('P1','P14','P15','P19'): continue
            o.write(f"{lab}: {r.get(k,'')}\n")
print('ok')
