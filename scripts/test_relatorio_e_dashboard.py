"""Verificações do relatório final (MD/PDF) e dos arquivos estáticos do dashboard."""
from __future__ import annotations

import json
from pathlib import Path
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

from gerar_relatorio_pdf import markdown_to_html


class TestRelatorioEDashboard(unittest.TestCase):
    def test_relatorio_md_consistente_com_dashboard_json(self):
        md = (ROOT / "RELATORIO-FINAL.md").read_text(encoding="utf-8")
        dash = json.loads((ROOT / "dados" / "dashboard" / "dashboard.json").read_text(encoding="utf-8"))
        principal = dash["visoes"]["principal|Todos"]
        ref = principal["periodos"]["referencia"]
        rec = principal["periodos"]["recente"]
        self.assertIn(str(ref["episodios"]), md)
        self.assertIn(str(rec["episodios"]), md)
        self.assertIn("3.156", md)
        self.assertIn("3.159", md)
        self.assertIn("497", md)
        self.assertIn("492", md)
        self.assertIn("487", md)
        self.assertIn("5,39", md)
        self.assertIn("9,91", md)
        self.assertIn("+83,9%", md)
        self.assertIn("Não calculável", md)

    def test_html_para_pdf_nao_quebra_tabela_com_pipe_em_codigo(self):
        md = (ROOT / "RELATORIO-FINAL.md").read_text(encoding="utf-8")
        rendered = markdown_to_html(md)
        self.assertIn("<strong>Distribuição das causas primárias e peso das causas indeterminadas (<code>principal|Todos</code>):</strong>", rendered)
        self.assertIn("<em>Octoverse 2025</em>", rendered)
        self.assertNotIn("(*Octoverse 2025*)", rendered)

    def test_relatorio_pdf_valido(self):
        pdf = ROOT / "RELATORIO-FINAL.pdf"
        self.assertTrue(pdf.exists())
        data = pdf.read_bytes()
        self.assertTrue(data.startswith(b"%PDF-"))
        self.assertGreater(len(data), 50_000)

    def test_arquivos_dashboard_e_mensagens_guia(self):
        html = (ROOT / "dashboard" / "index.html").read_text(encoding="utf-8")
        js = (ROOT / "dashboard" / "app.js").read_text(encoding="utf-8")
        css = (ROOT / "dashboard" / "styles.css").read_text(encoding="utf-8")
        self.assertIn("Carregando dados do estudo…", html)
        self.assertIn("Nenhum episódio corresponde aos filtros desta tabela.", html)
        self.assertIn("../scripts/dashboard-adapter.mjs", js)
        self.assertIn("../dados/dashboard/", js)
        self.assertIn("Não foi possível carregar os arquivos locais do dashboard.", js)
        self.assertIn("Dia da primeira publicação; início real não detalhado", js)
        self.assertIn('rel: \'noopener noreferrer\'', js)
        self.assertIn("#0072B2", js)
        self.assertIn("#6B7280", js)
        self.assertIn("#D55E00", js)
        self.assertIn("#9B4F96", js)
        self.assertIn("tabular-nums", css)


if __name__ == "__main__":
    unittest.main()
