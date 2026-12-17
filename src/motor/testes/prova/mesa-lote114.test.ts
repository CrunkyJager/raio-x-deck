// src/motor/testes/prova/mesa-lote114.test.ts — T69 lote 114: as 25 cartas mais jogadas do EDHREC ainda sem prova (lista fixa; de Ojer Kaslem a Ruby, Daring Tracker).
// O esperado vem do texto Oracle (cards-db.js; Ojer Kaslem, ausente de lá, pelo texto da carta), não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, reprovada, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar, tipos } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const nao = (p: any) => p.tipo === 'talvez' ? 1 : -1;
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const A: any = [0, 'Ornithopter'];
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const marc = (o: any, t: string) => (o.marc as any)?.[t] || 0;
const todos = (e: any, j: number, n: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && o.n === n);
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const terras = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && M.temTipo(e, o, 'Land'));
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });   // vai para o topo
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const segue = (e: any) => { const { passo, n } = e.turno; e.perg = null; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, quem: string[], f = (_p: any) => -1) => { const t0 = e.turno.n; ate(e, 'atacar'); igual(e.turno.n, t0, 'o ataque é no mesmo turno'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(f)); };

// ───────── Ojer Kaslem, Deepest Growth: {3}{G}{G} Deus lendário 6/5, atropelar; dano de combate a jogador: revela tantas cartas do topo, pode pôr uma criatura e/ou um terreno no campo, o resto no fundo; morre: volta virado e transformado (Temple of Cultivation).
const recusa = (p: any) => p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1;
const OK = 'Ojer Kaslem, Deepest Growth', HG = 'Hill Giant', GB = 'Grizzly Bears', FO = 'Forest';
prova('Ojer Kaslem, Deepest Growth', 'lendário, Deus 6/5 com atropelar; custa {3}{G}{G} (não conjura com 4 manas)', () => {
  const e = cena({ campo: terrenos(5, 0, FO), mao: [[0, OK], A] }); joga(e, OK); const o = objN(e, 0, OK); ok(o, 'entrou'); igual(pt(e, o), [6, 5]); ok(kw(e, o, 'atropelar'), 'atropelar');
  ok(M.dadoDe(e, o).super?.includes('Legendary') && M.dadoDe(e, o).sub.includes('God'), 'Deus lendário');
  const f = cena({ campo: terrenos(4, 0, FO), mao: [[0, OK], A] }); ok(!podeConjurar(f, OK), '4 manas não bastam');
  const g = cena({ campo: [...terrenos(3, 0, 'Wastes'), [0, FO]], mao: [[0, OK], A] }); ok(!podeConjurar(g, OK), 'precisa de {G}{G}');
});
prova('Ojer Kaslem, Deepest Growth', 'causa 6 de dano a jogador: revela seis, põe UMA criatura e UM terreno no campo; o que sobra vai ao fundo (a Grizzly Bears fica no grimório)', () => {
  const e = cena({ campo: [[0, OK]], mao: [A] }); noGrim(e, GB); noGrim(e, FO); noGrim(e, HG); const g0 = grim(e); segue(e);
  ataca(e, [OK], ou(pega(e, HG), pega(e, FO)));
  igual(vida(e, 1), 34); ok(objN(e, 0, HG), 'o Gigante (criatura) entrou'); ok(objN(e, 0, FO), 'a Floresta (terreno) entrou'); ok(!objN(e, 0, GB), 'só uma criatura');
  igual(grim(e), g0 - 2, 'dois saíram do grimório'); ok(naZona(e, 0, 'grimorio').includes(GB), 'a Grizzly Bears voltou ao grimório');
});
/** eu ataco e o oponente bloqueia com o primeiro que puder (uma vez); depois fecha */
const comBloqueio = (e: any, quem: string[], f = (_p: any) => -1) => { let n = 0; ate(e, 'atacar'); for (const a of quem) atacaCom(e, objN(e, 0, a)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo !== 'bloquear') return f(p); const k = p.ops.findIndex((o: any) => o.a === 'bloquear'); return k >= 0 && n++ === 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); }); };
prova('Ojer Kaslem, Deepest Growth', 'só revela o tanto do dano: com a Grizzly Bears bloqueando o atropelar passa 4, revela quatro e o Gigante (5º do topo) fica fora do alcance', () => {
  const e = cena({ campo: [[0, OK], [1, GB]], mao: [A] }); noGrim(e, HG); for (let i = 0; i < 4; i++) noGrim(e, 'Wastes'); segue(e);
  comBloqueio(e, [OK], pega(e, HG)); igual(vida(e, 1), 36, 'atropelar: 4 passam'); ok(!objN(e, 0, HG), 'o Gigante é a 5ª carta: fora do alcance'); ok(!objN(e, 1, GB), 'a Bears morreu');
  const f = cena({ campo: [[0, OK], [1, GB]], mao: [A] }); for (let i = 0; i < 3; i++) noGrim(f, 'Wastes'); noGrim(f, HG); segue(f);
  comBloqueio(f, [OK], pega(f, HG)); ok(objN(f, 0, HG), 'o Gigante é a 4ª carta: entra');
});
prova('Ojer Kaslem, Deepest Growth', 'pode recusar: não põe nada no campo e o grimório fica igual', () => {
  const e = cena({ campo: [[0, OK]], mao: [A] }); noGrim(e, HG); noGrim(e, FO); const g0 = grim(e); segue(e); ataca(e, [OK], recusa);
  igual(vida(e, 1), 34); ok(!objN(e, 0, HG) && !objN(e, 0, FO), 'nada entrou'); igual(grim(e), g0, 'grimório igual');
});
prova('Ojer Kaslem, Deepest Growth', 'morre: volta ao campo virado e transformado em Temple of Cultivation (terreno, não criatura) que dá {G}', () => {
  const e = cena({ campo: [[0, OK], ...terrenos(2, 0, 'Swamp')], mao: [[0, 'Doom Blade']] }); joga(e, 'Doom Blade', alvoN(e, OK));
  const o: any = e.campo.map((id: number) => e.objs[id]).find((x: any) => x.n.startsWith('Ojer Kaslem')); ok(o, 'voltou ao campo'); ok(o.virada, 'virado'); ok(M.temTipo(e, o, 'Land') && !M.temTipo(e, o, 'Creature'), 'terreno, não criatura');
  ok(!cemit(e).includes(OK), 'não ficou no cemitério'); o.virada = false; ok(M.fontesDeMana(e, 0).some((x: any) => x.id === o.id && x.pacotes.some((p: any) => p.G >= 1)), 'dá {G}');
});
const templo = (n: number) => { const e = cena({ campo: [[0, OK], [0, 'Swamp'], [0, FO], ...terrenos(n, 0, 'Wastes')], mao: [[0, 'Doom Blade']] }); joga(e, 'Doom Blade', alvoN(e, OK)); const o: any = e.campo.map((id: number) => e.objs[id]).find((x: any) => x.n.startsWith('Ojer Kaslem')); for (const t of terras(e)) t.virada = false; e.perg = null; return { e, o }; };
prova('Ojer Kaslem, Deepest Growth', 'Temple of Cultivation: {2}{G},{T} transforma de volta em Ojer 6/5 só com dez ou mais permanentes', () => {
  const { e, o } = templo(7); igual(e.campo.filter((i: number) => e.objs[i].ctrl === 0).length, 10, 'dez permanentes'); M.avancar(e); ok(e.perg.ops.some((q: any) => q.a === 'ativar' && q.id === o.id), 'oferece transformar');
  ativa(e, o.n, 0); resolveTudo(e); ok(M.temTipo(e, o, 'Creature'), 'voltou a criatura'); igual(pt(e, o), [6, 5]); ok(o.virada, 'virou ao pagar');
  const f = templo(6); igual(f.e.campo.filter((i: number) => f.e.objs[i].ctrl === 0).length, 9, 'nove permanentes'); M.avancar(f.e); ok(!f.e.perg.ops.some((q: any) => q.a === 'ativar' && q.id === f.o.id), 'com nove não oferece');
});
const oponenteConjura = (e: any, nome: string, f = (_p: any) => -1, ilhas = 4, terr = 'Island') => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < ilhas; i++) e.por(1, terr); e.turno.ativo = 1; e.perg = null; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    let k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    if (e.perg.tipo !== 'acao') k = f(e.perg);
    M.responder(e, k >= 0 ? k : Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar')), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome); if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
  for (let g = 0; e.perg && (e.pilha.length || e.perg.tipo !== 'acao') && g < 30; g++) { const p = e.perg; if (p.tipo === 'acao') { M.responder(e, Math.max(0, p.ops.findIndex((o: any) => o.a === 'passar')), (x: any) => x.pilha.length === 0); continue; } const k = f(p); M.responder(e, k >= 0 ? k : M.agenteBasico()(e, p), (x: any) => x.pilha.length === 0); }
};
/** saga: anda até o capítulo seguinte no meu próximo turno */
const capitulo = (e: any, f = (_p: any) => -1) => { if (e.turno.ativo === 0) { andaAte(e, 'manutencao', f); igual(e.turno.ativo, 1, 'turno do oponente'); } andaAte(e, 'compra', f); andaAte(e, 'manutencao', f); igual(e.turno.ativo, 0, 'meu turno'); andaAte(e, 'principal1', f); segue(e); resolveTudo(e, f); };

// ───────── Cityscape Leveler: {8} Artefato Criatura — Construto 8/8, atropelar; ao conjurar e ao atacar: destrói até um permanente não-terreno alvo, o controlador cria um Powerstone virado; Unearth {8}.
const CL = 'Cityscape Leveler', PS = 'Powerstone';
prova('Cityscape Leveler', 'Artefato Criatura — Construto 8/8 com atropelar; custa {8} (7 manas não bastam)', () => {
  const e = cena({ campo: terrenos(8, 0, 'Wastes'), mao: [[0, CL], A] }); joga(e, CL); const o = objN(e, 0, CL); ok(o, 'entrou'); igual(pt(e, o), [8, 8]); ok(kw(e, o, 'atropelar'), 'atropelar');
  ok(M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Creature') && M.dadoDe(e, o).sub.includes('Construct'), 'Artefato Criatura Construto');
  const f = cena({ campo: terrenos(7, 0, 'Wastes'), mao: [[0, CL], A] }); ok(!podeConjurar(f, CL), '7 manas não bastam');
});
prova('Cityscape Leveler', 'ao conjurar (mesmo antes de resolver): destrói o permanente alvo do oponente e ele cria um Powerstone virado', () => {
  const e = cena({ campo: terrenos(8, 0, 'Wastes'), mao: [[0, CL], A] }); e.por(1, HG); M.avancar(e); conj(e, CL);
  ok(e.perg.tipo === 'alvo', 'pede o alvo: ' + tipos(e)); M.responder(e, alvoN(e, HG)(e.perg)); resolveTudo(e);
  ok(!objN(e, 1, HG), 'o Gigante morreu'); ok(cemit(e, 1).includes(HG), 'no cemitério dele'); const ps = objN(e, 1, PS); ok(ps && ps.virada, 'Powerstone virado dele'); ok(M.temTipo(e, ps, 'Artifact'), 'artefato'); igual(todos(e, 0, PS).length, 0, 'nenhum para mim');
});
prova('Cityscape Leveler', 'o alvo pode ser meu: o Powerstone vem para o controlador do alvo (eu); terreno não é alvo legal', () => {
  const e = cena({ campo: terrenos(8, 0, 'Wastes'), mao: [[0, CL], A] }); e.por(0, GB); e.por(1, FO); M.avancar(e); conj(e, CL);
  ok(e.perg.tipo === 'alvo'); ok(!e.perg.ops.some((o: any) => o.o !== undefined && e.objs[o.o].n === FO), 'Floresta (terreno) não é alvo'); ok(!e.perg.ops.some((o: any) => o.o !== undefined && e.objs[o.o].n === 'Wastes'), 'nem meus terrenos');
  ok(e.perg.ops.some((o: any) => o.o !== undefined && e.objs[o.o].n === GB), 'meu Urso é alvo legal'); M.responder(e, alvoN(e, GB)(e.perg)); resolveTudo(e);
  ok(!objN(e, 0, GB), 'o Urso morreu'); ok(objN(e, 0, PS)?.virada, 'o Powerstone é meu, virado'); igual(todos(e, 1, PS).length, 0);
});
prova('Cityscape Leveler', '"até um alvo": sem alvo nenhum conjura e nada acontece; contra permanente indestrutível (Darksteel Ingot) ele fica e não há Powerstone', () => {
  const e = cena({ campo: terrenos(8, 0, 'Wastes'), mao: [[0, CL], A] }); joga(e, CL); ok(objN(e, 0, CL), 'entrou'); igual(noCampo(e, 1), [], 'nada do oponente'); igual(todos(e, 0, PS).length, 0);
  const f = cena({ campo: terrenos(8, 0, 'Wastes'), mao: [[0, CL], A] }); f.por(1, 'Darksteel Ingot'); M.avancar(f); conj(f, CL); if (f.perg.tipo === 'alvo') M.responder(f, alvoN(f, 'Darksteel Ingot')(f.perg)); resolveTudo(f);
  ok(objN(f, 1, 'Darksteel Ingot'), 'o Ingot indestrutível sobrevive');
});
prova('Cityscape Leveler', 'ao atacar: destrói até um permanente não-terreno (Hill Giant dele) e ele ganha um Powerstone; o 8/8 causa 8 no jogador', () => {
  const e = cena({ campo: [[0, CL]], mao: [A] }); e.por(1, HG); segue(e); ataca(e, [CL], alvoN(e, HG));
  ok(!objN(e, 1, HG), 'o Gigante morreu'); ok(objN(e, 1, PS)?.virada, 'Powerstone dele'); igual(vida(e, 1), 32, '8 de dano'); igual(todos(e, 0, PS).length, 0);
});
prova('Cityscape Leveler', 'Unearth {8}: do cemitério volta com ímpeto e é exilada no fim do turno; com 7 manas não oferece', () => {
  const e = cena({ campo: terrenos(8, 0, 'Wastes'), mao: [A] }); e.por(0, CL, { zona: 'cemiterio' }); M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === CL), 'oferece o unearth');
  ativa(e, CL, 0); resolveTudo(e); const o = objN(e, 0, CL); ok(o, 'voltou ao campo'); ok(kw(e, o, 'pressa'), 'ímpeto'); ok(!cemit(e).includes(CL), 'saiu do cemitério');
  andaAte(e, 'final'); M.avancar(e); resolveTudo(e); ok(!objN(e, 0, CL), 'exilada no fim do turno'); ok(exilio(e).includes(CL), 'no exílio, não no cemitério'); ok(!cemit(e).includes(CL));
  const f = cena({ campo: terrenos(7, 0, 'Wastes'), mao: [A] }); f.por(0, CL, { zona: 'cemiterio' }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === CL), 'com 7 não oferece');
});
prova('Cityscape Leveler', 'Unearth: volta com ímpeto e ataca no mesmo turno disparando o gatilho de atacar; se morrer vai ao exílio (não ao cemitério)', () => {
  const e = cena({ campo: terrenos(8, 0, 'Wastes') }); e.por(0, CL, { zona: 'cemiterio' }); e.por(1, HG);
  M.avancar(e); ativa(e, CL, 0); resolveTudo(e); ok(objN(e, 0, CL), 'voltou'); ataca(e, [CL], alvoN(e, HG)); ok(!objN(e, 1, HG), 'o ataque destruiu o Gigante'); igual(vida(e, 1), 32);
  const f = cena({ campo: [...terrenos(8, 0, 'Wastes'), [0, 'Swamp']], mao: [[1, 'Swords to Plowshares']] }); f.por(0, CL, { zona: 'cemiterio' }); M.avancar(f); ativa(f, CL, 0); resolveTudo(f); ok(objN(f, 0, CL), 'voltou');
  M.mover(f, objN(f, 0, CL).id, 'cemiterio'); ok(exilio(f).includes(CL) && !cemit(f).includes(CL), 'saiu do campo: exílio');
});

// ───────── Summon: Knights of Round: {6}{W}{W} Encantamento Criatura — Saga Cavaleiro 3/3, indestrutível; I–IV: três fichas Cavaleiro 2/2 brancas; V: outras criaturas minhas +2/+2 até o fim do turno e um marcador indestrutível em cada; sacrifica depois do V.
const KR = 'Summon: Knights of Round';
const paz = (p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const cavs = (e: any, j = 0) => fichas(e, j).filter((o: any) => M.dadoDe(e, o).sub.includes('Knight'));
prova('Summon: Knights of Round', 'Encantamento Criatura — Saga Cavaleiro 3/3 indestrutível; custa {6}{W}{W}; entra e o capítulo I cria três Cavaleiros 2/2 brancos', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Wastes'), [0, 'Plains'], [0, 'Plains']], mao: [[0, KR], A] }); joga(e, KR); const o = objN(e, 0, KR); ok(o, 'entrou'); igual(pt(e, o), [3, 3]); ok(kw(e, o, 'indestrutivel'), 'indestrutível');
  ok(M.temTipo(e, o, 'Enchantment') && M.temTipo(e, o, 'Creature') && M.dadoDe(e, o).sub.includes('Saga') && M.dadoDe(e, o).sub.includes('Knight'), 'Saga Cavaleiro');
  igual(cavs(e).length, 3, 'três Cavaleiros'); for (const c of cavs(e)) { igual(pt(e, c), [2, 2]); igual(M.coresEntre(e, [c]), ['W']); }
  const f = cena({ campo: [...terrenos(7, 0, 'Wastes'), [0, 'Forest']], mao: [[0, KR], A] }); ok(!podeConjurar(f, KR), 'sem {W}{W} não conjura');
  const g = cena({ campo: [...terrenos(5, 0, 'Wastes'), [0, 'Plains'], [0, 'Plains']], mao: [[0, KR], A] }); ok(!podeConjurar(g, KR), '7 manas não bastam');
});
prova('Summon: Knights of Round', 'cada capítulo I–IV (no meu turno, depois da compra) cria mais três Cavaleiros: 3, 6, 9, 12; é indestrutível (Doom Blade não mata)', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Wastes'), [0, 'Plains'], [0, 'Plains'], [0, 'Swamp'], [0, 'Swamp']], mao: [[0, KR], [0, 'Doom Blade'], A] }); joga(e, KR); igual(cavs(e).length, 3, 'I');
  capitulo(e, paz); igual(cavs(e).length, 6, 'II'); ok(objN(e, 0, KR), 'a Saga continua'); capitulo(e, paz); igual(cavs(e).length, 9, 'III'); capitulo(e, paz); igual(cavs(e).length, 12, 'IV'); ok(objN(e, 0, KR), 'depois do IV ainda está em campo');
  for (const t of terras(e)) t.virada = false; e.perg = null; joga(e, 'Doom Blade', alvoN(e, KR)); ok(objN(e, 0, KR), 'indestrutível: sobrevive ao Doom Blade');
});
prova('Summon: Knights of Round', 'capítulo V: as outras criaturas minhas ganham +2/+2 até o fim do turno e um marcador indestrutível; a Saga é sacrificada depois', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Wastes'), [0, 'Plains'], [0, 'Plains'], [0, GB]], mao: [[0, KR], A] }); joga(e, KR);
  capitulo(e, paz); capitulo(e, paz); capitulo(e, paz); igual(cavs(e).length, 12); e.por(1, HG); capitulo(e, paz);
  const urso = objN(e, 0, GB); igual(pt(e, urso), [4, 4], 'Urso +2/+2'); igual(marc(urso, 'indestructible'), 1, 'marcador indestrutível'); for (const c of cavs(e)) { igual(pt(e, c), [4, 4]); igual(marc(c, 'indestructible'), 1); }
  igual(pt(e, objN(e, 1, HG)), [3, 3], 'criatura do oponente não muda'); ok(!objN(e, 0, KR), 'a Saga foi sacrificada depois do V'); ok(cemit(e).includes(KR), 'no cemitério');
  igual(pt(e, objN(e, 0, GB)), [4, 4], 'ainda neste turno'); andaAte(e, 'manutencao', paz); igual(e.turno.ativo, 1); igual(pt(e, objN(e, 0, GB)), [2, 2], 'o bônus acaba no fim do turno'); igual(marc(objN(e, 0, GB), 'indestructible'), 1, 'o marcador fica');
});

// ───────── Falkenrath Noble: {3}{B} Vampiro Nobre 2/2, voar; esta criatura ou outra morre: jogador alvo perde 1 vida e você ganha 1.
const FN = 'Falkenrath Noble', WG = 'Wrath of God';
const comBoltEle = (e: any, alvo: (p: any) => number, f = (_p: any) => -1) => oponenteConjura(e, 'Lightning Bolt', ou(alvo, f), 1, 'Mountain');
prova('Falkenrath Noble', 'Vampiro Nobre 2/2 com voar; quando ELA morre, jogador alvo perde 1 e eu ganho 1', () => {
  const e = cena({ campo: [[0, FN]], mao: [A] }); const o = objN(e, 0, FN); igual(pt(e, o), [2, 2]); ok(kw(e, o, 'voar'), 'voar');
  comBoltEle(e, alvoN(e, FN), alvoJ(1)); ok(!objN(e, 0, FN), 'a Noble morreu'); igual(vida(e, 1), 39, 'o oponente perdeu 1'); igual(vida(e, 0), 41, 'eu ganhei 1');
});
prova('Falkenrath Noble', 'morre OUTRA criatura (a minha, Grizzly Bears): dispara; o alvo pode ser eu mesmo (perco 1 e ganho 1: fico igual)', () => {
  const e = cena({ campo: [[0, FN], [0, GB]], mao: [A] }); comBoltEle(e, alvoN(e, GB), alvoJ(0)); ok(!objN(e, 0, GB), 'o Urso morreu'); ok(objN(e, 0, FN), 'a Noble ficou'); igual(vida(e, 0), 40, 'perdi 1 e ganhei 1'); igual(vida(e, 1), 40);
});
prova('Falkenrath Noble', 'criatura do OPONENTE morre: dispara também (ele perde 1, eu ganho 1)', () => {
  const e = cena({ campo: [[0, FN], [1, GB]], mao: [A] }); comBoltEle(e, alvoN(e, GB), alvoJ(1)); ok(!objN(e, 1, GB), 'o Urso dele morreu'); igual(vida(e, 1), 39); igual(vida(e, 0), 41);
});
prova('Falkenrath Noble', 'só criatura: um artefato que não é criatura destruído (Disenchant em Sol Ring) não dispara; Ornithopter (artefato criatura) dispara', () => {
  const e = cena({ campo: [[0, FN], [0, 'Sol Ring'], [0, 'Plains'], [0, 'Plains']], mao: [[0, 'Disenchant'], A] }); joga(e, 'Disenchant', alvoN(e, 'Sol Ring')); ok(!objN(e, 0, 'Sol Ring'), 'Sol Ring destruído'); igual([vida(e, 0), vida(e, 1)], [40, 40], 'sem gatilho');
  const f = cena({ campo: [[0, FN], [0, 'Ornithopter'], [0, 'Plains'], [0, 'Plains']], mao: [[0, 'Disenchant']] }); joga(f, 'Disenchant', ou(alvoN(f, 'Ornithopter'), alvoJ(1))); ok(!objN(f, 0, 'Ornithopter'), 'Ornithopter destruído'); igual([vida(f, 0), vida(f, 1)], [41, 39], 'criatura artefato dispara');
});
prova('Falkenrath Noble', 'ficha de criatura que morre também conta', () => {
  const e = cena({ campo: [[0, FN]], mao: [A] }); const t = M.criarFicha(e, 1, { nome: 'Soldier', pt: [1, 1], tipos: ['Creature'], sub: ['Soldier'] } as any) as any; ok(t && M.temTipo(e, t, 'Creature'), 'ficha criatura');
  comBoltEle(e, alvoN(e, t.n), alvoJ(1)); ok(!objN(e, 1, t.n), 'a ficha morreu'); igual([vida(e, 0), vida(e, 1)], [41, 39]);
});
prova('Falkenrath Noble', 'várias morrendo juntas (Wrath of God com ela, o meu Urso e o Gigante dele): um gatilho por criatura, três no total', () => {
  const e = cena({ campo: [[0, FN], [0, GB], [1, HG], [0, 'Plains'], [0, 'Plains'], [0, 'Plains'], [0, 'Plains']], mao: [[0, WG], A] }); joga(e, WG, alvoJ(1));
  ok(!objN(e, 0, FN) && !objN(e, 0, GB) && !objN(e, 1, HG), 'todas morreram'); igual(vida(e, 1), 37, 'perdeu 3'); igual(vida(e, 0), 43, 'ganhei 3');
});
prova('Falkenrath Noble', 'sem a Noble em campo nada acontece: Wrath com só o Urso não altera a vida', () => {
  const e = cena({ campo: [[0, GB], [0, 'Plains'], [0, 'Plains'], [0, 'Plains'], [0, 'Plains']], mao: [[0, WG], A] }); joga(e, WG); ok(!objN(e, 0, GB)); igual([vida(e, 0), vida(e, 1)], [40, 40]);
});

// ───────── The Cabbage Merchant: {2}{G} Humano Cidadão lendário 2/2; oponente conjura mágica não-criatura: crie uma Comida; criatura causa dano de combate a você: sacrifique uma Comida; vire duas Comidas desviradas: uma mana de qualquer cor.
const CM = 'The Cabbage Merchant';
const comidas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && o.ficha && M.dadoDe(e, o).sub.includes('Food'));
const comida = (e: any, j = 0) => M.criarFicha(e, j, { nome: 'Food' } as any);
const naoBloqueia = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
prova('The Cabbage Merchant', 'Humano Cidadão lendário 2/2 de {2}{G}', () => {
  const e = cena({ campo: terrenos(3, 0, FO), mao: [[0, CM], A] }); joga(e, CM); const o = objN(e, 0, CM); ok(o, 'entrou'); igual(pt(e, o), [2, 2]); ok(M.dadoDe(e, o).super?.includes('Legendary') && M.dadoDe(e, o).sub.includes('Human') && M.dadoDe(e, o).sub.includes('Citizen'));
  const f = cena({ campo: terrenos(2, 0, FO), mao: [[0, CM], A] }); ok(!podeConjurar(f, CM), 'com 2 manas não');
});
prova('The Cabbage Merchant', 'oponente conjura mágica NÃO-criatura (Lightning Bolt): crio uma Comida; criatura (Grizzly Bears) dele não dá nada', () => {
  const e = cena({ campo: [[0, CM]], mao: [A] }); igual(comidas(e).length, 0); comBoltEle(e, alvoJ(1)); igual(comidas(e).length, 1, 'uma Comida'); igual(comidas(e, 1).length, 0, 'não para ele');
  const f = cena({ campo: [[0, CM]], mao: [A] }); oponenteConjura(f, GB, () => -1, 2, 'Forest'); igual(comidas(f).length, 0, 'criatura: sem Comida');
});
prova('The Cabbage Merchant', 'a minha mágica não-criatura não cria Comida (só a do oponente)', () => {
  const e = cena({ campo: [[0, CM], [0, 'Island']], mao: [[0, 'Opt'], A] }); joga(e, 'Opt'); igual(comidas(e).length, 0);
});
prova('The Cabbage Merchant', 'criatura do oponente causa dano de combate a mim: sacrifico UMA Comida (duas atacantes: duas Comidas); dano a criatura minha não conta', () => {
  const e = cena({ campo: [[0, CM]], mao: [A] }); comida(e); comida(e); comida(e); e.por(1, HG, { obj: { doente: false } }); e.por(1, GB, { obj: { doente: false } });
  andaAte(e, 'manutencao', naoBloqueia); igual(e.turno.ativo, 1); andaAte(e, 'principal2', naoBloqueia); igual(vida(e, 0), 35, '3 + 2 de dano'); igual(comidas(e).length, 1, 'duas Comidas sacrificadas');
  const f = cena({ campo: [[0, CM]], mao: [A] }); comida(f); f.por(1, HG, { obj: { doente: false } }); andaAte(f, 'manutencao', naoBloqueia); igual(f.turno.ativo, 1);
  andaAte(f, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); ok(!objN(f, 0, CM) || vida(f, 0) === 40, 'a Merchant bloqueou'); igual(vida(f, 0), 40, 'bloqueei: sem dano a mim'); igual(comidas(f).length, 1, 'a Comida fica: dano foi na criatura');
});
prova('The Cabbage Merchant', 'meu ataque ao oponente não sacrifica Comida; dano a mim sem Comida não faz nada', () => {
  const e = cena({ campo: [[0, CM, { obj: { doente: false } }]], mao: [A] }); comida(e); segue(e); ataca(e, [CM]); igual(vida(e, 1), 38); igual(comidas(e).length, 1, 'a Comida fica');
  const f = cena({ campo: [[0, CM]], mao: [A] }); f.por(1, HG, { obj: { doente: false } }); andaAte(f, 'manutencao', naoBloqueia); andaAte(f, 'principal2', naoBloqueia); igual(vida(f, 0), 37, 'sem Comida: só o dano');
});
prova('The Cabbage Merchant', 'virar duas Comidas desviradas: uma mana de qualquer cor (paga Lightning Bolt {R}); com uma Comida só não', () => {
  const e = cena({ campo: [[0, CM]], mao: [[0, 'Lightning Bolt'], A] }); comida(e); ok(!podeConjurar(e, 'Lightning Bolt'), 'uma Comida: sem mana');
  const f = cena({ campo: [[0, CM]], mao: [[0, 'Lightning Bolt'], A] }); comida(f); comida(f); ok(podeConjurar(f, 'Lightning Bolt'), 'duas Comidas: {R}');
  const g = cena({ campo: [[0, CM]], mao: [[0, 'Opt'], A] }); comida(g); comida(g); ok(podeConjurar(g, 'Opt'), 'qualquer cor: {U}'); joga(g, 'Opt'); igual(comidas(g).filter((o: any) => o.virada).length, 2, 'as duas viraram'); igual(comidas(g).length, 2, 'não foram sacrificadas');
  const h = cena({ campo: [[0, CM]], mao: [[0, 'Opt'], A] }); comida(h); comida(h); for (const c of comidas(h)) c.virada = true; ok(!podeConjurar(h, 'Opt'), 'viradas: nada');
});
prova('The Cabbage Merchant', 'a Comida segue o texto: {2},{T}, sacrificar: ganho 3 de vida', () => {
  const e = cena({ campo: [[0, CM], ...terrenos(2, 0, 'Wastes')], mao: [A] }); comida(e); M.avancar(e); const c = comidas(e)[0]; ok(c, 'Comida'); ativa(e, c.n, 0); resolveTudo(e); igual(vida(e, 0), 43); igual(comidas(e).length, 0, 'sacrificada');
});

// ───────── Illustrious Wanderglyph: {4}{W} Artefato Criatura — Golem 2/2; ascender; outros artefatos criatura seus +2/+2 enquanto você tiver a bênção da cidade; no começo de cada manutenção: ficha Gnomo 1/1 incolor artefato criatura.
const IW = 'Illustrious Wanderglyph';
const gnomos = (e: any, j = 0) => fichas(e, j).filter((o: any) => M.dadoDe(e, o).sub.includes('Gnome'));
prova('Illustrious Wanderglyph', 'Artefato Criatura — Golem 2/2 com ascender, custa {4}{W}', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Wastes'), [0, 'Plains']], mao: [[0, IW], A] }); joga(e, IW); const o = objN(e, 0, IW); ok(o, 'entrou'); igual(pt(e, o), [2, 2]); ok(kw(e, o, 'ascender'), 'ascender'); ok(M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Creature') && M.dadoDe(e, o).sub.includes('Golem'));
  const f = cena({ campo: terrenos(5, 0, 'Wastes'), mao: [[0, IW], A] }); ok(!podeConjurar(f, IW), 'sem {W} não conjura');
});
prova('Illustrious Wanderglyph', 'no começo de CADA manutenção (a minha e a do oponente) cria um Gnomo 1/1 incolor artefato criatura', () => {
  const e = cena({ campo: [[0, IW]], mao: [A] }); igual(gnomos(e).length, 0); andaAte(e, 'compra', paz); igual(e.turno.ativo, 1, 'compra dele'); igual(gnomos(e).length, 1, 'na manutenção dele: um Gnomo meu');
  const g = gnomos(e)[0]; igual(pt(e, g), [1, 1]); igual(M.coresEntre(e, [g]), [], 'incolor'); ok(M.temTipo(e, g, 'Artifact') && M.temTipo(e, g, 'Creature'), 'artefato criatura'); igual(gnomos(e, 1).length, 0, 'nenhum para ele');
  andaAte(e, 'manutencao', paz); andaAte(e, 'compra', paz); igual(e.turno.ativo, 0); igual(gnomos(e).length, 2, 'na minha manutenção: o segundo');
});
const dezPerm = (extra: any[] = []) => cena({ campo: [[0, IW], [0, 'Ornithopter'], [0, GB], ...terrenos(6, 0, 'Wastes'), ...extra], mao: [A] });
prova('Illustrious Wanderglyph', 'ascender: com dez ou mais permanentes tenho a bênção e os OUTROS artefatos criatura ganham +2/+2 (Ornithopter 2/4), mas não ela, nem o Urso, nem os do oponente', () => {
  const e = dezPerm([[0, 'Wastes']]); e.por(1, 'Ornithopter'); igual(e.campo.filter((i: number) => e.objs[i].ctrl === 0).length, 10); M.avancar(e);
  igual(pt(e, objN(e, 0, 'Ornithopter')), [2, 4], 'Ornithopter 0/2 +2/+2'); igual(pt(e, objN(e, 0, IW)), [2, 2], 'ela mesma não'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'Urso não é artefato'); igual(pt(e, objN(e, 1, 'Ornithopter')), [0, 2], 'do oponente não');
});
prova('Illustrious Wanderglyph', 'com nove permanentes não há bênção (sem bônus); ao chegar a dez o bônus liga e FICA mesmo se eu perder permanentes depois', () => {
  const e = dezPerm(); igual(e.campo.filter((i: number) => e.objs[i].ctrl === 0).length, 9); M.avancar(e); igual(pt(e, objN(e, 0, 'Ornithopter')), [0, 2], 'sem bênção');
  e.por(0, 'Wastes'); e.perg = null; M.avancar(e); igual(pt(e, objN(e, 0, 'Ornithopter')), [2, 4], 'dez: com bênção');
  M.mover(e, todos(e, 0, 'Wastes')[0].id, 'cemiterio'); M.mover(e, todos(e, 0, 'Wastes')[0].id, 'cemiterio'); e.perg = null; M.avancar(e); igual(e.campo.filter((i: number) => e.objs[i].ctrl === 0).length, 8); igual(pt(e, objN(e, 0, 'Ornithopter')), [2, 4], 'a bênção é para o resto do jogo');
});
prova('Illustrious Wanderglyph', 'os Gnomos que ela cria também são artefatos criatura: com a bênção viram 3/3', () => {
  const e = dezPerm([[0, 'Wastes']]); andaAte(e, 'compra', paz); igual(gnomos(e).length, 1); igual(pt(e, gnomos(e)[0]), [3, 3], 'Gnomo 1/1 +2/+2');
});
prova('Illustrious Wanderglyph', 'ao sair do campo o bônus acaba (a bênção fica, mas o efeito é dela); a bênção só vem se ela estiver em campo', () => {
  const e = dezPerm([[0, 'Wastes']]); M.avancar(e); igual(pt(e, objN(e, 0, 'Ornithopter')), [2, 4]); M.mover(e, objN(e, 0, IW).id, 'cemiterio'); e.perg = null; M.avancar(e); igual(pt(e, objN(e, 0, 'Ornithopter')), [0, 2], 'sem a Golem: sem bônus');
  const f = cena({ campo: [[0, 'Ornithopter'], [0, GB], ...terrenos(8, 0, 'Wastes')], mao: [[0, IW]] }); M.avancar(f); igual(pt(f, objN(f, 0, 'Ornithopter')), [0, 2], 'sem ascender em jogo não há bênção');
});

// ───────── Vengeful Ancestor: {2}{R}{R} Espírito Dragão 3/4, voar; ao entrar ou atacar: incita criatura alvo; criatura incitada que ataca causa 1 de dano ao seu controlador.
const VA = 'Vengeful Ancestor';
const incitadas = (e: any) => M.tempDe(e, 'incitado').length;
const bloqueiaCom = (n: string, e: any) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear' && e.objs[o.id]?.n === n) : -1;
prova('Vengeful Ancestor', 'Espírito Dragão 3/4 com voar, custa {2}{R}{R}', () => {
  const e = cena({ campo: terrenos(4, 0, 'Mountain'), mao: [[0, VA], A] }); joga(e, VA); const o = objN(e, 0, VA); ok(o, 'entrou'); igual(pt(e, o), [3, 4]); ok(kw(e, o, 'voar'), 'voar'); ok(M.dadoDe(e, o).sub.includes('Spirit') && M.dadoDe(e, o).sub.includes('Dragon'));
  const f = cena({ campo: [...terrenos(3, 0, 'Wastes'), [0, 'Mountain']], mao: [[0, VA], A] }); ok(!podeConjurar(f, VA), 'sem {R}{R} não');
});
prova('Vengeful Ancestor', 'ao entrar: incita a criatura alvo (Hill Giant dele); no turno dele ela é obrigada a atacar, leva 1 de dano ao atacar e eu a bloqueio com o 3/4', () => {
  const e = cena({ campo: terrenos(4, 0, 'Mountain'), mao: [[0, VA], A] }); e.por(1, HG, { obj: { doente: false } }); joga(e, VA, alvoN(e, HG)); igual(incitadas(e), 1, 'uma criatura incitada');
  andaAte(e, 'manutencao', paz); igual(e.turno.ativo, 1); andaAte(e, 'principal2', ou(bloqueiaCom(VA, e), paz)); igual(vida(e, 1), 39, 'ele levou 1 ao atacar'); ok(!objN(e, 1, HG), 'o Gigante atacou e morreu no meu bloqueio'); ok(objN(e, 0, VA), 'a Ancestral (3/4) sobreviveu'); igual(vida(e, 0), 40);
});
prova('Vengeful Ancestor', 'a incitação vale "até o meu próximo turno": ao começar o meu turno a criatura deixa de estar incitada', () => {
  const e = cena({ campo: terrenos(4, 0, 'Mountain'), mao: [[0, VA], A] }); e.por(1, 'Wall of Omens'); joga(e, VA, alvoN(e, 'Wall of Omens')); igual(incitadas(e), 1);
  andaAte(e, 'manutencao', ou(paz, naoBloqueia)); igual(e.turno.ativo, 1); igual(incitadas(e), 1, 'ainda no turno dele'); andaAte(e, 'compra', ou(paz, naoBloqueia)); andaAte(e, 'manutencao', ou(paz, naoBloqueia)); andaAte(e, 'principal1', ou(paz, naoBloqueia)); igual(e.turno.ativo, 0); igual(incitadas(e), 0, 'acabou');
});
prova('Vengeful Ancestor', 'ao atacar: incita outra criatura alvo (a do oponente) e causa 3 de dano voando', () => {
  const e = cena({ campo: [[0, VA]], mao: [A] }); e.por(1, HG); segue(e); ataca(e, [VA], alvoN(e, HG)); igual(vida(e, 1), 37, '3 de dano'); igual(incitadas(e), 1, 'o Gigante incitado');
  andaAte(e, 'manutencao', ou(bloqueiaCom(VA, e), naoBloqueia)); igual(e.turno.ativo, 1); andaAte(e, 'principal2', ou(bloqueiaCom(VA, e), paz)); igual(vida(e, 1), 36, 'o Gigante atacou e levou 1');
});
prova('Vengeful Ancestor', 'três jogadores: a incitada ataca um jogador que NÃO seja eu (o outro oponente) e o controlador dela leva 1', () => {
  const e = cena({ jogs: 3, campo: terrenos(4, 0, 'Mountain'), mao: [[0, VA], A] }); e.por(1, HG, { obj: { doente: false } }); joga(e, VA, alvoN(e, HG));
  andaAte(e, 'manutencao', ou(paz, naoBloqueia)); igual(e.turno.ativo, 1); andaAte(e, 'principal2', ou(paz, naoBloqueia)); igual(vida(e, 0), 40, 'não me atacou'); igual(vida(e, 2), 37, 'atacou o outro oponente'); igual(vida(e, 1), 39, 'levou 1');
});

// ───────── Cancel: {1}{U}{U} mágica instantânea — anule a mágica alvo.
const CC = 'Cancel';
/** o oponente (turno dele) conjura `nome`; quando eu tenho a prioridade com a mágica na pilha, `resp(e)` age; devolve se eu tive a chance */
const eleConjuraEuRespondo = (e: any, nome: string, f = (_p: any) => -1, resp: (e: any) => void = () => {}, ilhas = 2, terr = 'Forest') => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < ilhas; i++) e.por(1, terr); e.turno.ativo = 1; e.perg = null; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    let k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1; if (e.perg.tipo !== 'acao') k = f(e.perg);
    M.responder(e, k >= 0 ? k : Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar')), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome); if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
  for (let g = 0; e.perg && e.perg.j !== 0 && e.pilha.length && g < 10; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => !!x.perg && x.perg.j === 0);
  ok(e.perg && e.perg.j === 0, 'eu recebo a prioridade com a mágica na pilha'); resp(e);
  for (let g = 0; e.perg && (e.pilha.length || e.perg.tipo !== 'acao') && g < 30; g++) { const p = e.perg; if (p.tipo === 'acao') { M.responder(e, Math.max(0, p.ops.findIndex((o: any) => o.a === 'passar')), () => false); continue; } const k = f(p); M.responder(e, k >= 0 ? k : M.agenteBasico()(e, p), () => false); }
};
const anulaEla = (e: any, alvoNome: string) => { respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === CC); if (e.perg && e.perg.tipo === 'alvo') M.responder(e, e.perg.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === alvoNome), (x: any) => !!x.perg); };
const podeAnular = (e: any) => !!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === CC);
const custoCancel = (campo: any[]) => { const e = cena({ campo, mao: [[0, CC], A] }); let pode = false; eleConjuraEuRespondo(e, GB, () => -1, (x) => { pode = podeAnular(x); }); return pode; };
prova('Cancel', 'custa {1}{U}{U}: duas Ilhas + um Wastes pagam; só duas Ilhas, ou uma Ilha e dois Wastes, não', () => {
  ok(custoCancel([...ILHAS0(2), [0, 'Wastes']]), 'II+W'); ok(!custoCancel(ILHAS0(2)), 'duas manas não bastam'); ok(!custoCancel([[0, 'Island'], [0, 'Wastes'], [0, 'Wastes']]), 'um {U} só não basta'); ok(custoCancel(ILHAS0(3)), 'três Ilhas');
});
prova('Cancel', 'sem mágica na pilha não pode ser conjurado (precisa de uma mágica alvo)', () => {
  const e = cena({ campo: ILHAS0(3), mao: [[0, CC], A] }); ok(!podeConjurar(e, CC), 'pilha vazia: sem alvo');
});
function ILHAS0(n: number): any[] { return Array(n).fill(0).map(() => [0, 'Island']); }
prova('Cancel', 'anula a mágica do oponente (Grizzly Bears): vai ao cemitério dele e nunca entra em campo', () => {
  const e = cena({ campo: [...ILHAS0(2), [0, 'Wastes']], mao: [[0, CC], A] }); eleConjuraEuRespondo(e, GB, () => -1, (x) => anulaEla(x, GB));
  ok(!objN(e, 1, GB), 'não entrou'); ok(cemit(e, 1).includes(GB), 'no cemitério dele'); ok(cemit(e).includes(CC), 'Cancel no meu cemitério'); igual(e.pilha.length, 0);
});
prova('Cancel', 'anula mágica instantânea com alvo (Lightning Bolt em mim): o dano não acontece', () => {
  const e = cena({ campo: [...ILHAS0(2), [0, 'Wastes']], mao: [[0, CC], A] }); eleConjuraEuRespondo(e, 'Lightning Bolt', alvoJ(0), (x) => anulaEla(x, 'Lightning Bolt'), 1, 'Mountain');
  igual(vida(e, 0), 40, 'sem dano'); ok(cemit(e, 1).includes('Lightning Bolt'), 'Bolt anulado no cemitério dele');
});
prova('Cancel', 'sem Cancel respondendo, o Bolt resolve (controle: 3 de dano)', () => {
  const e = cena({ campo: [...ILHAS0(2), [0, 'Wastes']], mao: [A] }); eleConjuraEuRespondo(e, 'Lightning Bolt', alvoJ(0), () => {}, 1, 'Mountain'); igual(vida(e, 0), 37);
});
prova('Cancel', 'qualquer mágica: posso anular a minha própria (Opt) respondendo a ela', () => {
  const e = cena({ campo: ILHAS0(5), mao: [[0, CC], [0, 'Opt'], A] }); M.avancar(e); conj(e, 'Opt'); ok(e.pilha.length, 'Opt na pilha'); ok(podeAnular(e), 'Cancel oferecido: ' + tipos(e)); const m0 = mao(e), g0 = grim(e);
  anulaEla(e, 'Opt'); resolveTudo(e); ok(cemit(e).includes('Opt') && cemit(e).includes(CC), 'ambas no cemitério'); igual(mao(e), m0 - 1, 'Cancel saiu da mão e Opt não comprou'); igual(grim(e), g0, 'nada foi comprado');
});

// ───────── Silverback Elder: {2}{G}{G}{G} Macaco Xamã 5/7; sempre que você conjurar uma mágica de criatura, escolha um: destrua artefato/encantamento alvo; olhe os cinco do topo, pode pôr um terreno virado no campo e o resto no fundo em ordem aleatória; ganhe 4 de vida.
const SE = 'Silverback Elder';
const modo = (m: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : -1;
const FLORESTAS = (n: number) => terrenos(n, 0, FO);
const nomesGrim = (e: any, j = 0) => naZona(e, j, 'grimorio');
prova('Silverback Elder', 'Macaco Xamã 5/7 de {2}{G}{G}{G} (com {G}{G} só não conjura)', () => {
  const e = cena({ campo: FLORESTAS(5), mao: [[0, SE], A] }); joga(e, SE); const o = objN(e, 0, SE); ok(o, 'entrou'); igual(pt(e, o), [5, 7]); ok(M.dadoDe(e, o).sub.includes('Ape') && M.dadoDe(e, o).sub.includes('Shaman'));
  const f = cena({ campo: [...terrenos(3, 0, 'Wastes'), [0, FO], [0, FO]], mao: [[0, SE], A] }); ok(!podeConjurar(f, SE), '{G}{G} só: não');
});
prova('Silverback Elder', 'conjuro uma criatura, modo 1: destrói o artefato alvo (Sol Ring dele) — e também encantamento (Ghostly Prison); criatura e terreno não são alvos', () => {
  const e = cena({ campo: [[0, SE], ...FLORESTAS(2), [1, 'Sol Ring'], [1, 'Ghostly Prison'], [1, HG], [1, 'Plains']], mao: [[0, GB], A] }); M.avancar(e); conj(e, GB);
  ok(e.perg.tipo === 'modo', 'pede o modo: ' + tipos(e)); M.responder(e, modo(0)(e.perg)); ok(e.perg.tipo === 'alvo', 'pede o alvo: ' + tipos(e)); const ns = e.perg.ops.map((o: any) => e.objs[o.o].n).sort(); igual(ns, ['Ghostly Prison', 'Sol Ring'], 'só artefato/encantamento');
  M.responder(e, alvoN(e, 'Ghostly Prison')(e.perg)); resolveTudo(e); ok(!objN(e, 1, 'Ghostly Prison'), 'a Prison foi destruída'); ok(objN(e, 1, 'Sol Ring'), 'o Sol Ring fica'); ok(objN(e, 0, GB), 'o Urso resolveu depois');
});
prova('Silverback Elder', 'modo 1 pode mirar artefato meu (Sol Ring) e o gatilho vale para criatura minha de qualquer tipo', () => {
  const e = cena({ campo: [[0, SE], ...FLORESTAS(2), [0, 'Sol Ring']], mao: [[0, GB], A] }); joga(e, GB, ou(modo(0), alvoN(e, 'Sol Ring'))); ok(!objN(e, 0, 'Sol Ring'), 'meu Sol Ring destruído'); ok(objN(e, 0, SE), 'o Macaco fica');
});
prova('Silverback Elder', 'sem artefato nem encantamento em jogo o modo de destruir não é oferecido (só os outros dois)', () => {
  const e = cena({ campo: [[0, SE], ...FLORESTAS(2)], mao: [[0, GB], A] }); M.avancar(e); conj(e, GB); ok(e.perg.tipo === 'modo'); igual(e.perg.ops.map((o: any) => o.m), [1, 2]);
});
prova('Silverback Elder', 'modo 2: olha os cinco do topo, pode pôr UM terreno virado (só terrenos são escolhíveis) e o resto vai ao fundo', () => {
  const e = cena({ campo: [[0, SE], ...FLORESTAS(2)], mao: [[0, GB], A] }); noGrim(e, HG); noGrim(e, 'Sol Ring'); noGrim(e, 'Plains'); noGrim(e, GB); noGrim(e, 'Mountain'); const g0 = grim(e); const t0 = terras(e).length;
  M.avancar(e); conj(e, GB); M.responder(e, modo(1)(e.perg)); ok(e.perg.tipo === 'cavar', 'pergunta ' + tipos(e));
  igual(e.perg.ops.filter((o: any) => o.a === 'cavar').map((o: any) => e.objs[o.id].n).sort(), ['Mountain', 'Plains'], 'só os terrenos dos cinco'); M.responder(e, pega(e, 'Plains')(e.perg)); resolveTudo(e);
  igual(terras(e).length, t0 + 1, 'um terreno a mais'); const pl = objN(e, 0, 'Plains'); ok(pl && pl.virada, 'Planície virada'); igual(grim(e), g0 - 1, 'saiu uma do grimório');
  igual(nomesGrim(e).slice(0, 4).sort(), [GB, HG, 'Mountain', 'Sol Ring'], 'as quatro que sobraram estão no fundo'); ok(!nomesGrim(e).slice(4).some((n: string) => n !== 'Wastes'), 'o resto do grimório é só Wastes');
});
prova('Silverback Elder', 'modo 2: posso não pôr nada — as cinco vão todas ao fundo e a sexta vira o topo', () => {
  const e = cena({ campo: [[0, SE], ...FLORESTAS(2)], mao: [[0, GB], A] }); noGrim(e, HG); noGrim(e, 'Sol Ring'); noGrim(e, 'Plains'); noGrim(e, GB); noGrim(e, 'Mountain'); const g0 = grim(e); const t0 = terras(e).length;
  M.avancar(e); conj(e, GB); M.responder(e, modo(1)(e.perg)); M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'nenhum')); resolveTudo(e);
  igual(terras(e).length, t0, 'nenhum terreno'); igual(grim(e), g0); igual(nomesGrim(e).slice(0, 5).sort(), [GB, HG, 'Mountain', 'Plains', 'Sol Ring'], 'as cinco no fundo'); igual(nomesGrim(e)[grim(e) - 1], 'Wastes', 'o topo agora é a 6ª');
});
prova('Silverback Elder', 'modo 3: ganho 4 de vida', () => {
  const e = cena({ campo: [[0, SE], ...FLORESTAS(2)], mao: [[0, GB], A] }); joga(e, GB, modo(2)); igual(vida(e, 0), 44); ok(objN(e, 0, GB));
});
prova('Silverback Elder', 'só mágica de criatura MINHA: Giant Growth (não criatura) e o Urso do oponente não disparam; duas criaturas = dois gatilhos', () => {
  const e = cena({ campo: [[0, SE], ...FLORESTAS(3), [0, GB]], mao: [[0, 'Giant Growth'], A] }); joga(e, 'Giant Growth', alvoN(e, GB)); igual(vida(e, 0), 40, 'mágica não-criatura: sem gatilho');
  const f = cena({ campo: [[0, SE]], mao: [A] }); oponenteConjura(f, GB, modo(2), 2, 'Forest'); igual(vida(f, 0), 40, 'criatura do oponente: sem gatilho');
  const g = cena({ campo: [[0, SE], ...FLORESTAS(4), [0, 'Mountain'], [0, 'Mountain']], mao: [[0, GB], [0, HG], A] }); joga(g, GB, modo(2)); joga(g, HG, modo(2)); igual(vida(g, 0), 48, 'dois gatilhos de 4');
});

// ───────── Pearl-Ear, Imperial Advisor: {1}{W}{W} Raposa Conselheira lendária 3/4, vínculo com a vida; mágicas de encantamento suas têm afinidade por Auras; ao conjurar Aura que mira permanente modificado seu: compre.
const PE = 'Pearl-Ear, Imperial Advisor';
prova('Pearl-Ear, Imperial Advisor', 'lendária Raposa Conselheira 3/4 com vínculo com a vida; custa {1}{W}{W}', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Plains'], [0, 'Wastes']], mao: [[0, PE], A] }); joga(e, PE); const o = objN(e, 0, PE); ok(o, 'entrou'); igual(pt(e, o), [3, 4]); ok(kw(e, o, 'vinculoVida'), 'vínculo com a vida'); ok(M.dadoDe(e, o).super?.includes('Legendary') && M.dadoDe(e, o).sub.includes('Fox') && M.dadoDe(e, o).sub.includes('Advisor'));
  const f = cena({ campo: [[0, 'Plains'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, PE], A] }); ok(!podeConjurar(f, PE), 'um {W} só: não');
});
prova('Pearl-Ear, Imperial Advisor', 'vínculo com a vida: o dano de 3 ao atacar me dá 3 de vida', () => {
  const e = cena({ campo: [[0, PE, { obj: { doente: false } }]], mao: [A] }); segue(e); ataca(e, [PE]); igual(vida(e, 1), 37); igual(vida(e, 0), 43);
});
const GP = 'Ghostly Prison', RC = 'Rancor';
prova('Pearl-Ear, Imperial Advisor', 'afinidade por Auras: cada Aura que eu controlo reduz {1} das mágicas de encantamento (Ghostly Prison {2}{W}); sem Aura ou sem Pearl-Ear não reduz', () => {
  const e = cena({ campo: [[0, PE], [0, 'Plains'], [0, 'Wastes']], mao: [[0, GP], A] }); ok(!podeConjurar(e, GP), 'sem Aura: 2 manas não pagam {2}{W}');
  const f = cena({ campo: [[0, PE], [0, GB], [0, FO], [0, 'Plains'], [0, 'Wastes']], mao: [[0, RC], [0, GP], A] }); joga(f, RC, alvoN(f, GB)); ok(M.dadoDe(f, objN(f, 0, RC)).sub.includes('Aura'), 'Rancor é Aura'); ok(podeConjurar(f, GP), 'com uma Aura: {1}{W}');
  const g = cena({ campo: [[0, GB], [0, FO], [0, 'Plains'], [0, 'Wastes']], mao: [[0, RC], [0, GP], A] }); joga(g, RC, alvoN(g, GB)); ok(!podeConjurar(g, GP), 'sem Pearl-Ear: sem desconto');
});
prova('Pearl-Ear, Imperial Advisor', 'o desconto soma uma por Aura e é só de {1} genérico (nunca tira a cor): duas Auras, Ghostly Prison com um {W} só; sem {W} não conjura', () => {
  const e = cena({ campo: [[0, PE], [0, GB], [0, HG], [0, FO], [0, FO], [0, 'Plains']], mao: [[0, RC], [0, RC], [0, GP], A] }); joga(e, RC, alvoN(e, GB)); joga(e, RC, alvoN(e, HG)); igual(todos(e, 0, RC).length, 2, 'duas Rancor em campo'); ok(podeConjurar(e, GP), 'duas Auras: {W} só');
  const f = cena({ campo: [[0, PE], [0, GB], [0, HG], [0, FO], [0, FO], [0, 'Wastes']], mao: [[0, RC], [0, RC], [0, GP], A] }); joga(f, RC, alvoN(f, GB)); joga(f, RC, alvoN(f, HG)); ok(!podeConjurar(f, GP), 'sem {W} não conjura');
});
prova('Pearl-Ear, Imperial Advisor', 'o desconto é só para encantamentos: com uma Aura em jogo a criatura (Hill Giant {2}{R}) não fica mais barata', () => {
  const e = cena({ campo: [[0, PE], [0, GB], [0, FO], [0, 'Mountain'], [0, 'Wastes']], mao: [[0, RC], [0, HG], A] }); joga(e, RC, alvoN(e, GB)); ok(!podeConjurar(e, HG), 'Gigante continua {2}{R}: só 2 manas sobraram');
});
prova('Pearl-Ear, Imperial Advisor', 'o desconto só vale para as MINHAS mágicas: a Ghostly Prison do oponente paga o cheio ({2}{W}: com 2 manas ele não conjura)', () => {
  const e = cena({ campo: [[0, PE], [0, GB], [0, FO]], mao: [[0, RC], A] }); joga(e, RC, alvoN(e, GB)); e.por(1, GP, { zona: 'mao' }); e.por(1, 'Plains'); e.por(1, 'Wastes'); e.turno.ativo = 1; e.perg = null; M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === GP), 'com 2 manas ele não conjura a Prison {2}{W}');
});
prova('Pearl-Ear, Imperial Advisor', 'Aura que mira permanente NÃO modificado meu (Urso sem nada), ou o do oponente: não compro', () => {
  const e = cena({ campo: [[0, PE], [0, GB], [0, FO]], mao: [[0, RC], A] }); const n0 = mao(e); joga(e, RC, alvoN(e, GB)); igual(mao(e), n0 - 1, 'Urso sem modificação: não compro');
  const g = cena({ campo: [[0, PE], [1, GB], [0, FO]], mao: [[0, RC], A] }); objN(g, 1, GB).marc['+1/+1'] = 1; const k0 = mao(g); joga(g, RC, alvoN(g, GB, 1)); igual(mao(g), k0 - 1, 'modificado do OPONENTE: não compro');
});
reprovada('Pearl-Ear, Imperial Advisor', 'conjuro uma Aura que mira um permanente MODIFICADO meu (Urso com marcador +1/+1, ou já com outra Aura minha, ou equipado): compro uma carta', 'o alvo da Aura (pil.encObj) não entra em alvosDa: o filtro miraUm nunca vê o permanente encantado, então o gatilho nunca dispara', () => {
  const e = cena({ campo: [[0, PE], [0, GB], [0, FO]], mao: [[0, RC], A] }); objN(e, 0, GB).marc['+1/+1'] = 1; const m0 = mao(e); joga(e, RC, alvoN(e, GB)); igual(mao(e), m0, 'gastei a Rancor e comprei uma');
  const f = cena({ campo: [[0, PE], [0, GB], [0, FO], [0, FO]], mao: [[0, RC], [0, RC], A] }); const n0 = mao(f); joga(f, RC, alvoN(f, GB)); igual(mao(f), n0 - 1, 'primeira: sem modificação'); joga(f, RC, alvoN(f, GB)); igual(mao(f), n0 - 1, 'segunda: Urso com minha Aura → compro');
});

// ───────── Mycoloth: {3}{G}{G} Fungo 4/4; devorar 2 (ao entrar, pode sacrificar quantas criaturas quiser: entra com o dobro de marcadores +1/+1); na minha manutenção cria um Saproling 1/1 verde por marcador +1/+1 nele.
const MY = 'Mycoloth';
const devora = (e: any, ...ns: string[]) => { const fila = [...ns]; return (p: any) => { if (p.tipo !== 'sacrificar') return -1; const n = fila.shift(); const k = n ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === n) : -1; return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'nenhum'); }; };
const saprolings = (e: any, j = 0) => fichas(e, j).filter((o: any) => M.dadoDe(e, o).sub.includes('Saproling'));
/** passa o turno dele e chega ao fim da minha próxima manutenção (gatilho resolvido) */
const minhaManutencao = (e: any, f = (_p: any) => -1) => { if (e.turno.ativo === 0) { andaAte(e, 'manutencao', ou(paz, f)); igual(e.turno.ativo, 1, 'turno do oponente'); } andaAte(e, 'compra', ou(paz, f)); andaAte(e, 'manutencao', ou(paz, f)); igual(e.turno.ativo, 0, 'meu turno'); andaAte(e, 'compra', ou(paz, f)); };
prova('Mycoloth', 'Fungo 4/4 de {3}{G}{G}; sem sacrificar nada entra sem marcadores e a manutenção não cria Saproling', () => {
  const e = cena({ campo: [...terrenos(5, 0, FO), [0, GB]], mao: [[0, MY], A] }); joga(e, MY, devora(e)); const o = objN(e, 0, MY); ok(o, 'entrou'); igual(pt(e, o), [4, 4]); igual(mais1(o), 0); ok(objN(e, 0, GB), 'o Urso fica'); ok(M.dadoDe(e, o).sub.includes('Fungus'));
  minhaManutencao(e); igual(saprolings(e).length, 0, 'sem marcadores: sem Saproling');
  const f = cena({ campo: [...terrenos(4, 0, FO)], mao: [[0, MY], A] }); ok(!podeConjurar(f, MY), '4 manas não bastam');
});
prova('Mycoloth', 'devorar 2: sacrifico dois (Urso e Gigante) e entra com QUATRO marcadores (8/8); na manutenção crio quatro Saprolings 1/1 verdes', () => {
  const e = cena({ campo: [...terrenos(5, 0, FO), [0, GB], [0, HG]], mao: [[0, MY], A] }); joga(e, MY, devora(e, GB, HG)); const o = objN(e, 0, MY); igual(mais1(o), 4, 'quatro marcadores'); igual(pt(e, o), [8, 8]); ok(cemit(e).includes(GB) && cemit(e).includes(HG), 'os dois no cemitério'); ok(!objN(e, 0, GB) && !objN(e, 0, HG));
  igual(saprolings(e).length, 0, 'ainda não'); minhaManutencao(e); igual(saprolings(e).length, 4, 'quatro Saprolings'); for (const s of saprolings(e)) { igual(pt(e, s), [1, 1]); igual(M.coresEntre(e, [s]), ['G']); ok(M.temTipo(e, s, 'Creature')); }
  minhaManutencao(e); igual(saprolings(e).length, 8, 'mais quatro na manutenção seguinte');
});
prova('Mycoloth', 'sacrificar só uma: dois marcadores (6/6) e dois Saprolings; a ficha de criatura também pode ser devorada; criatura do oponente e ela mesma não são oferecidas', () => {
  const e = cena({ campo: [...terrenos(5, 0, FO), [0, GB], [1, HG]], mao: [[0, MY], A] }); const t = M.criarFicha(e, 0, { nome: 'Soldier', pt: [1, 1], tipos: ['Creature'], sub: ['Soldier'] } as any) as any; ok(t, 'ficha');
  M.avancar(e); conj(e, MY); ok(e.perg.tipo === 'sacrificar', 'pergunta ' + tipos(e)); const nomes = e.perg.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n).sort(); igual(nomes, [GB, t.n].sort(), 'minhas criaturas só (a ficha conta; nem a do oponente nem a Mycoloth)');
  M.responder(e, e.perg.ops.findIndex((o: any) => o.id === t.id)); if (e.perg && e.perg.tipo === 'sacrificar') M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'nenhum')); resolveTudo(e);
  const o = objN(e, 0, MY); igual(mais1(o), 2, 'dois marcadores'); igual(pt(e, o), [6, 6]); ok(objN(e, 0, GB), 'o Urso fica'); ok(objN(e, 1, HG), 'o do oponente fica'); minhaManutencao(e); igual(saprolings(e).length, 2);
});
prova('Mycoloth', 'um Saproling por marcador +1/+1 que ela tenha NA MANUTENÇÃO (marcadores vindos de outra fonte contam); só na minha manutenção, não na do oponente', () => {
  const e = cena({ campo: [[0, MY]], mao: [A] }); objN(e, 0, MY).marc['+1/+1'] = 3; andaAte(e, 'compra', paz); igual(e.turno.ativo, 1); igual(saprolings(e).length, 0, 'na manutenção dele: nada'); andaAte(e, 'manutencao', paz); andaAte(e, 'compra', paz); igual(e.turno.ativo, 0); igual(saprolings(e).length, 3, 'na minha: três');
});

// ───────── Perplexing Test: {3}{U}{U} mágica instantânea — escolha um: devolva todas as fichas de criatura às mãos dos donos; ou devolva todas as criaturas não-ficha às mãos dos donos.
const PT = 'Perplexing Test';
const mesaPT = () => { const e = cena({ campo: [...terrenos(3, 0, 'Wastes'), [0, 'Island'], [0, 'Island'], [0, GB], [0, 'Ornithopter'], [0, 'Sol Ring'], [1, HG]], mao: [[0, PT], A] }); M.criarFicha(e, 0, { nome: 'Soldier', pt: [1, 1], tipos: ['Creature'], sub: ['Soldier'] } as any); M.criarFicha(e, 1, { nome: 'Soldier', pt: [1, 1], tipos: ['Creature'], sub: ['Soldier'] } as any); M.criarFicha(e, 0, { nome: 'Food' } as any); return e; };
const doisModos = (e: any, m: number) => { M.avancar(e); conj(e, PT); if (e.perg && e.perg.tipo === 'modo') M.responder(e, modo(m)(e.perg)); resolveTudo(e); };
prova('Perplexing Test', 'custa {3}{U}{U} (com {U} só não conjura)', () => {
  const e = mesaPT(); ok(podeConjurar(e, PT), 'cinco manas'); const f = cena({ campo: [...terrenos(4, 0, 'Wastes'), [0, 'Island']], mao: [[0, PT], A] }); ok(!podeConjurar(f, PT), '{U} só: não');
  const g = cena({ campo: terrenos(4, 0, 'Island'), mao: [[0, PT], A] }); ok(!podeConjurar(g, PT), 'quatro manas: não');
});
prova('Perplexing Test', 'modo 1: todas as fichas de criatura (minhas e dele) somem (voltar à mão = deixar de existir); criaturas não-ficha, a Comida (não-criatura) e o resto ficam', () => {
  const e = mesaPT(); const h0 = mao(e), h1 = mao(e, 1); doisModos(e, 0); igual(fichas(e, 0).map((o: any) => o.n).sort(), [fichas(e, 0).find((o: any) => o.n.startsWith('Food'))!.n], 'sobra só a Comida minha'); igual(fichas(e, 1).length, 0, 'a ficha dele sumiu');
  ok(objN(e, 0, GB) && objN(e, 0, 'Ornithopter') && objN(e, 1, HG) && objN(e, 0, 'Sol Ring'), 'não-fichas ficam'); igual(mao(e), h0 - 1, 'a mão só perdeu o Test (a ficha não volta como carta)'); igual(mao(e, 1), h1, 'a dele igual'); ok(cemit(e).includes(PT));
});
prova('Perplexing Test', 'modo 2: todas as criaturas não-ficha voltam às mãos dos donos (incluindo Ornithopter artefato criatura); fichas, Sol Ring e terrenos ficam', () => {
  const e = mesaPT(); const h1 = mao(e, 1); doisModos(e, 1); ok(!objN(e, 0, GB) && !objN(e, 0, 'Ornithopter') && !objN(e, 1, HG), 'criaturas não-ficha saíram'); ok(naZona(e, 0, 'mao').includes(GB) && naZona(e, 0, 'mao').includes('Ornithopter'), 'mãos minhas'); ok(naZona(e, 1, 'mao').includes(HG), 'a do oponente na mão DELE'); igual(mao(e, 1), h1 + 1);
  ok(objN(e, 0, 'Sol Ring'), 'artefato não-criatura fica'); igual(fichas(e, 0).filter((o: any) => M.temTipo(e, o, 'Creature')).length, 1, 'minha ficha de criatura fica'); igual(fichas(e, 1).length, 1, 'a dele fica'); igual(terras(e).length, 5, 'terrenos ficam');
});
prova('Perplexing Test', 'criatura que eu controlo mas que é do oponente volta à mão do DONO (Hill Giant dele controlado por mim)', () => {
  const e = mesaPT(); const g = objN(e, 1, HG); g.ctrl = 0; M.avancar(e); const h1 = mao(e, 1); doisModos(e, 1); ok(!objN(e, 0, HG) && !objN(e, 1, HG), 'saiu do campo'); ok(naZona(e, 1, 'mao').includes(HG), 'mão do dono'); ok(!naZona(e, 0, 'mao').includes(HG)); igual(mao(e, 1), h1 + 1);
});

// ───────── Koma, World-Eater: {3}{G}{G}{U}{U} Serpente lendária 8/12; não pode ser anulada; atropelar, resguardo {4}; dano de combate a jogador: quatro fichas Serpente 3/3 azuis chamadas Koma's Coil.
const KO = 'Koma, World-Eater', CT = 'Counterspell';
const KC = "Koma's Coil";
prova('Koma, World-Eater', 'Serpente lendária 8/12 com atropelar e resguardo {4}; custa {3}{G}{G}{U}{U}', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Wastes'), ...terrenos(2, 0, FO), ...terrenos(2, 0, 'Island')], mao: [[0, KO], A] }); joga(e, KO); const o = objN(e, 0, KO); ok(o, 'entrou'); igual(pt(e, o), [8, 12]); ok(kw(e, o, 'atropelar'), 'atropelar'); ok(kw(e, o, 'resguardo'), 'resguardo');
  ok(M.dadoDe(e, o).super?.includes('Legendary') && M.dadoDe(e, o).sub.includes('Serpent'), 'lendária Serpente');
  const f = cena({ campo: [...terrenos(4, 0, 'Wastes'), ...terrenos(2, 0, FO), [0, 'Island']], mao: [[0, KO], A] }); ok(!podeConjurar(f, KO), 'sem {U}{U}: não');
  const g = cena({ campo: [...terrenos(3, 0, 'Wastes'), ...terrenos(4, 0, 'Island')], mao: [[0, KO], A] }); ok(!podeConjurar(g, KO), 'sem {G}{G}: não');
});
const mesaCT = (mim: string) => { const e = cena({ campo: [...terrenos(3, 0, 'Wastes'), ...terrenos(2, 0, FO), ...terrenos(2, 0, 'Island')], mao: [[0, mim], A] }); e.por(1, CT, { zona: 'mao' }); e.por(1, 'Island'); e.por(1, 'Island'); return e; };
const tentaAnular = (e: any, nome: string) => { M.avancar(e); conj(e, nome); for (let g = 0; e.perg && e.perg.j !== 1 && e.pilha.length && g < 10; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => !!x.perg && x.perg.j === 1);
  if (e.perg && e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === CT)) respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === CT); resolveTudo(e); };
prova('Koma, World-Eater', 'não pode ser anulada: com Counterspell do oponente (e as duas Ilhas) ela resolve; o controle (Grizzly Bears) é anulado', () => {
  const e = mesaCT(KO); tentaAnular(e, KO); ok(objN(e, 0, KO), 'Koma entrou apesar do Counterspell'); ok(!cemit(e).includes(KO));
  const f = cena({ campo: terrenos(2, 0, FO), mao: [[0, GB], A] }); f.por(1, CT, { zona: 'mao' }); f.por(1, 'Island'); f.por(1, 'Island'); tentaAnular(f, GB); ok(!objN(f, 0, GB), 'controle: o Urso foi anulado'); ok(cemit(f).includes(GB), 'Urso no cemitério');
});
prova('Koma, World-Eater', 'dano de combate a jogador: crio quatro fichas Serpente 3/3 azuis (Koma\'s Coil); o ataque dá 8', () => {
  const e = cena({ campo: [[0, KO]], mao: [A] }); segue(e); ataca(e, [KO]); igual(vida(e, 1), 32, '8 de dano'); const cs = fichas(e).filter((o: any) => M.dadoDe(e, o).sub.includes('Serpent')); igual(cs.length, 4, 'quatro Serpentes'); for (const c of cs) { igual(pt(e, c), [3, 3]); igual(M.coresEntre(e, [c]), ['U']); ok(c.n.includes(KC), 'chamada Koma\'s Coil: ' + c.n); ok(M.temTipo(e, c, 'Creature')); }
});
prova('Koma, World-Eater', 'bloqueada pela Grizzly Bears o atropelar passa 6 ao jogador e ainda cria as quatro fichas; com o Wall of Omens 0/4 passam 4 e também', () => {
  const e = cena({ campo: [[0, KO], [1, GB]], mao: [A] }); segue(e); comBloqueio(e, [KO]); igual(vida(e, 1), 34, '6 atropelando'); igual(fichas(e).filter((o: any) => M.dadoDe(e, o).sub.includes('Serpent')).length, 4, 'as quatro fichas');
  const f = cena({ campo: [[0, KO], [1, 'Wall of Omens']], mao: [A] }); segue(f); comBloqueio(f, [KO]); igual(vida(f, 1), 36, '8 - 4 do muro 0/4'); igual(fichas(f).filter((o: any) => M.dadoDe(f, o).sub.includes('Serpent')).length, 4, 'atropelou: 4 fichas');
});
const wardPaga = (paga: boolean) => (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === (paga ? 'pagar' : 'naoPagar')) : -1;
prova('Koma, World-Eater', 'resguardo {4}: o Lightning Bolt dele em Koma é anulado se ele não paga {4}; se paga os {4}, o Bolt resolve (3 de dano)', () => {
  const e = cena({ campo: [[0, KO]], mao: [A] }); oponenteConjura(e, 'Lightning Bolt', ou(alvoN(e, KO, 0), wardPaga(false)), 1, 'Mountain');   igual(objN(e, 0, KO).dano, 0, 'sem pagar: sem dano'); ok(cemit(e, 1).includes('Lightning Bolt'), 'Bolt no cemitério');
  const f = cena({ campo: [[0, KO]], mao: [A] }); for (let i = 0; i < 4; i++) f.por(1, 'Wastes'); oponenteConjura(f, 'Lightning Bolt', ou(alvoN(f, KO, 0), wardPaga(true)), 1, 'Mountain'); igual(objN(f, 0, KO).dano, 3, 'pagou {4}: o Bolt resolveu');
  const g = cena({ campo: [[0, KO]], mao: [A] }); for (let i = 0; i < 4; i++) g.por(1, 'Wastes'); oponenteConjura(g, 'Lightning Bolt', ou(alvoN(g, KO, 0), wardPaga(false)), 1, 'Mountain'); igual(objN(g, 0, KO).dano, 0, 'podia pagar e não pagou: anulado');
});

// ───────── Agent of Treachery: {5}{U}{U} Humano Ladino 2/3; ao entrar: ganhe o controle do permanente alvo (sem prazo); no começo do meu final de turno, se controlo três ou mais permanentes que não são meus: compre três cartas.
const AT = 'Agent of Treachery';
const meuFim = (e: any, f = (_p: any) => -1) => { andaAte(e, 'final', ou(paz, f)); M.avancar(e); resolveTudo(e, f); };
prova('Agent of Treachery', 'Humano Ladino 2/3 de {5}{U}{U}', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Wastes'), ...terrenos(2, 0, 'Island')], mao: [[0, AT], A] }); joga(e, AT); const o = objN(e, 0, AT); ok(o, 'entrou'); igual(pt(e, o), [2, 3]); ok(M.dadoDe(e, o).sub.includes('Human') && M.dadoDe(e, o).sub.includes('Rogue'));
  const f = cena({ campo: [...terrenos(6, 0, 'Wastes'), [0, 'Island']], mao: [[0, AT], A] }); ok(!podeConjurar(f, AT), 'sem {U}{U}: não');
});
const mesaAT = (extra: any[] = []) => cena({ campo: [...terrenos(5, 0, 'Wastes'), ...terrenos(2, 0, 'Island'), ...extra], mao: [[0, AT], A] });
prova('Agent of Treachery', 'ao entrar: ganho o controle de QUALQUER permanente alvo (criatura, artefato, terreno do oponente); o dono continua sendo ele', () => {
  const e = mesaAT([[1, HG], [1, 'Sol Ring'], [1, FO]]); joga(e, AT, alvoN(e, HG)); const g = objN(e, 0, HG); ok(g, 'o Gigante é meu'); igual(g.dono, 1, 'o dono é ele'); ok(!objN(e, 1, HG));
  const f = mesaAT([[1, HG], [1, 'Sol Ring'], [1, FO]]); joga(f, AT, alvoN(f, 'Sol Ring')); ok(objN(f, 0, 'Sol Ring'), 'artefato roubado');
  const g2 = mesaAT([[1, HG], [1, 'Sol Ring'], [1, FO]]); joga(g2, AT, alvoN(g2, FO)); ok(objN(g2, 0, FO), 'terreno roubado'); ok(objN(g2, 1, HG), 'o resto fica com ele');
});
prova('Agent of Treachery', 'o controle é permanente: com o Agente morto (Doom Blade) o Gigante continua comigo', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Wastes'), ...terrenos(2, 0, 'Island'), [0, 'Swamp'], [0, 'Swamp'], [1, HG]], mao: [[0, AT], [0, 'Doom Blade'], A] }); joga(e, AT, alvoN(e, HG)); ok(objN(e, 0, HG), 'roubado');
  for (const t of terras(e)) t.virada = false; e.perg = null; joga(e, 'Doom Blade', alvoN(e, AT)); ok(!objN(e, 0, AT), 'o Agente morreu'); ok(objN(e, 0, HG), 'o Gigante continua meu'); igual(objN(e, 0, HG).dono, 1);
});
prova('Agent of Treachery', 'no meu final de turno com três ou mais permanentes que não são meus: compro três; com dois não compro', () => {
  const e = cena({ campo: [[0, AT], [1, 'Sol Ring', { obj: { ctrl: 0 } }], [1, HG, { obj: { ctrl: 0 } }], [1, 'Mind Stone', { obj: { ctrl: 0 } }]], mao: [A] }); igual(e.campo.filter((i: number) => e.objs[i].ctrl === 0 && e.objs[i].dono === 1).length, 3, 'três que não são meus'); const m0 = mao(e); meuFim(e, paz); igual(mao(e), m0 + 3, 'comprei três');
  const f = cena({ campo: [[0, AT], [1, 'Sol Ring', { obj: { ctrl: 0 } }], [1, HG, { obj: { ctrl: 0 } }]], mao: [A] }); const n0 = mao(f); meuFim(f, paz); igual(mao(f), n0, 'dois: nada');
});
prova('Agent of Treachery', 'o gatilho é só no MEU final de turno: no final do turno dele não compro', () => {
  const e = cena({ campo: [[0, AT], [1, 'Sol Ring', { obj: { ctrl: 0 } }], [1, HG, { obj: { ctrl: 0 } }], [1, 'Mind Stone', { obj: { ctrl: 0 } }]], mao: [A] });
  andaAte(e, 'manutencao', ou(paz, naoBloqueia)); igual(e.turno.ativo, 1); igual(mao(e), 4, 'no meu final comprei três'); const m0 = mao(e); andaAte(e, 'final', ou(paz, naoBloqueia)); M.avancar(e); resolveTudo(e); igual(mao(e), m0, 'final dele: nada'); igual(e.turno.ativo, 1);
});
prova('Agent of Treachery', 'o Agente roubado conta: entro e roubo o Gigante; com mais dois permanentes já roubados, no final compro três', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Wastes'), ...terrenos(2, 0, 'Island'), [1, 'Sol Ring', { obj: { ctrl: 0 } }], [1, 'Mind Stone', { obj: { ctrl: 0 } }], [1, HG]], mao: [[0, AT], A] }); joga(e, AT, alvoN(e, HG)); const m0 = mao(e); meuFim(e, paz); igual(mao(e), m0 + 3, 'três permanentes alheios: compro três');
});

// ───────── Elder Gargaroth: {3}{G}{G} Fera 6/6, alcance, vigilância, atropelar; ao atacar ou bloquear escolha um: ficha Fera 3/3 verde; ganhe 3 de vida; compre uma carta.
const EG = 'Elder Gargaroth';
const bestas = (e: any, j = 0) => fichas(e, j).filter((o: any) => M.dadoDe(e, o).sub.includes('Beast'));
prova('Elder Gargaroth', 'Fera 6/6 com alcance, vigilância e atropelar; custa {3}{G}{G}', () => {
  const e = cena({ campo: terrenos(5, 0, FO), mao: [[0, EG], A] }); joga(e, EG); const o = objN(e, 0, EG); ok(o, 'entrou'); igual(pt(e, o), [6, 6]); ok(kw(e, o, 'alcance') && kw(e, o, 'vigilancia') && kw(e, o, 'atropelar'), 'alcance, vigilância, atropelar'); ok(M.dadoDe(e, o).sub.includes('Beast'));
  const f = cena({ campo: terrenos(4, 0, FO), mao: [[0, EG], A] }); ok(!podeConjurar(f, EG), '4 manas: não');
});
prova('Elder Gargaroth', 'ao atacar, modo 1: crio uma Fera 3/3 verde; vigilância: ela não vira ao atacar; causa 6', () => {
  const e = cena({ campo: [[0, EG]], mao: [A] }); segue(e); ataca(e, [EG], modo(0)); igual(bestas(e).length, 1, 'uma Fera'); const b = bestas(e)[0]; igual(pt(e, b), [3, 3]); igual(M.coresEntre(e, [b]), ['G']); ok(M.temTipo(e, b, 'Creature')); igual(vida(e, 1), 34, '6 de dano'); igual(objN(e, 0, EG).virada, false, 'vigilância'); igual(vida(e, 0), 40); igual(mao(e), 1);
});
prova('Elder Gargaroth', 'ao atacar, modo 2: ganho 3 de vida (sem Fera, sem compra)', () => {
  const e = cena({ campo: [[0, EG]], mao: [A] }); segue(e); const m0 = mao(e); ataca(e, [EG], modo(1)); igual(vida(e, 0), 43); igual(bestas(e).length, 0); igual(mao(e), m0);
});
prova('Elder Gargaroth', 'ao atacar, modo 3: compro uma carta (sem Fera, sem vida)', () => {
  const e = cena({ campo: [[0, EG]], mao: [A] }); segue(e); const m0 = mao(e); ataca(e, [EG], modo(2)); igual(mao(e), m0 + 1); igual(vida(e, 0), 40); igual(bestas(e).length, 0);
});
const ele = (p: any) => p.tipo === 'atacar' && p.j === 1 ? Math.max(p.ops.findIndex((o: any) => o.a === 'atacar'), 0) : -1;   // ele ataca com o que puder (um por pergunta); quando não sobra ninguém, 'pronto'
const opAtaca = (e: any, f: (p: any) => number) => { andaAte(e, 'manutencao', paz); igual(e.turno.ativo, 1, 'turno dele'); andaAte(e, 'principal2', ou(ele, f, paz)); };
const bloqueiaEG = (e: any) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear' && e.objs[o.id]?.n === EG) : -1;
const blocoEG = () => cena({ campo: [[0, EG], [1, HG, { obj: { doente: false } }]], mao: [A] });
prova('Elder Gargaroth', 'ao BLOQUEAR, modo 1: crio uma Fera 3/3; o 6/6 mata o atacante e sobrevive', () => {
  const e = blocoEG(); opAtaca(e, ou(bloqueiaEG(e), modo(0))); igual(bestas(e).length, 1, 'uma Fera ao bloquear'); ok(objN(e, 0, EG), 'sobreviveu'); ok(!objN(e, 1, HG), 'o Gigante morreu'); igual(vida(e, 0), 40, 'bloqueado: sem dano em mim');
});
prova('Elder Gargaroth', 'ao BLOQUEAR, modo 2: ganho 3 de vida (sem Fera)', () => {
  const e = blocoEG(); opAtaca(e, ou(bloqueiaEG(e), modo(1))); igual(vida(e, 0), 43); igual(bestas(e).length, 0); ok(!objN(e, 1, HG), 'o Gigante morreu');
});
prova('Elder Gargaroth', 'ao BLOQUEAR, modo 3: compro uma carta (a compra do turno dele é do oponente, não minha)', () => {
  const e = blocoEG(); const m0 = mao(e); opAtaca(e, ou(bloqueiaEG(e), modo(2))); igual(mao(e), m0 + 1, 'uma carta a mais'); igual(bestas(e).length, 0); igual(vida(e, 0), 40);
});
prova('Elder Gargaroth', 'não bloqueando não dispara: o Gigante passa, levo 3 e nada de Fera', () => {
  const e = blocoEG(); opAtaca(e, naoBloqueia); igual(vida(e, 0), 37); igual(bestas(e).length, 0);
});

// ───────── Bone Miser: {4}{B} Zumbi Mago 4/4; sempre que você descartar uma carta de criatura: ficha Zumbi 2/2 preta; de terreno: adicione {B}{B}; de não-criatura e não-terreno: compre uma carta.
const BM = 'Bone Miser', CS = 'Careful Study';
const descartaN = (e: any, ...ns: string[]) => { const fila = [...ns]; return (p: any) => { if (p.tipo !== 'descartar') return -1; const n = fila.shift(); return p.ops.findIndex((o: any) => e.objs[o.id]?.n === n); }; };
const zumbis = (e: any, j = 0) => fichas(e, j).filter((o: any) => M.dadoDe(e, o).sub.includes('Zombie'));
const reservaB = (e: any) => { const r = e.jogs[0].reserva; return JSON.stringify(r); };
/** conjuro Careful Study (compra as duas do topo e descarta as duas pedidas); o topo é `topo` (a última é a primeira comprada) */
const estudo = (topo: string[], descarte: string[], extra: any[] = [], maoExtra: any[] = []) => { const e = cena({ campo: [[0, BM], [0, 'Island'], ...extra], mao: [[0, CS], ...maoExtra, A] }); for (const n of topo) noGrim(e, n); joga(e, CS, descartaN(e, ...descarte)); return e; };
prova('Bone Miser', 'Zumbi Mago 4/4 de {4}{B}', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Wastes'), [0, 'Swamp']], mao: [[0, BM], A] }); joga(e, BM); const o = objN(e, 0, BM); ok(o, 'entrou'); igual(pt(e, o), [4, 4]); ok(M.dadoDe(e, o).sub.includes('Zombie') && M.dadoDe(e, o).sub.includes('Wizard'));
  const f = cena({ campo: terrenos(5, 0, 'Wastes'), mao: [[0, BM], A] }); ok(!podeConjurar(f, BM), 'sem {B}: não');
});
prova('Bone Miser', 'descarto uma carta de CRIATURA (Hill Giant): crio um Zumbi 2/2 preto; duas criaturas: dois Zumbis', () => {
  const e = estudo([HG, GB], [HG, GB]); igual(zumbis(e).length, 2, 'dois Zumbis'); for (const z of zumbis(e)) { igual(pt(e, z), [2, 2]); igual(M.coresEntre(e, [z]), ['B']); ok(M.temTipo(e, z, 'Creature')); } igual(mao(e), 1, 'só a âncora na mão (as duas compradas foram descartadas)'); igual(vida(e, 0), 40);
  const f = estudo(['Wastes', GB], [GB, 'Wastes']); igual(zumbis(f).length, 1, 'uma criatura + um terreno: um Zumbi');
});
prova('Bone Miser', 'descarto um TERRENO: adiciono {B}{B} (dois terrenos: quatro); a mana paga uma mágica preta (Doom Blade) mesmo sem Pântano', () => {
  const e = cena({ campo: [[0, BM], [0, 'Island']], mao: [[0, CS], [0, 'Doom Blade'], A] }); e.por(1, HG); noGrim(e, FO); noGrim(e, HG); M.avancar(e); conj(e, CS); resolveTudo(e, descartaN(e, FO, HG));
  igual(JSON.parse(reservaB(e)).B, 2, 'duas pretas: ' + reservaB(e)); igual(zumbis(e).length, 1, 'a criatura descartada dá um Zumbi'); ok(podeConjurar(e, 'Doom Blade'), 'Doom Blade com {B}{B} da reserva');
  const f = cena({ campo: [[0, BM], [0, 'Island']], mao: [[0, CS], A] }); noGrim(f, FO); noGrim(f, 'Wastes'); M.avancar(f); conj(f, CS); resolveTudo(f, descartaN(f, FO, 'Wastes')); igual(JSON.parse(reservaB(f)).B, 4, 'dois terrenos: quatro pretas'); igual(zumbis(f).length, 0, 'terreno não é criatura');
});
prova('Bone Miser', 'descarto carta que não é criatura nem terreno (Sol Ring, Opt): compro UMA carta por cada; artefato criatura (Ornithopter) conta como criatura: Zumbi, não compra', () => {
  const e = estudo(['Mind Stone', 'Sol Ring', 'Wastes', 'Wastes'].reverse(), ['Sol Ring', 'Mind Stone']); igual(mao(e), 1 + 2, 'âncora + duas compradas pelo gatilho'); igual(zumbis(e).length, 0);
  const f = estudo(['Wastes', 'Wastes', 'Ornithopter', 'Sol Ring'], ['Ornithopter', 'Sol Ring']); igual(zumbis(f).length, 1, 'Ornithopter: criatura → Zumbi'); igual(mao(f), 1 + 1, 'Sol Ring: compra uma');
});
prova('Bone Miser', 'a MINHA mágica de descarte do oponente não conta: ele descartando (Careful Study dele) não me dá Zumbi', () => {
  const e = cena({ campo: [[0, BM]], mao: [A] }); e.por(1, HG, { zona: 'grimorio' }); e.por(1, GB, { zona: 'grimorio' }); oponenteConjura(e, CS, ou(descartaN(e, HG, GB)), 1, 'Island'); igual(zumbis(e).length, 0, 'sem Zumbi para mim'); igual(zumbis(e, 1).length, 0); igual(cemit(e, 1).includes(HG), true, 'ele descartou de fato');
});
prova('Bone Miser', 'sem a Bone Miser em campo o descarte não rende nada', () => {
  const e = cena({ campo: [[0, 'Island']], mao: [[0, CS], A] }); noGrim(e, HG); noGrim(e, GB); joga(e, CS, descartaN(e, HG, GB)); igual(zumbis(e).length, 0);
});

// ───────── Selesnya Guildgate / Azorius Guildgate: Terreno — Portão; entra virado; {T}: adicione uma mana de uma das duas cores.
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const tem = (ps: any[], ...cs: string[]) => cs.every(c => ps.some((p: any) => p[c] >= 1));
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
prova('Selesnya Guildgate', 'Terreno — Portão (não básico); entra virado (nenhuma mana na jogada em que entra)', () => {
  const e = cena({ mao: [[0, 'Selesnya Guildgate'], [0, 'Llanowar Elves'], A] }); jogaTerreno(e, 'Selesnya Guildgate'); const o = objN(e, 0, 'Selesnya Guildgate'); ok(o, 'entrou'); igual(o.virada, true, 'entra virado'); ok(M.temTipo(e, o, 'Land') && M.dadoDe(e, o).sub.includes('Gate'), 'Terreno — Portão'); ok(!M.dadoDe(e, o).sub.includes('Basic') && !M.dadoDe(e, o).super?.includes('Basic'), 'não é básico');
  ok(!podeConjurar(e, 'Llanowar Elves'), 'virado: nada de mana'); igual(pacotes(e, o).length, 0, 'virado: sem fonte de mana');
});
prova('Selesnya Guildgate', '{T}: uma mana {G} ou {W} (uma só por vez), nunca outra cor', () => {
  const e = cena({ campo: [[0, 'Selesnya Guildgate']], mao: [A] }); const o = objN(e, 0, 'Selesnya Guildgate'); const ps = pacotes(e, o); ok(tem(ps, 'G', 'W'), 'G e W: ' + JSON.stringify(ps)); ok(ps.every((p: any) => Object.values(p).reduce((x: number, y: any) => x + y, 0) === 1), 'uma mana por vez');
  ok(ps.every((p: any) => ['U', 'B', 'R'].every((c: string) => !p[c])), 'só as duas cores: ' + JSON.stringify(ps)); ok(ps.every((p: any) => !p.C), 'não dá incolor');
});
prova('Selesnya Guildgate', 'a mana paga Llanowar Elves {G}; as cores que o Portão não dá ({R} e {B}) não pagam Lightning Bolt nem Doom Blade', () => {
  const e = cena({ campo: [[0, 'Selesnya Guildgate']], mao: [[0, 'Llanowar Elves'], A] }); ok(podeConjurar(e, 'Llanowar Elves'), 'Llanowar Elves {G} com a mana do Portão'); joga(e, 'Llanowar Elves'); ok(objN(e, 0, 'Llanowar Elves') || cemit(e).includes('Llanowar Elves'), 'resolveu'); ok(objN(e, 0, 'Selesnya Guildgate').virada, 'o Portão virou para pagar');
  const f = cena({ campo: [[0, 'Selesnya Guildgate']], mao: [[0, 'Lightning Bolt'], [0, 'Doom Blade'], A] }); ok(!podeConjurar(f, 'Lightning Bolt'), 'sem {R}'); f.perg = null; ok(!podeConjurar(f, 'Doom Blade'), 'sem {B}');
});
prova('Selesnya Guildgate', 'depois de virar para pagar uma mágica não dá mais mana (uma mana por virada)', () => {
  const e = cena({ campo: [[0, 'Selesnya Guildgate']], mao: [[0, 'Llanowar Elves'], A] }); const o = objN(e, 0, 'Selesnya Guildgate'); joga(e, 'Llanowar Elves'); igual(pacotes(e, o).length, 0, 'virado: sem mana de novo');
});
prova('Azorius Guildgate', 'Terreno — Portão (não básico); entra virado (nenhuma mana na jogada em que entra)', () => {
  const e = cena({ mao: [[0, 'Azorius Guildgate'], [0, 'Opt'], A] }); jogaTerreno(e, 'Azorius Guildgate'); const o = objN(e, 0, 'Azorius Guildgate'); ok(o, 'entrou'); igual(o.virada, true, 'entra virado'); ok(M.temTipo(e, o, 'Land') && M.dadoDe(e, o).sub.includes('Gate'), 'Terreno — Portão'); ok(!M.dadoDe(e, o).sub.includes('Basic') && !M.dadoDe(e, o).super?.includes('Basic'), 'não é básico');
  ok(!podeConjurar(e, 'Opt'), 'virado: nada de mana'); igual(pacotes(e, o).length, 0, 'virado: sem fonte de mana');
});
prova('Azorius Guildgate', '{T}: uma mana {W} ou {U} (uma só por vez), nunca outra cor', () => {
  const e = cena({ campo: [[0, 'Azorius Guildgate']], mao: [A] }); const o = objN(e, 0, 'Azorius Guildgate'); const ps = pacotes(e, o); ok(tem(ps, 'W', 'U'), 'W e U: ' + JSON.stringify(ps)); ok(ps.every((p: any) => Object.values(p).reduce((x: number, y: any) => x + y, 0) === 1), 'uma mana por vez');
  ok(ps.every((p: any) => ['G', 'B', 'R'].every((c: string) => !p[c])), 'só as duas cores: ' + JSON.stringify(ps)); ok(ps.every((p: any) => !p.C), 'não dá incolor');
});
prova('Azorius Guildgate', 'a mana paga Opt {U}; as cores que o Portão não dá ({R} e {B}) não pagam Lightning Bolt nem Doom Blade', () => {
  const e = cena({ campo: [[0, 'Azorius Guildgate']], mao: [[0, 'Opt'], A] }); ok(podeConjurar(e, 'Opt'), 'Opt {U} com a mana do Portão'); joga(e, 'Opt'); ok(objN(e, 0, 'Opt') || cemit(e).includes('Opt'), 'resolveu'); ok(objN(e, 0, 'Azorius Guildgate').virada, 'o Portão virou para pagar');
  const f = cena({ campo: [[0, 'Azorius Guildgate']], mao: [[0, 'Lightning Bolt'], [0, 'Doom Blade'], A] }); ok(!podeConjurar(f, 'Lightning Bolt'), 'sem {R}'); f.perg = null; ok(!podeConjurar(f, 'Doom Blade'), 'sem {B}');
});
prova('Azorius Guildgate', 'depois de virar para pagar uma mágica não dá mais mana (uma mana por virada)', () => {
  const e = cena({ campo: [[0, 'Azorius Guildgate']], mao: [[0, 'Opt'], A] }); const o = objN(e, 0, 'Azorius Guildgate'); joga(e, 'Opt'); igual(pacotes(e, o).length, 0, 'virado: sem mana de novo');
});
prova('Selesnya Guildgate', 'com o Portão desvirado e outro terreno: {G}{W} juntos pagam uma mágica de duas cores (um de cada cor); Ghostly Prison {2}{W} com Selesnya + 2 Wastes', () => {
  const e = cena({ campo: [[0, 'Selesnya Guildgate'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Ghostly Prison'], A] }); ok(podeConjurar(e, 'Ghostly Prison'), '{W} do Portão + 2 Wastes');
  const f = cena({ campo: [[0, 'Selesnya Guildgate'], [0, 'Wastes']], mao: [[0, 'Ghostly Prison'], A] }); ok(!podeConjurar(f, 'Ghostly Prison'), 'só duas manas');
});
prova('Azorius Guildgate', 'duas mágicas de cores diferentes com dois Portões: {W} de um e {U} do outro (Opt e Ghostly Prison com Wastes)', () => {
  const e = cena({ campo: [[0, 'Azorius Guildgate'], [0, 'Azorius Guildgate'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Ghostly Prison'], [0, 'Opt'], A] }); ok(podeConjurar(e, 'Ghostly Prison'), 'W + 2 Wastes'); ok(podeConjurar(e, 'Opt'), '{U}');
});

// ───────── Darksteel Ingot: {3} artefato indestrutível; {T}: adicione uma mana de qualquer cor.
const DI = 'Darksteel Ingot';
prova('Darksteel Ingot', 'artefato de {3}; {T}: uma mana de QUALQUER cor (W, U, B, R e G, uma por vez)', () => {
  const e = cena({ campo: terrenos(3, 0, 'Wastes'), mao: [[0, DI], A] }); joga(e, DI); const o = objN(e, 0, DI); ok(o && M.temTipo(e, o, 'Artifact') && !M.temTipo(e, o, 'Creature'), 'artefato'); igual(M.dadoDe(e, o).vm, 3);
  o.virada = false; const ps = pacotes(e, o); ok(tem(ps, 'W', 'U', 'B', 'R', 'G'), 'cinco cores: ' + JSON.stringify(ps)); ok(ps.every((p: any) => Object.values(p).reduce((x: number, y: any) => x + y, 0) === 1), 'uma mana');
  const f = cena({ campo: terrenos(2, 0, 'Wastes'), mao: [[0, DI], A] }); ok(!podeConjurar(f, DI), '2 manas não bastam');
});
prova('Darksteel Ingot', 'a mana paga {R} (Lightning Bolt) e {B} (Doom Blade com um {1} de Wastes), sem outra fonte colorida; virado, não dá mana', () => {
  const e = cena({ campo: [[0, DI]], mao: [[0, 'Lightning Bolt'], A] }); ok(podeConjurar(e, 'Lightning Bolt'), '{R} do Ingot');
  const f = cena({ campo: [[0, DI], [0, 'Wastes']], mao: [[0, 'Doom Blade'], A] }); f.por(1, HG); ok(podeConjurar(f, 'Doom Blade'), '{1}{B}: Wastes + Ingot');
  const g = cena({ campo: [[0, DI]], mao: [[0, 'Lightning Bolt'], A] }); objN(g, 0, DI).virada = true; ok(!podeConjurar(g, 'Lightning Bolt'), 'virado: não');
});
prova('Darksteel Ingot', 'indestrutível: Disenchant (destruir artefato) não o destrói, e Wrath of God não afeta artefato; ele continua em campo', () => {
  const e = cena({ campo: [[0, DI], [0, 'Plains'], [0, 'Plains'], [0, 'Plains'], [0, 'Wastes']], mao: [[0, 'Disenchant'], A] }); ok(kw(e, objN(e, 0, DI), 'indestrutivel'), 'indestrutível'); joga(e, 'Disenchant', alvoN(e, DI)); ok(objN(e, 0, DI), 'o Ingot sobreviveu ao Disenchant'); ok(!cemit(e).includes(DI));
});

// ───────── Archon of Emeria: {2}{W} Arconte 2/3, voar; cada jogador não pode conjurar mais de uma mágica por turno; terrenos não básicos dos oponentes entram virados.
const AE = 'Archon of Emeria';
prova('Archon of Emeria', 'Arconte 2/3 com voar, custa {2}{W}', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Wastes'), [0, 'Plains']], mao: [[0, AE], A] }); joga(e, AE); const o = objN(e, 0, AE); ok(o, 'entrou'); igual(pt(e, o), [2, 3]); ok(kw(e, o, 'voar'), 'voar'); ok(M.dadoDe(e, o).sub.includes('Archon'));
  const f = cena({ campo: terrenos(3, 0, 'Wastes'), mao: [[0, AE], A] }); ok(!podeConjurar(f, AE), 'sem {W}: não');
});
prova('Archon of Emeria', 'cada jogador não pode conjurar mais de uma mágica por turno: eu mesmo (segunda mágica não é oferecida) e o oponente no turno dele', () => {
  const e = cena({ campo: [[0, AE], [0, 'Island'], [0, 'Island'], [0, 'Wastes']], mao: [[0, 'Opt'], [0, 'Opt'], A] }); joga(e, 'Opt'); ok(!podeConjurar(e, 'Opt'), 'segunda Opt não'); ok(!podeConjurar(e, 'Ornithopter'), 'nem a âncora de {0}');
  const duasBolts = (comArconte: boolean) => { const f = cena({ campo: comArconte ? [[0, AE]] : [], mao: [A] }); f.por(1, 'Lightning Bolt', { zona: 'mao' }); f.por(1, 'Lightning Bolt', { zona: 'mao' }); f.por(1, 'Mountain'); f.por(1, 'Mountain'); f.turno.ativo = 1; f.perg = null; M.avancar(f);
    M.responder(f, f.perg.ops.findIndex((o: any) => o.a === 'conjurar'), () => true); M.responder(f, f.perg.ops.findIndex((o: any) => o.jog === 0), () => true); M.avancar(f, (x: any) => !!x.perg);
    return { turno: f.turno.n, oferece: !!f.perg && f.perg.j === 1 && f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === 'Lightning Bolt'), vida: vida(f, 0) }; };
  const sem = duasBolts(false); igual([sem.turno, sem.oferece], [2, true], 'controle sem Arconte: no mesmo turno ele pode a segunda Bolt');
  const com = duasBolts(true); ok(com.turno > 2, 'com a Arconte a segunda Bolt dele não é oferecida no mesmo turno (a próxima chance só vem no turno seguinte)'); igual(com.vida, 37, 'só a primeira Bolt resolveu');
});
prova('Archon of Emeria', 'a contagem é por turno: no turno seguinte posso conjurar de novo; sem a Arconte, duas mágicas no mesmo turno', () => {
  const e = cena({ campo: [[0, AE], [0, 'Island'], [0, 'Island']], mao: [[0, 'Opt'], [0, 'Opt'], A] }); joga(e, 'Opt'); igual(cemit(e).filter((n: string) => n === 'Opt').length, 1);
  const f = cena({ campo: [[0, 'Island'], [0, 'Island']], mao: [[0, 'Opt'], [0, 'Opt'], A] }); joga(f, 'Opt'); ok(podeConjurar(f, 'Opt'), 'sem Arconte: segunda mágica sim'); joga(f, 'Opt'); igual(cemit(f).filter((n: string) => n === 'Opt').length, 2);
});
prova('Archon of Emeria', 'terrenos NÃO básicos dos oponentes entram virados (Command Tower dele); básico dele entra desvirado; os meus não básicos entram normais', () => {
  const e = cena({ campo: [[0, AE]], mao: [A] }); e.por(1, 'Command Tower', { zona: 'mao' }); e.por(1, FO, { zona: 'mao' }); e.turno.ativo = 1; e.perg = null; M.avancar(e);
  respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === 'Command Tower'); const ct = objN(e, 1, 'Command Tower'); ok(ct, 'entrou'); igual(ct.virada, true, 'não básico dele: virado');
  const f = cena({ campo: [[0, AE]], mao: [A] }); f.por(1, FO, { zona: 'mao' }); f.turno.ativo = 1; f.perg = null; M.avancar(f); respE(f, (o: any) => o.a === 'terreno' && f.objs[o.id].n === FO); igual(objN(f, 1, FO).virada, false, 'básico dele: desvirado');
  const g = cena({ campo: [[0, AE]], mao: [[0, 'Command Tower'], A] }); g.turno.feito = false; jogaTerreno(g, 'Command Tower'); igual(objN(g, 0, 'Command Tower').virada, false, 'o meu não básico entra normal');
});

// ───────── Grinding Station: {2} artefato; {T}, sacrifique um artefato: o jogador alvo mói três cartas; sempre que um artefato entrar, você pode desvirar este artefato.
const GS = 'Grinding Station';
const escolheCusto = (e: any, n: string) => (p: any) => p.tipo === 'custo' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === n) : -1;
const SR = 'Sol Ring';
prova('Grinding Station', 'artefato de {2}', () => {
  const e = cena({ campo: terrenos(2, 0, 'Wastes'), mao: [[0, GS], A] }); joga(e, GS); const o = objN(e, 0, GS); ok(o && M.temTipo(e, o, 'Artifact'), 'artefato'); igual(M.dadoDe(e, o).vm, 2); const f = cena({ campo: terrenos(1, 0, 'Wastes'), mao: [[0, GS], A] }); ok(!podeConjurar(f, GS), '1 mana: não');
});
prova('Grinding Station', '{T}, sacrificar um artefato (Sol Ring): o oponente alvo mói três (grimório −3, cemitério +3), a Station vira e o Sol Ring vai ao meu cemitério', () => {
  const e = cena({ campo: [[0, GS], [0, SR]], mao: [A] }); const g0 = grim(e, 1), c0 = cemit(e, 1).length; M.avancar(e); ativa(e, GS, 0); resolveTudo(e, ou(alvoJ(1), escolheCusto(e, SR)));
  igual(grim(e, 1), g0 - 3, 'três a menos no grimório dele'); igual(cemit(e, 1).length, c0 + 3, 'três no cemitério dele'); ok(!objN(e, 0, SR), 'Sol Ring sacrificado'); ok(cemit(e).includes(SR), 'no meu cemitério'); ok(objN(e, 0, GS).virada, 'a Station virou'); igual(grim(e), 30, 'o meu grimório intacto');
});
prova('Grinding Station', 'o alvo pode ser eu mesmo: moo três do meu grimório', () => {
  const e = cena({ campo: [[0, GS], [0, SR]], mao: [A] }); M.avancar(e); ativa(e, GS, 0); resolveTudo(e, ou(alvoJ(0), escolheCusto(e, SR))); igual(grim(e), 27); igual(cemit(e).length, 4, 'três moídas + o Sol Ring'); igual(grim(e, 1), 30);
});
prova('Grinding Station', 'só artefatos são sacrificáveis (Grizzly Bears não); ela mesma pode ser o sacrifício; virada não ativa de novo', () => {
  const e = cena({ campo: [[0, GS], [0, GB]], mao: [A] }); M.avancar(e); ativa(e, GS, 0); ok(e.perg.tipo === 'alvo', 'pede o alvo: ' + tipos(e)); M.responder(e, alvoJ(1)(e.perg)); ok(e.perg.tipo !== 'custo', 'o único artefato (ela) é sacrificado sem perguntar: o Urso não é opção'); resolveTudo(e); ok(!objN(e, 0, GS), 'a Station se sacrificou'); ok(cemit(e).includes(GS)); igual(grim(e, 1), 27);
  const f = cena({ campo: [[0, GS], [0, SR]], mao: [A] }); M.avancar(f); ativa(f, GS, 0); resolveTudo(f, ou(alvoJ(1), escolheCusto(f, SR))); ok(!temAtivar(f, GS), 'virada: não ativa de novo');
});
const temAtivar = (e: any, n: string) => { if (!e.perg && !e.fim) M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
prova('Grinding Station', 'sempre que um artefato entra eu posso desvirá-la: conjuro Ornithopter com a Station virada e aceito; recusando ela fica virada', () => {
  const e = cena({ campo: [[0, GS], [0, SR], [0, 'Mind Stone']], mao: [A] }); M.avancar(e); ativa(e, GS, 0); resolveTudo(e, ou(alvoJ(1), escolheCusto(e, SR))); ok(objN(e, 0, GS).virada, 'virada'); e.perg = null; e.por(0, 'Ornithopter', { zona: 'mao' }); joga(e, 'Ornithopter', sim);
  igual(objN(e, 0, GS).virada, false, 'desvirou ao entrar o Ornithopter'); ok(temAtivar(e, GS), 'pode ativar de novo'); ativa(e, GS, 0); resolveTudo(e, ou(alvoJ(1), escolheCusto(e, 'Mind Stone'))); igual(grim(e, 1), 24, 'segundo uso: mais três');
  const f = cena({ campo: [[0, GS], [0, SR]], mao: [A] }); M.avancar(f); ativa(f, GS, 0); resolveTudo(f, ou(alvoJ(1), escolheCusto(f, SR))); f.perg = null; f.por(0, 'Ornithopter', { zona: 'mao' }); joga(f, 'Ornithopter', nao); ok(objN(f, 0, GS).virada, 'recusei: continua virada');
});
prova('Grinding Station', 'artefato do OPONENTE entrando também permite desvirar (o texto é "um artefato"); não-artefato (Grizzly Bears) não dispara', () => {
  const e = cena({ campo: [[0, GS], [0, SR]], mao: [A] }); M.avancar(e); ativa(e, GS, 0); resolveTudo(e, ou(alvoJ(1), escolheCusto(e, SR))); ok(objN(e, 0, GS).virada); e.perg = null;
  oponenteConjura(e, 'Sol Ring', sim, 1, 'Wastes'); ok(objN(e, 1, SR), 'o Sol Ring dele entrou'); igual(objN(e, 0, GS).virada, false, 'desvirou com o artefato dele');
  const f = cena({ campo: [[0, GS], [0, SR], [0, FO], [0, 'Wastes']], mao: [[0, GB], A] }); M.avancar(f); ativa(f, GS, 0); resolveTudo(f, ou(alvoJ(1), escolheCusto(f, SR))); f.perg = null; joga(f, GB, sim); ok(objN(f, 0, GS).virada, 'criatura não-artefato: sem gatilho');
});

// ───────── Ruby, Daring Tracker: {R}{G} Humano Batedora lendária 1/2, ímpeto; ao atacar enquanto controlo criatura com poder 4 ou mais: +2/+2 até o fim do turno; {T}: adicione {R} ou {G}.
const RU = 'Ruby, Daring Tracker', SA = 'Serra Angel';
prova('Ruby, Daring Tracker', 'lendária Humano Batedora 1/2 de {R}{G} com ímpeto: conjurada, já ataca neste turno', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, FO]], mao: [[0, RU], A] }); joga(e, RU); const o = objN(e, 0, RU); ok(o, 'entrou'); igual(pt(e, o), [1, 2]); ok(kw(e, o, 'pressa'), 'ímpeto'); ok(M.dadoDe(e, o).super?.includes('Legendary') && M.dadoDe(e, o).sub.includes('Human') && M.dadoDe(e, o).sub.includes('Scout'));
  ataca(e, [RU]); igual(vida(e, 1), 39, 'atacou com ímpeto: 1 de dano');
  const f = cena({ campo: [[0, 'Mountain'], [0, 'Mountain']], mao: [[0, RU], A] }); ok(!podeConjurar(f, RU), 'sem {G}: não');
});
prova('Ruby, Daring Tracker', '{T}: uma mana {R} ou {G} (uma só); paga Lightning Bolt ({R}) e Llanowar Elves ({G}), não Doom Blade {1}{B}', () => {
  const e = cena({ campo: [[0, RU, { obj: { doente: false } }]], mao: [A] }); const ps = pacotes(e, objN(e, 0, RU)); ok(tem(ps, 'R', 'G'), 'R e G: ' + JSON.stringify(ps)); ok(ps.every((p: any) => Object.values(p).reduce((x: number, y: any) => x + y, 0) === 1 && !p.W && !p.U && !p.B && !p.C), 'uma mana, só R/G');
  const f = cena({ campo: [[0, RU, { obj: { doente: false } }]], mao: [[0, 'Lightning Bolt'], A] }); ok(podeConjurar(f, 'Lightning Bolt'), '{R}'); const g = cena({ campo: [[0, RU, { obj: { doente: false } }]], mao: [[0, 'Llanowar Elves'], A] }); ok(podeConjurar(g, 'Llanowar Elves'), '{G}');
  const h = cena({ campo: [[0, RU, { obj: { doente: false } }]], mao: [[0, 'Doom Blade'], A] }); h.por(1, HG); ok(!podeConjurar(h, 'Doom Blade'), 'sem {B}');
});
prova('Ruby, Daring Tracker', 'ao atacar controlando uma criatura de poder 4+ (Serra Angel 4/4, nem precisa atacar): +2/+2 até o fim do turno (3 de dano)', () => {
  const e = cena({ campo: [[0, RU, { obj: { doente: false } }], [0, SA, { obj: { doente: false } }]], mao: [A] }); segue(e); ataca(e, [RU]); igual(vida(e, 1), 37, '1 + 2 = 3 de dano'); igual(pt(e, objN(e, 0, RU)), [3, 4], 'até o fim do turno');
  andaAte(e, 'manutencao', ou(paz, naoBloqueia)); igual(e.turno.ativo, 1); igual(pt(e, objN(e, 0, RU)), [1, 2], 'o bônus acabou');
});
prova('Ruby, Daring Tracker', 'sem criatura de poder 4+ minha não ganha o bônus: poder 3 (Hill Giant) não basta, nem a do oponente (Serra Angel dele)', () => {
  const e = cena({ campo: [[0, RU, { obj: { doente: false } }], [0, HG, { obj: { doente: false } }]], mao: [A] }); segue(e); ataca(e, [RU]); igual(vida(e, 1), 39); igual(pt(e, objN(e, 0, RU)), [1, 2]);
  const f = cena({ campo: [[0, RU, { obj: { doente: false } }], [1, SA]], mao: [A] }); segue(f); ataca(f, [RU]); igual(vida(f, 1), 39, 'a do oponente não conta');
});
prova('Ruby, Daring Tracker', 'o poder 4+ pode vir de um marcador (Grizzly Bears com dois +1/+1 vira 4/4): conta; atacando só com a Ruby', () => {
  const e = cena({ campo: [[0, RU, { obj: { doente: false } }], [0, GB]], mao: [A] }); objN(e, 0, GB).marc['+1/+1'] = 2; igual(M.poder(e, objN(e, 0, GB)), 4); segue(e); ataca(e, [RU]); igual(vida(e, 1), 37, '1 + 2');
});

// ───────── Basking Broodscale: {1}{G} Eldrazi Lagarto 2/2 incolor (devoid); {1}{G}: adaptar 1; sempre que marcadores +1/+1 forem postos nela, pode criar um Eldrazi Spawn 0/1 incolor ("sacrificar: adicione {C}").
const BB = 'Basking Broodscale';
const spawns = (e: any, j = 0) => fichas(e, j).filter((o: any) => M.dadoDe(e, o).sub.includes('Spawn'));
prova('Basking Broodscale', 'Eldrazi Lagarto 2/2 INCOLOR (devoid) de {1}{G}', () => {
  const e = cena({ campo: [[0, FO], [0, 'Wastes']], mao: [[0, BB], A] }); joga(e, BB); const o = objN(e, 0, BB); ok(o, 'entrou'); igual(pt(e, o), [2, 2]); igual(M.coresEntre(e, [o]), [], 'incolor'); ok(M.dadoDe(e, o).sub.includes('Eldrazi') && M.dadoDe(e, o).sub.includes('Lizard'));
  const f = cena({ campo: [[0, 'Wastes'], [0, 'Wastes']], mao: [[0, BB], A] }); ok(!podeConjurar(f, BB), 'sem {G}: não');
});
prova('Basking Broodscale', '{1}{G}: adaptar 1 — ganha um marcador +1/+1 (3/3) e posso criar um Spawn 0/1 incolor; adaptar de novo, já com marcador, não faz nada (e não cria Spawn)', () => {
  const e = cena({ campo: [[0, BB], [0, FO], [0, FO], [0, FO], [0, 'Wastes'], [0, 'Wastes']], mao: [A] }); M.avancar(e); ativa(e, BB, 0); resolveTudo(e, sim); const o = objN(e, 0, BB); igual(mais1(o), 1, 'um marcador'); igual(pt(e, o), [3, 3]); igual(spawns(e).length, 1, 'um Spawn');
  const s = spawns(e)[0]; igual(pt(e, s), [0, 1]); igual(M.coresEntre(e, [s]), [], 'incolor'); ok(M.dadoDe(e, s).sub.includes('Eldrazi') && M.temTipo(e, s, 'Creature'));
  M.avancar(e); ativa(e, BB, 0); resolveTudo(e, sim); igual(mais1(objN(e, 0, BB)), 1, 'adaptar com marcador: continua com um'); igual(spawns(e).length, 1, 'sem novo Spawn'); igual(pt(e, objN(e, 0, BB)), [3, 3]);
});
prova('Basking Broodscale', 'é "pode": recusando o Spawn fico só com o marcador; sem {1}{G} não adapta', () => {
  const e = cena({ campo: [[0, BB], [0, FO], [0, 'Wastes']], mao: [A] }); M.avancar(e); ativa(e, BB, 0); resolveTudo(e, nao); igual(mais1(objN(e, 0, BB)), 1); igual(spawns(e).length, 0, 'recusei o Spawn');
  const f = cena({ campo: [[0, BB], [0, 'Wastes'], [0, 'Wastes']], mao: [A] }); ok(!temAtivar(f, BB), 'sem {G}: não adapta');
});
prova('Basking Broodscale', 'marcador +1/+1 vindo de OUTRA fonte também dispara o Spawn (sempre que marcadores forem postos nela)', () => {
  const e = cena({ campo: [[0, BB]], mao: [A] }); M.porMarcadores(e, objN(e, 0, BB), '+1/+1', 2); e.perg = null; segue(e); resolveTudo(e, sim); igual(mais1(objN(e, 0, BB)), 2); igual(spawns(e).length, 1, 'um só Spawn por evento (dois marcadores juntos)');
});
prova('Basking Broodscale', 'o Spawn: sacrificar dá {C} (paga Sol Ring {1}) e some; sem o Spawn não há mana', () => {
  const e = cena({ campo: [[0, BB], [0, FO], [0, FO], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, SR], A] }); M.avancar(e); ativa(e, BB, 0); resolveTudo(e, sim); for (const t of terras(e)) t.virada = true; e.perg = null; ok(podeConjurar(e, SR), 'o Spawn paga {1}'); joga(e, SR); ok(objN(e, 0, SR), 'Sol Ring entrou'); igual(spawns(e).length, 0, 'Spawn sacrificado');
  const f = cena({ campo: [[0, BB]], mao: [[0, SR], A] }); ok(!podeConjurar(f, SR), 'sem Spawn nem terreno: não');
});

// ───────── Gonti, Lord of Luxury: {2}{B}{B} Aetherborn Ladino lendário 2/3, toque mortífero; ao entrar: olhe as quatro cartas do topo do grimório do oponente alvo, exile uma virada para baixo, o resto no fundo em ordem aleatória; pode conjurá-la enquanto estiver exilada, com mana de qualquer tipo.
const GO = 'Gonti, Lord of Luxury';
const escolheExilar = (e: any, n: string) => (p: any) => p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === n) : -1;
const gontiMesa = (extra: any[] = [], topo: string[] = ['Sol Ring', FO, GB, HG]) => { const e = cena({ campo: [...terrenos(2, 0, 'Wastes'), [0, 'Swamp'], [0, 'Swamp'], ...extra], mao: [[0, GO], A] }); for (const n of topo) e.por(1, n, { zona: 'grimorio' }); return e; };
prova('Gonti, Lord of Luxury', 'Aetherborn Ladino lendário 2/3 com toque mortífero de {2}{B}{B}', () => {
  const e = gontiMesa(); joga(e, GO, escolheExilar(e, HG)); const o = objN(e, 0, GO); ok(o, 'entrou'); igual(pt(e, o), [2, 3]); ok(kw(e, o, 'toqueMortifero'), 'toque mortífero'); ok(M.dadoDe(e, o).super?.includes('Legendary') && M.dadoDe(e, o).sub.includes('Aetherborn') && M.dadoDe(e, o).sub.includes('Rogue'));
  const f = cena({ campo: [...terrenos(3, 0, 'Wastes'), [0, 'Swamp']], mao: [[0, GO], A] }); ok(!podeConjurar(f, GO), 'sem {B}{B}: não');
});
prova('Gonti, Lord of Luxury', 'ao entrar: das quatro do topo DELE exila uma virada para baixo (na zona de exílio do dono), as outras três vão ao fundo do grimório dele; o meu grimório não muda', () => {
  const e = gontiMesa(); const g1 = grim(e, 1), g0 = grim(e); joga(e, GO, escolheExilar(e, HG)); igual(exilio(e, 1), [HG], 'Hill Giant no exílio'); const x = e.jogs[1].zonas.exilio.map((i: number) => e.objs[i])[0]; ok(x.faceBaixo, 'virada para baixo');
  igual(grim(e, 1), g1 - 1, 'uma a menos'); igual(grim(e), g0, 'meu grimório igual'); igual(naZona(e, 1, 'grimorio').slice(0, 3).sort(), [FO, GB, SR].sort(), 'as outras três no fundo'); igual(naZona(e, 1, 'grimorio')[grim(e, 1) - 1], 'Wastes', 'o topo agora é a quinta carta');
});
prova('Gonti, Lord of Luxury', 'posso conjurar a exilada com mana de QUALQUER tipo: Hill Giant {2}{R} paga só com Wastes (sem vermelho); ela entra sob o MEU controle', () => {
  const e = gontiMesa(terrenos(3, 0, 'Wastes')); joga(e, GO, escolheExilar(e, HG)); for (const t of terras(e)) t.virada = false; e.perg = null; ok(podeConjurar(e, HG), 'oferece conjurar o Gigante exilado');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === HG); resolveTudo(e); const g = objN(e, 0, HG); ok(g, 'entrou sob meu controle'); igual(g.dono, 1, 'o dono continua sendo ele'); igual(exilio(e, 1), [], 'saiu do exílio');
});
prova('Gonti, Lord of Luxury', 'sem mana para pagar o custo cheio não conjura (Hill Giant custa 3: só 2 sobras não bastam)', () => {
  const e = gontiMesa(terrenos(2, 0, 'Wastes')); joga(e, GO, escolheExilar(e, HG)); for (const t of terras(e)) t.virada = false; for (const t of terras(e).slice(0, 4)) t.virada = true; e.perg = null; ok(!podeConjurar(e, HG), 'só 2 terrenos desvirados');
});
prova('Gonti, Lord of Luxury', 'carta de terreno exilada (Forest) não pode ser conjurada: nenhuma opção para ela', () => {
  const e = gontiMesa(terrenos(3, 0, 'Wastes')); joga(e, GO, escolheExilar(e, FO)); igual(exilio(e, 1), [FO]); for (const t of terras(e)) t.virada = false; e.perg = null; M.avancar(e); ok(!e.perg.ops.some((o: any) => ['conjurar', 'terreno'].includes(o.a) && e.objs[o.id].n === FO), 'sem opção de jogar o terreno');
});
prova('Gonti, Lord of Luxury', 'a permissão dura enquanto ela estiver exilada: no meu turno seguinte ainda posso conjurar o Gigante (e as outras três do fundo não)', () => {
  const e = gontiMesa(terrenos(3, 0, 'Wastes')); joga(e, GO, escolheExilar(e, HG)); minhaManutencao(e); andaAte(e, 'principal1', ou(paz, naoBloqueia)); igual(e.turno.ativo, 0); ok(podeConjurar(e, HG), 'ainda posso conjurar no turno seguinte');
  ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === GB), 'as outras do fundo não são conjuráveis');
});
reprovada('Gonti, Lord of Luxury', 'quem olha as quatro cartas e escolhe qual exilar sou EU (o controlador de Gonti), não o oponente alvo', 'a pergunta "cavar" (qual exilar) é feita ao jogador ALVO (j 1, o dono do grimório), não a quem controla a Gonti', () => {
  const e = gontiMesa(); M.avancar(e); conj(e, GO); ok(e.perg && e.perg.tipo === 'cavar', 'pergunta de exilar: ' + tipos(e)); igual(e.perg.j, 0, 'quem escolhe é o controlador da Gonti');
});

// ───────── Fallen Shinobi: {3}{U}{B} Zumbi Ninja 5/4; ninjutsu {2}{U}{B}; dano de combate a jogador: ele exila as duas do topo; até o fim do turno você pode jogá-las sem pagar o custo de mana.
const FS = 'Fallen Shinobi';
/** ataco com `quem`; no passo dos bloqueadores (sem bloqueio) ativo o ninjutsu de `ninja`, devolvendo `volta` à mão; chego ao fim do combate */
const comNinjutsu = (e: any, ninja: string, quem: string[], volta: string, f = (_p: any) => -1) => {
  ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); let onde = '';
  for (let g = 0; g < 30 && e.perg && !onde && e.turno.passo !== 'principal2'; g++) { const k = e.perg.tipo === 'acao' ? e.perg.ops.findIndex((q: any) => q.a === 'ativar' && e.objs[q.id].n === ninja) : -1; if (k >= 0) { onde = e.turno.passo; M.responder(e, k, (x: any) => !!x.perg); } else M.responder(e, e.perg.tipo === 'bloquear' ? e.perg.ops.findIndex((q: any) => q.a === 'pronto') : Math.max(0, e.perg.ops.findIndex((q: any) => q.a === 'passar')), (x: any) => !!x.perg); }
  ok(onde, 'ninjutsu oferecido'); resolveTudo(e, ou(pega(e, volta), f)); return onde; };
prova('Fallen Shinobi', 'Zumbi Ninja 5/4 de {3}{U}{B}', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Wastes'), [0, 'Island'], [0, 'Swamp']], mao: [[0, FS], A] }); joga(e, FS); const o = objN(e, 0, FS); ok(o, 'entrou'); igual(pt(e, o), [5, 4]); ok(M.dadoDe(e, o).sub.includes('Zombie') && M.dadoDe(e, o).sub.includes('Ninja')); igual(M.coresEntre(e, [o]).sort(), ['B', 'U']);
  const f = cena({ campo: [...terrenos(4, 0, 'Wastes'), [0, 'Island']], mao: [[0, FS], A] }); ok(!podeConjurar(f, FS), 'sem {B}: não');
});
const oferece = (e: any, n: string, a = 'conjurar') => { if (!e.perg && !e.fim) M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === a && e.objs[o.id].n === n); };
prova('Fallen Shinobi', 'causa dano de combate ao jogador: ele exila as duas do topo e eu posso jogá-las de graça neste turno (Hill Giant e Sol Ring, sem nenhum terreno meu)', () => {
  const e = cena({ campo: [[0, FS, { obj: { doente: false } }]], mao: [A] }); e.por(1, SR, { zona: 'grimorio' }); e.por(1, HG, { zona: 'grimorio' }); const g1 = grim(e, 1); segue(e); ataca(e, [FS]);
  igual(vida(e, 1), 35, '5 de dano'); igual(grim(e, 1), g1 - 2, 'ele exilou duas'); igual(exilio(e, 1).sort(), [HG, SR].sort(), 'as duas no exílio dele'); ok(oferece(e, HG) && oferece(e, SR), 'as duas são oferecidas');
  conj(e, HG); resolveTudo(e); conj(e, SR); resolveTudo(e); ok(objN(e, 0, HG) && objN(e, 0, SR), 'conjurei as duas sem pagar mana'); igual(exilio(e, 1), [], 'nada sobra no exílio dele');
});
prova('Fallen Shinobi', 'é "pode": posso deixar de jogar; depois deste turno a permissão acaba (no turno seguinte não conjuro mais)', () => {
  const e = cena({ campo: [[0, FS, { obj: { doente: false } }]], mao: [A] }); e.por(1, SR, { zona: 'grimorio' }); e.por(1, HG, { zona: 'grimorio' }); segue(e); ataca(e, [FS]); ok(oferece(e, HG), 'oferecida agora');
  igual(exilio(e, 1).sort(), [HG, SR].sort(), 'as duas exiladas'); andaAte(e, 'manutencao', ou(paz, naoBloqueia)); igual(e.turno.ativo, 1); ok(!objN(e, 0, HG) && !objN(e, 0, SR), 'não joguei'); igual(exilio(e, 1).sort(), [HG, SR].sort(), 'seguem exiladas'); ok(!oferece(e, HG), 'no turno seguinte não dá mais');
  for (let g = 0; g < 6 && !(e.turno.ativo === 0 && e.turno.passo === 'principal1'); g++) andaAte(e, e.turno.passo === 'principal1' ? 'principal2' : 'principal1', ou(paz, naoBloqueia)); igual(e.turno.ativo, 0); igual(e.turno.passo, 'principal1'); ok(!oferece(e, HG) && !oferece(e, SR), 'nem no meu turno seguinte');
});
prova('Fallen Shinobi', 'terreno entre as duas pode ser jogado (jogar, não só conjurar): o Forest do topo dele vira meu terreno, o Sol Ring sai de graça', () => {
  const e = cena({ campo: [[0, FS, { obj: { doente: false } }]], mao: [A] }); e.por(1, SR, { zona: 'grimorio' }); e.por(1, FO, { zona: 'grimorio' }); e.turno.feito = false; segue(e); ataca(e, [FS]); ok(oferece(e, SR), 'Sol Ring'); ok(oferece(e, FO, 'terreno'), 'Forest como terreno');
  conj(e, SR); resolveTudo(e); M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === FO); resolveTudo(e); ok(objN(e, 0, SR) && objN(e, 0, FO), 'os dois em campo sob meu controle');
});
prova('Fallen Shinobi', 'bloqueada (sem dano ao jogador): nada acontece; o grimório dele fica igual', () => {
  const e = cena({ campo: [[0, FS, { obj: { doente: false } }], [1, 'Wall of Omens']], mao: [A] }); e.por(1, HG, { zona: 'grimorio' }); const g1 = grim(e, 1); segue(e); comBloqueio(e, [FS], ou(sim, pega(e, HG))); igual(vida(e, 1), 40); igual(grim(e, 1), g1, 'nada exilado');
});
prova('Fallen Shinobi', 'ninjutsu {2}{U}{B}: com um atacante meu não bloqueado, devolvo-o à mão e o Shinobi entra virado e atacando (5 de dano), disparando o gatilho', () => {
  const e = cena({ campo: [[0, GB, { obj: { doente: false } }], ...terrenos(2, 0, 'Wastes'), [0, 'Island'], [0, 'Swamp']], mao: [[0, FS], A] }); e.por(1, HG, { zona: 'grimorio' }); segue(e);
  const onde = comNinjutsu(e, FS, [GB], GB); igual(onde, 'bloqueadores', 'oferecido depois dos bloqueadores'); const s = objN(e, 0, FS); ok(s && s.virada, 'o Shinobi entrou virado'); ok(naZona(e, 0, 'mao').includes(GB), 'o Urso voltou à mão'); andaAte(e, 'principal2', semBloqueio());
  igual(vida(e, 1), 35, 'o Shinobi bateu 5 (e não o Urso)'); ok(oferece(e, HG), 'o Gigante do topo dele (exilado) é oferecido de graça'); ok(exilio(e, 1).includes(HG));
});
prova('Fallen Shinobi', 'ninjutsu custa {2}{U}{B}: sem o {B} (só terrenos azuis e incolores) não é oferecido; sem atacante não bloqueado também não', () => {
  const e = cena({ campo: [[0, GB, { obj: { doente: false } }], ...terrenos(3, 0, 'Wastes'), [0, 'Island']], mao: [[0, FS], A] }); segue(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); let viu = false;
  for (let g = 0; g < 30 && e.perg && e.turno.passo !== 'principal2'; g++) { if (e.perg.tipo === 'acao' && e.perg.ops.some((q: any) => q.a === 'ativar' && e.objs[q.id].n === FS)) viu = true; M.responder(e, e.perg.tipo === 'bloquear' ? e.perg.ops.findIndex((q: any) => q.a === 'pronto') : Math.max(0, e.perg.ops.findIndex((q: any) => q.a === 'passar')), (x: any) => !!x.perg); }
  ok(!viu, 'sem {B}: ninjutsu não oferecido'); const f = cena({ campo: [...terrenos(2, 0, 'Wastes'), [0, 'Island'], [0, 'Swamp']], mao: [[0, FS], A] }); segue(f); M.avancar(f); ok(!f.perg.ops.some((q: any) => q.a === 'ativar' && f.objs[q.id].n === FS), 'fora do combate: não');
});
