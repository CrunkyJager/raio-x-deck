// src/motor/testes/prova/mesa-lote93.test.ts — T69 lote 93: 24 cartas da lista fixa (as mais jogadas do EDHREC sem prova; de Anticausal Vestige a Homunculus Horde).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { test } from 'vitest';
import { prova, reprovada, resolvePilha, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, mais1, ate, atacaCom, fecha } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const A: any = [0, 'Ornithopter'];
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exil = (e: any, j = 0) => naZona(e, j, 'exilio');
const noMao = (e: any, j = 0) => naZona(e, j, 'mao');
const topo = (e: any, j = 0) => e.objs[e.jogs[j].zonas.grimorio[e.jogs[j].zonas.grimorio.length - 1]].n;
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const terr = (n: number, t: string) => Array(n).fill([0, t]);
const virados = (e: any, n: string, j = 0) => e.campo.filter((i: number) => e.objs[i].n === n && e.objs[i].ctrl === j && e.objs[i].virada).length;
const conta = (e: any, n: string, j = 0) => noCampo(e, j).filter((x: string) => x === n).length;
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j);
const sai = (e: any, o: any, z: 'cemiterio' | 'exilio' = 'cemiterio') => { e.perg = null!; M.mover(e, o.id, z); M.avancar(e); resolveTudo(e); };
const proximoMeu = (e: any, f = (_p: any) => -1) => { andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); };
const ataca = (e: any, n: string, f = (_p: any) => -1) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f); };
const ataca2 = (e: any, os: any[], f = (_p: any) => -1) => { ate(e, 'atacar'); for (const o of os) atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', f); };
const bloqueia = (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1;
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a !== 'sim') : -1;
const pegaCarta = (e: any, ...ns: string[]) => (p: any) => ['escolherCarta', 'buscar'].includes(p.tipo) ? p.ops.findIndex((o: any) => o.id !== undefined && ns.includes(e.objs[o.id]?.n)) : -1;
const listaCartas = (e: any, l: string[]) => (p: any) => { if (['escolherCarta', 'buscar'].includes(p.tipo)) l.push(...p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id]?.n)); return -1; };
const xis = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n) : -1;
const opDobra = (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v && o.v.dobra) : -1;
const opNormal = (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v && !o.v.dobra) : -1;
const HG = 'Hill Giant', GB = 'Grizzly Bears', LB = 'Lightning Bolt', SA = 'Serra Angel';
const SW = 'Swamp', IS = 'Island', FO = 'Forest', PL = 'Plains', MT = 'Mountain', W = 'Wastes';
const veneno = (e: any, j: number) => e.jogs[j].veneno || 0;

// ---------- Anticausal Vestige ----------
const AV = 'Anticausal Vestige';
prova('Anticausal Vestige', '{6} criatura Eldrazi 7/5, incolor: custo seis (cinco terrenos não bastam); sem a dobra não sai sozinha', () => {
  ok(podeConjurar(cena({ campo: terr(6, W), mao: [[0, AV], A] }), AV), 'seis terrenos');
  ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, AV], A] }), AV), 'três não');
  const e = cena({ campo: terr(6, W), mao: [[0, AV], A] }); joga(e, AV, opNormal); const o = objN(e, 0, AV);
  igual(pt(e, o), [7, 5]); ok(M.dadoDe(e, o).sub.includes('Eldrazi'), 'Eldrazi'); igual(virados(e, W), 6, 'paguei {6}');
  andaAte(e, 'final'); e.perg = null!; M.avancar(e); resolveTudo(e); ok(noCampo(e, 0).includes(AV), 'sem dobra fica no campo');
});
prova('Anticausal Vestige', 'Dobra {4}: com quatro terrenos conjuro; entra, e no começo do próximo final é exilada (e posso conjurar do exílio depois)', () => {
  ok(podeConjurar(cena({ campo: terr(4, W), mao: [[0, AV], A] }), AV), 'quatro terrenos pela dobra');
  ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, AV], A] }), AV), 'três não');
  const e = cena({ campo: terr(6, W), mao: [[0, AV], A] }); joga(e, AV, opDobra); igual(virados(e, W), 4, 'dobra: só {4}'); ok(noCampo(e, 0).includes(AV), 'entrou');
  andaAte(e, 'final'); e.perg = null!; M.avancar(e); resolveTudo(e); ok(!noCampo(e, 0).includes(AV), 'saiu no final'); ok(exil(e).includes(AV), 'está no exílio');
});
prova('Anticausal Vestige', 'ao sair: compro uma carta e posso pôr da mão uma permanente com valor ≤ meus terrenos, virada (Hill Giant vale 4, Serra Angel 5: com três terrenos não)', () => {
  const e = cena({ campo: [...terr(3, W), [0, AV]], mao: [[0, GB], [0, HG], [0, SA], A] }); const m0 = mao(e);
  e.perg = null!; M.mover(e, objN(e, 0, AV).id, 'cemiterio'); M.avancar(e); const l: string[] = []; resolveTudo(e, ou(sim, listaCartas(e, l), pegaCarta(e, GB)));
  igual(mao(e), m0, 'comprei uma e pus uma'); ok(noCampo(e, 0).includes(GB), 'Urso (valor 2) entrou'); ok(objN(e, 0, GB).virada, 'entrou virado');
  ok(l.includes(GB) && l.includes('Ornithopter'), 'Urso e Ornithopter ofertados: ' + l); ok(!l.includes(HG) && !l.includes(SA), 'valor 4 e 5 não: ' + l); ok(cemit(e).includes(AV));
});
prova('Anticausal Vestige', 'conta os terrenos que controlo na hora: com quatro terrenos o Hill Giant (valor 4) passa', () => {
  const e = cena({ campo: [...terr(4, W), [0, AV]], mao: [[0, HG], A] }); e.perg = null!; M.mover(e, objN(e, 0, AV).id, 'cemiterio'); M.avancar(e); resolveTudo(e, ou(sim, pegaCarta(e, HG))); ok(noCampo(e, 0).includes(HG)); ok(objN(e, 0, HG).virada);
});
prova('Anticausal Vestige', 'o limite é o número de terrenos que controlo (cinco terrenos: a Serra Angel passa); a carta comprada também conta', () => {
  const e = cena({ campo: [...terr(5, W), [0, AV]], mao: [[0, SA], A] }); e.por(0, GB, { zona: 'grimorio' });
  e.perg = null!; M.mover(e, objN(e, 0, AV).id, 'cemiterio'); M.avancar(e); const l: string[] = []; resolveTudo(e, ou(sim, listaCartas(e, l), pegaCarta(e, GB)));
  ok(l.includes(SA), 'Serra Angel ofertada com 5'); ok(l.includes(GB), 'a carta comprada na hora também é ofertada'); ok(noCampo(e, 0).includes(GB));
});
prova('Anticausal Vestige', '"pode": posso recusar e a carta fica na mão; terreno da mão (valor 0) também vale e entra virado', () => {
  const e = cena({ campo: [...terr(2, W), [0, AV]], mao: [[0, GB], A] }); e.perg = null!; M.mover(e, objN(e, 0, AV).id, 'cemiterio'); M.avancar(e); resolveTudo(e, nao);
  ok(!noCampo(e, 0).includes(GB), 'recusei'); ok(noMao(e).includes(GB));
  const t = cena({ campo: [...terr(1, W), [0, AV]], mao: [[0, FO]] }); t.perg = null!; M.mover(t, objN(t, 0, AV).id, 'cemiterio'); M.avancar(t); resolveTudo(t, ou(sim, pegaCarta(t, FO))); ok(noCampo(t, 0).includes(FO), 'terreno (valor 0) entra'); igual(virados(t, FO), 1, 'virado');
});
prova('Anticausal Vestige', 'também dispara se é exilada (a dobra no final) ou volta à mão: "sai do campo"', () => {
  const e = cena({ campo: terr(4, W), mao: [[0, AV], [0, GB], A] }); joga(e, AV, opDobra); const m0 = mao(e); andaAte(e, 'final'); e.perg = null!; M.avancar(e); resolveTudo(e, ou(sim, pegaCarta(e, GB)));
  ok(exil(e).includes(AV), 'exilada'); igual(mao(e), m0, 'comprei uma e pus o Urso (mão igual)'); ok(noCampo(e, 0).includes(GB), 'Urso entrou com 4 terrenos');
  const b = cena({ campo: [...terr(2, W), [0, AV]], mao: [A] }); const m1 = mao(b); b.perg = null!; M.mover(b, objN(b, 0, AV).id, 'exilio'); M.avancar(b); resolveTudo(b, nao); igual(mao(b), m1 + 1, 'exilar também compra');
});

// ---------- Cycle of Renewal ----------
const CR = 'Cycle of Renewal';
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
prova('Cycle of Renewal', '{2}{G} instantânea (Lição): custo e cor; precisa de verde', () => {
  ok(podeConjurar(cena({ campo: [[0, FO], ...terr(2, W)], mao: [[0, CR], A] }), CR), 'Floresta + 2');
  ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, CR], A] }), CR), 'sem verde não');
  ok(!podeConjurar(cena({ campo: [[0, FO], [0, W]], mao: [[0, CR], A] }), CR), 'dois terrenos não');
  const e = cena({ campo: [[0, FO], ...terr(2, W)], mao: [[0, CR], A] }); joga(e, CR); ok(M.dadoDe(e, e.objs[e.jogs[0].zonas.cemiterio.find((i: number) => e.objs[i].n === CR) as number]).sub.includes('Lesson'), 'Lição'); ok(cemit(e).includes(CR));
});
prova('Cycle of Renewal', 'sacrifica um terreno e busca até dois terrenos básicos para o campo VIRADOS: saldo +1 terreno', () => {
  const e = cena({ campo: [[0, FO], ...terr(2, W)], mao: [[0, CR], A] }); noGrim(e, FO); noGrim(e, IS); const g0 = grim(e);
  joga(e, CR, ou(pegaCarta(e, FO, IS))); igual(noCampo(e, 0).filter((n: string) => [FO, IS, W].includes(n)).length, 4, '3 − 1 + 2 = 4 terrenos');
  igual(grim(e), g0 - 2, 'dois saíram do grimório'); ok(noCampo(e, 0).includes(IS), 'Ilha entrou'); igual(virados(e, IS), 1, 'Ilha virada'); ok(cemit(e).filter((n: string) => n === W || n === FO).length >= 1, 'um terreno sacrificado no cemitério');
});
prova('Cycle of Renewal', 'os dois terrenos entram virados (nenhum ajuda a pagar no mesmo turno) e o sacrificado é meu terreno (cemitério +1 além da mágica)', () => {
  const e = cena({ campo: [[0, FO], ...terr(2, W)], mao: [[0, CR], A] }); noGrim(e, FO); noGrim(e, FO); joga(e, CR, pegaCarta(e, FO));
  igual(virados(e, FO), 2, 'as duas Florestas novas entraram viradas (a que eu tinha está desvirada)'); igual(noCampo(e, 0).length, 4, 'quatro terrenos no fim');
  igual(cemit(e).length, 2, 'Ciclo + um terreno');
});
prova('Cycle of Renewal', 'só terreno BÁSICO: terreno não básico (Evolving Wilds, Command Tower) não é buscado', () => {
  const e = cena({ campo: [[0, FO], ...terr(2, W)], mao: [[0, CR], A] }); noGrim(e, 'Evolving Wilds'); noGrim(e, 'Command Tower'); noGrim(e, FO); const l: string[] = [];
  joga(e, CR, ou(listaCartas(e, l), pegaCarta(e, FO))); ok(!l.includes('Evolving Wilds') && !l.includes('Command Tower'), 'não básicos fora: ' + l); ok(l.includes(FO)); ok(!noCampo(e, 0).includes('Evolving Wilds'));
});
prova('Cycle of Renewal', '"até dois": posso buscar só um ou nenhum; com um só básico no grimório vem um (e o sacrifício acontece do mesmo jeito)', () => {
  const e = cena({ campo: [[0, FO], ...terr(2, W)], mao: [[0, CR], A], grimorio: 0 }); noGrim(e, IS); const n0 = noCampo(e, 0).length; joga(e, CR); ok(noCampo(e, 0).includes(IS), 'veio a Ilha'); igual(noCampo(e, 0).length, n0, 'sacrifiquei um e pus um (até dois, só havia um)');
  const z = cena({ campo: [[0, FO], ...terr(2, W)], mao: [[0, CR], A], grimorio: 0 }); noGrim(z, 'Evolving Wilds'); joga(z, CR); igual(noCampo(z, 0).length, 2 + 0, 'sem básico: só o sacrifício (2 terrenos restam)'); ok(cemit(z).length === 2);
});
prova('Cycle of Renewal', 'não mexe no grimório nem no campo do oponente', () => {
  const e = cena({ campo: [[0, FO], ...terr(2, W), [1, FO]], mao: [[0, CR], A] }); noGrim(e, FO, 1); noGrim(e, FO); const g1 = grim(e, 1); joga(e, CR); igual(grim(e, 1), g1); igual(conta(e, FO, 1), 1);
});

// ---------- Skrelv's Hive ----------
const SH = "Skrelv's Hive", MITE = 'Phyrexian Mite Token';
const mites = (e: any) => fichas(e, 0).filter((o: any) => o.n.includes('Mite'));
prova("Skrelv's Hive", '{1}{W} encantamento: custo e cor', () => {
  ok(podeConjurar(cena({ campo: [[0, PL], [0, W]], mao: [[0, SH], A] }), SH)); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, SH], A] }), SH), 'sem branco não'); ok(!podeConjurar(cena({ campo: [[0, PL]], mao: [[0, SH], A] }), SH), 'um terreno não');
  const e = cena({ campo: [[0, PL], [0, W]], mao: [[0, SH], A] }); joga(e, SH); ok(noCampo(e, 0).includes(SH)); igual(mites(e).length, 0, 'não cria nada ao entrar');
});
prova("Skrelv's Hive", 'na minha manutenção: perco 1 de vida e crio uma Mite 1/1 incolor, artefato criatura Phyrexiano Mite, tóxico 1', () => {
  const e = cena({ campo: [[0, SH]], mao: [A] }); proximoMeu(e); const m = mites(e); igual(m.length, 1, 'uma Mite'); igual(vida(e, 0), 39, 'perdi 1'); const o = m[0];
  igual(pt(e, o), [1, 1]); ok(M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Creature'), 'artefato criatura'); ok(M.dadoDe(e, o).sub.includes('Phyrexian') && M.dadoDe(e, o).sub.includes('Mite'), 'Phyrexiano Mite');
  igual(M.dadoDe(e, o).cores ?? '', '', 'incolor'); ok(kw(e, o, 'toxico'), 'tóxico');
});
prova("Skrelv's Hive", 'só na MINHA manutenção: a do oponente não cria nada nem tira vida; duas manutenções = duas Mites e −2', () => {
  const e = cena({ campo: [[0, SH]], mao: [A] }); andaAte(e, 'manutencao'); e.perg = null!; M.avancar(e, (x: any) => x.turno.passo === 'principal1'); igual(mites(e).length, 0, 'turno dele: nada'); igual(vida(e, 0), 40);
  const f = cena({ campo: [[0, SH]], mao: [A] }); proximoMeu(f); proximoMeu(f); igual(mites(f).length, 2); igual(vida(f, 0), 38);
});
prova("Skrelv's Hive", 'a Mite não pode bloquear: com o Hive do oponente, depois da manutenção dele só a Muralha bloqueia o meu Urso (a Mite dele não é oferecida)', () => {
  const e = cena({ campo: [[1, SH], [0, GB], [1, 'Wall of Omens']], mao: [A] }); proximoMeu(e); const m = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === 1);
  igual(m.length, 1, 'a Mite dele existe (criada na manutenção dele)'); const l: string[] = []; const atk = objN(e, 0, GB);
  ate(e, 'atacar'); atacaCom(e, atk); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { l.push(...p.ops.filter((o: any) => o.a === 'bloquear').map((o: any) => e.objs[o.id].n)); return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; });
  ok(l.includes('Wall of Omens'), 'a Muralha pode bloquear: ' + l); ok(!l.some((n: string) => n.includes('Mite')), 'a Mite não bloqueia: ' + l);
});
prova("Skrelv's Hive", 'a Mite tem tóxico 1: ao causar dano de combate ao jogador ele ganha 1 marcador de veneno (e leva 1 de dano)', () => {
  const e = cena({ campo: [[0, SH]], mao: [A] }); proximoMeu(e); const m = mites(e)[0]; m.doente = false; igual(veneno(e, 1), 0);
  ate(e, 'atacar'); atacaCom(e, m); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual(veneno(e, 1), 1, 'um de veneno'); igual(vida(e, 1), 39, 'um de dano');
});
prova("Skrelv's Hive", 'Corrupted: com um oponente com 3+ venenos minhas criaturas com tóxico têm vínculo com a vida (Mite sim, Urso não); com 2 não', () => {
  const e = cena({ campo: [[0, SH], [0, GB]], mao: [A] }); proximoMeu(e); const m = mites(e)[0]; igual(veneno(e, 1), 0);
  ok(!kw(e, m, 'vinculoVida'), 'sem veneno: sem vínculo'); e.jogs[1].veneno = 2; e.vCamada = (e.vCamada || 0) + 1; ok(!kw(e, m, 'vinculoVida'), '2 venenos: não');
  e.jogs[1].veneno = 3; e.vCamada = (e.vCamada || 0) + 1; ok(kw(e, m, 'vinculoVida'), '3 venenos: sim'); ok(!kw(e, objN(e, 0, GB), 'vinculoVida'), 'o Urso (sem tóxico) não');
});
prova("Skrelv's Hive", 'Corrupted de verdade: a Mite ataca com o oponente em 3 venenos e eu ganho 1 de vida; só vale com veneno de OPONENTE (o meu não conta)', () => {
  const e = cena({ campo: [[0, SH]], mao: [A] }); proximoMeu(e); const m = mites(e)[0]; m.doente = false; e.jogs[1].veneno = 3; const v0 = vida(e, 0);
  ate(e, 'atacar'); atacaCom(e, m); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual(vida(e, 0), v0 + 1, 'vínculo: ganhei 1'); igual(veneno(e, 1), 4);
  const f = cena({ campo: [[0, SH]], mao: [A] }); proximoMeu(f); f.jogs[0].veneno = 5; f.vCamada = (f.vCamada || 0) + 1; ok(!kw(f, mites(f)[0], 'vinculoVida'), 'meu veneno não conta');
});
prova("Skrelv's Hive", 'o oponente com Skrelv\'s Hive: a Mite dele não é minha e o Corrupted dele conta o MEU veneno', () => {
  const e = cena({ campo: [[1, SH]], mao: [A] }); e.jogs[0].veneno = 3; e.vCamada = (e.vCamada || 0) + 1; igual(mites(e).length, 0); igual(vida(e, 1), 40, 'nada na minha manutenção');
});

// ---------- Darkness ----------
const DK = 'Darkness';
prova('Darkness', '{B} instantânea: custo e cor', () => {
  ok(podeConjurar(cena({ campo: [[0, SW]], mao: [[0, DK], A] }), DK)); ok(!podeConjurar(cena({ campo: [[0, MT]], mao: [[0, DK], A] }), DK), 'sem preto não'); ok(!podeConjurar(cena({ mao: [[0, DK], A] }), DK), 'sem terreno não');
});
prova('Darkness', 'previne todo o dano de combate do turno: o Urso não fere o jogador', () => {
  const e = cena({ campo: [[0, SW], [0, GB]], mao: [[0, DK], A] }); joga(e, DK); ataca(e, GB); igual(vida(e, 1), 40, 'nenhum dano'); ok(cemit(e).includes(DK));
});
prova('Darkness', 'também previne o dano ENTRE criaturas: o Gigante bloqueia o Urso e ninguém morre', () => {
  const e = cena({ campo: [[0, SW], [0, GB], [1, HG]], mao: [[0, DK], A] }); joga(e, DK); ataca2(e, [objN(e, 0, GB)], bloqueia); ok(noCampo(e, 0).includes(GB), 'o Urso vive'); igual(objN(e, 1, HG).dano, 0, 'o Gigante sem dano');
  const f = cena({ campo: [[0, GB], [1, HG]], mao: [A] }); ataca2(f, [objN(f, 0, GB)], bloqueia); ok(!noCampo(f, 0).includes(GB), 'sem a Escuridão o Urso morre');
});
prova('Darkness', 'só dano de COMBATE: Lightning Bolt no mesmo turno continua ferindo', () => {
  const e = cena({ campo: [[0, SW], [0, MT]], mao: [[0, DK], [0, LB], A] }); joga(e, DK); joga(e, LB, alvoJ(1)); igual(vida(e, 1), 37, 'a Bolt causou 3');
});
prova('Darkness', 'dura só este turno: no turno seguinte o combate fere de novo', () => {
  const e = cena({ campo: [[0, SW], [0, GB]], mao: [[0, DK], A] }); joga(e, DK); proximoMeu(e); ataca(e, GB); igual(vida(e, 1), 38, 'dois de dano no turno seguinte');
});
prova('Darkness', 'vale para os dois lados e para os atacantes do oponente no turno dele se lançada antes (é "todo dano de combate neste turno")', () => {
  const e = cena({ campo: [[0, SW], [1, HG]], mao: [[0, DK], A] }); joga(e, DK); e.turno.ativo = 1; const o = objN(e, 1, HG); o.doente = false;
  ate(e, 'atacar'); atacaCom(e, o, { jog: 0 }); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual(vida(e, 0), 40, 'o Gigante dele não feriu');
});

// ---------- Scheming Symmetry ----------
const SS = 'Scheming Symmetry';
const alvosJ = (...js: number[]) => { let k = 0; return (p: any) => { if (p.tipo !== 'alvo') return -1; const i = p.ops.findIndex((o: any) => o.jog === js[k]); k++; return i; }; };
prova('Scheming Symmetry', '{B} feitiço: custo e cor', () => {
  ok(podeConjurar(cena({ campo: [[0, SW]], mao: [[0, SS], A] }), SS)); ok(!podeConjurar(cena({ campo: [[0, MT]], mao: [[0, SS], A] }), SS), 'sem preto não');
});
prova('Scheming Symmetry', 'dois jogadores alvo (eu e o oponente): cada um busca uma carta, embaralha e põe no topo', () => {
  const e = cena({ campo: [[0, SW]], mao: [[0, SS], A] }); noGrim(e, GB); noGrim(e, LB); noGrim(e, FO); noGrim(e, SA, 1); noGrim(e, IS, 1);
  joga(e, SS, ou(alvosJ(0, 1), pegaCarta(e, GB, SA))); ok(cemit(e).includes(SS)); igual(topo(e, 0), GB, 'meu topo: Urso (era o fundo)'); igual(topo(e, 1), SA, 'topo dele: Serra Angel');
});
prova('Scheming Symmetry', 'quem escolhe a carta é cada jogador alvo (a busca do oponente é dele), e a carta sai da posição antiga: o grimório não muda de tamanho', () => {
  const e = cena({ campo: [[0, SW]], mao: [[0, SS], A] }); noGrim(e, GB); noGrim(e, LB); const g0 = grim(e), g1 = grim(e, 1); const js: number[] = [];
  joga(e, SS, ou(alvosJ(0, 1), (p: any) => { if (['escolherCarta', 'buscar'].includes(p.tipo)) js.push(p.j); return pegaCarta(e, GB)(p); }));
  igual(grim(e), g0, 'meu grimório igual'); igual(grim(e, 1), g1, 'o dele igual'); ok(js.length === 2, 'duas buscas: ' + js);
});
prova('Scheming Symmetry', 'posso mirar os dois oponentes e não a mim (três jogadores): o meu grimório fica quieto', () => {
  const e = cena({ jogs: 3, campo: [[0, SW]], mao: [[0, SS], A] }); noGrim(e, GB, 1); noGrim(e, LB, 1); noGrim(e, GB, 2); noGrim(e, FO, 2); noGrim(e, FO, 0); const t0 = topo(e, 0);
  joga(e, SS, ou(alvosJ(1, 2), pegaCarta(e, GB))); igual(topo(e, 1), GB); igual(topo(e, 2), GB); igual(topo(e, 0), t0, 'o meu topo não mudou');
});
prova('Scheming Symmetry', 'o grimório com uma carta só (o topo já é ela) ou sem a carta: não quebra; "uma carta" qualquer vale (terreno também)', () => {
  const e = cena({ campo: [[0, SW]], mao: [[0, SS], A], grimorio: 0 }); noGrim(e, FO); noGrim(e, IS, 1); joga(e, SS, ou(alvosJ(0, 1), pegaCarta(e, FO, IS))); igual(topo(e, 0), FO); igual(topo(e, 1), IS);
});

// ---------- White Sun's Twilight ----------
const WS = "White Sun's Twilight";
prova("White Sun's Twilight", '{X}{W}{W} feitiço: precisa de dois brancos; X=0 custa {W}{W}', () => {
  ok(podeConjurar(cena({ campo: [[0, PL], [0, PL]], mao: [[0, WS], A] }), WS), 'WW'); ok(!podeConjurar(cena({ campo: [[0, PL], [0, W]], mao: [[0, WS], A] }), WS), 'um branco só não');
  const e = cena({ campo: [[0, PL], [0, PL]], mao: [[0, WS], A] }); joga(e, WS, xis(0)); igual(vida(e, 0), 40); igual(mites(e).length, 0, 'X=0: nada'); ok(cemit(e).includes(WS));
});
prova("White Sun's Twilight", 'X=3: ganho 3 de vida e crio três Mites 1/1 tóxico 1 (não destrói nada, X<5): as criaturas dele e minhas ficam', () => {
  const e = cena({ campo: [[0, PL], [0, PL], ...terr(3, W), [0, GB], [1, HG]], mao: [[0, WS], A] }); joga(e, WS, xis(3)); igual(vida(e, 0), 43); igual(mites(e).length, 3);
  for (const m of mites(e)) { igual(pt(e, m), [1, 1]); ok(kw(e, m, 'toxico')); ok(M.temTipo(e, m, 'Artifact')); } ok(noCampo(e, 0).includes(GB) && noCampo(e, 1).includes(HG), 'ninguém morre');
});
prova("White Sun's Twilight", 'X=4 ainda não destrói nada (o limite é 5 ou mais): ganho 4 e quatro Mites', () => {
  const e = cena({ campo: [[0, PL], [0, PL], ...terr(4, W), [0, GB], [1, HG]], mao: [[0, WS], A] }); joga(e, WS, xis(4)); igual(vida(e, 0), 44); igual(mites(e).length, 4); ok(noCampo(e, 0).includes(GB) && noCampo(e, 1).includes(HG));
});
prova("White Sun's Twilight", 'X=5: ganho 5, crio cinco Mites e destruo todas as OUTRAS criaturas (minhas e dele); as Mites ficam', () => {
  const e = cena({ campo: [[0, PL], [0, PL], ...terr(5, W), [0, GB], [1, HG], [1, SA]], mao: [[0, WS], A] }); joga(e, WS, xis(5)); igual(vida(e, 0), 45); igual(mites(e).length, 5, 'as cinco Mites vivem');
  ok(!noCampo(e, 0).includes(GB), 'meu Urso morreu'); ok(!noCampo(e, 1).includes(HG) && !noCampo(e, 1).includes(SA), 'as dele morreram'); ok(cemit(e).includes(GB)); ok(cemit(e, 1).includes(HG));
});
prova("White Sun's Twilight", 'X=6: também destrói (5 ou mais); criatura indestrutível sobrevive (destruir, não exilar)', () => {
  const e = cena({ campo: [[0, PL], [0, PL], ...terr(6, W), [1, HG], [1, 'Darksteel Myr']], mao: [[0, WS], A] }); joga(e, WS, xis(6)); igual(vida(e, 0), 46); igual(mites(e).length, 6);
  ok(!noCampo(e, 1).includes(HG), 'Gigante morreu'); ok(noCampo(e, 1).includes('Darksteel Myr'), 'Darksteel Myr indestrutível fica');
});
prova("White Sun's Twilight", 'a vida é de quem conjura: o oponente não ganha nada; terrenos (que não são criaturas) não são destruídos', () => {
  const e = cena({ campo: [[0, PL], [0, PL], ...terr(5, W), [1, HG], [1, FO]], mao: [[0, WS], A] }); joga(e, WS, xis(5)); igual(vida(e, 1), 40); ok(noCampo(e, 1).includes(FO));
});

// ---------- Get Lost ----------
const GL = 'Get Lost', AVA = 'Avacyn, Angel of Hope';
const mapas = (e: any, j: number) => fichas(e, j).filter((o: any) => o.n.includes('Map'));
prova('Get Lost', '{1}{W} instantânea: custo e cor; precisa de alvo (criatura, encantamento ou planeswalker)', () => {
  ok(podeConjurar(cena({ campo: [[0, PL], [0, W], [1, HG]], mao: [[0, GL], A] }), GL)); ok(!podeConjurar(cena({ campo: [[0, MT], [0, W], [1, HG]], mao: [[0, GL], A] }), GL), 'sem branco não'); ok(!podeConjurar(cena({ campo: [[0, PL], [0, W]], mao: [[0, GL], A] }), GL), 'sem alvo não');
});
prova('Get Lost', 'destrói a criatura do oponente e ELE cria duas fichas Mapa (eu nenhuma)', () => {
  const e = cena({ campo: [[0, PL], [0, W], [1, HG]], mao: [[0, GL], A] }); joga(e, GL, alvoN(e, HG)); ok(!noCampo(e, 1).includes(HG)); ok(cemit(e, 1).includes(HG)); igual(mapas(e, 1).length, 2, 'dois Mapas dele'); igual(mapas(e, 0).length, 0);
  ok(M.temTipo(e, mapas(e, 1)[0], 'Artifact'), 'Mapa é artefato');
});
prova('Get Lost', 'o controlador da permanente ganha os Mapas: se eu destruo a MINHA criatura, os dois Mapas são meus', () => {
  const e = cena({ campo: [[0, PL], [0, W], [0, GB]], mao: [[0, GL], A] }); joga(e, GL, alvoN(e, GB)); ok(!noCampo(e, 0).includes(GB)); igual(mapas(e, 0).length, 2); igual(mapas(e, 1).length, 0);
});
prova('Get Lost', 'alvo encantamento (Intruder Alarm) e alvo planeswalker (Jace Beleren) também: destrói e dá dois Mapas ao controlador', () => {
  const e = cena({ campo: [[0, PL], [0, W], [1, 'Intruder Alarm']], mao: [[0, GL], A] }); joga(e, GL, alvoN(e, 'Intruder Alarm')); ok(cemit(e, 1).includes('Intruder Alarm')); igual(mapas(e, 1).length, 2);
  const f = cena({ campo: [[0, PL], [0, W], [1, 'Jace Beleren']], mao: [[0, GL], A] }); joga(f, GL, alvoN(f, 'Jace Beleren')); ok(cemit(f, 1).includes('Jace Beleren')); igual(mapas(f, 1).length, 2);
});
prova('Get Lost', 'só criatura, encantamento e planeswalker são alvo: artefato (Sol Ring) e terreno não aparecem na lista', () => {
  const l: string[] = []; const e = cena({ campo: [[0, PL], [0, W], [1, 'Sol Ring'], [1, FO], [1, HG], [1, GB]], mao: [[0, GL], A] }); joga(e, GL, ou((p: any) => { if (p.tipo === 'alvo') l.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return -1; }, alvoN(e, HG)));
  ok(l.includes(HG), 'Gigante é alvo'); ok(!l.includes('Sol Ring') && !l.includes(FO), 'Sol Ring e Floresta não: ' + l); ok(noCampo(e, 1).includes('Sol Ring'));
});
prova('Get Lost', 'indestrutível não morre, mas o controlador ganha os Mapas do mesmo jeito (o texto não depende de ter destruído)', () => {
  const e = cena({ campo: [[0, PL], [0, W], [1, AVA]], mao: [[0, GL], A] }); joga(e, GL, alvoN(e, AVA)); ok(noCampo(e, 1).includes(AVA), 'Avacyn fica'); igual(mapas(e, 1).length, 2, 'dois Mapas');
});
prova('Get Lost', 'o Mapa (dois ficam comigo ao destruir minha própria criatura): {1}, virar, sacrificar: criatura minha alvo explora (não terreno no topo: marcador +1/+1; terreno: vai à mão)', () => {
  const f = cena({ campo: [[0, PL], [0, W], [0, GB], [0, HG], [0, W]], mao: [[0, GL], A] }); joga(f, GL, alvoN(f, GB)); igual(mapas(f, 0).length, 2, 'meus dois Mapas'); noGrim(f, LB);
  f.perg = null!; M.avancar(f); ativa(f, mapas(f, 0)[0].n); resolveTudo(f, alvoN(f, HG)); igual(mapas(f, 0).length, 1, 'um Mapa sacrificado'); igual(mais1(objN(f, 0, HG)), 1, 'não terreno: marcador +1/+1 no Gigante');
  const g = cena({ campo: [[0, PL], [0, W], [0, GB], [0, HG], [0, W]], mao: [[0, GL], A] }); joga(g, GL, alvoN(g, GB)); const w0 = noMao(g).filter((n: string) => n === W).length; noGrim(g, W);
  g.perg = null!; M.avancar(g); ativa(g, mapas(g, 0)[0].n); resolveTudo(g, alvoN(g, HG)); igual(mais1(objN(g, 0, HG)), 0, 'terreno: sem marcador'); igual(noMao(g).filter((n: string) => n === W).length, w0 + 1, 'o terreno foi para a mão');
});

// ---------- Grave Researcher ----------
const GR = 'Grave Researcher';
const copiaPrep = (e: any) => e.jogs[0].zonas.exilio.find((id: number) => e.objs[id].copiaPrep);
const cemiterioCom = (e: any, n: number, j = 0) => { for (let i = 0; i < n; i++) e.por(j, GB, { zona: 'cemiterio' }); };
const conjuraCopia = (e: any, f = (_p: any) => -1) => { e.perg = null!; M.avancar(e); const c = copiaPrep(e); respE(e, (o: any) => o.a === 'conjurar' && o.id === c); resolveTudo(e, f); };
prova('Grave Researcher', '{2}{B} criatura Troll Bruxo 3/3: custo e cor; não entra preparada (sem criaturas no cemitério)', () => {
  ok(podeConjurar(cena({ campo: [[0, SW], ...terr(2, W)], mao: [[0, GR], A] }), GR)); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, GR], A] }), GR), 'sem preto não');
  const e = cena({ campo: [[0, SW], ...terr(2, W)], mao: [[0, GR], A] }); joga(e, GR); const o = objN(e, 0, GR); igual(pt(e, o), [3, 3]); ok(M.dadoDe(e, o).sub.includes('Troll') && M.dadoDe(e, o).sub.includes('Warlock')); ok(!o.preparada, 'não preparada'); ok(copiaPrep(e) === undefined);
});
prova('Grave Researcher', 'na minha manutenção vigio 1: vejo o topo e escolho cemitério (a carta não é comprada) ou topo (é a que compro)', () => {
  const mandar = (v: string) => (p: any) => p.tipo === 'vigiar' ? p.ops.findIndex((o: any) => o.a === v) : -1;
  const e = cena({ campo: [[0, GR]], mao: [A] }); noGrim(e, LB); proximoMeu(e, mandar('cemiterio')); ok(cemit(e).includes(LB), 'Bolt foi ao cemitério'); ok(!noMao(e).includes(LB), 'não comprei a Bolt');
  const f = cena({ campo: [[0, GR]], mao: [A] }); noGrim(f, LB); proximoMeu(f, mandar('topo')); ok(!cemit(f).includes(LB)); ok(noMao(f).includes(LB), 'mantive no topo e comprei');
  const g = cena({ campo: [[0, GR]], mao: [A] }); let n = 0; proximoMeu(g, (p: any) => { if (p.tipo === 'vigiar') n += p.ops.filter((o: any) => o.a === 'topo').length; return -1; }); igual(n, 1, 'vigiar 1: uma carta só');
});
prova('Grave Researcher', 'com 3 criaturas no meu cemitério na manutenção fica preparada: cópia de Reanimate no exílio; com 2, não', () => {
  const e = cena({ campo: [[0, GR]], mao: [A] }); cemiterioCom(e, 3); proximoMeu(e); ok(objN(e, 0, GR).preparada, 'preparada'); ok(copiaPrep(e) !== undefined, 'cópia no exílio');
  const f = cena({ campo: [[0, GR]], mao: [A] }); cemiterioCom(f, 2); proximoMeu(f); ok(!objN(f, 0, GR).preparada, '2 criaturas: não'); ok(copiaPrep(f) === undefined);
});
prova('Grave Researcher', 'só criaturas do MEU cemitério contam (3 no do oponente não bastam) e não criaturas-carta de outros tipos não contam (3 não criaturas não bastam)', () => {
  const e = cena({ campo: [[0, GR]], mao: [A] }); cemiterioCom(e, 3, 1); proximoMeu(e); ok(!objN(e, 0, GR).preparada, 'cemitério dele não conta');
  const f = cena({ campo: [[0, GR]], mao: [A] }); for (let i = 0; i < 3; i++) f.por(0, LB, { zona: 'cemiterio' }); proximoMeu(f); ok(!objN(f, 0, GR).preparada, 'feitiços não contam');
});
prova('Grave Researcher', 'a conta é na manutenção: criaturas no cemitério depois dela só valem na manutenção seguinte', () => {
  const e = cena({ campo: [[0, GR]], mao: [A] }); proximoMeu(e); ok(!objN(e, 0, GR).preparada); cemiterioCom(e, 3); ok(!objN(e, 0, GR).preparada, 'ainda não'); proximoMeu(e); ok(objN(e, 0, GR).preparada, 'agora sim');
});
prova('Grave Researcher', 'Reanimate {B} (feitiço): põe criatura de um cemitério no campo sob meu controle e perco vida igual ao valor de mana; a cópia some e desprepara', () => {
  const e = cena({ campo: [[0, GR], [0, SW]], mao: [A] }); cemiterioCom(e, 3); proximoMeu(e); ok(copiaPrep(e) !== undefined); e.por(0, SA, { zona: 'cemiterio' }); const v0 = vida(e, 0); e.perg = null!;
  conjuraCopia(e, alvoN(e, SA));
  ok(noCampo(e, 0).includes(SA), 'Serra Angel voltou sob meu controle'); igual(vida(e, 0), v0 - 5, 'perdi 5 (valor de mana)'); ok(!objN(e, 0, GR).preparada, 'desprepara'); ok(copiaPrep(e) === undefined, 'a cópia some'); igual(virados(e, SW), 1, 'paguei {B}');
});
prova('Grave Researcher', 'Reanimate também pega criatura do cemitério do OPONENTE (de "um cemitério") e fica sob o meu controle', () => {
  const e = cena({ campo: [[0, GR], [0, SW]], mao: [A] }); cemiterioCom(e, 3); proximoMeu(e); e.por(1, HG, { zona: 'cemiterio' }); const v0 = vida(e, 0);
  conjuraCopia(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === HG) : -1); ok(noCampo(e, 0).includes(HG), 'Gigante é meu'); igual(vida(e, 0), v0 - 4, 'Hill Giant vale 4');
});
prova('Grave Researcher', 'a cópia só pode ser conjurada como feitiço (principal, pilha vazia) e precisa de preto', () => {
  const e = cena({ campo: [[0, GR], [0, MT]], mao: [A] }); cemiterioCom(e, 3); proximoMeu(e); e.perg = null!; M.avancar(e); const c = copiaPrep(e); ok(c !== undefined); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && o.id === c), 'sem preto não oferece');
});
prova('Grave Researcher', 'a Grave Researcher sai do campo: a cópia no exílio some', () => {
  const e = cena({ campo: [[0, GR], [0, SW]], mao: [A] }); cemiterioCom(e, 3); proximoMeu(e); ok(copiaPrep(e) !== undefined); sai(e, objN(e, 0, GR)); ok(copiaPrep(e) === undefined, 'a cópia some');
});

// ---------- Nyx Lotus ----------
const NL = 'Nyx Lotus', WSX = "White Sun's Twilight";
test('Nyx Lotus (parte certa) — {4} artefato lendário: custo quatro; entra virado', () => {
  ok(podeConjurar(cena({ campo: terr(4, W), mao: [[0, NL], A] }), NL)); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, NL], A] }), NL), 'três não');
  const e = cena({ campo: terr(4, W), mao: [[0, NL], A] }); joga(e, NL); const o = objN(e, 0, NL); ok(o.virada, 'entrou virado'); ok(M.temTipo(e, o, 'Artifact')); ok(M.dadoDe(e, o).super.includes('Legendary'), 'lendário');
});
prova('Nyx Lotus', '{T}: escolho uma cor e recebo mana dessa cor igual à minha devoção (Serra Angel {3}{W}{W} = 2 de branco: pago {W}{W} só com a Lótus)', () => {
  const e = cena({ campo: [[0, NL], [0, SA]], mao: [[0, WSX], A] }); ok(podeConjurar(e, WSX), 'devoção 2 paga {W}{W}');
  const ps = M.fontesDeMana(e, 0).filter((x: any) => x.id === objN(e, 0, NL).id).flatMap((x: any) => x.pacotes); ok(ps.some((x: any) => x.W === 2), 'pacote {W}{W}: ' + JSON.stringify(ps));
  ok(!ps.some((x: any) => x.U || x.B || x.R || x.G || x.C), 'sem devoção às outras cores: só branco');
  conj(e, WSX); resolveTudo(e); ok(objN(e, 0, NL).virada, 'a Lótus virou para pagar'); ok(cemit(e).includes(WSX), 'conjurada e resolvida');
  const v = cena({ campo: [[0, NL], [0, SA]], mao: [[0, WSX], A] }); objN(v, 0, NL).virada = true; ok(!podeConjurar(v, WSX), 'virada não dá mana');
});
prova('Nyx Lotus', 'a devoção conta só permanentes minhas, por cor (Hive {1}{W}: 1 de branco; duas Hives: 2; Doom Whisperer {3}{B}{B}: 2 de preto), na hora de ativar', () => {
  const g = cena({ campo: [[0, NL], [0, 'Skrelv\'s Hive'], [0, 'Skrelv\'s Hive']], mao: [[0, WSX], A] }); ok(podeConjurar(g, WSX), 'duas Hives: devoção 2');
  ok(!podeConjurar(cena({ campo: [[0, NL], [0, 'Skrelv\'s Hive']], mao: [[0, WSX], A] }), WSX), 'uma Hive: devoção 1 não paga {W}{W}');
  ok(!podeConjurar(cena({ campo: [[0, NL], [1, SA]], mao: [[0, WSX], A] }), WSX), 'o Serra Angel do oponente não conta');
  const d = cena({ campo: [[0, NL], [0, DW]], mao: [[0, WSX], A] }); ok(!podeConjurar(d, WSX), 'devoção preta não paga branco');
  const ps = M.fontesDeMana(d, 0).filter((x: any) => x.id === objN(d, 0, NL).id).flatMap((x: any) => x.pacotes); ok(ps.some((x: any) => x.B === 2) && !ps.some((x: any) => x.W), 'Doom Whisperer: {B}{B}');
});

// ---------- Extravagant Replication ----------
const ER = 'Extravagant Replication';
prova('Extravagant Replication', '{4}{U}{U} encantamento: custo e cor (dois azuis)', () => {
  ok(podeConjurar(cena({ campo: [[0, IS], [0, IS], ...terr(4, W)], mao: [[0, ER], A] }), ER)); ok(!podeConjurar(cena({ campo: [[0, IS], ...terr(5, W)], mao: [[0, ER], A] }), ER), 'um azul só não'); ok(!podeConjurar(cena({ campo: [[0, IS], [0, IS], ...terr(3, W)], mao: [[0, ER], A] }), ER), 'cinco terrenos não');
});
prova('Extravagant Replication', 'na minha manutenção: ficha cópia de OUTRA permanente não terreno minha (o Urso): uma segunda criatura igual', () => {
  const e = cena({ campo: [[0, ER], [0, GB]], mao: [A] }); proximoMeu(e); igual(conta(e, GB), 2, 'dois Ursos'); const f = fichas(e, 0).filter((o: any) => o.n.includes('Grizzly')); igual(f.length, 1, 'a cópia é ficha'); igual(pt(e, f[0]), [2, 2]);
});
prova('Extravagant Replication', '"outra": ela mesma não é alvo (sozinha no campo não copia nada) e terreno não é alvo (Floresta fica só uma)', () => {
  const e = cena({ campo: [[0, ER], [0, FO]], mao: [A] }); proximoMeu(e); igual(fichas(e, 0).length, 0, 'nada a copiar'); igual(conta(e, FO), 1); igual(conta(e, ER), 1);
});
prova('Extravagant Replication', 'copia artefato (Sol Ring) e o oponente não está no alvo: permanente do oponente não pode ser copiada', () => {
  const e = cena({ campo: [[0, ER], [0, 'Sol Ring'], [1, HG]], mao: [A] }); proximoMeu(e); igual(conta(e, 'Sol Ring'), 2, 'duas Sol Ring'); igual(conta(e, HG, 1), 1, 'o Gigante dele não foi copiado'); igual(conta(e, HG, 0), 0);
});
prova('Extravagant Replication', 'a cópia entra de verdade: gatilho de entrar dispara (Wall of Omens copiada: compro uma carta)', () => {
  const e = cena({ campo: [[0, ER], [0, 'Wall of Omens']], mao: [A] }); const m0 = mao(e); proximoMeu(e); igual(conta(e, 'Wall of Omens'), 2); igual(mao(e), m0 + 2, 'comprei a do turno + a da Muralha copiada');
});
prova('Extravagant Replication', 'com mais de um alvo legal eu escolho (Urso ou Gigante) e só uma ficha por manutenção; só na MINHA manutenção; duas manutenções = duas fichas', () => {
  const e = cena({ campo: [[0, ER], [0, GB], [0, HG]], mao: [A] }); proximoMeu(e, alvoN(e, HG)); igual(conta(e, HG), 2); igual(conta(e, GB), 1); igual(fichas(e, 0).length, 1);
  proximoMeu(e, alvoN(e, GB)); igual(conta(e, GB), 2); igual(fichas(e, 0).length, 2);
});

// ---------- Razorgrass Ambush ----------
const RA = 'Razorgrass Ambush', RF = 'Razorgrass Field';
const emCombate = (e: any, atacante: string) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, atacante)); fecha(e, 'atacar'); andaAte(e, 'bloqueadores'); e.perg = null!; M.avancar(e); };
prova('Razorgrass Ambush', '{1}{W} instantânea: custo e cor; sem criatura atacando ou bloqueando não há alvo (fora de combate não se conjura)', () => {
  ok(!podeConjurar(cena({ campo: [[0, PL], [0, W], [1, HG]], mao: [[0, RA], A] }), RA), 'fora de combate: sem alvo');
  ok(!podeConjurar(cena({ campo: [[0, MT], [0, W]], mao: [[0, RA], A] }), RA), 'sem branco não');
});
prova('Razorgrass Ambush', 'dá 3 de dano à criatura ATACANTE: Hill Giant 3/3 que ataca morre (o oponente conjura ou eu conjuro no ataque do meu Gigante)', () => {
  const e = cena({ campo: [[0, PL], [0, W], [0, HG]], mao: [[0, RA], A] }); emCombate(e, HG); ok(e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === RA), 'oferecida em combate');
  conj(e, RA); resolveTudo(e, alvoN(e, HG)); ok(cemit(e).includes(HG), 'o Gigante atacante morreu (3 de dano)'); ok(cemit(e).includes(RA));
});
prova('Razorgrass Ambush', 'dano 3 e não mais: o Urso morre, o Colossal Dreadmaw 6/6 atacante sobrevive com 3 de dano', () => {
  const e = cena({ campo: [[0, PL], [0, W], [0, 'Colossal Dreadmaw']], mao: [[0, RA], A] }); emCombate(e, 'Colossal Dreadmaw'); conj(e, RA); resolveTudo(e, alvoN(e, 'Colossal Dreadmaw')); ok(noCampo(e, 0).includes('Colossal Dreadmaw'), 'sobrevive'); igual(objN(e, 0, 'Colossal Dreadmaw').dano, 3);
});
prova('Razorgrass Ambush', 'só atacante ou bloqueadora: com duas criaturas minhas (uma atacando, uma parada) só a atacante é alvo', () => {
  const l: string[] = []; const e = cena({ campo: [[0, PL], [0, W], [0, HG], [0, GB]], mao: [[0, RA], A] }); emCombate(e, HG); conj(e, RA); resolveTudo(e, ou((p: any) => { if (p.tipo === 'alvo') l.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return -1; }, alvoN(e, HG)));
  ok(!l.includes(GB), 'o Urso parado não é alvo: ' + l);
});
prova('Razorgrass Ambush', 'também bloqueadora: o Gigante dele bloqueia meu Urso e eu o mato com a Emboscada (3 de dano)', () => {
  const e = cena({ campo: [[0, PL], [0, W], [0, GB], [1, HG]], mao: [[0, RA], A] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); let usou = false; const l: string[] = [];
  const bloq = (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1;
  andaAte(e, 'bloqueadores', bloq); if (!e.perg) M.avancar(e);
  for (let g = 0; g < 30 && e.perg && !usou; g++) { if (e.perg.j === 0 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === RA)) { conj(e, RA); resolveTudo(e, ou((p: any) => { if (p.tipo === 'alvo') l.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return -1; }, alvoN(e, HG, 1))); usou = true; } else if (e.perg.tipo === 'acao') M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.turno.passo !== 'bloqueadores'); else M.responder(e, bloq(e.perg) >= 0 ? bloq(e.perg) : 0); }
  ok(usou, 'conjurada depois de bloquear'); ok(cemit(e, 1).includes(HG), 'o bloqueador morreu: ' + cemit(e, 1)); ok(l.includes(HG) && l.includes(GB), 'atacante e bloqueador são alvos: ' + l);
});
prova('Razorgrass Ambush', 'MDFC: a outra face é o terreno Razorgrass Field: entra virado, a menos que eu pague 3 de vida', () => {
  const e = cena({ mao: [[0, RA], A] }); const o = terrenoF(e, RA, 0, (p: any) => p.tipo === 'aMenosQue' ? p.ops.findIndex((x: any) => x.a === 'naoPagar') : -1); ok(o.virada, 'sem pagar: virado'); igual(vida(e, 0), 40);
  const f = cena({ mao: [[0, RA], A] }); const p = terrenoF(f, RA, 0, (q: any) => q.tipo === 'aMenosQue' ? q.ops.findIndex((x: any) => x.a === 'pagar') : -1); ok(!p.virada, 'pagando: desvirado'); igual(vida(f, 0), 37, 'três de vida');
});
prova('Razorgrass Ambush', 'o terreno vira para {W}: não é incolor nem outra cor; vira a face de terreno (é terreno, não magia)', () => {
  const f = cena({ mao: [[0, RA], A] }); const p = terrenoF(f, RA, 0, (q: any) => q.tipo === 'aMenosQue' ? q.ops.findIndex((x: any) => x.a === 'pagar') : -1);
  const ps = M.fontesDeMana(f, 0).filter((x: any) => x.id === p.id).flatMap((x: any) => x.pacotes); ok(ps.some((x: any) => x.W >= 1) && !ps.some((x: any) => x.U || x.B || x.R || x.G), 'só {W}'); ok(M.temTipo(f, p, 'Land'), 'é terreno'); ok(!M.temTipo(f, p, 'Instant'), 'não é instantânea no campo');
});
const terrenoF = (e: any, n: string, face: number | undefined, f = (_p: any) => -1) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n && o.face === face); resolveTudo(e, f); return e.objs[e.campo[e.campo.length - 1]]; };

// ---------- Doom Whisperer ----------
const DW = 'Doom Whisperer';
prova('Doom Whisperer', '{3}{B}{B} criatura Pesadelo Demônio 6/6 voar e atropelar: custo e cor (dois pretos)', () => {
  ok(podeConjurar(cena({ campo: [[0, SW], [0, SW], ...terr(3, W)], mao: [[0, DW], A] }), DW)); ok(!podeConjurar(cena({ campo: [[0, SW], ...terr(4, W)], mao: [[0, DW], A] }), DW), 'um preto só não');
  const e = cena({ campo: [[0, SW], [0, SW], ...terr(3, W)], mao: [[0, DW], A] }); joga(e, DW); const o = objN(e, 0, DW); igual(pt(e, o), [6, 6]); ok(kw(e, o, 'voar') && kw(e, o, 'atropelar')); ok(M.dadoDe(e, o).sub.includes('Nightmare') && M.dadoDe(e, o).sub.includes('Demon'));
});
prova('Doom Whisperer', 'voar: o Hill Giant não bloqueia (6 de dano ao jogador); atropelar: Fog Bank 0/2 voador bloqueia e passam 4', () => {
  const e = cena({ campo: [[0, DW], [1, HG]], mao: [A] }); objN(e, 0, DW).doente = false; ataca2(e, [objN(e, 0, DW)], bloqueia); igual(vida(e, 1), 34, 'sem bloqueio possível');
  const f = cena({ campo: [[0, DW], [1, 'Fog Bank']], mao: [A] }); ataca2(f, [objN(f, 0, DW)], bloqueia); igual(vida(f, 1), 36, '6 − 2 = 4 por atropelar');
});
prova('Doom Whisperer', 'Pague 2 de vida: vigiar 2 — vejo as duas do topo e mando cada uma ao cemitério ou deixo no topo', () => {
  const e = cena({ campo: [[0, DW]], mao: [A] }); noGrim(e, LB); noGrim(e, FO); const mandaTudo = (p: any) => p.tipo === 'vigiar' ? p.ops.findIndex((o: any) => o.a === 'cemiterio') : -1;
  M.avancar(e); ativa(e, DW); resolveTudo(e, mandaTudo); igual(vida(e, 0), 38, 'paguei 2'); ok(cemit(e).includes(LB) && cemit(e).includes(FO), 'as duas no cemitério: ' + cemit(e));
  const f = cena({ campo: [[0, DW]], mao: [A] }); noGrim(f, LB); noGrim(f, FO); M.avancar(f); ativa(f, DW); resolveTudo(f, (p: any) => p.tipo === 'vigiar' ? p.ops.findIndex((o: any) => o.a === 'topo') : -1); igual(cemit(f).length, 0, 'deixei as duas no topo');
});
prova('Doom Whisperer', 'sem mana e sem virar: posso ativar várias vezes no mesmo turno (cada uma custa 2 de vida)', () => {
  const e = cena({ campo: [[0, DW]], mao: [A] }); M.avancar(e); ativa(e, DW); resolveTudo(e); ativa(e, DW); resolveTudo(e); ativa(e, DW); resolveTudo(e); igual(vida(e, 0), 34, 'três vezes = 6 de vida'); ok(!objN(e, 0, DW).virada, 'não vira');
});
prova('Doom Whisperer', 'não posso pagar mais vida do que tenho: com 1 de vida a habilidade não é oferecida; com 2 é', () => {
  const e = cena({ campo: [[0, DW]], mao: [A] }); e.jogs[0].vida = 1; e.perg = null!; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === DW), 'com 1 não');
  const f = cena({ campo: [[0, DW]], mao: [A] }); f.jogs[0].vida = 2; f.perg = null!; M.avancar(f); ok(f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === DW), 'com 2 sim');
});
prova('Doom Whisperer', 'só o controlador usa: a Doom Whisperer do oponente não me oferece nada', () => {
  const e = cena({ campo: [[1, DW]], mao: [A] }); e.perg = null!; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === DW));
});

// ---------- Terrain Generator ----------
const TG = 'Terrain Generator';
const pacoteTG = (e: any) => M.fontesDeMana(e, 0).filter((x: any) => e.objs[x.id].n === TG).flatMap((x: any) => x.pacotes);
prova('Terrain Generator', 'terreno: {T}: {C} (só incolor)', () => {
  const e = cena({ campo: [[0, TG]], mao: [A] }); const ps = pacoteTG(e); ok(ps.some((p: any) => p.C === 1), '{C}'); ok(!ps.some((p: any) => p.W || p.U || p.B || p.R || p.G), 'só incolor'); ok(M.temTipo(e, objN(e, 0, TG), 'Land'));
});
prova('Terrain Generator', '{2},{T}: ponho um terreno BÁSICO da mão no campo virado (o Terrain Generator vira)', () => {
  const e = cena({ campo: [[0, TG], ...terr(2, W)], mao: [[0, FO], A] }); const t = objN(e, 0, TG); M.avancar(e); ativaK(e, TG, 1);
  resolveTudo(e, sim); ok(noCampo(e, 0).includes(FO), 'Floresta entrou'); igual(virados(e, FO), 1, 'virada'); ok(t.virada, 'o gerador virou');
});
prova('Terrain Generator', 'só terreno básico: terreno não básico (Command Tower) não é oferecido; e não conta como minha jogada de terreno', () => {
  const e = cena({ campo: [[0, TG], ...terr(2, W)], mao: [[0, 'Command Tower'], [0, FO], [0, FO], A] }); M.avancar(e); const l: string[] = []; ativaK(e, TG, 1); resolveTudo(e, ou(sim, listaCartas(e, l), pegaCarta(e, FO))); ok(!l.includes('Command Tower'), 'Command Tower não: ' + l); ok(noCampo(e, 0).includes(FO));
  e.perg = null!; M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'terreno' && e.objs[o.id].n === FO), 'ainda posso jogar um terreno da mão neste turno (não gastou a jogada)');
});
prova('Terrain Generator', 'precisa de duas mana além do virar: com um terreno só (ou nenhuma) não é oferecido; e sem básico na mão nada acontece', () => {
  const e = cena({ campo: [[0, TG], ...terr(1, W)], mao: [[0, FO], A] }); e.perg = null!; M.avancar(e); ok(e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === TG).length === 0, 'com 1 mana não');
  const f = cena({ campo: [[0, TG], ...terr(2, W)], mao: [A] }); f.perg = null!; M.avancar(f); ativaK(f, TG, 1); resolveTudo(f, sim); ok(!noCampo(f, 0).includes('Ornithopter'), 'Ornithopter não é terreno'); ok(f.jogs[0].zonas.mao.length === 1);
});
prova('Terrain Generator', '"pode": posso recusar e a Floresta fica na mão', () => {
  const e = cena({ campo: [[0, TG], ...terr(2, W)], mao: [[0, FO], A] }); M.avancar(e); ativaK(e, TG, 1); resolveTudo(e, nao); ok(noMao(e).includes(FO), 'ficou na mão'); ok(!noCampo(e, 0).includes(FO));
});
const ativaK = (e: any, n: string, k: number) => { const ops = e.perg.ops.map((o: any, i: number) => [o, i] as const).filter(([o]: any) => o.a === 'ativar' && e.objs[o.id].n === n); ok(ops.length > 0, 'ativar ' + n + ' não oferecido'); const idx = ops[Math.min(k, ops.length - 1)][1]; const { passo, n: nn } = e.turno; M.responder(e, idx, (x: any) => x.turno.passo !== passo || x.turno.n !== nn); };

// ---------- Song of the Dryads ----------
const SD = 'Song of the Dryads';
const encN = (e: any, n: string, j = 0) => (p: any) => p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && e.objs[o.o].ctrl === j) : -1;
prova('Song of the Dryads', '{2}{G} Aura "Enchant permanent": custo e cor; qualquer permanente (mesmo do oponente)', () => {
  ok(podeConjurar(cena({ campo: [[0, FO], ...terr(2, W), [1, HG]], mao: [[0, SD], A] }), SD)); ok(!podeConjurar(cena({ campo: [...terr(3, W), [1, HG]], mao: [[0, SD], A] }), SD), 'sem verde não');
});
prova('Song of the Dryads', 'a criatura encantada vira uma Floresta terreno incolor: deixa de ser criatura (e de ter poder), sem cor', () => {
  const e = cena({ campo: [[0, FO], ...terr(2, W), [1, HG]], mao: [[0, SD], A] }); joga(e, SD, ou(encN(e, HG, 1), alvoN(e, HG, 1))); const h = objN(e, 1, HG);
  ok(M.temTipo(e, h, 'Land'), 'terreno'); ok(!M.temTipo(e, h, 'Creature'), 'não é criatura'); ok(M.dadoDe(e, h).sub.includes('Forest'), 'subtipo Forest'); igual(M.dadoDe(e, h).cores || '', '', 'incolor'); ok(!M.dadoDe(e, h).sub.includes('Giant'), 'perdeu o tipo Gigante');
});
prova('Song of the Dryads', 'ganha a habilidade de Floresta: vira para {G} (do oponente: mana dele)', () => {
  const e = cena({ campo: [[0, FO], ...terr(2, W), [1, HG]], mao: [[0, SD], A] }); joga(e, SD, ou(encN(e, HG, 1), alvoN(e, HG, 1))); const h = objN(e, 1, HG);
  const ps = M.fontesDeMana(e, 1).filter((x: any) => x.id === h.id).flatMap((x: any) => x.pacotes); ok(ps.some((p: any) => p.G >= 1), 'Floresta: {G}');
});
prova('Song of the Dryads', 'serve para qualquer permanente: artefato (Sol Ring) vira terreno e perde a habilidade antiga (não dá mais {C}{C})', () => {
  const e = cena({ campo: [[0, FO], ...terr(2, W), [1, 'Sol Ring']], mao: [[0, SD], A] }); joga(e, SD, ou(encN(e, 'Sol Ring', 1), alvoN(e, 'Sol Ring', 1))); const s = objN(e, 1, 'Sol Ring'); ok(M.temTipo(e, s, 'Land') && !M.temTipo(e, s, 'Artifact'), 'terreno e não artefato');
  const ps = M.fontesDeMana(e, 1).filter((x: any) => x.id === s.id).flatMap((x: any) => x.pacotes); ok(ps.some((p: any) => p.G >= 1) && !ps.some((p: any) => p.C >= 2), 'só {G}');
});
prova('Song of the Dryads', 'a Aura segue anexada: se ela sai a criatura volta ao normal (Hill Giant 3/3 de novo)', () => {
  const e = cena({ campo: [[0, FO], ...terr(2, W), [1, HG]], mao: [[0, SD], A] }); joga(e, SD, ou(encN(e, HG, 1), alvoN(e, HG, 1))); const s = objN(e, 0, SD); sai(e, s); const h = objN(e, 1, HG); ok(M.temTipo(e, h, 'Creature'), 'criatura de novo'); igual(pt(e, h), [3, 3]);
});
prova('Song of the Dryads', 'pode encantar a minha própria permanente também e a Aura é minha: a Floresta sob meu controle', () => {
  const e = cena({ campo: [[0, FO], ...terr(2, W), [0, GB]], mao: [[0, SD], A] }); joga(e, SD, ou(encN(e, GB, 0), alvoN(e, GB, 0))); ok(M.temTipo(e, objN(e, 0, GB), 'Land')); ok(!M.temTipo(e, objN(e, 0, GB), 'Creature'));
});

// ---------- Tormod's Crypt ----------
const TC = "Tormod's Crypt";
prova("Tormod's Crypt", '{0} artefato: custa zero (conjuro sem terrenos)', () => {
  ok(podeConjurar(cena({ mao: [[0, TC], A] }), TC)); const e = cena({ mao: [[0, TC], A] }); joga(e, TC); const o = objN(e, 0, TC); ok(M.temTipo(e, o, 'Artifact')); ok(!o.virada);
});
prova("Tormod's Crypt", '{T}, sacrifico: exila o cemitério do jogador alvo (o do oponente inteiro), imediatamente; o meu não é tocado; ela vai ao meu cemitério', () => {
  const e = cena({ campo: [[0, TC]], mao: [A] }); e.por(1, HG, { zona: 'cemiterio' }); e.por(1, LB, { zona: 'cemiterio' }); e.por(0, GB, { zona: 'cemiterio' });
  M.avancar(e); ativa(e, TC); resolveTudo(e, alvoJ(1)); igual(cemit(e, 1).length, 0, 'cemitério dele vazio'); ok(exil(e, 1).includes(HG) && exil(e, 1).includes(LB), 'exilado'); ok(cemit(e).includes(GB), 'o meu fica'); ok(cemit(e).includes(TC), 'Tormod\'s Crypt sacrificada'); ok(!noCampo(e, 0).includes(TC));
});
prova("Tormod's Crypt", 'posso mirar em MIM: exila o meu cemitério e o dele fica', () => {
  const e = cena({ campo: [[0, TC]], mao: [A] }); e.por(1, HG, { zona: 'cemiterio' }); e.por(0, GB, { zona: 'cemiterio' }); M.avancar(e); ativa(e, TC); resolveTudo(e, alvoJ(0)); ok(exil(e, 0).includes(GB), 'meu Urso exilado'); ok(cemit(e, 1).includes(HG), 'o dele fica');
});
prova("Tormod's Crypt", 'cemitério vazio do alvo: resolve sem erro (a Crypt é sacrificada de qualquer modo, como custo)', () => {
  const e = cena({ campo: [[0, TC]], mao: [A] }); M.avancar(e); ativa(e, TC); resolveTudo(e, alvoJ(1)); ok(cemit(e).includes(TC));
});
prova("Tormod's Crypt", 'em resposta: o oponente vê a Crypt já sacrificada (custo); exilar impede reanimar do cemitério dele (a Animate Dead dele fica sem alvo)', () => {
  const e = cena({ campo: [[0, TC], [0, MT], [0, W]], mao: [[0, LB], A] }); e.por(1, SA, { zona: 'cemiterio' }); M.avancar(e); ativa(e, TC); resolveTudo(e, alvoJ(1)); ok(!cemit(e, 1).includes(SA)); ok(exil(e, 1).includes(SA));
});

// ---------- Tree of Perdition ----------
const TP = 'Tree of Perdition';
const vidaDe = (e: any, j: number, v: number) => { e.jogs[j].vida = v; };
prova('Tree of Perdition', '{3}{B} criatura Planta 0/13 com defensor: custo e cor; defensor: não ataca', () => {
  ok(podeConjurar(cena({ campo: [[0, SW], ...terr(3, W)], mao: [[0, TP], A] }), TP)); ok(!podeConjurar(cena({ campo: terr(4, W), mao: [[0, TP], A] }), TP), 'sem preto não');
  const e = cena({ campo: [[0, TP], [0, GB]], mao: [A] }); const o = objN(e, 0, TP); igual(pt(e, o), [0, 13]); ok(kw(e, o, 'defensor')); ate(e, 'atacar'); ok(!e.perg.ops.some((x: any) => x.a === 'atacar' && x.id === o.id), 'não é oferecida para atacar'); ok(e.perg.ops.some((x: any) => x.a === 'atacar' && x.id === objN(e, 0, GB).id), 'o Urso sim');
});
prova('Tree of Perdition', '{T}: troca o total de vida do oponente alvo com a RESISTÊNCIA da Árvore: ele fica com 13 e ela com 40 (0/40)', () => {
  const e = cena({ campo: [[0, TP]], mao: [A] }); M.avancar(e); ativa(e, TP); resolveTudo(e, alvoJ(1)); igual(vida(e, 1), 13, 'vida dele = 13'); igual(pt(e, objN(e, 0, TP)), [0, 40], 'resistência 40'); ok(objN(e, 0, TP).virada, 'virou');
});
prova('Tree of Perdition', 'com o oponente em vida baixa (5) a Árvore fica 0/5 e ele sobe a 13 (a troca vale nos dois sentidos)', () => {
  const e = cena({ campo: [[0, TP]], mao: [A] }); vidaDe(e, 1, 5); M.avancar(e); ativa(e, TP); resolveTudo(e, alvoJ(1)); igual(vida(e, 1), 13); igual(pt(e, objN(e, 0, TP)), [0, 5]);
});
prova('Tree of Perdition', 'não mexe na MINHA vida (só o oponente é alvo) e a troca de volta no turno seguinte: 13 ↔ 40', () => {
  const e = cena({ campo: [[0, TP]], mao: [A] }); M.avancar(e); ativa(e, TP); resolveTudo(e, alvoJ(1)); igual(vida(e, 0), 40, 'a minha vida intacta'); proximoMeu(e); ativa(e, TP); resolveTudo(e, alvoJ(1)); igual(vida(e, 1), 40, 'voltou'); igual(pt(e, objN(e, 0, TP)), [0, 13]);
});
prova('Tree of Perdition', 'só uma vez por virada: depois de usar ela fica virada e a habilidade não é oferecida de novo no turno', () => {
  const e = cena({ campo: [[0, TP]], mao: [A] }); M.avancar(e); ativa(e, TP); resolveTudo(e, alvoJ(1)); e.perg = null!; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === TP));
});
prova('Tree of Perdition', 'recém-chegada (doente) não pode usar o {T}; Árvore do oponente não me oferece', () => {
  const e = cena({ campo: [[0, TP, { doente: true }]], mao: [A] }); e.perg = null!; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === TP), 'doente: não');
  const f = cena({ campo: [[1, TP]], mao: [A] }); f.perg = null!; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === TP));
});

// ---------- Thirst for Knowledge ----------
const TK = 'Thirst for Knowledge';
prova('Thirst for Knowledge', '{2}{U} instantânea: custo e cor; compro três cartas', () => {
  ok(podeConjurar(cena({ campo: [[0, IS], ...terr(2, W)], mao: [[0, TK], A] }), TK)); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, TK], A] }), TK), 'sem azul não');
  const e = cena({ campo: [[0, IS], ...terr(2, W)], mao: [[0, TK]] }); joga(e, TK, (p: any) => p.tipo === 'escolherCarta' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'nenhum')) : -1); ok(cemit(e).includes(TK));
});
const descarta = (e: any, ...ns: string[]) => ou(sim, (p: any) => ['escolherCarta', 'descartar'].includes(p.tipo) ? p.ops.findIndex((o: any) => o.id !== undefined && ns.includes(e.objs[o.id]?.n)) : -1);
prova('Thirst for Knowledge', 'compro três e descarto DUAS cartas quaisquer (sem artefato na mão)', () => {
  const e = cena({ campo: [[0, IS], ...terr(2, W)], mao: [[0, TK], [0, GB], [0, HG]] }); joga(e, TK, descarta(e, GB, HG)); igual(mao(e), 3, '2 + 3 − 2 = 3 (a mágica saiu)'); ok(cemit(e).includes(GB) && cemit(e).includes(HG), 'descartei o Urso e o Gigante');
});
prova('Thirst for Knowledge', 'se descarto UM artefato (Sol Ring) não descarto mais nada: fico com uma carta a mais', () => {
  const e = cena({ campo: [[0, IS], ...terr(2, W)], mao: [[0, TK], [0, GB], [0, 'Sol Ring']] }); joga(e, TK, descarta(e, 'Sol Ring')); igual(mao(e), 4, '2 + 3 − 1 = 4'); ok(cemit(e).includes('Sol Ring')); ok(noMao(e).includes(GB), 'o Urso fica'); igual(cemit(e).length, 2, 'só a mágica e o artefato');
});
prova('Thirst for Knowledge', 'artefato criatura (Ornithopter) vale como artefato; carta que não é artefato não dispensa o segundo descarte', () => {
  const e = cena({ campo: [[0, IS], ...terr(2, W)], mao: [[0, TK], [0, GB], A] }); joga(e, TK, descarta(e, 'Ornithopter')); igual(mao(e), 4); ok(cemit(e).includes('Ornithopter'));
});
prova('Thirst for Knowledge', 'a carta comprada na hora também pode ser descartada (artefato comprado vale)', () => {
  const e = cena({ campo: [[0, IS], ...terr(2, W)], mao: [[0, TK]] }); noGrim(e, 'Sol Ring'); joga(e, TK, descarta(e, 'Sol Ring')); igual(mao(e), 2, '3 compradas, descartei o artefato'); ok(cemit(e).includes('Sol Ring'));
});

// ---------- Temple Bell ----------
const TB = 'Temple Bell';
prova('Temple Bell', '{3} artefato: custo três', () => {
  ok(podeConjurar(cena({ campo: terr(3, W), mao: [[0, TB], A] }), TB)); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, TB], A] }), TB), 'dois não');
});
prova('Temple Bell', '{T}: cada jogador compra uma carta (eu e o oponente)', () => {
  const e = cena({ campo: [[0, TB]], mao: [A] }); const m0 = mao(e), m1 = mao(e, 1); M.avancar(e); ativa(e, TB); resolveTudo(e); igual(mao(e), m0 + 1); igual(mao(e, 1), m1 + 1); ok(objN(e, 0, TB).virada, 'virou');
});
prova('Temple Bell', 'três jogadores: cada um compra uma; só uma vez por virada (a segunda tentativa no mesmo turno não é oferecida)', () => {
  const e = cena({ jogs: 3, campo: [[0, TB]], mao: [A] }); const m = [0, 1, 2].map(j => mao(e, j)); M.avancar(e); ativa(e, TB); resolveTudo(e); [0, 1, 2].forEach(j => igual(mao(e, j), m[j] + 1, 'jogador ' + j));
  e.perg = null!; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === TB), 'virada: não')
});
prova('Temple Bell', 'não precisa de mana, e artefato recém-baixado já pode virar (não é criatura): posso ativar no turno em que a conjuro', () => {
  const e = cena({ campo: terr(3, W), mao: [[0, TB], A] }); joga(e, TB); e.perg = null!; M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === TB), 'oferecida logo'); const m1 = mao(e, 1); ativa(e, TB); resolveTudo(e); igual(mao(e, 1), m1 + 1);
});
prova('Temple Bell', 'também a ativo no turno do oponente (instantânea): não tem restrição de velocidade', () => {
  const e = cena({ campo: [[0, TB]], mao: [A] }); e.turno.ativo = 1; e.perg = null!; M.avancar(e); for (let g = 0; e.perg && e.perg.j !== 0 && g < 3; g++) respE(e, (o: any) => o.a === 'passar');
  ok(e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === TB), 'no turno dele eu ainda posso');
});

// ---------- Power Fist ----------
const PF = 'Power Fist';
const equipa = (e: any, alvo: string) => { e.perg = null!; M.avancar(e); const ops = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === PF); ok(ops.length > 0, 'equipar oferecido'); ativa(e, PF, ops.length - 1); resolveTudo(e, alvoN(e, alvo)); };
prova('Power Fist', '{1}{G} artefato Equipamento: custo e cor; equipar {2}', () => {
  ok(podeConjurar(cena({ campo: [[0, FO], [0, W]], mao: [[0, PF], A] }), PF)); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, PF], A] }), PF), 'sem verde não');
  const e = cena({ campo: [[0, FO], [0, W], [0, GB]], mao: [[0, PF], A] }); joga(e, PF); const o = objN(e, 0, PF); ok(M.temTipo(e, o, 'Artifact') && M.dadoDe(e, o).sub.includes('Equipment'));
  ok(!(() => { const f = cena({ campo: [[0, PF], [0, GB], [0, W]], mao: [A] }); f.perg = null!; M.avancar(f); return f.perg.ops.some((x: any) => x.a === 'ativar' && f.objs[x.id].n === PF); })(), 'equipar com 1 mana não');
});
prova('Power Fist', 'equipada: a criatura ganha atropelar; a outra não', () => {
  const e = cena({ campo: [[0, PF], ...terr(2, W), [0, GB], [0, HG]], mao: [A] }); equipa(e, GB); ok(kw(e, objN(e, 0, GB), 'atropelar'), 'Urso atropela'); ok(!kw(e, objN(e, 0, HG), 'atropelar'), 'Gigante não'); igual(objN(e, 0, PF).anexo?.id, objN(e, 0, GB).id);
});
prova('Power Fist', 'dano de combate a JOGADOR: ganha tantos marcadores +1/+1 quanto o dano (Urso 2/2 dá 2: vira 4/4)', () => {
  const e = cena({ campo: [[0, PF], ...terr(2, W), [0, GB]], mao: [A] }); equipa(e, GB); ataca(e, GB); igual(vida(e, 1), 38); igual(mais1(objN(e, 0, GB)), 2, 'dois marcadores'); igual(pt(e, objN(e, 0, GB)), [4, 4]);
});
prova('Power Fist', 'cresce a cada ataque: o segundo ataque (4/4) dá 4 de dano e +4 marcadores', () => {
  const e = cena({ campo: [[0, PF], ...terr(2, W), [0, GB]], mao: [A] }); equipa(e, GB); ataca(e, GB); proximoMeu(e); ataca(e, GB); igual(vida(e, 1), 34); igual(mais1(objN(e, 0, GB)), 6);
});
prova('Power Fist', 'atropelar de verdade: Fog Bank 0/2 bloqueia o Hill Giant equipado 3/3: 1 passa ao jogador e dá 1 marcador (o dano no bloqueador não conta)', () => {
  const e = cena({ campo: [[0, PF], ...terr(2, W), [0, HG], [1, 'Wall of Omens']], mao: [A] }); equipa(e, HG); ataca2(e, [objN(e, 0, HG)], bloqueia); igual(vida(e, 1), 40 - 0, 'a Muralha 0/4 absorve os 3: nada passa'); igual(mais1(objN(e, 0, HG)), 0, 'sem dano ao jogador: sem marcador');
  const f = cena({ campo: [[0, PF], ...terr(2, W), [0, HG], [1, 'Fog Bank']], mao: [A] }); equipa(f, HG); ataca2(f, [objN(f, 0, HG)], bloqueia); igual(vida(f, 1), 39, 'um passa'); igual(mais1(objN(f, 0, HG)), 1, 'um marcador');
});
prova('Power Fist', 'bloqueado sem atropelo (dano só na criatura) não dá marcador; sem o equipamento a criatura não ganha marcadores', () => {
  const e = cena({ campo: [[0, GB], [1, 'Wall of Omens']], mao: [A] }); ataca2(e, [objN(e, 0, GB)], bloqueia); igual(mais1(objN(e, 0, GB)), 0);
  const f = cena({ campo: [[0, PF], ...terr(2, W), [0, GB]], mao: [A] }); ataca(f, GB); igual(mais1(objN(f, 0, GB)), 0, 'não equipado: nada');
});
prova('Power Fist', 'se o equipamento sai, a criatura mantém os marcadores mas perde o atropelar e o gatilho', () => {
  const e = cena({ campo: [[0, PF], ...terr(2, W), [0, GB]], mao: [A] }); equipa(e, GB); ataca(e, GB); sai(e, objN(e, 0, PF)); ok(!kw(e, objN(e, 0, GB), 'atropelar')); igual(mais1(objN(e, 0, GB)), 2); proximoMeu(e); ataca(e, GB); igual(mais1(objN(e, 0, GB)), 2, 'sem Punho não cresce');
});

// ---------- Gift of Immortality ----------
const GI = 'Gift of Immortality';
const fimDeTurno = (e: any) => { andaAte(e, 'final'); e.perg = null!; M.avancar(e); resolveTudo(e); };
prova('Gift of Immortality', '{2}{W} Aura "Enchant creature": custo e cor; precisa de criatura; só criatura é alvo', () => {
  ok(podeConjurar(cena({ campo: [[0, PL], ...terr(2, W), [0, GB]], mao: [[0, GI], A] }), GI)); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, GI], A] }), GI), 'sem criatura/branco não');
});
prova('Gift of Immortality', 'quando a criatura encantada morre ela volta ao campo na hora (sob controle do dono); a Aura espera o próximo final', () => {
  const e = cena({ campo: [[0, PL], ...terr(2, W), [0, GB]], mao: [[0, GI], A] }); joga(e, GI, ou(encN(e, GB), alvoN(e, GB))); const urso = objN(e, 0, GB); sai(e, urso); ok(noCampo(e, 0).includes(GB), 'o Urso voltou'); ok(cemit(e).includes(GI), 'a Aura ainda no cemitério'); ok(!noCampo(e, 0).includes(GI));
  fimDeTurno(e); ok(noCampo(e, 0).includes(GI), 'a Aura voltou no fim do turno'); igual(objN(e, 0, GI).anexo?.id, objN(e, 0, GB).id, 'anexada ao Urso que voltou');
});
prova('Gift of Immortality', 'a Aura de volta protege de novo: o Urso morre outra vez, volta outra vez, e a Aura de novo no final seguinte (ciclo)', () => {
  const e = cena({ campo: [[0, PL], ...terr(2, W), [0, GB]], mao: [[0, GI], A] }); joga(e, GI, ou(encN(e, GB), alvoN(e, GB))); sai(e, objN(e, 0, GB)); fimDeTurno(e); ok(noCampo(e, 0).includes(GI)); sai(e, objN(e, 0, GB)); ok(noCampo(e, 0).includes(GB), 'voltou de novo'); fimDeTurno(e); ok(noCampo(e, 0).includes(GI), 'a Aura voltou de novo');
});
prova('Gift of Immortality', 'criatura do OPONENTE encantada por mim: volta sob o controle do dono dele e a Aura volta sob o meu', () => {
  const e = cena({ campo: [[0, PL], ...terr(2, W), [1, HG]], mao: [[0, GI], A] }); joga(e, GI, ou(encN(e, HG, 1), alvoN(e, HG, 1))); sai(e, objN(e, 1, HG)); ok(noCampo(e, 1).includes(HG), 'o Gigante volta para ele'); fimDeTurno(e); ok(noCampo(e, 0).includes(GI), 'a Aura é minha'); igual(objN(e, 0, GI).anexo?.id, objN(e, 1, HG).id);
});
prova('Gift of Immortality', 'exilada (não morreu) não dispara: o Urso exilado fica exilado e a Aura vai ao cemitério sem voltar', () => {
  const e = cena({ campo: [[0, PL], ...terr(2, W), [0, GB]], mao: [[0, GI], A] }); joga(e, GI, ou(encN(e, GB), alvoN(e, GB))); sai(e, objN(e, 0, GB), 'exilio'); fimDeTurno(e); ok(!noCampo(e, 0).includes(GB)); ok(!noCampo(e, 0).includes(GI)); ok(cemit(e).includes(GI));
});
prova('Gift of Immortality', 'dano letal de verdade (Lightning Bolt) conta como morrer', () => {
  const e = cena({ campo: [[0, PL], ...terr(2, W), [0, GB], [0, MT]], mao: [[0, GI], [0, LB], A] }); joga(e, GI, ou(encN(e, GB), alvoN(e, GB))); joga(e, LB, alvoN(e, GB)); ok(noCampo(e, 0).includes(GB), 'o Urso voltou depois da Bolt'); ok(cemit(e).includes(LB));
});

// ---------- True Conviction ----------
const TCV = 'True Conviction';
prova('True Conviction', '{3}{W}{W}{W} encantamento: custo e cor (três brancos)', () => {
  ok(podeConjurar(cena({ campo: [[0, PL], [0, PL], [0, PL], ...terr(3, W)], mao: [[0, TCV], A] }), TCV)); ok(!podeConjurar(cena({ campo: [[0, PL], [0, PL], ...terr(4, W)], mao: [[0, TCV], A] }), TCV), 'dois brancos não');
});
prova('True Conviction', 'minhas criaturas têm golpe duplo e vínculo com a vida; as do oponente não', () => {
  const e = cena({ campo: [[0, TCV], [0, GB], [1, HG]], mao: [A] }); const g = objN(e, 0, GB), h = objN(e, 1, HG); ok(kw(e, g, 'golpeDuplo') && kw(e, g, 'vinculoVida')); ok(!kw(e, h, 'golpeDuplo') && !kw(e, h, 'vinculoVida'));
});
prova('True Conviction', 'em combate: Urso 2/2 dá 2 + 2 = 4 de dano ao jogador e eu ganho 4', () => {
  const e = cena({ campo: [[0, TCV], [0, GB]], mao: [A] }); ataca(e, GB); igual(vida(e, 1), 36, 'dois golpes'); igual(vida(e, 0), 44, 'vínculo nos dois golpes');
});
prova('True Conviction', 'vale para criaturas que entram depois (Serra Angel conjurada) e para fichas; não para não criaturas', () => {
  const e = cena({ campo: [[0, TCV], ...terr(3, W), [0, PL], [0, PL]], mao: [[0, SA], A] }); joga(e, SA); ok(kw(e, objN(e, 0, SA), 'golpeDuplo') && kw(e, objN(e, 0, SA), 'vinculoVida'));
});
prova('True Conviction', 'o Encantamento sai: as criaturas perdem tudo (Urso volta ao normal: 2 de dano e sem vida)', () => {
  const e = cena({ campo: [[0, TCV], [0, GB]], mao: [A] }); sai(e, objN(e, 0, TCV)); ok(!kw(e, objN(e, 0, GB), 'golpeDuplo')); ataca(e, GB); igual(vida(e, 1), 38); igual(vida(e, 0), 40);
});
prova('True Conviction', 'o oponente com True Conviction: só as criaturas dele (meu Urso bloqueado por ele não ganha nada)', () => {
  const e = cena({ campo: [[1, TCV], [0, GB]], mao: [A] }); ok(!kw(e, objN(e, 0, GB), 'golpeDuplo'));
});

// ---------- Sylvan Caryatid ----------
const SC = 'Sylvan Caryatid';
prova('Sylvan Caryatid', '{1}{G} criatura Planta 0/3 com defensor e antimagia: custo e cor', () => {
  ok(podeConjurar(cena({ campo: [[0, FO], [0, W]], mao: [[0, SC], A] }), SC)); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, SC], A] }), SC), 'sem verde não');
  const e = cena({ campo: [[0, SC]], mao: [A] }); const o = objN(e, 0, SC); igual(pt(e, o), [0, 3]); ok(kw(e, o, 'defensor') && kw(e, o, 'antimagia')); ok(M.dadoDe(e, o).sub.includes('Plant'));
});
prova('Sylvan Caryatid', '{T}: uma mana de QUALQUER cor (cinco cores)', () => {
  const e = cena({ campo: [[0, SC]], mao: [A] }); const ps = M.fontesDeMana(e, 0).filter((x: any) => x.id === objN(e, 0, SC).id).flatMap((x: any) => x.pacotes); for (const c of 'WUBRG') ok(ps.some((p: any) => p[c] >= 1), 'dá ' + c);
  const f = cena({ campo: [[0, SC]], mao: [[0, 'Darkness'], A] }); ok(podeConjurar(f, 'Darkness'), 'paga {B}'); const g = cena({ campo: [[0, SC]], mao: [[0, 'Giant Growth'], A] }); ok(podeConjurar(g, 'Giant Growth'), 'paga {G}');
});
prova('Sylvan Caryatid', 'recém-baixada (doente) não pode virar para mana; com uma só mana de uma cor não paga {W}{W}', () => {
  const e = cena({ campo: [[0, SC, { doente: true }]], mao: [[0, 'Darkness'], A] }); ok(!podeConjurar(e, 'Darkness'), 'doente não vira');
  const f = cena({ campo: [[0, SC]], mao: [[0, WSX], A] }); ok(!podeConjurar(f, WSX), 'só uma mana: {W}{W} não');
});
prova('Sylvan Caryatid', 'defensor: não é oferecida para atacar', () => {
  const e = cena({ campo: [[0, SC], [0, GB]], mao: [A] }); ate(e, 'atacar'); ok(!e.perg.ops.some((x: any) => x.a === 'atacar' && x.id === objN(e, 0, SC).id), 'Caryatid não ataca'); ok(e.perg.ops.some((x: any) => x.a === 'atacar' && x.id === objN(e, 0, GB).id), 'o Urso sim');
});
prova('Sylvan Caryatid', 'antimagia: o oponente não pode mirar nela (Lightning Bolt dele só enxerga o Urso e os jogadores), eu posso', () => {
  const e = cena({ campo: [[0, SC], [0, GB]], mao: [A] }); e.por(1, LB, { zona: 'mao' }); e.por(1, MT); e.turno.ativo = 1; e.perg = null!; M.avancar(e); const l: string[] = [];
  for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB);
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') l.push(...p.ops.map((o: any) => o.o !== undefined ? e.objs[o.o].n : 'j' + o.jog)); return -1; }); ok(l.includes(GB), 'Urso é alvo: ' + l); ok(!l.includes(SC), 'Caryatid não: ' + l);
  const f = cena({ campo: [[0, SC], [0, MT]], mao: [[0, LB], A] }); joga(f, LB, alvoN(f, SC)); ok(cemit(f).includes(SC), 'eu posso mirar na minha: 3 de dano mata 0/3');
});

// ---------- Passionate Archaeologist ----------
const PA = 'Passionate Archaeologist', AVE = 'Anticausal Vestige';
const cmdObj = { obj: { cmd: true } };
prova('Passionate Archaeologist', '{1}{R} encantamento lendário Pano de Fundo: custo e cor', () => {
  ok(podeConjurar(cena({ campo: [[0, MT], [0, W]], mao: [[0, PA], A] }), PA)); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, PA], A] }), PA), 'sem vermelho não');
  const e = cena({ campo: [[0, MT], [0, W]], mao: [[0, PA], A] }); joga(e, PA); const o = objN(e, 0, PA); ok(M.dadoDe(e, o).super.includes('Legendary') && M.dadoDe(e, o).sub.includes('Background'));
});
const conjuraDoExilio = (e: any, n: string) => { e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && e.objs[o.id].zona === 'exilio'); resolveTudo(e, alvoJ(1)); };
const comDobraNoExilio = (cmd: boolean) => {
  const e = cena({ campo: [[0, PA], ...terr(6, W), [0, HG, cmd ? cmdObj : {}]], mao: [[0, AVE], A] }); joga(e, AVE, opDobra); fimDeTurno(e); ok(exil(e).includes(AVE), 'Vestige no exílio'); proximoMeu(e); return e;
};
prova('Passionate Archaeologist', 'minha criatura COMANDANTE ganha: ao conjurar uma mágica do exílio, causa dano igual ao valor de mana da mágica ao oponente alvo (Anticausal Vestige do exílio: 6)', () => {
  const e = comDobraNoExilio(true); const v0 = vida(e, 1); conjuraDoExilio(e, AVE); igual(vida(e, 1), v0 - 6, 'seis de dano');
});
prova('Passionate Archaeologist', 'criatura que NÃO é comandante não ganha a habilidade (nenhum dano)', () => {
  const e = comDobraNoExilio(false); const v0 = vida(e, 1); conjuraDoExilio(e, AVE); igual(vida(e, 1), v0, 'sem dano');
});
prova('Passionate Archaeologist', 'só mágica conjurada do EXÍLIO: da mão não dispara', () => {
  const e = cena({ campo: [[0, PA], ...terr(6, W), [0, HG, cmdObj]], mao: [[0, 'Sol Ring'], A] }); const v0 = vida(e, 1); joga(e, 'Sol Ring'); ok(noCampo(e, 0).includes('Sol Ring')); igual(vida(e, 1), v0);
});
prova('Passionate Archaeologist', 'o dano vai a um oponente alvo e não a mim; o comandante precisa estar no campo: sem ele nada', () => {
  const e = cena({ campo: [[0, PA], ...terr(6, W)], mao: [[0, AVE], A] }); joga(e, AVE, opDobra); fimDeTurno(e); proximoMeu(e); const v0 = vida(e, 1), m0 = vida(e, 0); conjuraDoExilio(e, AVE); igual(vida(e, 1), v0); igual(vida(e, 0), m0);
});

// ---------- Homunculus Horde ----------
const HH = 'Homunculus Horde';
prova('Homunculus Horde', '{3}{U} criatura Homúnculo 2/2: custo e cor', () => {
  ok(podeConjurar(cena({ campo: [[0, IS], ...terr(3, W)], mao: [[0, HH], A] }), HH)); ok(!podeConjurar(cena({ campo: terr(4, W), mao: [[0, HH], A] }), HH), 'sem azul não');
  const e = cena({ campo: [[0, IS], ...terr(3, W)], mao: [[0, HH], A] }); joga(e, HH); igual(pt(e, objN(e, 0, HH)), [2, 2]);
});
const compra = (e: any, n: number, j = 0) => { e.perg = null!; M.comprar(e, j, n); M.avancar(e); resolveTudo(e); };
prova('Homunculus Horde', 'compro a 2ª carta do turno (a da etapa de compra foi a 1ª): crio uma ficha cópia da Horda', () => {
  const e = cena({ campo: [[0, HH]], mao: [A] }); proximoMeu(e); igual(conta(e, HH), 1, 'a compra normal é a primeira'); compra(e, 1); igual(conta(e, HH), 2, 'duas Hordas'); igual(fichas(e, 0).length, 1); igual(pt(e, fichas(e, 0)[0]), [2, 2]);
});
prova('Homunculus Horde', 'só na segunda carta: a terceira não cria outra; comprar duas de uma vez (Thirst: três) cria uma só', () => {
  const e = cena({ campo: [[0, HH]], mao: [A] }); proximoMeu(e); compra(e, 1); compra(e, 1); igual(conta(e, HH), 2, 'a terceira não');
  const f = cena({ campo: [[0, HH], [0, IS], ...terr(2, W)], mao: [[0, TK], A] }); proximoMeu(f); joga(f, TK, descarta(f, 'Ornithopter')); igual(conta(f, HH), 2, 'uma ficha só');
});
prova('Homunculus Horde', 'a contagem é por turno: no turno seguinte a 2ª carta cria outra; a 1ª carta isolada (sem a da etapa) não cria', () => {
  const e = cena({ campo: [[0, HH]], mao: [A] }); proximoMeu(e); compra(e, 1); igual(conta(e, HH), 2); proximoMeu(e); compra(e, 1); igual(conta(e, HH), 4, 'cada Horda cria uma cópia (duas Hordas disparam)');
});
prova('Homunculus Horde', 'só as MINHAS compras: o oponente comprar duas não cria nada', () => {
  const e = cena({ campo: [[0, HH]], mao: [A] }); compra(e, 2, 1); igual(conta(e, HH), 1, 'compras dele não'); 
});
prova('Homunculus Horde', 'sem a Horda no campo nada acontece; a Horda do oponente não dispara nas minhas compras', () => {
  const e = cena({ campo: [[1, HH]], mao: [A] }); proximoMeu(e); compra(e, 1); igual(conta(e, HH, 0), 0); igual(conta(e, HH, 1), 1);
});
