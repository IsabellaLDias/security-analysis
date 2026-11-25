# Cobertura da Coleta e Revisão — Luis (2021, 2025 e 2026 até 18/11)

## 1. Resumo do Recorte e Resultado

- **Responsável pela revisão:** Luis (`dados/incidentes-luis.json`, `dados/auditoria-luis.json`)
- **Data da coleta e revisão:** `2026-11-25`
- **Escopo temporal:** `2021-01-01` a `2021-12-31` (12 meses) e `2025-01-01` a `2026-11-18` (23 meses até o corte de 18/11), somando **35 meses** para comparação entre a janela pré-IA (`01/01/2021–18/11/2023`) e a janela pós-IA (`01/01/2024–18/11/2026`) do `PLANO-GQM.md`.
- **Provedores cobertos:** `GitHub`, `Discord` e `Jira Software` (**105 combinações provedor-mês** = 35 meses × 3 provedores).
- **Avisos elegíveis (`major`/`critical`) no índice:** **300** (61 em 2021, 91 em 2025, 148 em 2026 até 18/11), em exata reconciliação com `series-historicas.json` (73 Discord, 138 GitHub, 89 Jira Software).
- **Episódios retidos na base final:** **299** (73 Discord, 137 GitHub, 89 Jira Software).
- **Exclusões:** **1** aviso (`https://www.githubstatus.com/incidents/vhzbr55p9jtx`, aberto por engano em `2025-03-28`).
- **Desdobramentos / agregações entre URLs distintas:** **0** avisos desdobrados; **0** agregações entre URLs distintas (preservando uma unidade por URL, com potenciais pares correlatos documentados na Seção 4).

## 2. Fontes Consultadas, Conformidade e Rastreabilidade

1. **Verificação prévia de `robots.txt`:** As diretrizes dos domínios `www.githubstatus.com`, `discordstatus.com` e `jira-software.status.atlassian.com` restringem apenas `/api/` e `/embed/` (`github.blog` não apresenta `Disallow`). Toda a extração utilizou exclusivamente URLs públicas HTML (`/history`, `/incidents/...` e artigos/postmortems), de forma sequencial, com intervalo mínimo de `1,15s` entre requisições.
2. **Cobertura integral das páginas de histórico:** Todas as **105/105** combinações `(provedor, mes)` foram localizadas nas páginas `/history` dos três provedores, permitindo rastrear desde o número total de ocorrências no mês (`registros_no_indice`) até a lista exata de URLs `major`/`critical`.
3. **Páginas HTML individuais dos incidentes:** Todas as **300/300** URLs de incidentes foram baixadas com sucesso e registradas em `auditoria-luis.json` com timestamp UTC de consulta (`consultado_em`) e hash criptográfico (`sha256_html`). Uma tentativa inicial no Jira (`yfw59qbgb0qf`) sofreu erro transitório de rede e foi obtida integralmente na retentativa sequencial seguinte.
4. **Relatórios mensais do GitHub e fontes complementares:** Foram consultadas **51** URLs complementares: **35** relatórios mensais de disponibilidade do GitHub acessíveis (`january-2021` a `january-2022`, `january-2025` a `october-2026`), **1** relatório indisponível na data da coleta (`github-availability-report-november-2026`, HTTP `404 Not Found`, esperado porque novembro/2026 ainda estava em andamento em `2026-11-25`), e **15** fontes complementares específicas citadas nos comunicados (4 comunicados de engenharia do GitHub Blog, 1 postmortem do Discord Blog, 1 sumário de evento AWS, 2 incidentes Cloudflare, 2 comunicados Heroku, 1 incidente Google Pay, 1 relatório pós-incidente Azure `FNJ8-VQZ`, 1 discussão no GitHub Community e 2 incidentes de status referenciados cruzadamente).

## 3. Critérios de Classificação, Datação e Qualidade

- **Classificação sem palavras-chave:** Cada episódio foi classificado manualmente a partir do texto completo da página do incidente, da seção estruturada `Postmortem` presente em **19** páginas do Jira Software e dos relatórios mensais/postmortems vinculados:
  - `operacional`: **185** episódios nos quais as fontes descrevem causa técnica, alteração de configuração, regressão de código, saturação/capacidade, falha de dependência (AWS, Azure, Cloudflare, Heroku, Google Cloud/Pay, Fastly, Zendesk etc.) ou sobrecarga sem indicação de ataque.
  - `indeterminada`: **112** episódios em que o comunicado registra sintomas, mitigação ou investigação sem detalhar a causa raiz.
  - `ataque_confirmado`: **1** episódio (`github-ql942tw29yl6`, `2026-04-27`), em que comunicado e relatório de engenharia/disponibilidade registram atividade automatizada maliciosa/scraping em >600 mil IPs elaborada para evadir rate limits (com menção preliminar de provável ataque de botnet).
  - `ataque_suspeito`: **1** episódio (`github-m7n7sm0sr1pz`, `2026-06-08`), em que comunicado e relatório mensal citam tráfego anônimo abusivo automatizado mitigado por bloqueios na borda/aplicação, sem atribuição formal de ataque.
  - `ia_ofensiva = sem_evidencia_suficiente`: **299/299** episódios. Mesmo nos dois episódios de tráfego hostil (`github-ql942tw29yl6` e `github-m7n7sm0sr1pz`) e no episódio operacional com fator complicador externo (`github-zkxwbgr0cnmx`, `2026-08-17`, em que `codeload` sofreu ataques de scraping paralelamente à saturação Istio/HAProxy amplificada por retries do VS Code), não há evidência que vincule ataque, impacto e uso de IA pelo atacante no mesmo episódio conforme `PLANO-GQM.md`.
- **Critério de datação (`data` e `inicio_utc`):** Adotou-se sempre a data UTC do início real do impacto quando explicitada no texto de pós-incidente, no relatório mensal ou na primeira atualização operacional da timeline (`Resolved`/`Investigating`). Na ausência de horário explícito de início no texto, registrou-se `inicio_utc: null` (casos em que só há dia textual ou timestamp da primeira atualização pública usada como aproximação — especialmente avisos antigos de 2021 no Discord e atualizações divergentes em `github-6kf8j273wf0l` e `github-wdhkj70kynwk`).
  - **Deslocamentos entre `data_indice` e `data` UTC:** Foram identificados **32** episódios em que a data UTC real do início do incidente difere da `data_indice` (em sua maioria desvios de ±1 dia por fuso horário PST/PDT ou UTC vs índice, além de três incidentes com descrição retrospectiva multidia: `github-r6fc6tyzr430` com índice `2025-12-08` e impacto real iniciado em `2025-11-26T02:24:00Z`; `github-7zrwl4372y9q` com índice `2026-01-12` e início em `2026-01-09T09:15:00Z`; e `github-g9mdtzd4rt72` com índice `2026-02-02` e início em `2026-01-31T00:30:00Z`). Nenhum deslocamento cruzou a fronteira entre os recortes anuais (`2021`, `2025`, `2026`).

## 4. Notas Metodológicas e Candidatos para Consolidação (#6)

1. **Avisos não ligados a produtos operacionais centrais (mantidos conforme precedente `github-5hjghvwvqztc`):**
   - `github-thpkk85p1sjy` (`2025-03-29`): afetou apenas páginas de descadastramento de e-mails de marketing e formulários em `resources.github.com`.
   - `discord-nrwykczfny3n` (`2026-11-09`): afetou exclusivamente a homepage institucional e sites de marketing do Discord (`discord.com`), sem impacto no cliente ou nos servidores de chat/voz.
2. **Mudança na taxonomia da página de status do GitHub em abril/2026:** Conforme anunciado no comunicado oficial *Bringing more transparency to GitHub’s status page* (`2026-04-17`), o GitHub passou a exibir um novo nível intermediário de severidade (`Degraded Performance`) na interface e o componente `Copilot AI Model Providers`. Essa mudança estrutural deve ser considerada na interpretação comparativa entre 2021, 2025 e o segundo semestre de 2026 na análise GQM (#6).
3. **Ausência do relatório mensal de novembro/2026 na data da coleta:** Como a coleta ocorreu em `2026-11-25`, o artigo mensal `github-availability-report-november-2026` ainda não havia sido publicado (HTTP 404). Os 4 episódios `major`/`critical` do GitHub em novembro/2026 (`2026-11-04` a `2026-11-13`) foram classificados com base integral nos próprios comunicados de resolução detalhados já publicados em `www.githubstatus.com`.
4. **Pares de URLs distintas sobre o mesmo evento ou causa imediata (mantidos separados por URL e sinalizados para revisão em #6):**
   - `discord-dsv750sj44fn` e `discord-jxpmdts24t6d` (`2026-03-12`): dois avisos `major` simultâneos sobre instabilidade em infraestrutura/API após reinicialização de bancos; o primeiro aponta continuação/investigação e o segundo traz a explicação pós-incidente.
   - `jira-software-7bzfkytx11c7` e `jira-software-8z47lzs9vmng` (`2025-11-20`): dois comunicados sobre o mesmo gargalo em cluster de banco de dados causado por mudança mal configurada de recurso.
   - `github-8vfyvq16hzh9` e `github-ph5nns5y4gxj` (`2026-07-19` / `2026-07-20`): o comunicado `ph5nns5y4gxj` referencia explicitamente a consolidação do resumo completo em `8vfyvq16hzh9`.
   - `github-xr3myzj7ms51` e `github-h02n9572mx9y` (`2026-11-04`): o comunicado `h02n9572mx9y` declara que o resumo combinado de causa e remediação de ambos os incidentes foi publicado em `xr3myzj7ms51`.
   - Outros pares correlatos na mesma janela/dependência: `jira-software-c7r8fv9f74mj` e `jira-software-j6bcmb5tn0mj` (`2021-12-07`, impacto conjunto da queda AWS US-EAST-1); `jira-software-sprsv2gy9xbn` e `jira-software-z1v22j28zm2m` (`2021-12-08`, efeitos correlatos no mesmo banco/região); e `github-t4s6xgbwv60j` e `github-xwn6hjps36ty` (`2026-02-02`, ambos vinculados à interrupção do provedor Azure `FNJ8-VQZ`).

## 5. Tabela Resumo por Provedor e Ano (Episódios Retidos)

| Provedor | Ano | Retidos | Operacional | Indeterminada | Ataque confirmado | Ataque suspeito | IA ofensiva diferente de sem evidência |
| :--- | :---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Discord | 2021 | 20 | 10 | 10 | 0 | 0 | 0 |
| Discord | 2025 | 17 | 1 | 16 | 0 | 0 | 0 |
| Discord | 2026 | 36 | 4 | 32 | 0 | 0 | 0 |
| GitHub | 2021 | 15 | 11 | 4 | 0 | 0 | 0 |
| GitHub | 2025 | 35 | 35 | 0 | 0 | 0 | 0 |
| GitHub | 2026 | 87 | 85 | 0 | 1 | 1 | 0 |
| Jira Software | 2021 | 26 | 11 | 15 | 0 | 0 | 0 |
| Jira Software | 2025 | 38 | 13 | 25 | 0 | 0 | 0 |
| Jira Software | 2026 | 25 | 15 | 10 | 0 | 0 | 0 |
| **Total** | **2021+2025+2026** | **299** | **185** | **112** | **1** | **1** | **0** |

## 6. Avisos Excluídos da Base de Disponibilidade

| Provedor | Data (índice) | Impacto (índice) | Título original | Decisão | Justificativa resumida | URL |
| :--- | :---: | :---: | :--- | :--- | :--- | :--- |
| GitHub | 2025-03-28 | major | Disruption with some GitHub services | `excluido_da_base_de_disponibilidade` | O próprio provedor declara na resolução que o incidente foi aberto por engano ('opened by mistake') e que os serviços públicos permaneceram funcionais, sem indisponibilidade real. | https://www.githubstatus.com/incidents/vhzbr55p9jtx |

## 7. Cobertura Mensal (105 Combinações Provedor-Mês)

| Provedor | Mês | Consultado | Registros no índice | Avisos elegíveis | Retidos | Excluídos | URL do histórico |
| :--- | :---: | :---: | ---: | ---: | ---: | ---: | :--- |
| Discord | 2021-01 | sim | 10 | 3 | 3 | 0 | https://discordstatus.com/history?page=24 |
| Discord | 2021-02 | sim | 10 | 1 | 1 | 0 | https://discordstatus.com/history?page=24 |
| Discord | 2021-03 | sim | 10 | 3 | 3 | 0 | https://discordstatus.com/history?page=23 |
| Discord | 2021-04 | sim | 1 | 0 | 0 | 0 | https://discordstatus.com/history?page=23 |
| Discord | 2021-05 | sim | 4 | 4 | 4 | 0 | https://discordstatus.com/history?page=23 |
| Discord | 2021-06 | sim | 10 | 5 | 5 | 0 | https://discordstatus.com/history?page=22 |
| Discord | 2021-07 | sim | 3 | 1 | 1 | 0 | https://discordstatus.com/history?page=22 |
| Discord | 2021-08 | sim | 4 | 0 | 0 | 0 | https://discordstatus.com/history?page=22 |
| Discord | 2021-09 | sim | 6 | 2 | 2 | 0 | https://discordstatus.com/history?page=21 |
| Discord | 2021-10 | sim | 5 | 1 | 1 | 0 | https://discordstatus.com/history?page=21 |
| Discord | 2021-11 | sim | 3 | 0 | 0 | 0 | https://discordstatus.com/history?page=21 |
| Discord | 2021-12 | sim | 5 | 0 | 0 | 0 | https://discordstatus.com/history?page=20 |
| Discord | 2025-01 | sim | 5 | 0 | 0 | 0 | https://discordstatus.com/history?page=8 |
| Discord | 2025-02 | sim | 7 | 3 | 3 | 0 | https://discordstatus.com/history?page=8 |
| Discord | 2025-03 | sim | 3 | 2 | 2 | 0 | https://discordstatus.com/history?page=7 |
| Discord | 2025-04 | sim | 6 | 1 | 1 | 0 | https://discordstatus.com/history?page=7 |
| Discord | 2025-05 | sim | 4 | 1 | 1 | 0 | https://discordstatus.com/history?page=7 |
| Discord | 2025-06 | sim | 5 | 1 | 1 | 0 | https://discordstatus.com/history?page=6 |
| Discord | 2025-07 | sim | 1 | 0 | 0 | 0 | https://discordstatus.com/history?page=6 |
| Discord | 2025-08 | sim | 12 | 2 | 2 | 0 | https://discordstatus.com/history?page=6 |
| Discord | 2025-09 | sim | 3 | 2 | 2 | 0 | https://discordstatus.com/history?page=5 |
| Discord | 2025-10 | sim | 3 | 1 | 1 | 0 | https://discordstatus.com/history?page=5 |
| Discord | 2025-11 | sim | 4 | 2 | 2 | 0 | https://discordstatus.com/history?page=5 |
| Discord | 2025-12 | sim | 4 | 2 | 2 | 0 | https://discordstatus.com/history?page=4 |
| Discord | 2026-01 | sim | 2 | 2 | 2 | 0 | https://discordstatus.com/history?page=4 |
| Discord | 2026-02 | sim | 4 | 1 | 1 | 0 | https://discordstatus.com/history?page=4 |
| Discord | 2026-03 | sim | 12 | 8 | 8 | 0 | https://discordstatus.com/history?page=3 |
| Discord | 2026-04 | sim | 4 | 1 | 1 | 0 | https://discordstatus.com/history?page=3 |
| Discord | 2026-05 | sim | 4 | 3 | 3 | 0 | https://discordstatus.com/history?page=3 |
| Discord | 2026-06 | sim | 3 | 2 | 2 | 0 | https://discordstatus.com/history?page=2 |
| Discord | 2026-07 | sim | 4 | 4 | 4 | 0 | https://discordstatus.com/history?page=2 |
| Discord | 2026-08 | sim | 4 | 4 | 4 | 0 | https://discordstatus.com/history?page=2 |
| Discord | 2026-09 | sim | 12 | 8 | 8 | 0 | https://discordstatus.com/history?page=1 |
| Discord | 2026-10 | sim | 3 | 2 | 2 | 0 | https://discordstatus.com/history?page=1 |
| Discord | 2026-11 | sim | 2 | 1 | 1 | 0 | https://discordstatus.com/history?page=1 |
| GitHub | 2021-01 | sim | 6 | 2 | 2 | 0 | https://www.githubstatus.com/history?page=24 |
| GitHub | 2021-02 | sim | 11 | 2 | 2 | 0 | https://www.githubstatus.com/history?page=24 |
| GitHub | 2021-03 | sim | 11 | 3 | 3 | 0 | https://www.githubstatus.com/history?page=23 |
| GitHub | 2021-04 | sim | 8 | 2 | 2 | 0 | https://www.githubstatus.com/history?page=23 |
| GitHub | 2021-05 | sim | 11 | 2 | 2 | 0 | https://www.githubstatus.com/history?page=23 |
| GitHub | 2021-06 | sim | 8 | 0 | 0 | 0 | https://www.githubstatus.com/history?page=22 |
| GitHub | 2021-07 | sim | 2 | 0 | 0 | 0 | https://www.githubstatus.com/history?page=22 |
| GitHub | 2021-08 | sim | 11 | 1 | 1 | 0 | https://www.githubstatus.com/history?page=22 |
| GitHub | 2021-09 | sim | 7 | 0 | 0 | 0 | https://www.githubstatus.com/history?page=21 |
| GitHub | 2021-10 | sim | 7 | 1 | 1 | 0 | https://www.githubstatus.com/history?page=21 |
| GitHub | 2021-11 | sim | 5 | 2 | 2 | 0 | https://www.githubstatus.com/history?page=21 |
| GitHub | 2021-12 | sim | 4 | 0 | 0 | 0 | https://www.githubstatus.com/history?page=20 |
| GitHub | 2025-01 | sim | 13 | 3 | 3 | 0 | https://www.githubstatus.com/history?page=8 |
| GitHub | 2025-02 | sim | 16 | 2 | 2 | 0 | https://www.githubstatus.com/history?page=8 |
| GitHub | 2025-03 | sim | 19 | 2 | 1 | 1 | https://www.githubstatus.com/history?page=7 |
| GitHub | 2025-04 | sim | 19 | 4 | 4 | 0 | https://www.githubstatus.com/history?page=7 |
| GitHub | 2025-05 | sim | 23 | 3 | 3 | 0 | https://www.githubstatus.com/history?page=7 |
| GitHub | 2025-06 | sim | 19 | 3 | 3 | 0 | https://www.githubstatus.com/history?page=6 |
| GitHub | 2025-07 | sim | 16 | 1 | 1 | 0 | https://www.githubstatus.com/history?page=6 |
| GitHub | 2025-08 | sim | 12 | 3 | 3 | 0 | https://www.githubstatus.com/history?page=6 |
| GitHub | 2025-09 | sim | 16 | 3 | 3 | 0 | https://www.githubstatus.com/history?page=5 |
| GitHub | 2025-10 | sim | 22 | 4 | 4 | 0 | https://www.githubstatus.com/history?page=5 |
| GitHub | 2025-11 | sim | 17 | 3 | 3 | 0 | https://www.githubstatus.com/history?page=5 |
| GitHub | 2025-12 | sim | 15 | 5 | 5 | 0 | https://www.githubstatus.com/history?page=4 |
| GitHub | 2026-01 | sim | 25 | 3 | 3 | 0 | https://www.githubstatus.com/history?page=4 |
| GitHub | 2026-02 | sim | 37 | 7 | 7 | 0 | https://www.githubstatus.com/history?page=4 |
| GitHub | 2026-03 | sim | 32 | 6 | 6 | 0 | https://www.githubstatus.com/history?page=3 |
| GitHub | 2026-04 | sim | 26 | 10 | 10 | 0 | https://www.githubstatus.com/history?page=3 |
| GitHub | 2026-05 | sim | 23 | 10 | 10 | 0 | https://www.githubstatus.com/history?page=3 |
| GitHub | 2026-06 | sim | 23 | 6 | 6 | 0 | https://www.githubstatus.com/history?page=2 |
| GitHub | 2026-07 | sim | 26 | 14 | 14 | 0 | https://www.githubstatus.com/history?page=2 |
| GitHub | 2026-08 | sim | 27 | 8 | 8 | 0 | https://www.githubstatus.com/history?page=2 |
| GitHub | 2026-09 | sim | 14 | 4 | 4 | 0 | https://www.githubstatus.com/history?page=1 |
| GitHub | 2026-10 | sim | 25 | 10 | 10 | 0 | https://www.githubstatus.com/history?page=1 |
| GitHub | 2026-11 | sim | 29 | 9 | 9 | 0 | https://www.githubstatus.com/history?page=1 |
| Jira Software | 2021-01 | sim | 6 | 3 | 3 | 0 | https://jira-software.status.atlassian.com/history?page=24 |
| Jira Software | 2021-02 | sim | 12 | 5 | 5 | 0 | https://jira-software.status.atlassian.com/history?page=24 |
| Jira Software | 2021-03 | sim | 6 | 2 | 2 | 0 | https://jira-software.status.atlassian.com/history?page=23 |
| Jira Software | 2021-04 | sim | 2 | 0 | 0 | 0 | https://jira-software.status.atlassian.com/history?page=23 |
| Jira Software | 2021-05 | sim | 3 | 1 | 1 | 0 | https://jira-software.status.atlassian.com/history?page=23 |
| Jira Software | 2021-06 | sim | 3 | 1 | 1 | 0 | https://jira-software.status.atlassian.com/history?page=22 |
| Jira Software | 2021-07 | sim | 3 | 2 | 2 | 0 | https://jira-software.status.atlassian.com/history?page=22 |
| Jira Software | 2021-08 | sim | 5 | 1 | 1 | 0 | https://jira-software.status.atlassian.com/history?page=22 |
| Jira Software | 2021-09 | sim | 8 | 3 | 3 | 0 | https://jira-software.status.atlassian.com/history?page=21 |
| Jira Software | 2021-10 | sim | 7 | 2 | 2 | 0 | https://jira-software.status.atlassian.com/history?page=21 |
| Jira Software | 2021-11 | sim | 3 | 1 | 1 | 0 | https://jira-software.status.atlassian.com/history?page=21 |
| Jira Software | 2021-12 | sim | 8 | 5 | 5 | 0 | https://jira-software.status.atlassian.com/history?page=20 |
| Jira Software | 2025-01 | sim | 8 | 3 | 3 | 0 | https://jira-software.status.atlassian.com/history?page=8 |
| Jira Software | 2025-02 | sim | 6 | 2 | 2 | 0 | https://jira-software.status.atlassian.com/history?page=8 |
| Jira Software | 2025-03 | sim | 14 | 6 | 6 | 0 | https://jira-software.status.atlassian.com/history?page=7 |
| Jira Software | 2025-04 | sim | 7 | 3 | 3 | 0 | https://jira-software.status.atlassian.com/history?page=7 |
| Jira Software | 2025-05 | sim | 6 | 3 | 3 | 0 | https://jira-software.status.atlassian.com/history?page=7 |
| Jira Software | 2025-06 | sim | 11 | 8 | 8 | 0 | https://jira-software.status.atlassian.com/history?page=6 |
| Jira Software | 2025-07 | sim | 5 | 2 | 2 | 0 | https://jira-software.status.atlassian.com/history?page=6 |
| Jira Software | 2025-08 | sim | 4 | 2 | 2 | 0 | https://jira-software.status.atlassian.com/history?page=6 |
| Jira Software | 2025-09 | sim | 7 | 3 | 3 | 0 | https://jira-software.status.atlassian.com/history?page=5 |
| Jira Software | 2025-10 | sim | 8 | 1 | 1 | 0 | https://jira-software.status.atlassian.com/history?page=5 |
| Jira Software | 2025-11 | sim | 6 | 4 | 4 | 0 | https://jira-software.status.atlassian.com/history?page=5 |
| Jira Software | 2025-12 | sim | 3 | 1 | 1 | 0 | https://jira-software.status.atlassian.com/history?page=4 |
| Jira Software | 2026-01 | sim | 4 | 2 | 2 | 0 | https://jira-software.status.atlassian.com/history?page=4 |
| Jira Software | 2026-02 | sim | 6 | 3 | 3 | 0 | https://jira-software.status.atlassian.com/history?page=4 |
| Jira Software | 2026-03 | sim | 2 | 2 | 2 | 0 | https://jira-software.status.atlassian.com/history?page=3 |
| Jira Software | 2026-04 | sim | 4 | 2 | 2 | 0 | https://jira-software.status.atlassian.com/history?page=3 |
| Jira Software | 2026-05 | sim | 6 | 4 | 4 | 0 | https://jira-software.status.atlassian.com/history?page=3 |
| Jira Software | 2026-06 | sim | 7 | 4 | 4 | 0 | https://jira-software.status.atlassian.com/history?page=2 |
| Jira Software | 2026-07 | sim | 4 | 1 | 1 | 0 | https://jira-software.status.atlassian.com/history?page=2 |
| Jira Software | 2026-08 | sim | 5 | 3 | 3 | 0 | https://jira-software.status.atlassian.com/history?page=2 |
| Jira Software | 2026-09 | sim | 7 | 2 | 2 | 0 | https://jira-software.status.atlassian.com/history?page=1 |
| Jira Software | 2026-10 | sim | 2 | 1 | 1 | 0 | https://jira-software.status.atlassian.com/history?page=1 |
| Jira Software | 2026-11 | sim | 3 | 1 | 1 | 0 | https://jira-software.status.atlassian.com/history?page=1 |

## 8. Verificações de Integridade

- Combinações provedor-mês verificadas: **105/105** (`consultado == true`).
- Reconciliação da triagem: **300** avisos elegíveis − **1** excluído + **0** desdobramentos − **0** agregações = **299** episódios retidos.
- Preenchimento completo: **100%** dos episódios retidos possuem `status_revisao == "revisado"`, `consultado_em`, `sha256_html`, `primeira_publicacao_utc`, `criterio_data` e `justificativa` explícita.
- Distribuição por severidade retida: **233** `major` e **66** `critical`.
- Seção `Postmortem` na própria página HTML: presente em **19** episódios do Jira Software (0 em GitHub e Discord, nos quais pós-incidentes aparecem nas atualizações `Resolved` ou em relatórios externos).
