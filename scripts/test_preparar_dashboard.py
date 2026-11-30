import contextlib
import hashlib
import io
import json
import os
from pathlib import Path
import tempfile
import unittest
from preparar_dashboard import build, delta, exposure, measure, merge_records, period_for, ratio

ROOT=Path(__file__).resolve().parents[1]
REPO=Path(os.environ.get('SECURITY_ANALYSIS_REPO',ROOT))

class RegrasMedicao(unittest.TestCase):
    def test_cortes_inclusivos(self):
        self.assertEqual(period_for('2023-11-18'),'referencia')
        self.assertIsNone(period_for('2023-11-19'))
        self.assertIsNone(period_for('2023-12-31'))
        self.assertEqual(period_for('2024-01-01'),'recente')
        self.assertEqual(period_for('2026-11-18'),'recente')
        self.assertIsNone(period_for('2026-11-19'))

    def test_zero_eventos_nao_zero_cobertura(self):
        coverage=[{'provedor':'GitHub','consultado':True,'inicio':'2024-02-01','fim':'2024-02-29'}]
        m=measure([],coverage,('GitHub',),'2024-02-01','2024-02-29')
        self.assertEqual(m['dias_servico_observados'],29)
        self.assertEqual(m['taxa_quedas_por_100_dias_servico'],0)
        self.assertIsNone(m['fracao_ia_confirmada_entre_ataques_com_impacto'])
        coverage[0]['consultado']=False
        self.assertIsNone(measure([],coverage,('GitHub',),'2024-02-01','2024-02-29')['taxa_quedas_por_100_dias_servico'])

    def test_agravamento_nao_altera_causa_primaria_nem_duplica_episodio(self):
        rows=[{'provedor':'GitHub','data':'2024-02-02','causa':'operacional',
               'vinculo_ataque':'agravamento_confirmado','ia_ofensiva':'sem_evidencia_suficiente','status_revisao':'revisado'},
              {'provedor':'GitHub','data':'2024-02-03','causa':'ataque_suspeito',
               'vinculo_ataque':'suspeito','ia_ofensiva':'sem_evidencia_suficiente','status_revisao':'revisado'}]
        coverage=[{'provedor':'GitHub','consultado':True,'inicio':'2024-02-01','fim':'2024-02-29'}]
        m=measure(rows,coverage,('GitHub',),'2024-02-01','2024-02-29')
        self.assertEqual(m['episodios'],2)
        self.assertEqual(m['causas']['operacional'],1)
        self.assertEqual(m['ataques_com_impacto_confirmado'],1)
        self.assertEqual(m['ataques_suspeitos'],1)
        self.assertEqual(m['ia_em_ataques_confirmados']['sem_evidencia_suficiente'],1)
        self.assertEqual(m['fracao_ia_confirmada_entre_ataques_com_impacto'],0)
        self.assertIsNone(m['q4_chance_de_sucesso'])

    def test_razoes_indefinidas(self):
        self.assertIsNone(ratio(0,0))
        self.assertEqual(delta(0,1)['estado'],'base_zero')
        self.assertIsNone(delta(0,0)['valor'])
        self.assertEqual(delta(2,3)['valor'],50)

    def test_nao_fundir_provedores_distintos(self):
        rows=[{'id_episodio':'a','provedor':'GitHub'},{'id_episodio':'b','provedor':'Discord'}]
        with self.assertRaises(AssertionError):
            merge_records(rows,{'membros':['a','b'],'preferido':'a','id':'x','fundamento':'teste'})

class EntregaIntegrada(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp=tempfile.TemporaryDirectory()
        cls.out=Path(cls.temp.name)
        cls.inputs={p:hashlib.sha256(p.read_bytes()).hexdigest() for p in (REPO/'dados').glob('*.json')}
        with contextlib.redirect_stdout(io.StringIO()):
            cls.payload,cls.rows=build(REPO,cls.out,ROOT/'dados'/'dashboard')

    @classmethod
    def tearDownClass(cls):
        cls.temp.cleanup()

    def test_identidade_e_rastreabilidade(self):
        origins=[x for r in self.rows for x in r['ids_originais']]
        self.assertEqual(len(origins),497)
        self.assertEqual(len(set(origins)),497)
        self.assertEqual(len(self.rows),492)
        ids={r['id_episodio'] for r in self.rows}
        self.assertTrue({'github-xr3myzj7ms51','github-h02n9572mx9y'}<=ids)
        self.assertIn('github-certificado-2026-07-19',ids)
        self.assertNotIn('github-ph5nns5y4gxj',ids)
        self.assertTrue({'discord-dsv750sj44fn','discord-jxpmdts24t6d'}<=ids)

    def test_visoes_e_denominadores(self):
        for name,v in self.payload['visoes'].items():
            self.assertEqual(len(v['serie_mensal']),71)
            self.assertEqual(sum(m['episodios'] for m in v['serie_mensal']),v['episodios_na_serie_completa'])
            self.assertEqual(sum(m['episodios'] for m in v['serie_anual']),v['episodios_na_serie_completa'])
            self.assertEqual(sum(m['episodios'] for m in v['periodos'].values())+len(v['ids_fora_janelas_comparacao']),v['episodios_na_serie_completa'])
            for key,m in v['periodos'].items():
                self.assertEqual(sum(m['causas'].values()),m['episodios'])
                self.assertEqual(m['dias_servico_observados'],(3156 if key=='referencia' else 3159) if name.endswith('|Todos') else (1052 if key=='referencia' else 1053))

    def test_tabela_resolve_todos_ids(self):
        normal={r['id_episodio'] for r in self.rows}
        sensitivity={r['id_episodio'] for r in json.loads((self.out/'incidentes-sensibilidade.json').read_text(encoding='utf-8'))}
        for key,v in self.payload['visoes'].items():
            expected=sensitivity if key.startswith('sensibilidade_discord|') else normal
            self.assertTrue(set(v['ids_episodios'])<=expected)

    def test_reproducao_e_preservacao_das_fontes(self):
        before={p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in self.out.iterdir()}
        with contextlib.redirect_stdout(io.StringIO()):
            build(REPO,self.out,ROOT/'dados'/'dashboard')
        after={p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in self.out.iterdir()}
        self.assertEqual(before,after)
        self.assertTrue(all(hashlib.sha256(p.read_bytes()).hexdigest()==h for p,h in self.inputs.items()))

if __name__=='__main__':
    unittest.main()
