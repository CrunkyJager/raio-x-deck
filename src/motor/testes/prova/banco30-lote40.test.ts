// src/motor/testes/prova/banco30-lote40.test.ts — T69 lote 40: banco de 30 por frequência (brancas/verdes: Stroke of Midnight, Serra the
// Benevolent, The Great Henge, Anara, Arwen, Dionus, Hollowhenge Overlord, Tolsimir, Howling Moon, Damning Verdict; vermelhas: All Will Be One,
// Annie Joins Up, Zada, Siege-Gang Lieutenant, Ancestors' Aid, Blazing Crescendo, Crimson Wisps, Might of the Meek, Reckless Ransacking, Run Amok,
// Stun, Sudden Breakthrough, Ancestral Anger, Electroduplicate, Empty the Warrens, Impolite Entrance, Mana Geyser, Renegade Tactics;
// Commander's Sphere, Unclaimed Territory).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes (terreno básico).
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1 (sem nada para fazer o motor anda sozinho para o combate).
import { appendFileSync } from 'node:fs';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const LOG = process.env.LOG40;
const loga = (f: (p: any) => number) => (p: any) => { const k = f(p); if (LOG) appendFileSync(LOG, `${p.tipo} -> ${k} :: ${JSON.stringify(p.ops).slice(0, 300)}\n`); return k; };
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const vida = (e: any, j: number) => e.jogs[j].vida;
const nomeOp = (re: RegExp) => (p: any) => p.ops.findIndex((o: any) => re.test(JSON.stringify(o)));
/** anda só até as disparadas irem à pilha, sem sair do passo atual */
const segue = (e: any) => { const { passo, n } = e.turno; e.perg = null; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, quem: string[], f = (_p: any) => -1) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(loga(f))); };
const passoFinal = (e: any, f = (_p: any) => -1) => { andaAte(e, 'final', f); M.avancar(e); resolveTudo(e, loga(f)); };
const opCompra = (e: any, n = 1, f = (_p: any) => -1) => { M.comprar(e, 1, n); segue(e); resolveTudo(e, loga(f)); };
const ganha = (e: any, q: number, f = (_p: any) => -1) => { M.ganharVida(e, 0, q); segue(e); resolveTudo(e, loga(f)); };
/** passa pelo turno do oponente e para no passo pedido do meu próximo turno */
const meuProximo = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra'); andaAte(e, 'manutencao', loga(f)); igual(e.turno.ativo, 0, 'meu turno'); if (passo !== 'manutencao') andaAte(e, passo, loga(f)); };
const doOponente = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); if (passo !== 'manutencao') andaAte(e, passo, loga(f)); };
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, loga(f)); };
/** conjura pelo custo normal (normal = true) ou pelo alternativo, quando a carta oferece os dois */
const jogaCusto = (e: any, n: string, normal: boolean, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && !!o.normal === normal); resolveTudo(e, loga(f)); };
/** não ataca: fecha a declaração de atacantes vazia */
const semAtacar = (e: any) => { ate(e, 'atacar'); fecha(e, 'atacar'); };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, loga(f)); };
const temAtivar = (e: any, n: string) => { if (!e.perg && !e.fim) M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const tipoEsc = (re: RegExp) => (p: any) => /tipo|escolh/i.test(p.tipo) ? Math.max(0, nomeOp(re)(p)) : -1;
const oponenteConjura = (e: any, nome: string, ilhas = 4) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < ilhas; i++) e.por(1, 'Island'); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome);
  if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
  for (let g = 0; e.perg && e.perg.j !== 0 && e.pilha.length && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
};

const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const A: any = [0, 'Ornithopter'];
const tesouros = (e: any, j = 0) => fichas(e, j).filter((o: any) => o.n === 'Treasure');
const bears = (e: any, j = 0) => objN(e, j, 'Grizzly Bears');
/** quem o oponente pode pôr para bloquear quando eu ataco com `quem` */
const bloqueadores = (e: any, quem: string[]) => { let r: string[] = []; ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => { if (p.tipo !== 'bloquear') return -1; r = p.ops.filter((o: any) => o.a !== 'pronto').map((o: any) => e.objs[o.id ?? o.b ?? o.o]?.n); return p.ops.findIndex((o: any) => o.a === 'pronto'); }); return r; };
const inicioCombate = (e: any, f = (_p: any) => -1) => { andaAte(e, 'inicioCombate', f); M.avancar(e); resolveTudo(e, loga(f)); };

// ---------- brancas e verdes ----------
prova('Stroke of Midnight', 'destrói a permanente não-terreno alvo; o controlador cria um Humano 1/1 branco', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Plains'), [1, 'Sol Ring'], [1, 'Island']], mao: [[0, 'Stroke of Midnight'], A] }); joga(e, 'Stroke of Midnight', alvoN(e, 'Sol Ring', 1));
  ok(naZona(e, 1, 'cemiterio').includes('Sol Ring'), 'destruído'); const f = fichas(e, 1); igual(f.length, 1, 'ficha do oponente'); igual(pt(e, f[0]), [1, 1]); ok(/^Human/.test(f[0].n), 'Humano'); igual(fichas(e, 0).length, 0);
  const t = cena({ campo: [...terrenos(3, 0, 'Plains'), [1, 'Island']], mao: [[0, 'Stroke of Midnight'], A] }); ok(!podeConjurar(t, 'Stroke of Midnight'), 'terreno não é alvo');
});
prova('Serra the Benevolent', '+2: suas criaturas com voar +1/+1; −3: Anjo 4/4 com voar e vigilância; −6: emblema (com criatura, dano não leva a vida abaixo de 1)', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Plains'), [0, 'Serra Angel'], [0, 'Grizzly Bears']], mao: [[0, 'Serra the Benevolent'], A] }); joga(e, 'Serra the Benevolent');
  const s = objN(e, 0, 'Serra the Benevolent'); igual((s.marc as any).loyalty, 4, 'lealdade 4'); ativa(e, 'Serra the Benevolent', 0); resolveTudo(e);
  igual((s.marc as any).loyalty, 6, '+2'); igual(pt(e, objN(e, 0, 'Serra Angel')), [5, 5], 'voadora +1/+1'); igual(pt(e, bears(e)), [2, 2], 'sem voar não');
  const f = cena({ campo: [[0, 'Serra the Benevolent']], mao: [A] }); const sf = objN(f, 0, 'Serra the Benevolent'); (sf.marc as any).loyalty = 4; M.avancar(f); ativa(f, 'Serra the Benevolent', 1); resolveTudo(f);
  igual((sf.marc as any).loyalty, 1, '−3'); const a = fichas(f); igual(a.length, 1); igual(pt(f, a[0]), [4, 4]); ok(M.temKw(f, a[0], 'voar') && M.temKw(f, a[0], 'vigilancia'), 'voar e vigilância');
  const g = cena({ campo: [[0, 'Serra the Benevolent'], [0, 'Grizzly Bears'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt'], [0, 'Lightning Bolt'], A] }); const sg = objN(g, 0, 'Serra the Benevolent'); (sg.marc as any).loyalty = 6;
  M.avancar(g); ativa(g, 'Serra the Benevolent', 2); resolveTudo(g); g.jogs[0].vida = 2; conj(g, 'Lightning Bolt'); resolveTudo(g, alvoJ(0)); igual(vida(g, 0), 1, 'com criatura: fica em 1'); ok(!g.fim, 'vivo');
  const h = cena({ campo: [[0, 'Serra the Benevolent'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt'], A] }); const sh = objN(h, 0, 'Serra the Benevolent'); (sh.marc as any).loyalty = 6;
  M.avancar(h); ativa(h, 'Serra the Benevolent', 2); resolveTudo(h); h.jogs[0].vida = 2; conj(h, 'Lightning Bolt'); resolveTudo(h, alvoJ(0)); ok(vida(h, 0) < 1, 'sem criatura o emblema não segura');
});
reprovada('The Great Henge', 'custa {X} a menos (X = maior poder entre suas criaturas); {T}: {G}{G} e ganha 2; criatura não-ficha sua entra: +1/+1 nela e compra 1', 'o {T}: {G}{G} + 2 de vida não paga nada: só com o Henge no campo o Grizzly Bears não aparece para conjurar', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Forest'), [0, 'Hill Giant']], mao: [[0, 'The Great Henge']] }); ok(podeConjurar(e, 'The Great Henge'), 'poder 3: sai por 6');
  const c = cena({ campo: [...terrenos(5, 0, 'Forest'), [0, 'Hill Giant']], mao: [[0, 'The Great Henge'], A] }); ok(!podeConjurar(c, 'The Great Henge'), 'com 5 não');
  const t = cena({ campo: [[0, 'The Great Henge'], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Grizzly Bears'], A] }); const t0 = mao(t); joga(t, 'Grizzly Bears'); igual(mais1(bears(t)), 1, '+1/+1 no Urso'); igual(mao(t) - t0, 0, 'saiu o Urso, comprou 1');
  const h = cena({ campo: [[0, 'The Great Henge']], mao: [[0, 'Grizzly Bears'], A] }); joga(h, 'Grizzly Bears'); igual(vida(h, 0), 42, '{G}{G} e 2 de vida');
});
prova('Anara, Wolvid Familiar', 'no seu turno, comandantes que você controla têm indestrutível', () => {
  const e = cena({ cmd: ['Sram, Senior Edificer'], campo: [[0, 'Anara, Wolvid Familiar'], [0, 'Grizzly Bears']] }); const s = e.por(0, 'Sram, Senior Edificer'); s.cmd = true;
  ok(M.temKw(e, s, 'indestrutivel'), 'no meu turno'); ok(!M.temKw(e, bears(e), 'indestrutivel') && !M.temKw(e, objN(e, 0, 'Anara, Wolvid Familiar'), 'indestrutivel'), 'só comandante');
  doOponente(e, 'principal1', semBloqueio()); igual(e.turno.ativo, 1); ok(!M.temKw(e, s, 'indestrutivel'), 'no turno do oponente não');
});
prova('Arwen, Weaver of Hope', 'cada outra criatura sua entra com marcadores +1/+1 iguais à resistência da Arwen', () => {
  const e = cena({ campo: [[0, 'Arwen, Weaver of Hope'], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Grizzly Bears'], A] }); igual(pt(e, objN(e, 0, 'Arwen, Weaver of Hope')), [2, 1]);
  joga(e, 'Grizzly Bears'); igual(mais1(bears(e)), 1, 'resistência 1: 1 marcador'); igual(mais1(objN(e, 0, 'Arwen, Weaver of Hope')), 0, 'ela não');
  const f = cena({ campo: [[0, 'Arwen, Weaver of Hope', { obj: { marc: { '+1/+1': 2 } } }], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Grizzly Bears'], A] }); joga(f, 'Grizzly Bears'); igual(mais1(bears(f)), 3, 'resistência 3: 3 marcadores');
});
prova('Dionus, Elvish Archdruid', 'Elfos seus: quando viram no seu turno, desviram e ganham +1/+1 (uma vez por turno)', () => {
  const e = cena({ campo: [[0, 'Dionus, Elvish Archdruid'], [0, 'Llanowar Elves']], mao: [[0, 'Sol Ring'], [0, 'Elvish Mystic'], A] }); const el = objN(e, 0, 'Llanowar Elves');
  joga(e, 'Sol Ring'); ok(noCampo(e, 0).includes('Sol Ring'), 'Elfo pagou o Sol Ring'); ok(!el.virada, 'desvirou'); igual(mais1(el), 1, '+1/+1');
  joga(e, 'Elvish Mystic'); ok(noCampo(e, 0).includes('Elvish Mystic'), 'pagou de novo'); ok(el.virada, '2ª vez no turno: fica virado'); igual(mais1(el), 1, 'sem outro marcador');
});
prova('Hollowhenge Overlord', 'lampejo; na sua manutenção: um Lobo 2/2 verde por Lobo ou Lobisomem seu', () => {
  const e = cena({ campo: [[0, 'Hollowhenge Overlord'], [0, 'Grizzly Bears']] }); ok(M.temKw(e, objN(e, 0, 'Hollowhenge Overlord'), 'lampejo'), 'lampejo');
  semAtacar(e); meuProximo(e, 'compra', semBloqueio()); const f = fichas(e); igual(f.length, 1, '1 Lobo (o Overlord)'); igual(pt(e, f[0]), [2, 2]); ok(/^Wolf/.test(f[0].n), 'Lobo');
  semAtacar(e); meuProximo(e, 'compra', semBloqueio()); igual(fichas(e).length, 3, 'na seguinte: 2 Lobos → mais 2');
});
reprovada('Tolsimir, Friend to Wolves', 'entra: cria Voja 3/3 lendário; Lobo seu entra: ganha 3 e ele luta com até uma criatura que você não controla', 'a ficha lendária sai como "Wolf Token", sem o nome Voja, Friend to Elves (o resto passa: 3/3 lendário, +3 de vida, luta)', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Forest'], [0, 'Plains'], ...terrenos(2, 0, 'Wastes'), [1, 'Grizzly Bears']], mao: [[0, 'Tolsimir, Friend to Wolves'], A] });
  joga(e, 'Tolsimir, Friend to Wolves', alvoN(e, 'Grizzly Bears', 1)); const v = fichas(e); igual(v.length, 1); igual(pt(e, v[0]), [3, 3]);
  ok((M.dadoDe(e, v[0]).super || []).includes('Legendary'), 'lendário'); igual(vida(e, 0), 43, '+3'); ok(naZona(e, 1, 'cemiterio').includes('Grizzly Bears'), 'lutou e matou o Urso'); igual(v[0].dano, 2, 'levou 2'); igual(v[0].n, 'Voja, Friend to Elves', 'nome da ficha');
});
prova('Howling Moon', 'início do combate no seu turno: Lobo/Lobisomem alvo seu +2/+2; oponente conjura a 2ª mágica no turno: Lobo 2/2', () => {
  const e = cena({ campo: [[0, 'Howling Moon'], [0, 'Hollowhenge Overlord'], [0, 'Grizzly Bears']] }); inicioCombate(e, alvoN(e, 'Hollowhenge Overlord')); igual(pt(e, objN(e, 0, 'Hollowhenge Overlord')), [6, 6], '+2/+2');
  igual(pt(e, bears(e)), [2, 2]);
  const o = cena({ campo: [[0, 'Howling Moon']] }); for (let i = 0; i < 3; i++) o.por(1, 'Ornithopter', { zona: 'mao' }); o.turno.ativo = 1; (o as any).perg = null; M.avancar(o);
  const opConj = () => { igual(o.perg.j, 1, 'vez do oponente'); respE(o, (x: any) => x.a === 'conjurar'); resolveTudo(o); };
  opConj(); igual(fichas(o).length, 0, '1ª mágica: nada'); opConj(); const f = fichas(o); igual(f.length, 1, '2ª mágica: Lobo'); igual(pt(o, f[0]), [2, 2]); opConj(); igual(fichas(o).length, 1, '3ª: nada');
});
prova('Damning Verdict', 'destrói todas as criaturas sem marcadores', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Plains'), [0, 'Grizzly Bears', { obj: { marc: { '+1/+1': 1 } } }], [0, 'Serra Angel'], [1, 'Hill Giant'], [1, 'Sol Ring']], mao: [[0, 'Damning Verdict'], A] });
  joga(e, 'Damning Verdict'); ok(noCampo(e, 0).includes('Grizzly Bears'), 'com marcador fica'); ok(naZona(e, 0, 'cemiterio').includes('Serra Angel') && naZona(e, 1, 'cemiterio').includes('Hill Giant'), 'sem marcador morre');
  ok(noCampo(e, 1).includes('Sol Ring'), 'não-criatura fica');
});

// ---------- vermelhas ----------
prova('All Will Be One', 'você põe marcadores em permanente ou jogador: esse tanto de dano em oponente, criatura ou planeswalker de oponente alvo', () => {
  const e = cena({ campo: [[0, 'All Will Be One'], [0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [A] }); M.avancar(e);
  M.porMarcadores(e, bears(e), '+1/+1', 2); segue(e); resolveTudo(e, alvoJ(1)); igual(vida(e, 1), 38, '2 marcadores: 2 de dano no oponente');
  M.porMarcadores(e, bears(e), '+1/+1', 3); segue(e); resolveTudo(e, alvoN(e, 'Hill Giant', 1)); ok(naZona(e, 1, 'cemiterio').includes('Hill Giant'), '3 marcadores: 3 de dano na criatura');
  const a = cena({ campo: [[0, 'All Will Be One'], [0, 'Arwen, Weaver of Hope'], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Grizzly Bears'], A] }); joga(a, 'Grizzly Bears', alvoJ(1)); igual(vida(a, 1), 39, 'criatura entra com marcador (Arwen): 1 de dano');
});
prova('Annie Joins Up', 'entra: 5 de dano em criatura ou planeswalker de oponente alvo; habilidade disparada de criatura lendária sua dispara mais uma vez', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Forest'], [0, 'Plains'], [0, 'Wastes'], [0, 'Lyra, Archangel of Dawn'], [1, 'Serra Angel']], mao: [[0, 'Annie Joins Up'], A] });
  joga(e, 'Annie Joins Up', alvoN(e, 'Serra Angel', 1)); ok(naZona(e, 1, 'cemiterio').includes('Serra Angel'), '5 de dano mata o 4/4');
  ganha(e, 1); igual(mais1(objN(e, 0, 'Lyra, Archangel of Dawn')), 2, 'gatilho da Lyra duas vezes');
  const c = cena({ campo: [[0, 'Annie Joins Up'], [0, 'Valkyrie Harbinger'], [0, 'Lyra, Archangel of Dawn']] }); semAtacar(c); ganha(c, 4); igual(mais1(objN(c, 0, 'Lyra, Archangel of Dawn')), 2); passoFinal(c); igual(fichas(c).length, 1, 'não-lendária (Valkyrie) dispara uma vez só');
});
prova('Zada, Hedron Grinder', 'mágica instantânea/feitiço sua que mira só a Zada: copia para cada outra criatura sua que ela poderia mirar', () => {
  const e = cena({ campo: [[0, 'Zada, Hedron Grinder'], [0, 'Grizzly Bears'], [0, 'Hill Giant'], [1, 'Serra Angel'], [0, 'Mountain']], mao: [[0, 'Crimson Wisps'], A] }); const m0 = mao(e);
  joga(e, 'Crimson Wisps', alvoN(e, 'Zada, Hedron Grinder')); ok(['Zada, Hedron Grinder', 'Grizzly Bears', 'Hill Giant'].every(n => M.temKw(e, objN(e, 0, n), 'pressa')), 'as 3 com pressa');
  ok(!M.temKw(e, objN(e, 1, 'Serra Angel'), 'pressa'), 'do oponente não'); igual(mao(e) - m0, -1 + 3, '3 compras');
  const s = cena({ campo: [[0, 'Zada, Hedron Grinder'], [0, 'Grizzly Bears'], [0, 'Hill Giant'], [0, 'Mountain']], mao: [[0, 'Crimson Wisps'], A] }); const s0 = mao(s);
  joga(s, 'Crimson Wisps', alvoN(s, 'Grizzly Bears')); ok(!M.temKw(s, objN(s, 0, 'Hill Giant'), 'pressa'), 'mirando outra: sem cópia'); igual(mao(s) - s0, 0);
});
prova('Siege-Gang Lieutenant', 'tenente: início do combate no seu turno com o comandante: 2 Goblins 1/1 com pressa; {2}, sacrifica um Goblin: 1 de dano em qualquer alvo', () => {
  const e = cena({ cmd: ['Sram, Senior Edificer'], campo: [[0, 'Siege-Gang Lieutenant']] }); const s = e.por(0, 'Sram, Senior Edificer'); s.cmd = true;
  inicioCombate(e); const g = fichas(e); igual(g.length, 2, '2 Goblins'); igual(pt(e, g[0]), [1, 1]); ok(/^Goblin/.test(g[0].n), 'Goblin'); ok(M.temKw(e, g[0], 'pressa') && M.temKw(e, g[1], 'pressa'), 'pressa');
  const c = cena({ cmd: ['Sram, Senior Edificer'], campo: [[0, 'Siege-Gang Lieutenant']] }); inicioCombate(c); igual(fichas(c).length, 0, 'sem comandante no campo: nada');
  const a = cena({ campo: [[0, 'Siege-Gang Lieutenant'], [0, 'Goblin King'], [0, 'Wastes'], [0, 'Wastes']], mao: [A] }); M.avancar(a); ativa(a, 'Siege-Gang Lieutenant'); resolveTudo(a, ou(alvoJ(1), pega(a, 'Goblin King')));
  ok(naZona(a, 0, 'cemiterio').includes('Goblin King'), 'sacrificou um Goblin'); igual(vida(a, 1), 39, '1 de dano');
  const u = cena({ campo: [[0, 'Siege-Gang Lieutenant'], [0, 'Wastes'], [0, 'Wastes']], mao: [A] }); M.avancar(u); ativa(u, 'Siege-Gang Lieutenant'); resolveTudo(u, ou(alvoJ(1), pega(u, 'Siege-Gang Lieutenant')));
  ok(naZona(u, 0, 'cemiterio').includes('Siege-Gang Lieutenant'), 'sacrificou a si mesmo'); igual(vida(u, 1), 39, 'ainda causa 1 de dano (última informação conhecida)');
  const n = cena({ campo: [[0, 'Siege-Gang Lieutenant'], [0, 'Grizzly Bears'], [0, 'Wastes'], [0, 'Wastes']], mao: [A] }); M.avancar(n); ativa(n, 'Siege-Gang Lieutenant'); resolveTudo(n, ou(alvoJ(1), pega(n, 'Grizzly Bears'), pega(n, 'Siege-Gang Lieutenant')));
  ok(noCampo(n, 0).includes('Grizzly Bears'), 'Urso não é Goblin: não serve de custo');
});
for (const n of ["Ancestors' Aid", 'Sudden Breakthrough']) prova(n, 'criatura alvo +2/+0 e iniciativa até o fim do turno; cria um Tesouro', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, n], A] }); joga(e, n, alvoN(e, 'Grizzly Bears'));
  igual(pt(e, bears(e)), [4, 2]); ok(M.temKw(e, bears(e), 'primeiroAtaque'), 'iniciativa'); igual(tesouros(e).length, 1, 'Tesouro');
});
prova('Reckless Ransacking', 'criatura alvo +3/+2 até o fim do turno; cria um Tesouro', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Reckless Ransacking'], A] }); joga(e, 'Reckless Ransacking', alvoN(e, 'Grizzly Bears'));
  igual(pt(e, bears(e)), [5, 4]); igual(tesouros(e).length, 1, 'Tesouro');
});
prova('Blazing Crescendo', 'criatura alvo +3/+1; exila o topo do grimório e pode jogá-lo até o fim do seu próximo turno', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Blazing Crescendo'], A] }); const g0 = e.jogs[0].zonas.grimorio.length;
  joga(e, 'Blazing Crescendo', alvoN(e, 'Grizzly Bears')); igual(pt(e, bears(e)), [5, 3]); igual(naZona(e, 0, 'exilio'), ['Wastes'], 'topo exilado'); igual(g0 - e.jogs[0].zonas.grimorio.length, 1);
  ok(e.perg.ops.some((o: any) => o.a === 'terreno' && e.objs[o.id].zona === 'exilio'), 'pode jogar o terreno exilado');
});
prova('Crimson Wisps', 'criatura alvo fica vermelha e ganha pressa; compra 1', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears', { doente: true }], [0, 'Mountain']], mao: [[0, 'Crimson Wisps'], A] }); const m0 = mao(e); joga(e, 'Crimson Wisps', alvoN(e, 'Grizzly Bears'));
  ok(M.temKw(e, bears(e), 'pressa'), 'pressa'); igual(M.coresEntre(e, [bears(e)]), ['R'], 'só vermelha'); igual(mao(e) - m0, 0, 'saiu 1, comprou 1');
  ataca(e, ['Grizzly Bears']); igual(vida(e, 1), 38, 'atacou no turno em que entrou');
});
prova('Might of the Meek', 'criatura alvo ganha atropelar; +1/+0 se você controla um Rato (Mouse); compra 1', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Mountain']], mao: [[0, 'Might of the Meek'], A] }); const m0 = mao(e); joga(e, 'Might of the Meek', alvoN(e, 'Grizzly Bears'));
  ok(M.temKw(e, bears(e), 'atropelar'), 'atropelar'); igual(pt(e, bears(e)), [2, 2], 'sem Mouse: sem bônus'); igual(mao(e) - m0, 0);
  const f = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Realmwalker'], [0, 'Mountain']], mao: [[0, 'Might of the Meek'], A] }); joga(f, 'Might of the Meek', alvoN(f, 'Grizzly Bears')); igual(pt(f, bears(f)), [3, 2], 'com Mouse (metamorfo): +1/+0');
});
prova('Run Amok', 'criatura atacante alvo +3/+3 e atropelar', () => {
  const c = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Run Amok'], A] }); ok(!podeConjurar(c, 'Run Amok'), 'fora do combate não tem alvo');
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Hill Giant'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Run Amok']] }); ate(e, 'atacar'); atacaCom(e, bears(e));
  M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'pronto'), (x: any) => x.turno.passo !== 'atacantes'); igual(e.turno.passo, 'atacantes'); conj(e, 'Run Amok'); resolveTudo(e, alvoN(e, 'Grizzly Bears'));
  igual(pt(e, bears(e)), [5, 5]); ok(M.temKw(e, bears(e), 'atropelar'), 'atropelar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 35, 'bateu 5');
});
for (const n of ['Stun', 'Renegade Tactics']) prova(n, 'criatura alvo não pode bloquear neste turno; compra 1', () => {
  const c = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Hill Giant']] }); ok(bloqueadores(c, ['Grizzly Bears']).includes('Hill Giant'), 'controle: o Gigante pode bloquear');
  const e = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Hill Giant'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, n], A] }); const m0 = mao(e); joga(e, n, alvoN(e, 'Hill Giant', 1)); igual(mao(e) - m0, 0, 'saiu 1, comprou 1');
  ok(!bloqueadores(e, ['Grizzly Bears']).includes('Hill Giant'), 'não pode bloquear'); igual(vida(e, 1), 38);
});
prova('Ancestral Anger', 'criatura alvo ganha atropelar e +X/+0 (X = 1 + Ancestral Anger no seu cemitério); compra 1', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Ancestral Anger'], [0, 'Ancestral Anger'], A] }); const m0 = mao(e);
  joga(e, 'Ancestral Anger', alvoN(e, 'Grizzly Bears')); igual(pt(e, bears(e)), [3, 2], '+1/+0'); ok(M.temKw(e, bears(e), 'atropelar'), 'atropelar'); igual(mao(e) - m0, 0);
  joga(e, 'Ancestral Anger', alvoN(e, 'Grizzly Bears')); igual(pt(e, bears(e)), [5, 2], 'a 2ª dá +2/+0');
});
prova('Electroduplicate', 'ficha cópia da criatura alvo sua, com pressa e "no início do passo final, sacrifique"; flashback {2}{R}{R}', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], ...terrenos(7, 0, 'Mountain')], mao: [[0, 'Electroduplicate'], A] }); joga(e, 'Electroduplicate', alvoN(e, 'Grizzly Bears'));
  let f = fichas(e); igual(f.length, 1); igual(f[0].n, 'Grizzly Bears'); igual(pt(e, f[0]), [2, 2]); ok(M.temKw(e, f[0], 'pressa'), 'pressa'); ok(naZona(e, 0, 'cemiterio').includes('Electroduplicate'));
  conj(e, 'Electroduplicate'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && !e.objs[o.o].ficha) : -1); igual(fichas(e).length, 2, 'flashback: outra cópia');
  ok(naZona(e, 0, 'exilio').includes('Electroduplicate'), 'exilada depois do flashback'); igual(e.campo.filter((i: number) => e.objs[i].n === 'Mountain' && e.objs[i].virada).length, 7, '{2}{R} + {2}{R}{R}');
  semAtacar(e); passoFinal(e); igual(fichas(e).length, 0, 'sacrificadas no passo final'); ok(noCampo(e, 0).includes('Grizzly Bears'), 'a original fica');
});
prova('Empty the Warrens', 'cria dois Goblins 1/1 vermelhos; rajada', () => {
  const e = cena({ campo: terrenos(4, 0, 'Mountain'), mao: [[0, 'Empty the Warrens'], A] }); joga(e, 'Empty the Warrens'); const g = fichas(e); igual(g.length, 2); igual(pt(e, g[0]), [1, 1]); ok(/^Goblin/.test(g[0].n), 'Goblin');
  const s = cena({ campo: terrenos(4, 0, 'Mountain'), mao: [[0, 'Empty the Warrens'], A, A] }); joga(s, 'Ornithopter'); joga(s, 'Empty the Warrens'); igual(fichas(s).length, 4, '1 mágica antes: 1 cópia');
});
prova('Impolite Entrance', 'criatura alvo ganha atropelar e pressa; compra 1', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Mountain']], mao: [[0, 'Impolite Entrance'], A] }); const m0 = mao(e); joga(e, 'Impolite Entrance', alvoN(e, 'Grizzly Bears'));
  ok(M.temKw(e, bears(e), 'atropelar') && M.temKw(e, bears(e), 'pressa'), 'atropelar e pressa'); igual(mao(e) - m0, 0);
});
prova('Mana Geyser', '{R} por terreno virado dos oponentes', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Mountain'), [1, 'Island', { virada: true }], [1, 'Island', { virada: true }], [1, 'Island', { virada: true }], [1, 'Island'], [0, 'Wastes', { virada: true }], [1, 'Sol Ring', { virada: true }]], mao: [[0, 'Mana Geyser'], [0, 'Hill Giant'], A] });
  joga(e, 'Mana Geyser'); igual(e.jogs[0].reserva.R, 3, '3 terrenos virados do oponente');
});

// ---------- artefato e terreno ----------
prova("Commander's Sphere", '{T}: uma mana de cor da identidade do seu comandante; sacrifica: compra 1', () => {
  const e = cena({ cmd: ['Sram, Senior Edificer'], campo: [[0, "Commander's Sphere"]], mao: [[0, 'Authority of the Consuls'], [0, 'Llanowar Elves'], A] }); ok(!podeConjurar(e, 'Llanowar Elves'), 'comandante branco: não dá {G}');
  joga(e, 'Authority of the Consuls'); ok(noCampo(e, 0).includes('Authority of the Consuls'), 'pagou {W}');
  const m0 = mao(e); ativa(e, "Commander's Sphere"); resolveTudo(e); ok(naZona(e, 0, 'cemiterio').includes("Commander's Sphere"), 'sacrificada'); igual(mao(e) - m0, 1, 'comprou');
});
prova('Unclaimed Territory', 'ao entrar escolha um tipo de criatura; {T}: {C}; {T}: qualquer cor só para criatura do tipo', () => {
  const e = cena({ campo: [[0, 'Wastes']], mao: [[0, 'Unclaimed Territory'], [0, 'Grizzly Bears'], [0, 'Llanowar Elves']] });
  jogaTerreno(e, 'Unclaimed Territory', tipoEsc(/Bear/)); igual(objN(e, 0, 'Unclaimed Territory').escolha, { tipo: 'Bear' }); ok(!podeConjurar(e, 'Llanowar Elves'), 'Elfo ({G}) não sai');
  joga(e, 'Grizzly Bears'); ok(noCampo(e, 0).includes('Grizzly Bears'), 'Urso pago com a cor do Território');
  const m = cena({ campo: [[0, 'Unclaimed Territory']], mao: [[0, 'Sol Ring']] }); joga(m, 'Sol Ring'); ok(noCampo(m, 0).includes('Sol Ring'), '{C} paga qualquer coisa');
});
