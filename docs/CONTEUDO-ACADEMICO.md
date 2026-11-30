# Conteúdo acadêmico para apresentar no dashboard

O dashboard é a forma de entrega do estudo, com evidência e interpretação visíveis. O texto pronto está em `dados/dashboard/conteudo.json`; a implementação não precisa redigir novamente a metodologia.

## Enquadramento da pesquisa

Usando as sete categorias informadas por Isabela para a Aula 8, o estudo é aplicado; descritivo e exploratório; de abordagem mista; documental com casos em três plataformas; longitudinal retrospectivo; não experimental; e baseado em evidência observacional documental.

A abordagem mista se justifica pela combinação de contagens/taxas com interpretação de fontes para classificar causa e IA. O caráter longitudinal vem da série 2021–2026, mesmo que a extração dos documentos tenha ocorrido em poucas datas. Não há tratamento randomizado ou manipulação de IA.

Para a categoria Evidência, use a classificação textual fornecida. Não atribua um número de nível: a escala numérica específica da aula não foi fornecida, e existem hierarquias diferentes. A força é descritiva e associativa, limitada para causalidade.

## O que o estudo responde

Q1 compara taxas ajustadas pela exposição. Q2 distingue ataques diretos, agravamentos e suspeitas, sem transformar todos os episódios operacionais em ataques. Q3 exige a ligação entre uso ofensivo de IA, ataque e indisponibilidade no mesmo episódio. Q4 não é calculável sem o total de tentativas, inclusive as bloqueadas.

Os resultados, seus denominadores e cenários estão em `dados/dashboard/RESULTADOS.md`. O texto interpretativo gerado em `dashboard.json` deve acompanhar os gráficos. Não substituir falta de informação por conclusão negativa sobre IA.

## Ameaças à validade

As quatro categorias estão prontas no conteúdo: construto, interna, externa e conclusão. A seção precisa ser visível na interface. Os principais limites são a gravidade declarada pelos provedores, mudanças de divulgação e infraestrutura, apenas três plataformas, poucos ataques atribuídos, causas indeterminadas e decisões de agrupamento.

A mudança da página de status do GitHub em 2026 é um fator de comparabilidade documentado na cobertura de Luis. A análise principal não tenta corrigir o efeito dessa mudança com um fator numérico sem evidência.

## Reaproveitamento verificado no histórico

O histórico foi consultado por solicitação de Isabela. Os chats relevantes foram **Sprint 1 Lab 1**, **Resumo Sprint 1 Isabella**, **Interpretar issue 6 da sprint 2** e **Desenvolver parte do LAB04**. Os READMEs locais de DORA e LAB04 também foram conferidos.

| Origem | Aprendizado anterior | Aplicação no LAB05 |
|---|---|---|
| LAB01 | Consultas, divisão e integração da coleta, regras de seleção e interpretação de métricas | Triagem declarada, fontes rastreáveis e integração de entregas. O objeto agora é o serviço em operação. |
| LAB03 / DORA | Dataset consolidado, dicionário, qualidade, rotulação e limites de indicadores indiretos | Contrato do dashboard, revisão de causas, auditoria e distinção entre aviso, queda e ataque. |
| LAB04 | Dados reais, escolha de parâmetros, simulação reproduzível e interpretação de testes | Pipeline determinístico e separação entre descrição e inferência. Welch/Mann-Whitney e simulações anteriores não são transplantados para este estudo. |

Esse reaproveitamento é metodológico. Não se afirma que houve cópia literal de módulos, nova validação independente com kappa, teste de significância ou replicação externa no LAB05. A análise atual continua sendo uma revisão assistida das fontes; os testes validam o pipeline, não a verdade de toda atribuição pública.

## Impacto para quem usa os serviços

As fontes de escala estão em `relevancia_softwares`, com acesso em 29/11/2026. GitHub possui um indicador de desenvolvedores do Octoverse 2025; Discord, um indicador diário institucional referente ao quarto trimestre de 2025; Jira Software, um marco histórico de clientes de 2022. Os indicadores têm datas e unidades diferentes e servem para justificar relevância, não para comparar tamanho diretamente.

Falhas documentadas podem interromper trabalho, integração, automação e comunicação. Sem duração e população afetada padronizadas, não é válido multiplicar a base de usuários pelos episódios para estimar prejuízo ou usuários-hora. A conclusão prática é melhorar a interpretação dos incidentes e considerar configuração, dependências e recuperação, além de atribuições de ataque.

## Roteiro de demonstração

1. Contextualizar os softwares e apresentar o GQM.
2. Mostrar cobertura e explicar unidade, recortes e exclusões.
3. Comparar as taxas, incluindo os denominadores.
4. Abrir os três casos destacados: ataque direto, suspeita e agravamento operacional.
5. Explicar o resultado de Q3 e o impedimento de Q4.
6. Alternar cenários, apresentar ameaças à validade e fechar com impacto e limites.

O grupo ainda precisa ensaiar a apresentação e distribuir a fala. Nenhum integrante deve depender apenas da seção que apresentar: o enunciado permite que o professor pergunte sobre qualquer parte.
