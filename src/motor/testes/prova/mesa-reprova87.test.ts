// src/motor/testes/prova/mesa-reprova87.test.ts — EXARCH nuvem 30/12: ângulos extras ao reprovar de novo as consertadas do wraith30-24 (3 jogadores, marcador sem a fonte, sem Satoru, sem Light-Paws). Esperado: Oracle.
import { prova, cena, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, ate, atacaCom, fecha } from './ajuda';
const vida = (e: any, j: number) => e.jogs[j].vida;
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const GB = 'Grizzly Bears', HG = 'Hill Giant', IS = 'Island', SW = 'Swamp';

// Hostile Hostel // Creeping Inn: cada oponente perde X (3 jogadores: os dois)
const HH = 'Hostile Hostel';
prova(HH, '3 jogadores: Creeping Inn exila o Urso do cemitério de um oponente e CADA oponente perde 1; você ganha 1 (só uma vez)', () => {
  const e = cena({ jogs: 3, campo: [[0, HH], [1, GB, { zona: 'cemiterio' }]] }); const h = objN(e, 0, HH); h.face = 0; h.doente = false; h.entrouT = -1; e.vCamada = (e.vCamada || 0) + 1;
  const v = [0, 1, 2].map(j => vida(e, j));
  ate(e, 'atacar'); atacaCom(e, e.objs[h.id]); fecha(e, 'atacar');
  resolveTudo(e, semBloqueio((p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB) : -1));
  igual(naZona(e, 1, 'exilio'), [GB], 'Urso exilado');
  igual([vida(e, 0) - v[0], v[1] - vida(e, 1), v[2] - vida(e, 2)], [1, 1, 1], 'ganha 1; cada oponente perde 1 (antes do dano de combate)');
});
prova(HH, 'controle: sem criatura em nenhum cemitério, o gatilho não faz nada (X não é inventado)', () => {
  const e = cena({ campo: [[0, HH]] }); const h = objN(e, 0, HH); h.face = 0; h.doente = false; h.entrouT = -1; e.vCamada = (e.vCamada || 0) + 1; const v0 = vida(e, 0);
  ate(e, 'atacar'); atacaCom(e, e.objs[h.id]); fecha(e, 'atacar'); resolveTudo(e, semBloqueio());
  igual(vida(e, 0), v0, 'sem ganho');
});

// Ultima: o efeito vem do marcador, não da Ultima — se ela sai, o terreno segue sem tipos
const UL = 'Ultima, Origin of Oblivion';
prova(UL, 'a Ultima sai do campo: o terreno com blight continua sem o tipo Forest (611.2b: dura enquanto o marcador)', () => {
  const e = cena({ campo: [[0, UL], [1, 'Forest']] }); const o = objN(e, 0, UL); o.doente = false; o.entrouT = -1;
  ate(e, 'atacar'); atacaCom(e, o); fecha(e, 'atacar');
  resolveTudo(e, semBloqueio((p: any) => p.tipo === 'alvo' ? p.ops.findIndex((x: any) => x.o !== undefined && e.objs[x.o].n === 'Forest') : -1));
  const t = objN(e, 1, 'Forest'); igual((t.marc as any).blight, 1); M.mover(e, o.id, 'cemiterio'); e.vCamada = (e.vCamada || 0) + 1;
  ok(!(M.dadoDe(e, t).sub || []).includes('Forest'), 'segue sem Forest sem a Ultima');
});

// Satoru: o ninjutsu na mão só existe com ele em campo
const SU = 'Satoru Umezawa';
prova(SU, 'sem o Satoru em campo, o Hill Giant na mão não tem ninjutsu (nem o gatilho de olhar 3)', () => {
  const e = cena({ campo: [[0, GB], [0, IS], [0, IS], [0, IS], [0, SW]], mao: [[0, HG]] });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar');
  let oferta = false; for (let g = 0; g < 30 && e.perg && e.turno.passo !== 'principal2'; g++) {
    if (e.perg.ops.some((q: any) => q.a === 'ativar' && e.objs[q.id]?.n === HG)) oferta = true;
    M.responder(e, e.perg.tipo === 'bloquear' ? e.perg.ops.findIndex((q: any) => q.a === 'pronto') : Math.max(0, e.perg.ops.findIndex((q: any) => q.a === 'passar')), (x: any) => !!x.perg); }
  ok(!oferta, 'ninjutsu não oferecido'); igual(e.jogs[0].zonas.mao.length, 1);
});

// Light-Paws: só quando você conjura a Aura
const LP = "Light-Paws, Emperor's Voice", SM = 'Spirit Mantle', AG = 'All That Glitters';
prova(LP, 'sem a Light-Paws em campo, conjurar o Spirit Mantle não busca nada: All That Glitters fica no grimório', () => {
  const e = cena({ campo: [[0, GB], [0, 'Plains'], [0, 'Plains']], mao: [[0, SM]] }); e.por(0, AG, { zona: 'grimorio' });
  e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === SM);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB) : -1);
  ok(noCampo(e, 0).includes(SM), 'Aura conjurada'); ok(!noCampo(e, 0).includes(AG), 'sem busca'); ok(naZona(e, 0, 'grimorio').includes(AG));
});
prova(LP, 'busca opcional sem Aura elegível no grimório: nada entra e o jogo segue (sem travar)', () => {
  const e = cena({ campo: [[0, LP], [0, GB], [0, 'Plains'], [0, 'Plains']], mao: [[0, SM]] });
  e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.o ?? o.id].n === SM);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB) : -1);
  ok(noCampo(e, 0).includes(SM)); igual(noCampo(e, 0).filter(n => n === SM).length, 1);
});
