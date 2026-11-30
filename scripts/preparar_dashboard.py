"""Consolidação offline para o dashboard. Python 3.10+, sem dependências externas.

Não consulta rede, não altera as entregas individuais e não executa Git.
"""
from __future__ import annotations
import argparse
import calendar
from collections import Counter
from copy import deepcopy
from datetime import date
import hashlib
import json
from pathlib import Path

PROVEDORES = ('GitHub', 'Discord', 'Jira Software')
CAUSAS = ('operacional', 'indeterminada', 'ataque_confirmado', 'ataque_suspeito')
JANELAS = {
    'referencia': ('2021-01-01', '2023-11-18'),
    'recente': ('2024-01-01', '2026-11-18'),
}
CORTE = date(2026, 11, 18)
SCENARIOS = ('principal', 'amplo', 'sensibilidade_discord')

def read_json(path):
    return json.loads(path.read_text(encoding='utf-8'))

def write_json(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2, allow_nan=False)+'\n', encoding='utf-8')

def ratio(numerator, denominator, scale=1):
    return None if denominator == 0 else numerator / denominator * scale

def delta(reference, recent):
    if reference is None or recent is None:
        return {'valor': None, 'estado': 'sem_cobertura'}
    if reference == 0:
        return {'valor': None, 'estado': 'base_zero'}
    return {'valor': (recent/reference-1)*100, 'estado': 'calculavel'}

def period_for(day):
    return next((key for key,(start,end) in JANELAS.items() if start <= day <= end), None)

def merge_records(records, spec):
    by_id={r['id_episodio']: r for r in records}
    members=[by_id[key] for key in spec['membros']]
    assert len({r['provedor'] for r in members}) == 1, 'Não fundir provedores distintos'
    merged=deepcopy(by_id[spec['preferido']])
    merged['id_episodio']=spec['id']
    merged['registros_origem']=[origin for r in members for origin in r['registros_origem']]
    merged['ids_originais']=sorted({i for r in members for i in r['ids_originais']})
    merged['servicos']=sorted({s for r in members for s in r['servicos']})
    merged['servico']='; '.join(merged['servicos'])
    merged['urls_evidencia']=sorted({u for r in members for u in r['urls_evidencia']})
    merged['impacto']=max((r['impacto'] for r in members), key=lambda s: {'major':1,'critical':2}[s])
    merged['decisao_consolidacao']=spec['fundamento']
    merged['justificativa']=by_id[spec['preferido']]['justificativa']+' Consolidação: '+spec['fundamento']
    return [r for r in records if r['id_episodio'] not in spec['membros']]+[merged]

def normalize(inputs, decisions):
    records=[]
    for owner,values in inputs.items():
        for original in values:
            required={'id_episodio','provedor','data','servico','impacto','causa','ia_ofensiva','status_revisao','url_incidente','urls_evidencia','justificativa'}
            assert required <= original.keys(), (owner, 'Campos ausentes')
            assert original['provedor'] in PROVEDORES
            assert original['causa'] in CAUSAS
            assert original['impacto'] in ('major','critical')
            assert original['status_revisao'] in ('revisado','pendente','fonte_inacessivel')
            assert original['ia_ofensiva'] in ('confirmada','suspeita','sem_evidencia_suficiente')
            day=date.fromisoformat(original['data'])
            assert date(2021,1,1) <= day <= CORTE
            assert original['url_incidente'] in original['urls_evidencia']
            assert all(u.startswith('https://') for u in original['urls_evidencia'])
            row=deepcopy(original)
            row['ids_originais']=[row['id_episodio']]
            row['servicos']=[row['servico']]
            row['registros_origem']=[{'responsavel':owner, 'arquivo':f'dados/incidentes-{owner.lower()}.json',
                'id_episodio':row['id_episodio'],'data':row['data'],'causa':row['causa'],
                'sha256_html':row.get('sha256_html'),'consultado_em':row.get('consultado_em')}]
            row['decisao_consolidacao']='Registro preservado da revisão individual.'
            row['vinculo_ataque']=decisions['vinculos_ataque'].get(row['id_episodio'], {}).get('tipo','sem_atribuicao')
            records.append(row)
    assert len({r['id_episodio'] for r in records}) == len(records), 'IDs repetidos entre entregas'
    for spec in decisions['agrupamentos']:
        records=merge_records(records,spec)
    exclusions={x['id']:x['motivo'] for x in decisions['exclusoes_principal']}
    for row in records:
        row['elegivel_principal']=row['id_episodio'] not in exclusions
        row['motivo_exclusao_principal']=exclusions.get(row['id_episodio'])
        row['janela_comparacao']=period_for(row['data'])
        row['fora_janelas_comparacao']=row['janela_comparacao'] is None
    return sorted(records,key=lambda r:(r['data'],r['provedor'],r['id_episodio']))

def prepare_coverage(audits):
    result={}
    for owner,audit in audits.items():
        for item in audit['cobertura_mensal']:
            if not item.get('mes'):
                continue
            key=(item['provedor'],item['mes'])
            assert key not in result, ('Mês coberto por duas entregas',key)
            year,month=map(int,item['mes'].split('-'))
            start=date(year,month,1)
            end=min(date(year,month,calendar.monthrange(year,month)[1]),CORTE)
            result[key]={
                'provedor':item['provedor'],'mes':item['mes'],'consultado':item['consultado'],
                'inicio':start.isoformat(),'fim':end.isoformat(),
                'dias_observados':(end-start).days+1 if item['consultado'] else 0,
                'avisos_elegiveis_no_indice':len(set(item.get('avisos',[]))) if item['consultado'] else None,
                'estado':'consultado_com_avisos' if item.get('avisos') else 'consultado_sem_avisos_elegiveis' if item['consultado'] else 'indisponivel',
                'url':item['url'],'responsavel':owner,'consultado_em':item.get('consultado_em')}
    assert len(result)==213, 'Esperados 71 meses x 3 provedores'
    return sorted(result.values(),key=lambda r:(r['mes'],r['provedor']))

def exposure(coverage, providers, start, end):
    lower,upper=map(date.fromisoformat,(start,end))
    total=0
    for row in coverage:
        if row['provedor'] not in providers or not row['consultado']:
            continue
        first=max(lower,date.fromisoformat(row['inicio']))
        last=min(upper,date.fromisoformat(row['fim']))
        total+=max(0,(last-first).days+1)
    return total

def measure(records, coverage, providers, start, end):
    selected=[r for r in records if r['provedor'] in providers and start <= r['data'] <= end]
    counts=Counter(r['causa'] for r in selected)
    links=Counter(r['vinculo_ataque'] for r in selected)
    observed=exposure(coverage,providers,start,end)
    direct=links['direto_confirmado']
    aggravated=links['agravamento_confirmado']
    known=counts['operacional']+counts['ataque_confirmado']
    attack_cases=[r for r in selected if r['vinculo_ataque'] in ('direto_confirmado','agravamento_confirmado')]
    ai=Counter(r['ia_ofensiva'] for r in attack_cases)
    return {
        'inicio':start,'fim':end,'episodios':len(selected),'dias_servico_observados':observed,
        'causas':{c:counts[c] for c in CAUSAS},'causas_conhecidas':known,
        'percentual_causa_indeterminada':ratio(counts['indeterminada'],len(selected),100),
        'ataques_diretos_confirmados':direct,'ataques_agravantes_confirmados':aggravated,
        'ataques_com_impacto_confirmado':direct+aggravated,'ataques_suspeitos':links['suspeito'],
        'ia_em_ataques_confirmados':{k:ai[k] for k in ('confirmada','suspeita','sem_evidencia_suficiente')},
        'ia_ofensiva_confirmada_com_impacto':ai['confirmada'],
        'taxa_quedas_por_100_dias_servico':ratio(len(selected),observed,100),
        'taxa_ataques_diretos_por_100_dias_servico':ratio(direct,observed,100),
        'taxa_ataques_com_impacto_por_100_dias_servico':ratio(direct+aggravated,observed,100),
        'taxa_ia_ofensiva_por_100_dias_servico':ratio(ai['confirmada'],observed,100),
        'fracao_ataques_com_impacto_entre_causas_conhecidas':ratio(direct+aggravated,known),
        'fracao_ia_confirmada_entre_ataques_com_impacto':ratio(ai['confirmada'],direct+aggravated),
        'q4_chance_de_sucesso':None,
        'q4_estado':'nao_calculavel_sem_total_de_tentativas',
        'status_revisao':dict(Counter(r['status_revisao'] for r in selected))
    }

def scenario_rows(records,scenario,decisions):
    selected=deepcopy(records if scenario=='amplo' else [r for r in records if r['elegivel_principal']])
    if scenario=='sensibilidade_discord':
        selected=merge_records(selected,decisions['sensibilidade_discord'])
    return selected

def view(records, coverage, providers):
    periods={key:measure(records,coverage,providers,*bounds) for key,bounds in JANELAS.items()}
    comparison={metric:delta(periods['referencia'][metric],periods['recente'][metric]) for metric in (
        'taxa_quedas_por_100_dias_servico','taxa_ataques_diretos_por_100_dias_servico',
        'taxa_ataques_com_impacto_por_100_dias_servico','taxa_ia_ofensiva_por_100_dias_servico')}
    annual=[]; monthly=[]
    for year in range(2021,2027):
        finish=min(date(year,12,31),CORTE).isoformat()
        annual.append({'ano':year,'parcial':year==2026,**measure(records,coverage,providers,f'{year}-01-01',finish)})
    for ym in sorted({c['mes'] for c in coverage}):
        year,month=map(int,ym.split('-'))
        finish=min(date(year,month,calendar.monthrange(year,month)[1]),CORTE).isoformat()
        monthly.append({'mes':ym,'parcial':ym=='2026-11',**measure(records,coverage,providers,ym+'-01',finish)})
    outside=[r['id_episodio'] for r in records if r['provedor'] in providers and period_for(r['data']) is None]
    changed=comparison['taxa_quedas_por_100_dias_servico']['valor']
    return {'periodos':periods,'variacoes_percentuais':comparison,'serie_anual':annual,'serie_mensal':monthly,
            'resumo':{'episodios_referencia':periods['referencia']['episodios'],
                      'episodios_recente':periods['recente']['episodios'],
                      'variacao_taxa_percentual':changed,
                      'interpretacao':'Variação descritiva de episódios publicados; não demonstra causalidade da IA.'},
            'episodios_na_serie_completa':sum(r['provedor'] in providers for r in records),
            'ids_fora_janelas_comparacao':outside,
            'ids_episodios':[r['id_episodio'] for r in records if r['provedor'] in providers]}

def build(repo, output, config):
    input_paths={owner:repo/'dados'/f'incidentes-{owner.lower()}.json' for owner in ('Isabela','Luis')}
    audit_paths={owner:repo/'dados'/f'auditoria-{owner.lower()}.json' for owner in ('Isabela','Luis')}
    inputs={owner:read_json(path) for owner,path in input_paths.items()}
    audits={owner:read_json(path) for owner,path in audit_paths.items()}
    decisions=read_json(config/'decisoes.json')
    content=read_json(config/'conteudo.json')
    records=normalize(inputs,decisions)
    coverage=prepare_coverage(audits)
    views={}
    scenarios={s:scenario_rows(records,s,decisions) for s in SCENARIOS}
    for scenario,items in scenarios.items():
        for provider in ('Todos',)+PROVEDORES:
            views[scenario+'|'+provider]=view(items,coverage,PROVEDORES if provider=='Todos' else (provider,))
    assert sum(len(v) for v in inputs.values())==497
    assert len(records)==492
    assert len(scenarios['principal'])==487
    assert len(scenarios['sensibilidade_discord'])==486
    assert exposure(coverage,PROVEDORES,*JANELAS['referencia'])==3156
    assert exposure(coverage,PROVEDORES,*JANELAS['recente'])==3159
    assert all(len(v['serie_mensal'])==71 for v in views.values())
    for row in records:
        for d in coverage:
            if d['provedor']==row['provedor'] and d['mes']==row['data'][:7]:
                assert d['consultado'] and d['inicio']<=row['data']<=d['fim']
                break
        else:
            raise AssertionError('Episódio fora da cobertura: '+row['id_episodio'])
    principal=views['principal|Todos']
    rate_change=principal['variacoes_percentuais']['taxa_quedas_por_100_dias_servico']['valor']
    rate_change_pt=f'{rate_change:.1f}'.replace('.',',')
    ref,rec=(principal['periodos'][key] for key in ('referencia','recente'))
    result_text={
        'titulo':'Quedas documentadas, ataques e evidência de IA',
        'subtitulo':'GitHub, Discord e Jira Software · 2021 a 18 de novembro de 2026',
        'conclusao_q1':f'Na análise principal, foram {ref["episodios"]} episódios na janela de referência e {rec["episodios"]} na recente. A taxa por dias de serviço observados variou {rate_change_pt}%. O resultado descreve registros públicos, não um efeito causal da IA.',
        'conclusao_q2':f'As fontes e a revisão identificam {rec["ataques_diretos_confirmados"]} episódio de ataque direto e {rec["ataques_agravantes_confirmados"]} de agravamento da recuperação na janela recente, além de {rec["ataques_suspeitos"]} suspeito. A causa primária do episódio agravado continua operacional.',
        'conclusao_q3':'Não foi localizado caso com a ligação documentada entre IA usada pelo atacante, ataque e impacto no mesmo episódio. Ausência de comprovação não demonstra ausência de uso de IA.',
        'conclusao_q4':'Não é possível estimar se ataques com IA têm maior chance de derrubar serviços: a base não contém o total de tentativas, inclusive as bloqueadas, com e sem IA.'}
    paths={str(p.relative_to(repo)).replace('\\','/'):hashlib.sha256(p.read_bytes()).hexdigest() for p in list(input_paths.values())+list(audit_paths.values())+[repo/'PLANO-GQM.md']}
    payload={'versao_contrato':'1.0.0','preparado_em':'2026-11-29','corte_dos_incidentes':'2026-11-18',
             'unidade_taxas':'episódios por 100 dias de serviço observado; 1 provedor em 1 dia = 1 dia de serviço',
             'padrao':{'cenario':'principal','provedor':'Todos'},
             'opcoes':{'cenarios':list(SCENARIOS),'provedores':['Todos',*PROVEDORES]},
             'proveniencia_sha256':paths,'textos_resultados':result_text,'conteudo':content,'visoes':views,
             'controle_qualidade':{'registros_individuais':497,'episodios_apos_agrupamentos':len(records),
                                  'episodios_principal_serie_completa':487,'agrupamentos':5,'exclusoes_principal':5,
                                  'cobertura_combinacoes':len(coverage),'pendentes_na_base':sum(r['status_revisao']=='pendente' for r in records)}}
    output.mkdir(parents=True,exist_ok=True)
    write_json(output/'dashboard.json',payload)
    write_json(output/'incidentes.json',records)
    write_json(output/'incidentes-sensibilidade.json',scenarios['sensibilidade_discord'])
    write_json(output/'cobertura.json',coverage)
    write_json(output/'validacao.json',{'status':'aprovado','checagens':[
        'campos, enums e datas válidos','497 registros de origem rastreados em 492 episódios',
        '5 agrupamentos fundamentados, sem fundir provedores','487 episódios principais, 486 na sensibilidade hipotética',
        '213 combinações provedor/mês únicas','3156 e 3159 dias de serviço nas janelas',
        '71 meses em cada visão, inclusive zeros','episódios dentro de dias com cobertura',
        'divisões por zero como null, sem NaN ou Infinity','fontes e revisões originais preservadas'],
        'inputs_sha256':paths})
    header=['# Resultados prontos para o dashboard','',result_text['conclusao_q1'],'',result_text['conclusao_q2'],'',result_text['conclusao_q3'],'',result_text['conclusao_q4'],'',
            '## Valores por cenário e janela','',
            '| Cenário | Janela | Episódios | Dias de serviço | Taxa por 100 dias | Ataque direto | Agravamento | Suspeito | IA comprovada |',
            '|---|---|---:|---:|---:|---:|---:|---:|---:|']
    for scenario in SCENARIOS:
        for key in JANELAS:
            m=views[scenario+'|Todos']['periodos'][key]
            rate_pt=f'{m["taxa_quedas_por_100_dias_servico"]:.4f}'.replace('.',',')
            header.append(f'| {scenario} | {key} | {m["episodios"]} | {m["dias_servico_observados"]} | {rate_pt} | {m["ataques_diretos_confirmados"]} | {m["ataques_agravantes_confirmados"]} | {m["ataques_suspeitos"]} | {m["ia_ofensiva_confirmada_com_impacto"]} |')
    header += ['', 'Taxas agregadas usam soma dos dias observados dos provedores, não somente dias do calendário. Os anos 2021–2025 da série histórica são completos; 2026 termina em 18/11. A comparação principal exclui 19/11–31/12/2023, mas conserva esses episódios na série histórica.',
               '', '## Decisões para a interface','',
               'Usar principal|Todos na abertura. O cenário amplo inclui marketing, o aviso sem serviço identificável e Slack sem gravidade individual confirmada. A sensibilidade Discord usa uma união hipotética adicional. Nunca misturar cenários no mesmo cartão.',
               '', 'A classificação de ataque é uma avaliação das fontes na revisão, não uma identificação forense independente. Sem testes de significância ou intervalos de confiança: os registros são um censo do recorte publicado, sujeitos a cobertura e divulgação; não se afirma representatividade de todas as falhas reais.', '']
    (output/'RESULTADOS.md').write_text('\n'.join(header),encoding='utf-8')
    print(json.dumps({'registros_origem':497,'consolidados':len(records),'principal':487,'comparacao_principal':{k:principal['periodos'][k]['episodios'] for k in JANELAS},'variacao_taxa_percentual':rate_change,'saida':str(output)},ensure_ascii=False,indent=2))
    return payload,records

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--repo',type=Path,default=Path(__file__).resolve().parents[1])
    parser.add_argument('--saida',type=Path)
    parser.add_argument('--config',type=Path,default=Path(__file__).resolve().parents[1]/'dados'/'dashboard')
    args=parser.parse_args()
    build(args.repo,args.saida or args.repo/'dados'/'dashboard',args.config)
