// src/motor/testes/prova/mesa-spirit23-39.test.ts — SPIRITSEER nuvem 23/12: cartas novas (EDHREC) 31-40. Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, conj, ativa, resolveTudo, objN, terrenos, andaAte, ate, atacaCom, fecha, mais1 } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const fichas = (e: any, j = 0, n?: string) => e.campo.filter((id: number) => e.objs[id].ficha && e.objs[id].ctrl === j && (!n || e.objs[id].n === n));
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const meuProximo = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra'); andaAte(e, 'manutencao', f); igual(e.turno.ativo, 0, 'meu turno'); if (passo !== 'manutencao') andaAte(e, passo, f); };
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a !== 'sim') : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const xMax = (p: any) => p.tipo === 'x' ? 0 : -1;
const semBloqueio = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;

// ── Orzhov Advokist ──
const OA = 'Orzhov Advokist';
prova(OA, 'na sua manutenção, cada jogador pode pôr dois +1/+1 numa criatura que controla (os dois aceitam)', () => {
  const e = cena({ campo: [[0, OA], [1, 'Grizzly Bears']] }); meuProximo(e, 'compra', sim);
  igual([mais1(objN(e, 0, OA)), mais1(objN(e, 1, 'Grizzly Bears'))], [2, 2]);
});
prova(OA, 'controle: quem recusa não põe marcador', () => {
  const e = cena({ campo: [[0, OA], [1, 'Grizzly Bears']] }); meuProximo(e, 'compra', nao);
  igual([mais1(objN(e, 0, OA)), mais1(objN(e, 1, 'Grizzly Bears'))], [0, 0]);
});

// ── Champions from Beyond ──
const CB = 'Champions from Beyond';
prova(CB, 'entra: cria X fichas Herói 1/1 incolores (X=3 com cinco Planícies)', () => {
  const e = cena({ campo: terrenos(5, 0, 'Plains'), mao: [[0, CB]] }); joga(e, CB, xMax);
  const f = fichas(e, 0, 'Hero'); igual(f.length, 3); igual(pt(e, e.objs[f[0]]), [1, 1]); igual(M.dadoDe(e, e.objs[f[0]]).sub, ['Hero']);
});
const ataque = (n: number) => {
  const e = cena({ campo: [[0, CB], ...Array(n).fill([0, 'Grizzly Bears'])] }); const m = naZona(e, 0, 'mao').length;
  ate(e, 'atacar'); for (const id of e.campo.filter((i: number) => e.objs[i].n === 'Grizzly Bears')) atacaCom(e, e.objs[id]); fecha(e, 'atacar');
  andaAte(e, 'principal2', semBloqueio); igual(e.turno.ativo, 0, 'ainda no meu turno'); return [e, m] as const;
};
prova(CB, 'Light Party: atacar com quatro: vidência 2 e compra uma', () => {
  const [e, m] = ataque(4); igual(naZona(e, 0, 'mao').length, m + 1, 'comprou'); igual(pt(e, e.objs[e.campo.find((i: number) => e.objs[i].n === 'Grizzly Bears')]), [2, 2], 'só 4: sem +4/+4');
});
prova(CB, 'controle: atacar com três não compra', () => { const [e, m] = ataque(3); igual(naZona(e, 0, 'mao').length, m); });
prova(CB, 'Full Party: atacar com oito: os atacantes ganham +4/+4 (e também compra)', () => {
  const [e, m] = ataque(8); igual(naZona(e, 0, 'mao').length, m + 1);
  for (const id of e.campo.filter((i: number) => e.objs[i].n === 'Grizzly Bears')) igual(pt(e, e.objs[id]), [6, 6]);
});

// ── Godo, Bandit Warlord ──
const GO = 'Godo, Bandit Warlord', SA = 'Akki Battle Squad';
prova(GO, 'entra: pode procurar um Equipamento e pô-lo no campo', () => {
  const e = cena({ campo: terrenos(6), mao: [[0, GO]] }); e.por(0, 'Bonesplitter', { zona: 'grimorio' }); joga(e, GO, sim);
  ok(noCampo(e, 0).includes('Bonesplitter'), 'Bonesplitter no campo'); ok(!naZona(e, 0, 'grimorio').includes('Bonesplitter'));
});
prova(GO, 'controle: recusando, o Equipamento fica no grimório', () => {
  const e = cena({ campo: terrenos(6), mao: [[0, GO]] }); e.por(0, 'Bonesplitter', { zona: 'grimorio' }); joga(e, GO, nao);
  ok(!noCampo(e, 0).includes('Bonesplitter')); ok(naZona(e, 0, 'grimorio').includes('Bonesplitter'));
});
prova(GO, '1º ataque no turno: desvira Godo e os Samurais (o Urso não) e há um combate extra', () => {
  const e = cena({ campo: [[0, GO], [0, SA], [0, 'Grizzly Bears']] }); const g = objN(e, 0, GO), s = objN(e, 0, SA);
  ate(e, 'atacar'); atacaCom(e, g); atacaCom(e, s); atacaCom(e, objN(e, 0, 'Grizzly Bears')); fecha(e, 'atacar');
  for (let k = 0; e.perg && e.perg.tipo !== 'atacar' && k < 200; k++) { const p = e.perg; M.responder(e, p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : M.agenteBasico()(e, p)); }
  igual(e.turno.combates, 2, 'combate extra'); ok(!objN(e, 0, GO).virada && !objN(e, 0, SA).virada, 'os dois desvirados'); ok(objN(e, 0, 'Grizzly Bears').virada, 'o Urso (não Samurai) segue virado');
});

// ── Court of Vantress ──
const CV = 'Court of Vantress';
prova(CV, 'entra: você vira monarca; na manutenção sendo monarca, cria ficha cópia de outro artefato/encantamento', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Island'), [0, 'Sol Ring']], mao: [[0, CV]] }); joga(e, CV); igual(e.monarca, 0, 'monarca');
  meuProximo(e, 'compra', ou(sim, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Sol Ring') : -1));
  resolveTudo(e, sim); igual(fichas(e, 0, 'Sol Ring').length, 1, 'cópia do Sol Ring');
});
prova(CV, 'controle: sem ser monarca não cria a ficha cópia (vira cópia: mesa-wraith30-22)', () => {
  const e = cena({ campo: [[0, CV], [0, 'Sol Ring']] }); e.monarca = 1;
  meuProximo(e, 'compra', ou(sim, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Sol Ring') : -1));
  resolveTudo(e, sim); igual(fichas(e, 0, 'Sol Ring').length, 0);
});

// ── Athreos, Shroud-Veiled ──
const AT = 'Athreos, Shroud-Veiled';
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
prova(AT, 'indestrutível; com devoção a branco e preto menor que sete não é criatura', () => {
  const e = cena({ campo: [[0, AT]] }); const o = objN(e, 0, AT); const d = M.dadoDe(e, o);
  ok(!d.tipos.includes('Creature'), 'devoção 2: não é criatura'); ok(d.tipos.includes('Enchantment')); ok(M.temKw(e, o, 'indestrutivel'));
});
prova(AT, 'no seu final: marcador de moeda em outra criatura alvo', () => {
  const e = cena({ campo: [[0, AT], [1, 'Grizzly Bears']] }); andaAte(e, 'limpeza', alvoN(e, 'Grizzly Bears'));
  igual((objN(e, 1, 'Grizzly Bears').marc as any)?.coin, 1);
});
prova(AT, 'criatura com moeda que morre volta ao campo sob seu controle', () => {
  const e = cena({ campo: [[0, AT], [1, 'Grizzly Bears'], ...terrenos(3, 0, 'Swamp')], mao: [[0, 'Murder']] }); (objN(e, 1, 'Grizzly Bears') as any).marc = { coin: 1 };
  joga(e, 'Murder', alvoN(e, 'Grizzly Bears')); ok(noCampo(e, 0).includes('Grizzly Bears'), 'voltou para mim'); ok(!naZona(e, 1, 'cemiterio').includes('Grizzly Bears'));
});
prova(AT, 'criatura com moeda exilada também volta sob seu controle', () => {
  const e = cena({ campo: [[0, AT], [1, 'Grizzly Bears'], [0, 'Plains']], mao: [[0, 'Swords to Plowshares']] }); (objN(e, 1, 'Grizzly Bears') as any).marc = { coin: 1 };
  joga(e, 'Swords to Plowshares', alvoN(e, 'Grizzly Bears')); ok(noCampo(e, 0).includes('Grizzly Bears'), 'voltou para mim'); ok(!naZona(e, 1, 'exilio').includes('Grizzly Bears'));
});
prova(AT, 'controle: criatura sem moeda que morre fica no cemitério', () => {
  const e = cena({ campo: [[0, AT], [1, 'Grizzly Bears'], ...terrenos(3, 0, 'Swamp')], mao: [[0, 'Murder']] });
  joga(e, 'Murder', alvoN(e, 'Grizzly Bears')); ok(naZona(e, 1, 'cemiterio').includes('Grizzly Bears')); ok(!noCampo(e, 0).includes('Grizzly Bears'));
});

// ── Sphinx's Revelation ──
const SR = "Sphinx's Revelation";
prova(SR, 'ganha X de vida e compra X (X=2 com cinco terrenos)', () => {
  const e = cena({ campo: [[0, 'Plains'], ...terrenos(4, 0, 'Island')], mao: [[0, SR]] }); const v = e.jogs[0].vida, m = naZona(e, 0, 'mao').length;
  joga(e, SR, xMax); igual(e.jogs[0].vida, v + 2); igual(naZona(e, 0, 'mao').length, m - 1 + 2);
});

// ── Exalted Flamer of Tzeentch ──
const EF = 'Exalted Flamer of Tzeentch';
prova(EF, 'conjurar instantânea: 1 de dano a cada oponente', () => {
  const e = cena({ jogs: 3, campo: [[0, EF], [0, 'Island']], mao: [[0, 'Opt']] }); const v = [e.jogs[1].vida, e.jogs[2].vida, e.jogs[0].vida];
  joga(e, 'Opt'); igual([e.jogs[1].vida, e.jogs[2].vida, e.jogs[0].vida], [v[0] - 1, v[1] - 1, v[2]]);
});
prova(EF, 'controle: conjurar criatura não causa dano', () => {
  const e = cena({ campo: [[0, EF], ...terrenos(2, 0, 'Forest')], mao: [[0, 'Grizzly Bears']] }); const v = e.jogs[1].vida;
  joga(e, 'Grizzly Bears'); igual(e.jogs[1].vida, v);
});

// ── Scurry of Squirrels ──
const SQ = 'Scurry of Squirrels';
prova(SQ, 'miríade: com três jogadores, uma cópia ataca o outro oponente; cada dano de combate a jogador põe +1/+1 numa criatura sua', () => {
  const e = cena({ jogs: 3, campo: [[0, SQ], [0, 'Grizzly Bears']] }); const v2 = e.jogs[2].vida;
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, SQ)); fecha(e, 'atacar');
  andaAte(e, 'principal2', ou(sim, semBloqueio, alvoN(e, 'Grizzly Bears', 0)));
  igual(e.jogs[2].vida, v2 - 2, 'a cópia bateu no jogador 2'); igual(mais1(objN(e, 0, 'Grizzly Bears')), 2, 'dois danos, dois marcadores');
  igual(fichas(e, 0, SQ).length, 0, 'a cópia é exilada no fim do combate');
});

// ── Bane of Bala Ged ──
const BB = 'Bane of Bala Ged';
prova(BB, 'ao atacar, o jogador defensor exila duas permanentes que controla', () => {
  const e = cena({ campo: [[0, BB], [1, 'Grizzly Bears'], [1, 'Forest'], [1, 'Sol Ring']] });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, BB)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio);
  igual(noCampo(e, 1).length, 1, 'sobrou uma'); igual(naZona(e, 1, 'exilio').length, 2, 'duas exiladas');
});

// ── Evolutionary Leap ──
const EL = 'Evolutionary Leap';
prova(EL, '{G}, sacrificar criatura: revela até achar criatura, ela vai para a mão e o resto para o fundo', () => {
  const e = cena({ campo: [[0, EL], [0, 'Forest'], [0, 'Llanowar Elves']] }); e.por(0, 'Hill Giant', { zona: 'grimorio' }); e.por(0, 'Mountain', { zona: 'grimorio' });
  const g = e.jogs[0].zonas.grimorio; const topo = [e.objs[g[g.length - 1]].n, e.objs[g[0]].n];
  ativa(e, EL, 0); resolveTudo(e, (p: any) => p.tipo === 'sacrificar' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === 'Llanowar Elves') : -1);
  ok(naZona(e, 0, 'cemiterio').includes('Llanowar Elves'), 'sacrificou'); ok(naZona(e, 0, 'mao').includes('Hill Giant'), 'Gigante na mão: ' + topo);
  const gr = e.jogs[0].zonas.grimorio; igual(topo, ['Mountain', 'Wastes'], 'Montanha no topo antes'); igual(e.objs[gr[0]].n, 'Mountain', 'a Montanha revelada foi para o fundo');
});
