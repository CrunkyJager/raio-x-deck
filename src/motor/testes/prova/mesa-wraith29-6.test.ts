// src/motor/testes/prova/mesa-wraith29-6.test.ts — WRAITHSEER nuvem 29/12: cartas com "falta" consertadas pela causa. Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const alvoN = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;
const GB = 'Grizzly Bears', SD = 'Balefire Dragon';

// ── Glider Staff ── família: airbend (já no motor; faltava o dado)
const GS = 'Glider Staff';
prova(GS, 'ao entrar, airbend no Grizzly Bears dele: exilado; o dono pode conjurá-lo do exílio por {2}', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Plains'), [1, GB]], mao: [[0, GS]] }); conjura(e, GS, alvoN(e, GB));
  ok(noCampo(e, 0).includes(GS)); ok(naZona(e, 1, 'exilio').includes(GB), 'Urso exilado');
  const o = e.objs[e.jogs[1].zonas.exilio.find((id: number) => e.objs[id].n === GB)];
  ok(M.permJogar(e, 1, o), 'dono pode conjurar do exílio');
});
prova(GS, 'controle: "up to one" — sem alvo, entra e nada sai; equipada ganha +1/+1 e voar', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Plains')], mao: [[0, GS]] }); conjura(e, GS);
  ok(noCampo(e, 0).includes(GS)); const d = M.dadoDe(e, objN(e, 0, GS)); igual([d.est[0].p, d.est[0].r, d.est[0].kw[0].k], [1, 1, 'voar']);
});

// ── Invasion of Tarkir ── família: revelar quantas quiser da mão (escolherObjeto conta em resultado)
const IT = 'Invasion of Tarkir';
const revela = (e: any, n: number) => { let k = 0; return (p: any) => p.tipo === 'escolha' ? (k++ < n ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === SD) : p.ops.findIndex((o: any) => o.a === 'nenhum')) : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1; };
prova(IT, 'revela dois Dragões da mão: X = 2 + 2 = 4 de dano no oponente', () => {
  const e = cena({ campo: terrenos(2, 0, 'Mountain'), mao: [[0, IT], [0, SD], [0, SD], [0, GB]] }); conjura(e, IT, revela(e, 2));
  igual(e.jogs[1].vida, 36, 'tomou 4'); igual(naZona(e, 0, 'mao').filter((n: string) => n === SD).length, 2, 'revelar não tira da mão');
});
prova(IT, 'controle: sem revelar, 2 de dano; o Urso não é Dragão e não é oferecido; ela não é alvo dela mesma', () => {
  const e = cena({ campo: terrenos(2, 0, 'Mountain'), mao: [[0, IT], [0, GB]] }); let urso = false, ela = false;
  conjura(e, IT, (p: any) => { if (p.tipo === 'escolha' && p.ops.some((o: any) => o.id !== undefined && e.objs[o.id].n === GB)) urso = true;
    if (p.tipo === 'alvo' && p.ops.some((o: any) => o.o !== undefined && e.objs[o.o].n === IT)) ela = true; return revela(e, 0)(p); });
  igual(e.jogs[1].vida, 38, 'tomou 2'); ok(!urso, 'Urso não'); ok(!ela, 'não mira a si');
});
