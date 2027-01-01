import { criarDados, paraTexto, linkGoogleAgenda, linkGmail, linkBusca } from './dados.js';
import { conversar, consultarWikipedia, instrucoes, testarChave } from './ia.js';
import { desenhar, animar } from './boneco.js';
import * as voz from './voz.js';

const $ = (s) => document.querySelector(s);
const el = (tag, props = {}, ...filhos) => { const e = Object.assign(document.createElement(tag), props); e.append(...filhos); return e; };
const dados = criarDados(localStorage, () => queueMicrotask(desenharTudo));
let ocupado = null;   // AbortController enquanto a IA responde
let escuta = null;    // escuta do microfone em andamento
let emVoz = false;    // conversa por voz: responde falando e volta a ouvir
let volta = 0;        // muda a cada "parar", para respostas antigas não reabrirem o microfone

// ---------- Formatos ----------
const dia = (t) => new Date(t).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', ...(new Date(t).getFullYear() === new Date().getFullYear() ? {} : { year: 'numeric' }) });
const hora = (t) => t.slice(11);
function periodo(c) { return c.inicio.slice(0, 10) === c.fim.slice(0, 10) ? `${hora(c.inicio)} às ${hora(c.fim)}` : `${hora(c.inicio)} até ${dia(c.fim)}, ${hora(c.fim)}`; }
const externo = (texto, href, classe = '') => el('a', { className: `botao ${classe}`, href, target: '_blank', rel: 'noopener noreferrer', textContent: texto });
const botao = (texto, aoTocar, className = 'segundo') => el('button', { type: 'button', textContent: texto, onclick: aoTocar, className });

let tempoAviso;
function avisar(texto, desfazer) {
  const a = $('#aviso'), b = a.querySelector('button');
  a.querySelector('span').textContent = texto;
  b.hidden = !desfazer; b.onclick = () => { desfazer(); a.hidden = true; };
  a.hidden = false; clearTimeout(tempoAviso); tempoAviso = setTimeout(() => { a.hidden = true; }, 7000);
}
function remover(lista, id, texto) { const r = dados.remover(lista, id); if (r) avisar(texto, r.desfazer); }

// ---------- Boneco ----------
const vida = animar($('#boneco'));
const FALAS = { parado: 'Toque em mim para falar', ouvindo: 'Estou ouvindo', pensando: 'Pensando', falando: 'Toque em mim para parar' };
function estado(e, texto) {
  if (e !== 'parado') vida.acordar();
  $('#boneco').dataset.estado = e;
  $('#boneco').setAttribute('aria-label', e === 'parado' ? 'Falar com o assistente' : 'Parar');
  $('#estado').textContent = texto || (e === 'parado' && !voz.podeOuvir ? 'Use o microfone do teclado para falar comigo' : FALAS[e]);
}
function parar() { volta++; emVoz = false; escuta?.cancelar(); escuta = null; ocupado?.abort(); voz.calar(); estado('parado'); }

async function ouvirUmaVez() {
  const minha = volta;
  estado('ouvindo');
  try {
    escuta = voz.ouvir((t) => { if (minha === volta) estado('ouvindo', t); });
    const t = await escuta.fim;
    if (minha !== volta) return;
    escuta = null;
    if (!t) { emVoz = false; estado('parado', 'Não ouvi nada. Toque em mim para tentar de novo'); return; }
    await enviar(t);
  } catch (e) { if (minha === volta) { escuta = null; emVoz = false; estado('parado', e.message); } }
}

// ---------- Conversa ----------
function pedirChave() { irPara('conversa'); $('#chave')?.focus(); avisar('Ligue a inteligência artificial para conversar.'); }
async function enviar(texto) {
  texto = texto.trim();
  if (!texto || ocupado) return;
  if (!dados.config.chave) return pedirChave();
  const minha = volta, controle = ocupado = new AbortController(), cartoes = [];
  dados.adicionarMensagem({ de: 'eu', texto });
  estado('pensando');
  let resposta = '', falhou = false;
  try {
    resposta = await conversar({
      chave: dados.config.chave, sistema: instrucoes(dados.config.nome), historico: dados.conversa.filter((m) => !m.falhou),
      executar: (n, a) => { if (controle.signal.aborted) throw new Error('Interrompido.'); return executar(n, a, cartoes); }, sinal: controle.signal,
    });
  } catch (e) { falhou = true; resposta = controle.signal.aborted ? 'Parei.' : e.message; } finally { if (ocupado === controle) ocupado = null; }
  dados.adicionarMensagem({ de: 'assistente', texto: resposta, cartoes, falhou });
  if (falhou && !controle.signal.aborted) vida.gesto('triste');
  else if (cartoes.some((c) => c.tipo === 'feito' || c.tipo === 'concluida')) vida.gesto('feliz');
  if (minha !== volta) return;
  if ((emVoz || dados.config.lerEscritas) && voz.podeFalar) { estado('falando'); await voz.falar(resposta, dados.config); }
  if (minha !== volta) return;
  if (emVoz && !falhou) return ouvirUmaVez();
  emVoz = false; estado('parado');
}

// O que a IA pode fazer. Agenda e e-mail só viram cartão: quem confirma é a pessoa.
async function executar(nome, a, cartoes) {
  switch (nome) {
    case 'adicionar_tarefa': { const t = dados.criarTarefa(a.texto, a.prazo); cartoes.push({ tipo: 'feito', lista: 'tarefas', id: t.id, titulo: 'Tarefa adicionada', texto: t.texto }); return t; }
    case 'listar_tarefas': return dados.tarefas;
    case 'concluir_tarefa': { const t = dados.marcarTarefa(a.id, true); cartoes.push({ tipo: 'concluida', id: t.id, titulo: 'Tarefa concluída', texto: t.texto }); return t; }
    case 'guardar_nota': { const n = dados.criarNota(a.texto); cartoes.push({ tipo: 'feito', lista: 'notas', id: n.id, titulo: 'Nota guardada', texto: n.texto }); return n; }
    case 'buscar_notas': return dados.buscarNotas(a.termo);
    case 'propor_compromisso': { const c = dados.montarCompromisso(a); cartoes.push({ tipo: 'compromisso', c, salvo: '' }); return { situacao: 'aguardando a pessoa tocar em Salvar', ...c }; }
    case 'listar_compromissos': return dados.compromissosEntre(a.de, a.ate);
    case 'rascunhar_email': { const e = { para: a.para || '', assunto: a.assunto || '', corpo: a.corpo || '' }; cartoes.push({ tipo: 'email', e }); return { situacao: 'rascunho mostrado, não enviado' }; }
    case 'consultar_wikipedia': { const p = await consultarWikipedia(a.termo); cartoes.push({ tipo: 'fontes', links: p.map(({ titulo, link }) => ({ titulo, link })) }); return p; }
    case 'preparar_busca': cartoes.push({ tipo: 'busca', q: a.consulta }); return { situacao: 'botão de busca mostrado; você não vê o resultado' };
    default: throw new Error('Ferramenta desconhecida.');
  }
}

function cartao(k) {
  const caixa = (titulo, detalhe, ...acoes) => el('div', { className: 'cartao' }, el('strong', { textContent: titulo }), el('p', { textContent: detalhe }), el('div', { className: 'botoes' }, ...acoes));
  if (k.tipo === 'feito') {
    const existe = dados[k.lista].some((i) => i.id === k.id);
    return caixa(existe ? k.titulo : 'Desfeito', k.texto, ...(existe ? [botao('Desfazer', () => dados.remover(k.lista, k.id))] : []));
  }
  if (k.tipo === 'concluida') {
    const feita = dados.tarefas.find((t) => t.id === k.id)?.feita;
    return caixa(feita ? k.titulo : 'Tarefa em aberto', k.texto, ...(feita ? [botao('Desfazer', () => dados.marcarTarefa(k.id, false))] : []));
  }
  if (k.tipo === 'compromisso') {
    const salvo = k.salvo && dados.compromissos.some((c) => c.id === k.salvo);
    return caixa(k.c.titulo, `${dia(k.c.inicio)}, ${periodo(k.c)}${k.c.local ? `\n${k.c.local}` : ''}${salvo ? '\nSalvo na agenda.' : ''}`,
      ...(salvo ? [] : [botao('Salvar na agenda', () => { k.salvo = dados.criarCompromisso(k.c).id; dados.salvar(); vida.gesto('feliz'); }, '')]), externo('Pôr no Google Agenda', linkGoogleAgenda(k.c), 'segundo'));
  }
  if (k.tipo === 'email') return caixa(k.e.assunto || 'E-mail', k.e.corpo, externo('Abrir no Gmail', linkGmail(k.e)));
  if (k.tipo === 'busca') return caixa('Busca no Google', k.q, externo('Ver resultados', linkBusca(k.q)));
  if (k.tipo === 'fontes') return caixa('Fontes na Wikipédia', k.links.length ? '' : 'Nada encontrado.', ...k.links.filter((l) => l.link?.startsWith('https://')).map((l) => externo(l.titulo, l.link, 'segundo')));
  return '';
}

function desenharInicio() {
  const i = $('#inicio'), semChave = !dados.config.chave, modo = semChave ? 'chave' : 'pronto';
  i.classList.toggle('sem-chave', semChave);
  if (i.dataset.modo === modo) return; // não apaga o que está sendo digitado
  i.dataset.modo = modo;
  if (!semChave) {
    i.replaceChildren(el('div', { className: 'sugestoes' }, ...['O que eu tenho para fazer hoje?', 'Me lembre de pagar a luz amanhã às 9h', 'Anote uma ideia para mim', 'Escreva um e-mail pedindo um orçamento'].map((t) => botao(t, () => enviar(t), ''))));
    return;
  }
  const campo = el('input', { id: 'chave', required: true, autocomplete: 'off', spellcheck: false, type: 'password' }), b = el('button', { textContent: 'Ligar o assistente' });
  const f = el('form', {}, el('label', {}, 'Sua chave', campo), b);
  f.onsubmit = async (ev) => {
    ev.preventDefault(); b.disabled = true; b.textContent = 'Conferindo';
    try { await testarChave(campo.value.trim()); dados.mudarConfig({ chave: campo.value.trim() }); avisar('Assistente ligado.'); } catch (e) { avisar(e.message); b.disabled = false; b.textContent = 'Ligar o assistente'; }
  };
  i.replaceChildren(el('h2', { textContent: 'Falta ligar a inteligência artificial' }),
    el('ol', {}, el('li', {}, 'Abra o ', el('a', { href: 'https://aistudio.google.com/apikey', target: '_blank', rel: 'noopener noreferrer', textContent: 'Google AI Studio' }), ' e entre com sua conta Google.'), el('li', { textContent: 'Crie uma chave de API e copie. Não ative faturamento: assim ela continua grátis.' }), el('li', { textContent: 'Volte aqui e cole.' })), f,
    el('p', { className: 'ajuda', textContent: 'A chave fica só neste aparelho. Não mostre para ninguém. Agenda, tarefas e notas já funcionam sem ela.' }));
}

function desenharConversa() {
  const ol = $('#mensagens');
  document.body.classList.toggle('tem-conversa', dados.conversa.length > 0);
  ol.replaceChildren(...dados.conversa.map((m) => el('li', { className: `${m.de}${m.falhou && m.texto !== 'Parei.' ? ' erro' : ''}` }, el('p', { textContent: m.texto }), ...(m.cartoes || []).map(cartao))));
  if (ol.dataset.total !== String(dados.conversa.length)) ol.scrollTop = ol.scrollHeight;
  ol.dataset.total = dados.conversa.length;
}

// ---------- Painéis ----------
const vazio = (t) => el('li', { className: 'vazio', textContent: t });
function desenharPaineis() {
  const futuros = dados.compromissos.filter((c) => c.fim >= paraTexto(new Date())), linhas = [];
  let ultimo = '';
  for (const c of futuros) {
    if (c.inicio.slice(0, 10) !== ultimo) { ultimo = c.inicio.slice(0, 10); linhas.push(el('li', { className: 'dia', textContent: dia(c.inicio) })); }
    linhas.push(el('li', {}, el('div', { className: 'texto' }, c.titulo, el('span', { className: 'quando', textContent: `${periodo(c)}${c.local ? `, ${c.local}` : ''}` }), el('a', { href: linkGoogleAgenda(c), target: '_blank', rel: 'noopener noreferrer', textContent: 'Pôr no Google Agenda' })), apagar('compromissos', c, c.titulo, 'Compromisso apagado.')));
  }
  $('#lista-agenda').replaceChildren(...(linhas.length ? linhas : [vazio('Nenhum compromisso marcado.')]));
  const tarefas = [...dados.tarefas].sort((a, b) => a.feita - b.feita || (a.prazo || '9').localeCompare(b.prazo || '9'));
  $('#lista-tarefas').replaceChildren(...(tarefas.length ? tarefas.map((t) => el('li', { className: t.feita ? 'feita' : '' },
    el('input', { type: 'checkbox', checked: t.feita, ariaLabel: `Feita: ${t.texto}`, onchange: (e) => { if (e.target.checked) vida.gesto('feliz'); dados.marcarTarefa(t.id, e.target.checked); } }),
    el('div', { className: 'texto' }, t.texto, t.prazo ? el('span', { className: 'quando', textContent: `até ${dia(`${t.prazo}T00:00`)}` }) : ''), apagar('tarefas', t, t.texto, 'Tarefa apagada.'))) : [vazio('Nenhuma tarefa na lista.')]));
  $('#lista-notas').replaceChildren(...(dados.notas.length ? [...dados.notas].reverse().map((n) => el('li', {}, el('div', { className: 'texto', textContent: n.texto }), apagar('notas', n, n.texto, 'Nota apagada.'))) : [vazio('Nenhuma nota guardada.')]));
}
function apagar(lista, item, nome, aviso) { const b = botao('Apagar', () => remover(lista, item.id, aviso), 'discreto'); b.setAttribute('aria-label', `Apagar: ${nome}`); return b; }

function desenharTudo() {
  $('#nome').textContent = document.title = dados.config.nome;
  $('#hoje').textContent = dia(paraTexto(new Date()));
  desenharInicio(); desenharConversa(); desenharPaineis();
}
function irPara(aba) { document.body.dataset.aba = aba; document.querySelectorAll('[data-ir]').forEach((b) => b.toggleAttribute('aria-current', b.dataset.ir === aba)); }

// ---------- Toques ----------
$('#boneco').innerHTML = desenhar();
$('#boneco').onclick = () => {
  if ($('#boneco').dataset.estado !== 'parado') return parar();
  if (!dados.config.chave) return pedirChave();
  if (!voz.podeOuvir) return $('#campo').focus();
  emVoz = true; voz.liberarFala(); ouvirUmaVez();
};
$('#escrever').onsubmit = (e) => { e.preventDefault(); const t = $('#campo').value; if (!t.trim() || ocupado) return; if (!dados.config.chave) return enviar(t); if (escuta) parar(); voz.calar(); if (dados.config.lerEscritas) voz.liberarFala(); $('#campo').value = ''; vida.gesto(''); enviar(t); };
$('#campo').onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('#escrever').requestSubmit(); } };
$('#campo').oninput = (e) => vida.gesto(e.target.value ? 'lendo' : '');
for (const ev of ['pointerdown', 'keydown']) document.addEventListener(ev, vida.acordar);
document.querySelectorAll('[data-ir]').forEach((b) => { b.onclick = () => irPara(b.dataset.ir); });

const formulario = (id, salvar) => { $(id).onsubmit = (e) => { e.preventDefault(); try { salvar(Object.fromEntries(new FormData(e.target))); e.target.reset(); } catch (erro) { avisar(erro.message); } }; };
formulario('#nova-tarefa', (f) => dados.criarTarefa(f.texto));
formulario('#nova-nota', (f) => dados.criarNota(f.texto));
formulario('#novo-compromisso', (f) => { dados.criarCompromisso(f); $('#novo-compromisso').parentElement.open = false; avisar('Compromisso salvo.'); });

// ---------- Ajustes ----------
function preencherAjustes() {
  const c = dados.config;
  $('#c-nome').value = c.nome; $('#c-tom').value = c.tom; $('#c-velocidade').value = c.velocidade; $('#c-ler').checked = c.lerEscritas;
  const lista = voz.vozes();
  $('#c-voz').replaceChildren(...(lista.length ? lista.map((v) => new Option(v.name, v.voiceURI, false, v.voiceURI === c.voz)) : [new Option('Padrão do aparelho', '')]));
  $('#situacao-chave').textContent = c.chave ? 'Ligada neste aparelho.' : 'Desligada. Cole sua chave na tela Conversa.';
  $('#tirar-chave').hidden = !c.chave;
  $('#ligar-avisos').hidden = !('Notification' in window) || Notification.permission !== 'default';
}
$('#abrir-ajustes').onclick = () => { preencherAjustes(); $('#ajustes').showModal(); };
$('#fechar-ajustes').onclick = () => $('#ajustes').close();
$('#ajustes').onclose = () => voz.calar();
globalThis.speechSynthesis?.addEventListener?.('voiceschanged', () => { if ($('#ajustes').open) preencherAjustes(); });
$('#c-nome').onchange = (e) => dados.mudarConfig({ nome: e.target.value.trim() || 'Assistente' });
for (const [id, campo] of [['#c-tom', 'tom'], ['#c-voz', 'voz'], ['#c-velocidade', 'velocidade']]) $(id).onchange = (e) => dados.mudarConfig({ [campo]: e.target.value });
$('#c-ler').onchange = (e) => dados.mudarConfig({ lerEscritas: e.target.checked });
$('#testar-voz').onclick = () => voz.falar(`Oi, eu sou ${dados.config.nome}. É assim que eu falo.`, dados.config);
$('#tirar-chave').onclick = () => { dados.mudarConfig({ chave: '' }); $('#ajustes').close(); irPara('conversa'); };
$('#ligar-avisos').onclick = async () => { await Notification.requestPermission(); preencherAjustes(); };
$('#limpar').onclick = () => { if (confirm('Apagar toda a conversa? Agenda, tarefas e notas continuam.')) { parar(); dados.limparConversa(); $('#ajustes').close(); } };
$('#exportar').onclick = () => { const url = URL.createObjectURL(new Blob([dados.exportar()], { type: 'application/json' })); el('a', { href: url, download: `assistente-${paraTexto(new Date()).slice(0, 10)}.json` }).click(); setTimeout(() => URL.revokeObjectURL(url), 10000); };
$('#importar').onclick = () => $('#arquivo').click();
$('#arquivo').onchange = async (e) => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f || !confirm('Restaurar troca tudo o que está neste aparelho pela cópia. Continuar?')) return;
  try { dados.importar(await f.text()); $('#ajustes').close(); avisar('Cópia restaurada.'); } catch (erro) { $('#ajustes').close(); avisar(erro.message); }
};

// ---------- Avisos com o app aberto ----------
function conferirAvisos() {
  for (const c of dados.avisosPendentes()) {
    dados.marcarAvisado(c.id); avisar(`${c.titulo}, às ${hora(c.inicio)}`);
    if ('Notification' in window && Notification.permission === 'granted') navigator.serviceWorker?.ready.then((r) => r.showNotification(c.titulo, { body: `Começa às ${hora(c.inicio)}`, icon: 'icones/192.png', tag: c.id }));
  }
}
setInterval(conferirAvisos, 30000);
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (escuta || emVoz) parar(); } else { conferirAvisos(); desenharTudo(); } });

navigator.serviceWorker?.register('sw.js').catch(() => {});
navigator.storage?.persist?.();
irPara('conversa'); estado('parado'); desenharTudo(); conferirAvisos(); vida.gesto('oi');
