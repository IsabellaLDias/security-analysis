import {
  carregarDashboard,
  selecionarVisao,
  filtrarTabela,
  formatarNumero,
  formatarPercentual,
  formatarData,
  baixarJson,
} from '../scripts/dashboard-adapter.mjs';

const CAUSAS_ORDEM = [
  { chave: 'operacional', cor: '#0072B2', padrao: 'pat-solid', rotulo: 'Operacional' },
  { chave: 'indeterminada', cor: '#6B7280', padrao: 'pat-diag', rotulo: 'Indeterminada' },
  { chave: 'ataque_confirmado', cor: '#D55E00', padrao: 'pat-cross', rotulo: 'Ataque confirmado' },
  { chave: 'ataque_suspeito', cor: '#9B4F96', padrao: 'pat-dots', rotulo: 'Ataque suspeito' },
];

const VINCULO_ROTULOS = {
  direto_confirmado: 'Direto confirmado',
  agravamento_confirmado: 'Agravamento confirmado',
  suspeito: 'Suspeito',
  sem_atribuicao: 'Sem atribuição',
};

const CENARIO_ROTULOS = {
  principal: 'Principal · serviços operacionais e gravidade verificável',
  amplo: 'Amplo · inclui casos de escopo ou gravidade incertos',
  sensibilidade_discord: 'Sensibilidade Discord (hipótese) · união hipotética adicional',
};

const SVG_NS = 'http://www.w3.org/2000/svg';
const PAGE_SIZE = 25;

const state = {
  pacote: null,
  cenario: 'principal',
  provedor: 'Todos',
  causasModo: 'contagem',
  serieModo: 'mensal',
  busca: '',
  causa: '',
  impacto: '',
  janela: '',
  pagina: 1,
  ultimoBotaoDetalhe: null,
};

const el = (tag, props = {}, children = []) => {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null) continue;
    if (key === 'text') node.textContent = value;
    else if (key === 'className') node.className = value;
    else if (key === 'hidden') node.hidden = Boolean(value);
    else node.setAttribute(key, value);
  }
  for (const child of children) {
    if (child === null || child === undefined) continue;
    node.append(typeof child === 'string' ? document.createTextNode(child) : child);
  }
  return node;
};

const svgEl = (tag, attrs = {}, children = []) => {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value !== undefined && value !== null) node.setAttribute(key, String(value));
  }
  for (const child of children) {
    if (child) node.append(child);
  }
  return node;
};

function fmtSignedPercent(deltaObj) {
  if (!deltaObj || deltaObj.estado !== 'calculavel' || deltaObj.valor === null) {
    return 'Não calculável';
  }
  const sinal = deltaObj.valor > 0 ? '+' : '';
  return `${sinal}${formatarPercentual(deltaObj.valor)}`;
}

function fmtSafeCount(val) {
  return val === null || val === undefined ? 'Não calculável' : formatarNumero(val, 0);
}

function formatUtcTimestamp(iso) {
  if (!iso) return 'Não informado';
  return `${iso.replace('T', ' ').replace('+00:00', ' UTC').replace('Z', ' UTC')}`;
}

function setBanner(message, isError = false) {
  const banner = document.getElementById('banner-estado');
  banner.textContent = message;
  banner.classList.toggle('is-error', isError);
  banner.hidden = !message;
}

function renderGlobalSynthesis(pacote) {
  const { conteudo, textos_resultados: textos } = pacote.dados;
  document.getElementById('titulo-estudo').textContent = conteudo.titulo;
  document.getElementById('introducao-estudo').textContent = conteudo.introducao;
  document.getElementById('subtitulo-recorte').textContent = `${textos.subtitulo} · corte em 18/11/2026`;

  const sintese = document.getElementById('sintese-global');
  sintese.replaceChildren(
    ...[
      ['Q1 — Frequência divulgada', textos.conclusao_q1],
      ['Q2 — Ataques confirmados e agravamento', textos.conclusao_q2],
      ['Q3 — Evidência de IA ofensiva', textos.conclusao_q3],
      ['Q4 — Chance de sucesso', textos.conclusao_q4],
    ].map(([titulo, texto]) =>
      el('article', { className: 'synthesis-item' }, [
        el('h3', { text: titulo }),
        el('p', { text: texto }),
      ]),
    ),
  );

  const avisos = document.getElementById('lista-avisos');
  avisos.replaceChildren(...conteudo.avisos_obrigatorios.map((item) => el('li', { text: item })));
}

function populateGlobalFilters(pacote) {
  const selCen = document.getElementById('filtro-cenario');
  const selProv = document.getElementById('filtro-provedor');
  selCen.replaceChildren(
    ...pacote.dados.opcoes.cenarios.map((c) =>
      el('option', { value: c, text: CENARIO_ROTULOS[c] || pacote.dados.conteudo.rotulos[c] || c }),
    ),
  );
  selProv.replaceChildren(
    ...pacote.dados.opcoes.provedores.map((p) => el('option', { value: p, text: p })),
  );
  selCen.value = state.cenario;
  selProv.value = state.provedor;
  selCen.disabled = false;
  selProv.disabled = false;
}

function renderKpiCards(visao, conteudo) {
  const ref = visao.periodos.referencia;
  const rec = visao.periodos.recente;
  const deltaTaxa = visao.variacoes_percentuais.taxa_quedas_por_100_dias_servico;

  const cards = [
    el('article', { className: 'kpi-card' }, [
      el('h3', { className: 'kpi-label', text: 'Episódios nas janelas comparadas' }),
      el('div', { className: 'kpi-split' }, [
        el('div', {}, [
          el('span', { className: 'kpi-sub', title: '01/01/2021 a 18/11/2023', text: 'Referência (1.052 d/prov.)' }),
          el('span', { className: 'kpi-value', text: fmtSafeCount(ref.episodios) }),
        ]),
        el('div', {}, [
          el('span', { className: 'kpi-sub', title: '01/01/2024 a 18/11/2026', text: 'Recente (1.053 d/prov.)' }),
          el('span', { className: 'kpi-value', text: fmtSafeCount(rec.episodios) }),
        ]),
      ]),
      el('p', {
        className: 'kpi-foot',
        text: `Série completa 2021–2026: ${visao.episodios_na_serie_completa} (${visao.ids_fora_janelas_comparacao.length} entre 19/11 e 31/12/2023).`,
      }),
    ]),
    el('article', { className: 'kpi-card' }, [
      el('h3', { className: 'kpi-label', text: 'Taxa de quedas (por 100 dias de serviço)' }),
      el('div', { className: 'kpi-split' }, [
        el('div', {}, [
          el('span', { className: 'kpi-sub', text: `Ref. (${fmtSafeCount(ref.dias_servico_observados)} dias)` }),
          el('span', {
            className: 'kpi-value',
            title: `${ref.episodios} episódios / ${ref.dias_servico_observados} dias de serviço observados`,
            text: formatarNumero(ref.taxa_quedas_por_100_dias_servico, 2),
          }),
        ]),
        el('div', {}, [
          el('span', { className: 'kpi-sub', text: `Rec. (${fmtSafeCount(rec.dias_servico_observados)} dias)` }),
          el('span', {
            className: 'kpi-value',
            title: `${rec.episodios} episódios / ${rec.dias_servico_observados} dias de serviço observados`,
            text: formatarNumero(rec.taxa_quedas_por_100_dias_servico, 2),
          }),
        ]),
      ]),
      el('p', { className: 'kpi-foot', text: 'Unidade: 1 provedor em 1 dia = 1 dia de serviço observado.' }),
    ]),
    el('article', { className: 'kpi-card' }, [
      el('h3', { className: 'kpi-label', text: 'Variação relativa da taxa' }),
      el('div', { className: 'kpi-value', text: fmtSignedPercent(deltaTaxa) }),
      el('p', {
        className: 'kpi-foot',
        text: deltaTaxa.estado === 'base_zero'
          ? 'Base zero na referência: variação marcada como Não calculável.'
          : 'Compara taxa recente com a referência ajustada pela exposição.',
      }),
    ]),
    el('article', { className: 'kpi-card' }, [
      el('h3', { className: 'kpi-label', text: 'Ataques confirmados com impacto' }),
      el('div', { className: 'kpi-split' }, [
        el('div', {}, [
          el('span', { className: 'kpi-sub', text: 'Referência' }),
          el('span', { className: 'kpi-value', text: fmtSafeCount(ref.ataques_com_impacto_confirmado) }),
        ]),
        el('div', {}, [
          el('span', { className: 'kpi-sub', text: 'Recente' }),
          el('span', { className: 'kpi-value', text: fmtSafeCount(rec.ataques_com_impacto_confirmado) }),
        ]),
      ]),
      el('p', {
        className: 'kpi-foot',
        text: `Recente: ${rec.ataques_diretos_confirmados} direto + ${rec.ataques_agravantes_confirmados} agravamento. Suspeitos à parte: ${ref.ataques_suspeitos} (ref.) / ${rec.ataques_suspeitos} (rec.).`,
      }),
    ]),
    el('article', { className: 'kpi-card' }, [
      el('h3', { className: 'kpi-label', text: 'Causa indeterminada' }),
      el('div', { className: 'kpi-split' }, [
        el('div', {}, [
          el('span', { className: 'kpi-sub', text: `Ref. (${ref.causas.indeterminada} ep.)` }),
          el('span', { className: 'kpi-value', text: formatarPercentual(ref.percentual_causa_indeterminada) }),
        ]),
        el('div', {}, [
          el('span', { className: 'kpi-sub', text: `Rec. (${rec.causas.indeterminada} ep.)` }),
          el('span', { className: 'kpi-value', text: formatarPercentual(rec.percentual_causa_indeterminada) }),
        ]),
      ]),
      el('p', { className: 'kpi-foot', text: 'Comunicados sem causa técnica detalhada permanecem visíveis.' }),
    ]),
    el('article', { className: 'kpi-card' }, [
      el('h3', { className: 'kpi-label', text: 'IA ofensiva comprovada com impacto' }),
      el('div', {
        className: 'kpi-value',
        text: rec.ia_ofensiva_confirmada_com_impacto === 0 && ref.ia_ofensiva_confirmada_com_impacto === 0
          ? conteudo.rotulos.zero
          : `${ref.ia_ofensiva_confirmada_com_impacto} (ref.) / ${rec.ia_ofensiva_confirmada_com_impacto} (rec.)`,
      }),
      el('p', {
        className: 'kpi-foot',
        text: 'Ausência de comprovação pública não demonstra ausência de uso de IA.',
      }),
    ]),
  ];

  document.getElementById('grade-cartoes').replaceChildren(...cards);
}

function renderGqmQuestions(visao, conteudo) {
  const ref = visao.periodos.referencia;
  const rec = visao.periodos.recente;
  const valores = {
    Q1: `Ref.: ${formatarNumero(ref.taxa_quedas_por_100_dias_servico, 2)} · Rec.: ${formatarNumero(rec.taxa_quedas_por_100_dias_servico, 2)} / 100 dias (${fmtSignedPercent(visao.variacoes_percentuais.taxa_quedas_por_100_dias_servico)})`,
    Q2: `Ref.: ${formatarNumero(ref.taxa_ataques_com_impacto_por_100_dias_servico, 4)} · Rec.: ${formatarNumero(rec.taxa_ataques_com_impacto_por_100_dias_servico, 4)} / 100 dias (${rec.ataques_diretos_confirmados} direto + ${rec.ataques_agravantes_confirmados} agravamento)`,
    Q3: `${rec.ia_ofensiva_confirmada_com_impacto} casos documentados (fração entre ataques: ref. ${ref.fracao_ia_confirmada_entre_ataques_com_impacto === null ? 'Não calculável' : formatarPercentual(ref.fracao_ia_confirmada_entre_ataques_com_impacto * 100)}, rec. ${rec.fracao_ia_confirmada_entre_ataques_com_impacto === null ? 'Não calculável' : formatarPercentual(rec.fracao_ia_confirmada_entre_ataques_com_impacto * 100)})`,
    Q4: 'Não calculável (sem total de tentativas bloqueadas e bem-sucedidas)',
  };

  document.getElementById('grade-perguntas').replaceChildren(
    ...conteudo.perguntas_gqm.map((q) =>
      el('article', { className: 'gqm-card' }, [
        el('span', { className: 'gqm-badge', text: q.id }),
        el('h3', { text: q.pergunta }),
        el('p', { className: 'gqm-value num', text: valores[q.id] || 'Não calculável' }),
        el('p', { className: 'panel-note', text: q.interpretacao }),
      ]),
    ),
  );
}

function addSvgPatternDefs(svg) {
  const defs = svgEl('defs', {}, [
    svgEl('pattern', { id: 'pat-solid', width: 8, height: 8, patternUnits: 'userSpaceOnUse' }, [
      svgEl('rect', { width: 8, height: 8, fill: '#0072B2' }),
    ]),
    svgEl('pattern', { id: 'pat-diag', width: 8, height: 8, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, [
      svgEl('rect', { width: 8, height: 8, fill: '#6B7280' }),
      svgEl('line', { x1: 0, y1: 0, x2: 0, y2: 8, stroke: '#ffffff', 'stroke-width': 2, 'stroke-opacity': 0.45 }),
    ]),
    svgEl('pattern', { id: 'pat-cross', width: 8, height: 8, patternUnits: 'userSpaceOnUse' }, [
      svgEl('rect', { width: 8, height: 8, fill: '#D55E00' }),
      svgEl('path', { d: 'M0 0 L8 8 M8 0 L0 8', stroke: '#ffffff', 'stroke-width': 1.5, 'stroke-opacity': 0.55 }),
    ]),
    svgEl('pattern', { id: 'pat-dots', width: 8, height: 8, patternUnits: 'userSpaceOnUse' }, [
      svgEl('rect', { width: 8, height: 8, fill: '#9B4F96' }),
      svgEl('circle', { cx: 4, cy: 4, r: 1.6, fill: '#ffffff', 'fill-opacity': 0.65 }),
    ]),
  ]);
  svg.append(defs);
}

function renderProvidersChart(pacote) {
  const container = document.getElementById('chart-provedores');
  const tooltip = document.getElementById('chart-provedores-tooltip');
  const provedores = state.provedor === 'Todos'
    ? ['GitHub', 'Discord', 'Jira Software']
    : [state.provedor];

  const items = provedores.map((prov) => {
    const v = selecionarVisao(pacote, state.cenario, prov);
    return {
      provedor: prov,
      ref: v.periodos.referencia,
      rec: v.periodos.recente,
    };
  });

  const maxTaxa = Math.max(
    1,
    ...items.flatMap((d) => [d.ref.taxa_quedas_por_100_dias_servico || 0, d.rec.taxa_quedas_por_100_dias_servico || 0]),
  );
  const yMax = Math.ceil(maxTaxa * 1.15);
  const w = 520;
  const h = 250;
  const pad = { top: 20, right: 20, bottom: 44, left: 46 };
  const plotW = w - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;

  const svg = svgEl('svg', { viewBox: `0 0 ${w} ${h}`, class: 'chart-svg', role: 'img', 'aria-label': 'Gráfico de comparação de taxas por provedor' });

  for (let step = 0; step <= 4; step++) {
    const val = (yMax / 4) * step;
    const y = pad.top + plotH - (val / yMax) * plotH;
    svg.append(svgEl('line', { x1: pad.left, y1: y, x2: w - pad.right, y2: y, stroke: '#e2e8f0' }));
    svg.append(svgEl('text', { x: pad.left - 8, y: y + 4, 'text-anchor': 'end', fill: '#526375', 'font-size': 11 }, [val.toFixed(0)]));
  }

  const groupW = plotW / items.length;
  const barW = Math.min(44, groupW * 0.28);

  items.forEach((d, idx) => {
    const cx = pad.left + idx * groupW + groupW / 2;
    const series = [
      { label: 'Referência (01/01/2021–18/11/2023)', p: d.ref, cor: '#64748b', x: cx - barW - 4 },
      { label: 'Recente (01/01/2024–18/11/2026)', p: d.rec, cor: '#005a8d', x: cx + 4 },
    ];
    for (const s of series) {
      const rate = s.p.taxa_quedas_por_100_dias_servico || 0;
      const barH = (rate / yMax) * plotH;
      const y = pad.top + plotH - barH;
      const rect = svgEl('rect', {
        x: s.x,
        y,
        width: barW,
        height: Math.max(2, barH),
        rx: 3,
        fill: s.cor,
        tabindex: 0,
        role: 'button',
        'aria-label': `${d.provedor} — ${s.label}: ${s.p.episodios} episódios em ${s.p.dias_servico_observados} dias (${formatarNumero(rate, 2)} por 100 dias)`,
      });
      const updateReadout = () => {
        tooltip.textContent = `${d.provedor} · ${s.label}: ${s.p.episodios} episódios / ${formatarNumero(s.p.dias_servico_observados, 0)} dias observados = ${formatarNumero(rate, 2)} por 100 dias.`;
      };
      rect.addEventListener('mouseenter', updateReadout);
      rect.addEventListener('focus', updateReadout);
      rect.addEventListener('click', updateReadout);
      svg.append(rect);
      svg.append(svgEl('text', { x: s.x + barW / 2, y: y - 5, 'text-anchor': 'middle', fill: '#111b27', 'font-size': 11, 'font-weight': '600' }, [formatarNumero(rate, 2)]));
    }
    svg.append(svgEl('text', { x: cx, y: h - 14, 'text-anchor': 'middle', fill: '#111b27', 'font-size': 12, 'font-weight': '600' }, [d.provedor]));
  });

  const leg = svgEl('g', { transform: `translate(${pad.left}, 8)` }, [
    svgEl('rect', { x: 0, y: 0, width: 12, height: 12, rx: 2, fill: '#64748b' }),
    svgEl('text', { x: 18, y: 10, fill: '#3b4b5c', 'font-size': 11 }, ['Referência']),
    svgEl('rect', { x: 100, y: 0, width: 12, height: 12, rx: 2, fill: '#005a8d' }),
    svgEl('text', { x: 118, y: 10, fill: '#3b4b5c', 'font-size': 11 }, ['Recente']),
  ]);
  svg.append(leg);
  container.replaceChildren(svg);
}

function renderCausesChart(visao) {
  const container = document.getElementById('chart-causas');
  const periods = [
    { nome: 'Referência', p: visao.periodos.referencia },
    { nome: 'Recente', p: visao.periodos.recente },
  ];
  const isPct = state.causasModo === 'percentual';
  const yMax = isPct ? 100 : Math.max(10, ...periods.map((x) => x.p.episodios));

  const w = 520;
  const h = 250;
  const pad = { top: 20, right: 20, bottom: 42, left: 48 };
  const plotW = w - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;

  const svg = svgEl('svg', { viewBox: `0 0 ${w} ${h}`, class: 'chart-svg', role: 'img', 'aria-label': 'Gráfico de causas primárias por período' });
  addSvgPatternDefs(svg);

  for (let step = 0; step <= 4; step++) {
    const val = (yMax / 4) * step;
    const y = pad.top + plotH - (val / yMax) * plotH;
    svg.append(svgEl('line', { x1: pad.left, y1: y, x2: w - pad.right, y2: y, stroke: '#e2e8f0' }));
    svg.append(svgEl('text', { x: pad.left - 8, y: y + 4, 'text-anchor': 'end', fill: '#526375', 'font-size': 11 }, [isPct ? `${val.toFixed(0)}%` : val.toFixed(0)]));
  }

  const groupW = plotW / periods.length;
  const barW = 76;

  periods.forEach((item, idx) => {
    const x = pad.left + idx * groupW + (groupW - barW) / 2;
    let accum = 0;
    const total = item.p.episodios || 1;
    for (const c of CAUSAS_ORDEM) {
      const count = item.p.causas[c.chave] || 0;
      const val = isPct ? (count / total) * 100 : count;
      if (val > 0) {
        const segH = (val / yMax) * plotH;
        const y = pad.top + plotH - ((accum + val) / yMax) * plotH;
        svg.append(svgEl('rect', {
          x,
          y,
          width: barW,
          height: segH,
          fill: `url(#${c.padrao})`,
          stroke: '#ffffff',
          'stroke-width': 1,
        }, [svgEl('title', {}, [`${item.nome} · ${c.rotulo}: ${count} (${formatarPercentual((count / total) * 100)})`])]));
        accum += val;
      }
    }
    svg.append(svgEl('text', { x: x + barW / 2, y: pad.top + plotH - (accum / yMax) * plotH - 6, 'text-anchor': 'middle', fill: '#111b27', 'font-size': 11, 'font-weight': '600' }, [isPct ? '100%' : String(item.p.episodios)]));
    svg.append(svgEl('text', { x: x + barW / 2, y: h - 14, 'text-anchor': 'middle', fill: '#111b27', 'font-size': 12, 'font-weight': '600' }, [item.nome]));
  });

  container.replaceChildren(svg);

  document.getElementById('legenda-causas').replaceChildren(
    ...CAUSAS_ORDEM.map((c) => {
      const refC = visao.periodos.referencia.causas[c.chave];
      const recC = visao.periodos.recente.causas[c.chave];
      return el('li', { className: 'legend-item' }, [
        el('span', { className: 'legend-swatch', style: `background:${c.cor}` }),
        el('span', { text: `${c.rotulo}: ${refC} (ref.) / ${recC} (rec.)` }),
      ]);
    }),
  );
}

function renderTimeSeriesChart(visao) {
  const container = document.getElementById('chart-serie');
  const tooltip = document.getElementById('chart-serie-tooltip');
  const isMonthly = state.serieModo === 'mensal';
  const points = isMonthly ? visao.serie_mensal : visao.serie_anual;
  const maxVal = Math.max(1, ...points.map((p) => p.taxa_quedas_por_100_dias_servico || 0));
  const yMax = Math.ceil(maxVal * 1.15);

  const w = 1040;
  const h = 260;
  const pad = { top: 24, right: 24, bottom: 44, left: 48 };
  const plotW = w - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;

  const svg = svgEl('svg', { viewBox: `0 0 ${w} ${h}`, class: 'chart-svg', role: 'img', 'aria-label': `Série histórica ${state.serieModo}` });

  for (let step = 0; step <= 4; step++) {
    const val = (yMax / 4) * step;
    const y = pad.top + plotH - (val / yMax) * plotH;
    svg.append(svgEl('line', { x1: pad.left, y1: y, x2: w - pad.right, y2: y, stroke: '#e2e8f0' }));
    svg.append(svgEl('text', { x: pad.left - 8, y: y + 4, 'text-anchor': 'end', fill: '#526375', 'font-size': 11 }, [val.toFixed(0)]));
  }

  let segment = [];
  const flushSegment = () => {
    if (segment.length > 1) {
      svg.append(svgEl('polyline', {
        fill: 'none',
        stroke: '#005a8d',
        'stroke-width': 2.2,
        points: segment.map((pt) => `${pt.x},${pt.y}`).join(' '),
      }));
    }
    segment = [];
  };

  points.forEach((pt, idx) => {
    const x = pad.left + (points.length === 1 ? plotW / 2 : (idx / (points.length - 1)) * plotW);
    const rate = pt.taxa_quedas_por_100_dias_servico;
    const label = isMonthly ? pt.mes : String(pt.ano);
    if (rate === null || rate === undefined) {
      flushSegment();
    } else {
      const y = pad.top + plotH - (rate / yMax) * plotH;
      segment.push({ x, y });
      const circle = svgEl('circle', {
        cx: x,
        cy: y,
        r: isMonthly ? (pt.parcial ? 4.5 : 3.2) : 5,
        fill: pt.parcial ? '#d55e00' : '#005a8d',
        stroke: '#ffffff',
        'stroke-width': 1.2,
        tabindex: 0,
        role: 'button',
        'aria-label': `${label}${pt.parcial ? ' (parcial até 18/11)' : ''}: ${pt.episodios} episódios em ${pt.dias_servico_observados} dias (${formatarNumero(rate, 2)} por 100 dias)`,
      });
      const showInfo = () => {
        tooltip.textContent = `${label}${pt.parcial ? ' (parcial até 18/11/2026)' : ''}: ${pt.episodios} episódios / ${formatarNumero(pt.dias_servico_observados, 0)} dias observados = ${formatarNumero(rate, 2)} por 100 dias.`;
      };
      circle.addEventListener('mouseenter', showInfo);
      circle.addEventListener('focus', showInfo);
      circle.addEventListener('click', showInfo);
      svg.append(circle);
    }

    if (!isMonthly || pt.mes.endsWith('-01') || idx === points.length - 1) {
      const textLabel = isMonthly ? pt.mes.slice(0, 4) : `${pt.ano}${pt.parcial ? '*' : ''}`;
      svg.append(svgEl('text', { x, y: h - 14, 'text-anchor': 'middle', fill: '#3b4b5c', 'font-size': 11 }, [textLabel]));
    }
  });
  flushSegment();
  container.replaceChildren(svg);
}

function renderAttacksAndSensitivity(pacote, visao) {
  const ref = visao.periodos.referencia;
  const rec = visao.periodos.recente;
  const fracaoRec = rec.fracao_ia_confirmada_entre_ataques_com_impacto;
  const semInfoRec = rec.ia_em_ataques_confirmados.sem_evidencia_suficiente;

  document.getElementById('quadro-ataques-ia').replaceChildren(
    el('div', { className: 'mini-metrics' }, [
      el('div', { className: 'mini-box' }, [
        el('span', { className: 'kpi-sub', text: 'Ataques diretos confirmados' }),
        el('strong', { className: 'num', text: `${ref.ataques_diretos_confirmados} (ref.) · ${rec.ataques_diretos_confirmados} (rec.)` }),
      ]),
      el('div', { className: 'mini-box' }, [
        el('span', { className: 'kpi-sub', text: 'Agravamento em falha operacional' }),
        el('strong', { className: 'num', text: `${ref.ataques_agravantes_confirmados} (ref.) · ${rec.ataques_agravantes_confirmados} (rec.)` }),
      ]),
      el('div', { className: 'mini-box' }, [
        el('span', { className: 'kpi-sub', text: 'Ataques suspeitos (separados)' }),
        el('strong', { className: 'num', text: `${ref.ataques_suspeitos} (ref.) · ${rec.ataques_suspeitos} (rec.)` }),
      ]),
      el('div', { className: 'mini-box' }, [
        el('span', { className: 'kpi-sub', text: 'Fração IA entre ataques (Q3)' }),
        el('strong', { className: 'num', text: fracaoRec === null ? 'Não calculável' : formatarPercentual(fracaoRec * 100) }),
      ]),
    ]),
    el('div', { className: 'empty-explain' }, [
      el('p', {
        text: `Q3 (IA ofensiva com impacto): ${rec.ia_ofensiva_confirmada_com_impacto} casos comprovados e ${semInfoRec} sem evidência suficiente entre os ${rec.ataques_com_impacto_confirmado} ataques com impacto da janela recente. Na referência, sem ataques confirmados, a fração é Não calculável.`,
      }),
      el('p', {
        text: 'Q4 (chance de sucesso): Não calculável — os históricos públicos não registram o total de tentativas de ataque (inclusive bloqueadas), com e sem IA.',
      }),
    ]),
  );

  const tbody = document.querySelector('#tabela-sensibilidade tbody');
  tbody.replaceChildren(
    ...pacote.dados.opcoes.cenarios.map((cen) => {
      const v = selecionarVisao(pacote, cen, state.provedor);
      const r = v.periodos.referencia;
      const c = v.periodos.recente;
      const nome = cen === 'sensibilidade_discord'
        ? 'Sensibilidade Discord (hipótese)'
        : cen === 'amplo'
          ? 'Amplo'
          : 'Principal';
      return el('tr', {}, [
        el('td', { text: nome }),
        el('td', { className: 'num', text: String(r.episodios) }),
        el('td', { className: 'num', text: formatarNumero(r.taxa_quedas_por_100_dias_servico, 2) }),
        el('td', { className: 'num', text: String(c.episodios) }),
        el('td', { className: 'num', text: formatarNumero(c.taxa_quedas_por_100_dias_servico, 2) }),
        el('td', { className: 'num', text: fmtSignedPercent(v.variacoes_percentuais.taxa_quedas_por_100_dias_servico) }),
      ]);
    }),
  );
}

function getFilteredEpisodes(visao) {
  const filtrados = filtrarTabela(visao.incidentes, {
    causa: state.causa || undefined,
    impacto: state.impacto || undefined,
    janela: state.janela || undefined,
    busca: state.busca,
  });
  return [...filtrados].sort((a, b) => b.data.localeCompare(a.data) || a.provedor.localeCompare(b.provedor));
}

function openEpisodeDialog(ep, triggerBtn) {
  state.ultimoBotaoDetalhe = triggerBtn;
  const dialog = document.getElementById('dialog-episodio');
  document.getElementById('dialog-titulo').textContent = ep.titulo_original || ep.id_episodio;
  document.getElementById('dialog-subtitulo').textContent = `${ep.provedor} · ${formatarData(ep.data)} · ${ep.id_episodio}`;

  const dataNota = ep.criterio_data === 'primeira_publicacao_utc_como_aproximacao' || !ep.inicio_utc
    ? 'Dia da primeira publicação; início real não detalhado'
    : `${ep.criterio_data} (início UTC registrado)`;

  const detalhes = el('dl', { className: 'detail-grid' }, [
    ['Serviço(s)', ep.servico],
    ['Critério da data', dataNota],
    ['Início UTC', formatUtcTimestamp(ep.inicio_utc)],
    ['Primeira publicação UTC', formatUtcTimestamp(ep.primeira_publicacao_utc)],
    ['Data no índice', ep.data_indice ? formatarData(ep.data_indice) : 'Não informada'],
    ['Impacto / Causa / Vínculo', `${ep.impacto} · ${ep.causa} · ${VINCULO_ROTULOS[ep.vinculo_ataque] || ep.vinculo_ataque}`],
    ['IDs originais', (ep.ids_originais || []).join(', ')],
    ['Decisão de consolidação', ep.decisao_consolidacao],
  ].map(([k, v]) => el('div', { className: 'detail-item' }, [el('dt', { text: k }), el('dd', { text: v })])));

  const origens = el('ul', { className: 'plain-list' }, (ep.registros_origem || []).map((orig) =>
    el('li', {
      text: `${orig.responsavel} (${orig.arquivo}) · ID ${orig.id_episodio} · consultado em ${formatUtcTimestamp(orig.consultado_em)}`,
    }),
  ));

  const links = el('ul', { className: 'plain-list' }, (ep.urls_evidencia || []).map((url) =>
    el('li', {}, [el('a', { href: url, target: '_blank', rel: 'noopener noreferrer', text: url })]),
  ));

  document.getElementById('dialog-corpo').replaceChildren(
    detalhes,
    el('h3', { text: 'Justificativa da revisão' }),
    el('p', { className: 'prose-block', text: ep.justificativa }),
    el('h3', { text: 'Registros de origem' }),
    origens,
    el('h3', { text: 'Fontes oficiais consultadas' }),
    links,
  );

  dialog.showModal();
}

function renderEpisodesTable(visao, conteudo) {
  const filtrados = getFilteredEpisodes(visao);
  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / PAGE_SIZE));
  if (state.pagina > totalPaginas) state.pagina = totalPaginas;

  const inicio = (state.pagina - 1) * PAGE_SIZE;
  const paginaAtual = filtrados.slice(inicio, inicio + PAGE_SIZE);

  document.getElementById('resumo-tabela').textContent =
    `Exibindo ${paginaAtual.length} de ${filtrados.length} episódios filtrados (${visao.incidentes.length} na visão ${state.cenario}|${state.provedor}).`;

  const tbody = document.querySelector('#tabela-episodios tbody');
  const emptyBox = document.getElementById('vazio-tabela');
  emptyBox.hidden = filtrados.length > 0;

  tbody.replaceChildren(
    ...paginaAtual.map((ep) => {
      const btn = el('button', { type: 'button', className: 'btn btn-secondary btn-small', text: 'Ver fontes' });
      btn.addEventListener('click', () => openEpisodeDialog(ep, btn));
      return el('tr', {}, [
        el('td', { className: 'num', text: formatarData(ep.data) }),
        el('td', { text: ep.provedor }),
        el('td', { text: ep.servico }),
        el('td', {}, [el('span', { className: `pill ${ep.impacto === 'critical' ? 'pill-critical' : ''}`, text: ep.impacto })]),
        el('td', {}, [el('span', { className: `pill pill-${ep.causa}`, text: conteudo.rotulos[ep.causa] || ep.causa })]),
        el('td', { text: VINCULO_ROTULOS[ep.vinculo_ataque] || ep.vinculo_ataque }),
        el('td', { text: conteudo.rotulos[ep.ia_ofensiva] || ep.ia_ofensiva }),
        el('td', {}, [btn]),
      ]);
    }),
  );

  const pag = document.getElementById('paginacao-tabela');
  const prevBtn = el('button', { type: 'button', className: 'btn btn-secondary btn-small', text: 'Anterior', disabled: state.pagina <= 1 ? 'disabled' : null });
  const nextBtn = el('button', { type: 'button', className: 'btn btn-secondary btn-small', text: 'Próxima', disabled: state.pagina >= totalPaginas ? 'disabled' : null });
  prevBtn.addEventListener('click', () => { state.pagina -= 1; renderEpisodesTable(visao, conteudo); });
  nextBtn.addEventListener('click', () => { state.pagina += 1; renderEpisodesTable(visao, conteudo); });
  pag.replaceChildren(prevBtn, el('span', { className: 'panel-note num', text: `Página ${state.pagina} de ${totalPaginas}` }), nextBtn);
}

function renderAcademicSections(pacote) {
  const { conteudo, proveniencia_sha256: hashes } = pacote.dados;

  document.getElementById('metodo-grid').replaceChildren(
    ...conteudo.classificacao_pesquisa.map((item) =>
      el('article', { className: 'method-card' }, [
        el('h3', { text: `${item.categoria}: ${item.classificacao}` }),
        el('p', { className: 'panel-note', text: item.justificativa }),
      ]),
    ),
  );

  document.getElementById('ameacas-lista').replaceChildren(
    ...conteudo.ameacas_validade.map((a) =>
      el('article', { className: 'mini-box' }, [
        el('h3', { text: `Validade de ${a.tipo}` }),
        el('p', { text: `Ameaça: ${a.ameaca}` }),
        el('p', { text: `Tratamento: ${a.tratamento}` }),
      ]),
    ),
  );

  document.getElementById('escalas-etica').replaceChildren(
    el('ul', { className: 'plain-list' }, conteudo.escalas_metricas.map((m) =>
      el('li', { text: `${m.metrica} (${m.escala}): ${m.analise}` }),
    )),
    el('p', { className: 'prose-block', text: conteudo.etica }),
  );

  document.getElementById('relevancia-lista').replaceChildren(
    ...conteudo.relevancia_softwares.map((r) =>
      el('article', { className: 'scale-card' }, [
        el('h3', { text: r.provedor }),
        el('p', { className: 'gqm-value', text: r.indicador }),
        el('p', { className: 'panel-note', text: `${r.referencia} (acesso em ${formatarData(r.acesso)})` }),
        el('p', { className: 'panel-note', text: r.limite }),
        el('a', { href: r.fonte, target: '_blank', rel: 'noopener noreferrer', text: 'Abrir fonte oficial' }),
      ]),
    ),
  );
  document.getElementById('impacto-pratico').textContent = conteudo.impacto_pratico;

  document.getElementById('reaproveitamento-lista').replaceChildren(
    ...conteudo.reaproveitamento.map((r) =>
      el('article', { className: 'mini-box' }, [
        el('h3', { text: `${r.origem} — ${r.pratica}` }),
        el('p', { text: `${r.aplicacao_aqui} (${r.tipo}.)` }),
      ]),
    ),
  );

  document.getElementById('lista-hashes').replaceChildren(
    ...Object.entries(hashes).map(([arq, sha]) =>
      el('li', { className: 'mono', text: `${arq}: ${sha}` }),
    ),
  );
}

function renderCurrentView() {
  const { pacote } = state;
  const visao = selecionarVisao(pacote, state.cenario, state.provedor);
  const { conteudo } = pacote.dados;
  document.getElementById('estado-visao').textContent =
    `Visão ativa: ${state.cenario}|${state.provedor} · ${visao.episodios_na_serie_completa} episódios`;
  document.getElementById('subtitulo-visao').textContent =
    `${CENARIO_ROTULOS[state.cenario] || state.cenario} · Provedor: ${state.provedor}`;

  renderKpiCards(visao, conteudo);
  renderGqmQuestions(visao, conteudo);
  renderProvidersChart(pacote);
  renderCausesChart(visao);
  renderTimeSeriesChart(visao);
  renderAttacksAndSensitivity(pacote, visao);
  renderEpisodesTable(visao, conteudo);
}

function bindEvents() {
  document.getElementById('filtro-cenario').addEventListener('change', (e) => {
    state.cenario = e.target.value;
    state.pagina = 1;
    renderCurrentView();
  });

  document.getElementById('filtro-provedor').addEventListener('change', (e) => {
    state.provedor = e.target.value;
    state.pagina = 1;
    renderCurrentView();
  });

  document.querySelectorAll('[data-causas-modo]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.causasModo = btn.dataset.causasModo;
      document.querySelectorAll('[data-causas-modo]').forEach((b) => {
        const ativo = b === btn;
        b.classList.toggle('is-active', ativo);
        b.setAttribute('aria-pressed', String(ativo));
      });
      renderCausesChart(selecionarVisao(state.pacote, state.cenario, state.provedor));
    });
  });

  document.querySelectorAll('[data-serie-modo]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.serieModo = btn.dataset.serieModo;
      document.querySelectorAll('[data-serie-modo]').forEach((b) => {
        const ativo = b === btn;
        b.classList.toggle('is-active', ativo);
        b.setAttribute('aria-pressed', String(ativo));
      });
      renderTimeSeriesChart(selecionarVisao(state.pacote, state.cenario, state.provedor));
    });
  });

  const bindTableFilter = (id, key, eventName) => {
    document.getElementById(id).addEventListener(eventName, (e) => {
      state[key] = e.target.value;
      state.pagina = 1;
      renderEpisodesTable(selecionarVisao(state.pacote, state.cenario, state.provedor), state.pacote.dados.conteudo);
    });
  };
  bindTableFilter('busca-tabela', 'busca', 'input');
  bindTableFilter('filtro-causa', 'causa', 'change');
  bindTableFilter('filtro-impacto', 'impacto', 'change');
  bindTableFilter('filtro-janela', 'janela', 'change');

  document.getElementById('btn-exportar-json').addEventListener('click', () => {
    const visao = selecionarVisao(state.pacote, state.cenario, state.provedor);
    const filtrados = getFilteredEpisodes(visao);
    baixarJson(filtrados, `incidentes-${state.cenario}-${state.provedor.toLowerCase().replace(/\s+/g, '-')}.json`);
  });

  const dialog = document.getElementById('dialog-episodio');
  document.getElementById('btn-fechar-dialog').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => state.ultimoBotaoDetalhe?.focus());
}

async function init() {
  setBanner('Carregando dados do estudo…');
  try {
    const pacote = await carregarDashboard('../dados/dashboard/');
    state.pacote = pacote;
    populateGlobalFilters(pacote);
    renderGlobalSynthesis(pacote);
    renderAcademicSections(pacote);
    bindEvents();
    renderCurrentView();
    setBanner('');
    document.getElementById('app-conteudo').hidden = false;
  } catch (err) {
    console.error(err);
    document.getElementById('app-conteudo').hidden = true;
    document.getElementById('estado-visao').textContent = 'Erro ao carregar dados';
    setBanner('Não foi possível carregar os arquivos locais do dashboard. Verifique o caminho dos dados e tente novamente.', true);
  }
}

init();
