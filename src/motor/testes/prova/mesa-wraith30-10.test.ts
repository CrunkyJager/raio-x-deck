// src/motor/testes/prova/mesa-wraith30-10.test.ts — WRAITHSEER nuvem 30/12: as reprovadas do EXARCH (reprova78 e lote145), conserto pela causa.
// Família 1 (afinidade lê o filtro f da palavra-chave, 702.41; banco padronizado em f): The Circle of Loyalty, Urza, Chief Artificer, Junk Winder, Banquet Guests.
// Família 2 (mover por filtro "you control" no campo sem dono implícito, 110.2/108.3, fx/porjogador.ts M.donoImplicito): Karoo, Azorius Chancery (e as outras bounce lands).
// Família 3 (fonte da habilidade fora do campo usa a última informação com as palavras-chave concedidas, 113.7a/702.15b): Sorin, Vengeful Bloodlord.
// O esperado vem do texto Oracle. "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, cena as cenaBase, M, ok, igual, objN, terrenos, podeConjurar, respE, resolveTudo, naZona, noCampo, ativa } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const PL = 'Plains', WA = 'Wastes', KN = 'Knight Exemplar';
const custoNaMao = (e: any, n: string) => M.custoComImposto(e, e.objs[e.jogs[0].zonas.mao.find((id: number) => e.objs[id].n === n)]);

// ───────── The Circle of Loyalty — "Affinity for Knights (This spell costs {1} less to cast for each Knight you control.)" {4}{W}{W}
const CL = 'The Circle of Loyalty';
prova(CL, 'um Cavaleiro meu: custa {3}{W}{W}; quatro: {W}{W} (o genérico não fica negativo) e conjura só com os dois Plains', () => {
  igual(custoNaMao(cena({ campo: [[0, KN]], mao: [[0, CL], A] }), CL).g, 3, 'um Cavaleiro');
  const e = cena({ campo: [[0, PL], [0, PL], [0, KN], [0, KN], [0, KN], [0, KN]], mao: [[0, CL], A] }); igual(custoNaMao(e, CL).g, 0, 'quatro Cavaleiros'); ok(podeConjurar(e, CL), 'só {W}{W}');
});
prova(CL, 'controle: sem Cavaleiro (Urso não é Cavaleiro) custa as seis; Cavaleiros do oponente não contam', () => {
  igual(custoNaMao(cena({ campo: [[0, 'Grizzly Bears'], [1, KN], [1, KN]], mao: [[0, CL], A] }), CL).g, 4);
  ok(!podeConjurar(cena({ campo: [[0, PL], [0, PL], ...terrenos(3, 0, WA), [1, KN]], mao: [[0, CL], A] }), CL), 'cinco manas e o Cavaleiro é do oponente');
});
prova('Urza, Chief Artificer', '"Affinity for artifact creatures": só artefato E criatura meu reduz (Ornithopter sim; Sol Ring e Urso não)', () => {
  const e = cena({ campo: [[0, 'Ornithopter'], [0, 'Sol Ring'], [0, 'Grizzly Bears'], [1, 'Ornithopter']], mao: [[0, 'Urza, Chief Artificer'], A] });
  igual(custoNaMao(e, 'Urza, Chief Artificer').g, 2, '{3} − 1');
});
prova('Banquet Guests', '"Affinity for Food" no custo {X}{G}{W}: cada Comida minha abate {1} do X (601.2f); Urso não', () => {
  const e = cena({ mao: [[0, 'Banquet Guests'], A], campo: [[0, 'Grizzly Bears']] }); igual(custoNaMao(e, 'Banquet Guests').redX || 0, 0, 'sem Comida');
  const cx: any = { voce: 0, ilegal: {}, lki: {} }; M.executar(e, { op: 'ficha', quem: 'voce', qtd: 2, token: { nome: 'Food' } }, cx, null);
  igual(custoNaMao(e, 'Banquet Guests').redX, 2, 'duas Comidas: X abatido em 2');
});

// ───────── Karoo — "When this land enters, sacrifice it unless you return an untapped Plains you control to its owner's hand."
const KA = 'Karoo';
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1;
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
prova(KA, 'Plains do oponente sob meu controle (único): aceito, ele vai à mão DO DONO e o Karoo fica', () => {
  const e = cena({ campo: [[0, PL, { obj: { dono: 1 } }]], mao: [[0, KA], A] }); jogaTerreno(e, KA, sim);
  ok(noCampo(e, 0).includes(KA), 'Karoo ficou'); ok(naZona(e, 1, 'mao').includes(PL), 'mão do dono'); ok(!naZona(e, 0, 'mao').includes(PL));
});
prova(KA, 'controle: Plains meu sob controle do oponente não serve ("you control"): o Karoo é sacrificado; recusar com Plains meu também sacrifica', () => {
  const e = cena({ campo: [[1, PL, { obj: { dono: 0 } }]], mao: [[0, KA], A] }); jogaTerreno(e, KA, sim);
  ok(!noCampo(e, 0).includes(KA), 'sacrificado'); ok(noCampo(e, 1).includes(PL), 'o Plains fica com ele');
  const f = cena({ campo: [[0, PL]], mao: [[0, KA], A] }); jogaTerreno(f, KA, nao); ok(!noCampo(f, 0).includes(KA), 'recusei: sacrificado'); ok(noCampo(f, 0).includes(PL));
});
prova('Azorius Chancery', '"return a land you control to its owner\'s hand": com só um terreno emprestado do oponente, ele volta à mão DELE', () => {
  const e = cena({ campo: [[0, 'Island', { obj: { dono: 1 } }]], mao: [[0, 'Azorius Chancery'], A] });
  jogaTerreno(e, 'Azorius Chancery', (p: any) => p.ops.findIndex((o: any) => (o.o !== undefined && e.objs[o.o].n === 'Island') || (o.id !== undefined && e.objs[o.id] && e.objs[o.id].n === 'Island')));
  ok(naZona(e, 1, 'mao').includes('Island'), 'Ilha na mão do dono: ' + naZona(e, 1, 'mao')); ok(noCampo(e, 0).includes('Azorius Chancery'));
});

// ───────── Sorin, Vengeful Bloodlord — "During your turn, creatures and planeswalkers you control have lifelink." +2: 1 de dano em jogador/planeswalker
const SO = 'Sorin, Vengeful Bloodlord';
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
prova(SO, '3 jogadores: +2 no J2, o Sorin sai do campo antes de resolver: J2 39 e eu 41 (última informação: tinha vínculo); o J1 40', () => {
  const e = cena({ jogs: 3, campo: [[0, SO, { obj: { marc: { loyalty: 4 } } }]], mao: [A] }); e.perg = null; M.avancar(e); ativa(e, SO, 0);
  M.responder(e, alvoJ(2)(e.perg), (x: any) => x.pilha.length > 0); ok(e.pilha.length, 'na pilha');
  M.mover(e, objN(e, 0, SO).id, 'exilio'); e.perg = null; M.avancar(e); resolveTudo(e);
  igual(e.jogs[2].vida, 39); igual(e.jogs[1].vida, 40); igual(e.jogs[0].vida, 41, 'vínculo da última informação');
});
prova(SO, 'controle: com o Sorin no campo o +2 também me cura (40 → 41)', () => {
  const e = cena({ campo: [[0, SO, { obj: { marc: { loyalty: 4 } } }]], mao: [A] }); e.perg = null; M.avancar(e); ativa(e, SO, 0); resolveTudo(e, alvoJ(1));
  igual(e.jogs[1].vida, 39); igual(e.jogs[0].vida, 41);
});
