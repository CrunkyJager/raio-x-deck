// src/motor/testes/prova/mesa-lote121.test.ts — T69 lote 121: as 25 cartas mais jogadas do EDHREC ainda sem prova (lista fixa; de Soulherder a Will of the Abzan).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, reprovada, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar, tipos } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const A: any = [0, 'Ornithopter'];
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const todos = (e: any, j: number, n: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && o.n === n);
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const cor = (c: string) => (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === c) : -1;
/** anda só até as disparadas irem à pilha, sem sair do passo atual */
const segue = (e: any) => { const { passo, n } = e.turno; e.perg = null; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
const nomeOp = (re: RegExp) => (p: any) => p.ops.findIndex((o: any) => re.test(JSON.stringify(o)));
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const atacaTodos = (e: any, os: any[], f = (_p: any) => -1) => { const t0 = e.turno.n; ate(e, 'atacar'); igual(e.turno.n, t0, 'o ataque é no mesmo turno'); for (const o of os) atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(f)); };
const bloqueia = (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1;
const atacaBloq = (e: any, os: any[], f = bloqueia) => { ate(e, 'atacar'); for (const o of os) atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', f); };
const passoFinal = (e: any, f = (_p: any) => -1) => { andaAte(e, 'final', f); M.avancar(e); resolveTudo(e, f); };
const meuProx = (e: any, passo: string, f = (_p: any) => -1) => { if (e.turno.ativo === 0) andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); if (e.turno.passo === 'manutencao') andaAte(e, 'compra'); andaAte(e, 'manutencao', f); igual(e.turno.ativo, 0, 'meu turno'); if (passo !== 'manutencao') andaAte(e, passo, f); };
const meuProximo = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra'); andaAte(e, 'manutencao', f); igual(e.turno.ativo, 0, 'meu turno'); if (passo !== 'manutencao') andaAte(e, passo, f); };
const paga = (v: boolean) => (p: any) => p.tipo.startsWith('aMenosQue') || p.tipo === 'talvez' ? p.ops.findIndex((o: any) => v ? (o.a === 'pagar' || o.a === 'sim') : (o.a === 'naoPagar' || o.a === 'nao')) : -1;
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const ciclar = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && e.objs[o.id].zona === 'mao'); resolveTudo(e); };
const sim = (p: any) => p.tipo === "talvez" || p.tipo === "opcional" ? p.ops.findIndex((o: any) => o.a === "sim") : -1;
const nao = (p: any) => p.tipo === "talvez" || p.tipo === "opcional" ? p.ops.findIndex((o: any) => o.a === "nao") : -1;
const ou_ = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const ILHAS: any[] = [[0, 'Island'], [0, 'Island'], [0, 'Island']];
const CT = 'Counterspell';

// ───────── Soulherder: {1}{W}{U}, Spirit 1/1; criatura exilada do campo → marcador +1/+1 nela; no meu final: posso exilar OUTRA criatura minha alvo e ela volta sob controle do dono.
prova('Soulherder', '{1}{W}{U} Spirit 1/1, branca e azul; sem {U} não conjura', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Island'], [0, 'Wastes']], mao: [[0, 'Soulherder']] }); joga(e, 'Soulherder');
  const o = objN(e, 0, 'Soulherder'); ok(o, 'entrou'); igual(pt(e, o), [1, 1]); ok(M.dadoDe(e, o).sub.includes('Spirit')); igual(M.coresEntre(e, [o]).sort(), ['U', 'W']);
  const f = cena({ campo: [[0, 'Plains'], [0, 'Plains'], [0, 'Wastes']], mao: [[0, 'Soulherder']] }); M.avancar(f); ok(!podeConjurar(f, 'Soulherder'), 'sem {U}');
});
prova('Soulherder', 'no meu final exilo outra criatura minha e ela volta (entra de novo); a Soulherder ganha um marcador +1/+1 pelo exílio', () => {
  const e = cena({ campo: [[0, 'Soulherder'], [0, 'Grizzly Bears']], mao: [A] }); const g0 = objN(e, 0, 'Grizzly Bears').id;
  passoFinal(e, ou_(alvoN(e, 'Grizzly Bears', 0), sim));
  const g = objN(e, 0, 'Grizzly Bears'); ok(g, 'o Urso voltou ao campo'); ok(g.id !== g0 || g.zona === 'campo', 'voltou'); igual(mais1(objN(e, 0, 'Soulherder')), 1, 'um marcador');
  igual(pt(e, objN(e, 0, 'Soulherder')), [2, 2]); ok(!exilio(e).includes('Grizzly Bears'), 'não ficou no exílio'); ok(g.doente, 'entrou agora: enjoado');
});
prova('Soulherder', 'é "pode": recusando, nada é exilado e não há marcador', () => {
  const e = cena({ campo: [[0, 'Soulherder'], [0, 'Grizzly Bears']], mao: [A] }); const g0 = objN(e, 0, 'Grizzly Bears');
  passoFinal(e, ou_(alvoN(e, 'Grizzly Bears', 0), nao));
  igual(objN(e, 0, 'Grizzly Bears').id, g0.id, 'mesmo objeto (não saiu)'); igual(mais1(objN(e, 0, 'Soulherder')), 0, 'sem marcador');
});
prova('Soulherder', 'só "outra": com a Soulherder sozinha não há alvo e ela nunca se exila; também conta criatura do oponente exilada (Swords)', () => {
  const e = cena({ campo: [[0, 'Soulherder']], mao: [A] }); const s0 = objN(e, 0, 'Soulherder').id; passoFinal(e, ou_(sim)); igual(objN(e, 0, 'Soulherder').id, s0, 'não se exilou'); igual(mais1(objN(e, 0, 'Soulherder')), 0);
  const f = cena({ campo: [[0, 'Soulherder'], [0, 'Plains'], [1, 'Hill Giant']], mao: [[0, 'Swords to Plowshares']] }); joga(f, 'Swords to Plowshares', alvoN(f, 'Hill Giant', 1));
  ok(exilio(f, 1).includes('Hill Giant'), 'Gigante exilado'); igual(mais1(objN(f, 0, 'Soulherder')), 1, 'exílio de criatura do oponente também conta');
});
prova('Soulherder', 'a criatura que volta é nova: um gatilho de entrada dispara de novo (Wall of Omens compra)', () => {
  const e = cena({ campo: [[0, 'Soulherder'], [0, 'Wall of Omens']], mao: [A] }); const m0 = mao(e);
  passoFinal(e, ou_(alvoN(e, 'Wall of Omens', 0), sim));
  ok(objN(e, 0, 'Wall of Omens'), 'Muro voltou'); igual(mao(e), m0 + 1, 'comprou ao reentrar'); igual(mais1(objN(e, 0, 'Soulherder')), 1);
});
const modo = (k: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === k) : -1;
const lanca = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); conj(e, n); const { passo, n: t } = e.turno; for (let g = 0; e.perg && e.perg.tipo !== 'acao' && g < 10; g++) { const k = f(e.perg); M.responder(e, k >= 0 ? k : M.agenteBasico()(e, e.perg), (x: any) => x.turno.passo !== passo || x.turno.n !== t); } ok(e.pilha.length, n + ' na pilha'); };
const nPilha = (e: any) => e.pilha.length;
const W7 = terrenos(7, 0, 'Wastes');

// ───────── Kaldra Compleat: {7}, artefato lendário Equipamento; toque vivo (Germ 0/0 preta); indestrutível; equipada +5/+5, primeiro ataque, atropelar, indestrutível, pressa e "dano de combate a criatura: exilar"; equipar {7}.
prova('Kaldra Compleat', 'conjurada: entra uma Phyrexian Germ 0/0 preta com a Kaldra anexada = 5/5 com primeiro ataque, atropelar, indestrutível e pressa', () => {
  const e = cena({ campo: W7, mao: [[0, 'Kaldra Compleat'], A] }); joga(e, 'Kaldra Compleat');
  const k = objN(e, 0, 'Kaldra Compleat'); const g = objN(e, 0, 'Phyrexian Germ'); ok(k && g, 'Kaldra e Germ em campo');
  ok(M.temTipo(e, k, 'Artifact') && M.dadoDe(e, k).sub.includes('Equipment') && M.dadoDe(e, k).super.includes('Legendary'), 'Artefato lendário Equipamento');
  igual(M.coresEntre(e, [g]), ['B'], 'Germ preta'); ok(M.dadoDe(e, g).sub.includes('Phyrexian'), 'Phyrexian'); igual(pt(e, g), [5, 5]); ok(g.ficha, 'ficha');
  for (const w of ['primeiroAtaque', 'atropelar', 'indestrutivel', 'pressa']) ok(kw(e, g, w), 'Germ com ' + w);
  ok(kw(e, k, 'indestrutivel'), 'a própria Kaldra é indestrutível');
});
prova('Kaldra Compleat', 'a Germ tem pressa e ataca já: o Muro de Pedra (0/8) que bloqueia sobrevive aos 5 de dano mas é exilado pelo gatilho (não vai ao cemitério) e a Germ não morre', () => {
  const e = cena({ campo: [...W7, [1, 'Wall of Stone']], mao: [[0, 'Kaldra Compleat'], A] }); joga(e, 'Kaldra Compleat');
  const g = objN(e, 0, 'Phyrexian Germ'); atacaBloq(e, [g]);
  ok(exilio(e, 1).includes('Wall of Stone'), 'Muro exilado'); ok(!cemit(e, 1).includes('Wall of Stone'), 'Muro não vai ao cemitério'); igual(vida(e, 1), 40, 'sem atropelo: 5 < 8');
  ok(objN(e, 0, 'Phyrexian Germ'), 'Germ viva');
});
prova('Kaldra Compleat', 'sem bloqueio: o dano ao jogador não exila nada (só a criatura) e atropelar/5 de poder tira 5 de vida', () => {
  const e = cena({ campo: W7, mao: [[0, 'Kaldra Compleat'], A] }); joga(e, 'Kaldra Compleat'); const v0 = vida(e, 1);
  atacaTodos(e, [objN(e, 0, 'Phyrexian Germ')]); igual(vida(e, 1), v0 - 5, 'cinco de dano');
});
prova('Kaldra Compleat', 'equipar {7}: passa a outra criatura (Grizzly vira 7/7 com as palavras-chave) e com 6 manas não equipa', () => {
  const e = cena({ campo: [...W7, [0, 'Kaldra Compleat'], [0, 'Grizzly Bears']], mao: [A] }); M.avancar(e); ativa(e, 'Kaldra Compleat'); resolveTudo(e, alvoN(e, 'Grizzly Bears', 0));
  const u = objN(e, 0, 'Grizzly Bears'); igual(pt(e, u), [7, 7]); ok(kw(e, u, 'pressa') && kw(e, u, 'atropelar') && kw(e, u, 'primeiroAtaque') && kw(e, u, 'indestrutivel'), 'kw no Urso');
  const sem = cena({ campo: [...terrenos(6, 0, 'Wastes'), [0, 'Kaldra Compleat'], [0, 'Grizzly Bears']], mao: [A] }); M.avancar(sem); ok(!sem.perg.ops.some((o: any) => o.a === 'ativar' && sem.objs[o.id].n === 'Kaldra Compleat'), 'com 6 manas não equipa');
});
prova('Kaldra Compleat', 'equipada é indestrutível: Doom Blade não mata o Urso equipado (a Kaldra continua em campo)', () => {
  const e = cena({ campo: [...W7, [0, 'Kaldra Compleat'], [0, 'Grizzly Bears'], [0, 'Grizzly Bears'], [0, 'Swamp'], [0, 'Swamp']], mao: [[0, 'Doom Blade'], [0, 'Wrath of God'], A] });
  M.avancar(e); ativa(e, 'Kaldra Compleat'); resolveTudo(e, alvoN(e, 'Grizzly Bears', 0)); const eq = e.campo.map((i: number) => e.objs[i]).find((o: any) => o.n === 'Grizzly Bears' && pt(e, o)[0] === 7);
  ok(eq, 'Urso equipado'); joga(e, 'Doom Blade', (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === eq.id) : -1); ok(objN(e, 0, 'Kaldra Compleat') && e.objs[eq.id].zona === 'campo', 'sobreviveu ao Doom Blade');
  ok(M.temKw(e, objN(e, 0, 'Kaldra Compleat'), 'indestrutivel'), 'Kaldra indestrutível');
});

// ───────── Archmage's Charm: {U}{U}{U} instantâneo; escolha um: anular mágica alvo / jogador alvo compra duas / ganhar controle de permanente não-terreno alvo com VM ≤ 1.
const CHARM = "Archmage's Charm";
prova("Archmage's Charm", '{U}{U}{U}: com duas Ilhas não conjura; com três sim', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Island']], mao: [[0, CHARM], A] }); M.avancar(e); ok(!podeConjurar(e, CHARM), 'duas Ilhas não bastam');
  const f = cena({ campo: [...ILHAS], mao: [[0, CHARM], A] }); M.avancar(f); ok(podeConjurar(f, CHARM), 'três Ilhas bastam');
  const g = cena({ campo: [[0, 'Island'], [0, 'Island'], [0, 'Wastes']], mao: [[0, CHARM], A] }); M.avancar(g); ok(!podeConjurar(g, CHARM), 'incolor não paga {U}');
});
prova("Archmage's Charm", 'modo 1: anula a mágica alvo (Lightning Bolt na pilha vai ao cemitério e o alvo não leva dano)', () => {
  const e = cena({ campo: [...ILHAS, [0, 'Mountain']], mao: [[0, 'Lightning Bolt'], [0, CHARM], A] }); const v0 = vida(e, 1);
  lanca(e, 'Lightning Bolt', alvoJ(1)); ok(e.pilha.length >= 1, 'Bolt na pilha');
  conj(e, CHARM); resolveTudo(e, ou_(modo(0), (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Lightning Bolt') : -1));
  ok(cemit(e).includes('Lightning Bolt'), 'Bolt no cemitério'); ok(cemit(e).includes(CHARM), 'Charm no cemitério'); igual(vida(e, 1), v0, 'sem dano'); igual(nPilha(e), 0, 'pilha vazia');
});
prova("Archmage's Charm", 'modo 2: o jogador alvo compra duas (eu: +2 além de perder o Charm; o oponente também pode ser o alvo)', () => {
  const e = cena({ campo: [...ILHAS], mao: [[0, CHARM], A] }); const m0 = mao(e); joga(e, CHARM, ou_(modo(1), alvoJ(0)));
  igual(mao(e), m0 - 1 + 2, 'comprei duas'); igual(grim(e), 28, 'grimório 30 → 28');
  const f = cena({ campo: [...ILHAS], mao: [[0, CHARM], A] }); const o0 = mao(f, 1); joga(f, CHARM, ou_(modo(1), alvoJ(1))); igual(mao(f, 1), o0 + 2, 'o oponente comprou duas'); igual(grim(f, 1), 28);
});
prova("Archmage's Charm", 'modo 3: toma o controle de permanente não-terreno com VM ≤ 1 (Ornithopter VM 0 e Sol Ring VM 1 do oponente)', () => {
  const e = cena({ campo: [...ILHAS, [1, 'Ornithopter']], mao: [[0, CHARM], A] }); joga(e, CHARM, ou_(modo(2), alvoN(e, 'Ornithopter', 1)));
  igual(objN(e, 0, 'Ornithopter') ? 1 : 0, 1, 'Ornithopter agora meu'); ok(!e.campo.some((i: number) => e.objs[i].n === 'Ornithopter' && e.objs[i].ctrl === 1), 'não é mais dele');
  const f = cena({ campo: [...ILHAS, [1, 'Sol Ring']], mao: [[0, CHARM], A] }); joga(f, CHARM, ou_(modo(2), alvoN(f, 'Sol Ring', 1))); ok(objN(f, 0, 'Sol Ring'), 'Sol Ring (VM 1) também vale');
});
prova("Archmage's Charm", 'modo 3: VM 2 (Grizzly Bears), terreno (Island dele) e não-alvo não são alvos legais', () => {
  const e = cena({ campo: [...ILHAS, [1, 'Grizzly Bears'], [1, 'Island'], [1, 'Ornithopter'], [1, 'Sol Ring']], mao: [[0, CHARM], A] }); M.avancar(e); conj(e, CHARM);
  let ops: string[] = []; resolveTudo(e, (p: any) => { if (p.tipo === 'modo') return p.ops.findIndex((o: any) => o.m === 2); if (p.tipo === 'alvo') { ops = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Ornithopter'); } return -1; });
  ok(ops.includes('Ornithopter') && ops.includes('Sol Ring'), 'Ornithopter e Sol Ring legais: ' + ops); ok(!ops.includes('Grizzly Bears'), 'VM 2 ilegal'); ok(!ops.includes('Island'), 'terreno ilegal');
});
const opcaoBlitz = (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v?.blitz) : -1;
const opcaoNormal = (p: any) => p.tipo === 'opcao' ? Math.max(0, p.ops.findIndex((o: any) => !o.v?.blitz)) : -1;

// ───────── Jaxis, the Troublemaker: {3}{R} lendária Humano Guerreiro 2/3; {R},{T}, descartar uma carta: ficha cópia de OUTRA criatura minha alvo, com pressa e "ao morrer, compre"; sacrificada no próximo final; só como feitiço. Blitz {1}{R}.
const JX = 'Jaxis, the Troublemaker';
prova('Jaxis, the Troublemaker', '{3}{R} lendária Humano Guerreiro 2/3 vermelha; com 3 manas só o blitz cabe', () => {
  const e = cena({ campo: terrenos(4), mao: [[0, JX]] }); joga(e, JX, opcaoNormal); const o = objN(e, 0, JX); ok(o, 'entrou'); igual(pt(e, o), [2, 3]);
  ok(M.dadoDe(e, o).super.includes('Legendary') && M.dadoDe(e, o).sub.includes('Human') && M.dadoDe(e, o).sub.includes('Warrior')); igual(M.coresEntre(e, [o]), ['R']);
  const f = cena({ campo: terrenos(1), mao: [[0, JX]] }); M.avancar(f); ok(!podeConjurar(f, JX), '1 mana não basta nem para o blitz');
  const g = cena({ campo: terrenos(3), mao: [[0, JX], A] }); joga(g, JX); const b = objN(g, 0, JX); ok(b && kw(g, b, 'pressa'), 'com 3 manas só cabe o blitz: já entra com pressa'); passoFinal(g); ok(!objN(g, 0, JX), 'blitz: sacrificada no final');
});
prova('Jaxis, the Troublemaker', '{R},{T}, descartar: ficha cópia do Urso com pressa; descarta a carta paga; no final é sacrificada e eu compro uma', () => {
  const e = cena({ campo: [[0, JX, { obj: { doente: false } }], [0, 'Grizzly Bears'], [0, 'Mountain']], mao: [[0, 'Shock'], A] }); const c0 = cemit(e).length;
  M.avancar(e); ativa(e, JX); resolveTudo(e, ou_(alvoN(e, 'Grizzly Bears', 0), nomeOp(/Shock/)));
  const ursos = todos(e, 0, 'Grizzly Bears'); igual(ursos.length, 2, 'Urso + cópia'); const f = ursos.find((o: any) => o.ficha); ok(f, 'a cópia é ficha'); igual(pt(e, f), [2, 2]); ok(kw(e, f, 'pressa'), 'pressa');
  ok(objN(e, 0, JX).virada, 'Jaxis virou'); ok(cemit(e).includes('Shock') || cemit(e).includes('Ornithopter'), 'descartou uma carta'); igual(cemit(e).length, c0 + 1);
  const m0 = mao(e); passoFinal(e); igual(todos(e, 0, 'Grizzly Bears').length, 1, 'cópia sacrificada no final'); igual(mao(e), m0 + 1, 'comprei ao morrer');
});
prova('Jaxis, the Troublemaker', 'a cópia tem pressa de verdade: ataca no mesmo turno e dá 2 de dano', () => {
  const e = cena({ campo: [[0, JX, { obj: { doente: false } }], [0, 'Grizzly Bears', { obj: { doente: false } }], [0, 'Mountain']], mao: [[0, 'Shock'], A] }); M.avancar(e); ativa(e, JX); resolveTudo(e, ou_(alvoN(e, 'Grizzly Bears', 0)));
  const v0 = vida(e, 1); atacaTodos(e, [todos(e, 0, 'Grizzly Bears').find((o: any) => o.ficha)]); igual(vida(e, 1), v0 - 2);
});
prova('Jaxis, the Troublemaker', 'só outra criatura: sozinha (ou sem carta na mão, ou sem {R}) a habilidade não é oferecida; Jaxis não é alvo de si mesma', () => {
  const s = cena({ campo: [[0, JX, { obj: { doente: false } }], [0, 'Mountain']], mao: [[0, 'Shock'], A] }); M.avancar(s); ok(!s.perg.ops.some((o: any) => o.a === 'ativar' && s.objs[o.id].n === JX), 'sem outra criatura');
  const sm = cena({ campo: [[0, JX, { obj: { doente: false } }], [0, 'Grizzly Bears'], [0, 'Mountain']], mao: [] }); M.avancar(sm); ok(!sm.perg || !sm.perg.ops.some((o: any) => o.a === 'ativar' && sm.objs[o.id].n === JX), 'sem carta para descartar');
  const sr = cena({ campo: [[0, JX, { obj: { doente: false } }], [0, 'Grizzly Bears'], [0, 'Island']], mao: [[0, 'Shock'], A] }); M.avancar(sr); ok(!sr.perg.ops.some((o: any) => o.a === 'ativar' && sr.objs[o.id].n === JX), 'sem {R}');
  const e = cena({ campo: [[0, JX, { obj: { doente: false } }], [0, 'Grizzly Bears'], [0, 'Hill Giant'], [0, 'Mountain']], mao: [[0, 'Shock'], A] }); M.avancar(e); ativa(e, JX); const nomes = e.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n);
  ok(nomes.includes('Grizzly Bears') && nomes.includes('Hill Giant') && !nomes.includes(JX), 'alvos: ' + nomes);
});
prova('Jaxis, the Troublemaker', 'só como feitiço: com uma mágica na pilha (Lightning Bolt minha) a habilidade não é oferecida; Jaxis virada também não', () => {
  const e = cena({ campo: [[0, JX, { obj: { doente: false } }], [0, 'Grizzly Bears'], [0, 'Mountain'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt'], [0, 'Shock'], A] }); lanca(e, 'Lightning Bolt', alvoJ(1));
  ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === JX), 'com pilha: não');
  const f = cena({ campo: [[0, JX, { obj: { doente: false, virada: true } }], [0, 'Grizzly Bears'], [0, 'Mountain']], mao: [[0, 'Shock'], A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === JX), 'virada: não');
});
prova('Jaxis, the Troublemaker', 'blitz {1}{R} (opção com 5 manas): pressa, ao morrer compra, sacrificada no final e eu compro; sem blitz fica em campo', () => {
  const e = cena({ campo: terrenos(5), mao: [[0, JX]] }); let viu = false; M.avancar(e); conj(e, JX); resolveTudo(e, (p: any) => { const k = opcaoBlitz(p); if (k >= 0) viu = true; return k; });
  ok(viu, 'blitz oferecido'); const o = objN(e, 0, JX); ok(o, 'em campo'); ok(kw(e, o, 'pressa'), 'pressa'); const m0 = mao(e); passoFinal(e); ok(!objN(e, 0, JX), 'sacrificada no final'); igual(mao(e), m0 + 1, 'comprou'); ok(cemit(e).includes(JX));
  const g = cena({ campo: terrenos(5), mao: [[0, JX], A] }); joga(g, JX, opcaoNormal); ok(!kw(g, objN(g, 0, JX), 'pressa'), 'sem blitz: sem pressa'); passoFinal(g); ok(objN(g, 0, JX), 'sem blitz fica em campo');
});
const pega = (e: any, ...ns: string[]) => (p: any) => { if (p.tipo === 'acao' || p.tipo === 'modo') return -1; return p.ops.findIndex((o: any) => ns.includes(e.objs[o.id ?? o.o]?.n)); };
const ativaEquipa = (e: any, equip: string, alvo: string) => { M.avancar(e); ativa(e, equip); resolveTudo(e, alvoN(e, alvo, 0)); };

// ───────── Adaptive Omnitool: {2} artefato Equipamento; equipada ganha +1/+1 por artefato que EU controlo; ao atacar, olho as 6 do topo, posso revelar um artefato e pô-lo na mão, o resto vai ao fundo em ordem aleatória; equipar {3}.
const OT = 'Adaptive Omnitool';
prova('Adaptive Omnitool', '{2} Artefato Equipamento; equipar {3}: com só a Omnitool de artefato o Urso é 3/3', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Wastes')], mao: [[0, OT], A] }); joga(e, OT); const o = objN(e, 0, OT); ok(o && M.temTipo(e, o, 'Artifact') && M.dadoDe(e, o).sub.includes('Equipment'));
  const f = cena({ campo: [[0, OT], [0, 'Grizzly Bears'], ...terrenos(3, 0, 'Wastes')], mao: [A] }); ativaEquipa(f, OT, 'Grizzly Bears'); igual(pt(f, objN(f, 0, 'Grizzly Bears')), [3, 3], '2/2 + 1 artefato (ela mesma)');
  const g = cena({ campo: [[0, OT], [0, 'Grizzly Bears'], ...terrenos(2, 0, 'Wastes')], mao: [A] }); M.avancar(g); ok(!g.perg.ops.some((x: any) => x.a === 'ativar' && g.objs[x.id].n === OT), 'com 2 manas não equipa');
});
prova('Adaptive Omnitool', 'conta TODOS os meus artefatos (Sol Ring, Ornithopter, a própria) e só os meus: o artefato do oponente não conta; sem a Omnitool equipada volta a 2/2', () => {
  const e = cena({ campo: [[0, OT], [0, 'Grizzly Bears'], [0, 'Sol Ring'], [1, 'Mind Stone'], ...terrenos(3, 0, 'Wastes')], mao: [A] }); ativaEquipa(e, OT, 'Grizzly Bears');
  igual(pt(e, objN(e, 0, 'Grizzly Bears')), [4, 4], 'Omnitool + Sol Ring = 2 (o do oponente não conta)');
  e.por(0, 'Ornithopter'); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [5, 5], 'mais um artefato: +1/+1');
  M.mover(e, objN(e, 0, 'Sol Ring').id, 'cemiterio', {}); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [4, 4], 'perdeu um artefato: −1/−1');
});
prova('Adaptive Omnitool', 'equipando uma criatura artefato (Ornithopter 0/2) ela própria conta: 0/2 + 2 artefatos = 2/4', () => {
  const e = cena({ campo: [[0, OT], [0, 'Ornithopter'], ...terrenos(3, 0, 'Wastes')], mao: [] }); ativaEquipa(e, OT, 'Ornithopter'); igual(pt(e, objN(e, 0, 'Ornithopter')), [2, 4]);
});
prova('Adaptive Omnitool', 'ao atacar: olho as seis de cima, pego um artefato (o Sol Ring) para a mão e o resto vai ao fundo; grimório −1', () => {
  const e = cena({ campo: [[0, OT], [0, 'Grizzly Bears', { obj: { doente: false } }], ...terrenos(3, 0, 'Wastes')], mao: [A] }); ativaEquipa(e, OT, 'Grizzly Bears');
  noGrim(e, 'Mind Stone'); noGrim(e, 'Sol Ring'); noGrim(e, 'Island'); const g0 = grim(e), m0 = mao(e);
  atacaTodos(e, [objN(e, 0, 'Grizzly Bears')], pega(e, 'Sol Ring')); ok(naZona(e, 0, 'mao').includes('Sol Ring'), 'Sol Ring na mão'); igual(mao(e), m0 + 1); igual(grim(e), g0 - 1, 'só uma saiu do grimório');
  const g = e.jogs[0].zonas.grimorio.map((i: number) => e.objs[i].n); ok(g.slice(-2).includes('Mind Stone') || g.includes('Mind Stone'), 'Mind Stone foi para o fundo (continua no grimório)'); ok(g.indexOf('Island') >= 0 && g.indexOf('Island') > 3 && !g.slice(0, 3).includes('Island'), 'o resto foi ao fundo: ' + g.slice(0, 5));
});
prova('Adaptive Omnitool', 'é "pode": recusando não pega nada; sem artefato nas seis nada acontece', () => {
  const e = cena({ campo: [[0, OT], [0, 'Grizzly Bears', { obj: { doente: false } }], ...terrenos(3, 0, 'Wastes')], mao: [A] }); ativaEquipa(e, OT, 'Grizzly Bears'); noGrim(e, 'Sol Ring'); const m0 = mao(e), g0 = grim(e);
  let viu = ''; atacaTodos(e, [objN(e, 0, 'Grizzly Bears')], (p: any) => { if (p.tipo === 'acao' || p.tipo === 'modo' || p.tipo === 'atacar' || p.tipo === 'bloquear') return -1; viu += p.tipo + JSON.stringify(p.ops); return p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nao' || o.a === 'nenhum' || o.a === 'naoPegar'); });
  ok(viu, 'perguntou'); igual(mao(e), m0, 'recusei: mão igual'); ok(!naZona(e, 0, 'mao').includes('Sol Ring'), 'Sol Ring ficou' + viu); igual(grim(e), g0, 'grimório igual');
  const f = cena({ campo: [[0, OT], [0, 'Grizzly Bears', { obj: { doente: false } }], ...terrenos(3, 0, 'Wastes')], mao: [A] }); ativaEquipa(f, OT, 'Grizzly Bears'); const m1 = mao(f); atacaTodos(f, [objN(f, 0, 'Grizzly Bears')]); igual(mao(f), m1, 'só Wastes no topo: nada')
});

// ───────── Daxos, Blessed by the Sun: {W}{W} lendária Criatura Encantamento — Semideus; resistência = minha devoção ao branco; outra criatura minha entra ou morre: +1 de vida.
const DX = 'Daxos, Blessed by the Sun';
const W2 = [[0, 'Plains'], [0, 'Plains']];
prova('Daxos, Blessed by the Sun', '{W}{W} Semideus lendário, criatura E encantamento, branco; poder 2 e resistência = devoção ao branco (sozinho: 2/2)', () => {
  const e = cena({ campo: W2, mao: [[0, DX], A] }); joga(e, DX); const d = objN(e, 0, DX); ok(d, 'entrou');
  ok(M.temTipo(e, d, 'Creature') && M.temTipo(e, d, 'Enchantment') && M.dadoDe(e, d).sub.includes('Demigod') && M.dadoDe(e, d).super.includes('Legendary')); igual(M.coresEntre(e, [d]), ['W']); igual(pt(e, d), [2, 2], 'WW = devoção 2');
  const f = cena({ campo: [[0, 'Plains'], [0, 'Wastes']], mao: [[0, DX]] }); M.avancar(f); ok(!podeConjurar(f, DX), 'sem {W}{W}');
});
prova('Daxos, Blessed by the Sun', 'a resistência acompanha a devoção: White Knight ({W}{W}) soma 2 → 2/4; permanente do oponente e terreno não contam; saindo, volta a 2/2', () => {
  const e = cena({ campo: [[0, DX], [0, 'Plains'], [1, 'White Knight']], mao: [A] }); igual(pt(e, objN(e, 0, DX)), [2, 2], 'só o dele: o branco do oponente não conta');
  const k = e.por(0, 'White Knight'); igual(pt(e, objN(e, 0, DX)), [2, 4], 'devoção 4'); M.mover(e, k.id, 'cemiterio', {}); igual(pt(e, objN(e, 0, DX)), [2, 2], 'devoção volta a 2');
  const f = cena({ campo: [[0, DX], [0, 'Grizzly Bears'], [0, 'Wastes']], mao: [A] }); igual(pt(f, objN(f, 0, DX)), [2, 2], 'verde/incolor não contam');
});
prova('Daxos, Blessed by the Sun', 'outra criatura minha entra: +1 de vida cada (Grizzly conjurado; duas fichas do Dragon Fodder = +2); a do oponente não conta; ele mesmo entrando não dá vida', () => {
  const e = cena({ campo: [[0, DX], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Grizzly Bears'], A] }); const v0 = vida(e, 0); joga(e, 'Grizzly Bears'); igual(vida(e, 0), v0 + 1, 'Urso entrou');
  const f = cena({ campo: [[0, DX], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Dragon Fodder'], A] }); const w0 = vida(f, 0); joga(f, 'Dragon Fodder'); igual(vida(f, 0), w0 + 2, 'duas fichas');
  const g = cena({ campo: [[0, DX]], mao: [A] }); const x0 = vida(g, 0); g.por(1, 'Grizzly Bears'); segue(g); resolveTudo(g); igual(vida(g, 0), x0, 'criatura do oponente: sem vida');
  const h = cena({ campo: [...W2], mao: [[0, DX], A] }); const y0 = vida(h, 0); joga(h, DX); igual(vida(h, 0), y0, 'Daxos entrando não conta ("another")');
});
prova('Daxos, Blessed by the Sun', 'outra criatura minha morre: +1 (Shock no meu Urso); a morte do Daxos e a do oponente não dão vida', () => {
  const e = cena({ campo: [[0, DX], [0, 'Grizzly Bears'], [0, 'Mountain']], mao: [[0, 'Shock'], A] }); const v0 = vida(e, 0); joga(e, 'Shock', alvoN(e, 'Grizzly Bears', 0)); ok(!objN(e, 0, 'Grizzly Bears'), 'Urso morreu'); igual(vida(e, 0), v0 + 1);
  const f = cena({ campo: [[0, DX], [1, 'Grizzly Bears'], [0, 'Mountain']], mao: [[0, 'Shock'], A] }); const w0 = vida(f, 0); joga(f, 'Shock', alvoN(f, 'Grizzly Bears', 1)); ok(!objN(f, 1, 'Grizzly Bears'), 'o do oponente morreu'); igual(vida(f, 0), w0, 'sem vida');
  const g = cena({ campo: [[0, DX], [0, 'Mountain']], mao: [[0, 'Shock'], A] }); const x0 = vida(g, 0); joga(g, 'Shock', alvoN(g, DX, 0)); ok(!objN(g, 0, DX), 'Daxos morreu (2/2)'); igual(vida(g, 0), x0, 'Daxos morrendo: sem vida');
});

// ───────── Slither Blade: {U} Cobra Patife 1/2; não pode ser bloqueada.
prova('Slither Blade', '{U} Snake Rogue 1/2 azul; não pode ser bloqueada: o oponente nem recebe a opção de bloquear com o Muro', () => {
  const e = cena({ campo: [[0, 'Island'], [1, 'Wall of Omens']], mao: [[0, 'Slither Blade'], A] }); joga(e, 'Slither Blade'); const o = objN(e, 0, 'Slither Blade'); ok(o, 'entrou'); igual(pt(e, o), [1, 2]);
  ok(M.dadoDe(e, o).sub.includes('Snake') && M.dadoDe(e, o).sub.includes('Rogue')); igual(M.coresEntre(e, [o]), ['U']); o.doente = false; const v0 = vida(e, 1); let bloq = 0;
  atacaBloq(e, [o], (p: any) => { if (p.tipo === 'bloquear') { bloq += p.ops.filter((x: any) => x.a === 'bloquear' && x.atk === o.id).length; return Math.max(0, p.ops.findIndex((x: any) => x.a === 'bloquear')); } return -1; });
  igual(bloq, 0, 'nenhum bloqueio oferecido'); igual(vida(e, 1), v0 - 1, 'o dano passa'); ok(objN(e, 1, 'Wall of Omens'));
});
prova('Slither Blade', 'contraprova: uma criatura comum (Grizzly Bears) é bloqueável pelo mesmo Muro; sem {U} não conjura', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears', { obj: { doente: false } }], [1, 'Wall of Omens']], mao: [A] }); let bloq = 0;
  atacaBloq(e, [objN(e, 0, 'Grizzly Bears')], (p: any) => { if (p.tipo === 'bloquear') { bloq += p.ops.filter((x: any) => x.a === 'bloquear').length; return p.ops.findIndex((x: any) => x.a === 'pronto'); } return -1; }); ok(bloq >= 1, 'bloqueável');
  const f = cena({ campo: [[0, 'Mountain']], mao: [[0, 'Slither Blade']] }); M.avancar(f); ok(!podeConjurar(f, 'Slither Blade'), 'sem {U}');
});
/** o oponente (turno dele) conjura as mágicas da lista, uma depois da outra; devolve se cada uma foi anulada (foi ao cemitério sem efeito) */
const oponenteConjura = (e: any, nomes: string[], terreno: string, n: number, f: (p: any) => number) => {
  for (const nome of nomes) e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < n; i++) e.por(1, terreno); e.turno.ativo = 1; e.perg = null; M.avancar(e);
  for (const nome of nomes) {
    for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar');
    respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome); resolveTudo(e, f);
  }
};

// ───────── Jin-Gitaxias, Progress Tyrant: {5}{U}{U} lendária Phyrexian Praetor 5/5; eu conjuro artefato/instantâneo/feitiço: copia (1×/turno); oponente conjura um desses: anula (1×/turno).
const JG = 'Jin-Gitaxias, Progress Tyrant';
prova('Jin-Gitaxias, Progress Tyrant', '{5}{U}{U} Praetor lendária 5/5 azul; com 6 manas não conjura', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Wastes'), [0, 'Island'], [0, 'Island']], mao: [[0, JG], A] }); joga(e, JG); const o = objN(e, 0, JG); ok(o, 'entrou'); igual(pt(e, o), [5, 5]);
  ok(M.dadoDe(e, o).sub.includes('Praetor') && M.dadoDe(e, o).sub.includes('Phyrexian') && M.dadoDe(e, o).super.includes('Legendary')); igual(M.coresEntre(e, [o]), ['U']);
  const f = cena({ campo: [...terrenos(5, 0, 'Wastes'), [0, 'Island']], mao: [[0, JG]] }); M.avancar(f); ok(!podeConjurar(f, JG), '6 manas não bastam');
});
prova('Jin-Gitaxias, Progress Tyrant', 'minha mágica instantânea é copiada: Shock no oponente causa 2 + 2 = 4; a segunda do mesmo turno NÃO é copiada', () => {
  const e = cena({ campo: [[0, JG], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Shock'], [0, 'Shock'], A] }); const v0 = vida(e, 1);
  joga(e, 'Shock', ou_(alvoJ(1))); igual(vida(e, 1), v0 - 4, 'cópia dobra'); joga(e, 'Shock', alvoJ(1)); igual(vida(e, 1), v0 - 6, 'segunda: só 2 (uma vez por turno)');
});
prova('Jin-Gitaxias, Progress Tyrant', 'copia feitiço e artefato (a cópia de mágica permanente vira ficha): Sol Ring vira dois; Divination compra 2+2; criatura não é copiada', () => {
  const e = cena({ campo: [[0, JG], [0, 'Wastes']], mao: [[0, 'Sol Ring'], A] }); joga(e, 'Sol Ring'); igual(todos(e, 0, 'Sol Ring').length, 2, 'Sol Ring + cópia'); ok(todos(e, 0, 'Sol Ring').some((o: any) => o.ficha), 'a cópia é ficha');
  const f = cena({ campo: [[0, JG], [0, 'Island'], [0, 'Island'], [0, 'Wastes']], mao: [[0, 'Divination'], A] }); const m0 = mao(f); joga(f, 'Divination'); igual(mao(f), m0 - 1 + 4, 'Divination copiada: 4 cartas');
  const g = cena({ campo: [[0, JG], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Grizzly Bears'], A] }); joga(g, 'Grizzly Bears'); igual(todos(g, 0, 'Grizzly Bears').length, 1, 'criatura não é copiada');
});
prova('Jin-Gitaxias, Progress Tyrant', 'a mágica do oponente (instantânea/feitiço/artefato) é anulada: Lightning Bolt dele no meu rosto não causa dano; a segunda do turno passa; criatura dele não é anulada', () => {
  const e = cena({ campo: [[0, JG]], mao: [A] }); const v0 = vida(e, 0); oponenteConjura(e, ['Lightning Bolt', 'Lightning Bolt'], 'Mountain', 2, alvoJ(0)); igual(vida(e, 0), v0 - 3, 'só a segunda deu dano');
  ok(cemit(e, 1).filter((n: string) => n === 'Lightning Bolt').length === 2, 'as duas no cemitério dele');
  const f = cena({ campo: [[0, JG]], mao: [A] }); oponenteConjura(f, ['Grizzly Bears'], 'Forest', 2, (_p: any) => -1); ok(objN(f, 1, 'Grizzly Bears'), 'criatura dele resolve');
  const g = cena({ campo: [[0, JG]], mao: [A] }); oponenteConjura(g, ['Sol Ring'], 'Wastes', 1, (_p: any) => -1); ok(!objN(g, 1, 'Sol Ring'), 'artefato dele é anulado'); ok(cemit(g, 1).includes('Sol Ring'), 'Sol Ring no cemitério dele');
});

// ───────── Obscura Storefront: Terreno; ao entrar, sacrifique-a; quando o fizer, busque um Plains, Island ou Swamp básico, ponha virado no campo, embaralhe e ganhe 1 de vida.
const OS = 'Obscura Storefront';
const buscaN = (e: any, n: string) => (p: any) => p.tipo === 'buscar' || p.tipo === 'cavar' || p.tipo === 'escolherCarta' ? p.ops.findIndex((o: any) => e.objs[o.id]?.n === n) : -1;
prova('Obscura Storefront', 'jogada, é sacrificada na hora; busca um Swamp básico, entra virado, +1 de vida, grimório −1 (a loja não fica em campo)', () => {
  const e = cena({ mao: [[0, OS]] }); e.turno.feito = false; noGrim(e, 'Swamp'); const v0 = vida(e, 0), g0 = grim(e);
  jogaTerreno(e, OS, buscaN(e, 'Swamp')); ok(!noCampo(e, 0).includes(OS), 'sacrificada'); ok(cemit(e).includes(OS), 'no cemitério'); const s = objN(e, 0, 'Swamp'); ok(s, 'Swamp em campo'); igual(s.virada, true, 'entra virado');
  igual(vida(e, 0), v0 + 1, '+1 vida'); igual(grim(e), g0 - 1, 'grimório −1'); igual(todos(e, 0, 'Swamp').length, 1);
});
prova('Obscura Storefront', 'só Plains, Island ou Swamp: Mountain e Forest do grimório não são oferecidos; qualquer um dos três serve', () => {
  const e = cena({ mao: [[0, OS]] }); e.turno.feito = false; for (const n of ['Mountain', 'Forest', 'Plains', 'Island', 'Swamp']) noGrim(e, n); let ofertas: string[] = [];
  jogaTerreno(e, OS, (p: any) => { if (p.tipo === 'buscar' || p.tipo === 'cavar' || p.tipo === 'escolherCarta') { ofertas = p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n); return p.ops.findIndex((o: any) => e.objs[o.id]?.n === 'Island'); } return -1; });
  igual([...new Set(ofertas)].sort(), ['Island', 'Plains', 'Swamp']); ok(objN(e, 0, 'Island'), 'Island entrou');
  const f = cena({ mao: [[0, OS]] }); f.turno.feito = false; noGrim(f, 'Plains'); jogaTerreno(f, OS, buscaN(f, 'Plains')); ok(objN(f, 0, 'Plains') && objN(f, 0, 'Plains').virada, 'Plains virada');
});
prova('Obscura Storefront', 'sem básico elegível no grimório: ainda é sacrificada e eu ganho 1 de vida; é Terreno e conta como a terra do turno', () => {
  const e = cena({ mao: [[0, OS]] }); e.turno.feito = false; noGrim(e, 'Mountain'); const v0 = vida(e, 0); jogaTerreno(e, OS); ok(!noCampo(e, 0).includes(OS), 'sacrificada'); igual(vida(e, 0), v0 + 1, 'ganhou 1 mesmo sem achar'); ok(!noCampo(e, 0).includes('Mountain'));
  const f = cena({ mao: [[0, OS]] }); f.turno.feito = false; noGrim(f, 'Swamp'); igual(f.jogs[0].terrenos, 0); jogaTerreno(f, OS, buscaN(f, 'Swamp')); igual(f.jogs[0].terrenos, 1, 'contou como a jogada de terreno do turno');
});

// ───────── Charming Prince: {1}{W} Humano Nobre 2/2; ao entrar, escolha um: escrutar 2 / ganhar 3 de vida / exilar OUTRA criatura minha (que eu possuo) alvo e devolvê-la ao campo, sob meu controle, no começo do próximo final.
const CP = 'Charming Prince';
prova('Charming Prince', '{1}{W} Humano Nobre 2/2 branco', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Wastes']], mao: [[0, CP]] }); joga(e, CP, modo(1)); const o = objN(e, 0, CP); ok(o, 'entrou'); igual(pt(e, o), [2, 2]); ok(M.dadoDe(e, o).sub.includes('Human') && M.dadoDe(e, o).sub.includes('Noble')); igual(M.coresEntre(e, [o]), ['W']);
  const f = cena({ campo: [[0, 'Island'], [0, 'Wastes']], mao: [[0, CP]] }); M.avancar(f); ok(!podeConjurar(f, CP), 'sem {W}');
});
prova('Charming Prince', 'modo ganhar 3 de vida: +3 e nada é escrutado nem exilado', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Wastes'], [0, 'Grizzly Bears']], mao: [[0, CP]] }); const v0 = vida(e, 0), g0 = e.jogs[0].zonas.grimorio.map((i: number) => i).join(); const urso = objN(e, 0, 'Grizzly Bears').id;
  joga(e, CP, modo(1)); igual(vida(e, 0), v0 + 3); igual(objN(e, 0, 'Grizzly Bears').id, urso, 'Urso intocado'); igual(e.jogs[0].zonas.grimorio.map((i: number) => i).join(), g0, 'grimório intacto');
});
prova('Charming Prince', 'modo escrutar 2: duas perguntas de escrutar (topo/fundo) pelas duas de cima; as duas ao fundo troca o topo; as duas no topo não mexe; sem vida', () => {
  const nomes = (e: any) => e.jogs[0].zonas.grimorio.map((i: number) => e.objs[i].n);
  const e = cena({ campo: [[0, 'Plains'], [0, 'Wastes']], mao: [[0, CP]] }); noGrim(e, 'Island'); noGrim(e, 'Swamp'); const v0 = vida(e, 0); let perguntas = 0;
  joga(e, CP, (p: any) => { if (p.tipo === 'modo') return p.ops.findIndex((o: any) => o.m === 0); if (p.tipo === 'videncia') { perguntas++; return p.ops.findIndex((o: any) => o.a === 'fundo'); } return -1; });
  igual(perguntas, 2, 'duas cartas escrutadas'); igual(vida(e, 0), v0, 'sem vida'); igual(nomes(e).slice(0, 2).sort(), ['Island', 'Swamp'], 'foram ao fundo'); igual(nomes(e).slice(-2), ['Wastes', 'Wastes'], 'topo agora é Wastes'); igual(nomes(e).length, 32);
  const f = cena({ campo: [[0, 'Plains'], [0, 'Wastes']], mao: [[0, CP]] }); noGrim(f, 'Island'); noGrim(f, 'Swamp'); let n2 = 0;
  joga(f, CP, (p: any) => { if (p.tipo === 'modo') return p.ops.findIndex((o: any) => o.m === 0); if (p.tipo === 'videncia') { n2++; return p.ops.findIndex((o: any) => o.a === 'topo'); } return -1; }); igual(n2, 2); igual(nomes(f).slice(-2).sort(), ['Island', 'Swamp'], 'ficaram no topo');
});
prova('Charming Prince', 'modo exilar outra criatura minha: o Urso some e volta no começo do próximo final (não antes); Muro compra de novo ao voltar', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Wastes'], [0, 'Wall of Omens']], mao: [[0, CP], A] }); const m0 = mao(e);
  joga(e, CP, ou_(modo(2), alvoN(e, 'Wall of Omens', 0))); ok(!objN(e, 0, 'Wall of Omens'), 'saiu do campo'); ok(exilio(e).includes('Wall of Omens'), 'no exílio'); igual(mao(e), m0 - 1, 'ainda não voltou (só a conjuração do Príncipe saiu da mão)');
  passoFinal(e); ok(objN(e, 0, 'Wall of Omens'), 'voltou'); igual(mao(e), m0 - 1 + 1, 'gatilho do Muro: comprou'); ok(!exilio(e).includes('Wall of Omens'));
});
prova('Charming Prince', 'o modo de exilar é "outra" e "que eu possuo": sem outra criatura minha só 2 modos são oferecidos; com duas minhas e uma do oponente os alvos são só as minhas (nem ele mesmo)', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Wastes'], [1, 'Grizzly Bears']], mao: [[0, CP], A] }); M.avancar(e); conj(e, CP); let modos: number[] = [];
  resolveTudo(e, (p: any) => { if (p.tipo === 'modo') { modos = p.ops.map((o: any) => o.m); return p.ops.findIndex((o: any) => o.m === 1); } return -1; }); igual(modos, [0, 1], 'sem o terceiro modo'); ok(objN(e, 1, 'Grizzly Bears'), 'a do oponente não foi mexida');
  const f = cena({ campo: [[0, 'Plains'], [0, 'Wastes'], [1, 'Grizzly Bears'], [0, 'Hill Giant'], [0, 'Wall of Omens']], mao: [[0, CP], A] }); M.avancar(f); conj(f, CP); let alvos: string[] = [];
  resolveTudo(f, (p: any) => { if (p.tipo === 'modo') return p.ops.findIndex((o: any) => o.m === 2); if (p.tipo === 'alvo') { alvos = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => f.objs[o.o].n); return p.ops.findIndex((o: any) => o.o !== undefined && f.objs[o.o].n === 'Hill Giant'); } return -1; });
  igual(alvos.sort(), ['Hill Giant', 'Wall of Omens'], 'alvos legais'); ok(exilio(f).includes('Hill Giant'), 'o Gigante foi exilado');
});

// ───────── Gala Greeters: {1}{G} Elfo Druida 1/1(?); aliança — quando outra criatura minha entra, escolha um que não foi escolhido neste turno: marcador +1/+1 / Tesouro virado / ganhar 2 de vida.
const GG = 'Gala Greeters';
const modosGG = (ms: number[]) => { let i = 0; return (p: any) => { if (p.tipo !== 'modo') return -1; const q = ms[i++]; return p.ops.findIndex((o: any) => o.m === q); }; };
const tesouros = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && o.n === 'Treasure');
prova('Gala Greeters', '{1}{G} Elfo Druida 1/1 verde; sem {G} não conjura', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Wastes']], mao: [[0, GG]] }); joga(e, GG); const o = objN(e, 0, GG); ok(o, 'entrou'); igual(pt(e, o), [1, 1]); ok(M.dadoDe(e, o).sub.includes('Elf') && M.dadoDe(e, o).sub.includes('Druid')); igual(M.coresEntre(e, [o]), ['G']);
  const f = cena({ campo: [[0, 'Island'], [0, 'Wastes']], mao: [[0, GG]] }); M.avancar(f); ok(!podeConjurar(f, GG), 'sem {G}');
});
prova('Gala Greeters', 'cada modo isolado: marcador +1/+1 nela; Tesouro entra VIRADO; 2 de vida — e nada do que não foi escolhido', () => {
  for (const [m, marc, tes, vd] of [[0, 1, 0, 0], [1, 0, 1, 0], [2, 0, 0, 2]] as const) {
    const e = cena({ campo: [[0, GG], [0, 'Wastes']], mao: [[0, 'Ornithopter']] }); const v0 = vida(e, 0); joga(e, 'Ornithopter', modosGG([m]));
    igual(mais1(objN(e, 0, GG)), marc, 'marcadores modo ' + m); igual(tesouros(e).length, tes, 'tesouros modo ' + m); igual(vida(e, 0), v0 + vd, 'vida modo ' + m); if (tes) ok(tesouros(e)[0].virada, 'Tesouro virado');
  }
});
prova('Gala Greeters', 'um modo diferente por criatura no turno: Dragon Fodder (duas fichas) → dois modos distintos; a terceira criatura pega o último; a quarta não escolhe nada', () => {
  const e = cena({ campo: [[0, GG], [0, 'Mountain'], [0, 'Mountain'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Dragon Fodder'], [0, 'Ornithopter'], [0, 'Ornithopter']] }); const v0 = vida(e, 0); const vistos: number[][] = [];
  joga(e, 'Dragon Fodder', (p: any) => { if (p.tipo === 'modo') { vistos.push(p.ops.map((o: any) => o.m)); return 0; } return -1; });
  igual(vistos[0], [0, 1, 2], 'primeiro: três opções'); igual(vistos[1], [1, 2], 'segundo: o 0 já foi escolhido neste turno'); igual(mais1(objN(e, 0, GG)), 1, 'marcador do 1º'); igual(tesouros(e).length, 1, 'Tesouro do 2º');
  joga(e, 'Ornithopter', (p: any) => { if (p.tipo === 'modo') { vistos.push(p.ops.map((o: any) => o.m)); return 0; } return -1; }); igual(vida(e, 0), v0 + 2, 'o 3º só podia ser vida'); igual(vistos.length >= 2, true);
  const m1 = mais1(objN(e, 0, GG)), t1 = tesouros(e).length; joga(e, 'Ornithopter'); igual(mais1(objN(e, 0, GG)), m1, '4ª: sem marcador'); igual(tesouros(e).length, t1, '4ª: sem Tesouro'); igual(vida(e, 0), v0 + 2, '4ª: sem vida');
});
prova('Gala Greeters', 'no turno seguinte os modos voltam; criatura do oponente entrando e a própria Greeters entrando não disparam', () => {
  const e = cena({ campo: [[0, GG]], mao: [A] }); const v0 = vida(e, 0); e.por(1, 'Grizzly Bears'); segue(e); resolveTudo(e); igual(vida(e, 0), v0); igual(mais1(objN(e, 0, GG)), 0); igual(tesouros(e).length, 0, 'criatura do oponente não conta');
  const f = cena({ campo: [[0, 'Forest'], [0, 'Wastes']], mao: [[0, GG], A] }); joga(f, GG, modosGG([2])); igual(vida(f, 0), 40, 'ela mesma entrando: nada');
  const g = cena({ campo: [[0, GG], [0, 'Wastes']], mao: [[0, 'Ornithopter'], A] }); joga(g, 'Ornithopter', modosGG([0])); igual(mais1(objN(g, 0, GG)), 1); passoFinal(g); meuProx(g, 'principal1');
  naMaoDe(g, 'Ornithopter'); let ms: number[] = []; joga(g, 'Ornithopter', (p: any) => { if (p.tipo === 'modo') { ms = p.ops.map((o: any) => o.m); return 1; } return -1; }); igual(ms, [0, 1, 2], 'no turno novo as três voltaram');
});
const naMaoDe = (e: any, n: string) => e.por(0, n, { zona: 'mao' });
const ativaK = (e: any, n: string, k: number) => { if (!e.perg) M.avancar(e); const i = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === n && o.k === k); ok(i >= 0, `habilidade ${k} de ${n} não oferecida: ` + JSON.stringify(e.perg.ops).slice(0, 300)); const { passo, n: t } = e.turno; M.responder(e, i, (x: any) => x.turno.passo !== passo || x.turno.n !== t); };
const ofereceK = (e: any, n: string, k: number) => !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n && o.k === k);
/** na pilha: o alvo que é a mágica/habilidade (não um objeto do campo) */
const alvoPilha = (e: any, n?: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].zona === 'pilha' && (!n || e.objs[o.o].n === n)) : -1;

// ───────── Lithoform Engine: {4} artefato lendário; {2},{T}: copia habilidade ativada/disparada minha; {3},{T}: copia instantâneo/feitiço meu; {4},{T}: copia mágica de permanente minha (a cópia vira ficha). Novos alvos opcionais.
const LE = 'Lithoform Engine';
prova('Lithoform Engine', '{4} Artefato lendário; 3 manas não bastam', () => {
  const e = cena({ campo: terrenos(4, 0, 'Wastes'), mao: [[0, LE], A] }); joga(e, LE); const o = objN(e, 0, LE); ok(o && M.temTipo(e, o, 'Artifact') && M.dadoDe(e, o).super.includes('Legendary')); igual(M.coresEntre(e, [o]), []);
  const f = cena({ campo: terrenos(3, 0, 'Wastes'), mao: [[0, LE]] }); M.avancar(f); ok(!podeConjurar(f, LE));
});
prova('Lithoform Engine', 'habilidade 1 {2},{T}: copia minha habilidade ativada (Prodigal Pyromancer: 1 de dano vira 2); gasta {2} e vira o Engine', () => {
  const e = cena({ campo: [[0, LE], [0, 'Prodigal Pyromancer', { obj: { doente: false } }], ...terrenos(2, 0, 'Wastes')], mao: [A] }); const v0 = vida(e, 1); M.avancar(e); ativa(e, 'Prodigal Pyromancer'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1, );
  igual(vida(e, 1), v0 - 1, 'sem o Engine: 1 de dano');
  const f = cena({ campo: [[0, LE], [0, 'Prodigal Pyromancer', { obj: { doente: false } }], ...terrenos(2, 0, 'Wastes'), [1, 'Plains']], mao: [A] }); const w0 = vida(f, 1);
  M.avancar(f); ativa(f, 'Prodigal Pyromancer'); let k = 0; for (; f.perg && k < 6; k++) { const p = f.perg; if (p.tipo === 'alvo') { M.responder(f, p.ops.findIndex((o: any) => o.jog === 1), (x: any) => !!x.perg && x.perg.tipo === 'acao'); continue; } break; }
  ok(f.pilha.length >= 1, 'habilidade na pilha: ' + tipos(f)); ativaK(f, LE, 0); resolveTudo(f, ou_(alvoPilha(f), (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1));
  igual(vida(f, 1), w0 - 2, 'original + cópia'); ok(objN(f, 0, LE).virada, 'Engine virado'); igual(f.pilha.length, 0);
});
prova('Lithoform Engine', 'habilidade 2 {3},{T}: copia minha mágica instantânea/feitiço (Shock com 2 vira 4); a de permanente não vale; habilidade 3 não vale para Shock', () => {
  const e = cena({ campo: [[0, LE], ...terrenos(4, 0, 'Wastes'), [0, 'Mountain']], mao: [[0, 'Shock'], A] }); const v0 = vida(e, 1); lanca(e, 'Shock', alvoJ(1)); ok(ofereceK(e, LE, 1), 'cópia de instantâneo oferecida'); ok(!ofereceK(e, LE, 2), '{4} não: Shock não é permanente');
  ativaK(e, LE, 1); resolveTudo(e, ou_(alvoPilha(e, 'Shock'), alvoJ(1))); igual(vida(e, 1), v0 - 4, 'Shock + cópia'); ok(objN(e, 0, LE).virada);
  const f = cena({ campo: [[0, LE], ...terrenos(5, 0, 'Wastes'), [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Grizzly Bears'], [0, 'Giant Growth'], A] }); lanca(f, 'Grizzly Bears'); ok(!ofereceK(f, LE, 1), 'Urso (permanente) não é alvo do {3}'); ok(ofereceK(f, LE, 2), 'mas é do {4}');
});
prova('Lithoform Engine', 'habilidade 3 {4},{T}: copia minha mágica de permanente: dois Ursos, a cópia é ficha; criatura copiada pelo Engine entra pela cópia da mágica', () => {
  const e = cena({ campo: [[0, LE], ...terrenos(4, 0, 'Wastes'), [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Grizzly Bears'], [0, 'Giant Growth'], A] }); lanca(e, 'Grizzly Bears'); ok(ofereceK(e, LE, 2), 'cópia de permanente oferecida');
  ativaK(e, LE, 2); resolveTudo(e, ou_(alvoPilha(e, 'Grizzly Bears'))); const ursos = todos(e, 0, 'Grizzly Bears'); igual(ursos.length, 2, 'dois Ursos'); ok(ursos.some((o: any) => o.ficha) && ursos.some((o: any) => !o.ficha), 'uma cópia ficha'); ok(objN(e, 0, LE).virada);
});
prova('Lithoform Engine', 'só o que eu controlo: com o Bolt do oponente na pilha nenhuma das três habilidades é oferecida (mesmo pagável)', () => {
  const e = cena({ campo: [[0, LE], ...terrenos(5, 0, 'Wastes'), [0, 'Mountain']], mao: [[0, 'Shock'], A] }); e.por(1, 'Lightning Bolt', { zona: 'mao' }); e.por(1, 'Mountain'); e.turno.ativo = 1; e.perg = null; M.avancar(e);
  for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Lightning Bolt');
  M.responder(e, e.perg.ops.findIndex((o: any) => o.jog === 0));
  ok(e.pilha.length >= 1, 'Bolt dele na pilha'); ok(e.perg && e.perg.j === 0, 'eu tenho a prioridade: ' + tipos(e)); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Shock'), 'posso responder com Shock');
  for (const k of [0, 1, 2]) ok(!ofereceK(e, LE, k), 'habilidade ' + k + ' não vale para a mágica dele');
});
prova('Lithoform Engine', 'habilidade 1 também copia habilidade DISPARADA minha: o Muro de Omens entra, o gatilho de compra fica na pilha e, copiado, compro duas', () => {
  const e = cena({ campo: [[0, LE], [0, 'Plains'], [0, 'Wastes'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Wall of Omens'], A] }); const m0 = mao(e); M.avancar(e); conj(e, 'Wall of Omens');
  for (let g = 0; e.perg && e.perg.tipo !== 'acao' && g < 10; g++) M.responder(e, M.agenteBasico()(e, e.perg));
  for (let g = 0; e.perg && !ofereceK(e, LE, 0) && e.pilha.length && g < 4; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'));
  ok(ofereceK(e, LE, 0), 'gatilho na pilha e habilidade oferecida: ' + tipos(e)); ativaK(e, LE, 0); resolveTudo(e, ou_(alvoPilha(e)));
  igual(mao(e), m0 - 1 + 2, 'comprou duas');
});

/** anda até o turno `n` (ou depois) do jogador `ativo` no passo, deixando o agente básico responder */
const vaiPara = (e: any, ativo: number, passo: string, n = 0) => { const pr = (x: any) => x.turno.ativo === ativo && x.turno.passo === passo && x.turno.n >= n; for (let g = 0; !pr(e) && !e.fim; g++) { if (g > 600) throw new Error('não chegou'); if (!e.perg) { M.avancar(e, pr); continue; } const p = e.perg; if (p.tipo === 'acao') { M.responder(e, p.ops.findIndex((o: any) => o.a === 'passar'), pr); continue; } M.responder(e, M.agenteBasico()(e, p), pr); } };
// ───────── Vorinclex, Voice of Hunger: {6}{G}{G} lendária Phyrexian Praetor 7/6 atropelar; ao virar terreno meu por mana, adiciona UMA mana a mais de qualquer tipo que o terreno produziu; terreno do oponente virado por mana não desvira no próximo desvirar dele.
const VX = 'Vorinclex, Voice of Hunger';
prova('Vorinclex, Voice of Hunger', '{6}{G}{G} Praetor lendária 7/6 verde com atropelar; com 7 manas não conjura', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Wastes'), [0, 'Forest'], [0, 'Forest']], mao: [[0, VX], A] }); joga(e, VX); const o = objN(e, 0, VX); ok(o, 'entrou'); igual(pt(e, o), [7, 6]); ok(kw(e, o, 'atropelar'));
  ok(M.dadoDe(e, o).sub.includes('Praetor') && M.dadoDe(e, o).sub.includes('Phyrexian') && M.dadoDe(e, o).super.includes('Legendary')); igual(M.coresEntre(e, [o]), ['G']);
  const f = cena({ campo: [...terrenos(6, 0, 'Wastes'), [0, 'Forest']], mao: [[0, VX]] }); M.avancar(f); ok(!podeConjurar(f, VX), '7 manas não bastam');
});
prova('Vorinclex, Voice of Hunger', 'terreno meu rende o dobro do que produz: com duas Montanhas pago o Hill Giant {3}{R}; sem o Vorinclex não; Wastes dá {C}{C}', () => {
  const e = cena({ campo: [[0, VX], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Hill Giant'], A] }); ok(podeConjurar(e, 'Hill Giant'), '2 Montanhas = 4 manas'); joga(e, 'Hill Giant'); ok(objN(e, 0, 'Hill Giant'));
  const f = cena({ campo: [[0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Hill Giant'], A] }); ok(!podeConjurar(f, 'Hill Giant'), 'sem ele: só 2 manas');
  const g = cena({ campo: [[0, VX], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Hill Giant'], A] }); ok(!podeConjurar(g, 'Hill Giant'), 'sem {R}: o dobro é do mesmo tipo (incolor)');
  const h = cena({ campo: [[0, VX], [0, 'Wastes'], [0, 'Mountain']], mao: [[0, 'Hill Giant'], A] }); ok(podeConjurar(h, 'Hill Giant'), 'Wastes (2) + Montanha (2)');
});
prova('Vorinclex, Voice of Hunger', 'só terreno: Sol Ring (não-terreno) continua dando só {C}{C} (com o Vorinclex + Sol Ring + 1 Montanha = 4, não 5); o dobro vale de um terreno que produz uma cor escolhida', () => {
  const e = cena({ campo: [[0, VX], [0, 'Sol Ring']], mao: [[0, 'Hill Giant'], A] }); ok(!podeConjurar(e, 'Hill Giant'), 'Sol Ring sozinho: 2 e sem {R}');
  const f = cena({ campo: [[0, VX], [0, 'Sol Ring'], [0, 'Mountain']], mao: [[0, 'Hill Giant'], A] }); ok(podeConjurar(f, 'Hill Giant'), '2 do anel + 2 da Montanha');
  const g = cena({ campo: [[0, VX], [0, 'Sol Ring'], [0, 'Wastes']], mao: [[0, 'Hill Giant'], A] }); ok(!podeConjurar(g, 'Hill Giant'), 'sem vermelho: não');
  const h = cena({ campo: [[0, VX], [0, 'Sol Ring'], [0, 'Sol Ring'], [0, 'Swamp']], mao: [[0, 'Vampire Nighthawk'], A] }); ok(podeConjurar(h, 'Vampire Nighthawk'), 'Sol×2 (4) + Pântano (2) = 6 ≥ 3');
});
prova('Vorinclex, Voice of Hunger', 'a mana a mais vem de verdade na reserva: Montanha virada dá {R}{R}; conjurar Shock com uma só Montanha e sobra {R} para outra Shock', () => {
  const e = cena({ campo: [[0, VX], [0, 'Mountain']], mao: [[0, 'Shock'], [0, 'Shock'], A] }); const v0 = vida(e, 1); joga(e, 'Shock', alvoJ(1)); igual(vida(e, 1), v0 - 2); ok(objN(e, 0, 'Mountain').virada, 'Montanha virada');
  joga(e, 'Shock', alvoJ(1)); igual(vida(e, 1), v0 - 4, 'a segunda Shock saiu com a mana extra');
});
prova('Vorinclex, Voice of Hunger', 'terreno do OPONENTE virado por mana não desvira no próximo desvirar dele (Bolt tapa a Montanha); virado sem ser por mana desvira normal', () => {
  const e = cena({ campo: [[0, VX]], mao: [A] }); oponenteConjura(e, ['Lightning Bolt'], 'Mountain', 1, alvoJ(0)); const n0 = e.turno.n; ok(objN(e, 1, 'Mountain').virada, 'Montanha dele virada pelo Bolt');
  vaiPara(e, 1, 'principal1', n0 + 2); ok(e.turno.n >= n0 + 2, 'turno dele seguinte'); ok(objN(e, 1, 'Mountain').virada, 'continua virada: não desvirou');
  vaiPara(e, 1, 'principal1', n0 + 4); ok(!objN(e, 1, 'Mountain').virada, 'só um desvirar é pulado: no seguinte desvirou');
  const f = cena({ campo: [[0, VX], [1, 'Mountain', { virada: true }]], mao: [A] }); const m0 = f.turno.n; vaiPara(f, 1, 'principal1', m0 + 1); ok(!objN(f, 1, 'Mountain').virada, 'virada sem ser por mana desvira normal');
});
prova('Vorinclex, Voice of Hunger', 'o terreno meu virado por mana desvira normalmente (a trava é só do oponente); sem o Vorinclex o terreno do oponente desvira', () => {
  const e = cena({ campo: [[0, VX], [0, 'Mountain']], mao: [[0, 'Shock'], A] }); joga(e, 'Shock', alvoJ(1)); ok(objN(e, 0, 'Mountain').virada); const n0 = e.turno.n; vaiPara(e, 0, 'principal1', n0 + 2); ok(!objN(e, 0, 'Mountain').virada, 'meu terreno desvirou');
  const f = cena({ campo: [], mao: [A] }); oponenteConjura(f, ['Lightning Bolt'], 'Mountain', 1, alvoJ(0)); ok(objN(f, 1, 'Mountain').virada); const m0 = f.turno.n; vaiPara(f, 1, 'principal1', m0 + 2); ok(!objN(f, 1, 'Mountain').virada, 'sem Vorinclex desvira');
});

// ───────── Mana Leak: {1}{U} instantâneo; anule a mágica alvo, a menos que o controlador dela pague {3}.
const ML = 'Mana Leak';
/** o oponente conjura `nome` no turno dele e eu fico com a prioridade com a mágica na pilha */
const eleConjura = (e: any, nome: string, terreno: string, n: number, alvo: (p: any) => number) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < n; i++) e.por(1, terreno); e.turno.ativo = 1; e.perg = null; M.avancar(e);
  for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome);
  for (let g = 0; e.perg && e.perg.tipo !== 'acao' && g < 6; g++) M.responder(e, Math.max(0, alvo(e.perg)));
  ok(e.perg && e.perg.j === 0 && e.pilha.length >= 1, 'prioridade minha com a mágica dele na pilha: ' + tipos(e));
};
prova('Mana Leak', '{1}{U}: precisa de uma mágica alvo (sem nada na pilha não é conjurável); com o Bolt dele na pilha: Ilha + Wastes bastam, 1 mana ou sem {U} não', () => {
  const s0 = cena({ campo: [[0, 'Island'], [0, 'Island']], mao: [[0, ML], A] }); M.avancar(s0); ok(!podeConjurar(s0, ML), 'sem mágica na pilha: nenhum alvo');
  const e = cena({ campo: [[0, 'Island']], mao: [[0, ML], [0, 'Thought Scour'], A] }); eleConjura(e, 'Lightning Bolt', 'Mountain', 1, alvoJ(0)); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Thought Scour'), 'controle: posso responder com outra'); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === ML), '1 mana não basta');
  const f = cena({ campo: [[0, 'Mountain'], [0, 'Mountain']], mao: [[0, ML], [0, 'Shock'], A] }); eleConjura(f, 'Lightning Bolt', 'Mountain', 1, alvoJ(0)); ok(f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === 'Shock'), 'controle'); ok(!f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === ML), 'sem {U}');
  const g = cena({ campo: [[0, 'Island'], [0, 'Wastes']], mao: [[0, ML], A] }); eleConjura(g, 'Lightning Bolt', 'Mountain', 1, alvoJ(0)); ok(g.perg.ops.some((o: any) => o.a === 'conjurar' && g.objs[o.id].n === ML), 'Ilha + Wastes bastam');
});
prova('Mana Leak', 'sem 3 manas sobrando o oponente não paga: o Bolt dele é anulado (cemitério dele) e eu não levo dano', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Island']], mao: [[0, ML], A] }); const v0 = vida(e, 0); eleConjura(e, 'Lightning Bolt', 'Mountain', 3, alvoJ(0)); 
  conj(e, ML); resolveTudo(e, ou_(alvoPilha(e, 'Lightning Bolt'), paga(false))); igual(vida(e, 0), v0, 'sem dano'); ok(cemit(e, 1).includes('Lightning Bolt'), 'Bolt no cemitério dele'); ok(cemit(e).includes(ML)); igual(e.pilha.length, 0);
});
prova('Mana Leak', 'com 3 manas sobrando ele PODE pagar {3} e a mágica resolve (Bolt: −3 de vida meu; as 3 Montanhas ficam viradas); se recusar, é anulada', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Island']], mao: [[0, ML], A] }); const v0 = vida(e, 0); eleConjura(e, 'Lightning Bolt', 'Mountain', 4, alvoJ(0)); let pergunta = '';
  conj(e, ML); resolveTudo(e, ou_(alvoPilha(e, 'Lightning Bolt'), (p: any) => { if (p.tipo.startsWith('aMenosQue')) { pergunta = p.tipo; return paga(true)(p); } return -1; }));
  ok(pergunta, 'o oponente foi perguntado se paga'); igual(vida(e, 0), v0 - 3, 'o Bolt resolveu'); igual(e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 1 && o.n === 'Mountain' && o.virada).length, 4, 'as 4 viradas (1 do Bolt + 3 do Leak)');
  const f = cena({ campo: [[0, 'Island'], [0, 'Island']], mao: [[0, ML], A] }); const w0 = vida(f, 0); eleConjura(f, 'Lightning Bolt', 'Mountain', 4, alvoJ(0)); conj(f, ML);
  resolveTudo(f, ou_(alvoPilha(f, 'Lightning Bolt'), paga(false))); igual(vida(f, 0), w0, 'recusou: anulada'); ok(cemit(f, 1).includes('Lightning Bolt'));
});
prova('Mana Leak', 'com apenas 2 sobrando (não dá {3}) a anulação é certa mesmo que ele "queira" pagar', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Island']], mao: [[0, ML], A] }); const v0 = vida(e, 0); eleConjura(e, 'Lightning Bolt', 'Mountain', 3, alvoJ(0)); conj(e, ML); resolveTudo(e, ou_(alvoPilha(e, 'Lightning Bolt'), paga(true))); igual(vida(e, 0), v0, 'não conseguiu pagar: anulada'); ok(cemit(e, 1).includes('Lightning Bolt'));
});
prova('Mana Leak', 'minha própria mágica também é alvo válido ("mágica alvo"): anulo meu Shock na pilha (sem o pagamento pelo dono, que eu não tenho 3 sobrando)', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Island'], [0, 'Mountain']], mao: [[0, 'Shock'], [0, ML], A] }); const v0 = vida(e, 1); lanca(e, 'Shock', alvoJ(1)); conj(e, ML); resolveTudo(e, ou_(alvoPilha(e, 'Shock'), paga(false))); igual(vida(e, 1), v0, 'Shock anulada'); ok(cemit(e).includes('Shock'));
});

// ───────── Thermo-Alquimista: {1}{R} Humano Xamã 0/3 defensor; {T}: 1 de dano a cada oponente; ao conjurar instantâneo/feitiço, desvira.
const TA = 'Thermo-Alchemist';
prova('Thermo-Alchemist', '{1}{R} Humano Xamã 0/3 vermelho com defensor: não ataca', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Wastes']], mao: [[0, TA], A] }); joga(e, TA); const o = objN(e, 0, TA); ok(o, 'entrou'); igual(pt(e, o), [0, 3]); ok(kw(e, o, 'defensor')); ok(M.dadoDe(e, o).sub.includes('Human') && M.dadoDe(e, o).sub.includes('Shaman')); igual(M.coresEntre(e, [o]), ['R']);
  const f = cena({ campo: [[0, TA, { obj: { doente: false } }], [0, 'Grizzly Bears', { obj: { doente: false } }]], mao: [A] }); ate(f, 'atacar'); ok(f.perg.ops.some((x: any) => x.a === 'atacar' && f.objs[x.id].n === 'Grizzly Bears'), 'o Urso ataca'); ok(!f.perg.ops.some((x: any) => x.a === 'atacar' && f.objs[x.id].n === TA), 'defensor não ataca');
  const g = cena({ campo: [[0, 'Island'], [0, 'Wastes']], mao: [[0, TA]] }); M.avancar(g); ok(!podeConjurar(g, TA), 'sem {R}');
});
prova('Thermo-Alchemist', '{T}: 1 de dano a cada oponente (3 jogadores: os dois perdem 1; eu não); enjoada não vira', () => {
  const e = cena({ campo: [[0, TA, { obj: { doente: false } }]], mao: [A] }); const v0 = vida(e, 1); M.avancar(e); ativa(e, TA); resolveTudo(e); igual(vida(e, 1), v0 - 1); igual(vida(e, 0), 40, 'eu não'); ok(objN(e, 0, TA).virada);
  const f = cena({ jogs: 3, campo: [[0, TA, { obj: { doente: false } }]], mao: [A] }); M.avancar(f); ativa(f, TA); resolveTudo(f); igual([vida(f, 0), vida(f, 1), vida(f, 2)], [40, 39, 39], 'cada oponente');
  const g = cena({ campo: [[0, TA, { obj: { doente: true } }]], mao: [A] }); M.avancar(g); ok(!g.perg.ops.some((x: any) => x.a === 'ativar' && g.objs[x.id].n === TA), 'enjoada: sem {T}');
});
prova('Thermo-Alchemist', 'ao conjurar instantâneo (Shock) ou feitiço (Divination) ela desvira e eu ping de novo; criatura e artefato não desviram; dura uma vez por mágica', () => {
  const e = cena({ campo: [[0, TA, { obj: { doente: false } }], [0, 'Mountain']], mao: [[0, 'Shock'], A] }); const v0 = vida(e, 1); M.avancar(e); ativa(e, TA); resolveTudo(e); ok(objN(e, 0, TA).virada); joga(e, 'Shock', alvoJ(1));
  ok(!objN(e, 0, TA).virada, 'desvirou ao conjurar Shock'); M.avancar(e); ativa(e, TA); resolveTudo(e); igual(vida(e, 1), v0 - 1 - 2 - 1, 'ping + Shock + ping');
  const f = cena({ campo: [[0, TA, { obj: { doente: false } }], [0, 'Island'], [0, 'Island'], [0, 'Wastes']], mao: [[0, 'Divination'], A] }); M.avancar(f); ativa(f, TA); resolveTudo(f); joga(f, 'Divination'); ok(!objN(f, 0, TA).virada, 'feitiço também');
  const g = cena({ campo: [[0, TA, { obj: { doente: false } }], [0, 'Forest'], [0, 'Forest'], [0, 'Wastes']], mao: [[0, 'Grizzly Bears'], [0, 'Sol Ring'], A] }); M.avancar(g); ativa(g, TA); resolveTudo(g); joga(g, 'Grizzly Bears'); ok(objN(g, 0, TA).virada, 'criatura: continua virada'); joga(g, 'Sol Ring'); ok(objN(g, 0, TA).virada, 'artefato: continua virada');
});
prova('Thermo-Alchemist', 'só quando EU conjuro: instantâneo do oponente (Bolt dele) não desvira a minha', () => {
  const e = cena({ campo: [[0, TA, { obj: { doente: false } }]], mao: [A] }); M.avancar(e); ativa(e, TA); resolveTudo(e); ok(objN(e, 0, TA).virada); oponenteConjura(e, ['Lightning Bolt'], 'Mountain', 1, alvoJ(0)); ok(objN(e, 0, TA).virada, 'continua virada');
});

// ───────── Bountiful Landscape: Terreno; {T}: {C}; {T}, sacrifique: busque Forest, Island ou Mountain básico, vire no campo, embaralhe; ciclar {G}{U}{R}.
const BL = 'Bountiful Landscape';
prova('Bountiful Landscape', 'entra desvirado e vira para {C} (só incolor): paga Wastes-só, não paga {R}; Terreno sem tipos básicos', () => {
  const e = cena({ mao: [[0, BL]] }); e.turno.feito = false; jogaTerreno(e, BL); const o = objN(e, 0, BL); ok(o, 'entrou'); igual(o.virada, false, 'entra desvirado'); ok(M.temTipo(e, o, 'Land')); igual(M.dadoDe(e, o).sub || [], [], 'sem subtipos');
  const ps = pacotes(e, o); ok(ps.length >= 1 && ps.every((p: any) => p.C === 1 && Object.entries(p).every(([c, v]: any) => c === 'C' || !v)), 'só {C}: ' + JSON.stringify(ps));
  const f = cena({ campo: [[0, BL]], mao: [[0, 'Lightning Bolt'], A] }); ok(!podeConjurar(f, 'Lightning Bolt'), 'não paga {R}'); 
});
prova('Bountiful Landscape', '{T}, sacrificar: busca Island, Forest ou Mountain (Plains/Swamp do grimório não são oferecidos), entra VIRADO, a Landscape vai ao cemitério', () => {
  const e = cena({ campo: [[0, BL]], mao: [A] }); for (const n of ['Plains', 'Swamp', 'Forest', 'Island', 'Mountain']) noGrim(e, n); let ofertas: string[] = []; const g0 = grim(e);
  M.avancar(e); ativa(e, BL); resolveTudo(e, (p: any) => { if (p.tipo === 'buscar') { ofertas = p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n); return p.ops.findIndex((o: any) => e.objs[o.id]?.n === 'Island'); } return -1; });
  igual([...new Set(ofertas)].sort(), ['Forest', 'Island', 'Mountain']); ok(!noCampo(e, 0).includes(BL), 'sacrificada'); ok(cemit(e).includes(BL)); const i = objN(e, 0, 'Island'); ok(i, 'Island'); igual(i.virada, true, 'entra virada'); igual(grim(e), g0 - 1);
});
prova('Bountiful Landscape', 'a habilidade precisa virar E sacrificar: virada, não é oferecida; sem básico elegível ainda sacrifica (sem terra nova)', () => {
  const e = cena({ campo: [[0, BL, { virada: true }]], mao: [A] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === BL), 'virada: não');
  const f = cena({ campo: [[0, BL]], mao: [A] }); noGrim(f, 'Plains'); M.avancar(f); ativa(f, BL); resolveTudo(f); ok(!noCampo(f, 0).includes(BL), 'sacrificou'); ok(!noCampo(f, 0).includes('Plains'), 'Plains não vem');
});
prova('Bountiful Landscape', 'ciclar {G}{U}{R}: descarta e compra uma; faltando uma cor não cicla', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Island'], [0, 'Mountain']], mao: [[0, BL]] }); const m0 = mao(e); ciclar(e, BL); igual(cemit(e), [BL]); igual(mao(e), m0, 'descartou e comprou: mão igual'); igual(grim(e), 29);
  const f = cena({ campo: [[0, 'Forest'], [0, 'Island'], [0, 'Swamp']], mao: [[0, BL]] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === BL), 'sem {R}: não cicla');
});

// ───────── Adaptive Automaton: {3} Artefato Criatura — Constructo 2/2; ao entrar escolho um tipo de criatura; é desse tipo também; as OUTRAS criaturas minhas desse tipo ganham +1/+1.
const AA = 'Adaptive Automaton';
const tipoEsc = (re: RegExp) => (p: any) => /tipo|escolh/i.test(p.tipo) ? Math.max(0, nomeOp(re)(p)) : -1;
prova('Adaptive Automaton', '{3} Artefato Criatura Constructo 2/2 incolor; ao entrar escolho o tipo: é desse tipo também (Goblin King dá +1/+1 a ela) e continua Artefato Constructo', () => {
  const e = cena({ campo: [[0, 'Goblin King'], ...terrenos(3, 0, 'Wastes')], mao: [[0, AA], A] }); joga(e, AA, tipoEsc(/Goblin/)); const o = objN(e, 0, AA); ok(o, 'entrou'); igual(o.escolha, { tipo: 'Goblin' }); igual(pt(e, o), [3, 3], '2/2 + 1/+1 do Rei por ser Goblin');
  ok(M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Creature') && M.dadoDe(e, o).sub.includes('Construct'), 'Artefato Criatura Constructo'); igual(M.coresEntre(e, [o]), [], 'incolor');
  const f = cena({ campo: [[0, 'Goblin King'], ...terrenos(3, 0, 'Wastes')], mao: [[0, AA], A] }); joga(f, AA, tipoEsc(/Elf/)); igual(pt(f, objN(f, 0, AA)), [2, 2], 'escolhendo Elfo o Rei não a atinge');
});
prova('Adaptive Automaton', 'as OUTRAS criaturas minhas do tipo escolhido ganham +1/+1 (Urso 3/3), só as minhas; o Elfo e o Urso do oponente não; ela mesma não ganha; ao sair, volta tudo', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Llanowar Elves'], [1, 'Grizzly Bears'], ...terrenos(3, 0, 'Wastes')], mao: [[0, AA], A] }); joga(e, AA, tipoEsc(/Bear/));
  igual(pt(e, objN(e, 0, 'Grizzly Bears')), [3, 3], 'meu Urso +1/+1'); igual(pt(e, objN(e, 0, 'Llanowar Elves')), [1, 1], 'Elfo não'); igual(pt(e, objN(e, 1, 'Grizzly Bears')), [2, 2], 'Urso dele não'); igual(pt(e, objN(e, 0, AA)), [2, 2], 'ela mesma não ganha');
  M.mover(e, objN(e, 0, AA).id, 'cemiterio', {}); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [2, 2], 'saiu: volta a 2/2');
});
prova('Adaptive Automaton', 'duas Automatons com o mesmo tipo se reforçam (cada uma é "outra" para a outra): ambas 3/3', () => {
  const e = cena({ campo: terrenos(6, 0, 'Wastes'), mao: [[0, AA], [0, AA], A] }); joga(e, AA, tipoEsc(/Elf/)); joga(e, AA, tipoEsc(/Elf/)); const as = todos(e, 0, AA); igual(as.length, 2); igual(as.map((o: any) => pt(e, o)), [[3, 3], [3, 3]]);
});

// ───────── Terrenos de dois tipos básicos que entram virados: Sunlit Marsh (Plains Swamp), Festering Thicket (Swamp Forest; ciclar {2}), Sacred Peaks (Mountain Plains).
const duploEntra = (nome: string, subs: string[], cores: string[], conjuravel: string) => {
  const e = cena({ mao: [[0, nome], [0, conjuravel], A] }); e.turno.feito = false; jogaTerreno(e, nome); const o = objN(e, 0, nome); ok(o, 'entrou'); igual(o.virada, true, 'entra virado'); ok(M.temTipo(e, o, 'Land'), 'Terreno');
  igual([...M.dadoDe(e, o).sub].sort(), [...subs].sort(), 'subtipos básicos'); ok(!podeConjurar(e, conjuravel), 'virado: sem mana agora');
  o.virada = false; e.perg = null; const ps = pacotes(e, o); for (const c of cores) ok(ps.some((p: any) => p[c] === 1), 'dá {' + c + '}: ' + JSON.stringify(ps)); ok(ps.every((p: any) => Object.values(p).reduce((a: number, b: any) => a + b, 0) === 1), 'uma mana por vez'); ok(ps.every((p: any) => cores.some((c: string) => p[c] === 1)), 'só as duas cores');
};
const duploBusca = (nome: string, fetch: string, pede: string[], fora: string[]) => {
  const e = cena({ campo: [[0, fetch]], mao: [A] }); for (const n of [...fora, nome]) noGrim(e, n); let ofertas: string[] = []; M.avancar(e); ativa(e, fetch);
  resolveTudo(e, (p: any) => { if (p.tipo === 'buscar') { ofertas = p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n); return p.ops.findIndex((o: any) => e.objs[o.id]?.n === nome); } return -1; });
  ok(ofertas.includes(nome), nome + ' é oferecido pelos tipos básicos ' + pede.join('/') + ': ' + ofertas); for (const n of fora) ok(!ofertas.includes(n), n + ' não é oferecido'); ok(objN(e, 0, nome), 'em campo');
};
prova('Sunlit Marsh', 'Terreno — Plains Swamp; entra virado; vira para {W} ou {B} (uma só)', () => duploEntra('Sunlit Marsh', ['Plains', 'Swamp'], ['W', 'B'], 'Typhoid Rats'));
prova('Sunlit Marsh', 'virado entra e logo depois não paga White Knight; desvirado paga {W}{W} só com outra Planície, e {B} com ele', () => {
  const e = cena({ campo: [[0, 'Sunlit Marsh'], [0, 'Plains']], mao: [[0, 'White Knight'], A] }); ok(podeConjurar(e, 'White Knight'), 'Marsh (W) + Planície (W)');
  const f = cena({ campo: [[0, 'Sunlit Marsh'], [0, 'Swamp']], mao: [[0, 'Typhoid Rats'], A] }); ok(podeConjurar(f, 'Typhoid Rats'), 'Marsh (B ou W) paga {1}{B} com o Pântano'); const g = cena({ campo: [[0, 'Sunlit Marsh'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt'], [0, 'Typhoid Rats'], A] }); ok(podeConjurar(g, 'Typhoid Rats'), 'Marsh dá {B} + Montanha {1}'); ok(podeConjurar(g, 'Lightning Bolt'), 'Montanha dá {R}');
});
prova('Sunlit Marsh', 'tem os tipos Plains e Swamp: Marsh Flats (Plains ou Swamp) a busca; Mountain/Island/Forest do grimório não', () => duploBusca('Sunlit Marsh', 'Marsh Flats', ['Plains', 'Swamp'], ['Mountain', 'Island', 'Forest']));
prova('Festering Thicket', 'Terreno — Swamp Forest; entra virado; vira para {B} ou {G} (uma só)', () => duploEntra('Festering Thicket', ['Swamp', 'Forest'], ['B', 'G'], 'Llanowar Elves'));
prova('Festering Thicket', 'ciclar {2}: descarta e compra uma carta (sem exigir cor); com 1 mana não cicla', () => {
  const e = cena({ campo: terrenos(2, 0, 'Wastes'), mao: [[0, 'Festering Thicket']] }); const m0 = mao(e); ciclar(e, 'Festering Thicket'); igual(cemit(e), ['Festering Thicket']); igual(mao(e), m0, 'descartou e comprou'); igual(grim(e), 29);
  const f = cena({ campo: terrenos(1, 0, 'Wastes'), mao: [[0, 'Festering Thicket']] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === 'Festering Thicket'), '1 mana: não cicla');
});
prova('Festering Thicket', 'tem os tipos Swamp e Forest: Verdant Catacombs (Swamp ou Forest) a busca; Plains/Island/Mountain não', () => duploBusca('Festering Thicket', 'Verdant Catacombs', ['Swamp', 'Forest'], ['Plains', 'Island', 'Mountain']));
prova('Sacred Peaks', 'Terreno — Mountain Plains; entra virado; vira para {R} ou {W} (uma só)', () => duploEntra('Sacred Peaks', ['Mountain', 'Plains'], ['R', 'W'], 'Lightning Bolt'));
prova('Sacred Peaks', 'desvirado paga Lightning Bolt {R} e White Knight {W}{W} com uma Planície; não paga {B}', () => {
  const e = cena({ campo: [[0, 'Sacred Peaks']], mao: [[0, 'Lightning Bolt'], A] }); ok(podeConjurar(e, 'Lightning Bolt'), '{R}'); const f = cena({ campo: [[0, 'Sacred Peaks'], [0, 'Plains']], mao: [[0, 'White Knight'], A] }); ok(podeConjurar(f, 'White Knight'), '{W}{W}');
  const g = cena({ campo: [[0, 'Sacred Peaks'], [0, 'Wastes']], mao: [[0, 'Typhoid Rats'], A] }); ok(!podeConjurar(g, 'Typhoid Rats'), 'sem {B}');
});
prova('Sacred Peaks', 'tem os tipos Mountain e Plains: Arid Mesa (Mountain ou Plains) a busca; Swamp/Island/Forest não', () => duploBusca('Sacred Peaks', 'Arid Mesa', ['Mountain', 'Plains'], ['Swamp', 'Island', 'Forest']));

// ───────── Massacre Girl: {3}{B}{B} lendária Humana Assassina 4/4 ameaça; ao entrar, cada OUTRA criatura recebe −1/−1 até o fim do turno; neste turno, quando uma criatura morre, cada criatura exceto ela recebe −1/−1 (reação em cadeia).
const MG = 'Massacre Girl';
const B5 = [[0, 'Swamp'], [0, 'Swamp'], ...terrenos(3, 0, 'Wastes')];
prova('Massacre Girl', '{3}{B}{B} lendária Humana Assassina 4/4 preta com ameaça; sem {B}{B} não conjura', () => {
  const e = cena({ campo: B5, mao: [[0, MG], A] }); joga(e, MG); const o = objN(e, 0, MG); ok(o, 'entrou'); igual(pt(e, o), [4, 4]); ok(kw(e, o, 'ameaca')); ok(M.dadoDe(e, o).super.includes('Legendary') && M.dadoDe(e, o).sub.includes('Human') && M.dadoDe(e, o).sub.includes('Assassin')); igual(M.coresEntre(e, [o]), ['B']);
  const f = cena({ campo: [[0, 'Swamp'], ...terrenos(4, 0, 'Wastes')], mao: [[0, MG]] }); M.avancar(f); ok(!podeConjurar(f, MG), 'sem o 2º {B}');
});
prova('Massacre Girl', 'sem mortes: cada outra criatura (minha E do oponente) fica −1/−1 até o fim do turno, ela não; voltam no turno seguinte', () => {
  const e = cena({ campo: [...B5, [0, 'Wall of Omens'], [1, 'Wall of Stone']], mao: [[0, MG], A] }); joga(e, MG); igual(pt(e, objN(e, 0, 'Wall of Omens')), [-1, 3], 'meu Muro'); igual(pt(e, objN(e, 1, 'Wall of Stone')), [-1, 7], 'Muro dele'); igual(pt(e, objN(e, 0, MG)), [4, 4], 'ela não');
  passoFinal(e); meuProx(e, 'principal1'); igual(pt(e, objN(e, 0, 'Wall of Omens')), [0, 4], 'voltou'); igual(pt(e, objN(e, 1, 'Wall of Stone')), [0, 8]);
});
reprovada('Massacre Girl', 'reação em cadeia: dois Typhoid Rats 1/1 morrem no −1/−1 inicial, o que dá mais −2/−2 e leva o Urso 2/2, o Gigante 3/3 e o Muro 0/4 — todos morrem, ela fica', 'o −1/−1 do segundo gatilho ("cada criatura exceto Massacre Girl") também atinge a própria Massacre Girl: a cadeia a mata', () => {
  const e = cena({ campo: [...B5, [0, 'Typhoid Rats'], [0, 'Typhoid Rats'], [0, 'Grizzly Bears'], [0, 'Hill Giant'], [0, 'Wall of Omens'], [1, 'Hill Giant']], mao: [[0, MG], A] }); joga(e, MG);
  ok(objN(e, 0, MG), 'ela sobrevive (a cadeia não a atinge): ' + noCampo(e).join()); igual(pt(e, objN(e, 0, MG)), [4, 4], 'e continua 4/4'); igual(e.campo.filter((i: number) => M.temTipo(e, e.objs[i], 'Creature') && e.objs[i].n !== MG).length, 0, 'nenhuma outra criatura restou: ' + noCampo(e).join());
  for (const n of ['Typhoid Rats', 'Grizzly Bears', 'Hill Giant', 'Wall of Omens']) ok(cemit(e).includes(n), n + ' no cemitério'); ok(cemit(e, 1).includes('Hill Giant'), 'o do oponente também');
});
reprovada('Massacre Girl', 'cadeia parcial: sem morte inicial a cadeia não começa (Muro 0/4 e Wall of Stone 0/8 só ficam −1/−1) e uma morte no mesmo turno depois dispara −1/−1 em todas as outras', 'o −1/−1 do segundo gatilho ("cada criatura exceto Massacre Girl") também atinge a própria Massacre Girl: a cadeia a mata', () => {
  const e = cena({ campo: [...B5, [0, 'Wall of Omens'], [1, 'Wall of Stone'], [0, 'Mountain'], [0, 'Swamp']], mao: [[0, MG], [0, 'Shock'], A] }); joga(e, MG); ok(objN(e, 0, 'Wall of Omens'), 'ninguém morreu');
  e.por(0, 'Grizzly Bears'); e.por(0, 'Mountain'); joga(e, 'Shock', alvoN(e, 'Grizzly Bears', 0)); ok(cemit(e).includes('Grizzly Bears'), 'Urso morreu'); igual(pt(e, objN(e, 0, 'Wall of Omens')), [-2, 2], 'a morte dá mais −1/−1 (total −2)'); igual(pt(e, objN(e, 1, 'Wall of Stone')), [-2, 6]); igual(pt(e, objN(e, 0, MG)), [4, 4], 'ela imune');
});
prova('Massacre Girl', 'só neste turno: no turno seguinte a morte de uma criatura não dá −1/−1 a ninguém; criatura que entra depois do −1/−1 inicial vem sem ele', () => {
  const e = cena({ campo: [...B5, [0, 'Wall of Omens']], mao: [[0, MG], A] }); joga(e, MG); e.por(0, 'Grizzly Bears'); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [2, 2], 'entrou depois: sem −1/−1');
  passoFinal(e); meuProx(e, 'principal1'); const w = pt(e, objN(e, 0, 'Wall of Omens')); M.mover(e, objN(e, 0, 'Grizzly Bears').id, 'cemiterio', {}); segue(e); resolveTudo(e); igual(pt(e, objN(e, 0, 'Wall of Omens')), w, 'sem efeito no turno seguinte'); ok(objN(e, 0, MG));
});

// ───────── Grateful Apparition: {1}{W} Espírito 1/1 voar; quando causa dano de combate a jogador OU planeswalker, prolifere (escolho qualquer número de permanentes/jogadores e dou mais um marcador de cada tipo que já têm).
const GA = 'Grateful Apparition';
const poeLeal = (o: any, v: number) => { if (o.marc && o.marc.loyalty !== undefined) o.marc.loyalty = v; else o.leal = v; };
const prolifera = (e: any, ids: number[], jogs: number[] = [], vistas: string[] = []) => (p: any) => { if (p.tipo !== 'proliferar') return -1; vistas.push(JSON.stringify(p.ops)); const k = p.ops.findIndex((o: any) => (o.id !== undefined && ids.includes(o.id)) || (o.jog !== undefined && jogs.includes(o.jog))); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
prova('Grateful Apparition', '{1}{W} Espírito 1/1 branco com voar; sem {W} não conjura', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Wastes']], mao: [[0, GA], A] }); joga(e, GA); const o = objN(e, 0, GA); ok(o, 'entrou'); igual(pt(e, o), [1, 1]); ok(kw(e, o, 'voar')); ok(M.dadoDe(e, o).sub.includes('Spirit')); igual(M.coresEntre(e, [o]), ['W']);
  const f = cena({ campo: [[0, 'Island'], [0, 'Wastes']], mao: [[0, GA]] }); M.avancar(f); ok(!podeConjurar(f, GA), 'sem {W}');
});
prova('Grateful Apparition', 'dano de combate ao jogador: proliferar — o Urso com +1/+1 passa a 2 marcadores (escolhido), o que não escolho fica igual; o jogador com veneno ganha mais um', () => {
  const e = cena({ campo: [[0, GA, { obj: { doente: false } }], [0, 'Grizzly Bears'], [0, 'Hill Giant']], mao: [A] }); const u = objN(e, 0, 'Grizzly Bears'), h = objN(e, 0, 'Hill Giant'); u.marc = { '+1/+1': 1 } as any; h.marc = { '+1/+1': 1 } as any; e.jogs[1].veneno = 1; const v0 = vida(e, 1); const vistas: string[] = [];
  atacaTodos(e, [objN(e, 0, GA)], prolifera(e, [u.id], [1], vistas)); igual(vida(e, 1), v0 - 1, 'dano 1'); ok(vistas.length >= 1, 'perguntou'); igual(mais1(u), 2, 'Urso proliferado'); igual(mais1(h), 1, 'Gigante não escolhido'); igual(e.jogs[1].veneno, 2, 'veneno do oponente proliferado'); 
});
prova('Grateful Apparition', 'recusando tudo nada muda; só permanentes COM marcador aparecem (Urso sem marcador nem é oferecido)', () => {
  const e = cena({ campo: [[0, GA, { obj: { doente: false } }], [0, 'Grizzly Bears'], [0, 'Hill Giant']], mao: [A] }); const h = objN(e, 0, 'Hill Giant'); h.marc = { '+1/+1': 2 } as any; const vistas: string[] = [];
  atacaTodos(e, [objN(e, 0, GA)], prolifera(e, [], [], vistas)); igual(mais1(h), 2, 'não proliferou'); ok(vistas.length >= 1, 'perguntou'); const oferecidos = vistas.join(); ok(oferecidos.includes('"id":' + h.id), 'Gigante oferecido'); ok(!oferecidos.includes('"id":' + objN(e, 0, 'Grizzly Bears').id + '}'), 'Urso sem marcador não é oferecido');
});
prova('Grateful Apparition', 'bloqueada por uma criatura voadora (dano a criatura) NÃO prolifera; sem dano (bloqueada e morta antes) idem', () => {
  const e = cena({ campo: [[0, GA, { obj: { doente: false } }], [0, 'Hill Giant'], [1, 'Ornithopter']], mao: [A] }); const h = objN(e, 0, 'Hill Giant'); h.marc = { '+1/+1': 1 } as any; let perguntou = false;
  atacaBloq(e, [objN(e, 0, GA)], (p: any) => { if (p.tipo === 'proliferar') { perguntou = true; return -1; } return bloqueia(p); }); igual(perguntou, false, 'dano à criatura: sem proliferar'); igual(mais1(h), 1);
});
prova('Grateful Apparition', 'dano de combate a planeswalker também prolifera (e o marcador do planeswalker é um dos tipos)', () => {
  const e = cena({ campo: [[0, GA, { obj: { doente: false } }], [0, 'Hill Giant'], [1, 'Ajani Goldmane']], mao: [A] }); const h = objN(e, 0, 'Hill Giant'); h.marc = { '+1/+1': 1 } as any; const pw = objN(e, 1, 'Ajani Goldmane'); ok(pw, 'planeswalker dele'); poeLeal(pw, 4); const l0 = 4; const vistas: string[] = [];
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GA), { o: pw.id }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(prolifera(e, [h.id], [], vistas)));
  igual(mais1(h), 2, 'proliferou depois de ferir o planeswalker'); const pw2 = objN(e, 1, 'Ajani Goldmane'); ok(pw2, 'sobreviveu'); igual((pw2.marc as any)?.loyalty ?? pw2.leal, l0 - 1, 'lealdade 4 − 1 de dano (e o proliferar não a recolocou por não ser escolhida)');
});

// ───────── Thought Scour: {U} instantâneo; o jogador alvo mói duas cartas; compre uma carta (eu, sempre).
const TS = 'Thought Scour';
prova('Thought Scour', '{U} instantâneo: sem {U} não conjura', () => {
  const e = cena({ campo: [[0, 'Island']], mao: [[0, TS], A] }); M.avancar(e); ok(podeConjurar(e, TS)); const f = cena({ campo: [[0, 'Mountain']], mao: [[0, TS], A] }); M.avancar(f); ok(!podeConjurar(f, TS), 'sem {U}');
});
prova('Thought Scour', 'em mim: mói as duas de cima (vão ao cemitério) e DEPOIS compro a terceira; grimório −3; mão: sai ela, entra uma', () => {
  const e = cena({ campo: [[0, 'Island']], mao: [[0, TS], A] }); noGrim(e, 'Forest'); noGrim(e, 'Swamp'); noGrim(e, 'Mountain'); const g0 = grim(e), m0 = mao(e);
  joga(e, TS, alvoJ(0)); igual(cemit(e).filter((n: string) => n === 'Mountain' || n === 'Swamp').sort(), ['Mountain', 'Swamp'], 'moeu as duas de cima'); ok(naZona(e, 0, 'mao').includes('Forest'), 'comprou a terceira: Forest'); igual(grim(e), g0 - 3); igual(mao(e), m0, 'saiu Thought Scour, entrou uma carta'); ok(cemit(e).includes(TS));
});
prova('Thought Scour', 'no oponente: ele mói duas (grimório dele −2, cemitério dele +2) e EU compro uma; o grimório dele não perde a carta do meu saque', () => {
  const e = cena({ campo: [[0, 'Island']], mao: [[0, TS], A] }); noGrim(e, 'Swamp', 1); noGrim(e, 'Mountain', 1); const g1 = grim(e, 1), g0 = grim(e, 0), m0 = mao(e);
  joga(e, TS, alvoJ(1)); igual(grim(e, 1), g1 - 2, 'ele moeu 2'); igual(cemit(e, 1).sort(), ['Mountain', 'Swamp']); igual(grim(e, 0), g0 - 1, 'eu comprei 1 do meu'); igual(mao(e), m0, 'mão minha: −1 +1'); igual(mao(e, 1), 0, 'ele não comprou');
});
prova('Thought Scour', 'o alvo com menos de duas cartas no grimório mói só a que tem (e não perde por isso)', () => {
  const e = cena({ campo: [[0, 'Island']], mao: [[0, TS], A], grimorio: 1 }); joga(e, TS, alvoJ(1)); igual(grim(e, 1), 0); igual(cemit(e, 1), ['Wastes'], 'moeu a única'); ok(!e.fim, 'ninguém perdeu'); igual(grim(e, 0), 0, 'eu comprei a minha'); ok(naZona(e, 0, 'mao').includes('Wastes'));
});

// ───────── Urabrask the Hidden: {3}{R}{R} lendária Phyrexian Praetor 4/4; criaturas que EU controlo têm pressa; criaturas dos oponentes entram viradas.
const UH = 'Urabrask the Hidden';
const R5 = [[0, 'Mountain'], [0, 'Mountain'], ...terrenos(3, 0, 'Wastes')];
prova('Urabrask the Hidden', '{3}{R}{R} Praetor lendária 4/4 vermelha; sem {R}{R} não conjura; ela mesma tem pressa e ataca já', () => {
  const e = cena({ campo: R5, mao: [[0, UH], A] }); joga(e, UH); const o = objN(e, 0, UH); ok(o, 'entrou'); igual(pt(e, o), [4, 4]); ok(M.dadoDe(e, o).sub.includes('Praetor') && M.dadoDe(e, o).sub.includes('Phyrexian') && M.dadoDe(e, o).super.includes('Legendary')); igual(M.coresEntre(e, [o]), ['R']);
  ok(kw(e, o, 'pressa'), 'pressa'); const v0 = vida(e, 1); atacaTodos(e, [o]); igual(vida(e, 1), v0 - 4, 'atacou no turno em que entrou');
  const f = cena({ campo: [[0, 'Mountain'], ...terrenos(4, 0, 'Wastes')], mao: [[0, UH]] }); M.avancar(f); ok(!podeConjurar(f, UH), 'sem o 2º {R}');
});
prova('Urabrask the Hidden', 'minhas criaturas têm pressa: o Urso recém-conjurado ataca no mesmo turno; sem Urabrask não ataca; ao sair ela, a pressa vai embora', () => {
  const e = cena({ campo: [[0, UH], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Grizzly Bears'], A] }); joga(e, 'Grizzly Bears'); const u = objN(e, 0, 'Grizzly Bears'); ok(kw(e, u, 'pressa'), 'Urso com pressa'); const v0 = vida(e, 1); atacaTodos(e, [u]); igual(vida(e, 1), v0 - 2, 'Urso atacou'); ok(objN(e, 0, 'Grizzly Bears').doente, 'tecnicamente enjoado, mas a pressa permite atacar');
  const f = cena({ campo: [[0, 'Forest'], [0, 'Forest']], mao: [[0, 'Grizzly Bears'], A] }); joga(f, 'Grizzly Bears'); ok(!kw(f, objN(f, 0, 'Grizzly Bears'), 'pressa'), 'sem Urabrask: sem pressa'); ok(objN(f, 0, 'Grizzly Bears').doente, 'enjoado: não ataca neste turno');
  const g = cena({ campo: [[0, UH], [0, 'Grizzly Bears']], mao: [A] }); ok(kw(g, objN(g, 0, 'Grizzly Bears'), 'pressa')); M.mover(g, objN(g, 0, UH).id, 'cemiterio', {}); ok(!kw(g, objN(g, 0, 'Grizzly Bears'), 'pressa'), 'saiu: sem pressa');
});
prova('Urabrask the Hidden', 'criatura do OPONENTE entra virada (Grizzly Bears que ele conjura), a minha não; o artefato dele e o terreno dele entram desvirados; ele não ganha pressa', () => {
  const e = cena({ campo: [[0, UH]], mao: [A] }); oponenteConjura(e, ['Grizzly Bears'], 'Forest', 2, (_p: any) => -1); const u = objN(e, 1, 'Grizzly Bears'); ok(u, 'entrou'); igual(u.virada, true, 'entrou virada'); ok(!kw(e, u, 'pressa'), 'sem pressa para ele');
  const f = cena({ campo: [[0, UH]], mao: [A] }); oponenteConjura(f, ['Sol Ring'], 'Wastes', 1, (_p: any) => -1); const s = objN(f, 1, 'Sol Ring'); ok(s, 'Sol Ring dele'); igual(s.virada, false, 'artefato não-criatura entra desvirado');
  const g = cena({ campo: [[0, 'Forest'], [0, 'Forest']], mao: [[0, 'Grizzly Bears'], A] }); oponenteConjura(g, ['Grizzly Bears'], 'Forest', 2, (_p: any) => -1); igual(objN(g, 1, 'Grizzly Bears').virada, false, 'sem Urabrask entra desvirada');
});
prova('Urabrask the Hidden', 'a minha criatura entra desvirada (a restrição é só dos oponentes); ficha do oponente também entra virada (Dragon Fodder dele)', () => {
  const e = cena({ campo: [[0, UH], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Grizzly Bears'], A] }); joga(e, 'Grizzly Bears'); igual(objN(e, 0, 'Grizzly Bears').virada, false, 'minha criatura desvirada');
  const f = cena({ campo: [[0, UH]], mao: [A] }); oponenteConjura(f, ['Dragon Fodder'], 'Mountain', 2, (_p: any) => -1); const gs = f.campo.map((i: number) => f.objs[i]).filter((o: any) => o.ctrl === 1 && o.ficha); igual(gs.length, 2, 'duas fichas'); ok(gs.every((o: any) => o.virada), 'todas viradas');
});

// ───────── Will of the Abzan: {3}{B} feitiço; escolha um (se eu controlo um comandante ao conjurar, posso escolher os dois): qualquer número de oponentes alvo sacrificam a criatura de maior poder que controlam e perdem 3 de vida / devolva criatura alvo do MEU cemitério ao campo.
const WA = 'Will of the Abzan';
const B4 = [[0, 'Swamp'], ...terrenos(3, 0, 'Wastes')];
const alvosWA = (e: any, jogs: number[], cartas: string[] = []) => (p: any) => { if (p.tipo !== 'alvo') return -1; const k = p.ops.findIndex((o: any) => (o.jog !== undefined && jogs.includes(o.jog) && !o.usado) || (o.o !== undefined && cartas.includes(e.objs[o.o].n))); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
prova('Will of the Abzan', '{3}{B} feitiço; sem {B} não conjura', () => {
  const e = cena({ campo: B4, mao: [[0, WA], A] }); M.avancar(e); ok(podeConjurar(e, WA)); const f = cena({ campo: terrenos(4, 0, 'Wastes'), mao: [[0, WA]] }); M.avancar(f); ok(!podeConjurar(f, WA), 'sem {B}');
});
prova('Will of the Abzan', 'modo 1: o oponente sacrifica a criatura de MAIOR PODER (Hill Giant 3, não o Urso 2) e perde 3 de vida; as minhas criaturas ficam', () => {
  const e = cena({ campo: [...B4, [0, 'Grizzly Bears'], [1, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [[0, WA], A] }); const v0 = vida(e, 1); joga(e, WA, ou_(modo(0), alvosWA(e, [1])));
  ok(!objN(e, 1, 'Hill Giant'), 'Gigante sacrificado'); ok(cemit(e, 1).includes('Hill Giant')); ok(objN(e, 1, 'Grizzly Bears'), 'Urso fica'); ok(objN(e, 0, 'Grizzly Bears'), 'o meu Urso fica'); igual(vida(e, 1), v0 - 3, '−3 de vida'); ok(cemit(e).includes(WA));
});
reprovada('Will of the Abzan', 'o maior poder é entre as criaturas DELE: meu Hill Giant 3/3 em campo não impede que o oponente sacrifique o Hill Giant 3/3 dele (Urso 2/2 fica)', 'o filtro maiorPoder compara com TODAS as criaturas do campo e exige poder estritamente maior: com meu Hill Giant 3/3 em campo o Hill Giant 3/3 do oponente não é sacrificado, e com empate entre as criaturas dele (dois Ursos) ninguém é sacrificado; os 3 de vida saem certos', () => {
  const e = cena({ campo: [...B4, [0, 'Hill Giant'], [1, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [[0, WA], A] }); joga(e, WA, ou_(modo(0), alvosWA(e, [1]))); ok(!objN(e, 1, 'Hill Giant'), 'Gigante dele sacrificado'); ok(objN(e, 1, 'Grizzly Bears'), 'Urso fica'); igual(vida(e, 1), 37);
});
prova('Will of the Abzan', 'modo 1 sem criatura do oponente: ele ainda perde 3 de vida e as minhas criaturas ficam', () => {
  const e = cena({ campo: [...B4, [0, 'Grizzly Bears']], mao: [[0, WA], A] }); const v0 = vida(e, 1); joga(e, WA, ou_(modo(0), alvosWA(e, [1]))); igual(vida(e, 1), v0 - 3, 'perdeu 3 sem criatura'); ok(objN(e, 0, 'Grizzly Bears'));
});
reprovada('Will of the Abzan', 'empate de maior poder entre as criaturas dele (dois Ursos 2/2): ele escolhe e sacrifica UMA (fica um Urso) e perde 3', 'o filtro maiorPoder compara com TODAS as criaturas do campo e exige poder estritamente maior: com meu Hill Giant 3/3 em campo o Hill Giant 3/3 do oponente não é sacrificado, e com empate entre as criaturas dele (dois Ursos) ninguém é sacrificado; os 3 de vida saem certos', () => {
  const f = cena({ campo: [...B4, [1, 'Grizzly Bears'], [1, 'Grizzly Bears']], mao: [[0, WA], A] }); joga(f, WA, ou_(modo(0), alvosWA(f, [1]))); igual(todos(f, 1, 'Grizzly Bears').length, 1, 'só um sacrificado'); igual(vida(f, 1), 37);
});
prova('Will of the Abzan', 'modo 1 com "qualquer número": dois oponentes alvo (3 jogadores) sacrificam e perdem 3 cada; escolhendo só um, o outro nada sofre', () => {
  const e = cena({ jogs: 3, campo: [...B4, [1, 'Hill Giant'], [2, 'Grizzly Bears']], mao: [[0, WA], A] }); joga(e, WA, ou_(modo(0), (p: any) => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.jog !== undefined)) : -1));
  const dano = [vida(e, 1), vida(e, 2)]; ok(dano[0] <= 40 && dano[1] <= 40 && (dano[0] < 40 || dano[1] < 40), 'alguém perdeu vida: ' + dano);
  const f = cena({ jogs: 3, campo: [...B4, [1, 'Hill Giant'], [2, 'Grizzly Bears']], mao: [[0, WA], A] }); joga(f, WA, ou_(modo(0), alvosWA(f, [1]))); igual(vida(f, 1), 37); igual(vida(f, 2), 40, 'o outro não foi alvo'); ok(objN(f, 2, 'Grizzly Bears'), 'a criatura dele fica'); ok(!objN(f, 1, 'Hill Giant'));
});
prova('Will of the Abzan', 'modo 2: devolve criatura alvo do MEU cemitério ao campo sob meu controle; a do cemitério do oponente não é alvo', () => {
  const e = cena({ campo: B4, mao: [[0, WA], A] }); e.por(0, 'White Knight', { zona: 'cemiterio' }); e.por(0, 'Hill Giant', { zona: 'cemiterio' }); e.por(1, 'Grizzly Bears', { zona: 'cemiterio' }); let alvos: string[] = [];
  joga(e, WA, (p: any) => { if (p.tipo === 'modo') return p.ops.findIndex((o: any) => o.m === 1); if (p.tipo === 'alvo') { alvos = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'White Knight'); } return -1; });
  igual(alvos.sort(), ['Hill Giant', 'White Knight'], 'só criaturas do meu cemitério'); ok(objN(e, 0, 'White Knight'), 'voltou ao campo'); ok(!cemit(e).includes('White Knight')); ok(cemit(e, 1).includes('Grizzly Bears'), 'o do oponente fica lá'); igual(vida(e, 1), 40, 'sem perda de vida');
});
prova('Will of the Abzan', 'sem comandante (ou com ele na zona de comando): só UM modo; com comandante em campo posso escolher os dois: sacrifica, perde 3 E reanima', () => {
  const e = cena({ campo: [...B4, [1, 'Hill Giant']], mao: [[0, WA], A] }); e.por(0, 'White Knight', { zona: 'cemiterio' }); let modos: number[] = []; let pronto = false;
  joga(e, WA, (p: any) => { if (p.tipo === 'modo') { modos.push(p.ops.length); if (modos.length === 1) return p.ops.findIndex((o: any) => o.m === 0); pronto = true; return p.ops.findIndex((o: any) => o.a === 'pronto'); } return alvosWA(e, [1])(p); });
  ok(!objN(e, 0, 'White Knight'), 'sem comandante, não reanimou'); ok(!objN(e, 1, 'Hill Giant'), 'sacrificou'); igual(modos.length, 1, 'uma só pergunta de modo'); ok(!pronto, 'sem segunda escolha');
  const z = cena({ cmd: ['Sram, Senior Edificer'], campo: [...B4, [1, 'Hill Giant']], mao: [[0, WA], A] }); z.por(0, 'White Knight', { zona: 'cemiterio' }); let mz = 0; joga(z, WA, (p: any) => { if (p.tipo === 'modo') { mz++; return mz === 1 ? p.ops.findIndex((o: any) => o.m === 0) : p.ops.findIndex((o: any) => o.a === 'pronto'); } return alvosWA(z, [1])(p); }); igual(mz, 1, 'comandante na zona de comando não conta: um modo só'); ok(!objN(z, 0, 'White Knight'), 'não reanimou');
  const f = cena({ cmd: ['Sram, Senior Edificer'], campo: [...B4, [1, 'Hill Giant']], mao: [[0, WA], A] }); f.por(0, 'Sram, Senior Edificer').cmd = true; f.por(0, 'White Knight', { zona: 'cemiterio' }); const v0 = vida(f, 1); let ms = 0;
  joga(f, WA, (p: any) => { if (p.tipo === 'modo') { ms++; const k = p.ops.findIndex((o: any) => o.m === (ms === 1 ? 0 : 1)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); } if (p.tipo === 'alvo') { const k = p.ops.findIndex((o: any) => o.jog === 1 || (o.o !== undefined && f.objs[o.o].n === 'White Knight')); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; });
  ok(objN(f, 0, 'White Knight'), 'os dois modos: reanimou'); ok(!objN(f, 1, 'Hill Giant'), 'e sacrificou'); igual(vida(f, 1), v0 - 3, 'e perdeu 3');
});
