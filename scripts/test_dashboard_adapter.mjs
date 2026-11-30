import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { selecionarVisao, filtrarTabela, formatarNumero, formatarPercentual, formatarData } from './dashboard-adapter.mjs';

const base=new URL('../dados/dashboard/',import.meta.url);
const read=async name=>JSON.parse(await readFile(new URL(name,base),'utf8'));
const pacote={dados:await read('dashboard.json'),incidentes:await read('incidentes.json'),sensibilidade:await read('incidentes-sensibilidade.json')};
assert.equal(formatarNumero(null),'Não calculável');
assert.equal(formatarNumero(0),'0');
assert.equal(formatarPercentual(null),'Não calculável');
assert.equal(formatarData('2023-11-18'),'18/11/2023');
for(const c of pacote.dados.opcoes.cenarios) for(const p of pacote.dados.opcoes.provedores){
  const v=selecionarVisao(pacote,c,p);
  assert.equal(v.incidentes.length,v.ids_episodios.length);
  if(p!=='Todos') assert.ok(v.incidentes.every(r=>r.provedor===p));
  const recentes=filtrarTabela(v.incidentes,{janela:'recente'});
  assert.equal(recentes.length,v.periodos.recente.episodios);
  assert.equal(filtrarTabela(v.incidentes,{causa:'ataque_confirmado'}).length,v.incidentes.filter(r=>r.causa==='ataque_confirmado').length);
}
assert.throws(()=>selecionarVisao(pacote,'invalido','Todos'));
console.log('Adaptador validado: null/zero, UTC, 12 visões e filtros coerentes.');
