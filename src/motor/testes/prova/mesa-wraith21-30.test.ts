// src/motor/testes/prova/mesa-wraith21-30.test.ts — WRAITHSEER nuvem 21/12 (faltas 21-30): faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e); };
const IS = 'Island';

// ── família "o oponente pula o turno extra" (subst turnoExtra já existia: Trouble in Pairs) ──
const SH = 'Stranglehold';
prova(SH, 'If an opponent would begin an extra turn, that player skips that turn instead (o meu não)', () => {
  for (const [quem, pula] of [[1, true], [0, false]] as const) {
    const e = cena({ campo: [[0, SH]] }); (e.turnosExtra ||= []).push(quem);
    igual(M.pulaTurnoExtra(e, quem), pula, 'jogador ' + quem);
  }
  const s = cena({ campo: [] }); igual(M.pulaTurnoExtra(s, 1), false, 'controle: sem o encantamento ninguém pula');
});
prova(SH, 'Your opponents can\'t search libraries (o que já saía certo)', () => {
  ok(JSON.stringify(M.dadoDe(cena({ campo: [[0, SH]] }), objN(cena({ campo: [[0, SH]] }), 0, SH)).est).includes('oponentesNaoProcuram'));
});

// ── família warp (palavra dobra já existia: Haliya) ──
const SV = 'Starfield Vocalist';
prova(SV, 'Warp {1}{U}: com só duas Ilhas entra pela dobra e é exilada no próximo final', () => {
  const e = cena({ campo: [...terrenos(2, 0, IS)], mao: [[0, SV]] }); conjura(e, SV);
  ok(noCampo(e, 0).includes(SV), 'entrou por {1}{U}'); andaAte(e, 'final'); andaAte(e, 'limpeza');
  ok(naZona(e, 0, 'exilio').includes(SV), 'exilada no final');
});
prova(SV, 'controle: com {3}{U} pode conjurar pelo custo cheio e ficar', () => {
  const e = cena({ campo: [...terrenos(4, 0, IS)], mao: [[0, SV]] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === SV);
  resolveTudo(e, (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v && !o.v.dobra) : -1);
  andaAte(e, 'final'); andaAte(e, 'limpeza'); ok(noCampo(e, 0).includes(SV), 'pelo custo cheio fica');
});

// ── família "escolha um modo que ainda não foi escolhido" sem prazo (escolhe.naoRepete: memória pela vida do objeto) ──
import { escolherModos } from '../../pilha/modos';
import { ate, atacaCom, fecha } from './ajuda';
const HC = 'Silent Hallcreeper';
const modosDe = (e: any, o: any, pega: number) => {
  const g = M.dadoDe(e, o).gat[0], f = g.fx[0]; let vistos: number[] = [];
  const r = escolherModos(e, 0, g as any, f, ((_j: number, _t: string, ops: any[]) => { vistos = ops.map((x: any) => x.m); return ops.find((x: any) => x.m === pega) || ops[0]; }) as any, o.id);
  return [vistos, r];
};
prova(HC, 'dano de combate a jogador: escolhe um modo que não foi escolhido (o 1º ataque oferece os três; o +1/+1 x2 resolve)', () => {
  const e = cena({ campo: [[0, HC], [0, 'Grizzly Bears']] }); const h = objN(e, 0, HC);
  ate(e, 'atacar'); atacaCom(e, h); fecha(e, 'atacar');
  const vistos: number[][] = [];
  andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'modo') { vistos.push(p.ops.map((x: any) => x.m)); return p.ops.findIndex((x: any) => x.m === 0); } return -1; });
  igual(vistos, [[0, 1, 2]], 'os três'); igual((objN(e, 0, HC).marc as any)['+1/+1'], 2);
  igual(modosDe(e, objN(e, 0, HC), 1), [[1, 2], [1]], 'no próximo dano: só os que faltam (o +1/+1 já foi)');
  igual(modosDe(e, objN(e, 0, HC), 2)[0], [2], 'e depois só o último');
});
prova('regra: modo "que não foi escolhido" vale pela vida do objeto (700.2, 400.7)', 'outro turno não zera; saiu e voltou ao campo é outro objeto e zera; controle naoRepeteNoTurno zera no turno seguinte', () => {
  const e = cena({ campo: [[0, HC], [0, 'Grizzly Bears']] }); const h = objN(e, 0, HC);
  modosDe(e, h, 0); e.turno.n += 2; igual(modosDe(e, h, 1)[0], [1, 2], 'outro turno: continua sem o 0');
  M.mover(e, h.id, 'mao'); M.mover(e, h.id, 'campo'); igual(modosDe(e, objN(e, 0, HC), 0)[0], [0, 1, 2], 'objeto novo');
  const m = cena({ campo: [[0, 'Monument to Endurance']] }); const mo = objN(m, 0, 'Monument to Endurance');
  const f = M.dadoDe(m, mo).gat[0].fx[0]; let vistos: number[] = [];
  const pede = (pega: number) => escolherModos(m, 0, { fx: [f] } as any, f, ((_j: number, _t: string, ops: any[]) => { vistos = ops.map((x: any) => x.m); return ops.find((x: any) => x.m === pega) || ops[0]; }) as any, mo.id);
  pede(0); pede(1); igual(vistos, [1, 2]); m.turno.n += 1; pede(2); igual(vistos, [0, 1, 2], 'no turno: zera');
});

