/** Adaptador opcional, independente de framework. Nenhuma métrica é recalculada aqui. */
export async function carregarDashboard(baseUrl = '/dados/dashboard/') {
  const base = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const carregar = async (nome) => {
    const resposta = await fetch(base + nome);
    if (!resposta.ok) throw new Error(`Falha ao carregar ${nome}: HTTP ${resposta.status}`);
    return resposta.json();
  };
  const [dados, incidentes, sensibilidade, cobertura] = await Promise.all([
    carregar('dashboard.json'), carregar('incidentes.json'),
    carregar('incidentes-sensibilidade.json'), carregar('cobertura.json'),
  ]);
  if (dados.versao_contrato !== '1.0.0') throw new Error('Versão de dados não suportada');
  return { dados, incidentes, sensibilidade, cobertura };
}

export function selecionarVisao(pacote, cenario = 'principal', provedor = 'Todos') {
  const chave = `${cenario}|${provedor}`;
  const visao = pacote.dados.visoes[chave];
  if (!visao) throw new Error(`Combinação de filtros inválida: ${chave}`);
  const base = cenario === 'sensibilidade_discord' ? pacote.sensibilidade : pacote.incidentes;
  const ids = new Set(visao.ids_episodios);
  return { ...visao, incidentes: base.filter((r) => ids.has(r.id_episodio)) };
}

/** Filtros locais somente da tabela: não mudam os denominadores dos cartões/gráficos. */
export function filtrarTabela(incidentes, { causa, impacto, janela, busca = '' } = {}) {
  const termo = busca.toLocaleLowerCase('pt-BR');
  return incidentes.filter((r) =>
    (!causa || r.causa === causa) && (!impacto || r.impacto === impacto) &&
    (!janela || (janela === 'fora' ? r.janela_comparacao === null : r.janela_comparacao === janela)) &&
    (!termo || `${r.provedor} ${r.servico} ${r.titulo_original} ${r.justificativa}`.toLocaleLowerCase('pt-BR').includes(termo))
  );
}

export function formatarNumero(valor, casas = 2) {
  return valor === null || valor === undefined || !Number.isFinite(valor)
    ? 'Não calculável' : new Intl.NumberFormat('pt-BR', { maximumFractionDigits: casas }).format(valor);
}

export function formatarPercentual(valor) {
  return valor === null || valor === undefined ? 'Não calculável' : `${formatarNumero(valor, 1)}%`;
}

/** Não interpretar AAAA-MM-DD como data local: isso pode trocar o dia no Brasil. */
export function formatarData(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) throw new Error('Data inválida');
  const [ano, mes, dia] = iso.split('-');
  return `${dia}/${mes}/${ano}`;
}

/** Baixar somente os registros atualmente exibidos; não exportar um total global como filtrado. */
export function baixarJson(registros, nome = 'incidentes-filtrados.json') {
  const url = URL.createObjectURL(new Blob([JSON.stringify(registros, null, 2)], { type: 'application/json;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url; link.download = nome; link.click(); URL.revokeObjectURL(url);
}
