# Relatório Final — Quedas documentadas de plataformas digitais, atribuições a ataques e evidência de IA ofensiva (2021–2026)

> **Resumo executivo:** Entre **01/01/2021 e 18/11/2026**, a revisão consolidada dos históricos públicos de **GitHub**, **Discord** e **Jira Software** identificou **492 episódios** únicos (provenientes de 497 registros individuais), dos quais **487** compõem o cenário principal e **483** pertencem às duas janelas comparadas. A taxa agregada de episódios de impacto `major` ou `critical` passou de **5,39** (`170 / 3.156` dias-serviço) na janela de referência (**01/01/2021–18/11/2023**) para **9,91** (`313 / 3.159` dias-serviço) na janela recente (**01/01/2024–18/11/2026**), uma variação relativa de **+83,9%**. Na janela recente, apenas **1** episódio tem ataque confirmado como causa primária, **1** episódio operacional teve ataque documentado como agravante da recuperação e **1** é ataque suspeito. **Nenhum** episódio apresenta ligação documentada entre uso de IA pelo atacante, ataque e impacto (**Q3 = 0 casos documentados**; fração entre ataques confirmados = **0,0%**), e **Q4 permanece não calculável** pela ausência do total de tentativas (inclusive bloqueadas). Os resultados descrevem comunicados públicos e **não estabelecem efeito causal da IA**.

---

## 1. Objetivo, hipótese e enquadramento da pesquisa

### 1.1 Objetivo e hipótese GQM

Conforme definido em [PLANO-GQM.md](PLANO-GQM.md), o estudo investiga se aumentou a frequência de indisponibilidades públicas provocadas por ataques contra plataformas digitais entre **2021–2023** e **2024–2026**, e quantifica em quais ataques com impacto houve uso de IA atribuível ao atacante.

- **Hipótese investigada:** o uso de IA generativa por atacantes poderia ter aumentado as interrupções por ataque no período recente. Para validar um caso positivo em **Q3**, o episódio precisa ligar **três evidências** à mesma ocorrência: **(1)** impacto percebido no serviço (`major` ou `critical`), **(2)** ataque que contribuiu para esse impacto e **(3)** uso ofensivo de IA pelo atacante.
- **Unidade de análise:** um episódio por provedor, contado pela data de início em UTC (`AAAA-MM-DD`). Atualizações ou múltiplos comunicados do mesmo evento contínuo no mesmo provedor são consolidados; ocorrências descontínuas após recuperação mantêm registros separados.
- **Unidade das taxas agregadas:** **episódios por 100 dias de serviço observado**, em que cada provedor observado por 1 dia contribui 1 dia de serviço (1.052 dias por provedor na referência / 3.156 no agregado; 1.053 dias por provedor na recente / 3.159 no agregado).

### 1.2 Enquadramento metodológico

Seguindo a classificação adotada para o estudo (documentada em `dados/dashboard/conteudo.json` e `docs/CONTEUDO-ACADEMICO.md`), a pesquisa possui as seguintes sete dimensões:

| Dimensão | Classificação | Justificativa |
|---|---|---|
| **Natureza** | Aplicada | Produz evidências para orientar interpretação de riscos e continuidade de serviços digitais em operação. |
| **Objetivos** | Descritiva e exploratória | Descreve frequências e causas publicadas e explora evidências de IA ofensiva; não identifica efeito causal explicativo da IA. |
| **Abordagem** | Mista | Combina contagens e taxas quantitativas com interpretação qualitativa de comunicados e relatórios pós-incidente para classificar causa e evidência de IA. |
| **Procedimentos** | Documental, com análise de casos em três plataformas | Baseia-se em comunicados operacionais e pós-incidentes já publicados; os casos detalhados contextualizam as medições, sem intervenção ou survey. |
| **Tempo** | Longitudinal retrospectiva | Reconstrói a série mensal e anual ao longo de 2021–2026 (71 meses); a extração em poucas datas não torna a série transversal. |
| **Controle** | Não experimental / observacional | Não há manipulação de IA, randomização, grupo de tratamento ou controle das condições dos provedores. |
| **Evidência** | Observacional documental; força descritiva e associativa | Adequada para caracterizar episódios documentados, porém limitada para atribuir causalidade; não equivale a ensaio controlado nem a revisão sistemática. |

### 1.3 Escalas de medição e ética

| Variável / Métrica | Escala | Regra de análise |
|---|---|---|
| Contagem de episódios | Razão (discreta) | Contagens absolutas e taxas por 100 dias de serviço observado. |
| Data e série temporal | Temporal (intervalos em dias) | Recortes inclusivos em UTC, meses observados e corte parcial em 18/11/2026. |
| Causa, vínculo de ataque, IA e revisão | Nominal | Frequências e proporções; não calcular médias entre categorias. |
| Impacto declarado (`major` / `critical`) | Ordinal declarada pelo provedor | Frequências por nível; não converter rótulos em média numérica de gravidade. |

**Ética e transparência:** foram consultados exclusivamente comunicados públicos de disponibilidade e pós-incidentes oficiais, respeitando `robots.txt` e limitação de frequência nas requisições (`dados/cobertura-isabela.md`, `dados/cobertura-luis.md`). Não houve execução de ataques, testes de carga em terceiros, uso de contas de usuários nem coleta de dados pessoais.

---

## 2. Coleta, cobertura e consolidação das bases

### 2.1 Cobertura temporal e entregas individuais

As páginas públicas de histórico de **GitHub**, **Discord** e **Jira Software** foram auditadas em duas entregas individuais complementares, cobrindo **213 combinações provedor-mês** (71 meses por provedor, de janeiro/2021 a 18/11/2026):

| Entrega | Recorte temporal | Meses consultados | Registros retidos | Arquivo de incidentes | Auditoria |
|---|---|---:|---:|---|---|
| **Isabela** (`#4`) | `2022-01-01` a `2024-12-31` | 108 / 108 | 198 | `dados/incidentes-isabela.json` | `dados/auditoria-isabela.json` |
| **Luis** (`#5`) | `2021-01-01`–`2021-12-31` e `2025-01-01`–`2026-11-18` | 105 / 105 | 299 | `dados/incidentes-luis.json` | `dados/auditoria-luis.json` |
| **Total bruto** | `2021-01-01` a `2026-11-18` | **213 / 213** | **497** | — | — |

- Todos os 497 registros individuais possuem `status_revisao == "revisado"` (`0` pendentes e `0` com fonte inacessível).
- Novembro de 2026 contribui **18 dias observados** por provedor (corte em `2026-11-18`).
- Na etapa de consolidação (`dados/dashboard/fontes-consolidacao.json`), **20 fontes oficiais** (comunicados, relatórios mensais e notas de blog/PIR) foram conferidas e registradas com URL, timestamp e SHA-256.

### 2.2 Consolidação, agrupamentos, exclusões e sensibilidades (`#6`)

O script determinístico `scripts/preparar_dashboard.py` consolida as duas entregas sem alterar os arquivos individuais, aplicando as regras documentadas em `dados/dashboard/decisoes.json`:

**1. 5 agrupamentos fundamentados (`497 → 492` episódios consolidados):**

- `github-azure-2026-02-02` (`github-xwn6hjps36ty` + `github-t4s6xgbwv60j`): dois pós-incidentes no GitHub atribuem uma interrupção contínua à mesma política Azure (`FNJ8-VQZ`), com janelas sobrepostas.
- `github-certificado-2026-07-19` (`github-8vfyvq16hzh9` + `github-ph5nns5y4gxj`): o próprio GitHub declara que o segundo aviso foi aberto antes de identificar a relação e consolida a investigação no primeiro.
- `jira-aws-2021-12-07` (`jira-software-c7r8fv9f74mj` + `jira-software-j6bcmb5tn0mj`): mesmo pós-incidente coletivo, mesmo início e mesmo evento AWS (`US-EAST-1`) atingindo Jira e Automation for Jira.
- `jira-tls-2021-12-08` (`jira-software-z1v22j28zm2m` + `jira-software-sprsv2gy9xbn`): certificado TLS incorreto em `*.atlassian.net` cobrindo a mesma janela (`02:45`–`03:58 UTC`) em Automation for Jira e Marketplace/Edge.
- `jira-forge-2025-11-20` (`jira-software-8z47lzs9vmng` + `jira-software-7bzfkytx11c7`): perda de valores nos mesmos campos Forge com texto de resolução idêntico; causa mantida como `indeterminada`.

**2. 3 pares mantidos separados:**

- `github-xr3myzj7ms51` e `github-h02n9572mx9y` (`2026-11-04`): relatório combinado descreve duas janelas distintas (`15:49–16:48` e `17:20–17:55 UTC`) separadas por recuperação e nova implantação.
- `github-yyj2cdqdjbhk` e `github-zhtplv7zd052`: recuperação seguida por nova ocorrência três horas depois.
- `discord-dsv750sj44fn` e `discord-jxpmdts24t6d` (`2026-03-12`): provável duplicidade, porém sem vínculo explícito nem detalhe suficiente de início/causa nas páginas; mantidos separados no cenário `principal` e unidos apenas no cenário hipotético `sensibilidade_discord`.

**3. 5 exclusões do cenário principal (`492 → 487` episódios):**

- `github-5hjghvwvqztc` (`2024-12-20`) e `github-thpkk85p1sjy` (`2025-03-29`): impacto restrito a páginas/formulários de marketing, sem efeito em produtos operacionais.
- `discord-nrwykczfny3n` (`2026-11-09`): apenas homepage institucional/marketing, sem impacto no cliente ou servidores de chat/voz.
- `github-xb30mby9fs5x-slack` (`2023-11-03`): subepisódio Slack separado cuja gravidade individual (`major`/`critical`) não foi publicada separadamente do aviso conjunto.
- `github-syg5c6b5ls76` (`2024-04-05`): aviso genérico sem serviço, sintoma específico ou vínculo verificável.

**4. Episódios fora das janelas de comparação:** dos **487** episódios do cenário principal, **4** ocorreram entre `19/11/2023` e `31/12/2023` (`discord-g1wscdngpyx9`, `github-rp7669f45fjw`, `discord-yt5kcp8wlch7` e `github-lt4kyp4tgx45`). Eles permanecem na série histórica mensal/anual (`2023`), mas ficam fora das janelas comparadas (`170` na referência + `313` na recente = `483`).

---

## 3. Resultados consolidados por pergunta GQM (`#7` e `#8`)

### 3.1 Visão geral dos três cenários (todos os provedores)

| Cenário | Janela | Episódios | Dias-serviço | Taxa / 100 dias | Variação vs. ref. | Ataque direto | Agravamento | Suspeito | IA comprovada |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `principal` | Referência (`2021-01-01`–`2023-11-18`) | 170 | 3.156 | 5,39 (`5,3866`) | — | 0 | 0 | 0 | 0 |
| `principal` | Recente (`2024-01-01`–`2026-11-18`) | 313 | 3.159 | 9,91 (`9,9082`) | **+83,9%** (`+83,94%`) | 1 | 1 | 1 | 0 |
| `amplo` | Referência | 171 | 3.156 | 5,42 (`5,4183`) | — | 0 | 0 | 0 | 0 |
| `amplo` | Recente | 317 | 3.159 | 10,03 (`10,0348`) | **+85,2%** (`+85,20%`) | 1 | 1 | 1 | 0 |
| `sensibilidade_discord` | Referência | 170 | 3.156 | 5,39 (`5,3866`) | — | 0 | 0 | 0 | 0 |
| `sensibilidade_discord` | Recente | 312 | 3.159 | 9,88 (`9,8765`) | **+83,4%** (`+83,36%`) | 1 | 1 | 1 | 0 |

Os três cenários convergem na mesma direção e ordem de grandeza (**+83,4% a +85,2%** na taxa de quedas publicadas e contagens idênticas de ataques e evidência de IA).

### 3.2 Q1 — As plataformas divulgaram mais quedas de impacto alto?

**Sim, nos comunicados revisados de todas as três plataformas.** No cenário `principal`:

| Provedor | Referência (ep. / dias) | Taxa ref. / 100 dias | Recente (ep. / dias) | Taxa rec. / 100 dias | Variação relativa | Série completa (`2021–2026`) |
|---|---:|---:|---:|---:|---:|---:|
| **GitHub** | 55 / 1.052 | 5,23 (`5,2281`) | 142 / 1.053 | 13,49 (`13,4853`) | **+157,9%** | 199 (2 fora das janelas) |
| **Discord** | 47 / 1.052 | 4,47 (`4,4677`) | 69 / 1.053 | 6,55 (`6,5527`) | **+46,7%** | 118 (2 fora das janelas) |
| **Jira Software** | 68 / 1.052 | 6,46 (`6,4639`) | 102 / 1.053 | 9,69 (`9,6866`) | **+49,9%** | 170 (0 fora das janelas) |
| **Todos** | **170 / 3.156** | **5,39 (`5,3866`)** | **313 / 3.159** | **9,91 (`9,9082`)** | **+83,9%** | **487** (4 fora das janelas) |

A série anual completa do cenário `principal` mostra aceleração concentrada especialmente em 2024–2026 (com destaque para 2026 parcial até 18/11):

| Ano | Parcial? | Episódios | Dias-serviço | Taxa / 100 dias | Operacional | Indeterminada | Ataque conf. | Ataque susp. |
|---:|:---:|---:|---:|---:|---:|---:|---:|---:|
| 2021 | Não | 59 | 1.095 | 5,39 (`5,3881`) | 31 | 28 | 0 | 0 |
| 2022 | Não | 54 | 1.095 | 4,93 (`4,9315`) | 33 | 21 | 0 | 0 |
| 2023 | Não | 61 | 1.095 | 5,57 (`5,5708`) | 35 | 26 | 0 | 0 |
| 2024 | Não | 80 | 1.098 | 7,29 (`7,2860`) | 43 | 37 | 0 | 0 |
| 2025 | Não | 88 | 1.095 | 8,04 (`8,0365`) | 48 | 40 | 0 | 0 |
| 2026 | Sim (`18/11`) | 145 | 966 | 15,01 (`15,0104`) | 101 | 42 | 1 | 1 |

> **Interpretação obrigatória:** o ano de 2023 inclui adoção inicial de IA generativa e funciona como transição histórica, não como "período sem IA". A elevação observada no GitHub em 2026 também coincide com mudança na estrutura de publicação da página de status do provedor (`dados/cobertura-luis.md`), além de fatores operacionais e de escala.

### 3.3 Q2 — Aumentaram as quedas provocadas ou agravadas por ataques?

Na janela de referência (`2021–18/11/2023`), há **0** ataques confirmados ou suspeitos documentados. Na janela recente (`2024–18/11/2026`), foram identificados **3 episódios com atribuição ou suspeita de ataque**, todos no **GitHub em 2026**:

1. **Ataque direto confirmado (`github-ql942tw29yl6`, `2026-04-27`, `critical`):** saturação de balanceadores da infraestrutura de busca (até 65% de falhas) provocada por enxurrada de tráfego distribuído anônimo de scraping proveniente de mais de 600.000 IPs únicos, deliberadamente elaborado para evadir os limites da API pública. Taxa de ataque direto na janela recente (`Todos`): **0,0317 por 100 dias** (`1 / 3.159`; variação sobre base zero = `Não calculável`).
2. **Agravamento confirmado sobre causa primária operacional (`github-zkxwbgr0cnmx`, `2026-08-17`, `critical`):** causa primária **operacional** (saturação de sidecar Istio e esgotamento de fluxos HAProxy no datacenter Central US, amplificada por retentativas de clientes VS Code no Copilot Token Service), com ataques de scraping em endpoints `codeload` documentados como fator que dificultou a recuperação. Somando direto + agravamento (`2 / 3.159`), a taxa Q2 na janela recente é **0,0633 por 100 dias** (e **1,04%** das `193` causas conhecidas da janela recente, contra `0,0%` das `95` causas conhecidas da referência).
3. **Ataque suspeito (`github-m7n7sm0sr1pz`, `2026-06-08`, `critical`):** erros HTTP 504 para usuários não autenticados atribuídos a "tráfego anônimo automatizado abusivo", mitigado na borda, sem confirmação formal de ataque coordenado/DDoS. Contado à parte dos ataques confirmados.

**Distribuição das causas primárias e peso das causas indeterminadas (`principal|Todos`):**

| Janela | Operacional | Indeterminada (% do período) | Ataque confirmado | Ataque suspeito | Total |
|---|---:|---:|---:|---:|---:|
| Referência | 95 | 75 (**44,1%**) | 0 | 0 | 170 |
| Recente | 192 | 119 (**38,0%**) | 1 | 1 | 313 |

A alta proporção de causas indeterminadas — sobretudo em **Discord** (`57,4%` na referência e `87,0%` na recente) e **Jira Software** (`60,3%` na referência e `57,8%` na recente) — impede afirmar que apenas os casos rotulados corresponderam a todos os ataques reais no período.

### 3.4 Q3 — Em quantas quedas por ataque há evidência de IA usada pelo atacante?

- **Resultado observado:** **0 casos documentados** (`ia_ofensiva_confirmada_com_impacto = 0`; taxa = `0,00 por 100 dias`).
- Entre os **2 episódios com ataque confirmado com impacto** na janela recente (`github-ql942tw29yl6` e `github-zkxwbgr0cnmx`), ambos receberam `ia_ofensiva = sem_evidencia_suficiente` (fração = **0,0%**). Na janela de referência, com denominador zero de ataques confirmados, a fração é **`Não calculável`** (`null`), nunca `0%`.
- **Ressalva crítica:** ausência de evidência nas fontes públicas **não comprova ausência de uso de IA** por atacantes; apenas indica que os comunicados e pós-incidentes disponíveis não documentam esse vínculo. Também não se confunde produto de IA atingido (ex.: Copilot citado em incidentes operacionais) com uso ofensivo de IA.

### 3.5 Q4 — Ataques com IA tiveram maior chance de causar queda?

- **Resultado:** **`Não calculável`** (`q4_chance_de_sucesso = null`, estado `nao_calculavel_sem_total_de_tentativas`).
- **Justificativa:** os portais de status registram apenas incidentes que atingiram impacto público divulgado. Não contêm o universo de tentativas de ataque (incluindo tentativas bloqueadas/mitigadas sem indisponibilidade), com e sem uso de IA, necessário no denominador de uma taxa de sucesso.

---

## 4. Ameaças à validade e mitigação aplicada (`#8`)

| Categoria | Ameaça identificada | Tratamento no estudo |
|---|---|---|
| **Construto** | A classificação `major`/`critical` depende dos critérios próprios de cada provedor, e a ausência de menção não prova ausência de ataque ou de IA. Além disso, a taxonomia/granularidade de publicação do GitHub mudou em 2026 (`dados/cobertura-luis.md`). | Preservar a gravidade original, justificar cada classificação, separar causa primária operacional de agravamento por ataque, distinguir produto de IA atingido de IA ofensiva e manter visíveis os casos `indeterminada` e `sem_evidencia_suficiente`. |
| **Interna** | Crescimento de carga, base de usuários, mudanças arquiteturais, capacidade de mitigação e práticas de divulgação podem explicar o aumento de incidentes publicados entre janelas. | Comparar exatamente os mesmos três provedores nas duas janelas, ajustar as taxas pelos dias de serviço efetivamente observados (`3.156` vs. `3.159`) e usar falhas operacionais como contexto em vez de atribuir causalidade à IA. |
| **Externa** | Três plataformas com histórico público em inglês não representam todo o ecossistema de software, infraestrutura crítica ou outros setores. | Restringir as conclusões ao recorte auditado (`GitHub`, `Discord`, `Jira Software`), apresentar resultados por provedor e complementar qualitativamente com casos de outros operadores em [RELACAO-2025-2026.md](RELACAO-2025-2026.md) sem misturá-los às taxas agregadas. |
| **Conclusão** | Contagem reduzida de ataques confirmados (`2` em `3.159` dias), alto índice de causas indeterminadas (`38,0%`–`44,1%`), decisões de agrupamento e diferenças de exposição afetam estimativas. | Publicar contagens e denominadores explícitos, incluir cenários de sensibilidade (`amplo` e `sensibilidade_discord`), usar `null` ("Não calculável") em razões indefinidas e evitar p-valores ou testes inferenciais sem pressupostos válidos (os dados são censo do recorte publicado, não amostra aleatória). |

---

## 5. Relevância prática, reaproveitamento e reprodutibilidade

### 5.1 Relevância das plataformas e impacto prático

Os três serviços estudados concentram fluxos críticos de desenvolvimento, comunicação e gestão de projetos (indicadores de escala documentados em `dados/dashboard/conteudo.json`, acesso em `29/11/2026`):
- **GitHub:** mais de **180 milhões** de desenvolvedores (*Octoverse 2025*).
- **Discord:** mais de **90 milhões** de usuários ativos por dia (*Discord Company, Q4 2025*).
- **Jira Software:** mais de **100 mil** clientes de Jira Software (*Atlassian Q4 FY22 Shareholder Letter* — marco histórico específico do produto).

Esses números contextualizam a relevância dos provedores, mas **não medem usuários atingidos** nem permitem estimar prejuízo ou usuários-hora multiplicando base por incidentes, já que não há duração padronizada em toda a série. Na prática, os dados mostram que falhas operacionais (bancos de dados, configuração, certificados, dependências em nuvem como AWS e Azure e tempestades de retentativas) concentram a grande maioria das quedas documentadas, reforçando a necessidade de não confundir indisponibilidade com ataque cibernético sem evidência.

### 5.2 Reaproveitamento metodológico

Conforme registrado em `docs/CONTEUDO-ACADEMICO.md`, o estudo reutiliza práticas metodológicas dos laboratórios anteriores da disciplina (triagem declarada e rastreabilidade do LAB01; normalização, dicionário de dados e distinção entre proxies e produção do LAB03/DORA; e reprodutibilidade determinística e separação entre descrição e inferência do LAB04), sem transplante literal de módulos de simulação ou testes paramétricos/não paramétricos (`Welch`/`Mann-Whitney`) para contagens raras observacionais.

### 5.3 Reprodução e verificação offline

Todos os artefatos analíticos e de interface funcionam **100% offline**, sem chaves de API ou dependências externas em Python (3.10+) e Node.js:

```sh
python3 scripts/preparar_dashboard.py
python3 -m unittest discover -s scripts -p "test_preparar_dashboard.py" -v
node scripts/test_dashboard_adapter.mjs
```

- A entrega inclui o painel interativo estático em `dashboard/` (consumindo `dados/dashboard/*.json` via `scripts/dashboard-adapter.mjs`) e este relatório consolidado em `RELATORIO-FINAL.md` e `RELATORIO-FINAL.pdf`.
- Para detalhes completos do contrato de dados e invariantes, consulte [docs/CONTRATO-DASHBOARD.md](docs/CONTRATO-DASHBOARD.md), [docs/CONTEUDO-ACADEMICO.md](docs/CONTEUDO-ACADEMICO.md) e [DASHBOARD-GUIA.md](DASHBOARD-GUIA.md).
