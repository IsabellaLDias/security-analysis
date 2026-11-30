# Contrato dos dados para o dashboard

Versão `1.0.0`, corte dos incidentes em `2026-11-18`, preparação em `2026-11-29`. Todos os arquivos são UTF-8. O pacote contém apenas dados estáticos e um adaptador opcional; não exige serviços externos em tempo de uso.

## Arquivos de consumo

| Arquivo em `dados/dashboard` | Forma | Uso |
|---|---|---|
| `dashboard.json` | Objeto | Configuração, conteúdo, proveniência e 12 visões pré-calculadas. |
| `incidentes.json` | Array de 492 objetos | Base completa consolidada. Inclui casos excluídos do principal e quatro registros fora das janelas de comparação. |
| `incidentes-sensibilidade.json` | Array de 486 objetos | Registros do cenário principal com uma união hipotética adicional de dois avisos Discord. |
| `cobertura.json` | Array de 213 objetos | 71 meses por provedor, dias observados e distinção entre zero e indisponibilidade de histórico. |
| `conteudo.json` | Objeto | Fonte editorial editável; seu conteúdo é incorporado em `dashboard.json`. |
| `decisoes.json` | Objeto | Regras revisadas de agrupamento, manutenção de recorrências, exclusões e vínculo de ataques. |
| `fontes-consolidacao.json` | Array | Metadados das 20 fontes oficiais conferidas na consolidação: URL, consulta e hash. |
| `validacao.json` | Objeto | Checagens e hashes dos arquivos individuais de entrada. |
| `RESULTADOS.md` | Texto | Resumo legível dos números e conclusões para revisão humana. |

## Seleção de visão

`dashboard.visoes[cenario + '|' + provedor]` é a única fonte dos agregados. Os cenários são `principal`, `amplo` e `sensibilidade_discord`; os provedores são `Todos`, `GitHub`, `Discord` e `Jira Software`. Exemplo: `principal|Jira Software`.

Cada visão contém `periodos.referencia`, `periodos.recente`, `variacoes_percentuais`, `serie_anual`, `serie_mensal`, `resumo`, `ids_episodios`, `ids_fora_janelas_comparacao` e `episodios_na_serie_completa`.

Para os dois primeiros cenários, resolva `ids_episodios` em `incidentes.json`. Para a sensibilidade Discord, resolva em `incidentes-sensibilidade.json`. Não some o array de sensibilidade ao array normal. O adaptador faz essa escolha.

## Métricas e fórmulas

- **Taxa de quedas:** `episodios / dias_servico_observados * 100`.
- **Taxa de ataques diretos:** `ataques_diretos_confirmados / dias_servico_observados * 100`.
- **Taxa Q2 com agravamento:** `(ataques_diretos_confirmados + ataques_agravantes_confirmados) / dias_servico_observados * 100`. As categorias de vínculo são mutuamente exclusivas por episódio.
- **Variação relativa de taxa:** `(taxa_recente / taxa_referencia - 1) * 100`, somente se a taxa de referência for positiva e ambas forem calculáveis.
- **Causa conhecida:** operacional ou ataque confirmado. Suspeitos não entram nesse denominador.
- **Fração de IA comprovada entre ataques com impacto:** `casos_IA_confirmada / ataques_com_impacto_confirmado`. Sem ataques confirmados, o resultado é `null`.
- **Q4:** sempre `null` neste dataset, pois não há total de tentativas de ataque.

As taxas agregadas dividem pelos dias de serviço de todos os provedores selecionados. Não são iguais à antiga taxa do conjunto por 100 dias de calendário. Comparações de variação continuam ajustadas pela exposição. Não usar média simples de taxas quando as coberturas diferirem.

Os floats são exportados sem arredondamento de apresentação. Arredondar apenas ao renderizar: taxa com duas casas, porcentagem com uma. Frações estão entre 0 e 1; campos cujo nome começa em `percentual_` ou cujos valores são `variacoes_percentuais.*.valor` já estão na escala 0–100. `formatarPercentual` espera essa segunda escala.

## Estado de cobertura

Em `cobertura.json`, cada chave lógica é `(provedor, mes)`. `consultado_sem_avisos_elegiveis` tem dias observados positivos e zero avisos major/critical. `indisponivel` tem exposição zero e contagem nula, nunca convertida em zero eventos.

Novembro/2026 contribui somente 18 dias por provedor. A cobertura documental de um mês não significa que o serviço esteve disponível todos os dias; ela apenas define a exposição do estudo.

## Semântica das datas e da identidade

`data` é `AAAA-MM-DD` no critério revisado. `inicio_utc` é ISO UTC ou `null`. `primeira_publicacao_utc` não é um início real de impacto automaticamente. Conservar `criterio_data` em tooltips e detalhes.

Cada episódio tem `id_episodio`, `ids_originais` e `registros_origem`. Uma URL não é uma identidade científica suficiente: há dois episódios independentes em um aviso de 03/11/2023, e há episódios únicos descritos em mais de uma URL. As fontes originais permanecem intactas nos arquivos de Isabela e Luis.

`causa` representa causa primária. `vinculo_ataque` representa outra dimensão: `direto_confirmado`, `agravamento_confirmado`, `suspeito` ou `sem_atribuicao`. `ia_ofensiva` não é derivada do nome do produto atingido.

## Invariantes para a integração

- 497 IDs individuais aparecem exatamente uma vez na proveniência dos 492 episódios consolidados.
- 487 episódios ficam no principal completo, dos quais 170 na referência, 313 na recente e quatro fora das janelas de comparação.
- A referência possui 1.052 dias por provedor; a recente, 1.053.
- Cada visão possui 71 meses históricos e seis anos, com 2026 parcial.
- Somar as causas reproduz o total de episódios do período; não somar agravamentos como uma quinta causa.
- Nenhum `NaN`, `Infinity`, token de autenticação ou dependência de API está presente no payload.
- A síntese global não deve fingir que é um texto calculado para um único provedor filtrado.
