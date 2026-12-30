// src/motor/testes/prova/mesa-wraith30-7.test.ts — WRAITHSEER 30/12: as reprovadas do EXARCH (lote 141), conserto pela causa.
// Família 1 (palavra-chave dada à mágica na pilha por efeito contínuo, pilha/kw-dadas.ts): Samut, Tyrant of Naktamun.
// Família 2 (CR 400.7d: o gatilho de mudar de zona acha o objeto novo na zona pública, objeto-novo.ts): Tamiyo, the Moon Sage.
// O esperado vem do texto Oracle. "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, conj } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const GB = 'Grizzly Bears', BO = 'Lightning Bolt', DV = 'Divination', IS = 'Island', MT = 'Mountain';
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const naMaoN = (e: any, j = 0) => naZona(e, j, 'mao');
const pilhaJa = (e: any, j: number, n: string) => { e.por(j, n, { zona: 'mao' }); const id = e.jogs[j].zonas.mao.pop(); e.objs[id].zona = 'pilha'; e.pilha.push(id); return e.objs[id]; };
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a !== 'sim') : -1;
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };

// ───────── regra genérica (família 1): a palavra-chave dada por efeito contínuo vale para a mágica na pilha
prova('Thrumming Stone', 'regra: "Spells you cast have ripple 4" — a mágica na pilha (Divination, Grizzly Bears) tem ondulação pelo M.temKw; sem a pedra não', () => {
  const e = cena({ campo: [[0, 'Thrumming Stone']], mao: [A] }); ok(M.temKw(e, pilhaJa(e, 0, DV), 'ripple'), 'feitiço'); ok(M.temKw(e, pilhaJa(e, 0, GB), 'ripple'), 'criatura também');
  ok(!M.temKw(e, pilhaJa(e, 1, DV), 'ripple'), 'a mágica do oponente não'); const f = cena({ mao: [A] }); ok(!M.temKw(f, pilhaJa(f, 0, DV), 'ripple'), 'sem a pedra');
});

// ───────── Samut, Tyrant of Naktamun: {1}{U} Humano Mago lendário 2/1. "Instant and sorcery spells you control have split second."
const SM = 'Samut, Tyrant of Naktamun';
const temSD = (e: any, o: any) => M.temKw(e, o, 'segundoDividido');
prova('Samut, Tyrant of Naktamun', 'minha Divination e meu Lightning Bolt na pilha têm segundo dividido; minha criatura e a mágica do oponente não', () => {
  const e = cena({ campo: [[0, SM]], mao: [A] }); ok(temSD(e, pilhaJa(e, 0, DV)), 'feitiço'); ok(temSD(e, pilhaJa(e, 0, BO)), 'instantâneo'); ok(!temSD(e, pilhaJa(e, 0, GB)), 'criatura não'); ok(!temSD(e, pilhaJa(e, 1, BO)), 'do oponente não');
});
prova('Samut, Tyrant of Naktamun', 'o oponente com Bolt e Montanha não pode responder à Divination (702.61a): ela resolve e eu compro 2; sem o Samut ele pode', () => {
  const e = cena({ campo: [[0, SM], ...terrenos(3, 0, IS), [1, MT]], mao: [[0, DV], A] }); e.por(1, BO, { zona: 'mao' }); const m0 = mao(e); e.perg = null; M.avancar(e); conj(e, DV);
  ok(!(e.perg && e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar')), 'sem resposta'); resolveTudo(e); igual(mao(e), m0 + 1, '−1 +2'); igual(mao(e, 1), 1, 'o Bolt dele ficou na mão');
  const f = cena({ campo: [...terrenos(3, 0, IS), [1, MT]], mao: [[0, DV], A] }); f.por(1, BO, { zona: 'mao' }); f.perg = null; M.avancar(f); conj(f, DV); ok(f.perg && f.perg.j === 1 && f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === BO), 'controle: ele responde');
});

// ───────── Tamiyo, the Moon Sage: −8 emblema "no maximum hand size" e "Whenever a card is put into your graveyard from anywhere, you may return it to your hand."
const TA = 'Tamiyo, the Moon Sage';
const pw = (n: string, l: number) => [0, n, { obj: { marc: { loyalty: l } } }];
const usaPW = (e: any, n: string, k: number, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, n, k); resolveTudo(e, f); };
prova('Tamiyo, the Moon Sage', '−8: o Lightning Bolt que conjurei vai ao cemitério e volta à mão (sim); recusando fica no cemitério', () => {
  const e = cena({ campo: [pw(TA, 8), [0, MT]], mao: [[0, BO], A] }); usaPW(e, TA, 2); igual(cemit(e), [TA], 'a Tamiyo foi ao cemitério antes do emblema existir: fica');
  joga(e, BO, ou(alvoJ(1), sim)); ok(naMaoN(e).includes(BO), 'voltou'); ok(!cemit(e).includes(BO)); igual(e.jogs[1].vida, 37, 'o Bolt resolveu antes');
  const f = cena({ campo: [pw(TA, 8), [0, MT]], mao: [[0, BO], A] }); usaPW(f, TA, 2); joga(f, BO, ou(alvoJ(1), nao)); ok(cemit(f).includes(BO), 'recusou: ficou'); ok(!naMaoN(f).includes(BO));
});
prova('Tamiyo, the Moon Sage', '"from anywhere": meu Grizzly Bears morto pelo meu Bolt volta (do campo), junto com o Bolt; o Urso do oponente não é meu cemitério', () => {
  const e = cena({ campo: [pw(TA, 8), [0, MT], [0, GB], [1, GB]], mao: [[0, BO], A] }); usaPW(e, TA, 2); joga(e, BO, ou(alvoN(e, GB, 0), sim));
  ok(naMaoN(e).includes(GB) && naMaoN(e).includes(BO), 'os dois voltaram'); ok(!noCampo(e, 0).includes(GB));
  const f = cena({ campo: [pw(TA, 8), [0, MT], [1, GB]], mao: [[0, BO], A] }); usaPW(f, TA, 2); joga(f, BO, ou(alvoN(f, GB, 1), sim)); ok(cemit(f, 1).includes(GB), 'o do oponente fica no cemitério dele'); ok(naMaoN(f).includes(BO));
});
prova('Tamiyo, the Moon Sage', 'controle: sem o emblema o Bolt fica no cemitério; o −2 e o +1 seguem iguais (lealdade 8 → 9 no +1)', () => {
  const e = cena({ campo: [[0, MT]], mao: [[0, BO], A] }); joga(e, BO, alvoJ(1)); ok(cemit(e).includes(BO)); ok(!naMaoN(e).includes(BO));
  const f = cena({ campo: [pw(TA, 8), [1, GB]], mao: [A] }); usaPW(f, TA, 0, alvoN(f, GB)); igual((objN(f, 0, TA).marc as any).loyalty, 9);
});
