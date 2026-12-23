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

// ---------- família 2: a peça já existia, o json não usava (contagem de magias com filtro f; gatilho entra com ouConjurada) ----------
prova('Urabrask', 'Activate only if you\'ve cast three or more instant and/or sorcery spells this turn: 3 mágicas instantânea/feitiço libera; 3 com uma criatura no meio não', () => {
  const e = cena({ campo: [[0, 'Urabrask'], [0, 'Mountain']] }); const u = objN(e, 0, 'Urabrask'), a = M.carta('Urabrask').atv[0];
  magiasNoTurno(e, 0, ['Lightning Bolt', 'Divination', 'Grizzly Bears']); ok(!M.atvSeOk(e, a, u), 'só 2 instantâneas/feitiços');
  magiasNoTurno(e, 0, ['Lightning Bolt', 'Divination', 'Lightning Bolt', 'Grizzly Bears']); ok(M.atvSeOk(e, a, u), '3 instantâneas/feitiços');
});
prova('Twilight Diviner', 'Whenever one or more other creatures you control enter, if they entered or were cast from a graveyard, create a token copy: Urso CONJURADO do cemitério (Kotis) gera a cópia; conjurado da mão não', () => {
  for (const doCem of [true, false]) {
    const e = cena({ campo: [[0, 'Forest'], [0, 'Forest'], [0, 'Kotis, Sibsig Champion'], [0, 'Twilight Diviner']] }); e.pend = [];
    e.por(0, 'Grizzly Bears', { zona: doCem ? 'cemiterio' : 'mao' }); for (let i = 0; i < 3; i++) e.por(0, 'Island', { zona: 'cemiterio' });
    M.avancar(e); conj(e, 'Grizzly Bears'); resolveTudo(e);
    igual(noCampo(e, 0).filter(n => n === 'Grizzly Bears').length, doCem ? 2 : 1, doCem ? 'do cemitério: urso + cópia' : 'da mão: só o urso');
  }
});

// ---------- família 3: "mana of any type can be spent" no conjurar imediato (qualquerCor do op jogar, antes só com dura) ----------
for (const n of ['Swamp', 'Wastes'])
  prova('Tinybones, the Pickpocket', 'combat damage to a player: conjura o Urso ({1}{G}) do cemitério do oponente pagando com ' + n + ' (mana of any type can be spent)', () => {
    const e = cena({ campo: [[0, 'Tinybones, the Pickpocket'], [0, n], [0, n]] }); e.pend = []; e.por(1, 'Grizzly Bears', { zona: 'cemiterio' });
    const t = objN(e, 0, 'Tinybones, the Pickpocket');
    ate(e, 'atacar'); atacaCom(e, t); fecha(e, 'atacar'); resolveTudo(e);
    ok(noCampo(e, 0).includes('Grizzly Bears'), 'Urso conjurado sob meu controle: ' + noCampo(e, 0).join(','));
  });
