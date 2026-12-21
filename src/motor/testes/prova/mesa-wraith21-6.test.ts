// src/motor/testes/prova/mesa-wraith21-6.test.ts — WRAITHSEER nuvem 21/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, objN, naZona, resolveTudo, ativa, ate, atacaCom, fecha, terrenos, respE, andaAte } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const venci = (e: any) => !!e.fim && (e.fim.vencedor === 0 || e.fim.v === 0);
const prende = (e: any, eq: string, cri: string) => { const s = objN(e, 0, eq), u = objN(e, 0, cri); s.anexo = { id: u.id, ts: u.ts }; e.vCamada = (e.vCamada || 0) + 1; };

// ── família "não perde o jogo por ter 0 ou menos de vida" (est naoPerdeJogo com soVida: só 704.5a; o se da estática vale) ──
const MV = "Marina Vendrell's Grimoire", PW = 'Pact Weapon', URSO = 'Grizzly Bears';
prova(MV, 'sem tamanho máximo de mão e não perde por vida ≤ 0 (o jogo continua)', () => {
  const e = cena({ campo: [[0, MV]], mao: [[0, URSO]] }); igual(M.maoMax(e, 0), Infinity);
  e.jogs[0].vida = -3; M.avancar(e); ok(!e.fim, 'continua com vida negativa');
});
prova(MV, 'regra: só a vida; veneno ainda derrota (704.5c) e o Grimório não impede o oponente de vencer', () => {
  const e = cena({ campo: [[0, MV]], mao: [[0, URSO]] }); e.jogs[0].vida = 0; e.jogs[0].veneno = 10; M.avancar(e); ok(e.fim && !venci(e), 'veneno derrota');
  const f = cena({ campo: [[0, MV]], mao: [[0, URSO]] }); f.jogs[1].vida = 0; M.avancar(f); ok(venci(f), 'oponente com vida 0 perde e eu venço');
});
prova(MV, 'ao perder vida descarta essa quantidade; então, sem cartas na mão, perde o jogo', () => {
  const e = cena({ campo: [[0, MV]], mao: [[0, URSO], [0, 'Forest']] }); M.perderVida(e, 0, 1); e.perg = null; M.avancar(e); resolveTudo(e);
  ok(!e.fim, 'ficou 1 na mão'); igual(naZona(e, 0, 'mao').length, 1);
  M.perderVida(e, 0, 1); e.perg = null; M.avancar(e); resolveTudo(e); ok(e.fim && !venci(e), 'mão vazia: perdi ');
});
prova(PW, 'presa a uma criatura: não perde por vida ≤ 0; solta: perde (controle)', () => {
  const e = cena({ campo: [[0, PW], [0, URSO]], mao: [[0, URSO]] }); prende(e, PW, URSO); e.jogs[0].vida = 0; M.avancar(e); ok(!e.fim, 'equipando: continua');
  const f = cena({ campo: [[0, PW], [0, URSO]], mao: [[0, URSO]] }); f.jogs[0].vida = 0; M.avancar(f); ok(f.fim && !venci(f), 'solta: perdi');
});

// ── família "a mágica conjurada assim vai ao exílio em vez do cemitério" (op jogar sem duração com exilaAoSair → exPerm) ──
const DD = 'Deluxe Dragster', TG = 'Torrential Gearhulk', LB = 'Lightning Bolt';
const ehDe = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => (o.id ?? o.o) !== undefined && e.objs[o.id ?? o.o]?.n === n);
prova(DD, 'só pode ser bloqueado por Veículos', () => {
  const e = cena({ campo: [[0, DD], [1, URSO], [1, 'Smuggler\'s Copter']] }); const d = objN(e, 0, DD);
  ok(!M.bloqueiaEste(e, objN(e, 1, URSO), d), 'Urso não'); ok(M.bloqueiaEste(e, objN(e, 1, 'Smuggler\'s Copter'), d), 'Veículo sim');
});
prova(DD, 'dano de combate a jogador: conjura de graça instantânea/feitiço alvo do cemitério desse jogador; ela vai ao exílio', () => {
  const e = cena({ campo: [[0, DD], [0, URSO], [0, 'Hill Giant']] }); e.por(1, LB, { zona: 'cemiterio' }); e.por(1, URSO, { zona: 'cemiterio' });
  ativa(e, DD); resolveTudo(e, ehDe(e, 'Hill Giant')); ok(M.temTipo(e, objN(e, 0, DD), 'Creature'), 'tripulado');
  const v = e.jogs[1].vida; ate(e, 'atacar'); atacaCom(e, objN(e, 0, DD)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'alvo' && p.ops.some((o: any) => o.jog === 1) ? p.ops.findIndex((o: any) => o.jog === 1) : ehDe(e, LB)(p));
  igual([v - e.jogs[1].vida, naZona(e, 1, 'exilio'), naZona(e, 1, 'cemiterio')], [7, [LB], [URSO]], '4 + Bolt 3; o Bolt foi ao exílio do dono');
});
prova(TG, 'entra: conjura de graça instantânea alvo do seu cemitério; ela vai ao exílio em vez do cemitério', () => {
  const e = cena({ campo: terrenos(7, 0, 'Island'), mao: [[0, TG]] }); e.por(0, LB, { zona: 'cemiterio' }); const v = e.jogs[1].vida;
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === TG);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' && p.ops.some((o: any) => o.jog === 1) ? p.ops.findIndex((o: any) => o.jog === 1) : ehDe(e, LB)(p));
  igual([v - e.jogs[1].vida, naZona(e, 0, 'exilio'), naZona(e, 0, 'cemiterio')], [3, [LB], []]);
});
prova(TG, 'regra: o Bolt conjurado da mão (sem o Gearhulk) vai ao cemitério normalmente (controle)', () => {
  const e = cena({ campo: [[0, 'Mountain']], mao: [[0, LB]] }); M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1); igual([naZona(e, 0, 'cemiterio'), naZona(e, 0, 'exilio')], [[LB], []]);
});
