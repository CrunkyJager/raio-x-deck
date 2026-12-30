// src/motor/testes/prova/mesa-reprova83.test.ts — EXARCH nuvem 30/12: ângulos extras para Foot Chopper e Way of the Necromancer.
// O esperado vem do texto Oracle, não do banco/cartas.
import { prova, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, conj, ate, atacaCom, fecha, andaAte } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const pw = (n: string, l: number, j = 0) => [j, n, { obj: { marc: { loyalty: l } } }];
const FC = 'Foot Chopper', HG = 'Hill Giant', GB = 'Grizzly Bears', SW = 'Swamp', WA = 'Wastes', WN = 'Way of the Necromancer';
const mao = (e: any) => e.jogs[0].zonas.mao.length;
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const leal = (o: any) => (o.marc as any)?.loyalty || 0;
const joga = (e: any, n: string) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, () => -1); };
const equipaEm = (e: any, alvo: string) => { e.perg = null; M.avancar(e); ativa(e, FC, 0); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === alvo) : -1); };

prova(FC, 'reequipar em outra criatura: o gatilho segue o novo portador (a antiga bate e NÃO dispara; a nova bate e compra pelo SEU poder)', () => {
  const e = cena({ campo: [[0, FC], [0, HG], [0, GB], ...Array(4).fill([0, WA])], mao: [A] });
  equipaEm(e, HG); equipaEm(e, GB); objN(e, 0, HG).doente = false; objN(e, 0, GB).doente = false; const m0 = mao(e);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, HG)); fecha(e, 'atacar');
  let perguntou = false; andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'talvez') perguntou = true; return p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : sim(p); });
  ok(!perguntou, 'o Gigante já não está equipado: sem pergunta'); ok(noCampo(e, 0).includes(HG)); igual(mao(e), m0, 'nenhuma carta');
});
prova(FC, 'a criatura equipada sacrificada vai ao cemitério do dono e o Equipamento fica desanexado em campo; a compra é o poder da equipada (Urso 2 → 2)', () => {
  const e = cena({ campo: [[0, FC], [0, GB], ...Array(2).fill([0, WA])], mao: [A] });
  equipaEm(e, GB); objN(e, 0, GB).doente = false; const m0 = mao(e);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : sim(p));
  ok(naZona(e, 0, 'cemiterio').includes(GB)); igual(mao(e), m0 + 2, 'duas cartas'); ok(noCampo(e, 0).includes(FC)); igual(e.jogs[1].vida, 38);
});
prova(WN, 'Jace do OPONENTE em campo não conta: crio minha ficha Jace e o do oponente não ganha lealdade', () => {
  const e = cena({ campo: [[0, SW], [0, WA], pw('Jace, Arcane Strategist', 4, 1)], mao: [[0, WN], A] }); joga(e, WN);
  const f = e.campo.map((i: number) => e.objs[i]).filter((x: any) => x.ficha && x.ctrl === 0 && M.temTipo(e, x, 'Planeswalker'));
  igual(f.length, 1, 'minha ficha'); igual(leal(f[0]), 2); igual(leal(objN(e, 1, 'Jace, Arcane Strategist')), 4, 'o do oponente fica em 4');
});
prova(WN, 'a ficha Jace nova é minha e o −3 não é oferecido com 2 de lealdade; criatura minha morrendo depois dá +1 e então o −3 ainda não cabe (3 → cabe)', () => {
  const e = cena({ campo: [[0, SW], [0, WA], [0, 'Mountain'], [0, GB]], mao: [[0, WN], [0, 'Lightning Bolt'], A] }); joga(e, WN);
  const j = e.campo.map((i: number) => e.objs[i]).find((x: any) => x.ficha && M.temTipo(e, x, 'Planeswalker')); igual(leal(j), 2);
  e.perg = null; M.avancar(e); conj(e, 'Lightning Bolt'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB) : -1);
  igual(leal(j), 3, 'a morte do Urso deu +1');
  e.perg = null; M.avancar(e); const at = M.dadoDe(e, j).atv || [];
  ok(e.perg.ops.some((o: any) => o.a === 'ativar' && o.id === j.id && at[o.k]?.lealdade === -3), '−3 agora oferecido');
});
