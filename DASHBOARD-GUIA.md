# Pacote de implementação do dashboard para Leandro

Os dados, cálculos, decisões de consolidação e textos do estudo estão prontos. A tarefa de interface é carregar os arquivos locais, renderizar as seções abaixo e conectar os filtros. O dashboard pode ser a entrega principal do LAB05: conteúdo acadêmico, fontes, limitações e downloads fazem parte da página, não ficam escondidos no código.

## Começar em cinco passos

1. Use a tecnologia que já conhece. Este pacote é independente de framework e não exige backend, banco, scraping ou chave de API.
2. Copie a pasta `dados/dashboard` para a pasta de arquivos estáticos da aplicação, preservando os nomes dos JSONs.
3. Use `scripts/dashboard-adapter.mjs` ou importe os JSONs diretamente. O adaptador carrega os dados e seleciona uma das 12 visões já calculadas.
4. Abra na combinação `principal|Todos`. Os filtros de cenário e provedor selecionam outra visão pronta, sem recalcular métricas no navegador.
5. Implemente o layout, confira a lista de aceite ao final e mantenha links para as fontes e os downloads.

```js
import { carregarDashboard, selecionarVisao, filtrarTabela,
  formatarNumero, formatarPercentual, formatarData } from './dashboard-adapter.mjs';

const pacote = await carregarDashboard('/dados/dashboard/');
const visao = selecionarVisao(pacote, 'principal', 'Todos');
const referencia = visao.periodos.referencia;
const recente = visao.periodos.recente;
// Cartões e gráficos usam visao; somente a tabela usa filtrarTabela.
const linhas = filtrarTabela(visao.incidentes, { janela: 'recente' });
```

O caminho de importação depende da pasta do componente. Em Vite/React, por exemplo, arquivos estáticos podem ficar em `public/dados/dashboard`. Isso é apenas uma opção de integração, não uma dependência deste pacote.

## O que já está resolvido

- As duas revisões somam 497 registros. Cinco agrupamentos fundamentados geram 492 episódios consolidados, sem modificar os arquivos de Isabela ou Luis.
- O cenário principal exclui três casos de marketing, um aviso sem serviço/impacto identificável e um subepisódio Slack sem gravidade individual publicada. Ficam 487 episódios na série completa; 483 pertencem às duas janelas comparadas, e quatro ficam entre 19/11 e 31/12/2023.
- A janela de referência tem 170 episódios em 3.156 dias de serviço; a recente, 313 em 3.159. Os cartões devem usar os valores numéricos de `dashboard.json`, não copiar números arredondados deste texto.
- A unidade das taxas agregadas é **episódios por 100 dias de serviço observado**. Um provedor observado durante um dia contribui um dia de serviço. Para um provedor, o denominador é 1.052 ou 1.053; para os três, 3.156 ou 3.159.
- O cenário amplo preserva os cinco casos excluídos do principal. O terceiro cenário simula a hipótese de uma duplicidade Discord que não pôde ser confirmada. São análises de sensibilidade prontas, com as decisões em [decisoes.json](dados/dashboard/decisoes.json).
- A queda de 17/08/2026 tem causa primária operacional e ataque que dificultou a recuperação. Q2 apresenta esse agravamento separado do ataque direto. Não altere a categoria primária para encaixar todos os casos em uma só dimensão.

Os valores e conclusões estão em [RESULTADOS.md](dados/dashboard/RESULTADOS.md). O comparativo antigo da raiz é preliminar e não deve alimentar os cartões finais.

## Ordem das seções na tela

| Seção | Conteúdo pronto | Comportamento |
|---|---|---|
| Abertura | `conteudo.titulo`, `introducao`, `textos_resultados` | Exibir recorte e corte 18/11/2026. Nunca rotular os períodos como antes/depois da IA. |
| Filtros globais | `opcoes.cenarios`, `opcoes.provedores` | Provedor: Todos/GitHub/Discord/Jira Software. Cenário: principal/amplo/sensibilidade. Mudam todos os cartões, gráficos e a tabela. |
| Resultados e perguntas | `visao.periodos`, `variacoes_percentuais`, `conteudo.perguntas_gqm` | Mostrar as quatro perguntas e seus limites, inclusive Q4 não calculável. |
| Comparação por provedor | Uma visão por provedor do mesmo cenário | Barras agrupadas de taxas referência/recente, com contagem e exposição no tooltip. |
| Causas | `periodos.*.causas` | Barras empilhadas, uma por período; todas as quatro categorias continuam visíveis na legenda, mesmo com zero. |
| Série histórica | `serie_mensal` e `serie_anual` | Série mensal de taxas e opção de resumo anual; zeros observados são zero, mês indisponível é lacuna. Série histórica inclui 2023 completo; comparação não. |
| Ataques e IA | Métricas de vínculo e `conteudo.avisos_obrigatorios` | Separar direto, agravante e suspeito. Para IA, estado vazio explicativo em vez de um gráfico sem barras. |
| Episódios e fontes | `incidentes` da visão selecionada | Tabela pesquisável, detalhe e download. Mostrar casos com causa indeterminada. |
| Método e validade | `conteudo.classificacao_pesquisa`, `ameacas_validade`, `escalas_metricas` | Sete categorias e quatro ameaças em conteúdo visível, com seções expansíveis. |
| Por que importa | `relevancia_softwares`, `impacto_pratico` | Números de escala com referência e data de acesso. Não transformar total de usuários em usuários afetados. |
| Reaproveitamento e reprodução | `reaproveitamento`, auditorias e comandos abaixo | Distinguir práticas reutilizadas de código literalmente reaproveitado; publicar downloads. |

## Cartões e campos exatos

| Cartão | Campo de cada período | Unidade/nota |
|---|---|---|
| Episódios | `episodios` | Exibir referência e recente lado a lado; não usar o total da série completa. |
| Taxa de quedas | `taxa_quedas_por_100_dias_servico` | Duas casas decimais; tooltip mostra `dias_servico_observados`. |
| Variação da taxa | `variacoes_percentuais.taxa_quedas_por_100_dias_servico.valor` | Uma casa decimal e sinal. `estado=base_zero` é “Não calculável”. |
| Ataques com impacto documentado | `ataques_com_impacto_confirmado` | Subtexto: direto e agravamento; suspeitos em outro indicador. |
| Causa indeterminada | `percentual_causa_indeterminada` | Mostrar também contagem em `causas.indeterminada`; não esconder a incerteza. |
| IA ofensiva comprovada | `ia_ofensiva_confirmada_com_impacto` | “0 casos documentados”; não escrever “0 ataques usaram IA”. |

Ao filtrar por provedor, use o `resumo` da visão selecionada para números. Os textos de `textos_resultados` são a síntese global do cenário principal: podem ficar em uma seção fixa intitulada “Síntese do estudo completo”, sem fingir que mudam com o filtro.

## Especificação dos gráficos

1. **Comparação de taxas:** eixo X = provedor; duas séries = referência e recente; eixo Y = taxa de quedas por 100 dias de serviço. Começar em zero. Tooltip: período exato, episódios, denominador e taxa. A troca de cenário seleciona valores correspondentes; a seleção de um único provedor restringe o gráfico.
2. **Causas:** barras empilhadas com contagens de operacional, indeterminada, ataque confirmado e suspeito. Oferecer modo porcentagem se desejado, usando a própria contagem total como denominador; não é necessário para a entrega. Não mostrar ataque agravante como quinta causa, pois ele já está no grupo operacional.
3. **Tendência mensal:** X = `mes`, Y = `taxa_quedas_por_100_dias_servico`. Novembro/2026 é parcial até dia 18. O ano 2023 completo pertence ao contexto histórico; o intervalo posterior a 18/11/2023 não entra nos cartões de comparação. Um total mensal zero com exposição positiva é uma observação válida.
4. **Ataques e IA:** quadro pequeno com direto, agravamento e suspeito por período. Q3 exibe contagem comprovada e quantidade sem informação suficiente entre ataques com impacto. Q4 fica textual: falta o denominador de tentativas, não um gráfico de probabilidade inventado.
5. **Sensibilidade:** seletor global ou tabela de três linhas mostrando total e variação em cada cenário. O cenário Discord deve ter a palavra “hipótese” visível.

## Tabela e detalhe do episódio

Colunas: data, provedor, serviço, impacto declarado, causa primária, vínculo do ataque, evidência de IA e botão “Ver fontes”. Ordenação inicial por data decrescente. Filtros locais: causa, impacto, janela e busca textual. Esses filtros são apenas da tabela, não modificam cartões ou suas exposições.

No detalhe, mostrar `justificativa`, `criterio_data`, `inicio_utc` se disponível, `primeira_publicacao_utc`, `data_indice`, `ids_originais`, `registros_origem`, `decisao_consolidacao` e `urls_evidencia`. Para data aproximada, informar “Dia da primeira publicação; início real não detalhado”. Não calcular tempo de indisponibilidade pela diferença entre publicações.

Links externos devem abrir em nova aba com `rel="noopener noreferrer"`. URLs precisam ser renderizadas como links, e títulos/justificativas como texto, sem inserir HTML do dataset.

## Apresentação visual e acessibilidade

- Desktop: cabeçalho, filtros, seis cartões em duas linhas, gráficos em grade de duas colunas e tabela ao final. Celular: uma coluna e tabela com rolagem horizontal dentro da seção.
- Fundo claro, tipografia legível, contraste adequado, títulos curtos e explicações próximas do gráfico. Não usar imagem de hacker ou linguagem alarmista para sugerir uma conclusão que a base não sustenta.
- Cores de causa sugeridas: operacional `#0072B2`, indeterminada `#6B7280`, ataque confirmado `#D55E00`, suspeito `#9B4F96`. Usar também rótulos/padrões; cor sozinha não comunica a categoria.
- `null` deve aparecer como “Não calculável”; zero deve continuar zero. Usar separador decimal brasileiro, datas dia/mês/ano e evitar conversão de datas ISO para fuso local.
- Carregamento: “Carregando dados do estudo…”. Erro: “Não foi possível carregar os arquivos locais do dashboard. Verifique o caminho dos dados e tente novamente.” Não substituir erro de carga por cartões com zeros.
- Sem resultado na tabela: “Nenhum episódio corresponde aos filtros desta tabela.” Informar que os indicadores gerais continuam usando os filtros globais.

## Reprodução e checagens

Na raiz do repositório, com Python 3.10 ou superior:

```sh
python scripts/preparar_dashboard.py
python -m unittest discover -s scripts -p "test_preparar_dashboard.py" -v
node scripts/test_dashboard_adapter.mjs
```

O primeiro comando lê as duas entregas, auditorias e configurações, gera as métricas offline e confere as invariantes. Não altera as bases individuais nem acessa a internet. O teste JavaScript usa módulos padrão do Node; não precisa instalar pacotes. Os arquivos de entrada são identificados por SHA-256 em `dashboard.json` e `validacao.json`.

O contrato dos arquivos está em [docs/CONTRATO-DASHBOARD.md](docs/CONTRATO-DASHBOARD.md). O conteúdo acadêmico e seu enquadramento estão em [docs/CONTEUDO-ACADEMICO.md](docs/CONTEUDO-ACADEMICO.md).

## Aceite antes de entregar o dashboard

- [ ] Na abertura, o cenário principal mostra 170 e 313 episódios nas janelas, não 487 ou 492 em um único período.
- [ ] As taxas e a variação coincidem com `RESULTADOS.md` sem recalcular contagens por URL.
- [ ] Trocar provedor e cenário atualiza indicadores, séries e tabela juntos.
- [ ] A hipótese Discord usa `incidentes-sensibilidade.json`, e todos os IDs da visão têm linha correspondente.
- [ ] Zero, ausência de cobertura, causa indeterminada e razão não calculável são estados diferentes.
- [ ] Q2 distingue ataque direto de agravamento; Q3 e Q4 exibem as ressalvas fornecidas.
- [ ] Fontes e critérios podem ser inspecionados no detalhe de qualquer episódio.
- [ ] Metodologia, sete categorias, quatro ameaças, relevância e reaproveitamento estão acessíveis na interface.
- [ ] As tabelas e gráficos funcionam em celular e podem ser operados por teclado.
- [ ] Os downloads funcionam e correspondem aos filtros indicados.
- [ ] O grupo ensaiou o roteiro em `conteudo.roteiro_apresentacao` e cada integrante consegue explicar as decisões.

Este pacote resolve a preparação analítica e editorial. A interface e sua publicação ainda são a etapa de implementação do Leandro; nenhum dashboard foi publicado por esta preparação.
