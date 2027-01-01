// Voz do próprio navegador: sem conta e sem custo.
const Reconhecedor = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
const sintese = globalThis.speechSynthesis;
export const podeOuvir = !!Reconhecedor;
export const podeFalar = !!sintese;
const TONS = { grave: 0.6, normal: 1 };

export const vozes = () => (sintese?.getVoices() || []).filter((v) => /^pt/i.test(v.lang)).sort((a, b) => /br/i.test(b.lang) - /br/i.test(a.lang));

// Frases curtas: alguns navegadores cortam falas longas no meio.
export function emFrases(t) {
  return t.replace(/https?:\/\/\S+/g, '').replace(/[*_#`]/g, '').match(/[^.!?\n]+[.!?]*/g)?.map((f) => f.trim()).filter((f) => /[\p{L}\p{N}]/u.test(f)) || [];
}

// O iPhone só libera a fala depois de um toque; chamar dentro do clique.
export function liberarFala() { if (podeFalar && !sintese.speaking) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; sintese.speak(u); } }
export function calar() { sintese?.cancel(); }

export function falar(t, { voz, tom, velocidade }) {
  const frases = podeFalar ? emFrases(t) : [];
  if (!frases.length) return Promise.resolve();
  sintese.cancel();
  const escolhida = vozes().find((v) => v.voiceURI === voz) || vozes()[0];
  return new Promise((ok) => {
    frases.forEach((f, i) => {
      const u = new SpeechSynthesisUtterance(f);
      u.lang = escolhida?.lang || 'pt-BR';
      if (escolhida) u.voice = escolhida;
      u.pitch = TONS[tom] ?? 1; u.rate = Number(velocidade) || 1;
      u.onerror = ok;
      if (i === frases.length - 1) u.onend = ok;
      sintese.speak(u);
    });
  });
}

// Ouve uma frase. Resolve com o texto ('' se ninguém falou).
export function ouvir(aoParcial) {
  const r = new Reconhecedor();
  r.lang = 'pt-BR'; r.interimResults = true; r.continuous = false;
  let final = '', erro = '';
  const fim = new Promise((ok, falha) => {
    r.onresult = (e) => {
      const tudo = [...e.results];
      final = tudo.map((x) => x[0].transcript).join(' ').trim();
      aoParcial(final);
    };
    r.onerror = (e) => { erro = e.error; };
    r.onend = () => {
      if (['not-allowed', 'service-not-allowed'].includes(erro)) falha(new Error('O microfone está bloqueado. Libere nas permissões do navegador.'));
      else if (erro === 'audio-capture') falha(new Error('Nenhum microfone encontrado.'));
      else if (erro === 'network') falha(new Error('O reconhecimento de voz precisa de internet.'));
      else ok(erro === 'aborted' ? '' : final);
    };
  });
  r.start();
  return { fim, parar: () => r.stop(), cancelar: () => r.abort() };
}
