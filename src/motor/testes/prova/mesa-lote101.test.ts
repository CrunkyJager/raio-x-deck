// src/motor/testes/prova/mesa-lote101.test.ts — T69 lote 101: as 10 cartas mais jogadas do EDHREC sem prova (Masterwork of Ingenuity a Woe Strider).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, ate, atacaCom, fecha, terrenos } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const A: any = [0, 'Ornithopter'];
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exil = (e: any, j = 0) => naZona(e, j, 'exilio');
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const terr = (n: number, t: string) => Array(n).fill([0, t]);
const virados = (e: any, n: string, j = 0) => e.campo.filter((i: number) => e.objs[i].n === n && e.objs[i].ctrl === j && e.objs[i].virada).length;
const conta = (e: any, n: string, j = 0) => noCampo(e, j).filter((x: string) => x === n).length;
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j);
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a !== 'sim') : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const sai = (e: any, o: any, z: 'cemiterio' | 'exilio' = 'cemiterio') => { e.perg = null!; M.mover(e, o.id, z); M.avancar(e); resolveTudo(e); };
const segue = (e: any) => { const { passo, n } = e.turno; e.perg = null; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
const conjDe = (e: any, n: string, zona: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && e.objs[o.id].zona === zona); resolveTudo(e, f); };
const podeDe = (e: any, n: string, zona: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && e.objs[o.id].zona === zona); };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); return objN(e, 0, n); };
const pacotes = (e: any, n: string, j = 0) => { const o = objN(e, j, n); o.virada = false; return M.fontesDeMana(e, j).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes); };
const topoPara = (e: any, ...ns: string[]) => { for (const n of ns) e.por(0, n, { zona: 'grimorio' }); };   // o último nome fica no topo
const GB = 'Grizzly Bears', HG = 'Hill Giant', LB = 'Lightning Bolt', SA = 'Serra Angel';
const SW = 'Swamp', IS = 'Island', FO = 'Forest', PL = 'Plains', MT = 'Mountain', W = 'Wastes';
const marc = (o: any, k = '+1/+1') => (o.marc as any)?.[k] || 0;

// ---------- Masterwork of Ingenuity ----------
const MI = 'Masterwork of Ingenuity', BS = 'Behemoth Sledge';
const nomeDe = (e: any, o: any) => M.dadoDe(e, o).n;
const copia = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'escolherCarta' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === n && (j === undefined || e.objs[o.id].ctrl === j)) : -1;
const nenhum = (p: any) => p.tipo === 'escolherCarta' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1;
prova('Masterwork of Ingenuity', '{1} artefato Equipamento; sem mana ({1}) não conjura', () => {
  ok(podeConjurar(cena({ campo: [[0, W]], mao: [[0, MI], A] }), MI), 'com uma mana'); ok(!podeConjurar(cena({ mao: [[0, MI], A] }), MI), 'sem mana não');
  const e = cena({ campo: [[0, W]], mao: [[0, MI], A] }); joga(e, MI); const o = objN(e, 0, MI); ok(o, 'entrou'); ok(M.temTipo(e, o, 'Artifact'), 'artefato'); ok(M.dadoDe(e, o).sub.includes('Equipment'), 'Equipamento'); igual(virados(e, W), 1, 'paguei {1}');
});
prova('Masterwork of Ingenuity', 'sem outro Equipamento no campo não há o que copiar: entra como ela mesma, sem habilidade nenhuma (Sol Ring e criatura não são Equipamento)', () => {
  const e = cena({ campo: [[0, W], [0, 'Sol Ring'], [0, GB]], mao: [[0, MI], A] }); joga(e, MI); const o = objN(e, 0, MI); ok(o, 'entrou'); igual(nomeDe(e, o), MI, 'continua Masterwork');
  M.avancar(e); ok(!e.perg.ops.some((q: any) => q.a === 'ativar' && e.objs[q.id].n === MI), 'sem equipar');
});
prova('Masterwork of Ingenuity', '"pode": copia o Equipamento do campo (Behemoth Sledge: equipar {3}, +2/+2, atropelar e vínculo) e a cópia funciona de verdade', () => {
  const e = cena({ campo: [[0, BS], [0, W], [0, GB], ...terrenos(3, 0, 'Wastes')], mao: [[0, MI], A] }); joga(e, MI, copia(e, BS));
  const o = objN(e, 0, MI); ok(o, 'entrou'); igual(nomeDe(e, o), BS, 'virou cópia da Sledge'); ok(M.temTipo(e, o, 'Artifact') && M.dadoDe(e, o).sub.includes('Equipment'), 'artefato Equipamento');
  M.avancar(e); ativa(e, MI); resolveTudo(e, alvoN(e, GB)); igual(pt(e, objN(e, 0, GB)), [4, 4], 'equipou a cópia: +2/+2'); ok(kw(e, objN(e, 0, GB), 'atropelar') && kw(e, objN(e, 0, GB), 'vinculoVida'), 'atropelar e vínculo');
});
prova('Masterwork of Ingenuity', 'recusando ("você pode") continua Masterwork, sem copiar', () => {
  const e = cena({ campo: [[0, BS], [0, W]], mao: [[0, MI], A] }); joga(e, MI, nenhum); igual(nomeDe(e, objN(e, 0, MI)), MI, 'recusei: continua Masterwork'); igual(conta(e, BS), 1, 'só a Sledge original');
});
prova('Masterwork of Ingenuity', '"qualquer Equipamento no campo": pode copiar o do OPONENTE, que continua com ele', () => {
  const f = cena({ campo: [[1, BS], [0, W]], mao: [[0, MI], A] }); joga(f, MI, copia(f, BS)); igual(nomeDe(f, objN(f, 0, MI)), BS, 'copiou o Equipamento do oponente'); igual(objN(f, 1, BS).ctrl, 1, 'o original continua com ele');
});
prova('Masterwork of Ingenuity', 'só Equipamento é copiável: com Sol Ring e Grizzly Bears no campo a escolha lista só a Sledge', () => {
  const e = cena({ campo: [[0, BS], [0, 'Sol Ring'], [0, GB], [0, W]], mao: [[0, MI], A] }); const l: string[] = [];
  joga(e, MI, (p: any) => { if (p.tipo === 'escolherCarta') l.push(...p.ops.filter((q: any) => q.id !== undefined).map((q: any) => e.objs[q.id].n)); return copia(e, BS)(p); });
  igual(l, [BS], 'só Equipamento'); igual(nomeDe(e, objN(e, 0, MI)), BS, 'virou Sledge');
});

// ---------- Nurturing Peatland ----------
const NP = 'Nurturing Peatland';
prova('Nurturing Peatland', '{T}, pague 1 de vida: {B} ou {G} (só essas duas cores); entra desvirado', () => {
  const f = cena({ mao: [[0, NP], A] }); jogaTerreno(f, NP); ok(!objN(f, 0, NP).virada, 'entra desvirado');
  const e = cena({ campo: [[0, NP]], mao: [A] }); M.avancar(e); const ps = M.fontesDeMana(e, 0).filter((x: any) => x.id === objN(e, 0, NP).id).flatMap((x: any) => x.pacotes);
  ok(ps.some((x: any) => x.B === 1) && ps.some((x: any) => x.G === 1), 'B e G: ' + JSON.stringify(ps)); ok(ps.every((x: any) => !x.W && !x.U && !x.R && !x.C), 'nenhuma outra cor');
});
prova('Nurturing Peatland', 'pagar a mana custa 1 de vida e vira o terreno: conjurar Grizzly Bears ({1}{G}) com o Peatland + Wastes tira 1 (40 → 39)', () => {
  const e = cena({ campo: [[0, NP], [0, W]], mao: [[0, GB], A] }); joga(e, GB); ok(objN(e, 0, GB), 'Urso entrou'); igual(vida(e, 0), 39, 'paguei 1 de vida'); ok(objN(e, 0, NP).virada, 'o terreno virou');
});
prova('Nurturing Peatland', 'a mana serve para {B} (Dark Ritual {B}) e para {G} (Giant Growth {G}); terreno virado não paga', () => {
  ok(podeConjurar(cena({ campo: [[0, NP]], mao: [[0, 'Dark Ritual'], A] }), 'Dark Ritual'), '{B}'); ok(podeConjurar(cena({ campo: [[0, NP], [0, GB]], mao: [[0, 'Giant Growth'], A] }), 'Giant Growth'), '{G}');
  ok(!podeConjurar(cena({ campo: [[0, NP]], mao: [[0, 'Lightning Bolt'], A] }), 'Lightning Bolt'), 'não dá {R}');
  const v = cena({ campo: [[0, NP, { virada: true }]], mao: [[0, 'Dark Ritual'], A] }); ok(!podeConjurar(v, 'Dark Ritual'), 'virado não paga');
});
prova('Nurturing Peatland', '{1},{T}, sacrifique: compre uma carta — o próprio terreno vai ao cemitério e a mão sobe 1', () => {
  const e = cena({ campo: [[0, NP], [0, W]], mao: [A] }); M.avancar(e); const m = mao(e); ativa(e, NP); resolveTudo(e);
  igual(mao(e), m + 1, 'comprei uma'); ok(cemit(e).includes(NP), 'sacrificado'); ok(!noCampo(e, 0).includes(NP), 'saiu do campo'); igual(virados(e, W), 1, 'paguei {1}'); igual(vida(e, 0), 40, 'sem vida paga');
});
prova('Nurturing Peatland', 'sem {1} de outra fonte a habilidade de comprar não é oferecida; virado também não', () => {
  const a = cena({ campo: [[0, NP]], mao: [A] }); M.avancar(a); ok(!a.perg.ops.some((o: any) => o.a === 'ativar' && a.objs[o.id].n === NP), 'sem {1}: o próprio terreno não paga o {1} e o {T}');
  const b = cena({ campo: [[0, NP, { virada: true }], [0, W]], mao: [A] }); M.avancar(b); ok(!b.perg.ops.some((o: any) => o.a === 'ativar' && b.objs[o.id].n === NP), 'virado não');
});

const BSa = 'Botanical Sanctum';
// ---------- Botanical Sanctum ----------

prova('Botanical Sanctum', 'entra desvirado com zero, um ou dois OUTROS terrenos meus', () => {
  for (const n of [0, 1, 2]) { const e = cena({ campo: terr(n, FO), mao: [[0, BSa], A] }); ok(!jogaTerreno(e, BSa).virada, `${n} outros: desvirado`); }
});
prova('Botanical Sanctum', 'entra VIRADO com três ou mais outros terrenos meus (3, 5)', () => {
  for (const n of [3, 5]) { const e = cena({ campo: terr(n, FO), mao: [[0, BSa], A] }); ok(jogaTerreno(e, BSa).virada, `${n} outros: virado`); }
});
prova('Botanical Sanctum', 'só conta terreno que EU controlo: três terrenos do oponente não o viram; dois meus + três dele continua desvirado', () => {
  const e = cena({ campo: [[1, FO], [1, FO], [1, FO], [0, FO], [0, FO]], mao: [[0, BSa], A] }); ok(!jogaTerreno(e, BSa).virada, 'desvirado');
});
prova('Botanical Sanctum', 'só terrenos contam (criaturas e artefatos de mana não): dois terrenos + Sol Ring + Urso + Mind Stone → desvirado', () => {
  const e = cena({ campo: [[0, FO], [0, FO], [0, 'Sol Ring'], [0, GB], [0, 'Mind Stone']], mao: [[0, BSa], A] }); ok(!jogaTerreno(e, BSa).virada, 'desvirado');
});
prova('Botanical Sanctum', '{T}: {G} ou {U} (nunca outra cor)', () => {
  const e = cena({ campo: [[0, BSa]], mao: [A] }); M.avancar(e); const ps = pacotes(e, BSa); ok(ps.some((x: any) => x.G === 1) && ps.some((x: any) => x.U === 1), 'G e U: ' + JSON.stringify(ps)); ok(ps.every((x: any) => !x.W && !x.B && !x.R && !x.C), 'nenhuma outra cor');
  ok(podeConjurar(cena({ campo: [[0, BSa], [0, W]], mao: [[0, GB], A] }), GB), '{1}{G}'); ok(podeConjurar(cena({ campo: [[0, BSa]], mao: [[0, 'Opt'], A] }), 'Opt'), '{U}');
});

// ---------- Felidar Guardian ----------
const FG = 'Felidar Guardian';
const alvoDe = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;
prova('Felidar Guardian', '{3}{W} criatura Gato Fera 1/4; precisa de branco', () => {
  ok(podeConjurar(cena({ campo: [[0, PL], ...terr(3, W)], mao: [[0, FG], A] }), FG), 'Plains + 3'); ok(!podeConjurar(cena({ campo: terr(4, W), mao: [[0, FG], A] }), FG), 'sem branco não'); ok(!podeConjurar(cena({ campo: [[0, PL], ...terr(2, W)], mao: [[0, FG], A] }), FG), 'só 3 mana não');
  const e = cena({ campo: [[0, PL], ...terr(3, W)], mao: [[0, FG], A] }); joga(e, FG); const o = objN(e, 0, FG); igual(pt(e, o), [1, 4]); ok(['Cat', 'Beast'].every(t => M.dadoDe(e, o).sub.includes(t)), 'Gato Fera');
});
const cenaFG = (campo: any[]) => cena({ campo: [[0, PL], ...terr(3, W), ...campo], mao: [[0, FG], A] });
prova('Felidar Guardian', 'entra: pode exilar outro permanente meu e devolvê-lo — marcadores +1/+1 somem (é objeto novo) e ele fica com enjoo de invocação', () => {
  const e = cenaFG([[0, GB, { obj: { marc: { '+1/+1': 2 } } }]]); const o = objN(e, 0, GB); igual(pt(e, o), [4, 4], 'controle: com dois marcadores'); const id = o.id;
  joga(e, FG, alvoDe(e, GB)); const n = objN(e, 0, GB); ok(n, 'voltou'); igual(marc(n), 0, 'sem marcadores'); igual(pt(e, n), [2, 2]); ok(n.doente, 'enjoo de invocação de novo'); ok(n.id !== id || marc(n) === 0, 'objeto novo');
});
prova('Felidar Guardian', 'o permanente devolvido refaz seu "quando entra": Woe Strider volta e cria outra ficha Goat 0/1', () => {
  const e = cenaFG([[0, 'Woe Strider']]); igual(fichas(e).length, 0); joga(e, FG, alvoDe(e, 'Woe Strider')); ok(objN(e, 0, 'Woe Strider'), 'Woe Strider voltou'); igual(fichas(e).length, 1, 'uma ficha nova de Goat');
});
prova('Felidar Guardian', 'terreno virado devolvido volta desvirado (entra desvirado)', () => {
  const e = cenaFG([[0, FO, { virada: true }]]); joga(e, FG, alvoDe(e, FO)); ok(!objN(e, 0, FO).virada, 'Floresta voltou desvirada');
});
prova('Felidar Guardian', 'o Equipamento devolvido fica sem criatura: a Sledge exilada não continua anexa e o Urso volta a 2/2', () => {
  const e = cena({ campo: [...terr(3, W), [0, GB], [0, BS]], mao: [[0, FG], A] }); M.avancar(e); ativa(e, BS); resolveTudo(e, alvoN(e, GB)); igual(pt(e, objN(e, 0, GB)), [4, 4], 'equipada');
  e.por(0, PL); e.por(0, W); e.por(0, W); e.por(0, W); e.perg = null!; joga(e, FG, alvoDe(e, BS)); igual(pt(e, objN(e, 0, GB)), [2, 2], 'a Sledge voltou solta'); ok(objN(e, 0, BS), 'a Sledge voltou ao campo');
});
prova('Felidar Guardian', 'ficha exilada deixa de existir (não volta): o Goat criado pelo Woe Strider devolvido some com o segundo Felidar Guardian', () => {
  const e = cena({ campo: [[0, 'Woe Strider'], [0, PL], ...terr(3, W)], mao: [[0, FG], A] }); joga(e, FG, alvoDe(e, 'Woe Strider')); igual(fichas(e).length, 1, 'Goat novo'); e.por(0, FG, { zona: 'mao' }); e.por(0, PL); e.por(0, W); e.por(0, W); e.por(0, W); e.perg = null!;
  const g = fichas(e)[0]; joga(e, FG, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === g.id) : -1); igual(fichas(e).length, 0, 'a ficha exilada não voltou');
});
prova('Felidar Guardian', '"outro": não pode mirar a si mesmo; "que você controla": só os meus (o do oponente não aparece); alvo opcional (pode recusar)', () => {
  const e = cenaFG([[0, GB], [1, HG]]); const l: string[] = [];
  joga(e, FG, (p: any) => { if (p.tipo === 'alvo') { l.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return alvoDe(e, GB)(p); } return -1; });
  ok(l.includes(GB) && l.includes(PL) && !l.includes(FG) && !l.includes(HG), 'lista: ' + l);
});
prova('Felidar Guardian', '"você pode": recusar deixa tudo como está (o Urso com marcadores mantém)', () => {
  const e = cenaFG([[0, GB, { obj: { marc: { '+1/+1': 2 } } }]]); let visto = '';
  joga(e, FG, (p: any) => { visto += p.tipo + ' '; return p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === undefined) : p.tipo === 'talvez' ? nao(p) : -1; });
  ok(visto.length > 0, 'a pergunta apareceu: ' + visto); ok(objN(e, 0, FG), 'Guardian entrou'); igual(marc(objN(e, 0, GB)), 2, 'o Urso não foi tocado');
});

// ---------- Electrostatic Field ----------
const EF = 'Electrostatic Field';
prova('Electrostatic Field', '{1}{R} criatura Muralha 0/4 com defensor (não ataca)', () => {
  ok(podeConjurar(cena({ campo: [[0, MT], [0, W]], mao: [[0, EF], A] }), EF), 'Mountain + Wastes'); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, EF], A] }), EF), 'sem vermelho não');
  const e = cena({ campo: [[0, MT], [0, W]], mao: [[0, EF], A] }); joga(e, EF); const o = objN(e, 0, EF); igual(pt(e, o), [0, 4]); ok(kw(e, o, 'defensor'), 'defensor'); ok(M.dadoDe(e, o).sub.includes('Wall'), 'Muralha');
});
prova('Electrostatic Field', 'quando EU conjuro mágica instantânea ou feitiço: 1 de dano a cada oponente (na conjuração, antes de resolver)', () => {
  const e = cena({ campo: [[0, EF], [0, MT], [1, GB]], mao: [[0, LB], A] }); M.avancar(e); conj(e, LB);
  if (e.perg && e.perg.tipo === 'alvo') respE(e, (o: any) => o.o !== undefined && e.objs[o.o].n === GB);
  igual(vida(e, 1), 39, 'o dano do Field veio na conjuração'); resolveTudo(e); igual(vida(e, 1), 39, 'o Bolt foi no Urso'); igual(vida(e, 0), 40); ok(!noCampo(e, 1).includes(GB), 'o Urso morreu');
  const f = cena({ campo: [[0, EF], [0, SW], [0, SW]], mao: [[0, 'Sign in Blood'], A] }); const d = vida(f, 1); joga(f, 'Sign in Blood', alvoJ(1)); igual(vida(f, 1), d - 1 - 2, 'feitiço: 1 do Field + 2 da Sign in Blood');
});
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
prova('Electrostatic Field', 'mágica de criatura não dispara; mágica do OPONENTE não dispara; duas mágicas = dois danos', () => {
  const e = cena({ campo: [[0, EF], [0, FO], [0, FO]], mao: [[0, GB], A] }); joga(e, GB); igual(vida(e, 1), 40, 'criatura: nada');
  const f = cena({ campo: [[0, EF]], mao: [A] }); f.por(1, LB, { zona: 'mao' }); f.por(1, MT); f.turno.ativo = 1; f.perg = null!; M.avancar(f); respE(f, (o: any) => o.a === 'conjurar' && f.objs[o.id].n === LB); resolveTudo(f, alvoJ(0)); igual(vida(f, 1), 40, 'a dele não faz o Field atirar nele'); igual(vida(f, 0), 37, 'o Bolt dele me acertou');
  const g = cena({ campo: [[0, EF], [0, MT], [0, MT]], mao: [[0, LB], [0, LB], A] }); M.avancar(g); conj(g, LB); resolveTudo(g, alvoJ(1)); conj(g, LB); resolveTudo(g, alvoJ(1)); igual(vida(g, 1), 40 - 3 - 3 - 2, 'dois Bolts: 2 do Field + 6');
});
prova('Electrostatic Field', 'com três jogadores o dano vai a CADA oponente (os dois), não a mim', () => {
  const e = cena({ jogs: 3, campo: [[0, EF], [0, MT]], mao: [[0, LB], A] }); M.avancar(e); conj(e, LB); if (e.perg && e.perg.tipo === 'alvo') respE(e, (o: any) => o.jog === 1);
  igual([vida(e, 0), vida(e, 1), vida(e, 2)], [40, 36, 39], 'Field (1) em cada oponente + Bolt (3) no alvo; eu não perco nada');
});
prova('Electrostatic Field', 'dois Electrostatic Field = 2 de dano por mágica', () => {
  const e = cena({ campo: [[0, EF], [0, EF], [0, MT]], mao: [[0, LB], A] }); M.avancar(e); conj(e, LB); if (e.perg && e.perg.tipo === 'alvo') respE(e, (o: any) => o.jog === 1); igual(vida(e, 1), 35, 'dois gatilhos (2) + Bolt (3)');
});

// ---------- Wild-Magic Sorcerer ----------
const WS = 'Wild-Magic Sorcerer', BG = 'Bonecrusher Giant', LE = 'Llanowar Elves';
const jogaFace = (e: any, n: string, face: number, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && o.face === face); resolveTudo(e, f); };
const alvoJog = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const proximoMeu = (e: any, f = (_p: any) => -1) => { andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); };
// biblioteca: Wastes (terra) no topo, depois Hill Giant (VM 3: não é MENOR que 3), depois Grizzly Bears (VM 2) — a cascata do Gigante (VM 3) paga o Urso
const cenaWS = (n: number, extra: any[] = [], semWS = false) => { const e = cena({ campo: [...(semWS ? [] : [[0, WS]]), ...terr(n, MT), ...extra], mao: [[0, BG], A] }); topoPara(e, GB, HG, W); return e; };
const cascata = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'jogar') : -1;
const aventura = (e: any) => { jogaFace(e, BG, 0, alvoJog(1)); ok(exil(e).includes(BG), 'Gigante em aventura no exílio'); };
prova('Wild-Magic Sorcerer', '{3}{R} criatura Orc Xamã Feiticeiro; precisa de vermelho', () => {
  ok(podeConjurar(cena({ campo: terr(4, MT), mao: [[0, WS], A] }), WS), 'quatro montanhas'); ok(!podeConjurar(cena({ campo: terr(4, W), mao: [[0, WS], A] }), WS), 'sem vermelho não'); ok(!podeConjurar(cena({ campo: terr(3, MT), mao: [[0, WS], A] }), WS), 'só três não');
  const e = cena({ campo: terr(4, MT), mao: [[0, WS], A] }); joga(e, WS); const o = objN(e, 0, WS); igual(pt(e, o), [4, 3]); ok(['Orc', 'Shaman', 'Sorcerer'].every(t => M.dadoDe(e, o).sub.includes(t)), 'tipos');
});
prova('Wild-Magic Sorcerer', 'a primeira mágica que conjuro DO EXÍLIO no turno tem cascata: o Gigante (VM 3) paga de graça o Urso (VM 2) e o Hill Giant (VM 3) vai ao fundo', () => {
  const e = cenaWS(6); aventura(e); conjDe(e, BG, 'exilio', cascata);
  ok(objN(e, 0, BG), 'o Gigante entrou'); ok(objN(e, 0, GB), 'cascata: o Urso entrou de graça'); ok(!noCampo(e, 0).includes(HG), 'o Hill Giant (VM 3, não menor) não foi conjurado'); igual(naZona(e, 0, 'grimorio').slice(0, 2).sort(), [HG, W].sort(), 'os exilados sem uso vão ao fundo');
});
prova('Wild-Magic Sorcerer', '"pode conjurar": recusar a cascata deixa o Urso fora do campo (vai ao fundo)', () => {
  const e = cenaWS(6); aventura(e); let visto = 0; conjDe(e, BG, 'exilio', (p: any) => { if (p.tipo === 'jogar') { visto++; return p.ops.findIndex((o: any) => o.a === 'fundo'); } return -1; }); igual(visto, 1, 'perguntou a cascata'); ok(objN(e, 0, BG), 'o Gigante entrou'); ok(!noCampo(e, 0).includes(GB), 'sem Urso');
});
prova('Wild-Magic Sorcerer', 'sem o Sorcerer em campo a mágica conjurada do exílio não tem cascata (controle)', () => {
  const e = cenaWS(6, [], true); aventura(e); conjDe(e, BG, 'exilio', cascata); ok(objN(e, 0, BG), 'o Gigante entrou'); ok(!noCampo(e, 0).includes(GB), 'sem cascata'); igual(e.jogs[0].zonas.grimorio.length, 30 + 3, 'biblioteca intacta');
});
prova('Wild-Magic Sorcerer', 'a mágica conjurada da MÃO não tem cascata (Bonecrusher Giant da mão com o Sorcerer em campo)', () => {
  const e = cenaWS(3); joga(e, BG, cascata); ok(objN(e, 0, BG), 'entrou'); ok(!noCampo(e, 0).includes(GB), 'da mão: sem cascata');
  const f = cenaWS(6); aventura(f); ok(!noCampo(f, 0).includes(GB), 'e o Stomp, conjurado da mão, também não tem cascata (Urso não entrou)');
});
prova('Wild-Magic Sorcerer', 'só a PRIMEIRA mágica do exílio em cada turno: o segundo Gigante exilado não tem cascata (o grimório só perde o que a primeira usou)', () => {
  const e = cena({ campo: [[0, WS], ...terr(10, MT)], mao: [[0, BG], [0, BG], A] }); topoPara(e, GB, HG, W, GB, HG, W);
  aventura(e); jogaFace(e, BG, 0, alvoJog(1)); igual(exil(e).filter((n: string) => n === BG).length, 2, 'dois Gigantes em aventura');
  const n0 = e.jogs[0].zonas.grimorio.length; conjDe(e, BG, 'exilio', cascata); igual(conta(e, GB), 1, '1ª do exílio: cascata'); const n1 = e.jogs[0].zonas.grimorio.length; ok(n1 < n0, 'a cascata mexeu na biblioteca');
  conjDe(e, BG, 'exilio', cascata); igual(conta(e, BG), 2, 'os dois Gigantes entraram'); igual(conta(e, GB), 1, '2ª do exílio no mesmo turno: sem cascata'); igual(e.jogs[0].zonas.grimorio.length, n1, 'biblioteca intacta na 2ª');
});
prova('Wild-Magic Sorcerer', 'no turno seguinte a primeira mágica do exílio tem cascata de novo', () => {
  const e = cena({ campo: [[0, WS], ...terr(10, MT)], mao: [[0, BG], [0, BG], A] }); topoPara(e, GB, HG, W, GB, HG, W);
  aventura(e); jogaFace(e, BG, 0, alvoJog(1)); conjDe(e, BG, 'exilio', cascata); igual(conta(e, GB), 1, 'turno 1: cascata'); proximoMeu(e, sim); ok(exil(e).includes(BG), 'o 2º Gigante segue no exílio');
  conjDe(e, BG, 'exilio', cascata); igual(conta(e, BG), 2, 'entrou'); igual(conta(e, GB), 2, 'turno 2: cascata de novo (outro Urso)');
});
prova('Wild-Magic Sorcerer', 'mágica conjurada do CEMITÉRIO (escape do Woe Strider) não é "do exílio": sem cascata', () => {
  const e = cena({ campo: [[0, WS], [0, SW], [0, SW], ...terr(3, W)], mao: [A] }); topoPara(e, GB, HG, W); e.por(0, 'Woe Strider', { zona: 'cemiterio' }); for (const n of [GB, GB, HG, HG]) e.por(0, n, { zona: 'cemiterio' });
  conjDe(e, 'Woe Strider', 'cemiterio', ou(sim, nao)); ok(objN(e, 0, 'Woe Strider'), 'escapou'); igual(conta(e, GB), 0, 'sem cascata');
});

// ---------- Chainer, Nightmare Adept ----------
const CH = 'Chainer, Nightmare Adept';
const fichas0 = (e: any) => fichas(e).length;
const descarta = (e: any, n: string) => (p: any) => ['escolherCarta', 'descartar'].includes(p.tipo) || p.tipo === 'custo' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === n) : -1;
const cenaCH = (cemit_: string[], extra: any[] = [], mao_: any[] = [A]) => { const e = cena({ campo: [[0, CH], ...extra], mao: mao_ }); for (const n of cemit_) e.por(0, n, { zona: 'cemiterio' }); return e; };
prova('Chainer, Nightmare Adept', '{2}{B}{R} criatura lendária Humano Minion 3/2; precisa de preto e vermelho', () => {
  ok(podeConjurar(cena({ campo: [[0, SW], [0, MT], ...terr(2, W)], mao: [[0, CH], A] }), CH), 'B + R + 2'); ok(!podeConjurar(cena({ campo: [[0, SW], ...terr(3, W)], mao: [[0, CH], A] }), CH), 'sem vermelho não'); ok(!podeConjurar(cena({ campo: [[0, MT], ...terr(3, W)], mao: [[0, CH], A] }), CH), 'sem preto não');
  const e = cena({ campo: [[0, SW], [0, MT], ...terr(2, W)], mao: [[0, CH], A] }); joga(e, CH); const o = objN(e, 0, CH); igual(pt(e, o), [3, 2]); ok(M.dadoDe(e, o).super.includes('Legendary') && ['Human', 'Minion'].every(t => M.dadoDe(e, o).sub.includes(t)), 'tipos');
});
prova('Chainer, Nightmare Adept', 'descarte um card: este turno posso conjurar UMA criatura do meu cemitério (sem a habilidade ela não aparece)', () => {
  const e = cenaCH([GB], terr(2, FO), [[0, HG], A]); ok(!podeDe(e, GB, 'cemiterio'), 'sem ativar: não pode'); const m = mao(e);
  ativa(e, CH); resolveTudo(e, descarta(e, HG)); igual(mao(e), m - 1, 'descartei uma'); ok(cemit(e).includes(HG), 'Hill Giant no cemitério');
  conjDe(e, GB, 'cemiterio'); ok(objN(e, 0, GB), 'o Urso saiu do cemitério'); ok(!cemit(e).includes(GB), 'não está mais lá');
});
prova('Chainer, Nightmare Adept', 'o custo é o descarte: sem carta na mão não ativa; e é uma criatura só (a segunda do cemitério não pode, mesmo com mana)', () => {
  const a = cenaCH([GB], terr(2, FO), []); M.avancar(a); ok(!a.perg.ops.some((o: any) => o.a === 'ativar' && a.objs[o.id].n === CH), 'mão vazia: sem ativar');
  const e = cenaCH([GB, HG], terr(6, FO)); ativa(e, CH); resolveTudo(e, descarta(e, 'Ornithopter')); conjDe(e, GB, 'cemiterio'); ok(objN(e, 0, GB), 'primeira entrou'); ok(!podeDe(e, HG, 'cemiterio'), 'a segunda não');
});
prova('Chainer, Nightmare Adept', 'só criatura: Lightning Bolt no cemitério não é jogável; e só do MEU cemitério (a criatura do oponente não)', () => {
  const e = cenaCH([LB], [[0, MT], ...terr(2, FO)]); e.por(1, HG, { zona: 'cemiterio' }); ativa(e, CH); resolveTudo(e, descarta(e, 'Ornithopter'));
  ok(!podeDe(e, LB, 'cemiterio'), 'Bolt não'); ok(!podeDe(e, HG, 'cemiterio'), 'criatura do cemitério do oponente não');
});
prova('Chainer, Nightmare Adept', '"só uma vez por turno": a segunda ativação não é oferecida no mesmo turno (e no seguinte volta)', () => {
  const e = cenaCH([], [], [A, [0, GB], [0, HG]]); ativa(e, CH); resolveTudo(e, descarta(e, GB)); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === CH), 'segunda vez não');
  proximoMeu(e); M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === CH), 'no turno seguinte sim');
});
prova('Chainer, Nightmare Adept', 'a permissão vale só ESTE turno: no turno seguinte (sem ativar) a criatura do cemitério não pode ser conjurada', () => {
  const e = cenaCH([GB], terr(2, FO), [[0, HG], A]); ativa(e, CH); resolveTudo(e, descarta(e, HG)); proximoMeu(e); ok(!podeDe(e, GB, 'cemiterio'), 'expirou');
});
prova('Chainer, Nightmare Adept', 'criatura conjurada do cemitério (não da mão) ganha pressa até o MEU próximo turno: mantém no turno do oponente e perde ao começar o meu', () => {
  const e = cenaCH([GB], terr(2, FO), [[0, HG], A]); ativa(e, CH); resolveTudo(e, descarta(e, HG)); conjDe(e, GB, 'cemiterio'); const g = objN(e, 0, GB); ok(kw(e, g, 'pressa'), 'pressa agora');
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); ok(kw(e, objN(e, 0, GB), 'pressa'), 'ainda tem pressa no turno dele');
  andaAte(e, 'principal1'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 0); ok(!kw(e, objN(e, 0, GB), 'pressa'), 'no meu turno seguinte já acabou');
});
prova('Chainer, Nightmare Adept', 'criatura conjurada da MÃO não ganha pressa; nem a ficha (Goat do Woe Strider) nem o próprio Woe Strider', () => {
  const e = cenaCH([], [[0, SW], [0, SW], [0, SW]], [[0, 'Woe Strider'], [0, GB], A]); joga(e, 'Woe Strider'); const w = objN(e, 0, 'Woe Strider'); ok(w, 'entrou'); ok(!kw(e, w, 'pressa'), 'da mão: sem pressa'); igual(fichas0(e), 1, 'o Goat veio');
  ok(!kw(e, fichas(e)[0], 'pressa'), 'ficha sem pressa');
});
prova('Chainer, Nightmare Adept', 'criatura que entra sem ser conjurada (Reassembling Skeleton volta do cemitério pela habilidade) ganha pressa', () => {
  const e = cenaCH(['Reassembling Skeleton'], [[0, SW], [0, SW]]); M.avancar(e); ativa(e, 'Reassembling Skeleton'); resolveTudo(e); const s = objN(e, 0, 'Reassembling Skeleton'); ok(s, 'voltou'); ok(kw(e, s, 'pressa'), 'pressa (não foi conjurada da mão)');
});
prova('Chainer, Nightmare Adept', 'comandante conjurado da zona de comando também ganha pressa ("não da sua mão")', () => {
  const e = cena({ cmd: [GB], campo: [[0, CH], ...terr(2, FO)], mao: [A] }); conjDe(e, GB, 'comando'); const g = objN(e, 0, GB); ok(g, 'entrou'); ok(kw(e, g, 'pressa'), 'pressa');
});

// ---------- Illusionist's Bracers ----------
const IB = "Illusionist's Bracers", PP = 'Prodigal Pyromancer', RS = 'Reassembling Skeleton';
const alvoQ = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const equipaB = (e: any, alvo: string) => { M.avancar(e); ativa(e, IB); resolveTudo(e, alvoQ(e, alvo, 0)); };
prova("Illusionist's Bracers", '{2} artefato Equipamento; equipar {3} (sem mana para o equipar não oferece)', () => {
  ok(podeConjurar(cena({ campo: terr(2, W), mao: [[0, IB], A] }), IB), '{2}'); ok(!podeConjurar(cena({ campo: terr(1, W), mao: [[0, IB], A] }), IB), 'só {1} não');
  const e = cena({ campo: terr(2, W), mao: [[0, IB], A] }); joga(e, IB); const o = objN(e, 0, IB); ok(M.temTipo(e, o, 'Artifact') && M.dadoDe(e, o).sub.includes('Equipment'), 'Equipamento');
  const a = cena({ campo: [[0, IB], [0, GB], ...terr(2, W)], mao: [A] }); M.avancar(a); ok(!a.perg.ops.some((q: any) => q.a === 'ativar' && a.objs[q.id].n === IB), 'com {2} não equipa ({3})');
  const b = cena({ campo: [[0, IB], [0, GB], ...terr(3, W)], mao: [A] }); equipaB(b, GB); igual(virados(b, W), 3, 'paguei {3}'); igual(objN(b, 0, IB).anexo && objN(b, 0, IB).anexo.id, objN(b, 0, GB).id, 'o Bracers ficou anexo ao Urso');
});
prova("Illusionist's Bracers", 'habilidade ativada (não de mana) da criatura equipada é copiada: Prodigal Pyromancer causa 1 + 1 = 2 de dano', () => {
  const e = cena({ campo: [[0, IB], [0, PP], ...terr(3, W)], mao: [A] }); equipaB(e, PP); const v = vida(e, 1);
  M.avancar(e); ativa(e, PP); resolveTudo(e, alvoJog(1)); igual(vida(e, 1), v - 2, 'a original e a cópia (2 de dano)');
});
prova("Illusionist's Bracers", '"pode escolher novos alvos": a cópia mira outra coisa (original no jogador, cópia no Reassembling Skeleton 1/1 do oponente)', () => {
  const e = cena({ campo: [[0, IB], [0, PP], [1, RS], ...terr(3, W)], mao: [A] }); equipaB(e, PP); const v = vida(e, 1); let n = 0; const vistos: string[] = [];
  M.avancar(e); ativa(e, PP); resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') { n++; vistos.push(p.ops.map((o: any) => o.jog !== undefined ? 'J' + o.jog : e.objs[o.o]?.n).join()); return n === 1 ? alvoJog(1)(p) : alvoQ(e, RS)(p); } return -1; });
  ok(n >= 2, 'perguntou alvo da cópia: ' + vistos.join(' | ')); igual(vida(e, 1), v - 1, 'só um dano no jogador'); ok(cemit(e, 1).includes(RS), 'o Skeleton morreu com o outro dano');
});
prova("Illusionist's Bracers", 'habilidade de MANA da equipada não é copiada: Llanowar Elves equipado rende só {G} (Grizzly Bears {1}{G} não sai)', () => {
  const e = cena({ campo: [[0, IB], [0, LE], ...terr(3, W)], mao: [A] }); equipaB(e, LE); igual(objN(e, 0, IB).anexo.id, objN(e, 0, LE).id, 'equipou o Elves');
  e.por(0, GB, { zona: 'mao' }); e.perg = null!; ok(!podeConjurar(e, GB), 'o Elves equipado dá só {G}: faltou a segunda mana (os Wastes viraram no equipar)'); igual(e.pilha.length, 0);
});
prova("Illusionist's Bracers", 'sem equipar não copia: Pyromancer sem o Bracers anexado causa só 1', () => {
  const e = cena({ campo: [[0, IB], [0, PP]], mao: [A] }); const v = vida(e, 1); M.avancar(e); ativa(e, PP); resolveTudo(e, alvoJog(1)); igual(vida(e, 1), v - 1, 'sem cópia');
});
prova("Illusionist's Bracers", 'só a criatura EQUIPADA: um segundo Prodigal Pyromancer sem equipamento causa só 1', () => {
  const e = cena({ campo: [[0, IB], [0, PP], [0, PP], ...terr(3, W)], mao: [A] }); const ids = e.campo.filter((i: number) => e.objs[i].n === PP); const [com, sem] = ids;
  M.avancar(e); ativa(e, IB); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === com) : -1); igual(objN(e, 0, IB).anexo.id, com, 'equipou o primeiro');
  const usa = (id: number) => { M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && o.id === id); ok(k >= 0, 'ativar oferecido'); const { passo, n } = e.turno; M.responder(e, k, (x: any) => x.turno.passo !== passo || x.turno.n !== n); resolveTudo(e, alvoJog(1)); };
  const v = vida(e, 1); usa(sem); igual(vida(e, 1), v - 1, 'o sem equipamento: só 1'); usa(com); igual(vida(e, 1), v - 1 - 2, 'o equipado: 2');
});
prova("Illusionist's Bracers", 'trocar de portador: depois de equipar o outro Pyromancer, é ele que copia (o primeiro volta a causar só 1)', () => {
  const e = cena({ campo: [[0, IB], [0, PP], [0, GB], ...terr(6, W)], mao: [A] }); equipaB(e, PP); equipaB(e, GB); igual(objN(e, 0, IB).anexo.id, objN(e, 0, GB).id, 'agora no Urso'); const v = vida(e, 1); M.avancar(e); ativa(e, PP); resolveTudo(e, alvoJog(1)); igual(vida(e, 1), v - 1, 'o Pyromancer não está mais equipado');
});
prova("Illusionist's Bracers", 'o equipar é habilidade do EQUIPAMENTO, não da criatura equipada: equipar o Urso com o Bracers já nele não cria cópia (um só anexo, pilha vazia)', () => {
  const e = cena({ campo: [[0, IB], [0, GB], ...terr(6, W)], mao: [A] }); equipaB(e, GB); equipaB(e, GB); igual(e.pilha.length, 0, 'pilha vazia'); igual(conta(e, IB), 1, 'um Bracers'); igual(objN(e, 0, IB).anexo.id, objN(e, 0, GB).id);
});

// ---------- Horizon Explorer ----------
const HE = 'Horizon Explorer', GGd = 'Gruul Guildgate';
const ataque = (e: any, nomes: string[], alvo: any = { jog: 1 }) => { ate(e, 'atacar'); for (const n of nomes) atacaCom(e, objN(e, 0, n), alvo); fecha(e, 'atacar'); andaAte(e, 'principal2'); };
const landers = (e: any, j = 0) => fichas(e, j).filter((o: any) => o.n === 'Lander');
prova('Horizon Explorer', '{2}{G} criatura Inseto Batedor 2/4', () => {
  ok(podeConjurar(cena({ campo: [[0, FO], ...terr(2, W)], mao: [[0, HE], A] }), HE), '{2}{G}'); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, HE], A] }), HE), 'sem verde não');
  const e = cena({ campo: [[0, FO], ...terr(2, W)], mao: [[0, HE], A] }); joga(e, HE); const o = objN(e, 0, HE); igual(pt(e, o), [2, 4]); ok(['Insect', 'Scout'].every(t => M.dadoDe(e, o).sub.includes(t)), 'Inseto Batedor');
});
prova('Horizon Explorer', 'terrenos que EU controlo entram desvirados mesmo os que entram virados (Gruul Guildgate; Botanical Sanctum com três outros)', () => {
  const c = cena({ mao: [[0, GGd], A] }); ok(jogaTerreno(c, GGd).virada, 'controle: sem Explorer o Gate entra virado');
  const e = cena({ campo: [[0, HE]], mao: [[0, GGd], A] }); ok(!jogaTerreno(e, GGd).virada, 'com Explorer entra desvirado');
  const f = cena({ campo: [[0, HE], ...terr(3, FO)], mao: [[0, BSa], A] }); ok(!jogaTerreno(f, BSa).virada, 'Sanctum com três outros: desvirado');
});
prova('Horizon Explorer', 'terreno do OPONENTE continua entrando virado (só os "que você controla")', () => {
  const e = cena({ campo: [[0, HE]], mao: [A] }); e.por(1, GGd, { zona: 'mao' }); e.turno.ativo = 1; e.turno.feito = false; e.perg = null!; M.avancar(e);
  respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === GGd); resolveTudo(e); ok(objN(e, 1, GGd).virada, 'o Gate dele entrou virado');
});
prova('Horizon Explorer', 'quando EU ataco um jogador com criaturas: uma ficha Lander (artefato) — uma só mesmo com duas atacantes', () => {
  const e = cena({ campo: [[0, HE], [0, GB], [0, HG]], mao: [A] }); igual(landers(e).length, 0); ataque(e, [GB, HG]); igual(landers(e).length, 1, 'um Lander por ataque');
  const l = landers(e)[0]; ok(M.temTipo(e, l, 'Artifact'), 'artefato');
  const f = cena({ campo: [[0, HE], [0, GB]], mao: [A] }); ataque(f, [GB]); igual(landers(f).length, 1, 'atacante sozinha também');
});
prova('Horizon Explorer', 'sem atacar não vem Lander; atacar só com o Explorer (ele mesmo) também conta', () => {
  const e = cena({ campo: [[0, HE], [0, GB]], mao: [A] }); ate(e, 'atacar'); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual(landers(e).length, 0, 'ninguém atacou');
  const f = cena({ campo: [[0, HE]], mao: [A] }); ataque(f, [HE]); igual(landers(f).length, 1, 'o Explorer atacando');
});
reprovada('Horizon Explorer', 'três jogadores: atacando os DOIS oponentes vêm dois Landers (ruling: "uma vez para cada jogador que você ataca")', 'o motor cria só um Lander quando ataco dois jogadores no mesmo combate', () => {
  const e = cena({ jogs: 3, campo: [[0, HE], [0, GB], [0, HG]], mao: [A] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB), { jog: 1 }); atacaCom(e, objN(e, 0, HG), { jog: 2 }); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual(landers(e).length, 2, 'um por jogador atacado');
});
prova('Horizon Explorer', 'três jogadores: duas criaturas contra o MESMO oponente continuam sendo um Lander só', () => {
  const e = cena({ jogs: 3, campo: [[0, HE], [0, GB], [0, HG]], mao: [A] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB), { jog: 2 }); atacaCom(e, objN(e, 0, HG), { jog: 2 }); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual(landers(e).length, 1, 'um só');
});
prova('Horizon Explorer', 'ataque do oponente a mim não me dá Lander ("você ataca")', () => {
  const e = cena({ campo: [[0, HE]], mao: [A] }); e.por(1, GB); e.turno.ativo = 1; e.perg = null!; andaAte(e, 'principal2'); igual(landers(e).length, 0, 'sem Lander');
});
prova('Horizon Explorer', 'o Lander: {2},{T}, sacrifique: busca terreno básico e o põe no campo — e com o Explorer ele entra DESVIRADO', () => {
  const e = cena({ campo: [[0, HE], [0, GB], ...terr(2, W)], mao: [A] }); e.por(0, FO, { zona: 'grimorio' }); ataque(e, [GB]); const l = landers(e)[0]; ok(l, 'Lander');
  l.doente = false; const t0 = noCampo(e, 0).filter((x: string) => x === FO).length; for (const i of e.campo) if (e.objs[i].n === W) e.objs[i].virada = false; segue(e); e.perg = null!;
  M.avancar(e); ativa(e, 'Lander'); resolveTudo(e, (p: any) => p.tipo === 'buscar' || p.tipo === 'escolherCarta' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id]?.n === FO) : -1);
  igual(noCampo(e, 0).filter((x: string) => x === FO).length, t0 + 1, 'Floresta no campo'); ok(!objN(e, 0, FO).virada, 'desvirada por causa do Explorer'); ok(!landers(e).length, 'o Lander foi sacrificado');
});

// ---------- Woe Strider ----------
const WSt = 'Woe Strider';
const vid = (e: any, onde: 'topo' | 'fundo', vistos: string[] = []) => (p: any) => { if (p.tipo === 'videncia') { vistos.push(p.tipo); return p.ops.findIndex((x: any) => x.a === onde); } return -1; };
prova('Woe Strider', '{2}{B} criatura Horror 3/2; precisa de preto', () => {
  ok(podeConjurar(cena({ campo: [[0, SW], ...terr(2, W)], mao: [[0, WSt], A] }), WSt), 'Swamp + 2'); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, WSt], A] }), WSt), 'sem preto não'); ok(!podeConjurar(cena({ campo: [[0, SW], [0, W]], mao: [[0, WSt], A] }), WSt), 'só duas não');
  const e = cena({ campo: [[0, SW], ...terr(2, W)], mao: [[0, WSt], A] }); joga(e, WSt); const o = objN(e, 0, WSt); igual(pt(e, o), [3, 2]); ok(M.dadoDe(e, o).sub.includes('Horror'), 'Horror');
});
prova('Woe Strider', 'entra: cria uma ficha Goat 0/1 branca (criatura)', () => {
  const e = cena({ campo: [[0, SW], ...terr(2, W)], mao: [[0, WSt], A] }); joga(e, WSt); const f = fichas(e); igual(f.length, 1, 'uma ficha'); const g = f[0];
  igual(pt(e, g), [0, 1]); ok(M.dadoDe(e, g).sub.includes('Goat'), 'Goat'); ok(M.temTipo(e, g, 'Creature'), 'criatura'); igual(M.dadoDe(e, g).cores, 'W', 'branca'); igual(fichas(e, 1).length, 0, 'do oponente nenhuma');
});
prova('Woe Strider', 'sacrifique outra criatura: vidência 1 (sem mana) — o Goat vai ao cemitério (ficha some) e posso pôr a carta vista no fundo', () => {
  const e = cena({ campo: [[0, SW], ...terr(2, W)], mao: [[0, WSt], A] }); e.por(0, GB, { zona: 'grimorio' }); const topo0 = e.jogs[0].zonas.grimorio.slice(-1)[0]; joga(e, WSt); const g = fichas(e)[0]; const vistos: string[] = [];
  M.avancar(e); ativa(e, WSt); resolveTudo(e, (p: any) => p.tipo === 'escolherCarta' || p.tipo === 'custo' || p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.id === g.id) : vid(e, 'fundo', vistos)(p));
  ok(!e.campo.includes(g.id), 'Goat sacrificado'); igual(vistos.length, 1, 'uma vidência'); igual(e.jogs[0].zonas.grimorio[0], topo0, 'a carta vista foi ao fundo'); ok(objN(e, 0, WSt), 'o Strider continua');
});
prova('Woe Strider', 'vidência 1: também posso manter a carta no topo', () => {
  const e = cena({ campo: [[0, SW], ...terr(2, W)], mao: [[0, WSt], A] }); e.por(0, GB, { zona: 'grimorio' }); const topo0 = e.jogs[0].zonas.grimorio.slice(-1)[0]; joga(e, WSt); const vistos: string[] = [];
  M.avancar(e); ativa(e, WSt); resolveTudo(e, (p: any) => p.tipo === 'escolherCarta' || p.tipo === 'custo' || p.tipo === 'alvo' ? 0 : vid(e, 'topo', vistos)(p)); igual(vistos.length, 1, 'uma vidência'); igual(e.jogs[0].zonas.grimorio.slice(-1)[0], topo0, 'ficou no topo');
});
prova('Woe Strider', '"outra" criatura: sozinho (sem Goat nem outra criatura) não se sacrifica — a habilidade nem é oferecida; e a ficha do oponente não serve (só minhas)', () => {
  const e = cena({ campo: [[0, WSt], [1, GB]], mao: [A] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === WSt), 'sozinho: não oferece (o Urso do oponente não vale)');
  const f = cena({ campo: [[0, WSt], [0, GB]], mao: [A] }); M.avancar(f); ok(f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === WSt), 'com um Urso meu: oferece');
});
prova('Woe Strider', 'pode sacrificar quantas vezes quiser (sem limite): duas criaturas = duas vidências', () => {
  const e = cena({ campo: [[0, WSt], [0, GB], [0, HG]], mao: [A] }); let n = 0; const f = (p: any) => { if (p.tipo === 'videncia') { n++; return 0; } return p.tipo === 'escolherCarta' || p.tipo === 'custo' || p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n !== WSt) : -1; };
  M.avancar(e); ativa(e, WSt); resolveTudo(e, f); M.avancar(e); ativa(e, WSt); resolveTudo(e, f); igual(n, 2, 'duas vidências'); ok(cemit(e).includes(GB) && cemit(e).includes(HG), 'as duas foram sacrificadas'); ok(objN(e, 0, WSt), 'Strider fica');
});
const cenaFuga = (outras: string[], mana: any[]) => { const e = cena({ campo: mana, mao: [A] }); e.por(0, WSt, { zona: 'cemiterio' }); for (const n of outras) e.por(0, n, { zona: 'cemiterio' }); return e; };
prova('Woe Strider', 'escapar {3}{B}{B}, exilando quatro OUTROS cards: o Strider volta do cemitério', () => {
  const e = cenaFuga([GB, GB, HG, HG], [[0, SW], [0, SW], ...terr(3, W)]); ok(podeDe(e, WSt, 'cemiterio'), 'pode escapar'); conjDe(e, WSt, 'cemiterio'); ok(objN(e, 0, WSt), 'voltou ao campo'); ok(!cemit(e).includes(WSt), 'saiu do cemitério');
  igual(exil(e).length, 4, 'exilou exatamente quatro'); igual(cemit(e).length, 0, 'o cemitério esvaziou'); igual(virados(e, SW) + virados(e, W), 5, 'paguei cinco');
});
prova('Woe Strider', 'foge com DOIS marcadores +1/+1: 5/4, e a entrada cria outro Goat', () => {
  const e = cenaFuga([GB, GB, HG, HG], [[0, SW], [0, SW], ...terr(3, W)]); conjDe(e, WSt, 'cemiterio'); const o = objN(e, 0, WSt); igual(marc(o), 2, 'dois marcadores'); igual(pt(e, o), [5, 4]); igual(fichas(e).length, 1, 'novo Goat');
});
prova('Woe Strider', 'só com TRÊS outros no cemitério não escapa (precisa de quatro, sem contar a si mesmo) — nem pelo custo normal {2}{B}', () => {
  const e = cenaFuga([GB, GB, HG], [[0, SW], [0, SW], ...terr(3, W)]); ok(!podeDe(e, WSt, 'cemiterio'), 'três outros: não escapa e o custo normal não vale do cemitério');
});
prova('Woe Strider', 'escapar pede {B}{B}: com só um Swamp (e quatro Wastes) não escapa; sem 5 de mana também não', () => {
  ok(!podeDe(cenaFuga([GB, GB, HG, HG], [[0, SW], ...terr(4, W)]), WSt, 'cemiterio'), 'só um {B}'); ok(!podeDe(cenaFuga([GB, GB, HG, HG], [[0, SW], [0, SW], ...terr(2, W)]), WSt, 'cemiterio'), 'só quatro de mana');
});
prova('Woe Strider', 'com mais de quatro no cemitério eu escolho quais exilar (os outros ficam); o próprio Strider nunca é exilado', () => {
  const e = cenaFuga([GB, GB, HG, HG, SA], [[0, SW], [0, SW], ...terr(3, W)]); const l: string[] = [];
  conjDe(e, WSt, 'cemiterio', (p: any) => { if (p.ops && p.ops.some((o: any) => o.id !== undefined)) { l.push(...p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n)); const k = p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n !== SA); return k; } return -1; });
  ok(objN(e, 0, WSt), 'escapou'); igual(exil(e).length, 4, 'exilou quatro'); igual(cemit(e).length, 1, 'ficou um'); ok(!exil(e).includes(WSt), 'ele mesmo não'); ok(l.length > 0 && !l.includes(WSt), 'o Strider não aparece na lista de exilar: ' + l);
});
prova('Woe Strider', 'se morrer de novo vai ao cemitério (não ao exílio) e pode escapar outra vez', () => {
  const e = cenaFuga([GB, GB, HG, HG], [[0, SW], [0, SW], ...terr(3, W)]); conjDe(e, WSt, 'cemiterio'); sai(e, objN(e, 0, WSt)); ok(cemit(e).includes(WSt), 'voltou ao cemitério (não foi exilado)');
  for (const n of [GB, GB, HG, HG]) e.por(0, n, { zona: 'cemiterio' }); for (const i of e.campo) e.objs[i].virada = false; ok(podeDe(e, WSt, 'cemiterio'), 'pode escapar de novo');
});
prova('Woe Strider', 'conjurado da mão (custo normal {2}{B}) entra sem marcadores: 3/2', () => {
  const e = cena({ campo: [[0, SW], ...terr(2, W)], mao: [[0, WSt], A] }); joga(e, WSt); igual(marc(objN(e, 0, WSt)), 0); igual(pt(e, objN(e, 0, WSt)), [3, 2]);
});
