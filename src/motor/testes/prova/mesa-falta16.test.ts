// src/motor/testes/prova/mesa-falta16.test.ts — 18/12: planeswalkers comandantes, Minsc & Boo (−2 reflexo) e Calix (exílio até o alvo sair). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, conj, ativa, resolveTudo, terrenos, objN, opsDe, andaAte } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const URSO = 'Grizzly Bears', HG = 'Hill Giant', LB = 'Lightning Bolt', SOL = 'Sol Ring', SC = 'Storm Crow';
const MB = 'Minsc & Boo, Timeless Heroes', CX = "Calix, Destiny's Hand", DI = 'Dihada, Binder of Wills', TA = 'Tasha, the Witch Queen', DY = 'Dyfed, the Guiding Hand', JC = 'Jared Carthalion';
const leal = (e: any, n: string, v: number) => { objN(e, 0, n).marc.loyalty = v; M.avancar(e); };
const quantas = (e: any, n: string) => opsDe(e, 'ativar').filter((o: any) => e.objs[o.id].n === n).length;
const mira = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
/** conjura da zona de comando, morre, volta para ela e custa {2} a mais (903.8, 903.9) */
const comandante = (n: string, cores: string[], vm: number) => {
  const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1;
  const segunda = (extra: number) => {
    const e = cena({ cmd: [n], campo: [...cores.map(c => [0, c]), ...terrenos(vm - cores.length + extra)] }); M.avancar(e);
    ok(naZona(e, 0, 'comando' as any).includes(n), 'começa na zona de comando'); conj(e, n); resolveTudo(e, nao); ok(objN(e, 0, n)?.marc.loyalty > 0, 'entrou com lealdade');
    objN(e, 0, n).marc.loyalty = 0; andaAte(e, 'manutencao', nao); ok(naZona(e, 0, 'comando' as any).includes(n), 'voltou à zona de comando'); igual(e.turno.ativo, 1);
    andaAte(e, 'compra', nao); andaAte(e, 'manutencao', nao); igual(e.turno.ativo, 0); andaAte(e, 'principal1', nao); if (!e.perg) M.avancar(e); igual([e.turno.passo, e.perg.j], ['principal1', 0]);
    return opsDe(e, 'conjurar').some((o: any) => e.objs[o.id].n === n);
  };
  igual([segunda(1), segunda(2)], [false, true], 'a segunda vez custa {2} a mais');
};
prova(MB, '−2: sacrifica uma criatura; dano igual ao poder dela; só compra se for Hamster', () => {
  const faz = (boo: boolean) => {
    const e = cena({ campo: [...terrenos(2), [0, 'Mountain'], [0, 'Forest'], ...(boo ? [] : [[0, HG]])], mao: [[0, MB]] }); M.avancar(e); conj(e, MB); resolveTudo(e, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === (boo ? 'sim' : 'nao')) : -1);
    if (boo) objN(e, 0, 'Boo').marc['+1/+1'] = 3;
    const l = objN(e, 0, MB).marc.loyalty, v = e.jogs[1].vida, m = naZona(e, 0, 'mao').length; ativa(e, MB, quantas(e, MB) - 1);
    resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
    return [v - e.jogs[1].vida, naZona(e, 0, 'mao').length - m, l - objN(e, 0, MB).marc.loyalty, noCampo(e, 0).filter(n => n === HG || n === 'Boo').length];
  };
  igual([faz(true), faz(false)], [[4, 4, 2, 0], [3, 0, 2, 0]]);
});
prova(MB, '−2 sem criatura: paga a lealdade e nada acontece; como comandante volta e custa {2} a mais', () => {
  const e = cena({ campo: [[0, MB], [1, URSO]] }); leal(e, MB, 3); const v = e.jogs[1].vida; ativa(e, MB, quantas(e, MB) - 1); resolveTudo(e);
  igual([e.jogs[1].vida, objN(e, 0, MB).marc.loyalty, noCampo(e, 1)], [v, 1, [URSO]]); comandante(MB, ['Mountain', 'Forest'], 4);
});
prova(CX, '−3: exila criatura ou encantamento que você não controla até o encantamento alvo seu sair do campo', () => {
  const A = 'Propaganda', e = cena({ campo: [[0, CX], [0, A], [0, 'Rhystic Study'], [0, HG], [1, URSO], [1, SC], [1, SOL]] }); leal(e, CX, 4); const vi: string[] = []; ativa(e, CX, 1);
  resolveTudo(e, (p: any) => { if (p.tipo !== 'alvo') return -1; const ns = p.ops.map((o: any) => e.objs[o.o].n); vi.push(...ns); return ns.findIndex((n: string) => n === URSO || n === A); });
  igual([vi.sort(), noCampo(e, 1).sort(), naZona(e, 1, 'exilio'), objN(e, 0, CX).marc.loyalty], [[URSO, SC, A, 'Rhystic Study'].sort(), [SOL, SC].sort(), [URSO], 1]);
  M.mover(e, objN(e, 0, CX).id, 'cemiterio'); igual(naZona(e, 1, 'exilio'), [URSO], 'Calix sair não devolve');
  M.mover(e, objN(e, 0, A).id, 'cemiterio'); igual([noCampo(e, 1).sort(), naZona(e, 1, 'exilio')], [[URSO, SC, SOL].sort(), []]);
});
prova(CX, '−3: se o encantamento sai antes de resolver, nada é exilado', () => {
  const A = 'Propaganda', e = cena({ campo: [[0, CX], [0, A], [0, 'Rhystic Study'], [1, URSO], [1, SC], [1, 'Mountain']], mao: [[1, LB]] }); leal(e, CX, 4); ativa(e, CX, 1);
  for (let g = 0; e.perg?.tipo === 'alvo' && g < 4; g++) M.responder(e, 0); ok(e.pilha.length === 1, 'na pilha'); M.mover(e, objN(e, 0, A).id, 'cemiterio'); resolveTudo(e); igual([noCampo(e, 1).sort(), naZona(e, 1, 'exilio')], [[URSO, SC, 'Mountain'].sort(), []]);
});
prova(DI, '−3: lendárias para a mão, o resto ao cemitério com um Tesouro cada; pode ser comandante', () => {
  const e = cena({ campo: [[0, DI]] }); for (const n of [URSO, 'Sram, Senior Edificer', HG, LB]) e.por(0, n, { zona: 'grimorio' }); leal(e, DI, 5); ativa(e, DI, 1);
  resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === 'Sram, Senior Edificer'));
  igual([naZona(e, 0, 'mao'), naZona(e, 0, 'cemiterio').sort(), noCampo(e, 0).filter(n => n === 'Treasure').length, objN(e, 0, DI).marc.loyalty], [['Sram, Senior Edificer'], [URSO, HG, LB].sort(), 3, 2]);
  comandante(DI, ['Mountain', 'Plains', 'Swamp'], 4);
});
prova(TA, '+1 compra e exila com marcador; −3 conjura de graça a exilada e cria o Demônio; pode ser comandante', () => {
  const e = cena({ campo: [[0, TA]] }); e.por(1, LB, { zona: 'cemiterio' }); e.por(1, URSO, { zona: 'cemiterio' }); leal(e, TA, 4); ativa(e, TA, 0); resolveTudo(e, mira(e, LB));
  igual([naZona(e, 0, 'mao').length, naZona(e, 1, 'exilio'), naZona(e, 1, 'cemiterio'), objN(e, 0, TA).marc.loyalty], [1, [LB], [URSO], 5]); objN(e, 0, TA).lealTurno = 0; e.perg = null; M.avancar(e);
  const v = e.jogs[1].vida; ativa(e, TA, quantas(e, TA) - 1);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === LB));
  igual([v - e.jogs[1].vida, e.campo.filter((id: number) => e.objs[id].ctrl === 0 && e.objs[id].ficha).length, objN(e, 0, TA).marc.loyalty], [3, 1, 2]); comandante(TA, ['Island', 'Swamp'], 5);
});
prova(DY, '−X desvira X artefatos alvo; pode ser comandante', () => {
  const e = cena({ campo: [[0, DY], [0, SOL], [0, 'Arcane Signet'], [0, SC]] }); objN(e, 0, SOL).virada = objN(e, 0, 'Arcane Signet').virada = objN(e, 0, SC).virada = true; leal(e, DY, 4); ativa(e, DY, 1);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? 0 : p.ops.findIndex((o: any) => o.v === 2 || o.x === 2));
  igual([SOL, 'Arcane Signet', SC].map(n => objN(e, 0, n).virada), [false, false, true]); igual(objN(e, 0, DY).marc.loyalty, 2); comandante(DY, ['Island', 'Island'], 5);
});
prova(JC, 'pode ser seu comandante', () => comandante(JC, ['Plains', 'Island', 'Swamp', 'Mountain', 'Forest'], 5));
