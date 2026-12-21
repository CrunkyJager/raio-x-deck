// src/motor/testes/prova/mesa-wraith21-6.test.ts — WRAITHSEER nuvem 21/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, objN, naZona, resolveTudo } from './ajuda';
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
