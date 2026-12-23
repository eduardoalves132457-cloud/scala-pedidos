'use strict';
// Carrega os scripts do jogo no Node, na mesma ordem do index.html, sem navegador.
const vm = require('vm'), fs = require('fs'), path = require('path');
const JS = path.join(__dirname, '..', 'js');
module.exports = function carrega(lista) {
  const c = vm.createContext({ console, performance, setTimeout, Math });
  for (const f of lista) {
    const p = path.join(JS, f + '.js');
    if (fs.existsSync(p)) vm.runInContext(fs.readFileSync(p, 'utf8'), c, { filename: f + '.js' });
  }
  return { avalia: codigo => vm.runInContext(codigo, c), contexto: c };
};
module.exports.DADOS = ['base', 'corpo', 'cabeca', 'roupa', 'armas', 'boneco', 'lutadores-1', 'lutadores-2', 'lutadores-3', 'poses'];
module.exports.LUTA = module.exports.DADOS.concat(['elementos', 'golpes', 'luta', 'ia']);
