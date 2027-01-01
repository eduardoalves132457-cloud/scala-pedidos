import test from 'node:test';
import assert from 'node:assert/strict';
import { criarDados, dataValida, linkGoogleAgenda, linkGmail } from '../dados.js';
const memoria = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), m }; };

test('recusa datas que não existem', () => {
  assert.ok(dataValida('2027-02-28T09:00'));
  for (const d of ['2027-02-31T09:00', '2027-13-01T09:00', '2027-01-01', '', null]) assert.ok(!dataValida(d));
});
test('os dados sobrevivem ao fechar e abrir', () => {
  const a = memoria(); const d = criarDados(a); d.criarTarefa('Pagar a luz', '2027-01-05'); d.criarNota('Senha do portão é com o João');
  const e = criarDados(a); assert.equal(e.tarefas[0].texto, 'Pagar a luz'); assert.equal(e.notas.length, 1);
});
test('armazenamento estragado não trava o app', () => {
  const a = memoria(); a.setItem('assistente.dados.v1', '{quebrado'); assert.deepEqual(criarDados(a).tarefas, []);
});
test('compromisso: uma hora por padrão, fim antes do início é recusado, lista em ordem', () => {
  const d = criarDados(memoria());
  d.criarCompromisso({ titulo: 'B', inicio: '2027-01-02T23:30' }); d.criarCompromisso({ titulo: 'A', inicio: '2027-01-02T08:00' });
  assert.deepEqual(d.compromissos.map((c) => c.titulo), ['A', 'B']); assert.equal(d.compromissos[1].fim, '2027-01-03T00:30');
  assert.throws(() => d.criarCompromisso({ titulo: 'X', inicio: '2027-01-02T10:00', fim: '2027-01-02T09:00' }));
});
test('montar compromisso não salva nada', () => { const d = criarDados(memoria()); d.montarCompromisso({ titulo: 'X', inicio: '2027-01-02T10:00' }); assert.equal(d.compromissos.length, 0); });
test('aviso sai uma vez só, até 10 minutos antes', () => {
  const d = criarDados(memoria()); const c = d.criarCompromisso({ titulo: 'Dentista', inicio: '2027-01-02T10:00' });
  assert.equal(d.avisosPendentes(new Date('2027-01-02T09:40')).length, 0); assert.equal(d.avisosPendentes(new Date('2027-01-02T09:51')).length, 1);
  d.marcarAvisado(c.id); assert.equal(d.avisosPendentes(new Date('2027-01-02T09:51')).length, 0);
});
test('apagar tem volta', () => { const d = criarDados(memoria()); const t = d.criarTarefa('a'); d.criarTarefa('b'); d.remover('tarefas', t.id).desfazer(); assert.deepEqual(d.tarefas.map((x) => x.texto), ['a', 'b']); });
test('cópia não leva a chave e restaura tudo', () => {
  const d = criarDados(memoria()); d.mudarConfig({ chave: 'SEGREDO' }); d.criarNota('oi'); const copia = d.exportar();
  assert.ok(!copia.includes('SEGREDO')); const e = criarDados(memoria()); e.importar(copia); assert.equal(e.notas[0].texto, 'oi');
  assert.throws(() => e.importar('{}')); assert.throws(() => e.importar('x')); assert.equal(e.notas.length, 1);
});
test('busca de notas ignora acento', () => { const d = criarDados(memoria()); d.criarNota('Reunião na Padaria'); assert.equal(d.buscarNotas('reuniao padaria').length, 1); });
test('links levam o conteúdo certo', () => {
  const u = new URL(linkGoogleAgenda({ titulo: 'Médico & exame', inicio: '2027-01-02T10:00', fim: '2027-01-02T11:00' }));
  assert.equal(u.searchParams.get('dates'), '20270102T100000/20270102T110000'); assert.equal(u.searchParams.get('text'), 'Médico & exame');
  assert.equal(new URL(linkGmail({ corpo: 'a & b\nc' })).searchParams.get('body'), 'a & b\nc');
});
