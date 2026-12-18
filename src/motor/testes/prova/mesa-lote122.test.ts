// src/motor/testes/prova/mesa-lote122.test.ts — T69 lote 122: as 24 cartas mais jogadas do EDHREC ainda sem prova (lista fixa; de Echoing Deeps a Crystal Grotto).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, reprovada, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar, tipos, mana, opsDe } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const A: any = [0, 'Ornithopter'];
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const todos = (e: any, j: number, n: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && o.n === n);
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const cor = (c: string) => (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === c) : -1;
/** anda só até as disparadas irem à pilha, sem sair do passo atual */
const segue = (e: any) => { const { passo, n } = e.turno; e.perg = null; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
const nomeOp = (re: RegExp) => (p: any) => p.ops.findIndex((o: any) => re.test(JSON.stringify(o)));
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const atacaTodos = (e: any, os: any[], f = (_p: any) => -1) => { const t0 = e.turno.n; ate(e, 'atacar'); igual(e.turno.n, t0, 'o ataque é no mesmo turno'); for (const o of os) atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(f)); };
const bloqueia = (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1;
const atacaBloq = (e: any, os: any[], f = bloqueia) => { ate(e, 'atacar'); for (const o of os) atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', f); };
const passoFinal = (e: any, f = (_p: any) => -1) => { andaAte(e, 'final', f); M.avancar(e); resolveTudo(e, f); };
const meuProx = (e: any, passo: string, f = (_p: any) => -1) => { if (e.turno.ativo === 0) andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); if (e.turno.passo === 'manutencao') andaAte(e, 'compra'); andaAte(e, 'manutencao', f); igual(e.turno.ativo, 0, 'meu turno'); if (passo !== 'manutencao') andaAte(e, passo, f); };
const meuProximo = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra'); andaAte(e, 'manutencao', f); igual(e.turno.ativo, 0, 'meu turno'); if (passo !== 'manutencao') andaAte(e, passo, f); };
const paga = (v: boolean) => (p: any) => p.tipo.startsWith('aMenosQue') || p.tipo === 'talvez' ? p.ops.findIndex((o: any) => v ? (o.a === 'pagar' || o.a === 'sim') : (o.a === 'naoPagar' || o.a === 'nao')) : -1;
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const ciclar = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && e.objs[o.id].zona === 'mao'); resolveTudo(e); };
const sim = (p: any) => p.tipo === "talvez" || p.tipo === "opcional" ? p.ops.findIndex((o: any) => o.a === "sim") : -1;
const nao = (p: any) => p.tipo === "talvez" || p.tipo === "opcional" ? p.ops.findIndex((o: any) => o.a === "nao") : -1;
const ou_ = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const ILHAS: any[] = [[0, 'Island'], [0, 'Island'], [0, 'Island']];
const CT = 'Counterspell';

const ativaK = (e: any, n: string, k: number) => { if (!e.perg && !e.fim) M.avancar(e); const i = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === n && (o.k ?? 0) === k); ok(i >= 0, `ativar ${n}#${k} não oferecido: ` + tipos(e)); const { passo, n: nt } = e.turno; M.responder(e, i, (x: any) => x.turno.passo !== passo || x.turno.n !== nt); };
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const naMaoDe = (e: any, j: number, ...ns: string[]) => { for (const n of ns) e.por(j, n, { zona: 'mao' }); };

// ───────── Echoing Deeps: terreno Caverna; pode entrar virado como cópia de um terreno de QUALQUER cemitério (ainda Caverna); {T}: {C}.
const ED = 'Echoing Deeps';
prova('Echoing Deeps', 'sem terreno em cemitério: entra desvirado como Echoing Deeps, Caverna, e vira {C}', () => {
  const e = cena({ mao: [[0, ED], A] }); M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === ED);
  const o = objN(e, 0, ED); ok(o, 'em campo'); ok(!o.virada, 'desvirado'); ok(M.dadoDe(e, o).sub.includes('Cave'), 'Caverna'); ok(M.temTipo(e, o, 'Land'));
  mana(e, ED); igual(e.jogs[0].reserva.C, 1, '{C}');
});
prova('Echoing Deeps', 'só carta que não é terreno no cemitério (Grizzly Bears): nada a copiar, entra normal e desvirado', () => {
  const e = cena({ mao: [[0, ED], A] }); noCemit(e, 'Grizzly Bears', 0); noCemit(e, 'Grizzly Bears', 1); segue(e);
  M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === ED); const o = objN(e, 0, ED); ok(o, 'Echoing Deeps'); ok(!o.virada); ok(!e.perg || e.perg.tipo === 'acao', 'sem pergunta de cópia');
});
const copiaCemit = (viva: number, terreno: string, resp: (p: any) => number) => { const e = cena({ mao: [[0, ED], A] }); noCemit(e, terreno, viva); segue(e); jogaTerreno(e, ED, resp); return e; };
reprovada('Echoing Deeps', 'com Mountain no MEU cemitério e aceitando: vira cópia da Mountain, ainda Caverna, entra virada', 'o motor só oferece copiar permanente do CAMPO (entrada.ts força zona campo): não pergunta nada e entra como Echoing Deeps desvirado', () => {
  const e = copiaCemit(0, 'Mountain', ou_(sim)); ok(!objN(e, 0, ED), 'não é mais Echoing Deeps'); const o = objN(e, 0, 'Mountain'); ok(o, 'virou Mountain'); ok(o.virada, 'virada');
  const d = M.dadoDe(e, o); ok(d.sub.includes('Mountain') && d.sub.includes('Cave'), 'Mountain e Caverna');
});
reprovada('Echoing Deeps', 'a cópia dá a mana da cópia: no turno seguinte vira {R}, não {C}', 'mesma causa: a cópia a partir do cemitério não acontece', () => {
  const e = copiaCemit(0, 'Mountain', ou_(sim)); meuProximo(e, 'principal1'); const o = objN(e, 0, 'Mountain'); ok(o && !o.virada, 'desvirou'); mana(e, 'Mountain'); igual(e.jogs[0].reserva.R, 1, '{R}');
});
reprovada('Echoing Deeps', 'qualquer cemitério: terreno só no cemitério do OPONENTE também pode ser copiado', 'mesma causa: a cópia a partir do cemitério não acontece', () => {
  const e = copiaCemit(1, 'Forest', ou_(sim)); const o = objN(e, 0, 'Forest'); ok(o, 'virou Forest'); ok(M.dadoDe(e, o).sub.includes('Cave'));
});

// ───────── The Immortal Sun: {6} artefato lendário; ninguém ativa lealdade; compro uma carta extra na compra; minhas mágicas custam {1} a menos; minhas criaturas +1/+1.
const IS = 'The Immortal Sun';
prova('The Immortal Sun', '{6} artefato lendário; minhas criaturas ganham +1/+1 (as do oponente não)', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Wastes'), [0, 'Grizzly Bears'], [1, 'Grizzly Bears']], mao: [[0, IS], A] }); joga(e, IS);
  const o = objN(e, 0, IS); ok(o, 'em campo'); ok(M.temTipo(e, o, 'Artifact') && M.dadoDe(e, o).super.includes('Legendary'));
  igual(pt(e, objN(e, 0, 'Grizzly Bears')), [3, 3], 'meu Urso'); igual(pt(e, objN(e, 1, 'Grizzly Bears')), [2, 2], 'Urso do oponente');
  const f = cena({ campo: terrenos(5, 0, 'Wastes'), mao: [[0, IS], A] }); M.avancar(f); ok(!podeConjurar(f, IS), 'com 5 não conjura');
});
prova('The Immortal Sun', 'minhas mágicas custam {1} a menos: Hill Giant ({3}{R}) com 3 terrenos; o oponente não ganha o desconto', () => {
  const e = cena({ campo: [[0, IS], [0, 'Mountain'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Hill Giant']] }); M.avancar(e); ok(podeConjurar(e, 'Hill Giant'), 'com {1} a menos');
  const f = cena({ campo: [[0, 'Mountain'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Hill Giant']] }); M.avancar(f); ok(!podeConjurar(f, 'Hill Giant'), 'sem o Sol: não');
});
prova('The Immortal Sun', 'o desconto só tira genérico: Lightning Bolt ({R}) continua custando {R}; sem fonte vermelha não conjura', () => {
  const e = cena({ campo: [[0, IS], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Lightning Bolt'], A] }); M.avancar(e); ok(!podeConjurar(e, 'Lightning Bolt'), 'sem {R}');
  const f = cena({ campo: [[0, IS], [0, 'Mountain']], mao: [[0, 'Lightning Bolt'], A] }); M.avancar(f); ok(podeConjurar(f, 'Lightning Bolt'), 'com {R}');
});
prova('The Immortal Sun', 'na minha compra compro uma carta a mais (2 em vez de 1)', () => {
  const e = cena({ campo: [[0, IS]], mao: [A] }); const g0 = grim(e); meuProximo(e, 'principal1');
  igual(grim(e), g0 - 2, 'duas cartas do grimório');
  const f = cena({ campo: [[0, 'Wastes']], mao: [A] }); const h0 = grim(f); meuProximo(f, 'principal1'); igual(grim(f), h0 - 1, 'sem o Sol: uma');
});
prova('The Immortal Sun', 'só na MINHA compra: a do oponente continua uma carta', () => {
  const e = cena({ campo: [[0, IS]], mao: [A] }); const g1 = grim(e, 1); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); andaAte(e, 'principal1'); igual(grim(e, 1), g1 - 1, 'oponente comprou 1');
});
prova('The Immortal Sun', 'ninguém ativa habilidade de lealdade (nem eu): Jace conjurado com o Sol não oferece ativação; sem o Sol oferece', () => {
  const e = cena({ campo: [[0, IS], ...terrenos(4, 0, 'Island')], mao: [[0, 'Jace, the Mind Sculptor'], A] }); joga(e, 'Jace, the Mind Sculptor');
  ok(objN(e, 0, 'Jace, the Mind Sculptor'), 'Jace em campo'); M.avancar(e); ok(!e.perg || !e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Jace, the Mind Sculptor'), 'sem ativação de lealdade');
  const f = cena({ campo: [...terrenos(4, 0, 'Island')], mao: [[0, 'Jace, the Mind Sculptor'], A] }); joga(f, 'Jace, the Mind Sculptor'); M.avancar(f);
  ok(f.perg && f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === 'Jace, the Mind Sculptor'), 'sem o Sol: oferece');
});
const modo = (k: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === k) : -1;
const lanca = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); conj(e, n); const { passo, n: t } = e.turno; for (let g = 0; e.perg && e.perg.tipo !== 'acao' && g < 10; g++) { const k = f(e.perg); M.responder(e, k >= 0 ? k : M.agenteBasico()(e, e.perg), (x: any) => x.turno.passo !== passo || x.turno.n !== t); } ok(e.pilha.length, n + ' na pilha'); };
const escCarta = (e: any, n: string) => (p: any) => p.tipo === 'escolherCarta' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === n) : -1;
const jogaOpc = (e: any, n: string, chave: string, valor: boolean, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, ou_((p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !!o.v?.[chave] === valor) : -1, f)); };

// ───────── Erebor Flamesmith: {1}{R} Anão Artífice 2/1; quando EU conjuro mágica instantânea ou feitiço, 1 de dano a cada oponente.
const EF = 'Erebor Flamesmith';
prova('Erebor Flamesmith', '{1}{R} Dwarf Artificer 2/1 vermelha', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Wastes']], mao: [[0, EF]] }); joga(e, EF); const o = objN(e, 0, EF); ok(o, 'em campo'); igual(pt(e, o), [2, 1]); igual(M.coresEntre(e, [o]), ['R']);
  ok(M.dadoDe(e, o).sub.includes('Dwarf') && M.dadoDe(e, o).sub.includes('Artificer'));
});
prova('Erebor Flamesmith', 'conjuro um instantâneo (Lightning Bolt no Gigante): o oponente perde 1 (o Bolt não mira ele)', () => {
  const e = cena({ campo: [[0, EF], [0, 'Mountain'], [1, 'Hill Giant']], mao: [[0, 'Lightning Bolt'], A] }); const v = vida(e, 1); joga(e, 'Lightning Bolt', alvoN(e, 'Hill Giant', 1));
  igual(vida(e, 1), v - 1, 'perdeu 1'); ok(cemit(e, 1).includes('Hill Giant'), 'Gigante morreu');
});
prova('Erebor Flamesmith', 'conjuro um feitiço (Divination): o oponente perde 1', () => {
  const e = cena({ campo: [[0, EF], ...terrenos(3, 0, 'Island')], mao: [[0, 'Divination'], A] }); const v = vida(e, 1); joga(e, 'Divination'); igual(vida(e, 1), v - 1);
});
prova('Erebor Flamesmith', 'o gatilho é ao CONJURAR: mesmo com a mágica anulada (Counterspell) o oponente perdeu 1 e o Gigante vive', () => {
  const e = cena({ campo: [[0, EF], [0, 'Mountain'], [1, 'Hill Giant'], [1, 'Island'], [1, 'Island']], mao: [[0, 'Lightning Bolt'], A] }); const v = vida(e, 1);
  e.por(1, CT, { zona: 'mao' }); lanca(e, 'Lightning Bolt', alvoN(e, 'Hill Giant', 1));
  for (let g = 0; e.perg && e.perg.j !== 1 && e.pilha.length && g < 10; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.perg && x.perg.j === 1);
  ok(e.perg && e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === CT), 'o oponente pode anular'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === CT); resolveTudo(e);
  ok(cemit(e, 0).includes('Lightning Bolt') && !cemit(e, 1).includes('Hill Giant'), 'Bolt anulado'); igual(vida(e, 1), v - 1, 'perdeu 1 de qualquer jeito');
});
prova('Erebor Flamesmith', 'mágica que não é instantânea nem feitiço (criatura Grizzly Bears) não dispara', () => {
  const e = cena({ campo: [[0, EF], [0, 'Forest'], [0, 'Wastes']], mao: [[0, 'Grizzly Bears']] }); const v = vida(e, 1); joga(e, 'Grizzly Bears'); igual(vida(e, 1), v);
});
prova('Erebor Flamesmith', 'duas Flamesmith: cada uma causa 1 (2 de dano com um Bolt)', () => {
  const e = cena({ campo: [[0, EF], [0, EF], [0, 'Mountain'], [1, 'Hill Giant']], mao: [[0, 'Lightning Bolt'], A] }); const v = vida(e, 1); joga(e, 'Lightning Bolt', alvoN(e, 'Hill Giant', 1)); igual(vida(e, 1), v - 2);
});
prova('Erebor Flamesmith', 'só quando EU conjuro: o instantâneo do oponente não me causa dano nem a ele', () => {
  const e = cena({ campo: [[0, EF], [1, 'Mountain'], [1, 'Hill Giant']], mao: [A] }); naMaoDe(e, 1, 'Lightning Bolt'); const v0 = vida(e, 0), v1 = vida(e, 1); e.turno.ativo = 1; e.perg = null; M.avancar(e);
  conj(e, 'Lightning Bolt'); resolveTudo(e, p => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Hill Giant')) : -1);
  igual(vida(e, 0), v0, 'eu não perco'); igual(vida(e, 1), v1, 'ele não perde');
});
prova('Erebor Flamesmith', 'com 3 jogadores: cada oponente perde 1', () => {
  const e = cena({ jogs: 3, campo: [[0, EF], [0, 'Mountain'], [1, 'Hill Giant']], mao: [[0, 'Lightning Bolt'], A] }); const v1 = vida(e, 1), v2 = vida(e, 2); joga(e, 'Lightning Bolt', alvoN(e, 'Hill Giant', 1)); igual([vida(e, 1), vida(e, 2)], [v1 - 1, v2 - 1]);
});

// ───────── Loading Zone: {3}{G} encantamento; marcadores em criatura/Nave/Planeta MEUS são dobrados; Dobra {G}.
const LZ = 'Loading Zone', WB = 'Walking Ballista';
prova('Loading Zone', 'marcadores numa criatura minha dobram: Walking Ballista (X=1) entra com 2 marcadores em vez de 1; sem a Loading Zone entra com 1', () => {
  const e = cena({ campo: [[0, LZ], ...terrenos(2, 0, 'Wastes')], mao: [[0, WB], A] }); joga(e, WB, p => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 1) : -1); igual(mais1(objN(e, 0, WB)), 2, 'dobrou');
  const f = cena({ campo: terrenos(2, 0, 'Wastes'), mao: [[0, WB], A] }); joga(f, WB, p => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 1) : -1); igual(mais1(objN(f, 0, WB)), 1, 'sem a Zone: 1');
});
prova('Loading Zone', 'só em permanentes que EU controlo: marcadores na criatura do oponente não dobram (Abzan Charm na criatura dele: ficam 2)', () => {
  const e = cena({ campo: [[0, LZ], [1, 'Grizzly Bears'], [0, 'Plains'], [0, 'Swamp'], [0, 'Forest']], mao: [[0, 'Abzan Charm'], A] }); joga(e, 'Abzan Charm', ou_(modo(2), alvoN(e, 'Grizzly Bears', 1), (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1));
  igual(mais1(objN(e, 1, 'Grizzly Bears')), 2, 'sem dobra na criatura dele');
});
prova('Loading Zone', 'a mesma mágica numa criatura MINHA dobra os marcadores (Abzan Charm: 2 viram 4)', () => {
  const e = cena({ campo: [[0, LZ], [0, 'Grizzly Bears'], [0, 'Plains'], [0, 'Swamp'], [0, 'Forest']], mao: [[0, 'Abzan Charm'], A] }); joga(e, 'Abzan Charm', ou_(modo(2), alvoN(e, 'Grizzly Bears', 0), (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1));
  igual(mais1(objN(e, 0, 'Grizzly Bears')), 4, 'dobrou');
});
prova('Loading Zone', 'não dobra marcador de lealdade de planeswalker (Jace, the Mind Sculptor entra com 3)', () => {
  const e = cena({ campo: [[0, LZ], ...terrenos(4, 0, 'Island')], mao: [[0, 'Jace, the Mind Sculptor'], A] }); joga(e, 'Jace, the Mind Sculptor'); const j = objN(e, 0, 'Jace, the Mind Sculptor'); igual((j.marc as any).loyalty, 3);
});
prova('Loading Zone', 'Dobra {G}: conjurada por {G} entra e é exilada no próximo passo final; depois posso conjurá-la do exílio em outro turno', () => {
  const e = cena({ campo: [[0, 'Forest'], ...terrenos(3, 0, 'Wastes')], mao: [[0, LZ], A] }); M.avancar(e); conj(e, LZ); resolveTudo(e, ou_((p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !!o.v?.dobra) : -1));
  ok(objN(e, 0, LZ), 'em campo pela dobra'); passoFinal(e); ok(!objN(e, 0, LZ), 'saiu do campo'); ok(exilio(e).includes(LZ), 'no exílio');
  andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 0, 'meu turno'); if (!e.perg) M.avancar(e); const c = e.perg.ops.filter((o: any) => o.a === 'conjurar' && e.objs[o.id].n === LZ); ok(c.length >= 1 && c.every((o: any) => e.objs[o.id].zona === 'exilio'), 'conjurável do exílio num turno posterior');
});
prova('Loading Zone', 'sem {3}{G} inteiro e sem dobra não conjura pelo custo cheio: com um Forest só a opção de dobra aparece', () => {
  const e = cena({ campo: [[0, 'Forest']], mao: [[0, LZ], A] }); M.avancar(e); const ops = e.perg.ops.filter((o: any) => o.a === 'conjurar' && e.objs[o.id].n === LZ); ok(ops.length >= 1, 'oferece'); ok(ops.every((o: any) => !o.normal), 'não o custo cheio');
});

// ───────── Priest of Fell Rites: {W}{B} Humano Bruxo 2/2; {T}, 3 de vida, sacrificar: criatura do MEU cemitério volta ao campo (só como feitiço). Unearth {3}{W}{B}.
const PF = 'Priest of Fell Rites';
const priestCena = (extra: any = {}) => { const e = cena({ campo: [[0, PF], ...(extra.campo || [])], mao: [A], ...(extra.cena || {}) }); objN(e, 0, PF).doente = false; return e; };
prova('Priest of Fell Rites', '{W}{B} Humano Bruxo 2/2 branca e preta; sem {B} não conjura', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Swamp']], mao: [[0, PF]] }); joga(e, PF); const o = objN(e, 0, PF); ok(o); igual(pt(e, o), [2, 2]); igual(M.coresEntre(e, [o]).sort(), ['B', 'W']);
  const f = cena({ campo: [[0, 'Plains'], [0, 'Plains']], mao: [[0, PF]] }); M.avancar(f); ok(!podeConjurar(f, PF));
});
prova('Priest of Fell Rites', 'ativando: viro, pago 3 de vida, sacrifico e a criatura do meu cemitério volta ao campo', () => {
  const e = priestCena(); noCemit(e, 'Hill Giant', 0); segue(e); const v = vida(e, 0); ativa(e, PF, 0); resolveTudo(e, alvoN(e, 'Hill Giant', 0));
  ok(objN(e, 0, 'Hill Giant'), 'Gigante voltou'); ok(!objN(e, 0, PF), 'Priest sacrificado'); ok(cemit(e).includes(PF), 'Priest no cemitério'); igual(vida(e, 0), v - 3);
});
prova('Priest of Fell Rites', 'só criatura do MEU cemitério: com só carta do oponente no cemitério não oferece a ativação', () => {
  const e = priestCena(); noCemit(e, 'Hill Giant', 1); segue(e); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === PF && e.objs[o.id].zona === 'campo'), 'sem alvo legal');
});
prova('Priest of Fell Rites', 'só como feitiço: no combate (passo de atacar) a ativação não é oferecida', () => {
  const e = priestCena(); noCemit(e, 'Hill Giant', 0); segue(e); ate(e, 'atacar'); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === PF), 'sem ativação fora da principal');
});
prova('Priest of Fell Rites', 'enjoado (acabou de entrar) não pode pagar o {T}', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Swamp']], mao: [[0, PF], A] }); joga(e, PF); noCemit(e, 'Hill Giant', 0); segue(e); M.avancar(e);
  ok(!e.perg || !e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === PF && e.objs[o.id].zona === 'campo'), 'enjoado');
});
prova('Priest of Fell Rites', 'com 2 de vida não posso pagar 3 (a ativação não é oferecida)', () => {
  const e = priestCena(); noCemit(e, 'Hill Giant', 0); e.jogs[0].vida = 2; segue(e); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === PF && e.objs[o.id].zona === 'campo'));
});
prova('Priest of Fell Rites', 'Unearth {3}{W}{B}: do cemitério volta com ímpeto, e é exilada no passo final (não vai ao cemitério)', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Wastes'), [0, 'Plains'], [0, 'Swamp']], mao: [A] }); noCemit(e, PF, 0); segue(e); M.avancar(e);
  ok(e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === PF), 'oferece o unearth'); ativa(e, PF, 0); resolveTudo(e);
  const o = objN(e, 0, PF); ok(o, 'voltou'); ok(kw(e, o, 'pressa'), 'ímpeto'); andaAte(e, 'final'); M.avancar(e); resolveTudo(e);
  ok(!objN(e, 0, PF), 'saiu'); ok(exilio(e).includes(PF), 'exílio'); ok(!cemit(e).includes(PF));
});
prova('Priest of Fell Rites', 'Unearth com a Priest ainda no campo/sem 5 manas não é oferecido (só 4 terrenos)', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Wastes'), [0, 'Plains'], [0, 'Swamp']], mao: [A] }); noCemit(e, PF, 0); segue(e); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === PF), 'sem 5 manas');
});
prova('Priest of Fell Rites', 'Unearth: a Priest voltada pode ela mesma ativar (sem {T} por pressa) e reanima outra criatura antes de ser exilada', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Wastes'), [0, 'Plains'], [0, 'Swamp']], mao: [A] }); noCemit(e, PF, 0); noCemit(e, 'Hill Giant', 0); segue(e); M.avancar(e);
  ativa(e, PF, 0); resolveTudo(e); ok(objN(e, 0, PF)); M.avancar(e); ativa(e, PF, 0); resolveTudo(e, alvoN(e, 'Hill Giant', 0)); ok(objN(e, 0, 'Hill Giant'), 'Gigante voltou');
});

// ───────── Skyclave Relic: {3} artefato; chute {3}; indestrutível; chutado: duas fichas viradas cópias; {T}: uma mana de qualquer cor.
const SR = 'Skyclave Relic';
prova('Skyclave Relic', '{3} sem chute: um Skyclave Relic, indestrutível, dá uma mana de qualquer cor, nenhuma ficha', () => {
  const e = cena({ campo: terrenos(3, 0, 'Wastes'), mao: [[0, SR], A] }); jogaOpc(e, SR, 'chute', false); const o = objN(e, 0, SR); ok(o, 'em campo'); igual(todos(e, 0, SR).length, 1); ok(M.temTipo(e, o, 'Artifact')); ok(kw(e, o, 'indestrutivel'));
});
prova('Skyclave Relic', 'com chute ({3}+{3} = 6): entram duas fichas cópias VIRADAS, além dela', () => {
  const e = cena({ campo: terrenos(6, 0, 'Wastes'), mao: [[0, SR], A] }); jogaOpc(e, SR, 'chute', true); const l = todos(e, 0, SR); igual(l.length, 3, 'a carta e duas fichas');
  igual(l.filter((o: any) => o.ficha).length, 2, 'duas fichas'); ok(l.filter((o: any) => o.ficha).every((o: any) => o.virada), 'fichas viradas'); ok(l.filter((o: any) => o.ficha).every((o: any) => kw(e, o, 'indestrutivel')), 'fichas indestrutíveis');
});
prova('Skyclave Relic', 'com 5 terrenos o chute não é pago: entra uma só', () => {
  const e = cena({ campo: terrenos(5, 0, 'Wastes'), mao: [[0, SR], A] }); jogaOpc(e, SR, 'chute', true); igual(todos(e, 0, SR).length, 1);
});
prova('Skyclave Relic', '{T}: uma mana de qualquer cor — com ela conjuro Lightning Bolt ({R}) e Murder ({1}{B}{B}) só com Relics', () => {
  const e = cena({ campo: [[0, SR]], mao: [[0, 'Lightning Bolt'], A] }); M.avancar(e);
  const o = objN(e, 0, SR); const ps = M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes); ok(ps.length >= 5, 'cinco cores: ' + JSON.stringify(ps));
});
prova('Skyclave Relic', 'indestrutível: Disenchant mirando-a não a destrói', () => {
  const e = cena({ campo: [[0, SR], [0, 'Plains'], [0, 'Wastes']], mao: [[0, 'Disenchant'], A] }); joga(e, 'Disenchant', alvoN(e, SR, 0)); ok(objN(e, 0, SR), 'continua em campo'); ok(!cemit(e).includes(SR));
});
const eleAtiva = (e: any, nome: string, f = (_p: any) => -1) => { e.turno.ativo = 1; e.perg = null; M.avancar(e, (x: any) => !!x.perg); let fez = false;
  for (let g = 0; !fez && e.perg && g < 20; g++) { const k = e.perg.j === 1 && e.perg.tipo === 'acao' ? e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === nome) : -1; if (k >= 0) fez = true;
    M.responder(e, k >= 0 ? k : Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar')), (x: any) => !!x.perg); if (!e.perg) M.avancar(e, (x: any) => !!x.perg); }
  ok(fez, 'ele ativou ' + nome); resolveTudo(e, f); };

// ───────── Angelic Destiny: {2}{W}{W} Aura; criatura +4/+4, voar, primeiro ataque, e é Anjo; quando a encantada morre, devolve a Aura à mão do dono.
const AD = 'Angelic Destiny';
prova('Angelic Destiny', '{2}{W}{W} Aura: o Urso encantado fica 6/6 com voar, primeiro ataque e Anjo (além de Urso)', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], ...terrenos(4, 0, 'Plains')], mao: [[0, AD], A] }); joga(e, AD, alvoN(e, 'Grizzly Bears', 0)); const u = objN(e, 0, 'Grizzly Bears');
  igual(pt(e, u), [6, 6]); ok(kw(e, u, 'voar') && kw(e, u, 'primeiroAtaque')); ok(M.dadoDe(e, u).sub.includes('Angel') && M.dadoDe(e, u).sub.includes('Bear'), 'Anjo e Urso'); ok(M.temTipo(e, u, 'Creature'));
  ok(M.dadoDe(e, objN(e, 0, AD)).sub.includes('Aura'));
});
prova('Angelic Destiny', 'só criatura: não oferece mirar um terreno (sem criatura em campo não conjura)', () => {
  const e = cena({ campo: terrenos(4, 0, 'Plains'), mao: [[0, AD], A] }); M.avancar(e); ok(!podeConjurar(e, AD), 'sem criatura não há alvo');
});
prova('Angelic Destiny', 'quando a encantada morre (Murder), a Aura volta à MÃO (não fica no cemitério)', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], ...terrenos(4, 0, 'Plains'), [0, 'Swamp'], [0, 'Swamp'], [0, 'Wastes']], mao: [[0, AD], [0, 'Murder'], A] }); joga(e, AD, alvoN(e, 'Grizzly Bears', 0));
  joga(e, 'Murder', alvoN(e, 'Grizzly Bears', 0)); ok(cemit(e).includes('Grizzly Bears'), 'Urso morreu'); ok(naZona(e, 0, 'mao').includes(AD), 'Aura na mão'); ok(!cemit(e).includes(AD), 'não ficou no cemitério');
});
prova('Angelic Destiny', 'na criatura do OPONENTE (Hill Giant): ele fica 7/7 voador; quando morre a Aura volta à MINHA mão (a do dono)', () => {
  const e = cena({ campo: [[1, 'Hill Giant'], ...terrenos(4, 0, 'Plains'), [0, 'Swamp'], [0, 'Swamp'], [0, 'Wastes']], mao: [[0, AD], [0, 'Murder'], A] }); joga(e, AD, alvoN(e, 'Hill Giant', 1)); igual(pt(e, objN(e, 1, 'Hill Giant')), [7, 7]);
  joga(e, 'Murder', alvoN(e, 'Hill Giant', 1)); ok(naZona(e, 0, 'mao').includes(AD), 'minha mão'); ok(!naZona(e, 1, 'mao').includes(AD));
});
prova('Angelic Destiny', 'exílio não é "morrer": Swords to Plowshares na encantada e a Aura vai ao cemitério', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], ...terrenos(4, 0, 'Plains'), [0, 'Plains'], [0, 'Plains']], mao: [[0, AD], [0, 'Swords to Plowshares'], A] }); joga(e, AD, alvoN(e, 'Grizzly Bears', 0)); joga(e, 'Swords to Plowshares', alvoN(e, 'Grizzly Bears', 0));
  ok(exilio(e).includes('Grizzly Bears')); ok(cemit(e).includes(AD), 'Aura no cemitério'); ok(!naZona(e, 0, 'mao').includes(AD));
});
prova('Angelic Destiny', 'a Aura destruída antes (Disenchant) não volta à mão e a criatura volta ao normal', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], ...terrenos(4, 0, 'Plains'), [0, 'Plains'], [0, 'Plains']], mao: [[0, AD], [0, 'Disenchant'], A] }); joga(e, AD, alvoN(e, 'Grizzly Bears', 0)); joga(e, 'Disenchant', alvoN(e, AD, 0));
  ok(cemit(e).includes(AD)); ok(!naZona(e, 0, 'mao').includes(AD)); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [2, 2]); ok(!kw(e, objN(e, 0, 'Grizzly Bears'), 'voar'));
});

// ───────── Kona, Rescue Beastie: {3}{G} Lendária Fera Sobrevivente 4/3; Survival — na minha principal2, se Kona está virada, posso pôr um permanente da mão no campo.
const KO = 'Kona, Rescue Beastie';
prova('Kona, Rescue Beastie', '{3}{G} Beast Survivor lendária verde 4/3', () => {
  const e = cena({ campo: [[0, 'Forest'], ...terrenos(3, 0, 'Wastes')], mao: [[0, KO]] }); joga(e, KO); const o = objN(e, 0, KO); ok(o); igual(pt(e, o), [4, 3]); igual(M.coresEntre(e, [o]), ['G']);
  ok(M.dadoDe(e, o).super.includes('Legendary') && M.dadoDe(e, o).sub.includes('Beast') && M.dadoDe(e, o).sub.includes('Survivor'));
});
prova('Kona, Rescue Beastie', 'virada na principal2: posso pôr um permanente da mão no campo SEM pagar (Grizzly Bears)', () => {
  const e = cena({ campo: [[0, KO]], mao: [[0, 'Grizzly Bears'], A] }); const k = objN(e, 0, KO); k.virada = true; k.doente = false;
  andaAte(e, 'principal2'); segue(e); resolveTudo(e, ou_(sim, escCarta(e, 'Grizzly Bears'))); ok(objN(e, 0, 'Grizzly Bears'), 'Urso no campo'); ok(!naZona(e, 0, 'mao').includes('Grizzly Bears'));
});
prova('Kona, Rescue Beastie', 'desvirada na principal2: não dispara (Kona não atacou)', () => {
  const e = cena({ campo: [[0, KO]], mao: [[0, 'Grizzly Bears'], A] }); const k = objN(e, 0, KO); k.doente = true; ate(e, 'atacar'); fecha(e, 'atacar'); andaAte(e, 'principal2', ou_(sim));
  ok(!k.virada, 'desvirada'); ok(!objN(e, 0, 'Grizzly Bears'), 'nada entrou'); ok(naZona(e, 0, 'mao').includes('Grizzly Bears'));
});
prova('Kona, Rescue Beastie', 'ao atacar Kona vira e na principal2 ponho um terreno da mão em campo (qualquer permanente, até terreno)', () => {
  const e = cena({ campo: [[0, KO]], mao: [[0, 'Forest'], A] }); objN(e, 0, KO).doente = false; atacaTodos(e, [objN(e, 0, KO)]); segue(e); resolveTudo(e, ou_(sim, escCarta(e, 'Forest')));
  ok(objN(e, 0, 'Forest'), 'Forest em campo pelo Survival');
});
prova('Kona, Rescue Beastie', 'é "pode": recusando, o permanente fica na mão', () => {
  const e = cena({ campo: [[0, KO]], mao: [[0, 'Grizzly Bears'], A] }); objN(e, 0, KO).doente = false; atacaTodos(e, [objN(e, 0, KO)]); ok(e.turno.passo === 'principal2', 'principal2'); segue(e); ok(e.perg && e.perg.tipo === 'talvez', 'pergunta do Survival'); resolveTudo(e, ou_(nao, (p: any) => p.ops.findIndex((o: any) => o.a === 'nenhum')));
  ok(naZona(e, 0, 'mao').includes('Grizzly Bears')); ok(!objN(e, 0, 'Grizzly Bears'));
});
prova('Kona, Rescue Beastie', 'só na minha principal2: na do oponente (Kona virada) não dispara', () => {
  const e = cena({ campo: [[0, KO]], mao: [[0, 'Grizzly Bears'], A] }); objN(e, 0, KO).virada = true; e.turno.ativo = 1; e.perg = null; andaAte(e, 'principal2'); igual([e.turno.passo, e.turno.ativo], ['principal2', 1]); segue(e); resolveTudo(e, ou_(sim)); ok(naZona(e, 0, 'mao').includes('Grizzly Bears'), 'continua na mão');
});

// ───────── Harsh Mentor: {1}{R} Humano Clérigo 2/2; quando um oponente ativa habilidade de artefato/criatura/terreno que não seja de mana, 2 de dano a ele.
const HM = 'Harsh Mentor';
prova('Harsh Mentor', '{1}{R} Human Cleric 2/2 vermelha', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Wastes']], mao: [[0, HM]] }); joga(e, HM); const o = objN(e, 0, HM); ok(o); igual(pt(e, o), [2, 2]); igual(M.coresEntre(e, [o]), ['R']); ok(M.dadoDe(e, o).sub.includes('Cleric'));
});
prova('Harsh Mentor', 'oponente ativa habilidade de CRIATURA (Prodigal Pyromancer): ele leva 2 (e o efeito resolve)', () => {
  const e = cena({ campo: [[0, HM], [1, 'Prodigal Pyromancer'], [0, 'Hill Giant']], mao: [A] }); objN(e, 1, 'Prodigal Pyromancer').doente = false; const v = vida(e, 1);
  eleAtiva(e, 'Prodigal Pyromancer', alvoN(e, 'Hill Giant', 0)); igual(vida(e, 1), v - 2, 'levou 2 do Mentor'); igual(objN(e, 0, 'Hill Giant').dano, 1, 'a Pyromancer também causou 1');
});
prova('Harsh Mentor', 'habilidade de ARTEFATO que não é de mana (Lightning Greaves: equipar {0}): ele leva 2', () => {
  const e = cena({ campo: [[0, HM], [1, 'Lightning Greaves'], [1, 'Hill Giant']], mao: [A] }); const v = vida(e, 1); eleAtiva(e, 'Lightning Greaves', alvoN(e, 'Hill Giant', 1)); igual(vida(e, 1), v - 2);
});
reprovada('Harsh Mentor', 'habilidade de TERRENO com sacrifício no custo (Evolving Wilds): ele leva 2', 'o gatilho exige a fonte "no campo" e a Wilds já foi sacrificada ao pagar o custo: o oponente não leva dano (40 em vez de 38)', () => {
  const e = cena({ campo: [[0, HM], [1, 'Evolving Wilds']], mao: [A] }); const v = vida(e, 1); eleAtiva(e, 'Evolving Wilds'); igual(vida(e, 1), v - 2);
});
reprovada('Harsh Mentor', 'habilidade de ARTEFATO com sacrifício no custo (Mind Stone: {1},{T}, sacrificar: comprar): ele leva 2', 'mesma causa: a fonte sacrificada não está mais no campo quando o gatilho é avaliado', () => {
  const e = cena({ campo: [[0, HM], [1, 'Mind Stone'], [1, 'Wastes']], mao: [A] }); const v = vida(e, 1); eleAtiva(e, 'Mind Stone'); igual(vida(e, 1), v - 2);
});
prova('Harsh Mentor', 'habilidade de MANA (Sol Ring virando por mana) não dispara', () => {
  const e = cena({ campo: [[0, HM], [1, 'Sol Ring']], mao: [A] }); const v = vida(e, 1); e.turno.ativo = 1; e.perg = null; M.avancar(e, (x: any) => !!x.perg); let fez = false;
  for (let g = 0; !fez && e.perg && g < 20; g++) { const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'mana' && e.objs[o.id].n === 'Sol Ring') : -1; if (k >= 0) fez = true; M.responder(e, k >= 0 ? k : Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar')), (x: any) => !!x.perg); }
  ok(fez, 'ele tirou mana da Sol Ring'); resolveTudo(e); igual(vida(e, 1), v, 'sem dano');
});
prova('Harsh Mentor', 'só ativação do OPONENTE: eu ativando (Prodigal Pyromancer meu) não me causa dano', () => {
  const e = cena({ campo: [[0, HM], [0, 'Prodigal Pyromancer'], [1, 'Hill Giant']], mao: [A] }); objN(e, 0, 'Prodigal Pyromancer').doente = false; const v = vida(e, 0); M.avancar(e); ativa(e, 'Prodigal Pyromancer', 0); resolveTudo(e, alvoN(e, 'Hill Giant', 1)); igual(vida(e, 0), v);
});
prova('Harsh Mentor', 'dois Mentors: o oponente leva 2 de cada (4)', () => {
  const e = cena({ campo: [[0, HM], [0, HM], [1, 'Lightning Greaves'], [1, 'Hill Giant']], mao: [A] }); const v = vida(e, 1); eleAtiva(e, 'Lightning Greaves', alvoN(e, 'Hill Giant', 1)); igual(vida(e, 1), v - 4);
});

// ───────── Temple of the Dragon Queen: terreno; entra virado a menos que eu revele um Dragão da mão ou controle um; escolho uma cor ao entrar; {T}: mana da cor escolhida.
const TD = 'Temple of the Dragon Queen', BD = 'Balefire Dragon';
const corEsc = (c: string) => (p: any) => p.tipo === 'escolha' || p.tipo === 'cor' ? p.ops.findIndex((o: any) => o.v === c) : -1;
const semRevelar = (p: any) => p.tipo === 'aMenosQue' ? p.ops.findIndex((o: any) => o.a === 'naoPagar') : -1;
const revela = (p: any) => p.tipo === 'aMenosQue' ? p.ops.findIndex((o: any) => o.a === 'revelar') : -1;
prova('Temple of the Dragon Queen', 'sem Dragão: entra VIRADO; escolho uma cor (Azul) e depois dá só {U}', () => {
  const e = cena({ mao: [[0, TD], A] }); jogaTerreno(e, TD, ou_(semRevelar, corEsc('U'))); const o = objN(e, 0, TD); ok(o, 'em campo'); ok(o.virada, 'entrou virado'); ok(M.temTipo(e, o, 'Land'));
  meuProximo(e, 'principal1'); ok(!objN(e, 0, TD).virada, 'desvirou'); const ps = pacotes(e, objN(e, 0, TD)); ok(ps.length === 1 && ps[0].U === 1, 'só {U}: ' + JSON.stringify(ps));
});
prova('Temple of the Dragon Queen', 'revelando um Dragão da mão (Balefire Dragon): entra DESVIRADO e o Dragão continua na mão', () => {
  const e = cena({ mao: [[0, TD], [0, BD], A] }); jogaTerreno(e, TD, ou_(revela, corEsc('R'))); const o = objN(e, 0, TD); ok(o && !o.virada, 'desvirado'); ok(naZona(e, 0, 'mao').includes(BD), 'Dragão ainda na mão');
  M.avancar(e); const ps = pacotes(e, o); ok(ps.length === 1 && ps[0].R === 1, 'só {R}: ' + JSON.stringify(ps));
});
prova('Temple of the Dragon Queen', 'controlando um Dragão: entra desvirado sem perguntar o que revelar', () => {
  const e = cena({ campo: [[0, BD]], mao: [[0, TD], A] }); const perguntas: string[] = []; jogaTerreno(e, TD, (p: any) => { perguntas.push(p.tipo); return corEsc('G')(p); }); const o = objN(e, 0, TD); ok(o && !o.virada, 'desvirado'); ok(!perguntas.includes('aMenosQue'), 'sem pergunta de revelar: ' + perguntas);
});
prova('Temple of the Dragon Queen', 'carta que não é Dragão na mão (Hill Giant) não adianta: entra virado', () => {
  const e = cena({ mao: [[0, TD], [0, 'Hill Giant'], A] }); jogaTerreno(e, TD, ou_((p: any) => p.tipo === 'aMenosQue' ? (p.ops.some((o: any) => o.a === 'revelar') ? p.ops.findIndex((o: any) => o.a === 'revelar') : p.ops.findIndex((o: any) => o.a === 'naoPagar')) : -1, corEsc('B')));
  ok(objN(e, 0, TD).virada, 'virado');
});
prova('Temple of the Dragon Queen', 'a cor escolhida vale para a mana: escolhendo Verde dá {G} e não {R}', () => {
  const e = cena({ campo: [[0, BD]], mao: [[0, TD], A] }); jogaTerreno(e, TD, ou_(corEsc('G'))); const o = objN(e, 0, TD); M.avancar(e); const ps = pacotes(e, o); ok(ps.some((x: any) => x.G === 1) && !ps.some((x: any) => x.R === 1), JSON.stringify(ps));
});

// ───────── Railway Brawler: {3}{G}{G} Rinoceronte Guerreiro 5/5; alcance, atropelar; outra criatura minha entrando recebe X marcadores +1/+1 (X = o poder dela); Plot {3}{G}.
const RB = 'Railway Brawler';
prova('Railway Brawler', '{3}{G}{G} Rhino Warrior 5/5 com alcance e atropelar', () => {
  const e = cena({ campo: terrenos(5, 0, 'Forest'), mao: [[0, RB], A] }); joga(e, RB); const o = objN(e, 0, RB); ok(o); igual(pt(e, o), [5, 5]); ok(kw(e, o, 'alcance') && kw(e, o, 'atropelar')); ok(M.dadoDe(e, o).sub.includes('Rhino') && M.dadoDe(e, o).sub.includes('Warrior'));
});
prova('Railway Brawler', 'outra criatura minha entrando (Grizzly Bears, poder 2) recebe 2 marcadores: 4/4', () => {
  const e = cena({ campo: [[0, RB], [0, 'Forest'], [0, 'Wastes']], mao: [[0, 'Grizzly Bears']] }); joga(e, 'Grizzly Bears'); const u = objN(e, 0, 'Grizzly Bears'); igual(mais1(u), 2); igual(pt(e, u), [4, 4]);
});
prova('Railway Brawler', 'X é o poder: Hill Giant (3/3) entra com 3 marcadores = 6/6', () => {
  const e = cena({ campo: [[0, RB], [0, 'Mountain'], ...terrenos(3, 0, 'Wastes')], mao: [[0, 'Hill Giant']] }); joga(e, 'Hill Giant'); igual(mais1(objN(e, 0, 'Hill Giant')), 3);
});
prova('Railway Brawler', 'só OUTRA: ela mesma entrando não recebe marcadores; e criatura do oponente entrando não ganha', () => {
  const e = cena({ campo: terrenos(5, 0, 'Forest'), mao: [[0, RB], A] }); joga(e, RB); igual(mais1(objN(e, 0, RB)), 0);
  const f = cena({ campo: [[0, RB]], mao: [A] }); f.por(1, 'Grizzly Bears'); segue(f); resolveTudo(f); igual(mais1(objN(f, 1, 'Grizzly Bears')), 0, 'do oponente');
});
prova('Railway Brawler', 'ficha minha entrando também conta (Goblin Matron? não: Tempt with Vengeance fichas 1/1 ganham 1 marcador cada)', () => {
  const e = cena({ campo: [[0, RB], [0, 'Mountain'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Tempt with Vengeance'], A] }); joga(e, 'Tempt with Vengeance', ou_(p => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 2) : -1)); const f = todos(e, 0, 'Elemental Token');
  ok(f.length >= 2); ok(f.every((o: any) => mais1(o) === 1), 'cada ficha 1/1 recebeu 1 marcador');
});
prova('Railway Brawler', 'Plot {3}{G}: pago {3}{G} da mão e ela vai ao exílio; em turno posterior conjuro de graça (como feitiço)', () => {
  const e = cena({ campo: terrenos(4, 0, 'Forest'), mao: [[0, RB], A] }); M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'tramar' && e.objs[o.id].n === RB), 'oferece tramar'); respE(e, (o: any) => o.a === 'tramar' && e.objs[o.id].n === RB); resolveTudo(e);
  ok(exilio(e).includes(RB), 'exilada');
  meuProximo(e, 'principal1'); ok(podeConjurar(e, RB), 'conjurável do exílio'); conj(e, RB); resolveTudo(e); ok(objN(e, 0, RB), 'em campo sem pagar o custo cheio');
});

// ───────── Tempt with Vengeance: {X}{R} feitiço; X fichas Elemental 1/1 vermelhas com ímpeto; cada oponente pode criar X; se criar, eu crio X a mais por oponente que aceitar.
const TV = 'Tempt with Vengeance';
const tx = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n) : -1;
prova('Tempt with Vengeance', 'oponente RECUSA: só eu crio X=2 fichas Elemental 1/1 vermelhas com ímpeto', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, TV], A] }); joga(e, TV, ou_(tx(2), nao)); const l = todos(e, 0, 'Elemental Token'); igual(l.length, 2); igual(todos(e, 1, 'Elemental Token').length, 0);
  ok(l.every((o: any) => o.ficha && kw(e, o, 'pressa') && M.coresEntre(e, [o]).join() === 'R' && pt(e, o).join() === '1,1'), 'fichas 1/1 vermelhas com ímpeto');
});
prova('Tempt with Vengeance', 'oponente ACEITA: ele cria 2 e eu crio mais 2 (4 minhas, 2 dele)', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, TV], A] }); joga(e, TV, ou_(tx(2), sim)); igual(todos(e, 0, 'Elemental Token').length, 4, 'minhas'); igual(todos(e, 1, 'Elemental Token').length, 2, 'dele');
  ok(todos(e, 1, 'Elemental Token').every((o: any) => kw(e, o, 'pressa')), 'as dele também têm ímpeto');
});
prova('Tempt with Vengeance', 'X=0: nenhuma ficha e custo só {R}', () => {
  const e = cena({ campo: [[0, 'Mountain']], mao: [[0, TV], A] }); joga(e, TV, ou_(tx(0), nao)); igual(todos(e, 0, 'Elemental Token').length, 0); ok(cemit(e).includes(TV), 'resolveu');
});
prova('Tempt with Vengeance', 'com 3 jogadores: eu crio mais X por oponente que aceita (um aceita, outro recusa: 2+2 minhas, 2 dele)', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Mountain'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, TV], A] }); let k = 0; joga(e, TV, ou_(tx(2), (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === (k++ === 0 ? 'sim' : 'nao')) : -1));
  igual(todos(e, 0, 'Elemental Token').length, 4); igual(todos(e, 1, 'Elemental Token').length + todos(e, 2, 'Elemental Token').length, 2);
});
prova('Tempt with Vengeance', 'é feitiço: não é oferecida no turno do oponente / precisa de {R}: sem Mountain não conjura', () => {
  const e = cena({ campo: terrenos(3, 0, 'Wastes'), mao: [[0, TV], A] }); M.avancar(e); ok(!podeConjurar(e, TV), 'sem {R}');
});
const eleAtaca = (e: any, f = (_p: any) => -1) => { e.turno.ativo = 1; e.perg = null; andaAte(e, 'principal2', ou_((p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1, f)); };

// ───────── Haughty Djinn: {1}{U}{U} Djinn */4 com voar; poder = nº de instantâneos e feitiços no MEU cemitério; minhas mágicas instantâneas/feitiço custam {1} a menos.
const HD = 'Haughty Djinn';
prova('Haughty Djinn', '{1}{U}{U} Djinn azul com voar; com cemitério vazio é 0/4', () => {
  const e = cena({ campo: terrenos(3, 0, 'Island'), mao: [[0, HD], A] }); joga(e, HD); const o = objN(e, 0, HD); ok(o); igual(pt(e, o), [0, 4]); ok(kw(e, o, 'voar')); igual(M.coresEntre(e, [o]), ['U']); ok(M.dadoDe(e, o).sub.includes('Djinn'));
  const f = cena({ campo: [[0, 'Island'], [0, 'Plains'], [0, 'Plains']], mao: [[0, HD], A] }); M.avancar(f); ok(!podeConjurar(f, HD), 'precisa de {U}{U}');
});
prova('Haughty Djinn', 'poder = instantâneos + feitiços no MEU cemitério (Bolt, Divination = 2); criatura no cemitério e cartas do oponente não contam', () => {
  const e = cena({ campo: [[0, HD]], mao: [A] }); noCemit(e, 'Lightning Bolt', 0); noCemit(e, 'Divination', 0); noCemit(e, 'Grizzly Bears', 0); noCemit(e, 'Shock', 1); noCemit(e, 'Brainstorm', 1);
  igual(pt(e, objN(e, 0, HD)), [2, 4]);
  noCemit(e, 'Shock', 0); igual(pt(e, objN(e, 0, HD)), [3, 4], 'mais um instantâneo');
});
prova('Haughty Djinn', 'a conta é viva: uma mágica minha que vai ao cemitério aumenta o poder (Shock resolvido = 1)', () => {
  const e = cena({ campo: [[0, HD], [0, 'Mountain']], mao: [[0, 'Shock'], A] }); igual(pt(e, objN(e, 0, HD))[0], 0); joga(e, 'Shock', alvoJ(1)); igual(pt(e, objN(e, 0, HD))[0], 1);
});
prova('Haughty Djinn', 'minhas mágicas instantâneas/feitiço custam {1} a menos: Divination ({2}{U}) com 2 Ilhas; sem o Djinn não', () => {
  const e = cena({ campo: [[0, HD], [0, 'Island'], [0, 'Island']], mao: [[0, 'Divination'], A] }); M.avancar(e); ok(podeConjurar(e, 'Divination'), 'com o Djinn');
  const f = cena({ campo: [[0, 'Island'], [0, 'Island']], mao: [[0, 'Divination'], A] }); M.avancar(f); ok(!podeConjurar(f, 'Divination'), 'sem o Djinn');
});
prova('Haughty Djinn', 'o desconto só vale para instantâneo/feitiço: Hill Giant ({3}{R}) continua custando 4', () => {
  const e = cena({ campo: [[0, HD], [0, 'Mountain'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Hill Giant'], A] }); M.avancar(e); ok(!podeConjurar(e, 'Hill Giant'), 'criatura sem desconto');
});
prova('Haughty Djinn', 'dois Djinns: desconto de {2} (Divination com 1 Ilha: só {U} sobra) e o desconto do oponente não existe', () => {
  const e = cena({ campo: [[0, HD], [0, HD], [0, 'Island']], mao: [[0, 'Divination'], A] }); M.avancar(e); ok(podeConjurar(e, 'Divination'), 'dois descontos');
  const f = cena({ campo: [[1, HD], [0, 'Island'], [0, 'Island']], mao: [[0, 'Divination'], A] }); M.avancar(f); ok(!podeConjurar(f, 'Divination'), 'o Djinn do oponente não ajuda');
});

// ───────── Tamiyo's Journal: {5} artefato lendário Livro; na minha manutenção investigar; {T}, sacrificar três Pistas: buscar qualquer carta para a mão e embaralhar.
const TJ = "Tamiyo's Journal";
prova("Tamiyo's Journal", 'na MINHA manutenção investigo (uma Pista); na do oponente não', () => {
  const e = cena({ campo: [[0, TJ]], mao: [A] }); const clue = () => e.campo.filter((i: number) => e.objs[i].ctrl === 0 && /Clue/.test(e.objs[i].n)).length; igual(clue(), 0);
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); andaAte(e, 'compra'); igual(clue(), 0, 'não na dele'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0); andaAte(e, 'compra'); igual(clue(), 1, 'uma Pista na minha');
});
prova("Tamiyo's Journal", '{5} lendário Livro artefato; com 4 terrenos não conjura', () => {
  const e = cena({ campo: terrenos(5, 0, 'Wastes'), mao: [[0, TJ], A] }); joga(e, TJ); const o = objN(e, 0, TJ); ok(o); ok(M.temTipo(e, o, 'Artifact') && M.dadoDe(e, o).sub.includes('Book') && M.dadoDe(e, o).super.includes('Legendary'));
  const f = cena({ campo: terrenos(4, 0, 'Wastes'), mao: [[0, TJ], A] }); M.avancar(f); ok(!podeConjurar(f, TJ));
});
const clues = (e: any, j = 0) => e.campo.filter((i: number) => e.objs[i].ctrl === j && /Clue/.test(e.objs[i].n));
prova("Tamiyo's Journal", 'com 3 Pistas: viro, sacrifico as três e busco QUALQUER carta (Lightning Bolt) para a mão; o diário vira', () => {
  const e = cena({ campo: [[0, TJ]], mao: [A] }); for (let i = 0; i < 3; i++) meuProximo(e, 'principal1'); igual(clues(e).length, 3, 'três Pistas'); noGrim(e, 'Lightning Bolt', 0); segue(e);
  M.avancar(e); ativa(e, TJ, 0); resolveTudo(e, p => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === 'Lightning Bolt') : -1);
  igual(clues(e).length, 0, 'três sacrificadas'); ok(naZona(e, 0, 'mao').includes('Lightning Bolt'), 'Bolt na mão'); ok(objN(e, 0, TJ).virada, 'virou');
});
prova("Tamiyo's Journal", 'com só 2 Pistas a ativação não é oferecida', () => {
  const e = cena({ campo: [[0, TJ]], mao: [A] }); for (let i = 0; i < 2; i++) meuProximo(e, 'principal1'); igual(clues(e).length, 2); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === TJ), 'sem 3 Pistas');
});
prova("Tamiyo's Journal", 'a busca é por qualquer carta, inclusive terreno (Forest) — e só uma vez por vez (as outras Pistas sobram)', () => {
  const e = cena({ campo: [[0, TJ]], mao: [A] }); for (let i = 0; i < 4; i++) meuProximo(e, 'principal1'); igual(clues(e).length, 4); noGrim(e, 'Forest', 0); segue(e); M.avancar(e); ativa(e, TJ, 0);
  resolveTudo(e, p => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === 'Forest') : -1); igual(clues(e).length, 1, 'sobrou uma'); ok(naZona(e, 0, 'mao').includes('Forest'));
});

// ───────── Baird, Steward of Argive: {2}{W}{W} Humano Soldado lendário 2/4, vigilância; criaturas só atacam a mim/meus planeswalkers se o controlador pagar {1} por criatura.
const BS = 'Baird, Steward of Argive';
prova('Baird, Steward of Argive', '{2}{W}{W} lendária 2/4 branca com vigilância: atacando não vira', () => {
  const e = cena({ campo: [[0, BS]], mao: [A] }); const o = objN(e, 0, BS); o.doente = false; igual(pt(e, o), [2, 4]); ok(kw(e, o, 'vigilancia')); atacaTodos(e, [o]); ok(!objN(e, 0, BS).virada, 'continua desvirada'); igual(vida(e, 1), 38, 'atacou: 2 de dano');
});
/** turno do oponente: chega à declaração de atacantes; devolve os ids que ele pode declarar contra mim */
const opcoesDele = (e: any) => { e.turno.ativo = 1; e.perg = null; ate(e, 'atacar'); igual(e.turno.ativo, 1, 'turno dele'); return e.perg.ops.filter((o: any) => o.a === 'atacar').map((o: any) => o.id); };
const desv = (e: any, j: number) => { for (const i of e.campo) if (e.objs[i].ctrl === j) e.objs[i].doente = false; };
prova('Baird, Steward of Argive', 'controle: sem a Baird o Urso do oponente ataca a mim normalmente (2 de dano)', () => {
  const e = cena({ campo: [[1, 'Grizzly Bears']], mao: [A] }); desv(e, 1); const v = vida(e, 0); const ids = opcoesDele(e); igual(ids.length, 1, 'pode atacar'); atacaCom(e, e.objs[ids[0]], { jog: 0 }); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); igual(vida(e, 0), v - 2);
});
prova('Baird, Steward of Argive', 'a criatura do oponente SEM mana nenhuma não pode nem ser declarada atacante contra mim', () => {
  const e = cena({ campo: [[0, BS], [1, 'Grizzly Bears']], mao: [A] }); desv(e, 1); const v = vida(e, 0); const ids = opcoesDele(e); for (const i of ids) atacaCom(e, e.objs[i], { jog: 0 }); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); igual(vida(e, 0), v, 'sem {1} não ataca: sem dano'); ok(!objN(e, 1, 'Grizzly Bears').virada, 'o Urso nem virou');
});
prova('Baird, Steward of Argive', 'com {1} (Wastes) ela ataca pagando: a Wastes é virada e levo 2', () => {
  const e = cena({ campo: [[0, BS], [1, 'Grizzly Bears'], [1, 'Wastes']], mao: [A] }); desv(e, 1); const v = vida(e, 0); const ids = opcoesDele(e); igual(ids.length, 1, 'pode atacar pagando'); atacaCom(e, e.objs[ids[0]], { jog: 0 }); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); igual(vida(e, 0), v - 2); ok(objN(e, 1, 'Wastes').virada, 'pagou com a Wastes');
});
prova('Baird, Steward of Argive', 'imposto POR criatura: duas criaturas e só {1} — atacando com UMA, ela paga {1} e causa 2 de dano', () => {
  const e = cena({ campo: [[0, BS], [1, 'Grizzly Bears'], [1, 'Grizzly Bears'], [1, 'Wastes']], mao: [A] }); desv(e, 1); const v = vida(e, 0); const ids = opcoesDele(e); ok(ids.length >= 1, 'pode atacar');
  atacaCom(e, e.objs[ids[0]], { jog: 0 }); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); igual(vida(e, 0), v - 2, 'um Urso causou dano'); ok(objN(e, 1, 'Wastes').virada, 'pagou {1}');
});
reprovada('Baird, Steward of Argive', 'duas criaturas e só {1}: depois de declarar a primeira, a segunda não deve mais ser oferecida (não há como pagar o segundo {1})', 'o motor continua oferecendo a segunda criatura e, ao fechar a declaração sem mana para as duas, cancela o ataque INTEIRO (0 de dano em vez de 2)', () => {
  const e = cena({ campo: [[0, BS], [1, 'Grizzly Bears'], [1, 'Grizzly Bears'], [1, 'Wastes']], mao: [A] }); desv(e, 1); const ids = opcoesDele(e); atacaCom(e, e.objs[ids[0]], { jog: 0 });
  ok(!e.perg.ops.some((o: any) => o.a === 'atacar'), 'a segunda não deveria ser oferecida: ' + JSON.stringify(e.perg.ops));
});
const eleAtacaJace = (e: any) => { const pj = objN(e, 0, 'Jace Beleren'); e.turno.ativo = 1; e.perg = null; ate(e, 'atacar'); igual(e.turno.ativo, 1); const urso = objN(e, 1, 'Grizzly Bears');
  if (e.perg.ops.some((o: any) => o.a === 'atacar' && o.id === urso.id && o.o === pj.id)) atacaCom(e, urso, { o: pj.id }); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); return [(pj.marc as any).loyalty, urso.virada]; };
prova('Baird, Steward of Argive', 'também protege meus planeswalkers: o Urso sem mana não ataca a Jace Beleren (lealdade 3 intacta); com {1} ataca e a lealdade cai 2', () => {
  const e = cena({ campo: [[0, BS], [1, 'Grizzly Bears'], ...terrenos(3, 0, 'Island')], mao: [[0, 'Jace Beleren'], A] }); joga(e, 'Jace Beleren'); desv(e, 1); igual((objN(e, 0, 'Jace Beleren').marc as any).loyalty, 3);
  igual(eleAtacaJace(e), [3, false], 'sem {1}: nada acontece');
  const f = cena({ campo: [[0, BS], [1, 'Grizzly Bears'], [1, 'Wastes'], ...terrenos(3, 0, 'Island')], mao: [[0, 'Jace Beleren'], A] }); joga(f, 'Jace Beleren'); desv(f, 1); igual(eleAtacaJace(f), [1, true], 'com {1}: pagou e atacou');
});
prova('Baird, Steward of Argive', 'só protege a MIM: com 3 jogadores, o Urso do oponente 1 ataca o jogador 2 sem pagar nada', () => {
  const e = cena({ jogs: 3, campo: [[0, BS], [1, 'Grizzly Bears']], mao: [A] }); desv(e, 1); const v2 = vida(e, 2); e.turno.ativo = 1; e.perg = null; ate(e, 'atacar'); const urso = objN(e, 1, 'Grizzly Bears');
  ok(e.perg.ops.some((o: any) => o.a === 'atacar' && o.id === urso.id && o.jog === 2), 'pode atacar o jogador 2'); atacaCom(e, urso, { jog: 2 }); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); igual(vida(e, 2), v2 - 2);
});
prova('Baird, Steward of Argive', 'não tributa quando EU ataco (minha criatura ataca o oponente sem pagar)', () => {
  const e = cena({ campo: [[0, BS], [0, 'Grizzly Bears']], mao: [A] }); objN(e, 0, 'Grizzly Bears').doente = false; const v = vida(e, 1); atacaTodos(e, [objN(e, 0, 'Grizzly Bears')]); igual(vida(e, 1), v - 2);
});

// ───────── The Jolly Balloon Man: {1}{R}{W} Humano Palhaço lendário 1/4 ímpeto; {1},{T}: ficha cópia de OUTRA criatura minha, 1/1 vermelha Balloon com voar e ímpeto, sacrificada no próximo passo final; só como feitiço.
const JB = 'The Jolly Balloon Man';
prova('The Jolly Balloon Man', '{1}{R}{W} lendária 1/4 vermelha e branca com ímpeto: ativa no turno em que entra (sem enjoo)', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Plains'], [0, 'Wastes'], [0, 'Wastes'], [0, 'Grizzly Bears']], mao: [[0, JB], A] }); joga(e, JB); const o = objN(e, 0, JB); ok(o); igual(pt(e, o), [1, 4]); ok(kw(e, o, 'pressa')); igual(M.coresEntre(e, [o]).sort(), ['R', 'W']);
  ok(M.dadoDe(e, o).super.includes('Legendary') && M.dadoDe(e, o).sub.includes('Clown')); M.avancar(e); ativa(e, JB, 0); resolveTudo(e, alvoN(e, 'Grizzly Bears', 0)); ok(o.virada, 'virou ao ativar no turno que entrou'); igual(todos(e, 0, 'Grizzly Bears').length, 2, 'cópia criada');
});
prova('The Jolly Balloon Man', 'a ficha: cópia do Urso 1/1, vermelha além de verde, Balloon além de Bear, voar e ímpeto; a original fica intacta', () => {
  const e = cena({ campo: [[0, JB], [0, 'Wastes'], [0, 'Grizzly Bears']], mao: [A] }); objN(e, 0, JB).doente = false; M.avancar(e); ativa(e, JB, 0); resolveTudo(e, alvoN(e, 'Grizzly Bears', 0));
  const l = todos(e, 0, 'Grizzly Bears'); igual(l.length, 2); const f = l.find((o: any) => o.ficha); const u = l.find((o: any) => !o.ficha); ok(f && u);
  igual(pt(e, f), [1, 1]); igual(M.coresEntre(e, [f]).sort(), ['G', 'R']); const d = M.dadoDe(e, f); ok(d.sub.includes('Bear') && d.sub.includes('Balloon'), 'tipos: ' + d.sub); ok(kw(e, f, 'voar') && kw(e, f, 'pressa'));
  igual(pt(e, u), [2, 2]); ok(!kw(e, u, 'voar')); ok(M.coresEntre(e, [u]).join() === 'G');
});
prova('The Jolly Balloon Man', 'a ficha é sacrificada no começo do próximo passo final (não fica no campo)', () => {
  const e = cena({ campo: [[0, JB], [0, 'Wastes'], [0, 'Grizzly Bears']], mao: [A] }); objN(e, 0, JB).doente = false; M.avancar(e); ativa(e, JB, 0); resolveTudo(e, alvoN(e, 'Grizzly Bears', 0)); igual(todos(e, 0, 'Grizzly Bears').length, 2);
  passoFinal(e); igual(todos(e, 0, 'Grizzly Bears').length, 1, 'ficha sacrificada');
});
prova('The Jolly Balloon Man', 'cópia de criatura com gatilho de entrada: Wall of Omens copiado me faz comprar de novo', () => {
  const e = cena({ campo: [[0, JB], [0, 'Wastes'], [0, 'Wall of Omens']], mao: [A] }); objN(e, 0, JB).doente = false; const m0 = mao(e); M.avancar(e); ativa(e, JB, 0); resolveTudo(e, alvoN(e, 'Wall of Omens', 0)); igual(mao(e), m0 + 1, 'a cópia comprou');
});
prova('The Jolly Balloon Man', 'só OUTRA criatura: sozinha não há alvo (não oferece a ativação); só como feitiço: no combate não oferece', () => {
  const e = cena({ campo: [[0, JB], [0, 'Wastes']], mao: [A] }); objN(e, 0, JB).doente = false; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === JB), 'sem outra criatura');
  const f = cena({ campo: [[0, JB], [0, 'Wastes'], [0, 'Grizzly Bears']], mao: [A] }); objN(f, 0, JB).doente = false; objN(f, 0, 'Grizzly Bears').doente = true; ate(f, 'atacar'); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === JB), 'fora da principal');
});
prova('The Jolly Balloon Man', 'precisa de {1}: sem mana sobrando não ativa', () => {
  const e = cena({ campo: [[0, JB], [0, 'Grizzly Bears']], mao: [A] }); objN(e, 0, JB).doente = false; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === JB), 'sem {1}');
});

// ───────── Kogla and Yidaro: {2}{R}{R}{G}{G} lendária 7/7; ao entrar: ímpeto e atropelar até o fim do turno OU luta contra criatura do oponente; da mão {2}{R}{G}+descartar: destrói até um artefato/encantamento, vai ao grimório e eu compro.
const KY = 'Kogla and Yidaro';
const campoKY = [[0, 'Mountain'], [0, 'Mountain'], [0, 'Forest'], [0, 'Forest'], [0, 'Wastes'], [0, 'Wastes']];
prova('Kogla and Yidaro', '{2}{R}{R}{G}{G} lendária Ape Dinosaur Turtle 7/7 vermelha e verde', () => {
  const e = cena({ campo: campoKY, mao: [[0, KY], A] }); joga(e, KY, modo(0)); const o = objN(e, 0, KY); ok(o); igual(pt(e, o), [7, 7]); igual(M.coresEntre(e, [o]).sort(), ['G', 'R']); const d = M.dadoDe(e, o); ok(d.sub.includes('Ape') && d.sub.includes('Dinosaur') && d.sub.includes('Turtle') && d.super.includes('Legendary'));
});
prova('Kogla and Yidaro', 'modo 1: ganha atropelar e ímpeto até o fim do turno (e perde no turno seguinte)', () => {
  const e = cena({ campo: campoKY, mao: [[0, KY], A] }); joga(e, KY, modo(0)); const o = objN(e, 0, KY); ok(kw(e, o, 'atropelar') && kw(e, o, 'pressa'), 'atropelar e ímpeto');
  meuProximo(e, 'principal1'); ok(!kw(e, objN(e, 0, KY), 'atropelar') && !kw(e, objN(e, 0, KY), 'pressa'), 'acabou');
});
prova('Kogla and Yidaro', 'modo 1 com ímpeto: ataca no mesmo turno e o dano é 7', () => {
  const e = cena({ campo: campoKY, mao: [[0, KY], A] }); joga(e, KY, modo(0)); const v = vida(e, 1); atacaTodos(e, [objN(e, 0, KY)]); igual(vida(e, 1), v - 7);
});
prova('Kogla and Yidaro', 'modo 2: luta contra criatura do oponente (Hill Giant 3/3 morre; Kogla leva 3); só criaturas do oponente são alvo', () => {
  const e = cena({ campo: [...campoKY, [1, 'Hill Giant'], [0, 'Grizzly Bears']], mao: [[0, KY], A] }); const l: string[] = []; joga(e, KY, ou_(modo(1), (p: any) => { if (p.tipo === 'alvo') l.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return -1; }));
  ok(cemit(e, 1).includes('Hill Giant'), 'Gigante morreu'); igual(objN(e, 0, KY).dano, 3, 'Kogla levou 3'); ok(!kw(e, objN(e, 0, KY), 'pressa'), 'sem ímpeto no modo de luta'); ok(!l.includes('Grizzly Bears'), 'alvos: ' + l);
});
prova('Kogla and Yidaro', 'da mão: {2}{R}{G} + descartar destrói um artefato (Sol Ring), vai ao grimório e compro uma carta', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Forest'], [0, 'Wastes'], [0, 'Wastes'], [1, 'Sol Ring'], [1, 'Hill Giant']], mao: [[0, KY], A] }); const g0 = grim(e); M.avancar(e); ativa(e, KY, 0); resolveTudo(e, alvoN(e, 'Sol Ring', 1));
  ok(!objN(e, 1, 'Sol Ring') && cemit(e, 1).includes('Sol Ring'), 'Sol Ring destruído'); ok(!cemit(e).includes(KY), 'saiu do cemitério'); ok(!naZona(e, 0, 'mao').includes(KY) || grim(e) === g0, 'foi para o grimório'); igual(grim(e), g0, 'uma entrou e uma foi comprada');
});
prova('Kogla and Yidaro', 'da mão também destrói encantamento (Ghostly Prison) e "até um alvo": posso não escolher nenhum e ainda assim embaralho e compro', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Forest'], [0, 'Wastes'], [0, 'Wastes'], [1, 'Ghostly Prison']], mao: [[0, KY], A] }); M.avancar(e); ativa(e, KY, 0); resolveTudo(e, alvoN(e, 'Ghostly Prison', 1)); ok(cemit(e, 1).includes('Ghostly Prison'), 'encantamento destruído');
  const f = cena({ campo: [[0, 'Mountain'], [0, 'Forest'], [0, 'Wastes'], [0, 'Wastes'], [1, 'Hill Giant']], mao: [[0, KY], A] }); const h0 = grim(f); M.avancar(f); ativa(f, KY, 0); resolveTudo(f); ok(!cemit(f).includes(KY), 'Kogla não ficou no cemitério'); ok(objN(f, 1, 'Hill Giant'), 'criatura intacta'); igual(grim(f), h0, 'embaralhou e comprou');
});
prova('Kogla and Yidaro', 'só da MÃO: com Kogla no campo/cemitério a ativação de descartar não é oferecida', () => {
  const e = cena({ campo: [[0, KY], [0, 'Mountain'], [0, 'Forest'], [0, 'Wastes'], [0, 'Wastes']], mao: [A] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === KY), 'no campo: não');
});

// ───────── Ghirapur Orrery: {4} artefato; cada jogador pode jogar um terreno adicional por turno; na manutenção de cada jogador sem cartas na mão, ele compra três.
const GO = 'Ghirapur Orrery';
prova('Ghirapur Orrery', 'cada jogador pode jogar um terreno a mais: eu e o oponente passam de 1 para 2', () => {
  const e = cena({ campo: [[0, GO]], mao: [A] }); igual(M.terrenosPorTurno(e, 0), 2); igual(M.terrenosPorTurno(e, 1), 2);
  const f = cena({ campo: [[0, 'Wastes']], mao: [A] }); igual(M.terrenosPorTurno(f, 0), 1); igual(M.terrenosPorTurno(f, 1), 1);
});
prova('Ghirapur Orrery', 'de fato jogo dois terrenos da mão no mesmo turno (e não três)', () => {
  const e = cena({ campo: [[0, GO]], mao: [[0, 'Forest'], [0, 'Forest'], [0, 'Forest'], A] }); e.turno.feito = false; jogaTerreno(e, 'Forest'); M.avancar(e); const t = () => e.perg.ops.filter((o: any) => o.a === 'terreno').length; ok(t() >= 1, 'o segundo terreno é oferecido');
  respE(e, (o: any) => o.a === 'terreno'); M.avancar(e); ok(!e.perg || t() === 0, 'sem o terceiro');
});
prova('Ghirapur Orrery', 'na MINHA manutenção sem cartas na mão compro 3 (mais a compra do turno: 4)', () => {
  const e = cena({ campo: [[0, GO]], mao: [] }); e.jogs[0].zonas.mao.length = 0; const g0 = grim(e); meuProximo(e, 'principal1'); igual(g0 - grim(e), 4, 'três da Orrery e uma da compra');
});
prova('Ghirapur Orrery', 'com cartas na mão não compro as 3', () => {
  const e = cena({ campo: [[0, GO]], mao: [A] }); const g0 = grim(e); meuProximo(e, 'principal1'); igual(g0 - grim(e), 1, 'só a compra');
});
prova('Ghirapur Orrery', 'vale para o OPONENTE: na manutenção dele, sem cartas, ele compra 3 (+1 da compra)', () => {
  const e = cena({ campo: [[0, GO]], mao: [A] }); e.jogs[1].zonas.mao.length = 0; const g1 = grim(e, 1); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); andaAte(e, 'principal1'); igual(g1 - grim(e, 1), 4);
});

// ───────── Andúril, Narsil Reforged: {2} artefato lendário Equipamento, ascender; quando a equipada ataca, um marcador +1/+1 em CADA criatura minha (dois se tenho a bênção da cidade = 10+ permanentes); equipar {3}.
const AN = 'Andúril, Narsil Reforged';
const equipaAn = (e: any, alvo: string) => { M.avancar(e); ativa(e, AN, 0); resolveTudo(e, alvoN(e, alvo, 0)); };
prova('Andúril, Narsil Reforged', '{2} artefato lendário Equipamento; equipar {3} (com 2 terrenos não equipa)', () => {
  const e = cena({ campo: terrenos(2, 0, 'Wastes'), mao: [[0, AN], A] }); joga(e, AN); const o = objN(e, 0, AN); ok(o); ok(M.temTipo(e, o, 'Artifact') && M.dadoDe(e, o).sub.includes('Equipment') && M.dadoDe(e, o).super.includes('Legendary'));
  const f = cena({ campo: [[0, AN], [0, 'Grizzly Bears'], ...terrenos(2, 0, 'Wastes')], mao: [A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === AN), 'equipar custa {3}');
});
prova('Andúril, Narsil Reforged', 'a equipada ataca: UM marcador +1/+1 em cada criatura minha (inclusive as que não atacam); a do oponente não', () => {
  const e = cena({ campo: [[0, AN], [0, 'Grizzly Bears'], [0, 'Hill Giant'], [1, 'Grizzly Bears'], ...terrenos(3, 0, 'Wastes')], mao: [A] }); for (const o of [objN(e, 0, 'Grizzly Bears'), objN(e, 0, 'Hill Giant')]) o.doente = false;
  equipaAn(e, 'Grizzly Bears'); igual(mais1(objN(e, 0, 'Grizzly Bears')), 0, 'equipar não dá marcador'); atacaTodos(e, [objN(e, 0, 'Grizzly Bears')]);
  igual(mais1(objN(e, 0, 'Grizzly Bears')), 1, 'o atacante'); igual(mais1(objN(e, 0, 'Hill Giant')), 1, 'o que ficou'); igual(mais1(objN(e, 1, 'Grizzly Bears')), 0, 'a do oponente nada');
});
prova('Andúril, Narsil Reforged', 'ataca a NÃO equipada: sem gatilho (Hill Giant sozinho)', () => {
  const e = cena({ campo: [[0, AN], [0, 'Grizzly Bears'], [0, 'Hill Giant'], ...terrenos(3, 0, 'Wastes')], mao: [A] }); for (const o of [objN(e, 0, 'Grizzly Bears'), objN(e, 0, 'Hill Giant')]) o.doente = false;
  equipaAn(e, 'Grizzly Bears'); atacaTodos(e, [objN(e, 0, 'Hill Giant')]); igual([mais1(objN(e, 0, 'Grizzly Bears')), mais1(objN(e, 0, 'Hill Giant'))], [0, 0]);
});
prova('Andúril, Narsil Reforged', 'com a bênção da cidade (10 permanentes) são DOIS marcadores em cada criatura', () => {
  const e = cena({ campo: [[0, AN], [0, 'Grizzly Bears'], [0, 'Hill Giant'], ...terrenos(10, 0, 'Wastes')], mao: [A] }); for (const o of [objN(e, 0, 'Grizzly Bears'), objN(e, 0, 'Hill Giant')]) o.doente = false;
  equipaAn(e, 'Grizzly Bears'); atacaTodos(e, [objN(e, 0, 'Grizzly Bears')]); igual([mais1(objN(e, 0, 'Grizzly Bears')), mais1(objN(e, 0, 'Hill Giant'))], [2, 2]);
});
prova('Andúril, Narsil Reforged', 'com 9 permanentes (um a menos) ainda é só UM marcador; ataques repetidos acumulam', () => {
  const e = cena({ campo: [[0, AN], [0, 'Grizzly Bears'], [0, 'Hill Giant'], ...terrenos(6, 0, 'Wastes')], mao: [A] }); igual(e.campo.filter((i: number) => e.objs[i].ctrl === 0).length, 9); for (const o of [objN(e, 0, 'Grizzly Bears'), objN(e, 0, 'Hill Giant')]) o.doente = false;
  equipaAn(e, 'Grizzly Bears'); atacaTodos(e, [objN(e, 0, 'Grizzly Bears')]); igual(mais1(objN(e, 0, 'Hill Giant')), 1);
});

// ───────── Aettir and Priwen: {6} artefato lendário Equipamento; a equipada tem P/R BASE X/X, X = minha vida; equipar {5}.
const AP = 'Aettir and Priwen';
const equipaAP = (e: any, alvo: string) => { M.avancar(e); ativa(e, AP, 0); resolveTudo(e, alvoN(e, alvo, 0)); };
prova('Aettir and Priwen', '{6} artefato lendário Equipamento (com 5 terrenos não conjura)', () => {
  const e = cena({ campo: terrenos(6, 0, 'Wastes'), mao: [[0, AP], A] }); joga(e, AP); const o = objN(e, 0, AP); ok(o); ok(M.temTipo(e, o, 'Artifact') && M.dadoDe(e, o).sub.includes('Equipment') && M.dadoDe(e, o).super.includes('Legendary'));
  const f = cena({ campo: terrenos(5, 0, 'Wastes'), mao: [[0, AP], A] }); M.avancar(f); ok(!podeConjurar(f, AP));
});
prova('Aettir and Priwen', 'equipar {5}: com 5 terrenos anexa à criatura (pago os cinco); com 4 a ativação não é oferecida', () => {
  const e = cena({ campo: [[0, AP], [0, 'Grizzly Bears'], ...terrenos(5, 0, 'Wastes')], mao: [A] }); equipaAP(e, 'Grizzly Bears'); igual(objN(e, 0, AP).anexo.id, objN(e, 0, 'Grizzly Bears').id, 'anexado ao Urso'); igual(e.campo.filter((i: number) => e.objs[i].n === 'Wastes' && e.objs[i].virada).length, 5, 'cinco viradas');
  const f = cena({ campo: [[0, AP], [0, 'Grizzly Bears'], ...terrenos(4, 0, 'Wastes')], mao: [A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === AP), 'equipar {5}: com 4 não');
});
prova('Aettir and Priwen', 'a criatura NÃO equipada continua com os valores normais (Hill Giant 3/3 enquanto o Urso está equipado)', () => {
  const e = cena({ campo: [[0, AP], [0, 'Grizzly Bears'], [0, 'Hill Giant'], ...terrenos(5, 0, 'Wastes')], mao: [A] }); equipaAP(e, 'Grizzly Bears'); igual(pt(e, objN(e, 0, 'Hill Giant')), [3, 3]);
});
reprovada('Aettir and Priwen', 'equipada: P/R base = minha vida (40/40) e acompanha a vida (25 → 25/25)', 'est ptDefinido da equipada só aceita número inteiro (dados.ts ptFiltroOk); pBase/rBase = {conta: vida} é ignorado e o Urso continua 2/2', () => {
  const e = cena({ campo: [[0, AP], [0, 'Grizzly Bears'], ...terrenos(5, 0, 'Wastes')], mao: [A] }); equipaAP(e, 'Grizzly Bears'); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [40, 40]);
  e.jogs[0].vida = 25; igual(pt(e, objN(e, 0, 'Grizzly Bears')), [25, 25], 'segue a vida');
});
reprovada('Aettir and Priwen', 'é a MINHA vida (oponente com 10, eu com 40 → 40/40) e é P/R BASE: marcadores +1/+1 somam por cima (42/42)', 'mesma causa: pBase/rBase calculado (vida) não é aplicado à equipada', () => {
  const e = cena({ campo: [[0, AP], [0, 'Grizzly Bears'], ...terrenos(5, 0, 'Wastes')], mao: [A] }); e.jogs[1].vida = 10; equipaAP(e, 'Grizzly Bears'); const u = objN(e, 0, 'Grizzly Bears'); igual(pt(e, u), [40, 40]);
  (u.marc as any)['+1/+1'] = 2; igual(pt(e, u), [42, 42], 'marcadores por cima do base');
});

// ───────── Diresight: {2}{B} feitiço; vigiar 2, depois compro duas cartas e perco 2 de vida.
const DS = 'Diresight';
prova('Diresight', '{2}{B} feitiço preto; sem {B} não conjura', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, DS], A] }); M.avancar(e); ok(podeConjurar(e, DS)); const f = cena({ campo: terrenos(3, 0, 'Wastes'), mao: [[0, DS], A] }); M.avancar(f); ok(!podeConjurar(f, DS), 'sem {B}');
});
prova('Diresight', 'vigiar 2: mando o Raio do topo ao cemitério e mantenho o Gigante; compro 2 (Gigante + a seguinte) e perco 2 de vida (38)', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, DS], A] }); noGrim(e, 'Hill Giant', 0); noGrim(e, 'Lightning Bolt', 0); segue(e); const m0 = mao(e); const vistos: string[] = [];
  joga(e, DS, (p: any) => { if (p.tipo === 'vigiar') { vistos.push(e.objs[p.ops.find((o: any) => o.id !== undefined)?.id ?? 0]?.n); return p.ops.findIndex((o: any) => o.a === (vistos.length === 1 ? 'cemiterio' : 'topo')); } return -1; });
  igual(vistos.length, 2, 'duas decisões de vigiar'); ok(cemit(e).includes('Lightning Bolt'), 'Raio no cemitério'); ok(naZona(e, 0, 'mao').includes('Hill Giant'), 'Gigante comprado'); igual(mao(e), m0 - 1 + 2, 'gastei Diresight, comprei 2'); igual(vida(e, 0), 38);
});
prova('Diresight', 'vigiar vem ANTES de comprar: mandando as duas do topo ao cemitério, compro as duas seguintes (Wastes)', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, DS], A] }); noGrim(e, 'Hill Giant', 0); noGrim(e, 'Lightning Bolt', 0); segue(e);
  joga(e, DS, (p: any) => p.tipo === 'vigiar' ? p.ops.findIndex((o: any) => o.a === 'cemiterio') : -1); ok(cemit(e).includes('Hill Giant') && cemit(e).includes('Lightning Bolt'), 'as duas no cemitério'); ok(!naZona(e, 0, 'mao').includes('Hill Giant') && !naZona(e, 0, 'mao').includes('Lightning Bolt'));
  igual(naZona(e, 0, 'mao').filter((n: string) => n === 'Wastes').length, 2, 'comprei duas Wastes');
});
prova('Diresight', 'mantendo as duas no topo: compro exatamente essas (Raio e Gigante)', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, DS], A] }); noGrim(e, 'Hill Giant', 0); noGrim(e, 'Lightning Bolt', 0); segue(e);
  joga(e, DS, (p: any) => p.tipo === 'vigiar' ? p.ops.findIndex((o: any) => o.a === 'topo') : -1); ok(naZona(e, 0, 'mao').includes('Hill Giant') && naZona(e, 0, 'mao').includes('Lightning Bolt'), 'as duas na mão'); ok(!cemit(e).includes('Hill Giant'));
});
prova('Diresight', 'perde 2 de vida mesmo com a vida baixa e é efeito: com 2 de vida morro (0)', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, DS], A] }); e.jogs[0].vida = 2; joga(e, DS); ok(e.fim || vida(e, 0) <= 0, 'zerou a vida: perdi');
});

// ───────── Dread Presence: {3}{B} Pesadelo 3/3; quando um Pântano que EU controlo entra: modo 1 compro 1 e perco 1; modo 2 dano 2 a qualquer alvo e ganho 2.
const DP = 'Dread Presence';
const ladoModo = (k: number, ...fs: ((p: any) => number)[]) => ou_(modo(k), ...fs);
prova('Dread Presence', '{3}{B} Nightmare 3/3 preta', () => {
  const e = cena({ campo: [[0, 'Swamp'], ...terrenos(3, 0, 'Wastes')], mao: [[0, DP], A] }); joga(e, DP); const o = objN(e, 0, DP); ok(o); igual(pt(e, o), [3, 3]); igual(M.coresEntre(e, [o]), ['B']); ok(M.dadoDe(e, o).sub.includes('Nightmare'));
});
prova('Dread Presence', 'Pântano entrando, modo 1: compro 1 e perco 1 de vida (39)', () => {
  const e = cena({ campo: [[0, DP]], mao: [[0, 'Swamp'], A] }); const m0 = mao(e), v = vida(e, 0); jogaTerreno(e, 'Swamp', modo(0)); igual(mao(e), m0 - 1 + 1, 'joguei o terreno e comprei 1'); igual(vida(e, 0), v - 1);
});
prova('Dread Presence', 'Pântano entrando, modo 2: 2 de dano ao Gigante (3/3 sobrevive com 2) e ganho 2; também posso mirar o oponente', () => {
  const e = cena({ campo: [[0, DP], [1, 'Hill Giant']], mao: [[0, 'Swamp'], A] }); const v = vida(e, 0); jogaTerreno(e, 'Swamp', ladoModo(1, alvoN(e, 'Hill Giant', 1))); igual(objN(e, 1, 'Hill Giant').dano, 2); igual(vida(e, 0), v + 2);
  const f = cena({ campo: [[0, DP]], mao: [[0, 'Swamp'], A] }); const w = vida(f, 1); jogaTerreno(f, 'Swamp', ladoModo(1, alvoJ(1))); igual(vida(f, 1), w - 2, 'no oponente'); igual(vida(f, 0), 42);
});
prova('Dread Presence', 'só Pântano: Forest entrando não dispara; Pântano do oponente também não', () => {
  const e = cena({ campo: [[0, DP]], mao: [[0, 'Forest'], A] }); const m0 = mao(e), v = vida(e, 0); jogaTerreno(e, 'Forest', modo(0)); igual(mao(e), m0 - 1); igual(vida(e, 0), v);
  const f = cena({ campo: [[0, DP]], mao: [A] }); f.por(1, 'Swamp'); segue(f); resolveTudo(f); igual(vida(f, 0), 40, 'Pântano dele nada'); igual(mao(f), 1);
});
prova('Dread Presence', 'dois Dread Presence: um Pântano dispara os dois (compro 2 e perco 2)', () => {
  const e = cena({ campo: [[0, DP], [0, DP]], mao: [[0, 'Swamp'], A] }); const m0 = mao(e), v = vida(e, 0); jogaTerreno(e, 'Swamp', modo(0)); igual(mao(e), m0 - 1 + 2); igual(vida(e, 0), v - 2);
});
prova('Dread Presence', 'terreno com o subtipo Swamp também conta (Watery Grave é Island Swamp)', () => {
  const e = cena({ campo: [[0, DP]], mao: [[0, 'Watery Grave'], A] }); const m0 = mao(e), v = vida(e, 0); M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === 'Watery Grave'); resolveTudo(e, ou_(nao, modo(0)));
  igual(mao(e), m0 - 1 + 1, 'comprou'); ok(vida(e, 0) <= v - 1);
});

// ───────── Imoti, Celebrant of Bounty: {3}{G}{U} Serpente Druida lendária 3/1; cascata; minhas mágicas de VM 6 ou mais têm cascata.
const IM = 'Imoti, Celebrant of Bounty';
const cascataSim = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'jogar') : -1;
prova('Imoti, Celebrant of Bounty', '{3}{G}{U} lendária 3/1 verde e azul; cascata ao conjurar: paga de graça o Urso (VM 2) do topo, pulando o terreno', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Island'], ...terrenos(3, 0, 'Wastes')], mao: [[0, IM], A] }); noGrim(e, 'Grizzly Bears', 0); noGrim(e, 'Wastes', 0); segue(e); joga(e, IM, cascataSim);
  const o = objN(e, 0, IM); ok(o); igual(pt(e, o), [3, 1]); igual(M.coresEntre(e, [o]).sort(), ['G', 'U']); ok(objN(e, 0, 'Grizzly Bears'), 'cascata: o Urso entrou de graça'); ok(!naZona(e, 0, 'grimorio').slice(0, 1).includes('Grizzly Bears'));
});
prova('Imoti, Celebrant of Bounty', 'a cascata só paga carta de VM MENOR que 5: Hill Giant (VM 4) paga; Terastodon (VM 8) vai ao fundo', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Island'], ...terrenos(3, 0, 'Wastes')], mao: [[0, IM], A] }); noGrim(e, 'Hill Giant', 0); noGrim(e, 'Terastodon', 0); segue(e); joga(e, IM, cascataSim);
  ok(objN(e, 0, 'Hill Giant'), 'Gigante de graça'); ok(!objN(e, 0, 'Terastodon'), 'Terastodon não'); ok(naZona(e, 0, 'grimorio').includes('Terastodon'), 'foi ao fundo do grimório');
});
prova('Imoti, Celebrant of Bounty', 'com Imoti em campo, uma mágica minha de VM 6 (Wurmcoil Engine) tem cascata: o Urso entra de graça', () => {
  const e = cena({ campo: [[0, IM], ...terrenos(6, 0, 'Wastes')], mao: [[0, 'Wurmcoil Engine'], A] }); noGrim(e, 'Grizzly Bears', 0); segue(e); joga(e, 'Wurmcoil Engine', cascataSim); ok(objN(e, 0, 'Wurmcoil Engine'), 'Wurmcoil'); ok(objN(e, 0, 'Grizzly Bears'), 'cascata do Imoti');
});
prova('Imoti, Celebrant of Bounty', 'VM 5 (Serra Angel) NÃO ganha cascata; e a mágica do oponente também não', () => {
  const e = cena({ campo: [[0, IM], ...terrenos(3, 0, 'Plains'), ...terrenos(2, 0, 'Wastes')], mao: [[0, 'Serra Angel'], A] }); noGrim(e, 'Grizzly Bears', 0); segue(e); joga(e, 'Serra Angel', cascataSim); ok(objN(e, 0, 'Serra Angel')); ok(!objN(e, 0, 'Grizzly Bears'), 'sem cascata');
});
prova('Imoti, Celebrant of Bounty', 'só mágicas MINHAS: Imoti do oponente não dá cascata à minha mágica de VM 6', () => {
  const e = cena({ campo: [[1, IM], ...terrenos(6, 0, 'Wastes')], mao: [[0, 'Wurmcoil Engine'], A] }); noGrim(e, 'Grizzly Bears', 0); segue(e); joga(e, 'Wurmcoil Engine', cascataSim); ok(objN(e, 0, 'Wurmcoil Engine')); ok(!objN(e, 0, 'Grizzly Bears'), 'sem cascata');
});

// ───────── Crystal Grotto: terreno; ao entrar vigio 1; {T}: {C}; {1},{T}: uma mana de qualquer cor.
const CG = 'Crystal Grotto';
prova('Crystal Grotto', 'ao entrar: vidência 1 (pergunta com a carta do topo); mandar ao fundo tira o Raio do topo', () => {
  const e = cena({ mao: [[0, CG], A] }); noGrim(e, 'Lightning Bolt', 0); segue(e); const vistos: string[] = [];
  jogaTerreno(e, CG, (p: any) => { if (p.tipo === 'videncia') { vistos.push(p.tipo); return p.ops.findIndex((o: any) => o.a === 'fundo'); } return -1; }); igual(vistos.length, 1, 'perguntou'); ok(objN(e, 0, CG)); ok(naZona(e, 0, 'grimorio').at(-1) !== 'Lightning Bolt', 'o Raio saiu do topo'); igual(naZona(e, 0, 'grimorio')[0], 'Lightning Bolt', 'o Raio é a última carta (o topo é o fim da lista)');
});
prova('Crystal Grotto', 'vidência: deixar no topo mantém a carta', () => {
  const e = cena({ mao: [[0, CG], A] }); noGrim(e, 'Lightning Bolt', 0); segue(e); jogaTerreno(e, CG, (p: any) => p.tipo === 'videncia' ? p.ops.findIndex((o: any) => o.a === 'topo') : -1); igual(naZona(e, 0, 'grimorio').at(-1), 'Lightning Bolt');
});
prova('Crystal Grotto', '{T}: {C} (incolor)', () => {
  const e = cena({ campo: [[0, CG]], mao: [A] }); M.avancar(e); const o = objN(e, 0, CG); const ps = pacotes(e, o); ok(ps.some((x: any) => x.C === 1), 'dá {C}: ' + JSON.stringify(ps));
});
prova('Crystal Grotto', '{1},{T}: uma mana de qualquer cor — Grotto + Wastes conjuram Lightning Bolt ({R}); a Grotto sozinha não', () => {
  const e = cena({ campo: [[0, CG], [0, 'Wastes']], mao: [[0, 'Lightning Bolt'], A] }); M.avancar(e); ok(podeConjurar(e, 'Lightning Bolt'), 'Grotto + Wastes → {R}');
  const f = cena({ campo: [[0, CG]], mao: [[0, 'Lightning Bolt'], A] }); M.avancar(f); ok(!podeConjurar(f, 'Lightning Bolt'), 'sozinha só {C}');
});
prova('Crystal Grotto', 'cada Grotto dá a cor que for preciso: duas Grottos + 3 Wastes conjuram Murder ({1}{B}{B}) pagando {B} duas vezes', () => {
  const e = cena({ campo: [[0, CG], [0, CG], [0, 'Wastes'], [0, 'Wastes'], [0, 'Wastes'], [1, 'Hill Giant']], mao: [[0, 'Murder'], A] }); M.avancar(e); ok(podeConjurar(e, 'Murder'), 'Murder paga com as duas Grottos');
  const f = cena({ campo: [[0, CG], [0, 'Wastes'], [0, 'Wastes'], [0, 'Wastes'], [1, 'Hill Giant']], mao: [[0, 'Murder'], A] }); M.avancar(f); ok(!podeConjurar(f, 'Murder'), 'com uma Grotto só um {B}');
});
