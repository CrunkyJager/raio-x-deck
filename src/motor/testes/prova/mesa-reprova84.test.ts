// src/motor/testes/prova/mesa-reprova84.test.ts — EXARCH nuvem 30/12: ângulos extras para Chandra, Novice Pyromancer e Gruesome Slaughter (611.2c).
// O esperado vem do texto Oracle, não do banco/cartas.
import { prova, cena as cenaBase, M, ok, igual, ativa, resolveTudo, objN, conj } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const pw = (n: string, l: number, j = 0) => [j, n, { obj: { marc: { loyalty: l } } }];
const CN = 'Chandra, Novice Pyromancer', GS = 'Gruesome Slaughter', GM = 'Gold Myr', WE = 'Wurmcoil Engine', WA = 'Wastes';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const habil = (e: any, n: string, k: number) => { e.perg = null; M.avancar(e); ativa(e, n, k); resolveTudo(e, () => -1); };
const joga = (e: any, n: string) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, () => -1); };
const elemental = (e: any, j = 0) => M.criarFicha(e, j, { pt: [2, 2], cores: 'R', tipos: ['Creature'], sub: ['Elemental'] } as any);
const temAtiv = (e: any, n: string, j = 0) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n && e.objs[o.id].ctrl === j); };

prova(CN, '+1 (611.2c): o Elemental que já existia mantém +2/+0 quando outro entra depois; o novo, meu ou do oponente, fica 2/2', () => {
  const e = cena({ campo: [pw(CN, 5)], mao: [A] }); const velho = elemental(e, 0); habil(e, CN, 0);
  const novo = elemental(e, 0), dele = elemental(e, 1);
  igual(pt(e, velho), [4, 2], 'o antigo segue 4/2'); igual(pt(e, novo), [2, 2], 'o novo não'); igual(pt(e, dele), [2, 2], 'o do oponente não');
});
prova(CN, '+1 sem nenhum Elemental em campo: não faz nada agora e nada ganha depois (mesmo turno)', () => {
  const e = cena({ campo: [pw(CN, 5)], mao: [A] }); habil(e, CN, 0); igual(objN(e, 0, CN).marc.loyalty, 6);
  igual(pt(e, elemental(e, 0)), [2, 2]); igual(pt(e, elemental(e, 0)), [2, 2]);
});

prova(GS, '611.2c: Gold Myr que entra depois da mágica não ganha a habilidade; o Wurmcoil que já estava segue com ela', () => {
  const e = cena({ campo: [[0, WE], ...Array(9).fill([0, WA])], mao: [[0, GS], [0, GM], A] }); joga(e, GS); ok(temAtiv(e, WE), 'Wurmcoil ganhou');
  joga(e, GM); const m = objN(e, 0, GM); m.doente = false; ok(!temAtiv(e, GM), 'Gold Myr tardio: só a mana dele, sem "{T}: dano"');
  ok(temAtiv(e, WE), 'Wurmcoil mantém');
});
prova(GS, 'criatura incolor do oponente (ficha) que entra depois, ou já em campo, não ganha; a minha de antes ganha só ela', () => {
  const e = cena({ campo: [[0, GM], [1, WE], ...Array(6).fill([0, WA])], mao: [[0, GS], A] }); joga(e, GS);
  ok(temAtiv(e, GM, 0), 'minha ganha'); ok(!temAtiv(e, WE, 1), 'a do oponente não');
});
