// src/motor/testes/prova/mesa-wraith21-32.test.ts — WRAITHSEER nuvem 21/12 (ramo wraith-faltas21-32): 8 cartas com "falta", consertadas pela CAUSA (família).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { prova, cena, M, ok, igual, objN, conj, resolveTudo, noCampo, ate, atacaCom, fecha } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const magiasNoTurno = (e: any, j: number, ns: string[]) => { e.jogs[j].conjH = { t: e.turno.n, l: ns.map(n => ({ ...M.carta(n), n, id: -1, ts: 0, ctrl: j, dono: j, zona: 'pilha', marc: {} })) }; };

// ---------- família 1: estática que conta marcador do PRÓPRIO objeto afetado (conta {de:"cada", o:"marcadores"}) ----------
prova('Toxrill, the Corrosive', "Creatures you don't control get -1/-1 for each slime counter on them: Gigante com 2 slime = 1/1, Urso sem slime = 2/2, a minha com slime não muda", () => {
  const e = cena({ campo: [[0, 'Toxrill, the Corrosive'], [0, 'Grizzly Bears', { obj: { marc: { slime: 1 } } }], [1, 'Hill Giant', { obj: { marc: { slime: 2 } } }], [1, 'Grizzly Bears']] });
  igual([pt(e, objN(e, 1, 'Hill Giant')), pt(e, objN(e, 1, 'Grizzly Bears')), pt(e, objN(e, 0, 'Grizzly Bears'))], [[1, 1], [2, 2], [2, 2]]);
});
prova('Toxrill, the Corrosive', 'regra genérica: a conta "cada objeto" de marcadores vale em estática (o objeto da vez, não o jogador)', () => {
  ok(M.qtdEstOk({ conta: { de: 'cada', o: 'marcadores', marc: 'slime' }, mult: -1 }), 'conta aceita em estática');
  ok(!M.qtdEstOk({ conta: { de: 'cada', o: 'poder' } }), 'poder do afetado continua fora (laço de camadas)');
});
