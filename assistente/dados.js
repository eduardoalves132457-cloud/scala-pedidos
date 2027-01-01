// Guarda tudo no próprio aparelho (localStorage). Nada aqui depende de internet ou de IA.
const CHAVE_DADOS = 'assistente.dados.v1';
const CHAVE_CONFIG = 'assistente.config.v1';
const FORMATO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

export const CONFIG_PADRAO = { nome: 'Assistente', chave: '', lerEscritas: false, voz: '', tom: 'grave', velocidade: 1 };
const vazio = () => ({ tarefas: [], notas: [], compromissos: [], conversa: [] });
const doisDigitos = (n) => String(n).padStart(2, '0');

export function paraTexto(d) {
  return `${d.getFullYear()}-${doisDigitos(d.getMonth() + 1)}-${doisDigitos(d.getDate())}T${doisDigitos(d.getHours())}:${doisDigitos(d.getMinutes())}`;
}

// Aceita só data e hora que existem de verdade (31/02 é recusado).
export function dataValida(t) {
  return typeof t === 'string' && FORMATO.test(t) && !isNaN(new Date(t)) && paraTexto(new Date(t)) === t;
}

const semAcento = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const texto = (v, max = 4000) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

function limparDados(bruto) {
  const b = bruto && typeof bruto === 'object' ? bruto : {};
  const lista = (v) => (Array.isArray(v) ? v.filter((i) => i && typeof i === 'object') : []);
  const id = (i) => texto(i.id, 60) || crypto.randomUUID();
  return {
    tarefas: lista(b.tarefas).filter((t) => texto(t.texto)).map((t) => ({ id: id(t), texto: texto(t.texto, 500), prazo: texto(t.prazo, 10), feita: !!t.feita })),
    notas: lista(b.notas).filter((n) => texto(n.texto)).map((n) => ({ id: id(n), texto: texto(n.texto), criada: texto(n.criada, 16) })),
    compromissos: lista(b.compromissos).filter((c) => texto(c.titulo) && dataValida(c.inicio) && dataValida(c.fim))
      .map((c) => ({ id: id(c), titulo: texto(c.titulo, 300), inicio: c.inicio, fim: c.fim, local: texto(c.local, 300), avisado: !!c.avisado })),
    conversa: lista(b.conversa).filter((m) => m.de === 'eu' || m.de === 'assistente')
      .map((m) => ({ de: m.de, texto: texto(m.texto, 20000), cartoes: lista(m.cartoes), falhou: !!m.falhou })).slice(-200),
  };
}

export function criarDados(armazenamento, aoMudar = () => {}) {
  const ler = (chave) => { try { return JSON.parse(armazenamento.getItem(chave)); } catch { return null; } };
  let dados = limparDados(ler(CHAVE_DADOS));
  let config = { ...CONFIG_PADRAO, ...(ler(CHAVE_CONFIG) || {}) };

  function salvar() {
    dados.conversa = dados.conversa.slice(-200);
    armazenamento.setItem(CHAVE_DADOS, JSON.stringify(dados));
    aoMudar();
  }
  const novo = (lista, item) => { const i = { id: crypto.randomUUID(), ...item }; dados[lista].push(i); salvar(); return i; };

  return {
    get tarefas() { return dados.tarefas; },
    get notas() { return dados.notas; },
    get compromissos() { return [...dados.compromissos].sort((a, b) => a.inicio.localeCompare(b.inicio)); },
    get conversa() { return dados.conversa; },
    get config() { return config; },
    salvar,

    mudarConfig(parte) { config = { ...config, ...parte }; armazenamento.setItem(CHAVE_CONFIG, JSON.stringify(config)); aoMudar(); },

    criarTarefa(t, prazo = '') {
      if (!texto(t)) throw new Error('A tarefa precisa de um texto.');
      if (prazo && !dataValida(`${prazo}T00:00`)) throw new Error('Prazo inválido. Use AAAA-MM-DD.');
      return novo('tarefas', { texto: texto(t, 500), prazo, feita: false });
    },
    marcarTarefa(id, feita) {
      const t = dados.tarefas.find((x) => x.id === id);
      if (!t) throw new Error('Não achei essa tarefa.');
      t.feita = feita; salvar(); return t;
    },
    criarNota(t, agora = new Date()) {
      if (!texto(t)) throw new Error('A nota precisa de um texto.');
      return novo('notas', { texto: texto(t), criada: paraTexto(agora) });
    },
    buscarNotas(termo = '') {
      const palavras = semAcento(termo).split(/\s+/).filter(Boolean);
      return dados.notas.filter((n) => palavras.every((p) => semAcento(n.texto).includes(p)));
    },
    // Confere os dados sem gravar: é o que a IA usa para propor.
    montarCompromisso({ titulo, inicio, fim, local }) {
      if (!texto(titulo)) throw new Error('O compromisso precisa de um título.');
      if (!dataValida(inicio)) throw new Error('Início inválido. Use AAAA-MM-DDTHH:MM.');
      const termino = fim || paraTexto(new Date(new Date(inicio).getTime() + 3600000));
      if (!dataValida(termino) || termino <= inicio) throw new Error('O fim precisa ser depois do início.');
      return { titulo: texto(titulo, 300), inicio, fim: termino, local: texto(local, 300) };
    },
    criarCompromisso(c) { return novo('compromissos', { ...this.montarCompromisso(c), avisado: false }); },
    compromissosEntre(de, ate) { return this.compromissos.filter((c) => c.fim > de && c.inicio < ate); },
    // Os que começam nos próximos minutos e ainda não foram avisados.
    avisosPendentes(agora = new Date(), minutos = 10) {
      const limite = paraTexto(new Date(agora.getTime() + minutos * 60000));
      return this.compromissos.filter((c) => !c.avisado && c.inicio >= paraTexto(agora) && c.inicio <= limite);
    },
    marcarAvisado(id) { const c = dados.compromissos.find((x) => x.id === id); if (c) { c.avisado = true; salvar(); } },

    remover(lista, id) {
      const i = dados[lista].findIndex((x) => x.id === id);
      if (i < 0) return null;
      const [item] = dados[lista].splice(i, 1);
      salvar();
      return { item, desfazer() { dados[lista].splice(i, 0, item); salvar(); } };
    },

    adicionarMensagem(m) { dados.conversa.push({ cartoes: [], ...m }); salvar(); return dados.conversa.at(-1); },
    limparConversa() { dados.conversa = []; salvar(); },

    // A chave da IA fica de fora da cópia de propósito.
    exportar() { return JSON.stringify({ app: 'assistente', versao: 1, dados }, null, 2); },
    importar(json) {
      let b;
      try { b = JSON.parse(json); } catch { throw new Error('Esse arquivo não é uma cópia do assistente.'); }
      if (b?.app !== 'assistente' || !b.dados) throw new Error('Esse arquivo não é uma cópia do assistente.');
      dados = limparDados(b.dados); salvar();
    },
  };
}

export function linkGoogleAgenda(c) {
  const f = (t) => `${t.replace(/[-:]/g, '')}00`;
  const p = new URLSearchParams({ action: 'TEMPLATE', text: c.titulo, dates: `${f(c.inicio)}/${f(c.fim)}`, ctz: Intl.DateTimeFormat().resolvedOptions().timeZone });
  if (c.local) p.set('location', c.local);
  return `https://calendar.google.com/calendar/render?${p}`;
}
export function linkGmail(e) {
  return `https://mail.google.com/mail/?${new URLSearchParams({ view: 'cm', fs: '1', to: e.para || '', su: e.assunto || '', body: e.corpo || '' })}`;
}
export const linkBusca = (q) => `https://www.google.com/search?${new URLSearchParams({ q })}`;
