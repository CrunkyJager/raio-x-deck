// src/motor/testes/prova/mesa-falta2.test.ts — 18/12: cartas jogadas que tinham um pedaço do texto em "falta" no banco.
// O esperado vem do texto Oracle (db/*.json), não do banco/cartas. O grimório da cena é só Wastes.
import { prova, cena as cenaBase, M, ok, igual, resolveTudo, naZona, objN, terrenos, respE, conj, podeConjurar } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const mao = (e: any, j = 0) => naZona(e, j, 'mao'), cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio'), grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const marc = (o: any, t: string) => (o.marc as any)?.[t] || 0;
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const noTopo = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };

// ───────── Notion Thief
const NT = 'Notion Thief';
prova(NT, 'o oponente compraria 2 fora da etapa dele (Sign in Blood nele): eu compro as 2 e ele perde 2 de vida', () => {
  const e = cena({ campo: [[0, NT], [0, 'Swamp'], [0, 'Swamp']], mao: [[0, 'Sign in Blood'], A] }); const a = mao(e).length, b = mao(e, 1).length; joga(e, 'Sign in Blood', alvoJ(1)); igual(e.jogs[1].vida, 38); igual(mao(e, 1).length, b, 'ele não compra'); igual(mao(e).length, a - 1 + 2, 'eu compro');
});
prova(NT, 'a primeira compra da etapa de compra dele é normal; minhas compras também', () => {
  const e = cena({ campo: [[0, NT]], mao: [A] }); e.turno.ativo = 1; e.turno.passo = 'compra'; const b = mao(e, 1).length, a = mao(e).length; M.comprar(e, 1, 2); igual(mao(e, 1).length, b + 1, 'só a primeira'); igual(mao(e).length, a + 1, 'a segunda é minha');
  M.comprar(e, 0, 1); igual(mao(e).length, a + 2, 'a minha compra não muda');
});
prova(NT, 'uma Notion Thief de cada lado: cada substituição vale uma vez só, sem laço (614.5)', () => {
  const e = cena({ campo: [[0, NT], [1, NT]], mao: [A] }); const a = mao(e).length, b = mao(e, 1).length; M.comprar(e, 1, 1); igual([mao(e).length - a, mao(e, 1).length - b], [0, 1], 'a minha troca a dele, a dele troca a minha de volta');
});

// ───────── Vorinclex, Monstrous Raider
const VO = 'Vorinclex, Monstrous Raider';
const poeCom = (quem: number, alvo: any, e: any, q: number) => { e.agente = quem; const r = M.porMarcadores(e, alvo, '+1/+1', q); e.agente = undefined; return r; };
prova(VO, 'eu ponho: dobra; oponente põe: metade para baixo (3 vira 1, 1 vira nenhum)', () => {
  const e = cena({ campo: [[0, VO], [0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [A] }); const u = objN(e, 0, 'Grizzly Bears'), g = objN(e, 1, 'Hill Giant'); poeCom(0, u, e, 2); igual(marc(u, '+1/+1'), 4); poeCom(1, g, e, 3); igual(marc(g, '+1/+1'), 1); igual(poeCom(1, g, e, 1), 0); igual(marc(g, '+1/+1'), 1);
});
prova(VO, 'planeswalker do oponente entra com metade da lealdade (Jace Beleren 3 → 1); o meu com o dobro (6)', () => {
  const e = cena({ campo: [[0, VO], ...terrenos(3, 0, 'Island')], mao: [[0, 'Jace Beleren'], A] }); joga(e, 'Jace Beleren'); igual(marc(objN(e, 0, 'Jace Beleren'), 'loyalty'), 6);
  const f = cena({ campo: [[1, VO], ...terrenos(3, 0, 'Island')], mao: [[0, 'Jace Beleren'], A] }); joga(f, 'Jace Beleren'); igual(marc(objN(f, 0, 'Jace Beleren'), 'loyalty'), 1);
});

// ───────── Aven Mindcensor
const AM = 'Aven Mindcensor';
const tutor = (dono: number | null, fundo: boolean) => { const e = cena({ campo: [...(dono === null ? [] : [[dono, AM]]), [0, 'Swamp'], [0, 'Swamp']], mao: [[0, 'Demonic Tutor'], A] }); const s = noTopo(e, 'Sol Ring'); if (fundo) for (let i = 0; i < 4; i++) noTopo(e, 'Wastes'); void s;
  let viu: number[] = []; joga(e, 'Demonic Tutor', (p: any) => { if (p.tipo !== 'buscar') return -1; viu = p.ops.filter((o: any) => o.id !== undefined).map((o: any) => o.id); const k = p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === 'Sol Ring'); return k >= 0 ? k : 0; }); return { e, viu }; };
prova(AM, 'oponente procura só nas quatro do topo: Sol Ring em 5º não é achado; no topo é', () => {
  const a = tutor(1, true); igual(a.viu.length, 4, 'vê quatro'); ok(!mao(a.e).includes('Sol Ring')); const b = tutor(1, false); ok(mao(b.e).includes('Sol Ring'));
});
prova(AM, 'quem controla a Mindcensor procura no grimório todo', () => { const a = tutor(0, true); ok(a.viu.length > 4); ok(mao(a.e).includes('Sol Ring')); });

// ───────── Bruvac the Grandiloquent
const BR = 'Bruvac the Grandiloquent';
prova(BR, 'oponente mói o dobro; eu moo o normal; duas Bruvac em lados diferentes não se somam', () => {
  const e = cena({ campo: [[0, BR]], mao: [A] }); const g = [grim(e), grim(e, 1)]; for (const j of [0, 1]) M.executar(e, { op: 'moer', quem: 'voce', qtd: 3 }, { voce: j, este: -1, alvos: [], ilegal: {}, lki: {} }, null); igual([g[0] - grim(e), g[1] - grim(e, 1)], [3, 6]); igual(cemit(e, 1).length, 6);
});

// ───────── Defense Grid
const DG = 'Defense Grid';
prova(DG, 'no meu turno pago o normal; no turno do oponente a mesma mágica custa {3} a mais (vale para os dois lados)', () => {
  const e = cena({ campo: [[1, DG], [0, 'Mountain']], mao: [[0, 'Lightning Bolt'], A] }); ok(podeConjurar(e, 'Lightning Bolt'), 'meu turno: {R}');
  const bolt = e.jogs[0].zonas.mao.map((i: number) => e.objs[i]).find((o: any) => o.n === 'Lightning Bolt'); igual(M.aumentoMag(e, 0, bolt), 0); igual(M.aumentoMag(e, 1, bolt), 3, 'fora do turno dele'); e.turno.ativo = 1; igual(M.aumentoMag(e, 0, bolt), 3); igual(M.aumentoMag(e, 1, bolt), 0);
});

// ───────── Gifts Ungiven / Intuition: quem escolhe é o oponente alvo
for (const [n, ache, naMao] of [['Gifts Ungiven', 4, 2], ['Intuition', 3, 1]] as [string, number, number][])
  prova(n, `procuro ${ache}; o oponente escolhe quais 2 vão ao meu cemitério e ${naMao} fica${naMao > 1 ? 'm' : ''} na minha mão`, () => {
    const e = cena({ campo: terrenos(4, 0, 'Island'), mao: [[0, n], A] }); const nomes = ['Sol Ring', 'Lightning Bolt', 'Grizzly Bears', 'Hill Giant'].slice(0, ache); for (const x of nomes) noTopo(e, x);
    const quem = new Set<number>(); let k = 0; joga(e, n, ou(alvoJ(1), (p: any) => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === nomes[k] && ++k > 0) : -1, (p: any) => { if (p.tipo === 'escolherCarta') quem.add(p.j); return -1; }));
    igual([...quem], [1], 'só o oponente escolhe'); igual(cemit(e).filter((x: string) => nomes.includes(x)).length, 2); igual(mao(e).filter((x: string) => nomes.includes(x)).length, naMao);
  });
