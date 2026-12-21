// src/motor/testes/prova/mesa-wraith21-10.test.ts — WRAITHSEER nuvem 21/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, reprovada, cena as cenaBase, M, ok, igual, objN, ativa, resolveTudo, noCampo, ate, atacaCom, fecha } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const sem = { voce: 0, alvos: [], ilegal: {}, lki: {} } as any;
const lutam = (e: any, a: string, b: string) => {   // a criatura a (sua) luta com a b (do oponente)
  const A = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.n === a), B = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.n === b);
  M.executar(e, { op: 'lutar', em: 'este', com: { alvo: 0 } } as any, { ...sem, este: A.id, alvos: [[{ o: B.id, ts: B.ts }]] }, () => ({ a: 'nao' }));
};
const oferece = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };

// ── família "criatura que lutou neste turno" (filtro lutouNoTurno; fx/lutar.ts guarda e.turno.lutas) ──
const BR = 'Boxing Ring';
prova(BR, '{T}: ficha Tesouro só se você controla uma criatura que lutou neste turno', () => {
  const e = cena({ campo: [[0, BR], [0, 'Grizzly Bears'], [1, 'Llanowar Elves']], mao: [[0, 'Forest']] });
  ok(!oferece(e, BR), 'ninguém lutou');
  lutam(e, 'Grizzly Bears', 'Llanowar Elves');
  ok(oferece(e, BR), 'o Urso lutou: pode'); ativa(e, BR, 0); resolveTudo(e);
  igual(noCampo(e, 0).filter((n: string) => n === 'Treasure').length, 1, 'um Tesouro');
  e.turno.lutas = null; objN(e, 0, BR).virada = false; ok(!oferece(e, BR), 'outro turno: não');
});
prova('regra: lutar marca as duas criaturas (701.14a), mesmo com dano 0', 'a criatura do oponente que lutou não conta para você; objeto novo (400.7) não lutou', () => {
  const e = cena({ campo: [[0, BR], [0, 'Ornithopter'], [1, 'Llanowar Elves']], mao: [[0, 'Forest']] });
  ok(M.objetosQue(e, { tipo: ['Creature'], lutouNoTurno: true } as any, sem).length === 0, 'aceito e vazio');
  lutam(e, 'Ornithopter', 'Llanowar Elves');
  igual(M.objetosQue(e, { tipo: ['Creature'], lutouNoTurno: true } as any, sem).map((o: any) => o.n).sort(), ['Llanowar Elves', 'Ornithopter'], 'as duas, poder 0');
  const t = objN(e, 0, 'Ornithopter'); M.mover(e, t.id, 'mao'); M.mover(e, t.id, 'campo'); ok(!oferece(e, BR), 'voltou: outro objeto');
});

