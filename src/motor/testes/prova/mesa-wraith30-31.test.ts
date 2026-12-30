// src/motor/testes/prova/mesa-wraith30-31.test.ts — WRAITHSEER nuvem 30/12: reprovadas viradas por conserto de causa.
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { prova, cena as cenaBase, M, ok, igual, respE, resolveTudo, naZona, noCampo, objN, terrenos, ate, atacaCom, fecha, andaAte, conj, ativa, mais1 } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const GB = 'Grizzly Bears', HG = 'Hill Giant';
void noCampo; void ate; void atacaCom; void fecha; void andaAte; void mais1; void igual;
const alvoN = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;
/** responde cmdMao com a escolha dada (903.9b) e anota as perguntas vistas */
const cmdEsc = (e: any, n: string, quer: string, vistos: string[]) => (p: any) => { vistos.push(p.tipo); return p.tipo === 'cmdMao' ? p.ops.findIndex((o: any) => o.a === quer) : alvoN(e, n)(p); };

// ── família: op mover leva a escolha 903.9b ──
prova('regra: op mover passa a escolha 903.9b', 'devolver comandante à mão (Unsummon) pergunta ao dono: mão ou comando', () => {
  for (const quer of ['irPara', 'comando']) {
    const e = cena({ campo: [[0, 'Island'], [1, GB, { obj: { cmd: true } }]], mao: [[0, 'Unsummon']] }); const vistos: string[] = [];
    M.avancar(e); conj(e, 'Unsummon'); resolveTudo(e, cmdEsc(e, GB, quer, vistos));
    ok(vistos.includes('cmdMao'), 'pergunta 903.9b: ' + vistos);
    ok(quer === 'irPara' ? naZona(e, 1, 'mao').includes(GB) : !naZona(e, 1, 'mao').includes(GB), quer);
  }
});
prova('Sanctum of Eternity', '{2},{T}: Return target commander you own from the battlefield to your hand (dono escolhe a mão: vai para a mão)', () => {
  const e = cena({ campo: [[0, 'Sanctum of Eternity'], ...terrenos(2, 0, 'Wastes'), [0, GB, { obj: { cmd: true } }], [0, HG]] }); const vistos: string[] = [];
  M.avancar(e); ativa(e, 'Sanctum of Eternity'); resolveTudo(e, cmdEsc(e, GB, 'irPara', vistos));
  ok(naZona(e, 0, 'mao').includes(GB), 'comandante na mão'); ok(objN(e, 0, HG), 'o Gigante fica');
});
