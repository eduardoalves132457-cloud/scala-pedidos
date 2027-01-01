import test from 'node:test';
import assert from 'node:assert/strict';
import { conversar, MODELOS } from '../ia.js';
import { emFrases } from '../voz.js';
const ok = (parts) => ({ ok: true, status: 200, json: async () => ({ candidates: [{ content: { role: 'model', parts } }] }) });
const falha = (status, error = {}) => ({ ok: false, status, json: async () => ({ error }) });
function rede(...respostas) { const pedidos = []; const f = async (url, o) => { pedidos.push({ url, corpo: o.body && JSON.parse(o.body), headers: o.headers }); const r = respostas.shift(); if (r instanceof Error) throw r; return r; }; f.pedidos = pedidos; return f; }
const base = { chave: 'K', sistema: 's', historico: [{ de: 'eu', texto: 'oi' }], executar: async () => ({}) };

test('resposta simples, sem mostrar o raciocínio; chave vai no cabeçalho e não na URL', async () => {
  const f = rede(ok([{ text: 'penso', thought: true }, { text: 'Olá' }]));
  assert.equal(await conversar({ ...base, fetchFn: f }), 'Olá'); assert.equal(f.pedidos[0].headers['x-goog-api-key'], 'K'); assert.ok(!f.pedidos[0].url.includes('K'));
});
test('usa a ferramenta e devolve id e assinatura intactos', async () => {
  const parte = { functionCall: { id: 'c1', name: 'guardar_nota', args: { texto: 'x' } }, thoughtSignature: 'ABC' }, feitos = [];
  const f = rede(ok([parte]), ok([{ text: 'Guardei' }]));
  await conversar({ ...base, fetchFn: f, executar: async (n, a) => { feitos.push([n, a]); return 1; } });
  assert.deepEqual(feitos, [['guardar_nota', { texto: 'x' }]]);
  const c = f.pedidos[1].corpo.contents; assert.deepEqual(c[1].parts[0], parte); assert.deepEqual(c[2].parts[0].functionResponse, { id: 'c1', name: 'guardar_nota', response: { resultado: 1 } });
});
test('erro da ferramenta volta para a IA em vez de derrubar', async () => {
  const f = rede(ok([{ functionCall: { name: 'x', args: {} } }]), ok([{ text: 'ok' }]));
  await conversar({ ...base, fetchFn: f, executar: async () => { throw new Error('ruim'); } });
  assert.deepEqual(f.pedidos[1].corpo.contents[2].parts[0].functionResponse.response, { erro: 'ruim' });
});
test('sem limite no primeiro modelo, tenta o segundo', async () => { const f = rede(falha(429), ok([{ text: 'oi' }])); assert.equal(await conversar({ ...base, fetchFn: f }), 'oi'); assert.ok(f.pedidos[1].url.includes(MODELOS[1])); });
test('cada problema tem seu aviso', async () => {
  const tipo = (...r) => conversar({ ...base, fetchFn: rede(...r) }).then(() => '', (e) => e.tipo);
  assert.equal(await tipo(falha(400, { details: [{ reason: 'API_KEY_INVALID' }] })), 'chave'); assert.equal(await tipo(falha(429), falha(429)), 'limite');
  assert.equal(await tipo(falha(503), falha(503)), 'indisponivel'); assert.equal(await tipo(new TypeError('x')), 'rede'); assert.equal(await tipo(ok([])), 'vazia');
});
test('para se a IA ficar em círculos', async () => { await assert.rejects(conversar({ ...base, fetchFn: async () => ok([{ functionCall: { name: 'x' } }]) }), { tipo: 'voltas' }); });
test('histórico começa sempre pela pessoa', async () => { const f = rede(ok([{ text: 'a' }])); await conversar({ ...base, fetchFn: f, historico: [{ de: 'assistente', texto: 'z' }, { de: 'eu', texto: 'oi' }] }); assert.equal(f.pedidos[0].corpo.contents[0].role, 'user'); });
test('fala sem links nem símbolos', () => assert.deepEqual(emFrases('**Oi!** Veja https://x.com/a\n- Tudo bem?'), ['Oi!', 'Veja', '- Tudo bem?']));
