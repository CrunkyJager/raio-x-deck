// src/motor/testes/prova/mesa-reprova82.test.ts — EXARCH nuvem 30/12: ângulos extras para Experimental Synthesizer, Junk Jet, Vivien on the Hunt e Gruesome Slaughter.
// O esperado vem do texto Oracle, não do banco/cartas. O grimório da cena é só Wastes (o topo é o fim da lista).
import { prova, reprovada, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, andaAte } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const T = (n: number, t: string) => terrenos(n, 0, t);
const pw = (n: string, l: number, j = 0) => [j, n, { obj: { marc: { loyalty: l } } }];
const GB = 'Grizzly Bears', HG = 'Hill Giant', MT = 'Mountain', FO = 'Forest', WA = 'Wastes', OR = 'Ornithopter';
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const exilio = (e: any) => naZona(e, 0, 'exilio'), mao = (e: any) => naZona(e, 0, 'mao'), cemit = (e: any) => naZona(e, 0, 'cemiterio');
const pode = (e: any, n: string) => M.opcoesPrioridade(e, 0).some((o: any) => (o.a === 'conjurar' || o.a === 'terreno') && e.objs[o.id].n === n);
const esperaMeuTurno = (e: any) => { e.jogs[0].zonas.mao.length = 0; const n0 = e.turno.n; for (let g = 0; g < 8 && !(e.turno.ativo === 0 && e.turno.n > n0); g++) { andaAte(e, 'manutencao'); andaAte(e, 'principal1'); } };
const recusa = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1;
const ES = 'Experimental Synthesizer', VV = 'Vivien on the Hunt', GS = 'Gruesome Slaughter', JJ = 'Junk Jet';
const temAtiv = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };

prova(ES, 'Oracle "until end of turn": a carta exilada ao entrar não é jogável no turno seguinte', () => {
  const e = cena({ campo: [[0, MT], [0, FO], [0, FO]], mao: [[0, ES], A] }); noGrim(e, GB); joga(e, ES, recusa); ok(exilio(e).includes(GB), 'Urso exilado');
  esperaMeuTurno(e); ok(exilio(e).includes(GB), 'segue exilado'); ok(!pode(e, GB), 'permissão acabou');
});
prova(ES, 'terreno exilado só vale como UMA jogada de terreno: com a jogada do turno já usada (Forest da mão) o Forest exilado não é oferecido', () => {
  const e = cena({ campo: [[0, MT]], mao: [[0, ES], [0, FO], A] }); noGrim(e, FO); joga(e, ES); ok(exilio(e).includes(FO));
  respE(e, (o: any) => o.a === 'terreno' && e.objs[o.o ?? o.id].n === FO && naZona(e, 0, 'mao').includes(FO) && e.objs[o.id].zona === 'mao');
  ok(!pode(e, FO), 'sem segunda jogada de terreno');
});
prova(JJ, 'Oracle da Junk "exile… you may play that card this turn": sem jogar, no turno seguinte a carta continua exilada e não é jogável', () => {
  const e = cena({ campo: [[0, MT], [0, FO], [0, FO], [0, FO]], mao: [[0, JJ], A] }); noGrim(e, GB); joga(e, JJ); e.perg = null; M.avancar(e); ativa(e, 'Junk', 0); resolveTudo(e, recusa);
  ok(exilio(e).includes(GB), 'exilado'); esperaMeuTurno(e); ok(!pode(e, GB), 'permissão acabou');
});
prova(JJ, 'Oracle da Junk "activate only as a sorcery": no passo final do turno a ficha não oferece a habilidade', () => {
  const e = cena({ campo: [[0, MT], [0, FO], [0, FO], [0, FO]], mao: [[0, JJ], A] }); joga(e, JJ); ok(e.campo.some((id: number) => e.objs[id].n === 'Junk'), 'ficha'); e.turno.passo = 'final'; ok(!temAtiv(e, 'Junk'), 'só como feitiço');
});

prova(VV, '+1 sem nenhuma criatura entre as cinco moídas: as cinco vão ao cemitério, nada vai à mão, lealdade 5', () => {
  const e = cena({ campo: [pw(VV, 4)], mao: [A] }); for (let i = 0; i < 5; i++) noGrim(e, WA); const m0 = mao(e).length;
  e.perg = null; M.avancar(e); ativa(e, VV, 1); resolveTudo(e); igual(mao(e).length, m0, 'mão igual'); igual(cemit(e).filter((n: string) => n === WA).length, 5); igual(objN(e, 0, VV).marc.loyalty, 5);
});
prova(VV, '+1 com só duas cartas no grimório: mói as duas (sem erro) e a criatura moída pode ir à mão', () => {
  const e = cena({ campo: [pw(VV, 4)], mao: [A] }); e.jogs[0].zonas.grimorio.length = 0; noGrim(e, GB); noGrim(e, WA);
  e.perg = null; M.avancar(e); ativa(e, VV, 1); resolveTudo(e); igual(naZona(e, 0, 'grimorio').length, 0, 'grimório vazio'); ok(mao(e).includes(GB), 'Urso na mão'); ok(cemit(e).includes(WA));
});

reprovada(GS, 'Oracle "creatures you control" (611.2c): criatura incolor que entra DEPOIS de resolver não ganha a habilidade', 'o efeito temporário é contínuo e vale também para criatura incolor que entra depois da resolução (o Ornithopter conjurado depois oferece o ativar); Oracle/CR 611.2c: só as que já estavam em jogo', () => {
  const e = cena({ campo: [[0, 'Wurmcoil Engine'], ...T(6, WA)], mao: [[0, GS], A] }); joga(e, GS); ok(temAtiv(e, 'Wurmcoil Engine'), 'Wurmcoil ganhou');
  joga(e, OR); ok(noCampo(e, 0).includes(OR), 'Ornithopter conjurado depois'); const o = objN(e, 0, OR); o.doente = false; e.perg = null; M.avancar(e);
  igual(e.perg.ops.filter((o2: any) => o2.a === 'ativar' && e.objs[o2.id].n === OR).length, 0, 'Ornithopter que entrou depois não ganha');
});
