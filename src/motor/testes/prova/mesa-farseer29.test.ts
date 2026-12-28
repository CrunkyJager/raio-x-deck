// src/motor/testes/prova/mesa-farseer29.test.ts — FARSEER 28/12: faltas da fila-falta.txt consertadas no motor. Esperado: Oracle.
import { prova, cena, M, igual, ok, noCampo, naZona, andaAte } from './ajuda';
const poeTopo = (e: any, j: number, n: string) => { const o = e.por(j, n, { zona: 'grimorio' }), g = e.jogs[j].zonas.grimorio; g.splice(g.indexOf(o.id), 1); g.push(o.id); return o; };

// ── Plargg and Nassari ── "At the beginning of your upkeep, each player exiles cards from the top of their library until they
// exile a nonland card. An opponent chooses a nonland card exiled this way. You may cast up to two spells from among the other
// cards exiled this way without paying their mana costs." (escolherObjeto em 'anterior' + outras, fx/escolher-objeto.ts)
const PN = 'Plargg and Nassari';
const monta = (jogs = 2) => {
  const e = cena({ jogs, campo: [[0, PN]], passo: 'desvirar' });
  poeTopo(e, 0, 'Grizzly Bears'); poeTopo(e, 0, 'Forest');           // eu: Forest, depois Grizzly Bears
  poeTopo(e, 1, 'Serra Angel'); poeTopo(e, 1, 'Island');             // oponente: Island, depois Serra Angel
  if (jogs > 2) poeTopo(e, 2, 'Llanowar Elves');
  return e;
};
prova(PN, 'na minha manutenção cada um exila até um não-terreno; o oponente tira a melhor (Serra) e eu conjuro de graça a outra', () => {
  const e = monta(); andaAte(e, 'principal1', (p: any) => p.tipo === 'talvez' ? 0 : -1);
  ok(noCampo(e, 0).includes('Grizzly Bears'), 'conjurei o urso de graça');
  ok(!noCampo(e).includes('Serra Angel'), 'a escolhida pelo oponente não pode ser conjurada');
  ok(naZona(e, 1, 'exilio').includes('Serra Angel') && naZona(e, 1, 'exilio').includes('Island'), 'Serra e a Ilha ficam no exílio');
  ok(naZona(e, 0, 'exilio').includes('Forest'), 'o terreno foi exilado no caminho');
});
prova(PN, 'quem escolhe é o oponente: escolhendo o urso, eu conjuro a Serra Angel dele', () => {
  const e = monta(); let quem = -1;
  andaAte(e, 'principal1', (p: any) => { if (p.tipo === 'escolha' && p.ops[0]?.a === 'objeto') { quem = p.j; return p.ops.findIndex((o: any) => e.objs[o.id].n === 'Grizzly Bears'); } return p.tipo === 'talvez' ? 0 : -1; });
  igual(quem, 1, 'o oponente escolhe');
  ok(noCampo(e, 0).includes('Serra Angel'), 'conjurei a Serra do oponente');
  ok(!noCampo(e).includes('Grizzly Bears'), 'o urso escolhido fica');
});
prova(PN, 'com três jogadores: um é tirado e conjuro até duas das outras', () => {
  const e = monta(3); andaAte(e, 'principal1', (p: any) => p.tipo === 'talvez' ? 0 : -1);
  igual(['Grizzly Bears', 'Llanowar Elves'].filter(n => noCampo(e, 0).includes(n)).length, 2, 'as duas outras');
  ok(!noCampo(e).includes('Serra Angel'), 'a tirada não');
});
prova(PN, 'controle: não dispara na manutenção do oponente', () => {
  const e = cena({ campo: [[1, PN]], passo: 'desvirar' });
  andaAte(e, 'principal1'); igual(naZona(e, 0, 'exilio').length + naZona(e, 1, 'exilio').length, 0, 'nada exilado');
});
