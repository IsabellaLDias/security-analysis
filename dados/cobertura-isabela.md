# Coleta e revisão de Isabela — 2022 a 2024

**Recorte:** 01/01/2022 a 31/12/2024, incluindo 2023 completo. **Revisão:** 22/11/2026 (America/Sao_Paulo).
**Provedores:** GitHub, Discord e Jira Software. **Objetos:** serviços em operação e seus comunicados de disponibilidade; sem análise de código, commits, issues ou PRs de repositórios públicos.

## Entrega e resultado da revisão

- 108 combinações provedor/mês conferidas diretamente nos históricos oficiais; 36 meses por provedor. Não houve histórico mensal inacessível nesta consulta.
- 201 URLs únicas com impacto declarado `major` ou `critical` abertas e revisadas. Quatro avisos foram excluídos da contagem de disponibilidade por justificativas verificáveis abaixo.
- Um aviso reúne duas ocorrências explicitamente independentes e foi desdobrado. A base contém **198 episódios retidos**, com identidade própria mesmo quando compartilham uma URL.
- Status dos episódios: **198 revisados**, **0 com fonte inacessível**, **0 pendentes**.
- Causa: **112 operacionais**, **86 indeterminadas**, **0 ataques confirmados** e **0 ataques suspeitos documentados**.
- IA ofensiva: 198 registros `sem_evidencia_suficiente`; nenhum confirmado ou suspeito com evidência suficiente para atribuição. Isso não prova que não houve IA ou ataques não divulgados.

Arquivos: [incidentes-isabela.json](incidentes-isabela.json) contém os dez campos solicitados e metadados de rastreabilidade; [auditoria-isabela.json](auditoria-isabela.json) preserva a decisão sobre cada URL candidata, a cobertura mensal e os hashes das páginas consultadas. As bases e scripts previamente versionados foram preservados.

## Procedimento e critérios

1. Leitura de README.md, PLANO-GQM.md e COMPARATIVO-2021-2026.md. A série versionada foi ponto de partida. As funções de parsing de `statuspage.py` foram reaproveitadas para conferir as páginas HTML dos históricos e o filtro de gravidade.
2. Nova consulta das páginas de histórico que cobrem os 36 meses do recorte em cada provedor. O conjunto de URLs major/critical permaneceu em 201. A auditoria conserva mês, página e quantidade de todos os registros exibidos antes da triagem.
3. Abertura de cada comunicado, leitura das atualizações e do pós-incidente quando presente. Foram consultados os 36 relatórios mensais do GitHub do recorte e janeiro/2025 para procurar complementações; a causa só foi preenchida quando o trecho correspondente ao episódio a sustenta. URLs do relatório causal estão em `urls_evidencia`; a lista de relatórios pesquisados não implica que todos expliquem o episódio.
4. Para Discord e Jira, busca de pós-incidentes na página e em links/publicações oficiais. Consultas complementares aos blogs oficiais localizaram relatórios sobre a autenticação do Discord em 06/11/2023 e sobre a queda da Atlassian em abril/2022. Não foram usados para atribuir causa a episódios de outras datas; esses casos ficam fora deste recorte major/critical quando seu aviso não satisfaz o filtro.
5. `ataque_confirmado` exige fonte que ligue o ataque à indisponibilidade; `ataque_suspeito` exige suspeita documentada. Tráfego alto, bots, automação, falhas de autenticação e simples menção a vulnerabilidade não bastam. `operacional` exige mecanismo técnico documentado, ainda que a causa raiz de um fornecedor permaneça desconhecida. Sintomas e recuperação genéricos levam a `indeterminada`.
6. `ia_ofensiva` exige evidência no mesmo episódio de IA empregada pelo atacante. Produto de IA afetado, uso defensivo e automação comum não comprovam uso ofensivo. `sem_evidencia_suficiente` é ausência de comprovação nas fontes consultadas, não confirmação de ausência.
7. `revisado` significa que a fonte foi lida e a decisão foi registrada, inclusive quando a conclusão é informação insuficiente. Não significa causa conhecida. Nenhum episódio foi classificado somente pelo título ou por busca de palavras-chave.
8. Na coleta definitiva, consultas sequenciais de páginas HTML, intervalo global mínimo de 1,1 s e cache para evitar repetição. O coletor consultou robots.txt e respeitou suas restrições. Uma sondagem inicial consultou pontualmente a rota de API de um incidente por provedor; após a leitura das restrições, foram utilizadas somente páginas HTML permitidas. As respostas dessa sondagem não compõem a base nem fundamentam as classificações. Não houve testes de carga, autenticação em serviços ou coleta de dados de contas de usuários.

## Datas, identidade dos episódios e incertezas

- `data_indice` preserva o dia exibido no histórico. `data` prioriza o início documentado em UTC. Quando a fonte só fornece um dia, ele é preservado e a falta de hora/fuso aparece em `criterio_data`; `inicio_utc` fica nulo quando não há instante inequívoco.
- Quando não há início explicitamente documentado, o dia da primeira publicação é convertido dos timestamps Unix da página para UTC e usado como aproximação identificada. A primeira publicação não é confundida com o início real da falha. A base não estima durações a partir disso.
- Horários dos relatórios às vezes representam publicação de status, e às vezes impacto real. Quando há conflito de horários, conservou-se somente o dia consensual; não foi inventado um horário exato.
- No Jira de 21/02/2024, o pós-incidente escreve 2023, em conflito com índice e atualizações de 2024. A base mantém 2024 e registra a divergência na justificativa. O relatório de 26/10/2022 do GitHub também contém 22/10 no corpo, enquanto cabeçalho e aviso apontam 26/10. No Packages de 27/04/2023, há divergência 26/27 no relatório; preservou-se o dia do aviso.
- O aviso do GitHub de 03/11/2023 foi separado entre Slack e autorização porque a fonte declara que são independentes. A gravidade individual de Slack não é publicada separadamente: ambos herdam a gravidade do aviso selecionado. Recomenda-se análise de sensibilidade excluindo o subepisódio Slack.
- Não houve fusão entre URLs distintas. Recorrências com recuperação intermediária (ex.: carga no login do GitHub em 27/05/2022, grupos Google/Jira em agosto/2023, campos de texto em maio/2024 e rotação de credenciais em dezembro/2023) permanecem ocorrências separadas. Ter causa comum não demonstra uma única interrupção contínua.
- O aviso genérico do GitHub de 05/04/2024 (`syg5c6b5ls76`) coincide com outro incidente, mas não informa serviço ou vínculo explícito. Foi mantido com causa indeterminada, sem assumir duplicidade; sua inclusão deve ser objeto de sensibilidade. Logo, 198 é a contagem segundo estas regras, não um total verdadeiro garantido de todas as quedas.
- O caso GitHub de 20/12/2024 afeta páginas de marketing; a fonte nega impacto em produtos operacionais. O serviço foi identificado expressamente e deve ser excluído em análises restritas ao produto principal.

## Contagens por ano e provedor

O ano abaixo usa `data` revisada. “Avisos do índice” usa `data_indice`. Como correções de dia não atravessaram anos neste recorte, a comparação anual é direta.

| Ano | Provedor | Avisos do índice | Episódios retidos | Operacional | Indeterminada | Ataque confirmado | Ataque suspeito |
|---|---|---:|---:|---:|---:|---:|---:|
| 2022 | GitHub | 19 | 19 | 16 | 3 | 0 | 0 |
| 2022 | Discord | 14 | 14 | 8 | 6 | 0 | 0 |
| 2022 | Jira Software | 23 | 21 | 9 | 12 | 0 | 0 |
| 2023 | GitHub | 23 | 24 | 23 | 1 | 0 | 0 |
| 2023 | Discord | 15 | 15 | 4 | 11 | 0 | 0 |
| 2023 | Jira Software | 24 | 23 | 8 | 15 | 0 | 0 |
| 2024 | GitHub | 26 | 25 | 24 | 1 | 0 | 0 |
| 2024 | Discord | 17 | 17 | 5 | 12 | 0 | 0 |
| 2024 | Jira Software | 40 | 40 | 15 | 25 | 0 | 0 |

## Cobertura mensal

Uma linha por provedor/mês. **Zero avisos elegíveis** significa histórico consultado sem avisos major/critical, e não ausência de qualquer incidente. **Histórico indisponível** é outra categoria, não convertida em zero. “Episódios” usa o mês de início revisado; portanto pode diferir do mês do aviso. A data de cada consulta e o total de registros do índice estão na auditoria.

| Provedor | Mês | Estado da consulta | Avisos major/critical no índice | Episódios por início revisado | Página consultada |
|---|---|---|---:|---:|---|
| GitHub | 2022-01 | Consultado; zero avisos elegíveis | 0 | 0 | [Histórico](https://www.githubstatus.com/history?page=20) |
| GitHub | 2022-02 | Consultado | 1 | 1 | [Histórico](https://www.githubstatus.com/history?page=20) |
| GitHub | 2022-03 | Consultado | 2 | 2 | [Histórico](https://www.githubstatus.com/history?page=19) |
| GitHub | 2022-04 | Consultado | 1 | 1 | [Histórico](https://www.githubstatus.com/history?page=19) |
| GitHub | 2022-05 | Consultado | 3 | 3 | [Histórico](https://www.githubstatus.com/history?page=19) |
| GitHub | 2022-06 | Consultado | 4 | 4 | [Histórico](https://www.githubstatus.com/history?page=18) |
| GitHub | 2022-07 | Consultado; zero avisos elegíveis | 0 | 0 | [Histórico](https://www.githubstatus.com/history?page=18) |
| GitHub | 2022-08 | Consultado | 1 | 1 | [Histórico](https://www.githubstatus.com/history?page=18) |
| GitHub | 2022-09 | Consultado | 1 | 1 | [Histórico](https://www.githubstatus.com/history?page=17) |
| GitHub | 2022-10 | Consultado | 4 | 4 | [Histórico](https://www.githubstatus.com/history?page=17) |
| GitHub | 2022-11 | Consultado | 2 | 2 | [Histórico](https://www.githubstatus.com/history?page=17) |
| GitHub | 2022-12 | Consultado; zero avisos elegíveis | 0 | 0 | [Histórico](https://www.githubstatus.com/history?page=16) |
| GitHub | 2023-01 | Consultado | 1 | 1 | [Histórico](https://www.githubstatus.com/history?page=16) |
| GitHub | 2023-02 | Consultado | 2 | 2 | [Histórico](https://www.githubstatus.com/history?page=16) |
| GitHub | 2023-03 | Consultado | 5 | 5 | [Histórico](https://www.githubstatus.com/history?page=15) |
| GitHub | 2023-04 | Consultado | 4 | 4 | [Histórico](https://www.githubstatus.com/history?page=15) |
| GitHub | 2023-05 | Consultado | 3 | 3 | [Histórico](https://www.githubstatus.com/history?page=15) |
| GitHub | 2023-06 | Consultado | 2 | 2 | [Histórico](https://www.githubstatus.com/history?page=14) |
| GitHub | 2023-07 | Consultado; zero avisos elegíveis | 0 | 0 | [Histórico](https://www.githubstatus.com/history?page=14) |
| GitHub | 2023-08 | Consultado; zero avisos elegíveis | 0 | 0 | [Histórico](https://www.githubstatus.com/history?page=14) |
| GitHub | 2023-09 | Consultado | 2 | 2 | [Histórico](https://www.githubstatus.com/history?page=13) |
| GitHub | 2023-10 | Consultado | 1 | 1 | [Histórico](https://www.githubstatus.com/history?page=13) |
| GitHub | 2023-11 | Consultado | 1 | 2 | [Histórico](https://www.githubstatus.com/history?page=13) |
| GitHub | 2023-12 | Consultado | 2 | 2 | [Histórico](https://www.githubstatus.com/history?page=12) |
| GitHub | 2024-01 | Consultado | 4 | 4 | [Histórico](https://www.githubstatus.com/history?page=12) |
| GitHub | 2024-02 | Consultado | 2 | 1 | [Histórico](https://www.githubstatus.com/history?page=12) |
| GitHub | 2024-03 | Consultado | 2 | 2 | [Histórico](https://www.githubstatus.com/history?page=11) |
| GitHub | 2024-04 | Consultado | 5 | 5 | [Histórico](https://www.githubstatus.com/history?page=11) |
| GitHub | 2024-05 | Consultado; zero avisos elegíveis | 0 | 0 | [Histórico](https://www.githubstatus.com/history?page=11) |
| GitHub | 2024-06 | Consultado | 2 | 2 | [Histórico](https://www.githubstatus.com/history?page=10) |
| GitHub | 2024-07 | Consultado | 3 | 3 | [Histórico](https://www.githubstatus.com/history?page=10) |
| GitHub | 2024-08 | Consultado | 1 | 1 | [Histórico](https://www.githubstatus.com/history?page=10) |
| GitHub | 2024-09 | Consultado | 3 | 3 | [Histórico](https://www.githubstatus.com/history?page=9) |
| GitHub | 2024-10 | Consultado | 1 | 1 | [Histórico](https://www.githubstatus.com/history?page=9) |
| GitHub | 2024-11 | Consultado | 1 | 1 | [Histórico](https://www.githubstatus.com/history?page=9) |
| GitHub | 2024-12 | Consultado | 2 | 2 | [Histórico](https://www.githubstatus.com/history?page=8) |
| Discord | 2022-01 | Consultado | 2 | 2 | [Histórico](https://discordstatus.com/history?page=20) |
| Discord | 2022-02 | Consultado | 1 | 1 | [Histórico](https://discordstatus.com/history?page=20) |
| Discord | 2022-03 | Consultado | 3 | 3 | [Histórico](https://discordstatus.com/history?page=19) |
| Discord | 2022-04 | Consultado | 1 | 1 | [Histórico](https://discordstatus.com/history?page=19) |
| Discord | 2022-05 | Consultado; zero avisos elegíveis | 0 | 0 | [Histórico](https://discordstatus.com/history?page=19) |
| Discord | 2022-06 | Consultado | 2 | 2 | [Histórico](https://discordstatus.com/history?page=18) |
| Discord | 2022-07 | Consultado | 1 | 1 | [Histórico](https://discordstatus.com/history?page=18) |
| Discord | 2022-08 | Consultado | 1 | 1 | [Histórico](https://discordstatus.com/history?page=18) |
| Discord | 2022-09 | Consultado; zero avisos elegíveis | 0 | 0 | [Histórico](https://discordstatus.com/history?page=17) |
| Discord | 2022-10 | Consultado; zero avisos elegíveis | 0 | 0 | [Histórico](https://discordstatus.com/history?page=17) |
| Discord | 2022-11 | Consultado; zero avisos elegíveis | 0 | 0 | [Histórico](https://discordstatus.com/history?page=17) |
| Discord | 2022-12 | Consultado | 3 | 3 | [Histórico](https://discordstatus.com/history?page=16) |
| Discord | 2023-01 | Consultado; zero avisos elegíveis | 0 | 0 | [Histórico](https://discordstatus.com/history?page=16) |
| Discord | 2023-02 | Consultado | 1 | 1 | [Histórico](https://discordstatus.com/history?page=16) |
| Discord | 2023-03 | Consultado | 1 | 1 | [Histórico](https://discordstatus.com/history?page=15) |
| Discord | 2023-04 | Consultado; zero avisos elegíveis | 0 | 0 | [Histórico](https://discordstatus.com/history?page=15) |
| Discord | 2023-05 | Consultado; zero avisos elegíveis | 0 | 0 | [Histórico](https://discordstatus.com/history?page=15) |
| Discord | 2023-06 | Consultado | 2 | 2 | [Histórico](https://discordstatus.com/history?page=14) |
| Discord | 2023-07 | Consultado | 2 | 2 | [Histórico](https://discordstatus.com/history?page=14) |
| Discord | 2023-08 | Consultado | 1 | 1 | [Histórico](https://discordstatus.com/history?page=14) |
| Discord | 2023-09 | Consultado | 2 | 2 | [Histórico](https://discordstatus.com/history?page=13) |
| Discord | 2023-10 | Consultado | 1 | 1 | [Histórico](https://discordstatus.com/history?page=13) |
| Discord | 2023-11 | Consultado | 3 | 3 | [Histórico](https://discordstatus.com/history?page=13) |
| Discord | 2023-12 | Consultado | 2 | 2 | [Histórico](https://discordstatus.com/history?page=12) |
| Discord | 2024-01 | Consultado | 2 | 2 | [Histórico](https://discordstatus.com/history?page=12) |
| Discord | 2024-02 | Consultado | 1 | 1 | [Histórico](https://discordstatus.com/history?page=12) |
| Discord | 2024-03 | Consultado | 3 | 3 | [Histórico](https://discordstatus.com/history?page=11) |
| Discord | 2024-04 | Consultado | 1 | 1 | [Histórico](https://discordstatus.com/history?page=11) |
| Discord | 2024-05 | Consultado | 2 | 2 | [Histórico](https://discordstatus.com/history?page=11) |
| Discord | 2024-06 | Consultado | 1 | 1 | [Histórico](https://discordstatus.com/history?page=10) |
| Discord | 2024-07 | Consultado | 1 | 1 | [Histórico](https://discordstatus.com/history?page=10) |
| Discord | 2024-08 | Consultado; zero avisos elegíveis | 0 | 0 | [Histórico](https://discordstatus.com/history?page=10) |
| Discord | 2024-09 | Consultado | 2 | 2 | [Histórico](https://discordstatus.com/history?page=9) |
| Discord | 2024-10 | Consultado | 2 | 2 | [Histórico](https://discordstatus.com/history?page=9) |
| Discord | 2024-11 | Consultado | 2 | 2 | [Histórico](https://discordstatus.com/history?page=9) |
| Discord | 2024-12 | Consultado; zero avisos elegíveis | 0 | 0 | [Histórico](https://discordstatus.com/history?page=8) |
| Jira Software | 2022-01 | Consultado | 2 | 2 | [Histórico](https://jira-software.status.atlassian.com/history?page=20) |
| Jira Software | 2022-02 | Consultado; zero avisos elegíveis | 0 | 0 | [Histórico](https://jira-software.status.atlassian.com/history?page=20) |
| Jira Software | 2022-03 | Consultado | 2 | 2 | [Histórico](https://jira-software.status.atlassian.com/history?page=19) |
| Jira Software | 2022-04 | Consultado; zero avisos elegíveis | 0 | 0 | [Histórico](https://jira-software.status.atlassian.com/history?page=19) |
| Jira Software | 2022-05 | Consultado | 3 | 3 | [Histórico](https://jira-software.status.atlassian.com/history?page=19) |
| Jira Software | 2022-06 | Consultado | 2 | 1 | [Histórico](https://jira-software.status.atlassian.com/history?page=18) |
| Jira Software | 2022-07 | Consultado | 4 | 4 | [Histórico](https://jira-software.status.atlassian.com/history?page=18) |
| Jira Software | 2022-08 | Consultado | 1 | 1 | [Histórico](https://jira-software.status.atlassian.com/history?page=18) |
| Jira Software | 2022-09 | Consultado | 3 | 2 | [Histórico](https://jira-software.status.atlassian.com/history?page=17) |
| Jira Software | 2022-10 | Consultado; zero avisos elegíveis | 0 | 0 | [Histórico](https://jira-software.status.atlassian.com/history?page=17) |
| Jira Software | 2022-11 | Consultado | 4 | 4 | [Histórico](https://jira-software.status.atlassian.com/history?page=17) |
| Jira Software | 2022-12 | Consultado | 2 | 2 | [Histórico](https://jira-software.status.atlassian.com/history?page=16) |
| Jira Software | 2023-01 | Consultado; zero avisos elegíveis | 0 | 0 | [Histórico](https://jira-software.status.atlassian.com/history?page=16) |
| Jira Software | 2023-02 | Consultado | 4 | 3 | [Histórico](https://jira-software.status.atlassian.com/history?page=16) |
| Jira Software | 2023-03 | Consultado | 2 | 2 | [Histórico](https://jira-software.status.atlassian.com/history?page=15) |
| Jira Software | 2023-04 | Consultado | 1 | 1 | [Histórico](https://jira-software.status.atlassian.com/history?page=15) |
| Jira Software | 2023-05 | Consultado | 4 | 4 | [Histórico](https://jira-software.status.atlassian.com/history?page=15) |
| Jira Software | 2023-06 | Consultado | 4 | 4 | [Histórico](https://jira-software.status.atlassian.com/history?page=14) |
| Jira Software | 2023-07 | Consultado | 1 | 1 | [Histórico](https://jira-software.status.atlassian.com/history?page=14) |
| Jira Software | 2023-08 | Consultado | 4 | 4 | [Histórico](https://jira-software.status.atlassian.com/history?page=14) |
| Jira Software | 2023-09 | Consultado | 3 | 3 | [Histórico](https://jira-software.status.atlassian.com/history?page=13) |
| Jira Software | 2023-10 | Consultado | 1 | 1 | [Histórico](https://jira-software.status.atlassian.com/history?page=13) |
| Jira Software | 2023-11 | Consultado; zero avisos elegíveis | 0 | 0 | [Histórico](https://jira-software.status.atlassian.com/history?page=13) |
| Jira Software | 2023-12 | Consultado; zero avisos elegíveis | 0 | 0 | [Histórico](https://jira-software.status.atlassian.com/history?page=12) |
| Jira Software | 2024-01 | Consultado | 2 | 2 | [Histórico](https://jira-software.status.atlassian.com/history?page=12) |
| Jira Software | 2024-02 | Consultado | 2 | 3 | [Histórico](https://jira-software.status.atlassian.com/history?page=12) |
| Jira Software | 2024-03 | Consultado | 3 | 2 | [Histórico](https://jira-software.status.atlassian.com/history?page=11) |
| Jira Software | 2024-04 | Consultado | 1 | 1 | [Histórico](https://jira-software.status.atlassian.com/history?page=11) |
| Jira Software | 2024-05 | Consultado | 3 | 3 | [Histórico](https://jira-software.status.atlassian.com/history?page=11) |
| Jira Software | 2024-06 | Consultado | 3 | 3 | [Histórico](https://jira-software.status.atlassian.com/history?page=10) |
| Jira Software | 2024-07 | Consultado | 3 | 3 | [Histórico](https://jira-software.status.atlassian.com/history?page=10) |
| Jira Software | 2024-08 | Consultado | 4 | 4 | [Histórico](https://jira-software.status.atlassian.com/history?page=10) |
| Jira Software | 2024-09 | Consultado | 4 | 5 | [Histórico](https://jira-software.status.atlassian.com/history?page=9) |
| Jira Software | 2024-10 | Consultado | 6 | 5 | [Histórico](https://jira-software.status.atlassian.com/history?page=9) |
| Jira Software | 2024-11 | Consultado | 7 | 7 | [Histórico](https://jira-software.status.atlassian.com/history?page=9) |
| Jira Software | 2024-12 | Consultado | 2 | 2 | [Histórico](https://jira-software.status.atlassian.com/history?page=8) |

**Totais:** 108 meses consultados, 21 combinações provedor/mês sem avisos elegíveis e 0 meses com histórico indisponível.

## Avisos excluídos da contagem de disponibilidade

| Provedor | Data do índice | Decisão fundamentada | Fonte |
|---|---|---|---|
| GitHub | 2024-02-26 | O pós-incidente afirma que os alarmes vieram de um ambiente de testes indevidamente incluído nas métricas e que não houve impacto real em clientes de Packages. | [Comunicado](https://www.githubstatus.com/incidents/f9ntcnd3fdvs) |
| Jira Software | 2022-06-23 | O pós-incidente nega interrupção de serviço e documenta duplicação de issues/comentários por reprocessamento. Caso de integridade/comportamento, preservado na triagem e excluído da contagem de indisponibilidade. | [Comunicado](https://jira-software.status.atlassian.com/incidents/0m3mhynf49tq) |
| Jira Software | 2022-09-27 | O provedor restringe o impacto a instâncias internas de beta e afirma que a mudança foi revertida antes de chegar aos clientes regulares de produção. | [Comunicado](https://jira-software.status.atlassian.com/incidents/z7qm00v9639m) |
| Jira Software | 2023-02-10 | Após a investigação, o provedor afirma que não houve impacto em clientes finais do Incoming Mail. | [Comunicado](https://jira-software.status.atlassian.com/incidents/8zghbhgzwkh2) |

## Limites para a consolidação GQM

- Esta entrega cobre apenas 2022–2024. Não aplica o corte de 18/11 em 2023: esse filtro pertence à consolidação com a coleta de Luis. Não calcula nem apresenta resultados finais de 2021–2026.
- A cobertura de um índice público não garante que todas as falhas foram divulgadas ou classificadas corretamente. O filtro major/critical é o declarado pelo provedor; a gravidade não é perfeitamente comparável entre empresas e anos. Incidentes relevantes com impacto `none` ou `minor` ficaram fora por regra de triagem.
- Zero ataques confirmados nesta revisão é uma contagem de atribuições documentadas. Com episódios indeterminados, não é possível concluir que não houve quedas por ataques. Não converter falta de informação em causa operacional.
- Q3 pode reportar zero casos com IA ofensiva documentada no recorte, mas a fração entre ataques confirmados não é calculável quando esse denominador é zero. Q4 permanece indeterminada sem a quantidade total de tentativas, com e sem IA, e seus desfechos.
- Na consolidação, recalcular os denominadores por dias realmente observados de cada provedor, manter as unidades consistentes, deduplicar as entregas e fazer sensibilidade para os episódios de elegibilidade ou identidade incertas. Não atribuir causalidade à IA a partir de uma comparação temporal.
- A classificação foi produzida por revisão assistida e ainda está sujeita a erro de interpretação. Uma segunda revisão independente pelo grupo pode avaliar concordância e divergências; não se afirma que essa revisão independente já ocorreu.

## Verificações de integridade realizadas

Conferidos campos obrigatórios e seus valores permitidos, datas do recorte, URLs e identificadores únicos, cobertura das 108 combinações provedor/mês, rastreabilidade de cada um dos 201 avisos de origem e reconciliação entre inclusões, exclusões e desdobramento. O compartilhamento de uma URL entre os dois subepisódios de 03/11/2023 é intencional. Nenhum commit, push ou alteração de Projects faz parte desta entrega.
