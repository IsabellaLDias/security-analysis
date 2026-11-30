# Resultados prontos para o dashboard

Na análise principal, foram 170 episódios na janela de referência e 313 na recente. A taxa por dias de serviço observados variou 83,9%. O resultado descreve registros públicos, não um efeito causal da IA.

As fontes e a revisão identificam 1 episódio de ataque direto e 1 de agravamento da recuperação na janela recente, além de 1 suspeito. A causa primária do episódio agravado continua operacional.

Não foi localizado caso com a ligação documentada entre IA usada pelo atacante, ataque e impacto no mesmo episódio. Ausência de comprovação não demonstra ausência de uso de IA.

Não é possível estimar se ataques com IA têm maior chance de derrubar serviços: a base não contém o total de tentativas, inclusive as bloqueadas, com e sem IA.

## Valores por cenário e janela

| Cenário | Janela | Episódios | Dias de serviço | Taxa por 100 dias | Ataque direto | Agravamento | Suspeito | IA comprovada |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| principal | referencia | 170 | 3156 | 5,3866 | 0 | 0 | 0 | 0 |
| principal | recente | 313 | 3159 | 9,9082 | 1 | 1 | 1 | 0 |
| amplo | referencia | 171 | 3156 | 5,4183 | 0 | 0 | 0 | 0 |
| amplo | recente | 317 | 3159 | 10,0348 | 1 | 1 | 1 | 0 |
| sensibilidade_discord | referencia | 170 | 3156 | 5,3866 | 0 | 0 | 0 | 0 |
| sensibilidade_discord | recente | 312 | 3159 | 9,8765 | 1 | 1 | 1 | 0 |

Taxas agregadas usam soma dos dias observados dos provedores, não somente dias do calendário. Os anos 2021–2025 da série histórica são completos; 2026 termina em 18/11. A comparação principal exclui 19/11–31/12/2023, mas conserva esses episódios na série histórica.

## Decisões para a interface

Usar principal|Todos na abertura. O cenário amplo inclui marketing, o aviso sem serviço identificável e Slack sem gravidade individual confirmada. A sensibilidade Discord usa uma união hipotética adicional. Nunca misturar cenários no mesmo cartão.

A classificação de ataque é uma avaliação das fontes na revisão, não uma identificação forense independente. Sem testes de significância ou intervalos de confiança: os registros são um censo do recorte publicado, sujeitos a cobertura e divulgação; não se afirma representatividade de todas as falhas reais.
