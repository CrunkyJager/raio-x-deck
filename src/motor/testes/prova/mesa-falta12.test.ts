// src/motor/testes/prova/mesa-falta12.test.ts — 18/12: trocar as cinco do topo pagando vida (Lim-Dûl's Vault), cópia com gatilho a mais
// (Estrid's Invocation), maior poder fixado ao conjurar (Lifestream's Blessing), terreno além dos outros tipos (Awakened Skyclave) e
// mana de qualquer tipo nas exiladas (Bloodsoaked Insight). Esperado: Oracle e rulings.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, conj, resolveTudo, terrenos, objN, podeConjurar, andaAte, respE } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const LV = "Lim-Dûl's Vault", EI = "Estrid's Invocation", LBL = "Lifestream's Blessing", IZ = 'Invasion of Zendikar', BI = 'Bloodsoaked Insight';
const URSO = 'Grizzly Bears', HG = 'Hill Giant', LB = 'Lightning Bolt', AN = 'Tempered Steel', OR = 'Ornithopter', CD = 'Colossal Dreadmaw';

const DEZ = ['Opt', 'Shock', 'Divination', 'Sol Ring', 'Ornithopter', URSO, HG, LB, CD, 'Llanowar Elves'];   // a última é o topo
const cofre = (trocas: number, vida = 40) => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Swamp']], mao: [[0, LV]] }); for (const n of DEZ) e.por(0, n, { zona: 'grimorio' });
  e.jogs[0].vida = vida; M.avancar(e); conj(e, LV); const vistas: string[][] = []; let t = 0;
  resolveTudo(e, (p: any) => {
    if (p.ctx?.op !== 'trocarTopo') return -1;
    vistas.push(p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n).sort());
    return t++ < trocas ? p.ops.findIndex((o: any) => o.id !== undefined) : p.ops.findIndex((o: any) => o.a === 'nenhum');
  });
  return { e, vistas, g: naZona(e, 0, 'grimorio') };
};
const ord = (a: string[]) => a.slice().sort();
prova(LV, 'sem pagar: as cinco olhadas voltam ao topo e a vida não muda', () => {
  const { e, vistas, g } = cofre(0);
  igual(vistas, [ord(DEZ.slice(5))]); igual([ord(g.slice(-5)), g.length, e.jogs[0].vida], [ord(DEZ.slice(5)), 40, 40]);
});
prova(LV, 'pagou 1: vê as cinco seguintes, que ficam no topo; as primeiras não somem do grimório', () => {
  const { e, vistas, g } = cofre(1);
  igual(vistas, [ord(DEZ.slice(5)), ord(DEZ.slice(0, 5))]); igual([ord(g.slice(-5)), g.length, e.jogs[0].vida], [ord(DEZ.slice(0, 5)), 40, 39]);
  ok(DEZ.slice(5).every(n => g.slice(0, -5).includes(n)), 'as trocadas seguem no grimório');
});
prova(LV, 'pode pagar várias vezes: com 40 cartas, oito trocas dão a volta e mostram as primeiras cinco de novo', () => {
  const { e, vistas } = cofre(8); igual([vistas.length, vistas[8], e.jogs[0].vida], [9, vistas[0], 32]);
});
prova(LV, 'a ordem do topo é de quem conjurou: a última escolhida é a que se compra', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Swamp']], mao: [[0, LV]] }); for (const n of DEZ) e.por(0, n, { zona: 'grimorio' }); M.avancar(e); conj(e, LV);
  const quero = [CD, LB, 'Llanowar Elves', HG, URSO];
  resolveTudo(e, (p: any) => p.ctx?.op === 'trocarTopo' ? p.ops.findIndex((o: any) => o.a === 'nenhum')
    : p.ctx?.op === 'reordenarTopo' ? p.ops.findIndex((o: any) => e.objs[o.id].n === quero.find(n => p.ops.some((x: any) => e.objs[x.id].n === n))) : -1);
  igual(naZona(e, 0, 'grimorio').slice(-5), quero);
});
prova(LV, 'o computador (agente básico) não paga até morrer', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Swamp']], mao: [[0, LV]] }); M.avancar(e); conj(e, LV); resolveTudo(e); igual(e.jogs[0].vida, 40);
});

const invoca = (outros: any[]) => {
  const e = cena({ campo: [...terrenos(3, 0, 'Island'), ...outros], mao: [[0, EI]] }); M.avancar(e); conj(e, EI);
  resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => o.a === 'sim' || e.objs[o.id ?? o.o]?.n === AN)); return e;
};
const manutencao = (e: any, sim: boolean) => {
  const f = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === (sim ? 'sim' : 'nao')) : p.ops.findIndex((o: any) => e.objs[o.id ?? o.o]?.n === AN);
  andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f);
};
const copias = (e: any) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ctrl === 0 && M.dadoDe(e, o).n === AN);
prova(EI, 'copia o Tempered Steel: o Ornithopter 0/2 fica com 4 de poder (+2 de cada)', () => {
  const e = invoca([[0, AN], [0, OR]]); igual([copias(e).length, M.poder(e, objN(e, 0, OR))], [2, 4]);
});
prova(EI, 'na sua manutenção pode exilar e voltar: é um objeto novo, que escolhe a cópia de novo', () => {
  const e = invoca([[0, AN], [0, OR]]), eu = (x: any) => x.campo.map((i: number) => x.objs[i]).find((o: any) => o.clone), ts = eu(e).ts;
  manutencao(e, true); ok(eu(e) && eu(e).ts !== ts, 'saiu e voltou'); igual([copias(e).length, M.poder(e, objN(e, 0, OR))], [2, 4]);
});
prova(EI, 'se não quiser, ela fica como está', () => {
  const e = invoca([[0, AN], [0, OR]]), eu = (x: any) => x.campo.map((i: number) => x.objs[i]).find((o: any) => o.clone), ts = eu(e).ts;
  manutencao(e, false); igual([eu(e).ts, copias(e).length], [ts, 2]);
});

const bencao = (antes: (e: any) => void = () => {}) => {
  const e = cena({ campo: [...terrenos(6, 0, 'Forest'), [0, URSO], [0, HG], [1, CD]], mao: [[0, LBL]] }); M.avancar(e);
  const m = e.jogs[0].zonas.mao.length; conj(e, LBL); antes(e); resolveTudo(e); return [e.jogs[0].zonas.mao.length - m + 1, e.jogs[0].vida];
};
prova(LBL, 'compra o maior poder entre as suas criaturas (3); da mão não ganha vida', () => { igual(bencao(), [3, 40]); });
prova(LBL, 'o número é o de quando conjurou: a criatura sumir ou uma maior entrar antes de resolver não muda', () => {
  igual(bencao(e => M.mover(e, objN(e, 0, HG).id, 'cemiterio')), [3, 40], 'sumiu'); igual(bencao(e => e.por(0, CD)), [3, 40], 'entrou maior');
});
prova(LBL, 'prevista e conjurada do exílio: também ganha o dobro de vida', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Forest'), [0, HG]], mao: [[0, LBL]] }); M.avancar(e); respE(e, (o: any) => o.a === 'prever' && e.objs[o.id].n === LBL);
  for (const p of ['manutencao', 'principal1', 'manutencao', 'principal1']) andaAte(e, p);
  e.perg = null; M.avancar(e); const m = e.jogs[0].zonas.mao.length, v = e.jogs[0].vida; conj(e, LBL); resolveTudo(e);
  igual([e.jogs[0].zonas.mao.length - m, e.jogs[0].vida - v], [3, 6]);
});

prova(IZ, 'derrotada, volta como Awakened Skyclave: criatura 4/4 que também é terreno', () => {
  const e = cena({ campo: [[0, IZ]] }); e.pend = []; const b = objN(e, 0, IZ);
  M.executar(e, { op: 'dano', qtd: 3, em: { alvo: 0 } }, { voce: 1, ilegal: {}, lki: {}, alvos: [[{ o: b.id, ts: b.ts }]], defAlvos: [{}] } as any, null as any);
  M.abe(e); M.avancar(e); resolveTudo(e, (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'jogar') : -1);
  const a = objN(e, 0, IZ); igual(a.face, 0); igual([M.temTipo(e, a, 'Creature'), M.temTipo(e, a, 'Land'), M.poder(e, a), M.resistencia(e, a)], [true, true, 4, 4]);
});

prova(BI, 'exila três do oponente e as conjura com mana de qualquer tipo', () => {
  const e = cena({ campo: terrenos(9, 0, 'Swamp'), mao: [[0, BI]] }); for (const n of [URSO, LB, 'Opt']) e.por(1, n, { zona: 'grimorio' });
  M.avancar(e); conj(e, BI); resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => o.jog === 1));
  igual(ord(naZona(e, 1, 'exilio')), ord([URSO, LB, 'Opt'])); igual([URSO, LB, 'Opt'].map(n => podeConjurar(e, n)), [true, true, true], 'só com Pântanos');
  conj(e, URSO); resolveTudo(e); ok(noCampo(e, 0).includes(URSO), 'entra sob o seu controle');
});
