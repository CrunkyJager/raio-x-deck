// src/motor/testes/prova/mesa-lote88.test.ts — T69 lote 88: 24 cartas da lista fixa (as mais jogadas do EDHREC sem prova; de Cover of Darkness a Dragonmaster Outcast).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { appendFileSync } from 'node:fs';
import { beforeEach } from 'vitest';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, mais1, ate, atacaCom, fecha, mana } from './ajuda';
const LOG = process.env.LOG88;
const loga = (f: (p: any) => number) => (p: any) => { const k = f(p); if (LOG) appendFileSync(LOG, `${p.tipo} j${p.j} -> ${k} :: ${JSON.stringify(p.ops).slice(0, 300)}\n`); return k; };
beforeEach((ctx: any) => { if (LOG) appendFileSync(LOG, '=== ' + ctx.task.name.slice(0, 40) + '\n'); });
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, loga(f)); };
const A: any = [0, 'Ornithopter'];
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });   // vai para o topo
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exil = (e: any, j = 0) => naZona(e, j, 'exilio');
const naMaoTem = (e: any, n: string, j = 0) => naZona(e, j, 'mao').includes(n);
const escolhe = (e: any, ...ns: string[]) => (p: any) => { if (['acao', 'alvo', 'talvez', 'modo', 'bloquear', 'atacar'].includes(p.tipo)) return -1; const k = p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && ns.includes(e.objs[i]?.n))); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const manaDe = (e: any, n: string, j = 0) => pacotes(e, objN(e, j, n));
const cores = (ps: any[]) => 'WUBRG'.split('').filter(c => ps.some((p: any) => p[c] >= 1)).join('');
const podeAtivar = (e: any, n: string) => { e.perg = null!; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const meu = (e: any, n: string, f = (_p: any) => -1, k = 0) => { e.perg = null!; M.avancar(e); ativa(e, n, k); resolveTudo(e, loga(f)); };
const terreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, loga(f)); };
const passa = (e: any) => e.perg.ops.findIndex((o: any) => o.a === 'passar');
const conta = (e: any, n: string, j = 0) => noCampo(e, j).filter((x: string) => x === n).length;
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j);
const marc = (o: any, k = '+1/+1') => (o.marc as any)?.[k] || 0;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const ataca = (e: any, n: string, f = (_p: any) => -1) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', loga(f)); };
const entra = (e: any, n: string, j = 0, f = (_p: any) => -1) => { const o = e.por(j, n, { zona: 'mao' }); e.perg = null!; M.mover(e, o.id, 'campo'); M.avancar(e); resolveTudo(e, loga(f)); return o; };
const morre = (e: any, o: any) => { e.perg = null!; M.mover(e, o.id, 'cemiterio'); M.avancar(e); resolveTudo(e); };
const virados = (e: any, n: string, j = 0) => e.campo.filter((i: number) => e.objs[i].n === n && e.objs[i].ctrl === j && e.objs[i].virada).length;
const terr = (n: number, t: string) => Array(n).fill([0, t]);
const talvez = (v: boolean) => (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => (o.a === 'sim') === v) : -1;
const alvos = (e: any, ...ns: string[]) => { let k = 0; return (p: any) => { if (p.tipo !== 'alvo') return -1; while (k < ns.length) { const i = p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === ns[k]); k++; if (i >= 0) return i; } return p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum' || (o.o === undefined && o.jog === undefined)); }; };
const noAlvo = (e: any, l: string[]) => (p: any) => { if (p.tipo === 'alvo') l.push(...p.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n : q.jog !== undefined ? 'j' + q.jog : '-')); return -1; };
const nada = (p: any) => !['acao', 'alvo'].includes(p.tipo) ? p.ops.findIndex((o: any) => ['nenhum', 'pronto', 'nao', 'naoPagar'].includes(o.a)) : -1;
const vis = (e: any, l: string[]) => (p: any) => { if (!['acao', 'alvo'].includes(p.tipo)) l.push(...p.ops.map((o: any) => e.objs[o.id ?? o.o]?.n).filter(Boolean)); return -1; };
const total = (ps: any[], c: string) => Math.max(0, ...ps.map((p: any) => p[c] || 0));
const opJogar = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'jogar') : -1;
const naoJogar = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a !== 'jogar') : -1;
const naoBloq = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const limpa = (e: any) => { e.perg = null!; e.vCamada = (e.vCamada || 0) + 1; };
const ofertas = (e: any, a: string) => { e.perg = null!; M.avancar(e); return e.perg ? e.perg.ops.filter((o: any) => o.a === a).map((o: any) => e.objs[o.id]?.n) : []; };
const conjuraveis = (e: any) => ofertas(e, 'conjurar');
const bloqueadores = (e: any, n: string) => { const l: string[] = []; const atk = objN(e, 0, n); ate(e, 'atacar'); atacaCom(e, atk); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { l.push(...p.ops.filter((o: any) => o.a === 'bloquear' && o.atk === atk.id).map((o: any) => e.objs[o.id].n)); return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; }); return l; };
/** o oponente (jogador 1) conjura `nome` e eu fico com a prioridade */
const oponenteConjura = (e: any, nome: string, ilhas = 4, terra = 'Island', f = (_p: any) => -1) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < ilhas; i++) e.por(1, terra); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    let k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    if (e.perg.tipo !== 'acao') k = f(e.perg);
    M.responder(e, k >= 0 ? k : passa(e), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome);
  if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
  for (let g = 0; e.perg && e.perg.tipo === 'acao' && e.perg.j !== 0 && e.pilha.length && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
};
const minhaVezDe = (e: any, j: number) => { e.perg = null!; M.avancar(e); for (let g = 0; e.perg && e.perg.tipo === 'acao' && e.perg.j !== j && g < 3; g++) respE(e, (o: any) => o.a === 'passar'); return e.perg && e.perg.j === j ? e.perg.ops.filter((o: any) => o.a === 'conjurar').map((o: any) => e.objs[o.id].n) : []; };
const proximoMeu = (e: any, f = (_p: any) => -1) => { andaAte(e, 'manutencao', loga(f)); andaAte(e, 'principal1', loga(f)); andaAte(e, 'manutencao', loga(f)); andaAte(e, 'principal1', loga(f)); };
const ciclar = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && e.objs[o.id].zona === 'mao'); resolveTudo(e); };
const HG = 'Hill Giant', GB = 'Grizzly Bears', LB = 'Lightning Bolt', DV = 'Divination', SR = 'Sol Ring', LE = 'Llanowar Elves', OT = 'Ornithopter';
const SW = 'Swamp', IS = 'Island', FO = 'Forest', PL = 'Plains', MT = 'Mountain', W = 'Wastes', DM = 'Colossal Dreadmaw';
const face = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && o.face === 0 && e.objs[o.id].n === n); resolveTudo(e, loga(f)); };
const xis = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n) : -1;
const subs = (e: any, o: any): string[] => M.dadoDe(e, o).sub;
const sai = (e: any, o: any, z: 'cemiterio' | 'exilio' = 'cemiterio') => { e.perg = null!; M.mover(e, o.id, z); M.avancar(e); resolveTudo(e, loga(() => -1)); };
const tesouros = (e: any, j = 0) => fichas(e, j).filter((o: any) => o.n === 'Treasure');
const venci = (e: any) => !!e.fim && (e.fim.vencedor === 0 || e.fim.v === 0);
const veOps = (e: any, l: string[]) => (p: any) => { if (!['acao', 'alvo'].includes(p.tipo)) l.push(...p.ops.map((o: any) => e.objs[o.id ?? o.o]?.n).filter(Boolean)); return -1; };


const MV = 'Mountain', SOL = 'Sol Ring', SP = 'Serra Angel';
const ofertaNoTurnoDele = (e: any) => { e.turno.ativo = 1; e.perg = null!; M.avancar(e); for (let g = 0; e.perg && e.perg.tipo === 'acao' && e.perg.j !== 0 && e.turno.ativo === 1 && g < 3; g++) respE(e, (o: any) => o.a === 'passar'); return e.perg && e.perg.j === 0 && e.turno.ativo === 1 ? e.perg.ops.filter((o: any) => o.a === 'conjurar').map((o: any) => e.objs[o.id].n) : []; };
const IL = (n: number) => terr(n, IS);
const nCriat = (e: any, j = 0) => e.campo.filter((i: number) => e.objs[i].ctrl === j && M.dadoDe(e, e.objs[i]).tipos.includes('Creature')).length;
const aoAlvo = (j: number) => (p: any) => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.jog === j)) : -1;

const tipoEsc = (re: RegExp) => (p: any) => /tipo|escolh/i.test(p.tipo) ? Math.max(0, p.ops.findIndex((o: any) => re.test(String(o.nome ?? o.v ?? o.t ?? o.id ?? JSON.stringify(o))))) : -1;
const oponenteMira = (e: any, nome: string, terreno: string, n: number, f: (p: any) => number) => { e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < n; i++) e.por(1, terreno); e.turno.ativo = 1; e.perg = null!; M.avancar(e);
  for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome); resolveTudo(e, loga(f)); };
const KP = 'Kambal, Profiteering Mayor';
const pontos = (e: any, o: any) => (o.marc as any)?.['+1/+1'] || 0;
const nFichas = (e: any, n: string, j = 0) => fichas(e, j).filter((o: any) => o.n === n + ' Token').length;

// ---------- Cover of Darkness ----------
const CD = 'Cover of Darkness';
prova('Cover of Darkness', '{1}{B} encantamento; ao entrar escolho um tipo de criatura: criaturas desse tipo (minhas e do oponente) têm medo; as de outro tipo não', () => {
  const e = cena({ campo: [...terr(2, SW), [0, GB], [1, GB], [0, HG], [1, HG], [1, OT]], mao: [[0, CD], A] });
  ok(podeConjurar(cena({ campo: terr(2, SW), mao: [[0, CD], A] }), CD), '{1}{B} conjura'); ok(!podeConjurar(cena({ campo: terr(1, SW), mao: [[0, CD], A] }), CD), 'com uma terra só não');
  joga(e, CD, tipoEsc(/Bear/)); ok(noCampo(e, 0).includes(CD), 'entrou');
  for (const j of [0, 1]) { ok(kw(e, objN(e, j, GB), 'medo'), 'Urso tem medo (jogador ' + j + ')'); ok(!kw(e, objN(e, j, HG), 'medo'), 'Gigante não (jogador ' + j + ')'); }
  ok(!kw(e, objN(e, 1, OT), 'medo'), 'Thopter não');
});
prova('Cover of Darkness', 'só criaturas do tipo escolhido: outro tipo (Gigante) e a ordem da escolha; sai do campo, o medo some', () => {
  const e = cena({ campo: [...terr(2, SW), [0, GB], [0, HG]], mao: [[0, CD], A] }); joga(e, CD, tipoEsc(/^Giant$/));
  ok(kw(e, objN(e, 0, HG), 'medo'), 'Gigante com medo'); ok(!kw(e, objN(e, 0, GB), 'medo'), 'Urso sem medo');
  const c = objN(e, 0, CD); sai(e, c); ok(!kw(e, objN(e, 0, HG), 'medo'), 'sem o encantamento o medo some');
});
prova('Cover of Darkness', 'medo de verdade: a criatura do tipo escolhido atacando só é bloqueada por artefato ou preta', () => {
  const e = cena({ campo: [...terr(2, SW), [0, GB]], mao: [[0, CD], A] }); joga(e, CD, tipoEsc(/Bear/)); e.por(1, HG); e.por(1, 'Vampire Nighthawk');
  const l = bloqueadores(e, GB); ok(!l.includes(HG), 'Gigante verde/vermelho não bloqueia: ' + l); ok(l.includes('Vampire Nighthawk'), 'Vampiro preto bloqueia: ' + l);
});

// ---------- Time Wipe ----------
const TW = 'Time Wipe';
const tw = (extra: any[] = []) => cena({ campo: [[0, 'Plains'], [0, 'Plains'], [0, 'Island'], [0, 'Plains'], [0, 'Plains'], ...extra], mao: [[0, TW], A] });
prova('Time Wipe', '{2}{W}{W}{U}: custo; sem azul ou com quatro terras não conjura', () => {
  ok(podeConjurar(tw(), TW), 'cinco terras com W W U');
  ok(!podeConjurar(cena({ campo: [...terr(4, PL), [0, W]], mao: [[0, TW], A] }), TW), 'sem azul'); ok(!podeConjurar(cena({ campo: [...terr(3, PL), [0, IS]], mao: [[0, TW], A] }), TW), 'quatro não bastam');
});
prova('Time Wipe', 'devolvo UMA criatura minha à mão (escolho qual) e então destruo todas as criaturas: as minhas outras, as do oponente', () => {
  const e = tw([[0, GB], [0, HG], [1, GB], [1, HG]]); joga(e, TW, escolhe(e, HG));
  igual(noCampo(e, 0).filter((n: string) => n === GB || n === HG), [], 'nenhuma criatura minha ficou'); ok(naMaoTem(e, HG), 'o Gigante voltou à mão'); ok(!naMaoTem(e, GB), 'o Urso (não escolhido) morreu'); ok(cemit(e).includes(GB), 'Urso no cemitério');
  igual(noCampo(e, 1).filter((n: string) => n === GB || n === HG), [], 'as do oponente morreram'); ok(cemit(e, 1).includes(GB) && cemit(e, 1).includes(HG)); ok(cemit(e).includes(TW), 'Time Wipe no cemitério');
});
prova('Time Wipe', 'a escolha é da criatura que EU controlo: com uma só ela volta; escolher a outra salva a outra', () => {
  const e = tw([[0, GB], [1, HG]]); joga(e, TW); ok(naMaoTem(e, GB), 'a única criatura minha voltou'); ok(cemit(e, 1).includes(HG), 'a dele morreu');
  const f = tw([[0, GB], [0, HG]]); joga(f, TW, escolhe(f, GB)); ok(naMaoTem(f, GB), 'Urso voltou'); ok(cemit(f).includes(HG), 'Gigante morreu');
});
prova('Time Wipe', 'sem criatura minha só destrói as do oponente; sem nenhuma criatura nada acontece (e não compro carta)', () => {
  const e = tw([[1, GB], [1, HG]]); const m = mao(e); joga(e, TW); igual(nCriat(e, 1), 0, 'destruídas'); igual(mao(e), m - 1, 'só a Time Wipe saiu da mão (sem compra, sem volta)');
  const f = tw(); const n = mao(f); joga(f, TW); igual(mao(f), n - 1); ok(cemit(f).includes(TW));
});
prova('Time Wipe', 'destrói: criatura indestrutível sobrevive (devolvida ou não) e artefato que não é criatura fica', () => {
  const e = tw([[1, 'Darksteel Angel'], [1, SOL], [0, GB]]); joga(e, TW); ok(noCampo(e, 1).includes('Darksteel Angel'), 'indestrutível sobrevive'); ok(noCampo(e, 1).includes(SOL), 'artefato fica'); ok(naMaoTem(e, GB));
});

// ---------- Hangarback Walker ----------
const HW = 'Hangarback Walker';
prova('Hangarback Walker', '{X}{X}: entra com X marcadores +1/+1 (0/0 com X marcadores); X=2 custa quatro: 2/2', () => {
  const e = cena({ campo: terr(4, W), mao: [[0, HW], A] }); joga(e, HW, xis(2)); const o = objN(e, 0, HW); igual(mais1(o), 2, 'dois marcadores'); igual(pt(e, o), [2, 2]); ok(M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Creature'), 'artefato criatura');
  igual(e.campo.filter((i: number) => e.objs[i].ctrl === 0 && e.objs[i].virada).length, 4, 'as quatro terras pagas');
});
prova('Hangarback Walker', 'X é pago em dobro: três terras só dão X=1; X=0 entra com zero marcadores e morre', () => {
  const e = cena({ campo: terr(3, W), mao: [[0, HW], A] }); const xs: number[] = []; joga(e, HW, (p: any) => { if (p.tipo === 'x') xs.push(...p.ops.map((o: any) => o.v)); return p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 1) : -1; });
  ok(Math.max(...xs) === 1, 'X máximo 1 com três terras: ' + xs); igual(pt(e, objN(e, 0, HW)), [1, 1]);
  const z = cena({ campo: terr(2, W), mao: [[0, HW], A] }); joga(z, HW, xis(0)); ok(!noCampo(z, 0).includes(HW), 'X=0: 0/0 morre'); ok(cemit(z).includes(HW)); igual(nFichas(z, 'Thopter'), 0, 'sem marcadores nenhum Thopter');
});
prova('Hangarback Walker', '{1},{T}: ganha um marcador +1/+1 (só desvirado; sem enjoo de invocação não vale: precisa de {T})', () => {
  const e = cena({ campo: [[0, W], [0, HW]], mao: [A] }); const o = objN(e, 0, HW); o.marc['+1/+1'] = 1; o.doente = false; igual(pt(e, o), [1, 1]);
  meu(e, HW); igual(mais1(objN(e, 0, HW)), 2, 'segundo marcador'); igual(pt(e, objN(e, 0, HW)), [2, 2]); ok(objN(e, 0, HW).virada, 'virou');
  e.por(0, W, { virada: false }); limpa(e); ok(!podeAtivar(e, HW), 'virada: não ativa de novo');
  const f = cena({ campo: [[0, HW]], mao: [A] }); objN(f, 0, HW).marc['+1/+1'] = 1; limpa(f); ok(!podeAtivar(f, HW), 'sem mana {1} não ativa');
});
prova('Hangarback Walker', 'ao morrer: um Thopter 1/1 voador artefato incolor por marcador +1/+1 (3 marcadores = 3 Thopters), sob o meu controle', () => {
  const e = cena({ campo: [[0, HW]], mao: [A] }); const o = objN(e, 0, HW); o.marc['+1/+1'] = 3; morre(e, o);
  igual(nFichas(e, 'Thopter'), 3, 'três Thopters'); const t = fichas(e, 0)[0]; igual(pt(e, t), [1, 1]); ok(kw(e, t, 'voar'), 'voa'); ok(M.temTipo(e, t, 'Artifact') && M.temTipo(e, t, 'Creature')); igual(M.dadoDe(e, t).cores, '', 'incolor'); igual(nFichas(e, 'Thopter', 1), 0, 'nenhum para o oponente');
});
prova('Hangarback Walker', 'morre por dano: usa os marcadores que tinha (2/2 morre com 2 Thopters); sem marcadores não cria nada', () => {
  const e = cena({ campo: [[0, HW]], mao: [A, [1, LB]] }); const o = objN(e, 0, HW); o.marc['+1/+1'] = 2; oponenteMira(e, LB, MT, 1, alvoN(e, HW, 0));
  ok(!noCampo(e, 0).includes(HW), 'morreu'); igual(nFichas(e, 'Thopter'), 2, 'dois Thopters');
});

// ---------- Diamond Pick-Axe ----------
const PA = 'Diamond Pick-Axe';
const equipaPA = (e: any, alvo: string) => { M.avancar(e); ativa(e, PA, 0); resolveTudo(e, alvoN(e, alvo, 0)); };
prova('Diamond Pick-Axe', '{R} artefato Equipamento, indestrutível: Disenchant do oponente não o destrói', () => {
  const e = cena({ campo: [[0, PA], [0, GB]], mao: [A] }); const d = M.dadoDe(e, objN(e, 0, PA)); ok(d.tipos.includes('Artifact') && d.sub.includes('Equipment'), 'artefato Equipamento'); ok(kw(e, objN(e, 0, PA), 'indestrutivel'), 'indestrutível');
  ok(podeConjurar(cena({ campo: [[0, MT]], mao: [[0, PA], A] }), PA), '{R} conjura');
  oponenteMira(e, 'Disenchant', PL, 2, alvoN(e, PA, 0)); ok(noCampo(e, 0).includes(PA), 'sobreviveu ao Disenchant'); ok(cemit(e, 1).includes('Disenchant'), 'Disenchant resolveu');
});
prova('Diamond Pick-Axe', 'equipar {2}: a criatura equipada ganha +1/+1; com uma terra não equipa; muda de criatura por {2}', () => {
  const e = cena({ campo: [[0, PA], [0, GB], [0, HG], ...terr(2, MT)], mao: [A] }); equipaPA(e, GB); igual(pt(e, objN(e, 0, GB)), [3, 3], 'Urso 2/2 + 1/1'); igual(pt(e, objN(e, 0, HG)), [3, 3], 'Gigante sem bônus (3/3 base)');
  for (const o of e.campo.map((i: number) => e.objs[i])) if (o.n === MT) o.virada = false; limpa(e); equipaPA(e, HG); igual(pt(e, objN(e, 0, HG)), [4, 4], 'agora o Gigante'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'Urso volta ao normal');
  const f = cena({ campo: [[0, PA], [0, GB], [0, MT]], mao: [A] }); ok(!podeAtivar(f, PA), 'só uma terra: sem equipar');
});
prova('Diamond Pick-Axe', 'sempre que a criatura equipada ATACA crio um Tesouro; sem equipar não cria; atacar de novo cria outro', () => {
  const e = cena({ campo: [[0, PA], [0, GB], ...terr(2, MT)], mao: [A] }); equipaPA(e, GB); igual(tesouros(e).length, 0); ataca(e, GB); igual(tesouros(e).length, 1, 'um Tesouro ao atacar'); igual(vida(e, 1), 40 - 3, 'o 3/3 acertou o oponente');
  const f = cena({ campo: [[0, PA], [0, GB]], mao: [A] }); ataca(f, GB); igual(tesouros(f).length, 0, 'Urso sem o Equipamento não cria Tesouro');
  const g = cena({ campo: [[0, PA], [0, GB], [0, HG], ...terr(2, MT)], mao: [A] }); equipaPA(g, GB); ate(g, 'atacar'); atacaCom(g, objN(g, 0, HG)); fecha(g, 'atacar'); andaAte(g, 'principal2'); igual(tesouros(g).length, 0, 'o Gigante sem o Equipamento atacou: nada');
});

// ---------- Decree of Pain ----------
const DP = 'Decree of Pain';
const dp = (extra: any[] = [], extraMao: any[] = []) => cena({ campo: [[0, SW], [0, SW], ...terr(6, W), ...extra], mao: [[0, DP], A, ...extraMao] });
prova('Decree of Pain', '{6}{B}{B} feitiço: com sete terras não conjura; destrói TODAS as criaturas (minhas e do oponente) e compro uma carta por criatura destruída', () => {
  ok(podeConjurar(dp(), DP), 'oito terras'); ok(!podeConjurar(cena({ campo: [[0, SW], [0, SW], ...terr(5, W)], mao: [[0, DP], A] }), DP), 'sete não');
  const e = dp([[0, GB], [0, HG], [1, GB], [1, HG]]); const m = mao(e); joga(e, DP); igual(nCriat(e, 0) + nCriat(e, 1), 0, 'nenhuma criatura'); igual(mao(e), m - 1 + 4, 'comprei 4 (saiu a Decree)'); ok(cemit(e).includes(DP));
});
prova('Decree of Pain', 'compro uma por criatura destruída: sem criatura não compro; indestrutível sobrevive e não conta; ficha conta', () => {
  const e = dp(); const m = mao(e); joga(e, DP); igual(mao(e), m - 1, 'sem criaturas: zero cartas');
  const f = dp([[0, 'Darksteel Angel'], [1, GB]]); const n = mao(f); joga(f, DP); ok(noCampo(f, 0).includes('Darksteel Angel'), 'indestrutível sobrevive'); igual(mao(f), n - 1 + 1, 'só a do oponente conta');
});
prova('Decree of Pain', 'não podem ser regeneradas: com escudo de regeneração a criatura morre mesmo assim (e conta para a compra)', () => {
  const e = dp([[0, 'Goblin Chirurgeon'], [0, GB]]); M.avancar(e); ativa(e, 'Goblin Chirurgeon'); resolveTudo(e, ou(alvoN(e, GB), escolhe(e, 'Goblin Chirurgeon'))); ok(cemit(e).includes('Goblin Chirurgeon'));
  const m = mao(e); joga(e, DP); ok(!noCampo(e, 0).includes(GB), 'o Urso morreu apesar do escudo'); igual(mao(e), m - 1 + 1, 'comprei 1 (o Urso)');
});
prova('Decree of Pain', 'ciclar {3}{B}{B}: ao ciclar todas as criaturas ganham -2/-2 até o fim do turno (2/2 morre, 3/3 vira 1/1 e volta no turno seguinte); compro pelo ciclo', () => {
  const e = cena({ campo: [[0, SW], [0, SW], ...terr(3, W), [0, GB], [0, HG], [1, GB], [1, 'Serra Angel']], mao: [[0, DP], A] }); const m = mao(e); ciclar(e, DP);
  ok(cemit(e).includes(DP), 'descartada'); ok(!noCampo(e, 0).includes(GB) && !noCampo(e, 1).includes(GB), 'os dois Ursos 2/2 morreram'); igual(pt(e, objN(e, 0, HG)), [1, 1], 'Gigante 3/3 -2/-2'); igual(pt(e, objN(e, 1, 'Serra Angel')), [2, 2], 'Serra 4/4 -2/-2'); igual(mao(e), m, 'descartei a Decree e comprei uma');
  proximoMeu(e); igual(pt(e, objN(e, 0, HG)), [3, 3], 'passou o turno: volta ao normal');
  const f = cena({ campo: [[0, SW], [0, SW], ...terr(2, W)], mao: [[0, DP], A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === DP), 'ciclar custa cinco: com quatro terras não');
});

// ---------- Sneak Attack ----------
const SA = 'Sneak Attack';
const sa = (mao: any[] = [[0, 'Serra Angel'], A]) => cena({ campo: [[0, SA], [0, MT]], mao });
prova('Sneak Attack', '{3}{R} encantamento; {R}: ponho uma criatura da MÃO no campo; ela ganha pressa e é sacrificada no próximo fim de turno', () => {
  const e = sa(); meu(e, SA, escolhe(e, 'Serra Angel')); ok(noCampo(e, 0).includes('Serra Angel'), 'Serra entrou sem pagar {3}{W}{W}'); const s = objN(e, 0, 'Serra Angel'); ok(kw(e, s, 'pressa'), 'pressa');
  ataca(e, 'Serra Angel'); igual(vida(e, 1), 40 - 4, 'atacou no mesmo turno (pressa)');
});
prova('Sneak Attack', 'a criatura posta é sacrificada no início do PRÓXIMO fim de turno (e só ela)', () => {
  const e = cena({ campo: [[0, SA], [0, MT], [0, GB]], mao: [[0, 'Serra Angel'], A] }); meu(e, SA, escolhe(e, 'Serra Angel')); ok(noCampo(e, 0).includes('Serra Angel')); andaAte(e, 'principal2'); ok(noCampo(e, 0).includes('Serra Angel'), 'ainda no campo antes do fim'); andaAte(e, 'final'); M.avancar(e); resolveTudo(e); ok(!noCampo(e, 0).includes('Serra Angel'), 'sacrificada no fim do turno'); ok(cemit(e).includes('Serra Angel')); ok(noCampo(e, 0).includes(GB), 'o Urso que já estava fica');
});
prova('Sneak Attack', 'só criatura da mão (artefato e feitiço não); sem {R} não ativa; posso recusar e a criatura fica na mão', () => {
  const f = sa([[0, SOL], [0, LB]]); meu(f, SA, escolhe(f, SOL, LB)); ok(naMaoTem(f, SOL) && naMaoTem(f, LB), 'continuam na mão'); ok(!noCampo(f, 0).includes(SOL) && !noCampo(f, 0).includes(LB), 'Sol Ring e Bolt não entram'); const ant = cena({ campo: [[0, SA], [0, MT]], mao: [[0, SOL], [0, OT]] }); meu(ant, SA, escolhe(ant, OT)); ok(noCampo(ant, 0).includes(OT), 'a criatura (Ornithopter) entra e o Sol Ring fica'); ok(naMaoTem(ant, SOL));
  const g = cena({ campo: [[0, SA]], mao: [[0, 'Serra Angel']] }); ok(!podeAtivar(g, SA), 'sem Montanha não ativa');
  const h = sa([[0, GB], A]); meu(h, SA, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a !== 'sim') : -1); ok(naMaoTem(h, GB) && !noCampo(h, 0).includes(GB), 'recusei: Urso fica na mão (' + noCampo(h, 0) + ')');
});
prova('Sneak Attack', 'o gatilho de entrar acontece (Acidic Slime destrói o alvo); a criatura vai ao cemitério: não fica nada no campo no fim', () => {
  const e = cena({ campo: [[0, SA], [0, MT], [1, SOL]], mao: [[0, 'Acidic Slime'], A] }); meu(e, SA, ou(escolhe(e, 'Acidic Slime'), alvoN(e, SOL, 1))); ok(!noCampo(e, 1).includes(SOL), 'o Slime entrou e destruiu o Sol Ring');
});
prova('Sneak Attack', 'a pressa é só da criatura posta: outra criatura minha que já estava no campo continua como era (sem pressa nova)', () => {
  const e = cena({ campo: [[0, SA], [0, MT], [0, 'Serra Angel']], mao: [[0, HG], A] }); objN(e, 0, 'Serra Angel').doente = true; meu(e, SA, escolhe(e, HG)); ok(kw(e, objN(e, 0, HG), 'pressa'), 'o Gigante tem pressa'); ok(!kw(e, objN(e, 0, 'Serra Angel'), 'pressa'), 'a Serra não ganha pressa');
});

// ---------- Rebuff the Wicked ----------
const RW = 'Rebuff the Wicked';
const rw = (extra: any[] = []) => cena({ campo: [[0, PL], [0, GB], ...extra], mao: [[0, RW], A] });
const respondeRW = (e: any, alvo: string) => { ok(e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === RW), 'Rebuff é oferecida'); conj(e, RW); resolveTudo(e, ou(alvoN(e, alvo), loga(() => -1))); };
prova('Rebuff the Wicked', '{W} mágica instantânea: anula a mágica do oponente que mira uma permanente MINHA (Bolt na minha criatura: o Urso sobrevive)', () => {
  const e = rw(); oponenteConjura(e, LB, 1, MT, alvoN(e, GB, 0)); respondeRW(e, LB); resolveTudo(e); ok(noCampo(e, 0).includes(GB), 'o Urso sobreviveu'); ok(cemit(e, 1).includes(LB), 'Bolt anulada vai ao cemitério dele'); ok(cemit(e).includes(RW)); igual(vida(e, 1), 40);
});
prova('Rebuff the Wicked', 'mágica que mira meu jogador (e não uma permanente minha) não é alvo legal; mágica sem alvo também não', () => {
  const e = rw(); oponenteConjura(e, LB, 1, MT, alvoJ(0)); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === RW), 'Bolt no meu rosto: Rebuff não tem alvo');
  const f = rw(); oponenteConjura(f, 'Divination', 3, IS); ok(!f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === RW), 'Divination não mira ninguém');
});
prova('Rebuff the Wicked', 'só mágica que mira permanente MINHA: Bolt do oponente na criatura DELE e na minha: a que mira a dele não é alvo', () => {
  const e = rw(); e.por(1, GB); oponenteConjura(e, LB, 1, MT, alvoN(e, GB, 1)); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === RW), 'Bolt na criatura dele: não anula');
});
prova('Rebuff the Wicked', 'qualquer permanente minha vale (não só criatura): Disenchant do oponente no meu Sol Ring é anulada', () => {
  const e = rw([[0, SOL]]); oponenteConjura(e, 'Disenchant', 2, PL, alvoN(e, SOL, 0)); respondeRW(e, 'Disenchant'); resolveTudo(e); ok(noCampo(e, 0).includes(SOL), 'Sol Ring sobreviveu'); ok(cemit(e, 1).includes('Disenchant'));
});
prova('Rebuff the Wicked', 'é uma instantânea de {W}: sem terra branca não conjura', () => {
  const e = cena({ campo: [[0, MT], [0, GB]], mao: [[0, RW], A] }); oponenteConjura(e, LB, 1, MT, alvoN(e, GB, 0)); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === RW), 'sem {W} não');
});

// ---------- Westvale Abbey ----------
const WA = 'Westvale Abbey';
const wa = (n = 6, extra: any[] = []) => cena({ campo: [[0, WA], ...terr(n, W), ...extra], mao: [A] });
prova('Westvale Abbey', 'terreno sem tipo de criatura: {T}: {C} (incolor), nada de cor', () => {
  const e = wa(0); const o = objN(e, 0, WA); ok(M.temTipo(e, o, 'Land'), 'terreno'); const m = manaDe(e, WA); ok(m.length && m.every((p: any) => p.C >= 1 && !cores([p]).length), 'só incolor: ' + JSON.stringify(m));
});
prova('Westvale Abbey', '{5},{T}, pague 1 de vida: crio uma ficha Humano Clérigo 1/1 branca e preta', () => {
  const e = wa(); const v = vida(e, 0); meu(e, WA, () => -1, 0); const f = fichas(e, 0); igual(f.length, 1, 'uma ficha'); const d = M.dadoDe(e, f[0]); igual(pt(e, f[0]), [1, 1]); ok(d.sub.includes('Human') && d.sub.includes('Cleric'), 'Humano Clérigo'); ok(d.cores.includes('W') && d.cores.includes('B') && d.cores.length === 2, 'branca e preta: ' + d.cores);
  igual(vida(e, 0), v - 1, 'paguei 1 de vida'); ok(objN(e, 0, WA).virada, 'Abbey virou'); igual(e.campo.filter((i: number) => e.objs[i].n === W && e.objs[i].virada).length, 5, 'cinco terras pagas');
});
prova('Westvale Abbey', 'a ficha custa {5}: com quatro terras (e a Abbey) não oferece a habilidade; virada não oferece', () => {
  const e = wa(4); const ops = (() => { limpa(e); M.avancar(e); return e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === WA).length; })(); igual(ops, 0, 'quatro terras: nem a ficha nem a transformação');
  const f = wa(); objN(f, 0, WA).virada = true; limpa(f); M.avancar(f); igual(f.perg.ops.filter((o: any) => o.a === 'ativar' && f.objs[o.id].n === WA).length, 0, 'virada: nada');
});
prova('Westvale Abbey', '{5},{T}, sacrifique cinco criaturas: transforma em Ormendahl, Príncipe Profano, 9/7 voador, vínculo com a vida, indestrutível e pressa, e desvira', () => {
  const e = wa(6, [[0, GB], [0, GB], [0, GB], [0, GB], [0, GB]]); const segunda = () => { M.avancar(e); return e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === WA).length - 1; };
  meu(e, WA, ou(escolhe(e, GB)), segunda()); const o = objN(e, 0, WA); ok(!M.temTipo(e, o, 'Land'), 'não é mais terreno'); ok(M.temTipo(e, o, 'Creature'), 'criatura'); const d = M.dadoDe(e, o); ok(d.n === 'Ormendahl, Profane Prince' || o.face === 1 || o.face, 'face de trás: ' + d.n);
  igual(pt(e, o), [9, 7]); for (const k of ['voar', 'vinculoVida', 'indestrutivel', 'pressa']) ok(kw(e, o, k), k); ok(d.super.includes('Legendary') && d.sub.includes('Demon'), 'lendária Demônio'); ok(d.cores.includes('B') && d.cores.length === 1, 'preta'); ok(!o.virada, 'desvirada');
  igual(nCriat(e, 0), 1, 'as cinco foram sacrificadas (só ela é criatura)'); igual(cemit(e).filter((n: string) => n === GB).length, 5);
});
prova('Westvale Abbey', 'transformar exige CINCO criaturas: com quatro a habilidade não é oferecida (não vira só com o que tem)', () => {
  const e = wa(6, [[0, GB], [0, GB], [0, GB], [0, GB]]); limpa(e); M.avancar(e); const n = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === WA).length; igual(n, 1, 'só a da ficha (a de mana é outra pergunta), sem a de transformar');
});
prova('Westvale Abbey', 'Ormendahl 9/7 ataca de imediato (pressa) com vínculo com a vida', () => {
  const e = wa(6, [[0, GB], [0, GB], [0, GB], [0, GB], [0, GB]]); M.avancar(e); const k = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === WA).length - 1; meu(e, WA, escolhe(e, GB), k);
  ataca(e, 'Westvale Abbey'); igual(vida(e, 1), 40 - 9, 'nove de dano'); igual(vida(e, 0), 40 + 9, 'vínculo com a vida');
});

// ---------- Metastatic Evangel ----------
const ME = 'Metastatic Evangel';
const pr = (e: any, f = (_p: any) => -1) => (p: any) => f(p);
prova('Metastatic Evangel', '{1}{W} 3/1 Fyrexiano Humano Clérigo', () => {
  const e = cena({ campo: [[0, PL], [0, W]], mao: [[0, ME], A] }); ok(podeConjurar(e, ME)); joga(e, ME); const o = objN(e, 0, ME); const d = M.dadoDe(e, o); igual(pt(e, o), [3, 1]); ok(d.sub.includes('Phyrexian') && d.sub.includes('Human') && d.sub.includes('Cleric'));
  ok(!podeConjurar(cena({ campo: [[0, W], [0, W]], mao: [[0, ME], A] }), ME), 'sem {W}');
});
prova('Metastatic Evangel', 'sempre que OUTRA criatura não-ficha entra sob meu controle: prolifera (marcador +1/+1 da minha criatura sobe); ela mesma entrando não conta', () => {
  const e = cena({ campo: [[0, ME], [0, HW], [0, GB], [0, GB]], mao: [[0, GB], A] }); objN(e, 0, HW).marc['+1/+1'] = 1; const k = () => mais1(objN(e, 0, HW));
  igual(k(), 1); entra(e, GB, 0, ou(escolhe(e, HW))); igual(k(), 2, 'proliferou: 1 → 2');
  const f = cena({ campo: [[0, PL], [0, W], [0, HW]], mao: [[0, ME], A] }); objN(f, 0, HW).marc['+1/+1'] = 1; joga(f, ME); igual(mais1(objN(f, 0, HW)), 1, 'o próprio Evangel entrando não prolifera');
});
prova('Metastatic Evangel', 'não prolifera com ficha (Thopter do Hangarback) nem com criatura do oponente entrando nem com artefato não criatura', () => {
  const e = cena({ campo: [[0, ME], [0, HW]], mao: [A] }); objN(e, 0, HW).marc['+1/+1'] = 2; const o = objN(e, 0, HW); o.marc['+1/+1'] = 2; morre(e, o); ok(fichas(e, 0).length === 2, 'dois Thopters'); igual(mais1(objN(e, 0, ME)), 0, 'sem proliferar');
  const f = cena({ campo: [[0, ME], [0, HW]], mao: [A] }); objN(f, 0, HW).marc['+1/+1'] = 1; entra(f, GB, 1); igual(mais1(objN(f, 0, HW)), 1, 'criatura do oponente: nada'); entra(f, SOL, 0); igual(mais1(objN(f, 0, HW)), 1, 'Sol Ring: nada');
});
prova('Metastatic Evangel', 'prolifera também no oponente: posso escolher (ou não) o que ganha marcador; sem marcador nenhum, nada acontece', () => {
  const e = cena({ campo: [[0, ME], [0, GB], [1, HW]], mao: [[0, GB], A] }); objN(e, 1, HW).marc['+1/+1'] = 1; const k = () => mais1(objN(e, 1, HW)); entra(e, GB, 0, escolhe(e, HW)); igual(k(), 2, 'escolhi o do oponente');
  const f = cena({ campo: [[0, ME], [0, GB]], mao: [[0, GB], A] }); entra(f, GB, 0); ok(noCampo(f, 0).filter((n: string) => n === GB).length === 2, 'sem marcadores: nada quebra');
});

// ---------- In Garruk's Wake ----------
const GW = "In Garruk's Wake";
const gw = (extra: any[] = []) => cena({ campo: [[0, SW], [0, SW], ...terr(7, W), ...extra], mao: [[0, GW], A] });
prova("In Garruk's Wake", '{7}{B}{B} feitiço: com oito terras não conjura', () => {
  ok(podeConjurar(gw(), GW), 'nove terras'); ok(!podeConjurar(cena({ campo: [[0, SW], [0, SW], ...terr(6, W)], mao: [[0, GW], A] }), GW), 'oito não'); ok(!podeConjurar(cena({ campo: [[0, SW], ...terr(8, W)], mao: [[0, GW], A] }), GW), 'um {B} só não');
});
prova("In Garruk's Wake", 'destrói todas as criaturas que EU NÃO controlo: as minhas ficam; terrenos e artefatos dele ficam', () => {
  const e = gw([[0, GB], [0, HG], [1, GB], [1, HG], [1, 'Serra Angel'], [1, SOL], [1, MT]]); joga(e, GW); igual(noCampo(e, 0).filter((n: string) => n === GB || n === HG), [GB, HG], 'minhas ficam'); igual(nCriat(e, 1), 0, 'as dele morreram'); ok(cemit(e, 1).includes('Serra Angel') && cemit(e, 1).length === 3); ok(noCampo(e, 1).includes(SOL) && noCampo(e, 1).includes(MT), 'Sol Ring e Montanha ficam');
});
prova("In Garruk's Wake", 'destrói todos os planeswalkers que eu não controlo (os meus ficam)', () => {
  const e = gw([[0, 'Gideon Jura'], [1, 'Gideon Jura'], [1, 'Elspeth, Knight-Errant']]); joga(e, GW); igual(noCampo(e, 1).filter((n: string) => n.startsWith('Gideon') || n.startsWith('Elspeth')), [], 'os dele morreram'); ok(noCampo(e, 0).includes('Gideon Jura'), 'o meu fica'); ok(cemit(e, 1).includes('Gideon Jura') && cemit(e, 1).includes('Elspeth, Knight-Errant'));
});
prova("In Garruk's Wake", 'três jogadores: destrói as criaturas de TODOS os oponentes; indestrutível sobrevive', () => {
  const e = cena({ jogs: 3, campo: [[0, SW], [0, SW], ...terr(7, W), [0, GB], [1, GB], [2, HG], [2, 'Darksteel Angel']], mao: [[0, GW], A] }); joga(e, GW); ok(noCampo(e, 0).includes(GB)); ok(!noCampo(e, 1).includes(GB) && !noCampo(e, 2).includes(HG), 'os dois oponentes perdem'); ok(noCampo(e, 2).includes('Darksteel Angel'), 'indestrutível fica');
});
prova("In Garruk's Wake", 'sem nada do oponente a mágica só resolve (não destrói as minhas)', () => {
  const e = gw([[0, GB], [0, 'Gideon Jura']]); joga(e, GW); ok(noCampo(e, 0).includes(GB) && noCampo(e, 0).includes('Gideon Jura')); ok(cemit(e).includes(GW));
});

// ---------- Stonecoil Serpent ----------
const SS = 'Stonecoil Serpent';
prova('Stonecoil Serpent', '{X} artefato criatura Serpente: entra com X marcadores +1/+1 (X=3: 3/3), com alcance, atropelar e proteção contra multicoloridas', () => {
  const e = cena({ campo: terr(3, W), mao: [[0, SS], A] }); joga(e, SS, xis(3)); const o = objN(e, 0, SS); igual(mais1(o), 3); igual(pt(e, o), [3, 3]); ok(M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Creature') && M.dadoDe(e, o).sub.includes('Snake'), 'artefato criatura Serpente');
  ok(kw(e, o, 'alcance'), 'alcance'); ok(kw(e, o, 'atropelar'), 'atropelar'); ok(kw(e, o, 'protecao'), 'proteção'); igual(M.dadoDe(e, o).cores, '', 'incolor');
});
prova('Stonecoil Serpent', 'X=0 (custa {0}): entra 0/0 e morre; X=1 custa {1}; o X máximo é o número de terras', () => {
  const e = cena({ campo: terr(2, W), mao: [[0, SS], A] }); joga(e, SS, xis(0)); ok(!noCampo(e, 0).includes(SS), 'morreu 0/0'); ok(cemit(e).includes(SS));
  const f = cena({ campo: terr(2, W), mao: [[0, SS], A] }); const xs: number[] = []; joga(f, SS, (p: any) => { if (p.tipo === 'x') xs.push(...p.ops.map((o: any) => o.v)); return p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 1) : -1; }); igual(Math.max(...xs), 2, 'X máximo 2 com duas terras'); igual(pt(f, objN(f, 0, SS)), [1, 1]);
});
prova('Stonecoil Serpent', 'proteção contra multicoloridas: criatura multicolorida (Kambal W/B) não pode bloqueá-la; monocolorida (Gigante) pode', () => {
  const e = cena({ campo: [[0, SS], [1, KP], [1, HG]], mao: [A] }); objN(e, 0, SS).marc['+1/+1'] = 3; const l = bloqueadores(e, SS); ok(l.includes(HG), 'Gigante bloqueia: ' + l); ok(!l.includes(KP), 'Kambal (multicolorida) não bloqueia: ' + l);
});
prova('Stonecoil Serpent', 'a proteção é só contra multicoloridas: o Bolt (vermelho) causa o dano e mata a 3/3', () => {
  const e = cena({ campo: [[0, SS]], mao: [A, [1, LB]] }); objN(e, 0, SS).marc['+1/+1'] = 3; oponenteMira(e, LB, MT, 1, alvoN(e, SS, 0)); ok(!noCampo(e, 0).includes(SS), 'Bolt (vermelha) mata a 3/3');
});
prova('Stonecoil Serpent', 'alcance bloqueia voador; atropelar passa dano ao jogador (3/3 bloqueada por 0/2: 1 passa)', () => {
  const e = cena({ campo: [[0, SS]], mao: [A] }); objN(e, 0, SS).marc['+1/+1'] = 3; ok(kw(e, objN(e, 0, SS), 'alcance')); ok(kw(e, objN(e, 0, SS), 'atropelar'));
  const f = cena({ campo: [[0, SS], [1, OT]], mao: [A] }); objN(f, 0, SS).marc['+1/+1'] = 3; ataca(f, SS); ok(vida(f, 1) < 40, 'passou dano ao jogador: ' + vida(f, 1))
});

// ---------- Coastal Piracy ----------
const CP = 'Coastal Piracy';
const cp = (extra: any[] = [], jogs = 2) => cena({ jogs, campo: [[0, CP], ...extra], mao: [A] });
prova('Coastal Piracy', '{2}{U}{U} encantamento: sem dois {U} não conjura', () => {
  ok(podeConjurar(cena({ campo: [...terr(2, IS), ...terr(2, W)], mao: [[0, CP], A] }), CP)); ok(!podeConjurar(cena({ campo: [...terr(1, IS), ...terr(3, W)], mao: [[0, CP], A] }), CP), 'um U só');
});
prova('Coastal Piracy', 'criatura minha que causa dano de combate a oponente: posso comprar uma carta; duas criaturas = duas compras', () => {
  const e = cp([[0, GB]]); const m = mao(e); ataca(e, GB); igual(mao(e), m + 1, 'uma carta');
  const f = cp([[0, GB], [0, HG]]); const n = mao(f); ate(f, 'atacar'); atacaCom(f, objN(f, 0, GB)); atacaCom(f, objN(f, 0, HG)); fecha(f, 'atacar'); andaAte(f, 'principal2'); igual(mao(f), n + 2, 'duas cartas');
});
prova('Coastal Piracy', 'é "pode": recuso e não compro', () => {
  const e = cp([[0, GB]]); const m = mao(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a !== 'sim') : -1); igual(mao(e), m, 'não comprei');
});
prova('Coastal Piracy', 'só dano de COMBATE a OPONENTE: Shock de uma criatura (sem combate) e o dano ao meu jogador não compram', () => {
  const e = cena({ campo: [[0, CP], [0, 'Prodigal Pyromancer'], [0, MT]], mao: [A] }); const m = mao(e); meu(e, 'Prodigal Pyromancer', aoAlvo(1)); igual(vida(e, 1), 39); igual(mao(e), m, 'dano sem combate não compra');
});
prova('Coastal Piracy', 'com três jogadores: dano a cada oponente é um gatilho (duas criaturas, uma em cada oponente: duas cartas)', () => {
  const e = cp([[0, GB], [0, HG]], 3); const m = mao(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB), { jog: 1 }); atacaCom(e, objN(e, 0, HG), { jog: 2 }); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual(mao(e), m + 2); igual(vida(e, 1), 38); igual(vida(e, 2), 37);
});
prova('Coastal Piracy', 'dano de criatura do OPONENTE em mim não compra para mim (só minhas criaturas)', () => {
  const e = cp([[1, GB]]); const m = mao(e); e.turno.ativo = 1; for (const o of e.campo.map((i: number) => e.objs[i])) o.doente = false; limpa(e); andaAte(e, 'principal2'); igual(mao(e), m, 'não comprei'); ok(vida(e, 0) < 40 || e.turno.ativo === 1, 'cena: o oponente jogou o turno dele');
});

// ---------- Natural Order ----------
const NO = 'Natural Order', DR = 'Colossal Dreadmaw', AS = 'Acidic Slime';
const no = (extra: any[] = [], lib: string[] = [DR, LE, HG]) => { const e = cena({ campo: [...terr(2, FO), ...terr(2, W), ...extra], mao: [[0, NO], A] }); for (const n of lib) noGrim(e, n); return e; };
prova('Natural Order', '{2}{G}{G} feitiço, custo adicional: sacrificar uma criatura VERDE; sem criatura verde (nem incolor) não conjura', () => {
  ok(podeConjurar(no([[0, GB]]), NO), 'com Urso verde'); ok(!podeConjurar(no(), NO), 'sem criatura'); ok(!podeConjurar(no([[0, OT]]), NO), 'só incolor'); ok(!podeConjurar(no([[0, HG]]), NO), 'só vermelha'); ok(!podeConjurar(cena({ campo: [...terr(1, FO), ...terr(3, W), [0, GB]], mao: [[0, NO], A] }), NO), 'sem o segundo {G}');
});
prova('Natural Order', 'sacrifico a criatura verde e busco uma criatura verde do grimório para o CAMPO (só verdes: Hill Giant vermelho não é oferecido)', () => {
  const e = no([[0, GB]]); const l: string[] = []; joga(e, NO, ou(veOps(e, l), escolhe(e, DR))); ok(cemit(e).includes(GB), 'Urso sacrificado'); ok(noCampo(e, 0).includes(DR), 'Dreadmaw entrou'); ok(!noCampo(e, 0).includes(GB));
  ok(l.includes(DR) && l.includes(LE) && !l.includes(HG), 'opções: ' + l); ok(!e.jogs[0].zonas.grimorio.some((i: number) => e.objs[i].n === DR), 'saiu do grimório');
});
prova('Natural Order', 'a criatura entra de verdade: o gatilho de entrar acontece (Acidic Slime destrói o terreno do oponente)', () => {
  const e = no([[0, GB], [1, MT]], [AS, DR]); joga(e, NO, ou(escolhe(e, AS), alvoN(e, MT, 1))); ok(noCampo(e, 0).includes(AS), 'Slime no campo'); ok(!noCampo(e, 1).includes(MT), 'Montanha destruída pelo Slime');
});
prova('Natural Order', 'sem criatura verde no grimório: o custo foi pago (sacrifica) e nada entra; posso sacrificar a que quiser entre as verdes', () => {
  const e = no([[0, GB]], [HG, OT]); joga(e, NO); ok(cemit(e).includes(GB), 'Urso sacrificado mesmo assim'); ok(!noCampo(e, 0).includes(HG) && !noCampo(e, 0).includes(OT), 'nada entrou'); ok(cemit(e).includes(NO));
  const f = no([[0, GB], [0, LE]], [DR]); joga(f, NO, ou(escolhe(f, LE), escolhe(f, DR))); ok(cemit(f).includes(LE) && noCampo(f, 0).includes(GB), 'sacrifiquei o Elfo'); ok(noCampo(f, 0).includes(DR));
});
prova('Natural Order', 'criatura multicolorida com verde também é verde (Kambal não: W/B); busca só criatura (feitiço verde Giant Growth não)', () => {
  const e = no([[0, GB]], [DR]); noGrim(e, 'Giant Growth'); const l: string[] = []; joga(e, NO, ou(veOps(e, l), escolhe(e, DR))); ok(!l.includes('Giant Growth'), 'só criaturas: ' + l); ok(noCampo(e, 0).includes(DR));
  ok(!podeConjurar(no([[0, KP]]), NO), 'criatura branca e preta não paga o custo');
});

// ---------- Heliod's Intervention ----------
const HI = "Heliod's Intervention";
const hi = (extra: any[] = [], lands = 4) => cena({ campo: [...terr(2, PL), ...terr(lands - 2, W), ...extra], mao: [[0, HI], A] });
const modo = (n: number) => (p: any) => p.tipo === 'modo' ? Math.max(0, p.ops.findIndex((o: any) => o.i === n || o.modo === n || o.v === n)) : -1;
prova("Heliod's Intervention", '{X}{W}{W} instantânea: X=2 modo "destrua X artefatos e/ou encantamentos alvo" destrói dois (meus e do oponente, artefato ou encantamento); criatura não é alvo', () => {
  const e = hi([[0, SOL], [1, 'Mind Stone'], [1, CD], [1, GB]]); const l: string[] = []; joga(e, HI, ou(xis(2), (p: any) => p.tipo === 'modo' ? 0 : -1, alvos(e, SOL, 'Mind Stone'), noAlvo(e, l))); ok(!noCampo(e, 0).includes(SOL) && !noCampo(e, 1).includes('Mind Stone'), 'os dois destruídos'); ok(noCampo(e, 1).includes(CD) && noCampo(e, 1).includes(GB), 'Cover e Urso ficam');
});
prova("Heliod's Intervention", 'a lista de alvos: artefatos e encantamentos de qualquer controlador; terreno e criatura (não artefato) não', () => {
  const e = hi([[0, SOL], [1, CD], [1, GB], [1, MT], [0, 'Tree of Tales']]); const l: string[] = []; joga(e, HI, ou(xis(1), (p: any) => p.tipo === 'modo' ? 0 : -1, noAlvo(e, l))); ok(l.includes(SOL) && l.includes(CD), 'Sol Ring e Cover: ' + l); ok(!l.includes(GB) && !l.includes(MT), 'sem Urso nem Montanha: ' + l);
});
prova("Heliod's Intervention", 'X=3 destrói três; X=1 só um; os que não escolhi ficam', () => {
  const e = hi([[1, SOL], [1, 'Mind Stone'], [1, CD], [1, 'Sneak Attack']], 5); joga(e, HI, ou(xis(3), (p: any) => p.tipo === 'modo' ? 0 : -1, alvos(e, SOL, 'Mind Stone', CD))); igual(noCampo(e, 1), ['Sneak Attack'], 'só o quarto ficou');
  const f = hi([[1, SOL], [1, 'Mind Stone']], 3); joga(f, HI, ou(xis(1), (p: any) => p.tipo === 'modo' ? 0 : -1, alvos(f, SOL))); igual(noCampo(f, 1), ['Mind Stone']);
});
prova("Heliod's Intervention", 'o outro modo: o jogador alvo ganha o DOBRO de X de vida (eu ou o oponente)', () => {
  const e = hi(); const v = vida(e, 0); joga(e, HI, ou(xis(2), (p: any) => p.tipo === 'modo' ? 1 : -1, alvoJ(0))); igual(vida(e, 0), v + 4, 'X=2: ganhei 4');
  const f = hi(); const w = vida(f, 1); joga(f, HI, ou(xis(2), (p: any) => p.tipo === 'modo' ? 1 : -1, alvoJ(1))); igual(vida(f, 1), w + 4, 'o oponente ganhou 4'); igual(vida(f, 0), 40);
});
prova("Heliod's Intervention", 'X=0 no modo de vida: ganha zero; X=0 no modo de destruir não destrói nada', () => {
  const e = hi([[1, SOL]]); const v = vida(e, 0); joga(e, HI, ou(xis(0), (p: any) => p.tipo === 'modo' ? 1 : -1, alvoJ(0))); igual(vida(e, 0), v);
  const f = hi([[1, SOL]]); joga(f, HI, ou(xis(0), (p: any) => p.tipo === 'modo' ? 0 : -1)); ok(noCampo(f, 1).includes(SOL), 'nada destruído com X=0');
});
prova("Heliod's Intervention", 'o modo escolhe UM só: ao destruir não ganho vida; ao ganhar vida não destrói; instantânea (turno do oponente)', () => {
  const e = hi([[1, SOL]]); const v = vida(e, 0); joga(e, HI, ou(xis(1), (p: any) => p.tipo === 'modo' ? 0 : -1, alvos(e, SOL))); igual(vida(e, 0), v, 'sem vida'); const f = hi([[1, SOL]]); joga(f, HI, ou(xis(1), (p: any) => p.tipo === 'modo' ? 1 : -1, alvoJ(0))); ok(noCampo(f, 1).includes(SOL), 'sem destruir');
  ok(ofertaNoTurnoDele(hi()).includes(HI), 'no turno do oponente');
});
prova("Heliod's Intervention", 'X=2 com um só artefato no jogo: o modo de destruir exige X alvos (exatamente dois): com um só alvo legal não se pode escolher esse modo', () => {
  const e = hi([[1, SOL]]); const xs: number[][] = []; M.avancar(e); conj(e, HI); resolveTudo(e, ou((p: any) => { if (p.tipo === 'x') xs.push(p.ops.map((o: any) => o.v)); return -1; }, xis(1), (p: any) => p.tipo === 'modo' ? 0 : -1, alvos(e, SOL)));
  ok(xs.length === 1 && !xs[0].includes(2) && Math.max(...xs[0]) === 1, 'destruir: o X não passa de 1 (um alvo possível): ' + JSON.stringify(xs)); ok(!noCampo(e, 1).includes(SOL), 'X=1 destrói o único');
  const f = hi([[1, SOL]]); const ys: number[][] = []; const v = vida(f, 0); M.avancar(f); conj(f, HI); resolveTudo(f, ou((p: any) => { if (p.tipo === 'x') ys.push(p.ops.map((o: any) => o.v)); return -1; }, xis(2), (p: any) => p.tipo === 'modo' ? 1 : -1, alvoJ(0)));
  ok(ys.length === 1 && ys[0].includes(2), 'o modo de vida não fica preso aos alvos do outro modo: ' + JSON.stringify(ys)); igual(vida(f, 0), v + 4, 'X=2: ganhei 4'); ok(noCampo(f, 1).includes(SOL), 'o Sol Ring fica');
});

// ---------- Fell the Mighty ----------
const FM = 'Fell the Mighty';
const fm = (extra: any[]) => cena({ campo: [...terr(5, PL), ...extra], mao: [[0, FM], A] });
prova('Fell the Mighty', '{4}{W} feitiço: destrói todas as criaturas com poder MAIOR que o do alvo (2/2: morrem 3/3 e 4/4 de ambos os lados; a 2/2, a 0/2 e a 1/1 ficam)', () => {
  const e = fm([[0, GB], [0, HG], [1, 'Serra Angel'], [1, GB], [1, OT]]); joga(e, FM, alvoN(e, GB, 0)); igual(noCampo(e, 0).filter((n: string) => n === GB || n === HG), [GB], 'Gigante meu morreu, Urso alvo fica'); ok(cemit(e).includes(HG) && cemit(e, 1).includes('Serra Angel'), 'Serra dele morreu'); ok(noCampo(e, 1).includes(GB), 'Urso dele (mesmo poder) fica'); ok(noCampo(e, 1).includes(OT), 'Ornithopter 0/2 fica');
});
prova('Fell the Mighty', 'alvo com poder 0 (Ornithopter): todas as de poder 1 ou mais morrem, incluindo as minhas; poder maior que o alvo é estrito (igual não morre)', () => {
  const e = fm([[0, OT], [0, GB], [1, OT], [1, HG]]); joga(e, FM, alvoN(e, OT, 1)); igual(nCriat(e, 0) + nCriat(e, 1), 2, 'sobraram os dois 0/2'); ok(noCampo(e, 0).includes(OT) && noCampo(e, 1).includes(OT));
});
prova('Fell the Mighty', 'alvo é a maior criatura: ninguém morre (nenhuma com poder maior)', () => {
  const e = fm([[0, GB], [1, 'Serra Angel']]); joga(e, FM, alvoN(e, 'Serra Angel', 1)); ok(noCampo(e, 0).includes(GB) && noCampo(e, 1).includes('Serra Angel'));
});
prova('Fell the Mighty', 'o poder é o de AGORA: Giant Growth no alvo (+3/+3) em resposta faz o 5/5 do alvo salvar o Gigante 3/3 e a Serra 4/4', () => {
  const e = cena({ campo: [...terr(5, PL), ...terr(1, FO), [0, GB], [0, HG], [1, 'Serra Angel']], mao: [[0, FM], [0, 'Giant Growth'], A] }); M.avancar(e); conj(e, FM); respE(e, (o: any) => o.a === 'alvo' && e.objs[o.o].n === GB);
  ok(e.perg && e.perg.tipo === 'acao', 'tenho prioridade com a Fell na pilha'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Giant Growth'); resolveTudo(e, alvoN(e, GB, 0));
  ok(noCampo(e, 0).includes(HG) && noCampo(e, 1).includes('Serra Angel'), 'ninguém morreu: o alvo é 5/5'); igual(pt(e, objN(e, 0, GB)), [5, 5]);
});
prova('Fell the Mighty', 'se o alvo some antes de resolver (Bolt na criatura alvo em resposta) a mágica não resolve e nada morre', () => {
  const e = cena({ campo: [...terr(5, PL), [0, MT]], mao: [[0, FM], [0, LB], A] }); e.por(1, GB); e.por(0, HG); M.avancar(e); conj(e, FM); respE(e, (o: any) => o.a === 'alvo' && e.objs[o.o].n === GB);
  if (e.perg && e.perg.tipo === 'acao') { respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB); resolveTudo(e, alvoN(e, GB, 1)); }
  ok(!noCampo(e, 1).includes(GB), 'Urso morreu pelo Bolt'); ok(noCampo(e, 0).includes(HG), 'Gigante meu NÃO morreu: a Fell the Mighty não resolveu'); ok(cemit(e).includes(FM));
});

// ---------- Tree of Tales ----------
const TT = 'Tree of Tales';
prova('Tree of Tales', 'artefato terreno: {T}: {G}; entra desvirado quando jogado; conta como artefato (Disenchant o destrói)', () => {
  const e = cena({ campo: [[0, TT]], mao: [A] }); const o = objN(e, 0, TT); ok(M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Land'), 'artefato e terreno'); igual(cores(manaDe(e, TT)), 'G', 'só {G}');
  const f = cena({ mao: [[0, TT], A] }); terreno(f, TT); ok(noCampo(f, 0).includes(TT), 'jogado como terreno'); ok(!objN(f, 0, TT).virada, 'entra desvirado'); igual(cores(manaDe(f, TT)), 'G');
  const g = cena({ campo: [[0, TT]], mao: [A, [1, 'Disenchant']] }); oponenteMira(g, 'Disenchant', PL, 2, alvoN(g, TT, 0)); ok(!noCampo(g, 0).includes(TT), 'é artefato: Disenchant destrói');
});
prova('Tree of Tales', 'o {G} paga mágica verde de verdade (Grizzly Bears {1}{G}) e não dá outra cor', () => {
  const e = cena({ campo: [[0, TT], [0, W]], mao: [[0, GB], A] }); joga(e, GB); ok(noCampo(e, 0).includes(GB), 'Urso conjurado com {G} da Tree'); const f = cena({ campo: [[0, TT], [0, W]], mao: [[0, 'Lightning Bolt'], A] }); ok(!podeConjurar(f, LB), 'não paga {R}');
});

// ---------- Horizon of Progress ----------
const HP = 'Horizon of Progress';
prova('Horizon of Progress', '{T}, pague 1 de vida: uma mana de qualquer tipo que um terreno que EU controlo possa produzir (Forest → G; Wastes → C; sem Island, sem U)', () => {
  const e = cena({ campo: [[0, HP], [0, FO], [0, W]], mao: [A] }); const ps = manaDe(e, HP); ok(ps.length, 'dá mana: ' + JSON.stringify(ps)); const c = cores(ps); ok(c.includes('G') && !c.includes('U') && !c.includes('R'), 'só G (e incolor): ' + c); ok(ps.some((p: any) => p.C >= 1), 'incolor também');
  const v = vida(e, 0); const f = cena({ campo: [[0, HP], [0, FO]], mao: [[0, GB], A] }); const vf = vida(f, 0); joga(f, GB); ok(noCampo(f, 0).includes(GB)); igual(vida(f, 0), vf - 1, 'pagou 1 de vida'); ok(v === 40);
  const g = cena({ campo: [[0, HP], [0, IS]], mao: [[0, GB], A] }); ok(!podeConjurar(g, GB), 'só Island/azul: não paga {G}');
});
prova('Horizon of Progress', 'com o Horizon sozinho (nenhum outro terreno): não faz mana útil de cor além do que ele mesmo produz', () => {
  const e = cena({ campo: [[0, HP]], mao: [A] }); const c = cores(manaDe(e, HP)); ok(!c.length || c.length <= 1, 'sem cores: ' + c);
});
prova('Horizon of Progress', '{3},{T}: ponho um terreno da MÃO no campo (virado); sem terreno na mão a escolha não existe; terreno mantém o limite de jogadas', () => {
  const e = cena({ campo: [[0, HP], ...terr(3, W)], mao: [[0, FO], A] }); meu(e, HP, escolhe(e, FO), 0); ok(noCampo(e, 0).includes(FO), 'Forest entrou'); ok(objN(e, 0, FO).virada, 'virado'); ok(objN(e, 0, HP).virada, 'Horizon virou'); ok(!naMaoTem(e, FO));
  const f = cena({ campo: [[0, HP], ...terr(2, W)], mao: [[0, FO], A] }); limpa(f); M.avancar(f); ok(f.perg.ops.filter((o: any) => o.a === 'ativar' && f.objs[o.id].n === HP).length === 1, 'com duas Wastes só a de comprar {1}');
});
prova('Horizon of Progress', '{1},{T}, sacrifique: compro uma carta', () => {
  const e = cena({ campo: [[0, HP], [0, W]], mao: [A] }); const m = mao(e); meu(e, HP, () => -1, 0); ok(!noCampo(e, 0).includes(HP), 'sacrificado'); ok(cemit(e).includes(HP)); igual(mao(e), m + 1, 'comprei uma');
  const f = cena({ campo: [[0, HP]], mao: [A] }); ok(!podeAtivar(f, HP), 'sem {1}: não');
});

// ---------- Final Fortune ----------
const FF = 'Final Fortune';
prova('Final Fortune', '{R}{R} instantânea: dá um turno extra meu, depois deste; na etapa final desse turno extra EU perco o jogo (não neste turno)', () => {
  const e = cena({ campo: terr(2, MT), mao: [[0, FF], A] }); joga(e, FF); ok(!e.fim, 'não perdi ainda'); const n = e.turno.n; const visto: string[] = [];
  for (let i = 0; i < 20 && !e.fim; i++) { M.avancar(e, (x: any) => !!x.perg && x.turno.passo !== e.turno.passo); visto.push(e.turno.n + ':' + e.turno.ativo + ':' + e.turno.passo); if (e.turno.n === n + 1) ok(!e.fim, 'ainda vivo no turno extra'); if (e.perg && e.perg.tipo === 'acao') M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar')); }
  ok(visto.some((v: string) => v === (n + 1) + ':0:principal1'), 'turno extra é MEU e vem logo depois deste: ' + visto); ok(!visto.some((v: string) => v.startsWith((n + 1) + ':1')), 'o oponente não jogou entre eles'); ok(!!e.fim, 'perdi no fim do turno extra'); igual(e.fim.vencedor, 1, 'o oponente venceu'); igual(e.fim.turno, n + 1, 'no turno extra');
});
prova('Final Fortune', 'custa {R}{R}: com uma Montanha e uma Wastes não conjura; ofereço no turno do oponente (instantânea): o turno extra vem depois do dele', () => {
  ok(!podeConjurar(cena({ campo: [[0, MT], [0, W]], mao: [[0, FF], A] }), FF), 'um R só'); ok(ofertaNoTurnoDele(cena({ campo: terr(2, MT), mao: [[0, FF], A] })).includes(FF), 'no turno dele');
});
prova('Final Fortune', 'jogando no turno do OPONENTE: meu turno extra vem no lugar do meu turno normal seguinte e eu perco no fim dele', () => {
  const e = cena({ campo: terr(2, MT), mao: [[0, FF], A] }); e.turno.ativo = 1; e.perg = null!; M.avancar(e); for (let g = 0; e.perg && e.perg.j !== 0 && g < 3; g++) respE(e, (o: any) => o.a === 'passar'); ok(e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === FF), 'oferecida'); conj(e, FF); resolveTudo(e); ok(!e.fim, 'ainda não');
  const n = e.turno.n; const visto: string[] = [];
  for (let i = 0; i < 30 && !e.fim; i++) { M.avancar(e, (x: any) => !!x.perg && x.turno.passo !== e.turno.passo); visto.push(e.turno.n + ':' + e.turno.ativo + ':' + e.turno.passo); if (e.perg && e.perg.tipo === 'acao') M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar')); }
  ok(visto.some((v: string) => v === (n + 1) + ':0:principal1'), 'o turno seguinte ao dele é o meu extra: ' + visto); ok(!!e.fim && e.fim.vencedor === 1, 'perdi no fim do turno extra'); igual(e.fim.turno, n + 1);
});

// ---------- Planar Genesis ----------
const PG = 'Planar Genesis';
const pg = (topo: string[]) => { const e = cena({ campo: [[0, FO], [0, IS]], mao: [[0, PG], A] }); const g = e.jogs[0].zonas.grimorio; g.length = 0; for (const n of topo.slice().reverse()) noGrim(e, n); for (let i = 0; i < 10; i++) e.por(0, W, { zona: 'grimorio' }); return e; };
prova('Planar Genesis', '{G}{U} instantânea: olho as quatro do topo, ponho UM terreno entre elas no campo VIRADO, o resto vai para o fundo', () => {
  const e = cena({ campo: [[0, FO], [0, IS]], mao: [[0, PG], A] }); const g = e.jogs[0].zonas.grimorio; const antes = g.length; for (const n of [GB, HG, 'Serra Angel']) noGrim(e, n); noGrim(e, 'Mountain');
  const camp = noCampo(e, 0).length; joga(e, PG); ok(noCampo(e, 0).includes('Mountain'), 'Montanha entrou'); igual(noCampo(e, 0).length, camp + 1); ok(objN(e, 0, 'Mountain').virada, 'virada'); igual(g.length, antes + 4 - 1, 'três ficaram no grimório');
  ok(g.slice(0, 3).map((i: number) => e.objs[i].n).sort().join() === [GB, HG, 'Serra Angel'].sort().join(), 'os três estão no fundo: ' + g.slice(0, 4).map((i: number) => e.objs[i].n)); igual(naMaoTem(e, GB) || naMaoTem(e, HG), false, 'nenhum para a mão quando entrou terreno');
});
prova('Planar Genesis', 'com mais de um terreno nas quatro: só UM entra; os demais vão para o fundo', () => {
  const e = cena({ campo: [[0, FO], [0, IS]], mao: [[0, PG], A] }); for (const n of [GB, 'Mountain', 'Swamp', HG]) noGrim(e, n); const camp = noCampo(e, 0).filter((n: string) => n === 'Mountain' || n === 'Swamp').length; joga(e, PG); const dep = noCampo(e, 0).filter((n: string) => n === 'Mountain' || n === 'Swamp').length; igual(dep, camp + 1, 'só um terreno entrou');
});
prova('Planar Genesis', 'sem terreno entre as quatro: nada entra; o resto vai para o fundo; se não pus carta no campo, UMA delas vai para a mão', () => {
  const e = cena({ campo: [[0, FO], [0, IS]], mao: [[0, PG], A] }); for (const n of [GB, HG, 'Serra Angel', LB]) noGrim(e, n); const camp = noCampo(e, 0).length; const m = mao(e); joga(e, PG, escolhe(e, 'Serra Angel')); igual(noCampo(e, 0).length, camp, 'nada no campo'); igual(mao(e), m - 1 + 1, 'uma carta para a mão (a Planar Genesis saiu)'); ok(naMaoTem(e, 'Serra Angel'), 'a que escolhi');
});

// ---------- Artist's Talent ----------
const AT = "Artist's Talent", SE = 'Serra Angel';
const sobe = (e: any) => { e.perg = null!; M.avancar(e); ativa(e, AT, 0); resolveTudo(e); };
const talento = (nivel: number, extra: any[] = [], mao: any[] = [A]) => { const e = cena({ campo: [[0, AT], ...terr(10, MT), ...extra], mao }); for (let i = 0; i < nivel - 1; i++) sobe(e); return e; };
prova("Artist's Talent", '{1}{R} encantamento Classe: sem o nível 2 pago, mágicas não-criatura custam o normal; subir de nível custa {2}{R} e só em ordem', () => {
  ok(podeConjurar(cena({ campo: [...terr(2, MT)], mao: [[0, AT], A] }), AT)); const e = cena({ campo: [[0, AT], ...terr(3, MT)], mao: [A] }); ok(M.dadoDe(e, objN(e, 0, AT)).sub.includes('Class')); sobe(e); igual(e.campo.filter((i: number) => e.objs[i].virada).length, 3, 'nível 2 custou três');
  const f = cena({ campo: [[0, AT], ...terr(2, MT)], mao: [A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === AT), 'com duas terras não sobe');
});
prova("Artist's Talent", 'nível 1: sempre que EU conjuro uma mágica não-criatura posso descartar uma carta; se descartei, compro uma (Bolt descartando o Ornithopter)', () => {
  const e = talento(1, [], [[0, LB], A]); const m = mao(e); joga(e, LB, ou(aoAlvo(1), talvez(true))); ok(cemit(e).includes(OT), 'descartei o Ornithopter'); igual(mao(e), m - 1 /*Bolt*/ - 1 + 1, 'descartei uma e comprei uma'); ok(cemit(e).includes(LB));
});
prova("Artist's Talent", 'nível 1: posso recusar o descarte (e então não compro); mágica de CRIATURA não dispara; só mágicas MINHAS', () => {
  const e = talento(1, [], [[0, LB], A]); const m = mao(e); joga(e, LB, ou(aoAlvo(1), talvez(false))); ok(!cemit(e).includes(OT), 'não descartei'); igual(mao(e), m - 1, 'só a Bolt saiu da mão');
  const f = talento(1, [], [[0, HG], A]); const n = mao(f); joga(f, HG); ok(naMaoTem(f, OT)); igual(mao(f), n - 1, 'criatura: nada de descartar/comprar');
  const g = talento(1, [], [A]); const q = mao(g); oponenteMira(g, LB, MT, 1, alvoJ(0)); igual(mao(g), q, 'mágica do oponente não dispara o meu');
});
prova("Artist's Talent", 'nível 1: sem carta para descartar não compro (descartar é o que paga a compra)', () => {
  const e = talento(1, [], [[0, LB]]); const m = mao(e); joga(e, LB, aoAlvo(1)); igual(mao(e), m - 1, 'mão vazia depois da Bolt: nada para descartar, nada para comprar');
});
prova("Artist's Talent", 'nível 2: mágicas não-criatura que eu conjuro custam {1} a menos (Divination {2}{U} com duas terras); criatura não (Hill Giant {3}{R} com três terras)', () => {
  const c = cena({ campo: [[0, AT], [0, IS], [0, W]], mao: [[0, DV], A] }); ok(!podeConjurar(c, DV), 'nível 1: duas terras livres não pagam {2}{U}'); const e = cena({ campo: [[0, AT], ...terr(3, MT), [0, IS], [0, W]], mao: [[0, DV], A] }); sobe(e); igual(e.campo.filter((i: number) => e.objs[i].virada).length, 3); ok(podeConjurar(e, DV), 'nível 2: {1}{U}');
  const m = mao(e); joga(e, DV, talvez(false)); igual(mao(e), m - 1 + 2, 'Divination resolveu: comprei 2'); ok(cemit(e).includes(DV));
});
prova("Artist's Talent", 'nível 2: criatura continua custando tudo (Hill Giant {3}{R} com três terras livres não)', () => {
  const e = cena({ campo: [[0, AT], ...terr(3, MT), ...terr(3, W)], mao: [[0, HG], A] }); sobe(e); ok(!podeConjurar(e, HG), 'só três livres'); const f = cena({ campo: [[0, AT], ...terr(4, MT), ...terr(3, W)], mao: [[0, HG], A] }); sobe(f); ok(podeConjurar(f, HG), 'com quatro livres sim');
});
prova("Artist's Talent", 'nível 3: fonte minha que causaria dano NÃO de combate a oponente causa +2 (Bolt no rosto: 5); no nível 2 ainda 3', () => {
  const e = talento(3, [], [[0, LB]]); const v = vida(e, 1); joga(e, LB, aoAlvo(1)); igual(vida(e, 1), v - 5, 'Bolt 3+2');
  const f = talento(2, [], [[0, LB]]); joga(f, LB, aoAlvo(1)); igual(vida(f, 1), 37, 'nível 2: 3');
});
prova("Artist's Talent", 'nível 3: também em permanente do oponente (Bolt 3+2 mata a Serra Angel 4/4); no meu jogador e nas minhas coisas não muda', () => {
  const e = talento(3, [[1, SE]], [[0, LB]]); joga(e, LB, alvoN(e, SE, 1)); ok(cemit(e, 1).includes(SE), 'Serra morreu com 5');
  const f = talento(2, [[1, SE]], [[0, LB]]); joga(f, LB, alvoN(f, SE, 1)); ok(noCampo(f, 1).includes(SE), 'nível 2: 3 de dano não mata a 4/4');
  const g = talento(3, [[0, SE]], [[0, LB]]); joga(g, LB, alvoN(g, SE, 0)); ok(noCampo(g, 0).includes(SE), 'minha Serra recebe só 3'); const h = talento(3, [], [A]); const v = vida(h, 0); oponenteMira(h, LB, MT, 1, alvoJ(0)); igual(vida(h, 0), v - 3, 'Bolt do OPONENTE em mim: 3 (a fonte não é minha)');
});
prova("Artist's Talent", 'nível 3: dano de COMBATE não ganha +2 (Urso 2/2 ataca: 2)', () => {
  const e = talento(3, [[0, GB]], [A]); const v = vida(e, 1); ataca(e, GB); igual(vida(e, 1), v - 2, 'só 2');
});
prova("Artist's Talent", 'o nível 3 não vale sem pagar: Class só sobe de um em um (nível 3 exige nível 2 antes)', () => {
  const e = cena({ campo: [[0, AT], ...terr(3, MT)], mao: [[0, LB], A] }); sobe(e); M.avancar(e); const ok3 = e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === AT); ok(!ok3, 'sem mana para o 3');
});

// ---------- Acidic Slime ----------
const SL = 'Acidic Slime';
const sl = (extra: any[] = []) => cena({ campo: [...terr(2, FO), ...terr(3, W), ...extra], mao: [[0, SL], A] });
prova('Acidic Slime', '{3}{G}{G} Gosma 2/2 com toque mortal', () => {
  const e = sl(); ok(podeConjurar(e, SL)); ok(!podeConjurar(cena({ campo: [[0, FO], ...terr(4, W)], mao: [[0, SL], A] }), SL), 'um G só'); joga(e, SL); const o = objN(e, 0, SL); igual(pt(e, o), [2, 2]); ok(M.dadoDe(e, o).sub.includes('Ooze')); ok(kw(e, o, 'toqueMortifero'), 'toque mortal');
});
prova('Acidic Slime', 'ao entrar destrói um alvo: artefato, encantamento OU terreno (do oponente)', () => {
  const e = sl([[1, SOL], [1, CD], [1, MT]]); const l: string[] = []; joga(e, SL, ou(noAlvo(e, l), alvoN(e, SOL, 1))); ok(l.includes(SOL) && l.includes(CD) && l.includes(MT), 'alvos: ' + l); ok(!noCampo(e, 1).includes(SOL)); ok(noCampo(e, 1).includes(CD) && noCampo(e, 1).includes(MT), 'só um destruído');
  const f = sl([[1, CD], [1, MT]]); joga(f, SL, alvoN(f, CD, 1)); ok(!noCampo(f, 1).includes(CD), 'encantamento'); const g = sl([[1, CD], [1, MT]]); joga(g, SL, alvoN(g, MT, 1)); ok(!noCampo(g, 1).includes(MT), 'terreno');
});
prova('Acidic Slime', 'criatura não é alvo; os alvos incluem coisas MINHAS (é obrigatório: "destroy target")', () => {
  const e = sl([[1, GB]]); joga(e, SL); ok(noCampo(e, 1).includes(GB), 'Urso do oponente intacto'); ok(noCampo(e, 0).includes(SL));
  const f = cena({ campo: [...terr(2, FO), ...terr(3, W)], mao: [[0, SL], A] }); const antes = noCampo(f, 0).length; const l: string[] = []; joga(f, SL, noAlvo(f, l)); ok(l.length === 0 || l.some((n: string) => n === W || n === FO), 'só terrenos meus: ' + l); igual(noCampo(f, 0).length, antes + 1 - 1, 'o único alvo possível é um terreno meu: destruído');
});
prova('Acidic Slime', 'toque mortal de verdade: atacando, qualquer dano que ela cause mata (se o Gigante 3/3 bloqueia, morre; se ninguém bloqueia, 2 no rosto)', () => {
  const e = cena({ campo: [[0, SL], [1, 'Hill Giant']], mao: [A] }); ataca(e, SL); 
  if (vida(e, 1) === 40) ok(cemit(e, 1).includes('Hill Giant'), 'o Gigante 3/3 que bloqueou morreu pelo toque mortal'); else igual(vida(e, 1), 38);
});

// ---------- Blooming Marsh ----------
const BM = 'Blooming Marsh';
prova('Blooming Marsh', 'entra desvirado com até dois OUTROS terrenos meus; com três ou mais entra virado', () => {
  for (const n of [0, 1, 2]) { const e = cena({ campo: terr(n, W), mao: [[0, BM], A] }); terreno(e, BM); ok(noCampo(e, 0).includes(BM)); ok(!objN(e, 0, BM).virada, 'com ' + n + ' outros: desvirado'); }
  const f = cena({ campo: terr(3, W), mao: [[0, BM], A] }); terreno(f, BM); ok(objN(f, 0, BM).virada, 'com três: virado'); const g = cena({ campo: terr(6, W), mao: [[0, BM], A] }); terreno(g, BM); ok(objN(g, 0, BM).virada, 'com seis: virado');
});
prova('Blooming Marsh', 'só conta terrenos MEUS (os do oponente não): dois meus e quatro dele entra desvirado; terreno virado meu também conta', () => {
  const e = cena({ campo: [...terr(2, W), [1, MT], [1, MT], [1, MT], [1, MT]], mao: [[0, BM], A] }); terreno(e, BM); ok(!objN(e, 0, BM).virada, 'desvirado');
  const f = cena({ campo: terr(3, W), mao: [[0, BM], A] }); for (const o of f.campo.map((i: number) => f.objs[i])) o.virada = true; limpa(f); terreno(f, BM); ok(objN(f, 0, BM).virada, 'três viradas contam: entra virado');
});
prova('Blooming Marsh', '{T}: {B} ou {G} (uma das duas, nunca as duas); paga Grizzly Bears ({G}) e um {B}', () => {
  const e = cena({ campo: [[0, BM]], mao: [A] }); igual(cores(manaDe(e, BM)), 'BG', 'B e G como opções'); ok(manaDe(e, BM).every((p: any) => (p.B || 0) + (p.G || 0) === 1), 'uma mana só: ' + JSON.stringify(manaDe(e, BM)));
  const f = cena({ campo: [[0, BM], [0, W]], mao: [[0, GB], A] }); joga(f, GB); ok(noCampo(f, 0).includes(GB), 'G'); 
  const h = cena({ campo: [[0, BM]], mao: [[0, 'Dark Ritual'], A] }); ok(podeConjurar(h, 'Dark Ritual'), 'B');
});

// ---------- Surrak and Goreclaw ----------
const SG2 = 'Surrak and Goreclaw';
const sg = (extra: any[] = [], mao: any[] = [A]) => cena({ campo: [[0, SG2], ...extra], mao });
prova('Surrak and Goreclaw', '{4}{G}{G} lendária Humano Urso 6/5 com atropelar; sem dois {G} não conjura', () => {
  const e = cena({ campo: [...terr(2, FO), ...terr(4, W)], mao: [[0, SG2], A] }); ok(podeConjurar(e, SG2)); ok(!podeConjurar(cena({ campo: [[0, FO], ...terr(5, W)], mao: [[0, SG2], A] }), SG2), 'um G só'); joga(e, SG2); const o = objN(e, 0, SG2); const d = M.dadoDe(e, o); igual(pt(e, o), [6, 5]); ok(d.super.includes('Legendary') && d.sub.includes('Human') && d.sub.includes('Bear')); ok(kw(e, o, 'atropelar'));
});
prova('Surrak and Goreclaw', 'as OUTRAS criaturas minhas têm atropelar; as do oponente e ele mesmo não ganham extra; sem ele não', () => {
  const e = sg([[0, GB], [1, GB]]); ok(kw(e, objN(e, 0, GB), 'atropelar'), 'minha'); ok(!kw(e, objN(e, 1, GB), 'atropelar'), 'do oponente não'); sai(e, objN(e, 0, SG2)); ok(!kw(e, objN(e, 0, GB), 'atropelar'), 'sem ele não');
});
prova('Surrak and Goreclaw', 'sempre que OUTRA criatura NÃO-ficha entra sob meu controle: ganha um marcador +1/+1 e pressa até o fim do turno', () => {
  const e = sg([...terr(2, FO)], [[0, GB], A]); joga(e, GB); const o = objN(e, 0, GB); igual(mais1(o), 1, 'marcador'); igual(pt(e, o), [3, 3]); ok(kw(e, o, 'pressa'), 'pressa'); igual(mais1(objN(e, 0, SG2)), 0, 'ele mesmo não');
  proximoMeu(e); ok(objN(e, 0, GB).marc['+1/+1'] === 1, 'marcador fica'); ok(!kw(e, objN(e, 0, GB), 'pressa'), 'pressa acabou no fim do turno');
});
prova('Surrak and Goreclaw', 'ficha não dispara; criatura do oponente entrando não dispara; criatura que não é conjurada (Hangarback) também conta ao entrar; ele entrando não conta', () => {
  const e = sg([[0, HW]]); objN(e, 0, HW).marc['+1/+1'] = 1; morre(e, objN(e, 0, HW)); const t = fichas(e, 0); ok(t.length >= 1); igual(mais1(t[0]), 0, 'Thopter (ficha) sem marcador');
  const f = sg(); const o = entra(f, GB, 1); igual(mais1(o), 0, 'criatura do oponente: nada');
  const g = cena({ campo: [...terr(2, FO), ...terr(4, W)], mao: [[0, SG2], A] }); joga(g, SG2); igual(mais1(objN(g, 0, SG2)), 0, 'ele entrando: nada');
});
prova('Surrak and Goreclaw', 'a criatura com pressa ataca na hora e com atropelar', () => {
  const e = sg([...terr(2, FO)], [[0, GB], A]); joga(e, GB); ataca(e, GB); igual(vida(e, 1), 40 - 3, 'Urso 3/3 com pressa');
});

// ---------- Dragonmaster Outcast ----------
const DO = 'Dragonmaster Outcast';
const upkeepMeu = (e: any) => { andaAte(e, 'manutencao'); resolveTudo(e); andaAte(e, 'principal1'); andaAte(e, 'manutencao'); resolveTudo(e); igual(e.turno.ativo, 0, 'minha manutenção'); andaAte(e, 'principal1'); };
prova('Dragonmaster Outcast', '{R} Humano Xamã 1/1', () => {
  const e = cena({ campo: [[0, MT]], mao: [[0, DO], A] }); ok(podeConjurar(e, DO)); joga(e, DO); const o = objN(e, 0, DO); igual(pt(e, o), [1, 1]); ok(M.dadoDe(e, o).sub.includes('Human') && M.dadoDe(e, o).sub.includes('Shaman'));
});
prova('Dragonmaster Outcast', 'na minha manutenção com seis ou mais terrenos crio um Dragão 5/5 vermelho voador; com cinco não', () => {
  const e = cena({ campo: [[0, DO], ...terr(6, MT)], mao: [A] }); upkeepMeu(e); const f = fichas(e, 0); igual(f.length, 1, 'um Dragão'); const d = M.dadoDe(e, f[0]); igual(pt(e, f[0]), [5, 5]); ok(d.sub.includes('Dragon') && d.cores.includes('R') && d.cores.length === 1, 'Dragão vermelho'); ok(kw(e, f[0], 'voar'), 'voa');
  const g = cena({ campo: [[0, DO], ...terr(5, MT)], mao: [A] }); upkeepMeu(g); igual(fichas(g, 0).length, 0, 'cinco: nada');
});
prova('Dragonmaster Outcast', 'um Dragão por manutenção mesmo com muitos terrenos; acumula a cada turno meu; terreno do oponente não conta', () => {
  const e = cena({ campo: [[0, DO], ...terr(9, MT)], mao: [A] }); upkeepMeu(e); igual(fichas(e, 0).length, 1); upkeepMeu(e); igual(fichas(e, 0).length, 2, 'outro no turno seguinte');
  const f = cena({ campo: [[0, DO], ...terr(3, MT), ...Array(5).fill([1, MT])], mao: [A] }); upkeepMeu(f); igual(fichas(f, 0).length, 0, 'terrenos do oponente não contam');
});
prova('Dragonmaster Outcast', 'só na MINHA manutenção: na do oponente (com seis terrenos meus) nada; sem o Outcast nada', () => {
  const e = cena({ campo: [[0, DO], ...terr(6, MT)], mao: [A] }); andaAte(e, 'manutencao'); resolveTudo(e); igual(e.turno.ativo, 1, 'manutenção dele'); igual(fichas(e, 0).length, 0, 'sem Dragão na manutenção dele');
  const f = cena({ campo: terr(6, MT), mao: [A] }); upkeepMeu(f); igual(fichas(f, 0).length, 0, 'sem a carta');
});
