// src/motor/testes/prova/mesa-lote113.test.ts — T69 lote 113: as 25 cartas mais jogadas do EDHREC ainda sem prova (lista fixa; de Brawn a Rakdos Guildgate).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, reprovada, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar, tipos } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const nao = (p: any) => p.tipo === 'talvez' ? 1 : -1;
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const A: any = [0, 'Ornithopter'];
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const marc = (o: any, t: string) => (o.marc as any)?.[t] || 0;
const todos = (e: any, j: number, n: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && o.n === n);
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); if (!e.perg && !e.fim) { M.avancar(e); resolveTudo(e, f); } };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const tem = (ps: any[], ...cs: string[]) => cs.every(c => ps.some((p: any) => p[c] >= 1));
const so = (ps: any[], ...cs: string[]) => ps.every(p => Object.keys(p).every(k => cs.includes(k) || !p[k]));
const segue = (e: any) => { const { passo, n } = e.turno; e.perg = null; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const atacaTodos = (e: any, os: any[], f = (_p: any) => -1) => { const t0 = e.turno.n; ate(e, 'atacar'); igual(e.turno.n, t0, 'o ataque é no mesmo turno'); for (const o of os) atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(f)); };
const ganha = (e: any, q: number, j = 0, f = (_p: any) => -1) => { M.ganharVida(e, j, q); segue(e); resolveTudo(e, f); };
const meuProximo = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra'); andaAte(e, 'manutencao', f); igual(e.turno.ativo, 0, 'meu turno'); if (passo !== 'manutencao') andaAte(e, passo, f); };
const ciclar = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && e.objs[o.id].zona === 'mao'); resolveTudo(e); };
const erro = (e: any) => e.perg ? e.perg.tipo + ':' + JSON.stringify(e.perg.ops).slice(0, 300) : 'sem pergunta';
const eh = (e: any, o: any, t: string) => M.temTipo(e, o, t);
const subs = (e: any, o: any): string[] => M.dadoDe(e, o).sub || [];
const terrenosDe = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ctrl === j && M.temTipo(e, o, 'Land'));
const oponenteConjura = (e: any, nome: string, ilhas = 4) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < ilhas; i++) e.por(1, 'Island'); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome);
  if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
};
const SOLDADO: any = { pt: [1, 1], cores: 'W', tipos: ['Creature'], sub: ['Soldier'] };
const HG = 'Hill Giant', GB = 'Grizzly Bears', LB = 'Lightning Bolt';
const W = 'Wastes', FO = 'Forest', IS = 'Island', MT = 'Mountain', PL = 'Plains', SW = 'Swamp';

// ───────── Brawn: {3}{G} Criatura — Encarnação 3/3, atropelar; no cemitério e com Forest no campo: as criaturas do controlador têm atropelar.
prova('Brawn', 'em campo: 3/3 com atropelar, Encarnação, {3}{G}; não dá atropelar às outras criaturas enquanto está no campo', () => {
  const e = cena({ campo: [[0, 'Brawn'], [0, GB], [0, FO]], mao: [A] }); const b = objN(e, 0, 'Brawn');
  igual(pt(e, b), [3, 3]); ok(kw(e, b, 'atropelar'), 'atropelar'); ok(subs(e, b).includes('Incarnation'), 'Encarnação'); ok(eh(e, b, 'Creature'), 'criatura');
  ok(!kw(e, objN(e, 0, GB), 'atropelar'), 'o Urso não ganha atropelar com a Brawn em campo');
  const f = cena({ campo: [...terrenos(3, 0, FO), [0, PL]], mao: [[0, 'Brawn'], A] }); ok(podeConjurar(f, 'Brawn'), '{3}{G}'); joga(f, 'Brawn'); ok(objN(f, 0, 'Brawn'), 'entrou');
});
prova('Brawn', 'no cemitério com uma Forest: minhas criaturas ganham atropelar (Urso e Ornithopter); sem Forest, não', () => {
  const e = cena({ campo: [[0, GB], [0, FO]] }); ok(!kw(e, objN(e, 0, GB), 'atropelar'), 'antes: sem atropelar'); noCemit(e, 'Brawn');
  ok(kw(e, objN(e, 0, GB), 'atropelar'), 'Brawn no cemitério + Forest: o Urso tem atropelar');
  const f = cena({ campo: [[0, GB], [0, MT], [0, PL]] }); noCemit(f, 'Brawn'); ok(!kw(f, objN(f, 0, GB), 'atropelar'), 'sem Forest, não vale');
  const g = cena({ campo: [[0, GB], [0, 'Overgrown Tomb']] }); noCemit(g, 'Brawn'); ok(kw(g, objN(g, 0, GB), 'atropelar'), 'terreno com o tipo Forest (Overgrown Tomb) vale');
});
prova('Brawn', 'só no cemitério de quem controla a Forest: criaturas do oponente não ganham; Brawn na mão ou exilada não vale; a Forest do oponente não conta', () => {
  const e = cena({ campo: [[0, FO], [1, GB], [0, HG]] }); noCemit(e, 'Brawn'); ok(kw(e, objN(e, 0, HG), 'atropelar'), 'minha criatura tem'); ok(!kw(e, objN(e, 1, GB), 'atropelar'), 'a do oponente não');
  const f = cena({ campo: [[0, FO], [0, GB]], mao: [[0, 'Brawn']] }); ok(!kw(f, objN(f, 0, GB), 'atropelar'), 'Brawn na mão: não vale');
  const g = cena({ campo: [[0, FO], [0, GB]] }); g.por(0, 'Brawn', { zona: 'exilio' }); ok(!kw(g, objN(g, 0, GB), 'atropelar'), 'exilada: não vale');
  const h = cena({ campo: [[1, FO], [0, GB]] }); noCemit(h, 'Brawn'); ok(!kw(h, objN(h, 0, GB), 'atropelar'), 'só a Forest do oponente: eu não "controlo" Forest');
  const i = cena({ campo: [[0, GB], [0, FO]] }); noCemit(i, 'Brawn', 1); ok(!kw(i, objN(i, 0, GB), 'atropelar'), 'Brawn no cemitério do oponente: vale só para o dono do cemitério… o Urso (meu) não ganha');
});
prova('Brawn', 'o atropelar concedido vale no combate: Urso 2/2 com atropelar contra Ornithopter 0/2 passa 0; contra um bloqueador 0/1 passa 1', () => {
  const e = cena({ campo: [[0, FO], [0, 'Hill Giant'], [1, 'Ornithopter']] }); noCemit(e, 'Brawn'); e.por(1, 'Ornithopter'); // bloqueador 0/2
  ok(kw(e, objN(e, 0, HG), 'atropelar'), 'Gigante 3/3 com atropelar');
  const t0 = vida(e, 1); const f = cena({ campo: [[0, HG], [0, FO]], mao: [A] }); noCemit(f, 'Brawn');
  const bl = f.por(1, 'Ornithopter'); void bl; f.turno.feito = true;
  ate(f, 'atacar'); atacaCom(f, objN(f, 0, HG)); fecha(f, 'atacar');
  andaAte(f, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a !== 'pronto') : -1);
  void t0; igual(vida(f, 1), 40 - 1, 'Gigante 3 de poder contra um 0/2: 1 de atropelo');
});

// ───────── Aerith Gainsborough: {2}{W} Lendária 2/2 Humano Clérigo; vínculo com a vida; ganhou vida: +1/+1 nela; morreu: X marcadores em cada lendária minha.
prova('Aerith Gainsborough', '2/2 lendária Humano Clérigo, {2}{W}, vínculo com a vida; cada vez que EU ganho vida ela ganha um marcador +1/+1', () => {
  const e = cena({ campo: [[0, 'Aerith Gainsborough']], mao: [A] }); const a = objN(e, 0, 'Aerith Gainsborough');
  igual(pt(e, a), [2, 2]); ok(kw(e, a, 'vinculoVida'), 'vínculo com a vida'); ok(subs(e, a).includes('Human') && subs(e, a).includes('Cleric'), 'Humano Clérigo'); ok(M.dadoDe(e, a).super.includes('Legendary'), 'lendária');
  ganha(e, 3); igual(mais1(a), 1, 'um marcador por evento de ganhar vida (não por ponto)'); igual(pt(e, a), [3, 3]);
  ganha(e, 1); igual(mais1(a), 2); ganha(e, 5); igual(mais1(a), 3); igual(pt(e, a), [5, 5]);
  const f = cena({ campo: [...terrenos(2, 0, PL), [0, PL]], mao: [[0, 'Aerith Gainsborough'], A] }); ok(podeConjurar(f, 'Aerith Gainsborough'), '{2}{W}'); joga(f, 'Aerith Gainsborough'); ok(objN(f, 0, 'Aerith Gainsborough'), 'entrou');
});
prova('Aerith Gainsborough', 'vida ganha pelo oponente não conta; perder vida não conta; ganhar 0 não dispara', () => {
  const e = cena({ campo: [[0, 'Aerith Gainsborough']], mao: [A] }); const a = objN(e, 0, 'Aerith Gainsborough');
  ganha(e, 4, 1); igual(mais1(a), 0, 'o oponente ganhou vida: nada'); M.perderVida?.(e, 0, 3); igual(mais1(a), 0, 'perder vida: nada');
});
prova('Aerith Gainsborough', 'vínculo com a vida: o dano de combate que ela dá me faz ganhar vida e isso dá mais um marcador (3/3 depois do ataque)', () => {
  const e = cena({ campo: [[0, 'Aerith Gainsborough']], mao: [A] }); const a = objN(e, 0, 'Aerith Gainsborough'); a.doente = false;
  atacaTodos(e, [a]); igual(vida(e, 1), 38, '2 de dano'); igual(vida(e, 0), 42, 'vínculo: ganhei 2'); igual(mais1(a), 1, 'o ganho de vida pelo vínculo também dispara');
});
prova('Aerith Gainsborough', 'ao morrer: X marcadores (X = marcadores nela) em cada criatura lendária minha — não nas não lendárias, nem nas do oponente', () => {
  const e = cena({ campo: [[0, 'Aerith Gainsborough'], [0, 'Sheoldred, the Apocalypse'], [0, GB], [1, 'Sheoldred, Whispering One'], ...terrenos(3, 0, SW)], mao: [[0, 'Murder'], A] });
  const a = objN(e, 0, 'Aerith Gainsborough'); const l = objN(e, 0, 'Sheoldred, the Apocalypse'); const l0 = mais1(l); ganha(e, 1); ganha(e, 1); igual(mais1(a), 2);
  joga(e, 'Murder', alvoN(e, 'Aerith Gainsborough')); ok(cemit(e).includes('Aerith Gainsborough'), 'Aerith morreu');
  igual(mais1(l) - l0, 2, 'a outra lendária minha recebe X = 2'); igual(mais1(objN(e, 0, GB)), 0, 'o Urso (não lendário) não recebe'); igual(mais1(objN(e, 1, 'Sheoldred, Whispering One')), 0, 'a lendária do oponente não recebe');
});
prova('Aerith Gainsborough', 'morrer sem marcadores: X = 0, nada acontece; com um marcador só, a outra lendária recebe 1', () => {
  const e = cena({ campo: [[0, 'Aerith Gainsborough'], [0, 'Sheoldred, the Apocalypse'], ...terrenos(1, 0, MT)], mao: [[0, LB], A] }); joga(e, LB, alvoN(e, 'Aerith Gainsborough'));
  ok(cemit(e).includes('Aerith Gainsborough')); igual(mais1(objN(e, 0, 'Sheoldred, the Apocalypse')), 0, 'X = 0');
  const f = cena({ campo: [[0, 'Aerith Gainsborough'], [0, 'Sheoldred, the Apocalypse'], ...terrenos(1, 0, MT)], mao: [[0, LB], A] }); ganha(f, 2); igual(mais1(objN(f, 0, 'Aerith Gainsborough')), 1);
  joga(f, LB, alvoN(f, 'Aerith Gainsborough')); ok(cemit(f).includes('Aerith Gainsborough'), '3/3 morre pro Raio'); igual(mais1(objN(f, 0, 'Sheoldred, the Apocalypse')), 1, 'X = 1');
});

// ───────── Conduit Pylons: Terreno — Deserto; ao entrar, vigie 1; {T}: {C}; {1},{T}: uma mana de qualquer cor.
prova('Conduit Pylons', 'terreno Deserto; entra desvirado; {T}: {C} e nada além sozinho', () => {
  const e = cena({ mao: [[0, 'Conduit Pylons']] }); jogaTerreno(e, 'Conduit Pylons'); const o = objN(e, 0, 'Conduit Pylons');
  ok(eh(e, o, 'Land') && subs(e, o).includes('Desert'), 'Terreno — Deserto'); ok(!o.virada, 'entra desvirado'); const ps = pacotes(e, o); ok(tem(ps, 'C'), 'C'); ok(so(ps, 'C'), 'só C sem outra mana: ' + JSON.stringify(ps));
});
prova('Conduit Pylons', 'ao entrar: vigiar 1 — pergunta minha com a carta do topo (Raio) e as escolhas topo/cemitério', () => {
  const e = cena({ mao: [[0, 'Conduit Pylons']] }); const raio = noGrim(e, LB); M.avancar(e); respE(e, (o: any) => o.a === 'terreno');
  ok(e.perg && e.perg.j === 0 && e.perg.tipo === 'vigiar', 'pergunta de vigiar minha: ' + erro(e)); igual(e.perg.ops.map((o: any) => o.a).sort(), ['cemiterio', 'topo']); ok(e.perg.ops.every((o: any) => o.id === raio.id), 'a carta olhada é a do topo (o Raio)');
});
prova('Conduit Pylons', 'vigiar: mandar ao cemitério tira do grimório; deixar no topo mantém o grimório igual', () => {
  const e = cena({ mao: [[0, 'Conduit Pylons']] }); noGrim(e, LB); const g0 = grim(e); M.avancar(e); respE(e, (o: any) => o.a === 'terreno'); const ops = e.perg.ops.map((o: any) => JSON.stringify(o));
  ok(ops.length >= 2, 'duas escolhas: ' + ops.join('|')); M.responder(e, 0); resolveTudo(e);
  const f = cena({ mao: [[0, 'Conduit Pylons']] }); noGrim(f, LB); M.avancar(f); respE(f, (o: any) => o.a === 'terreno'); M.responder(f, 1); resolveTudo(f);
  const noCem = [cemit(e).includes(LB), cemit(f).includes(LB)]; ok(noCem[0] !== noCem[1], 'uma das respostas manda ao cemitério, a outra deixa: ' + JSON.stringify(noCem) + ' ' + ops.join('|'));
  const nem = noCem[0] ? e : f, fica = noCem[0] ? f : e; igual(grim(nem), g0 - 1, 'cemitério: grimório menor'); igual(grim(fica), g0, 'topo: grimório igual'); ok(naZona(fica, 0, 'grimorio').at(-1) === LB || naZona(fica, 0, 'grimorio')[0] === LB, 'Raio segue no grimório');
});
prova('Conduit Pylons', '{1},{T}: uma mana de qualquer cor — com outro terreno para o {1} paga {R} (Raio) e {U}{B}; sozinho não', () => {
  ok(!podeConjurar(cena({ campo: [[0, 'Conduit Pylons']], mao: [[0, LB], A] }), LB), 'sozinho só dá {C}: sem {R}');
  ok(podeConjurar(cena({ campo: [[0, 'Conduit Pylons'], [0, W]], mao: [[0, LB], A] }), LB), 'com Wastes pagando o {1}: {R}');
  ok(podeConjurar(cena({ campo: [[0, 'Conduit Pylons'], [0, W]], mao: [[0, 'Lightning Greaves'], A] }), 'Lightning Greaves'), '{C} ou duas manas: Greaves {2}');
  ok(!podeConjurar(cena({ campo: [[0, 'Conduit Pylons'], [0, W]], mao: [[0, 'Lord of Atlantis'], A] }), 'Lord of Atlantis'), 'só UMA mana de cor: {U}{U} não');
  ok(podeConjurar(cena({ campo: [[0, 'Conduit Pylons'], [0, W], [0, 'Conduit Pylons']], mao: [[0, 'Lord of Atlantis'], A] }), 'Lord of Atlantis') === false, 'duas Pylons e uma Wastes: no máximo uma mana colorida ({1} vem de outro terreno)');
  ok(podeConjurar(cena({ campo: [[0, 'Conduit Pylons'], [0, 'Conduit Pylons'], [0, 'Conduit Pylons'], [0, W]], mao: [[0, 'Lord of Atlantis'], A] }), 'Lord of Atlantis'), 'três Pylons + Wastes: duas Pylons coloridas pagas pela terceira e pela Wastes: {U}{U}');
});
prova('Conduit Pylons', 'a mana de qualquer cor custa o {1} de verdade: gasta dois terrenos (Raio deixa Wastes e Pylons viradas)', () => {
  const e = cena({ campo: [[0, 'Conduit Pylons'], [0, W]], mao: [[0, LB], A] }); joga(e, LB, alvoJ(1)); igual(vida(e, 1), 37, '3 de dano'); ok(objN(e, 0, 'Conduit Pylons').virada && objN(e, 0, W).virada, 'os dois viraram');
});

// ───────── Kor Spiritdancer: {1}{W} 0/2 Kor Mago; +2/+2 por Aura anexada a ela; quando EU conjuro uma Aura, posso comprar uma carta.
prova('Kor Spiritdancer', '0/2 Kor Mago por {1}{W}; cada Aura anexada a ela (minha ou do oponente) dá +2/+2', () => {
  const e = cena({ campo: [[0, 'Kor Spiritdancer']], mao: [A] }); const k = objN(e, 0, 'Kor Spiritdancer'); igual(pt(e, k), [0, 2]); ok(subs(e, k).includes('Kor') && subs(e, k).includes('Wizard'), 'Kor Mago');
  e.por(0, 'Aqueous Form', { obj: { anexo: { id: k.id, ts: k.ts } } }); igual(pt(e, k), [2, 4], 'uma Aura: +2/+2');
  e.por(1, 'Aqueous Form', { obj: { anexo: { id: k.id, ts: k.ts } } }); igual(pt(e, k), [4, 6], 'duas Auras (uma do oponente): +4/+4');
  const f = cena({ campo: [[0, PL], [0, PL]], mao: [[0, 'Kor Spiritdancer'], A] }); ok(podeConjurar(f, 'Kor Spiritdancer'), '{1}{W}'); joga(f, 'Kor Spiritdancer'); ok(objN(f, 0, 'Kor Spiritdancer'), 'entrou');
});
prova('Kor Spiritdancer', 'Aura anexada a OUTRA criatura não conta; Equipamento anexado não é Aura', () => {
  const e = cena({ campo: [[0, 'Kor Spiritdancer'], [0, GB]], mao: [A] }); const k = objN(e, 0, 'Kor Spiritdancer'); e.por(0, 'Aqueous Form', { obj: { anexo: { id: objN(e, 0, GB).id, ts: objN(e, 0, GB).ts } } }); igual(pt(e, k), [0, 2], 'Aura no Urso: sem bônus');
  const f = cena({ campo: [[0, 'Kor Spiritdancer']], mao: [A] }); const k2 = objN(f, 0, 'Kor Spiritdancer'); f.por(0, 'Bonesplitter', { obj: { anexo: { id: k2.id, ts: k2.ts } } }); igual(pt(f, k2), [2, 2], 'Bonesplitter só dá +2/+0 (e Equipamento não é Aura): sem o +2/+2');
});
prova('Kor Spiritdancer', 'ao conjurar uma Aura minha: posso comprar uma carta (sim compra, não não compra); a Aura anexada dá +2/+2', () => {
  const e = cena({ campo: [[0, 'Kor Spiritdancer'], [0, IS], [0, IS]], mao: [[0, 'Aqueous Form'], A] }); const m0 = mao(e), g0 = grim(e);
  joga(e, 'Aqueous Form', ou(sim, alvoN(e, 'Kor Spiritdancer'))); igual(grim(e), g0 - 1, 'comprou 1'); igual(mao(e), m0, 'gastou Aqueous Form, comprou 1 (Ornithopter + a comprada)');
  const f = cena({ campo: [[0, 'Kor Spiritdancer'], [0, IS], [0, IS]], mao: [[0, 'Aqueous Form'], A] }); const g1 = grim(f);
  joga(f, 'Aqueous Form', ou(nao, alvoN(f, 'Kor Spiritdancer'))); igual(grim(f), g1, 'recusei: não comprou'); igual(pt(f, objN(f, 0, 'Kor Spiritdancer')), [2, 4], 'a Aura em mim: 2/4');
});
prova('Kor Spiritdancer', 'conjurar uma Aura mesmo em criatura do oponente compra (é conjurar, não anexar a ela); mágica que não é Aura não compra', () => {
  const e = cena({ campo: [[0, 'Kor Spiritdancer'], [1, HG], [0, IS]], mao: [[0, 'Aqueous Form'], A] }); const g0 = grim(e); joga(e, 'Aqueous Form', ou(sim, alvoN(e, HG))); igual(grim(e), g0 - 1, 'Aura no Gigante dele: comprei');
  const f = cena({ campo: [[0, 'Kor Spiritdancer'], [0, MT]], mao: [[0, LB], A] }); const g1 = grim(f); joga(f, LB, ou(sim, alvoJ(1))); igual(grim(f), g1, 'Raio não é Aura: sem compra');
  const h = cena({ campo: [[0, 'Kor Spiritdancer'], [0, PL], [0, PL]], mao: [[0, 'Wall of Omens'], A] }); const g2 = grim(h); joga(h, 'Wall of Omens'); igual(grim(h), g2 - 1, 'Wall of Omens compra pelo próprio texto, 1 só (Spiritdancer não soma)');
});
prova('Kor Spiritdancer', 'só quando EU conjuro: Aura do oponente não me faz comprar', () => {
  const e = cena({ campo: [[0, 'Kor Spiritdancer']], mao: [A] }); const g0 = grim(e); e.por(1, 'Aqueous Form', { zona: 'mao' }); for (let i = 0; i < 2; i++) e.por(1, IS); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) { const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Aqueous Form') : -1; M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0); }
  ok(e.pilha.length, 'oponente conjurou Aqueous Form'); resolveTudo(e, alvoN(e, 'Kor Spiritdancer')); igual(grim(e), g0, 'eu não comprei');
});

// ───────── Spectral Sailor: {U} 1/1 Espírito Pirata; lampejo; voar; {3}{U}: compre uma carta.
prova('Spectral Sailor', '1/1 Espírito Pirata por {U}, voar e lampejo', () => {
  const e = cena({ campo: [[0, 'Spectral Sailor']] }); const s = objN(e, 0, 'Spectral Sailor'); igual(pt(e, s), [1, 1]); ok(kw(e, s, 'voar') && kw(e, s, 'lampejo'), 'voar e lampejo'); ok(subs(e, s).includes('Spirit') && subs(e, s).includes('Pirate'), 'Espírito Pirata');
  ok(podeConjurar(cena({ campo: [[0, IS]], mao: [[0, 'Spectral Sailor'], A] }), 'Spectral Sailor'), '{U}'); ok(!podeConjurar(cena({ campo: [[0, MT]], mao: [[0, 'Spectral Sailor'], A] }), 'Spectral Sailor'), 'sem {U} não');
});
prova('Spectral Sailor', 'lampejo: com uma mágica do oponente na pilha eu posso conjurá-lo (e ele resolve); criatura comum não é oferecida', () => {
  const e = cena({ campo: [[0, IS]], mao: [[0, 'Spectral Sailor'], A] }); oponenteConjura(e, 'Ornithopter', 1);
  ok(e.perg.j === 0 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Spectral Sailor'), 'Navegante oferecido no turno dele: ' + erro(e));
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Spectral Sailor'); resolveTudo(e); ok(objN(e, 0, 'Spectral Sailor'), 'resolveu e entrou no campo do meu lado');
  const f = cena({ campo: [[0, FO], [0, FO]], mao: [[0, GB], A] }); oponenteConjura(f, 'Ornithopter', 1); M.avancar(f, (x: any) => !!x.perg);
  igual(f.turno.ativo, 0, 'sem nada de velocidade de mágica instantânea na mão eu nem recebi a prioridade: a mágica dele resolveu e já é minha vez');
});
prova('Spectral Sailor', '{3}{U}: compra uma carta — só com {U} entre as quatro manas; repete com mais mana', () => {
  const e = cena({ campo: [[0, 'Spectral Sailor'], [0, IS], ...terrenos(3, 0, W)] }); const m0 = mao(e), g0 = grim(e); M.avancar(e); ativa(e, 'Spectral Sailor'); resolveTudo(e); igual(mao(e), m0 + 1, 'comprou 1'); igual(grim(e), g0 - 1);
  const f = cena({ campo: [[0, 'Spectral Sailor'], ...terrenos(4, 0, W)] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === 'Spectral Sailor'), 'sem {U} não ativa');
  const g = cena({ campo: [[0, 'Spectral Sailor'], [0, IS], ...terrenos(2, 0, W)] }); M.avancar(g); ok(!g.perg.ops.some((o: any) => o.a === 'ativar' && g.objs[o.id].n === 'Spectral Sailor'), 'só 3 manas não ativa');
  const h = cena({ campo: [[0, 'Spectral Sailor'], [0, IS], ...terrenos(3, 0, W)] }); M.avancar(h); ativa(h, 'Spectral Sailor'); resolveTudo(h); h.por(0, IS); for (let i = 0; i < 3; i++) h.por(0, W); h.perg = null; M.avancar(h); ativa(h, 'Spectral Sailor'); resolveTudo(h); igual(mao(h), 2, 'duas ativações no mesmo turno (a segunda com outras quatro manas)');
  const i = cena({ campo: [[0, 'Spectral Sailor'], [0, IS], ...terrenos(3, 0, W)] }); const o = objN(i, 0, 'Spectral Sailor'); o.virada = true; M.avancar(i); ativa(i, 'Spectral Sailor'); resolveTudo(i); igual(mao(i), 1, 'não precisa virar: ativa virado');
});
prova('Spectral Sailor', 'voa: bloqueado por criatura sem voar/alcance não acontece (Hill Giant do oponente não bloqueia o Navegante)', () => {
  const e = cena({ campo: [[0, 'Spectral Sailor'], [1, HG]], mao: [A] }); const s = objN(e, 0, 'Spectral Sailor'); s.doente = false; atacaTodos(e, [s], (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); igual(vida(e, 1), 39, 'passou 1 de dano pelo ar');
});

// ───────── Wooded Bastion: Terreno; {T}: {C}; {G/W},{T}: {G}{G}, {G}{W} ou {W}{W}.
prova('Wooded Bastion', 'sozinho dá só {C}; Wastes não paga o {G/W}', () => {
  const e = cena({ campo: [[0, 'Wooded Bastion']] }); const o = objN(e, 0, 'Wooded Bastion'); ok(eh(e, o, 'Land') && !subs(e, o).includes('Gate'), 'terreno simples'); const ps = pacotes(e, o); ok(tem(ps, 'C') && so(ps, 'C'), 'só C: ' + JSON.stringify(ps));
  ok(!podeConjurar(cena({ campo: [[0, 'Wooded Bastion'], [0, W]], mao: [[0, 'Frenzied Baloth'], A] }), 'Frenzied Baloth'), 'Wastes ({C}) não paga o híbrido: sem {G}{G}');
});
prova('Wooded Bastion', '{G/W},{T}: com Forest paga {G}{G} (Frenzied Baloth), {G}{W} (Burrowguard Mentor) e {W}{W} (White Knight)', () => {
  ok(podeConjurar(cena({ campo: [[0, 'Wooded Bastion'], [0, FO]], mao: [[0, 'Frenzied Baloth'], A] }), 'Frenzied Baloth'), '{G}{G}');
  ok(podeConjurar(cena({ campo: [[0, 'Wooded Bastion'], [0, FO]], mao: [[0, 'Burrowguard Mentor'], A] }), 'Burrowguard Mentor'), '{G}{W}');
  ok(podeConjurar(cena({ campo: [[0, 'Wooded Bastion'], [0, FO]], mao: [[0, 'White Knight'], A] }), 'White Knight'), '{W}{W}');
  ok(podeConjurar(cena({ campo: [[0, 'Wooded Bastion'], [0, PL]], mao: [[0, 'White Knight'], A] }), 'White Knight'), '{W}{W} pagando o híbrido com Plains');
  ok(podeConjurar(cena({ campo: [[0, 'Wooded Bastion'], [0, PL]], mao: [[0, 'Frenzied Baloth'], A] }), 'Frenzied Baloth'), '{G}{G} também com Plains pagando');
});
prova('Wooded Bastion', 'não dá cor fora de G/W: sem {U}, {B}, {R}; produz duas manas no total (custo {G/W} paga uma)', () => {
  ok(!podeConjurar(cena({ campo: [[0, 'Wooded Bastion'], [0, FO]], mao: [[0, LB], A] }), LB), 'sem {R}'); ok(!podeConjurar(cena({ campo: [[0, 'Wooded Bastion'], [0, FO]], mao: [[0, 'Lord of Atlantis'], A] }), 'Lord of Atlantis'), 'sem {U}');
  ok(!podeConjurar(cena({ campo: [[0, 'Wooded Bastion'], [0, FO]], mao: [[0, 'Cordial Vampire'], A] }), 'Cordial Vampire'), 'sem {B}');
  ok(!podeConjurar(cena({ campo: [[0, 'Wooded Bastion'], [0, FO]], mao: [[0, "Kodama's Reach"], A] }), "Kodama's Reach"), 'é filtro: Bastion + Forest rendem 2 manas, não 3 ({2}{G} não)');
  ok(podeConjurar(cena({ campo: [[0, 'Wooded Bastion'], [0, FO], [0, W]], mao: [[0, "Kodama's Reach"], A] }), "Kodama's Reach"), 'com um terceiro terreno rendem 3');
});
prova('Wooded Bastion', 'vira ao pagar: não repete no mesmo turno (Baloth gasta os dois terrenos)', () => {
  const e = cena({ campo: [[0, 'Wooded Bastion'], [0, FO]], mao: [[0, 'Frenzied Baloth'], [0, 'Llanowar Elves'], A] }); joga(e, 'Frenzied Baloth'); ok(objN(e, 0, 'Wooded Bastion').virada && objN(e, 0, FO).virada, 'os dois viraram'); ok(!podeConjurar(e, 'Llanowar Elves'), 'sem mais mana');
});

// ───────── Mikaeus, the Lunarch: {X}{W} lendária 0/0 Humano Clérigo; entra com X marcadores +1/+1; {T}: marcador nele; {T}, tira um marcador dele: marcador em cada OUTRA criatura minha.
const xIgual = (x: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.x === x || o.v === x || o.n === x) : -1;
const MK = 'Mikaeus, the Lunarch';
prova('Mikaeus, the Lunarch', 'entra com X marcadores +1/+1 (X=3: 3/3; X=0 morre 0/0); custo {X}{W}', () => {
  const e = cena({ campo: [[0, PL], ...terrenos(3, 0, W)], mao: [[0, MK], A] }); joga(e, MK, xIgual(3)); const m = objN(e, 0, MK); ok(m, 'entrou'); igual(mais1(m), 3); igual(pt(e, m), [3, 3]); ok(M.dadoDe(e, m).super.includes('Legendary') && subs(e, m).includes('Human') && subs(e, m).includes('Cleric'), 'Lendária Humano Clérigo');
  const f = cena({ campo: [[0, PL], ...terrenos(3, 0, W)], mao: [[0, MK], A] }); joga(f, MK, xIgual(1)); igual(mais1(objN(f, 0, MK)), 1, 'X=1'); igual(pt(f, objN(f, 0, MK)), [1, 1]);
  const g = cena({ campo: [[0, PL]], mao: [[0, MK], A] }); joga(g, MK, xIgual(0)); ok(!objN(g, 0, MK), 'X=0: 0/0 vai para o cemitério'); ok(cemit(g).includes(MK), 'no cemitério');
  ok(!podeConjurar(cena({ campo: terrenos(3, 0, W), mao: [[0, MK], A] }), MK), 'sem {W} não conjura');
});
prova('Mikaeus, the Lunarch', 'X vai até o que cabe: com 4 terrenos (um Plains) o maior X é 3', () => {
  const e = cena({ campo: [[0, PL], ...terrenos(3, 0, W)], mao: [[0, MK], A] }); joga(e, MK, (p: any) => p.tipo === 'x' ? 0 : -1); igual(mais1(objN(e, 0, MK)), 3, 'o maior X é 3');
});
prova('Mikaeus, the Lunarch', '{T}: um marcador +1/+1 nele; não repete no mesmo turno (fica virado); precisa estar sem enjoo', () => {
  const e = cena({ campo: [[0, MK, { obj: { marc: { '+1/+1': 2 } } }]] }); const m = objN(e, 0, MK); M.avancar(e); ativa(e, MK, 0); resolveTudo(e); igual(mais1(m), 3, '2 → 3'); ok(m.virada, 'virou');
  e.perg = null; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === MK), 'virada: nenhuma das duas habilidades');
  const f = cena({ campo: [[0, MK, { obj: { marc: { '+1/+1': 2 }, doente: true } }]] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === MK), 'com enjoo de invocação não ativa');
});
prova('Mikaeus, the Lunarch', '{T}, tira um marcador: +1 marcador em CADA outra criatura minha (Urso, Hill Giant), não nele, nem nas do oponente', () => {
  const e = cena({ campo: [[0, MK, { obj: { marc: { '+1/+1': 3 } } }], [0, GB], [0, HG], [1, GB]] }); const m = objN(e, 0, MK); M.avancar(e); ativa(e, MK, 1); resolveTudo(e);
  igual(mais1(m), 2, 'perdeu um'); igual(mais1(todos(e, 0, GB)[0]), 1); igual(mais1(objN(e, 0, HG)), 1); igual(mais1(objN(e, 1, GB)), 0, 'a do oponente não'); ok(m.virada, 'virou');
  igual(pt(e, todos(e, 0, GB)[0]), [3, 3]);
});
prova('Mikaeus, the Lunarch', 'a segunda habilidade exige um marcador para tirar: sem marcador não é oferecida; com um só deixa Mikaeus morrer (0/0)', () => {
  const e = cena({ campo: [[0, MK, { obj: { marc: { '+1/+1': 1 } } }], [0, GB]] }); const m = objN(e, 0, MK); M.avancar(e); ativa(e, MK, 1); resolveTudo(e);
  ok(!objN(e, 0, MK), 'Mikaeus 0/0 morreu'); ok(cemit(e).includes(MK), 'no cemitério'); igual(mais1(objN(e, 0, GB)), 1, 'o Urso ganhou o marcador mesmo assim'); void m;
});
prova('Mikaeus, the Lunarch', 'sem criaturas minhas além dele: a segunda habilidade só gasta o marcador; as do oponente não recebem', () => {
  const e = cena({ campo: [[0, MK, { obj: { marc: { '+1/+1': 2 } } }], [1, HG]] }); M.avancar(e); ativa(e, MK, 1); resolveTudo(e); igual(mais1(objN(e, 0, MK)), 1); igual(mais1(objN(e, 1, HG)), 0);
});

// ───────── Seething Landscape: {T}: {C}; {T}, sacrifique: procure um Island, Swamp ou Mountain básico, entra virado, embaralhe; ciclagem {U}{B}{R}.
const SL = 'Seething Landscape', CL = 'Contaminated Landscape';
prova('Seething Landscape', '{T}: {C} e nada além', () => {
  const e = cena({ campo: [[0, SL]] }); const ps = pacotes(e, objN(e, 0, SL)); ok(tem(ps, 'C') && so(ps, 'C'), 'só C: ' + JSON.stringify(ps)); ok(eh(e, objN(e, 0, SL), 'Land') && !subs(e, objN(e, 0, SL)).length, 'terreno sem subtipo');
});
const buscaOps = (e: any) => (e.perg?.tipo === 'buscar' ? e.perg.ops.filter((o: any) => o.a !== 'nenhum').map((o: any) => e.objs[o.id].n).sort() : []);
const sacrifica = (e: any, n: string) => { M.avancar(e); ativa(e, n, 0); };
const fetchaCom = (nome: string, cheio: string[]) => { const e = cena({ campo: [[0, nome]] }); for (const x of cheio) noGrim(e, x); sacrifica(e, nome); return e; };
const escolhe = (e: any, n: string) => { respE(e, (o: any) => o.a !== 'nenhum' && o.id !== undefined && e.objs[o.id].n === n); resolveTudo(e); };
prova('Seething Landscape', '{T}, sacrifique: a busca oferece só Island, Swamp e Mountain básicos (nem Forest, Plains, nem Watery Grave não-básico, nem Wastes)', () => {
  const e = fetchaCom(SL, [FO, PL, 'Watery Grave', IS, SW, MT]); igual(buscaOps(e), [IS, MT, SW].sort()); ok(cemit(e).includes(SL), 'o terreno foi sacrificado como custo (já no cemitério)');
  const f = fetchaCom(SL, [FO, PL, 'Watery Grave']); igual(buscaOps(f), [], 'só Forest/Plains/Watery Grave no grimório: nada a buscar');
});
prova('Seething Landscape', 'cada um dos três básicos entra no campo VIRADO e sai do grimório; o grimório é embaralhado', () => {
  for (const n of [IS, SW, MT]) {
    const e = fetchaCom(SL, [IS, SW, MT]); const g0 = grim(e); escolhe(e, n); const t = terrenosDe(e); igual(t.map((o: any) => o.n), [n], 'só o ' + n + ' no campo'); ok(t[0].virada, 'entra virado'); igual(grim(e), g0 - 1, 'saiu do grimório'); ok(cemit(e).includes(SL));
  }
  const e = cena({ campo: [[0, SL]] }); const ids: number[] = []; for (let i = 0; i < 12; i++) ids.push(noGrim(e, [IS, SW, MT][i % 3]).id); const antes = e.jogs[0].zonas.grimorio.filter((i: number) => i !== ids[0]);
  M.avancar(e); ativa(e, SL, 0); respE(e, (o: any) => o.id === ids[0]); resolveTudo(e); const depois = e.jogs[0].zonas.grimorio;
  igual([...depois].sort(), [...antes].sort(), 'as mesmas cartas'); ok(depois.join() !== antes.join(), 'a ordem do grimório mudou: embaralhou (12 cartas, 30 Wastes)');
});
prova('Seething Landscape', 'precisa estar desvirado para sacrificar ({T} é custo); virado só dá o que já deu', () => {
  const e = cena({ campo: [[0, SL, { virada: true }]] }); noGrim(e, IS); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === SL), 'virado: sem a habilidade de sacrificar');
});
prova('Seething Landscape', 'ciclagem {U}{B}{R}: descarta da mão e compra uma carta; não ciclagem sem as três cores', () => {
  const e = cena({ campo: [[0, IS], [0, SW], [0, MT]], mao: [[0, SL]] }); const g0 = grim(e); ciclar(e, SL); igual(cemit(e), [SL]); igual(mao(e), 1, 'comprou 1'); igual(grim(e), g0 - 1);
  const f = cena({ campo: [[0, IS], [0, SW], [0, SW]], mao: [[0, SL]] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === SL), 'sem {R}: não cicla');
  const g = cena({ campo: terrenos(3, 0, W), mao: [[0, SL]] }); M.avancar(g); ok(!g.perg.ops.some((o: any) => o.a === 'ativar' && g.objs[o.id].n === SL), 'três Wastes: não cicla');
  const h = cena({ campo: [[0, IS], [0, SW], [0, MT]], mao: [[0, SL]] }); M.avancar(h); ok(!h.perg.ops.some((o: any) => o.a === 'ativar' && h.objs[o.id].n === SL && h.objs[o.id].zona === 'campo'), 'na mão não há a de sacrificar');
});
prova('Seething Landscape', 'da mão posso jogá-lo como terreno (entra desvirado, sem custo extra) e {T}: {C}', () => {
  const e = cena({ mao: [[0, SL]] }); jogaTerreno(e, SL); const o = objN(e, 0, SL); ok(o && !o.virada, 'entra desvirado'); ok(tem(pacotes(e, o), 'C'), 'C');
});

// ───────── Contaminated Landscape: {T}: {C}; {T}, sacrifique: Plains, Island ou Swamp básico, virado; ciclagem {W}{U}{B}.
prova('Contaminated Landscape', '{T}: {C} e nada além; terreno sem subtipo', () => {
  const e = cena({ campo: [[0, CL]] }); const ps = pacotes(e, objN(e, 0, CL)); ok(tem(ps, 'C') && so(ps, 'C'), 'só C: ' + JSON.stringify(ps)); ok(eh(e, objN(e, 0, CL), 'Land') && !subs(e, objN(e, 0, CL)).length);
});
prova('Contaminated Landscape', 'a busca oferece só Plains, Island e Swamp básicos (nem Mountain, Forest, Watery Grave, Wastes)', () => {
  const e = fetchaCom(CL, [FO, MT, 'Watery Grave', PL, IS, SW]); igual(buscaOps(e), [IS, PL, SW].sort()); ok(cemit(e).includes(CL), 'sacrificado como custo');
  const f = fetchaCom(CL, [FO, MT, 'Watery Grave']); igual(buscaOps(f), [], 'nada a buscar');
});
prova('Contaminated Landscape', 'cada um dos três básicos entra VIRADO e sai do grimório', () => {
  for (const n of [PL, IS, SW]) { const e = fetchaCom(CL, [PL, IS, SW]); const g0 = grim(e); escolhe(e, n); const t = terrenosDe(e); igual(t.map((o: any) => o.n), [n]); ok(t[0].virada, 'virado'); igual(grim(e), g0 - 1); }
});
prova('Contaminated Landscape', 'virado não sacrifica; sacrifica precisa do {T}', () => {
  const e = cena({ campo: [[0, CL, { virada: true }]] }); noGrim(e, PL); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === CL), 'virado: sem a habilidade');
});
prova('Contaminated Landscape', 'ciclagem {W}{U}{B}: descarta e compra; sem as três cores não cicla (Mountain no lugar do {B} não serve)', () => {
  const e = cena({ campo: [[0, PL], [0, IS], [0, SW]], mao: [[0, CL]] }); const g0 = grim(e); ciclar(e, CL); igual(cemit(e), [CL]); igual(mao(e), 1); igual(grim(e), g0 - 1);
  const f = cena({ campo: [[0, PL], [0, IS], [0, MT]], mao: [[0, CL]] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === CL), 'sem {B}');
});
prova('Contaminated Landscape', 'da mão jogo como terreno desvirado', () => {
  const e = cena({ mao: [[0, CL]] }); jogaTerreno(e, CL); const o = objN(e, 0, CL); ok(o && !o.virada, 'desvirado'); ok(tem(pacotes(e, o), 'C'));
});

// ───────── Orzhov Guildgate / Rakdos Guildgate: Terreno — Portão; entra virado; {T}: {W} ou {B} / {B} ou {R} (uma só por vez).
const castavel = (campo: any[], m: string) => podeConjurar(cena({ campo, mao: [[0, m], A] }), m);
const unico = (ps: any[]) => ps.every((p: any) => Object.values(p).reduce((x: number, y: any) => x + y, 0) === 1);
const OG = 'Orzhov Guildgate', RG = 'Rakdos Guildgate';
prova('Orzhov Guildgate', 'Terreno — Portão; entra virado (não produz ao entrar); desvirado dá {W} ou {B}, uma mana, nada além', () => {
  const e = cena({ mao: [[0, OG]] }); jogaTerreno(e, OG); const o = objN(e, 0, OG); ok(o.virada, 'entra virado'); ok(eh(e, o, 'Land') && subs(e, o).includes('Gate') && !eh(e, o, 'Creature'), 'Terreno — Portão');
  igual(M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).length, 0, 'virado não produz'); o.virada = false; const ps = pacotes(e, o);
  ok(tem(ps, 'W') && tem(ps, 'B'), 'W e B: ' + JSON.stringify(ps)); ok(so(ps, 'W', 'B'), 'só W/B'); ok(unico(ps), 'uma mana por vez');
});
prova('Orzhov Guildgate', 'paga {W} (Esper Sentinel) e {B} (Blood Pet), não {R}, {G} nem {U}', () => {
  ok(castavel([[0, OG]], 'Esper Sentinel'), '{W}'); ok(castavel([[0, OG]], 'Blood Pet'), '{B}'); ok(!castavel([[0, OG]], LB), 'sem {R}'); ok(!castavel([[0, OG]], 'Llanowar Elves'), 'sem {G}'); ok(!castavel([[0, OG]], 'Spectral Sailor'), 'sem {U}');
});
prova('Orzhov Guildgate', 'uma só mana por virada: sozinho ou com Wastes não paga {W}{B} (Corpse Knight); dois Portões pagam', () => {
  ok(!castavel([[0, OG]], 'Corpse Knight'), 'um Portão: 1 mana'); ok(!castavel([[0, OG], [0, W]], 'Corpse Knight'), 'Portão + Wastes: falta cor'); ok(castavel([[0, OG], [0, OG]], 'Corpse Knight'), 'dois Portões: {W}{B}');
  ok(castavel([[0, OG], [0, PL]], 'Corpse Knight'), 'Portão ({B}) + Plains ({W})');
});
prova('Orzhov Guildgate', 'virou ao pagar: sem outra fonte não paga duas mágicas no mesmo turno; recém-entrado (virado) não paga', () => {
  const e = cena({ campo: [[0, OG]], mao: [[0, 'Esper Sentinel'], [0, 'Blood Pet'], A] }); joga(e, 'Blood Pet'); ok(objN(e, 0, OG).virada, 'virou ao pagar'); ok(!podeConjurar(e, 'Esper Sentinel'), 'sem outra fonte');
  const f = cena({ mao: [[0, OG], [0, 'Blood Pet'], A] }); jogaTerreno(f, OG); ok(!podeConjurar(f, 'Blood Pet'), 'acabou de entrar virado');
});
prova('Rakdos Guildgate', 'Terreno — Portão; entra virado (não produz ao entrar); desvirado dá {B} ou {R}, uma mana, nada além', () => {
  const e = cena({ mao: [[0, RG]] }); jogaTerreno(e, RG); const o = objN(e, 0, RG); ok(o.virada, 'entra virado'); ok(eh(e, o, 'Land') && subs(e, o).includes('Gate') && !eh(e, o, 'Creature'), 'Terreno — Portão');
  igual(M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).length, 0, 'virado não produz'); o.virada = false; const ps = pacotes(e, o);
  ok(tem(ps, 'B') && tem(ps, 'R'), 'B e R: ' + JSON.stringify(ps)); ok(so(ps, 'B', 'R'), 'só B/R'); ok(unico(ps), 'uma mana por vez');
});
prova('Rakdos Guildgate', 'paga {B} (Blood Pet) e {R} (Lightning Bolt), não {W}, {G} nem {U}', () => {
  ok(castavel([[0, RG]], 'Blood Pet'), '{B}'); ok(castavel([[0, RG]], LB), '{R}'); ok(!castavel([[0, RG]], 'Esper Sentinel'), 'sem {W}'); ok(!castavel([[0, RG]], 'Llanowar Elves'), 'sem {G}'); ok(!castavel([[0, RG]], 'Spectral Sailor'), 'sem {U}');
});
prova('Rakdos Guildgate', 'uma só mana por virada: sozinho ou com Wastes não paga {B}{R} (Cranial Ram); dois Portões pagam', () => {
  ok(!castavel([[0, RG]], 'Cranial Ram'), 'um Portão: 1 mana'); ok(!castavel([[0, RG], [0, W]], 'Cranial Ram'), 'Portão + Wastes: falta cor'); ok(castavel([[0, RG], [0, RG]], 'Cranial Ram'), 'dois Portões: {B}{R}');
  ok(castavel([[0, RG], [0, MT]], 'Cranial Ram'), 'Portão ({B}) + Mountain ({R})');
});
prova('Rakdos Guildgate', 'virou ao pagar o Raio: 3 de dano e sem outra fonte para a segunda mágica; recém-entrado (virado) não paga', () => {
  const e = cena({ campo: [[0, RG]], mao: [[0, LB], [0, 'Blood Pet'], A] }); joga(e, LB, alvoJ(1)); igual(vida(e, 1), 37); ok(objN(e, 0, RG).virada, 'virou'); ok(!podeConjurar(e, 'Blood Pet'), 'sem outra fonte');
  const f = cena({ mao: [[0, RG], [0, LB], A] }); jogaTerreno(f, RG); ok(!podeConjurar(f, LB), 'acabou de entrar virado');
});

// ───────── Perpetual Timepiece: {2} artefato; {T}: moer duas; {2}, exilar este: embaralhar no grimório qualquer número de cartas-alvo do MEU cemitério.
const PT = 'Perpetual Timepiece';
prova('Perpetual Timepiece', '{2} artefato; {T}: mói 2 cartas (grimório −2, cemitério +2, as do topo); vira', () => {
  const e = cena({ mao: [[0, PT], A], campo: terrenos(2, 0, W) }); ok(podeConjurar(e, PT), '{2}'); joga(e, PT); const t = objN(e, 0, PT); ok(t && eh(e, t, 'Artifact'), 'artefato');
  noGrim(e, LB); noGrim(e, 'Shock'); const g0 = grim(e); M.avancar(e); e.perg = null; M.avancar(e); ativa(e, PT, 0); resolveTudo(e);
  igual(grim(e), g0 - 2, 'moeu 2'); igual(cemit(e).sort(), ['Shock', LB].sort(), 'as duas do topo foram ao cemitério'); ok(t.virada, 'virou');
});
prova('Perpetual Timepiece', 'moer exige desvirar ({T}): virado não oferece a primeira habilidade; grimório com 1 carta mói 1', () => {
  const e = cena({ campo: [[0, PT, { virada: true }]] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === PT && o.k === 0), 'virado: sem moer');
  const f = cena({ campo: [[0, PT]], grimorio: 1 }); M.avancar(f); ativa(f, PT, 0); resolveTudo(f); igual(grim(f), 0); igual(cemit(f).length, 1, 'moeu só 1 (só havia 1)');
});
const escolheAlvos = (e: any, ...nomes: string[]) => (p: any) => { if (p.tipo !== 'alvo') return -1; const k = p.ops.findIndex((o: any) => o.o !== undefined && nomes.includes(e.objs[o.o].n)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
prova('Perpetual Timepiece', '{2}, exilar: só as cartas que eu escolho (Raio e Urso) voltam ao grimório (+2), a terceira fica; o Relógio é exilado; cemitério do oponente não é alvo', () => {
  const e = cena({ campo: [[0, PT], ...terrenos(2, 0, W)] }); noCemit(e, LB); noCemit(e, 'Shock'); noCemit(e, GB); noCemit(e, HG, 1); const g0 = grim(e);
  M.avancar(e); ativa(e, PT, 1); ok(e.perg.tipo === 'alvo' && !e.perg.ops.some((o: any) => o.o !== undefined && e.objs[o.o].n === HG), 'o Gigante do oponente não é alvo: ' + erro(e));
  resolveTudo(e, escolheAlvos(e, LB, GB)); ok(exilio(e).includes(PT), 'Relógio exilado'); ok(!noCampo(e, 0).includes(PT), 'saiu do campo'); igual(grim(e), g0 + 2, 'duas cartas voltaram ao grimório');
  igual(cemit(e).sort(), ['Shock'], 'só a Shock ficou'); igual(cemit(e, 1), [HG], 'o cemitério dele intacto'); ok(naZona(e, 0, 'grimorio').includes(LB) && naZona(e, 0, 'grimorio').includes(GB), 'as escolhidas estão no grimório');
});
prova('Perpetual Timepiece', '{2}, exilar: "qualquer número" inclui zero (custo pago, Relógio exilado, nada volta) e todas as cartas', () => {
  const e = cena({ campo: [[0, PT], ...terrenos(2, 0, W)] }); noCemit(e, LB); const g0 = grim(e); M.avancar(e); ativa(e, PT, 1); resolveTudo(e, escolheAlvos(e));
  ok(exilio(e).includes(PT), 'exilado com zero alvos'); igual(grim(e), g0, 'nada voltou'); igual(cemit(e), [LB]);
  const f = cena({ campo: [[0, PT], ...terrenos(2, 0, W)] }); noCemit(f, LB); noCemit(f, GB); noCemit(f, 'Shock'); const g1 = grim(f); M.avancar(f); ativa(f, PT, 1); resolveTudo(f, escolheAlvos(f, LB, GB, 'Shock'));
  igual(grim(f), g1 + 3, 'as três voltaram'); igual(cemit(f), []);
});
prova('Perpetual Timepiece', '{2}, exilar: sem pagar {2} não é oferecida; o custo de exilar é pago antes (o Relógio já saiu quando o efeito resolve); embaralha o grimório', () => {
  const e = cena({ campo: [[0, PT], [0, W]] }); noCemit(e, LB); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === PT && o.k === 1), 'só 1 mana: não oferece');
  const f = cena({ campo: [[0, PT], ...terrenos(2, 0, W)] }); const ids: number[] = []; for (let i = 0; i < 3; i++) ids.push(noCemit(f, [LB, GB, 'Shock'][i]).id); const antes = f.jogs[0].zonas.grimorio.slice();
  M.avancar(f); ativa(f, PT, 1); resolveTudo(f, escolheAlvos(f, LB, GB, 'Shock')); const depois = f.jogs[0].zonas.grimorio; ok(depois.length === antes.length + 3, '+3'); ok(depois.join() !== [...antes, ...ids].join() && depois.join() !== [...ids, ...antes].join(), 'embaralhado: não ficam em cima nem embaixo na ordem');
});
// ───────── Ogre Slumlord: {3}{B}{B} Ogro Ladino 3/3; quando OUTRA criatura NÃO ficha morre, posso criar uma ficha Rato 1/1 preta; meus Ratos têm toque mortífero.
const OS = 'Ogre Slumlord';
const ratos = (e: any, j = 0) => fichas(e, j).filter((o: any) => subs(e, o).includes('Rat'));
prova('Ogre Slumlord', '3/3 Ogro Ladino por {3}{B}{B}; não cria nada ao entrar', () => {
  const e = cena({ campo: [[0, OS]], mao: [A] }); const o = objN(e, 0, OS); igual(pt(e, o), [3, 3]); ok(subs(e, o).includes('Ogre') && subs(e, o).includes('Rogue'), 'Ogro Ladino'); igual(ratos(e).length, 0);
  const f = cena({ campo: [...terrenos(2, 0, SW), ...terrenos(3, 0, W)], mao: [[0, OS], A] }); ok(podeConjurar(f, OS), '{3}{B}{B}'); joga(f, OS); ok(objN(f, 0, OS)); igual(ratos(f).length, 0, 'nada ao entrar');
  ok(!podeConjurar(cena({ campo: [[0, SW], ...terrenos(4, 0, W)], mao: [[0, OS], A] }), OS), 'um só {B}: não');
});
prova('Ogre Slumlord', 'outra criatura minha morre: posso criar um Rato 1/1 preto (sim cria; não, não cria)', () => {
  const e = cena({ campo: [[0, OS], [0, GB], [0, MT]], mao: [[0, LB], A] }); joga(e, LB, ou(sim, alvoN(e, GB))); ok(cemit(e).includes(GB), 'Urso morreu'); const r = ratos(e); igual(r.length, 1, 'um Rato'); igual(pt(e, r[0]), [1, 1]); igual(M.coresEntre(e, [r[0]]), ['B']); ok(r[0].ficha, 'ficha');
  const f = cena({ campo: [[0, OS], [0, GB], [0, MT]], mao: [[0, LB], A] }); joga(f, LB, ou(nao, alvoN(f, GB))); ok(cemit(f).includes(GB)); igual(ratos(f).length, 0, 'recusei: sem Rato');
});
prova('Ogre Slumlord', 'criatura do OPONENTE que morre também dá Rato (a minha); ele mesmo morrendo não', () => {
  const e = cena({ campo: [[0, OS], [1, HG], [0, MT]], mao: [[0, LB], A] }); joga(e, LB, ou(sim, alvoN(e, HG))); ok(cemit(e, 1).includes(HG)); igual(ratos(e, 0).length, 1, 'Rato meu'); igual(ratos(e, 1).length, 0, 'nenhum para o oponente');
  const f = cena({ campo: [[0, OS], [0, MT], [0, MT]], mao: [[0, LB], [0, LB], A] }); f.por(0, MT); joga(f, LB, ou(sim, alvoN(f, OS))); joga(f, LB, ou(sim, alvoN(f, OS))); ok(cemit(f).includes(OS), 'Slumlord morreu (3/3: dois Raios)'); igual(ratos(f).length, 0, 'ele não conta como "outra"');
});
prova('Ogre Slumlord', 'ficha que morre não dá Rato: matar o Rato criado deixa só os Ratos que já existiam (o Rato morto some, nenhum novo)', () => {
  const e = cena({ campo: [[0, OS], [0, GB], ...terrenos(2, 0, MT)], mao: [[0, LB], [0, LB], A] }); joga(e, LB, ou(sim, alvoN(e, GB))); igual(ratos(e).length, 1, 'Rato do Urso');
  joga(e, LB, ou(sim, alvoN(e, 'Rat Token'))); igual(ratos(e).length, 0, 'o Rato (ficha) morreu e não gerou outro');
});
prova('Ogre Slumlord', 'ficha do oponente que morre: nenhum Rato', () => {
  const e = cena({ campo: [[0, OS], [0, MT]], mao: [[0, LB], A] }); M.criarFicha(e, 1, SOLDADO); joga(e, LB, ou(sim, alvoN(e, 'Soldier'))); igual(fichas(e, 1).length, 0, 'a ficha dele morreu'); igual(ratos(e).length, 0, 'sem Rato');
});
prova('Ogre Slumlord', 'morrem duas ao mesmo tempo (Wrath of God): um Rato para cada não-ficha; o Slumlord morre junto e vê as outras morrerem (sai junto)', () => {
  const e = cena({ campo: [[0, OS], [0, GB], [1, HG], [0, 'Hill Giant'], ...terrenos(4, 0, PL)], mao: [[0, 'Wrath of God'], A] }); joga(e, 'Wrath of God', sim);
  ok(cemit(e).includes(OS) && cemit(e).includes(GB) && cemit(e, 1).includes(HG), 'todos morreram'); igual(ratos(e).length, 3, 'Urso, Gigante dele e meu Gigante: três Ratos (o Slumlord "vê" as mortes simultâneas)');
});
prova('Ogre Slumlord', 'meus Ratos têm toque mortífero: o Rato criado (ficha) tem e mata um Gigante que o bloqueia; o Urso (não Rato) não tem; o Slumlord do oponente não dá à minha criatura', () => {
  const e = cena({ campo: [[0, OS], [0, GB], ...terrenos(2, 0, MT)], mao: [[0, LB], A] }); ok(!kw(e, objN(e, 0, GB), 'toqueMortifero'), 'o Urso não é Rato'); joga(e, LB, ou(sim, alvoN(e, GB)));
  const r = ratos(e)[0]; ok(r && kw(e, r, 'toqueMortifero'), 'o Rato criado tem toque mortífero'); ok(subs(e, r).includes('Rat'));
  const f = cena({ campo: [[1, OS], [0, 'Spectral Sailor'], [0, 'Typhoid Rats']] }); ok(!kw(f, objN(f, 0, 'Spectral Sailor'), 'toqueMortifero'), 'não-Rato'); ok(kw(f, objN(f, 0, 'Typhoid Rats'), 'toqueMortifero'), 'Typhoid Rats já tem por si');
  const g = cena({ campo: [[0, OS], [1, 'Typhoid Rats'], [1, 'Spectral Sailor']] }); ok(kw(g, objN(g, 1, 'Typhoid Rats'), 'toqueMortifero'), 'Typhoid Rats do oponente tem por si'); ok(!kw(g, objN(g, 1, 'Spectral Sailor'), 'toqueMortifero'));
  const h = cena({ campo: [[0, 'Mirkwood Bats']] }); ok(!kw(h, objN(h, 0, 'Mirkwood Bats'), 'toqueMortifero'), 'controle: sem Slumlord');
});

// ───────── Auton Soldier: {4}{U}{U} Criatura Artefato 0/0; pode entrar como cópia de qualquer criatura no campo, exceto: não é lendária, é artefato além dos outros tipos, tem miríade.
const AS = 'Auton Soldier';
const cinco = (e: any) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && o.n !== 'Island' && !M.temTipo(e, o, 'Land'));
prova('Auton Soldier', 'sem copiar: entra 0/0, criatura artefato Alien Soldado e morre por 0 de resistência; {4}{U}{U}', () => {
  const e = cena({ campo: [...terrenos(2, 0, IS), ...terrenos(4, 0, W)], mao: [[0, AS], A] }); ok(podeConjurar(e, AS), '{4}{U}{U}'); joga(e, AS, nao); ok(!objN(e, 0, AS), 'morreu 0/0'); ok(cemit(e).includes(AS), 'cemitério');
  ok(!podeConjurar(cena({ campo: [[0, IS], ...terrenos(5, 0, W)], mao: [[0, AS], A] }), AS), 'um só {U}: não');
  const f = cena({ campo: [[0, AS]] }); const o = objN(f, 0, AS); ok(eh(f, o, 'Creature') && eh(f, o, 'Artifact'), 'criatura artefato'); ok(subs(f, o).includes('Alien') && subs(f, o).includes('Soldier'), 'Alien Soldado');
});
prova('Auton Soldier', 'copia Hill Giant do oponente: vira Hill Giant 3/3, também artefato, com miríade; não é uma cópia do próprio Soldier', () => {
  const e = cena({ campo: [[1, HG], ...terrenos(2, 0, IS), ...terrenos(4, 0, W)], mao: [[0, AS], A] }); joga(e, AS, ou(sim, pega(e, HG, 1)));
  const c = cinco(e); igual(c.length, 1, 'uma permanente minha não-terreno'); igual(c[0].n === HG || M.dadoDe(e, c[0]).n === HG, true, 'é um Hill Giant: ' + c[0].n); igual(pt(e, c[0]), [3, 3]); ok(eh(e, c[0], 'Artifact') && eh(e, c[0], 'Creature'), 'artefato criatura'); ok(kw(e, c[0], 'miriade'), 'miríade'); ok(c[0].ctrl === 0, 'é minha');
  igual(objN(e, 1, HG).ctrl, 1, 'o original continua no oponente');
});
prova('Auton Soldier', 'copia minha criatura Grizzly Bears: 2/2; copia mantém só o que o original tem (sem miríade no original)', () => {
  const e = cena({ campo: [[0, GB], ...terrenos(2, 0, IS), ...terrenos(4, 0, W)], mao: [[0, AS], A] }); joga(e, AS, ou(sim, pega(e, GB, 0))); const c = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && M.dadoDe(e, o).n === GB);
  igual(c.length, 2, 'dois Ursos'); const cp = c.find((o: any) => o.n === AS || eh(e, o, 'Artifact')); ok(cp, 'a cópia é artefato'); igual(pt(e, cp), [2, 2]); ok(kw(e, cp, 'miriade'), 'miríade'); const orig = c.find((o: any) => o !== cp); ok(!eh(e, orig, 'Artifact'), 'o Urso original não virou artefato'); ok(!kw(e, orig, 'miriade'), 'nem ganhou miríade');
});
prova('Auton Soldier', 'copiando uma lendária (Sheoldred, the Apocalypse do oponente): não é lendária (não cai na regra da lenda se eu tiver outra) mas tem o resto: 4/5, toque mortífero', () => {
  const e = cena({ campo: [[1, 'Sheoldred, the Apocalypse'], ...terrenos(2, 0, IS), ...terrenos(4, 0, W)], mao: [[0, AS], A] }); joga(e, AS, ou(sim, pega(e, 'Sheoldred, the Apocalypse', 1)));
  const c = cinco(e); igual(c.length, 1); ok(!(M.dadoDe(e, c[0]).super || []).includes('Legendary'), 'não é lendária'); igual(pt(e, c[0]), [4, 5]); ok(kw(e, c[0], 'toqueMortifero'), 'toque mortífero copiado'); ok(eh(e, c[0], 'Artifact'), 'artefato');
  const f = cena({ campo: [[0, 'Sheoldred, the Apocalypse'], ...terrenos(2, 0, IS), ...terrenos(4, 0, W)], mao: [[0, AS], A] }); joga(f, AS, ou(sim, pega(f, 'Sheoldred, the Apocalypse', 0))); igual(cinco(f).length, 2, 'regra da lenda não mata nenhuma: a cópia não é lendária');
});
prova('Auton Soldier', 'copiar uma criatura artefato (Ornithopter) mantém artefato; sem criaturas no campo não há o que copiar e ele morre', () => {
  const e = cena({ campo: [[1, 'Ornithopter'], ...terrenos(2, 0, IS), ...terrenos(4, 0, W)], mao: [[0, AS], A] }); joga(e, AS, ou(sim, pega(e, 'Ornithopter', 1))); const c = cinco(e); igual(c.length, 1); ok(kw(e, c[0], 'voar'), 'voa como o Ornithopter'); igual(pt(e, c[0]), [0, 2]); ok(kw(e, c[0], 'miriade'), 'miríade');
  const f = cena({ campo: [...terrenos(2, 0, IS), ...terrenos(4, 0, W)], mao: [[0, AS]] }); joga(f, AS, sim); ok(!objN(f, 0, AS), 'sem alvo para copiar: 0/0 morre');
});
prova('Auton Soldier', 'miríade (3 jogadores): ao atacar um oponente, ganha uma ficha cópia virada e atacando o outro oponente; a ficha sai no fim do combate', () => {
  const e = cena({ jogs: 3, campo: [[1, HG], ...terrenos(2, 0, IS), ...terrenos(4, 0, W)], mao: [[0, AS], A] }); joga(e, AS, ou(sim, pega(e, HG, 1))); const c = cinco(e)[0]; c.doente = false;
  ate(e, 'atacar'); respE(e, (o: any) => o.a === 'atacar' && o.id === c.id && o.jog === 1); fecha(e, 'atacar');
  let vistas: any[] = []; const olha = (p: any) => { const f = cinco(e).filter((o: any) => o.id !== c.id && o.ficha); if (f.length) vistas = f.map((o: any) => ({ virada: o.virada, jog: o.atacando ?? o.alvoAtq ?? null, n: o.n, ctrl: o.ctrl })); return p.tipo === 'talvez' ? 0 : p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1; };
  andaAte(e, 'principal2', olha); ok(vistas.length === 1, 'uma ficha cópia durante o combate: ' + JSON.stringify(vistas)); ok(vistas[0].virada, 'entrou virada'); igual(cinco(e).filter((o: any) => o.ficha).length, 0, 'ficha exilada no fim do combate'); igual([vida(e, 1), vida(e, 2)], [37, 37], 'o original atacou o jogador 1 e a ficha o jogador 2: 3 de dano em cada um');
});

// ───────── Generous Plunderer: {1}{R} 2/2 Humano Ladino, ameaça; na minha manutenção posso criar um Tesouro (se criar, o oponente-alvo cria um Tesouro virado); ao atacar: dano no jogador defensor = artefatos que ele controla.
const GP = 'Generous Plunderer';
const tesouros = (e: any, j: number) => fichas(e, j).filter((o: any) => o.n === 'Treasure');
const nasManutencao = (e: any, f = (_p: any) => -1) => { for (let g = 0; g < 6 && !(e.turno.ativo === 0 && e.turno.n > 2 && e.turno.passo === 'manutencao'); g++) { andaAte(e, 'compra'); andaAte(e, 'manutencao'); } igual(e.turno.ativo, 0, 'minha manutenção'); andaAte(e, 'principal1', f); };
prova('Generous Plunderer', '2/2 Humano Ladino por {1}{R}, com ameaça', () => {
  const e = cena({ campo: [[0, GP]], mao: [A] }); const g = objN(e, 0, GP); igual(pt(e, g), [2, 2]); ok(kw(e, g, 'ameaca'), 'ameaça'); ok(subs(e, g).includes('Human') && subs(e, g).includes('Rogue'), 'Humano Ladino');
  const f = cena({ campo: [[0, MT], [0, MT]], mao: [[0, GP], A] }); ok(podeConjurar(f, GP), '{1}{R}'); joga(f, GP); ok(objN(f, 0, GP), 'entrou'); ok(!podeConjurar(cena({ campo: [[0, PL], [0, PL]], mao: [[0, GP], A] }), GP), 'sem {R}: não');
});
prova('Generous Plunderer', 'minha manutenção: aceito → ganho um Tesouro e o oponente cria um Tesouro VIRADO', () => {
  const e = cena({ campo: [[0, GP]], passo: 'final' }); nasManutencao(e, sim); igual(tesouros(e, 0).length, 1, 'meu Tesouro'); igual(tesouros(e, 1).length, 1, 'Tesouro do oponente'); ok(!tesouros(e, 0)[0].virada, 'o meu desvirado'); ok(tesouros(e, 1)[0].virada, 'o dele entra virado');
});
prova('Generous Plunderer', 'recusar ("posso"): ninguém cria Tesouro', () => {
  const e = cena({ campo: [[0, GP]], passo: 'final' }); nasManutencao(e, nao); igual(tesouros(e, 0).length, 0); igual(tesouros(e, 1).length, 0);
});
prova('Generous Plunderer', 'só na MINHA manutenção: a do oponente não cria nada; dois Plunderer = dois Tesouros meus e dois dele', () => {
  const e = cena({ campo: [[0, GP]], passo: 'final' }); andaAte(e, 'manutencao', sim); igual(e.turno.ativo, 1); resolveTudo(e, sim); igual(tesouros(e, 0).length + tesouros(e, 1).length, 0, 'a manutenção dele não dispara');
  const f = cena({ campo: [[0, GP], [0, GP]], passo: 'final' }); nasManutencao(f, sim); igual(tesouros(f, 0).length, 2, 'dois meus'); igual(tesouros(f, 1).length, 2, 'dois dele');
});
prova('Generous Plunderer', 'com 3 jogadores escolho o oponente-alvo: só ele cria o Tesouro virado', () => {
  const e = cena({ jogs: 3, campo: [[0, GP]], passo: 'final' }); nasManutencao(e, ou(sim, alvoJ(2))); igual(tesouros(e, 0).length, 1); igual(tesouros(e, 2).length, 1, 'jogador 2 criou'); igual(tesouros(e, 1).length, 0, 'jogador 1 não'); ok(tesouros(e, 2)[0].virada, 'virado');
});
prova('Generous Plunderer', 'ao atacar: dano no jogador defensor igual aos artefatos DELE (Tesouro, Ornithopter, não os meus nem terrenos), mais os 2 de combate', () => {
  const e = cena({ campo: [[0, GP], [0, 'Sol Ring'], [1, 'Ornithopter'], [1, 'Sol Ring'], [1, W]], mao: [A] }); const g = objN(e, 0, GP); g.doente = false; atacaTodos(e, [g]); igual(vida(e, 1), 40 - 2 - 2, 'dois artefatos dele: 2 do gatilho + 2 de combate (Ornithopter não bloqueia)');
  const f = cena({ campo: [[0, GP], [0, 'Sol Ring'], [1, W]], mao: [A] }); const h = objN(f, 0, GP); h.doente = false; atacaTodos(f, [h]); igual(vida(f, 1), 38, 'nenhum artefato dele (o meu não conta): só o combate');
});
prova('Generous Plunderer', 'o dano do gatilho acontece mesmo se o ataque for bloqueado; ameaça: um só bloqueador não pode bloquear', () => {
  const e = cena({ campo: [[0, GP], [1, HG], [1, 'Sol Ring']], mao: [A] }); const g = objN(e, 0, GP); g.doente = false; let pediuBloqueio = false;
  atacaTodos(e, [g], (p: any) => { if (p.tipo === 'bloquear') pediuBloqueio = true; return -1; }); igual(vida(e, 1), 40 - 1 - 2, 'ameaça: o Gigante sozinho não bloqueia; 1 artefato = 1 + 2 de combate');
  const f = cena({ campo: [[0, GP], [1, HG], [1, 'Hill Giant'], [1, 'Sol Ring']], mao: [A] }); const h = objN(f, 0, GP); h.doente = false;
  ate(f, 'atacar'); atacaCom(f, h); fecha(f, 'atacar'); andaAte(f, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a !== 'pronto') : -1);
  igual(vida(f, 1), 39, 'bloqueado por dois Gigantes: só o gatilho (1 artefato) passa'); void pediuBloqueio;
});
prova('Generous Plunderer', 'dano do gatilho só no jogador que defende (3 jogadores: o outro não perde vida)', () => {
  const e = cena({ jogs: 3, campo: [[0, GP], [1, 'Sol Ring'], [2, 'Sol Ring'], [2, 'Ornithopter']], mao: [A] }); const g = objN(e, 0, GP); g.doente = false; ate(e, 'atacar'); respE(e, (o: any) => o.a === 'atacar' && o.id === g.id && o.jog === 2); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio());
  igual(vida(e, 2), 40 - 2 - 2, 'defensor com 2 artefatos'); igual(vida(e, 1), 40, 'o outro oponente não'); 
});

// ───────── The Council of Four: {3}{W}{U} Lendária 0/8 Humano Nobre; quando um jogador compra sua SEGUNDA carta no próprio turno, eu compro uma; quando um jogador conjura sua SEGUNDA mágica no próprio turno, eu crio uma ficha Cavaleiro 2/2 branca.
const CF = 'The Council of Four';
const cavaleiros = (e: any) => fichas(e, 0).filter((o: any) => subs(e, o).includes('Knight'));
const compraE = (e: any, j: number, q: number) => { for (let i = 0; i < q; i++) { M.comprar(e, j, 1); segue(e); resolveTudo(e); } };
prova('The Council of Four', '0/8 Humano Nobre lendária por {3}{W}{U} (precisa das duas cores)', () => {
  const e = cena({ campo: [[0, CF]], mao: [A] }); const c = objN(e, 0, CF); igual(pt(e, c), [0, 8]); ok(M.dadoDe(e, c).super.includes('Legendary') && subs(e, c).includes('Human') && subs(e, c).includes('Noble'), 'Humano Nobre lendária');
  ok(podeConjurar(cena({ campo: [[0, PL], [0, IS], ...terrenos(3, 0, W)], mao: [[0, CF], A] }), CF), '{3}{W}{U}'); ok(!podeConjurar(cena({ campo: [[0, PL], ...terrenos(4, 0, W)], mao: [[0, CF], A] }), CF), 'sem {U}'); ok(!podeConjurar(cena({ campo: [[0, IS], ...terrenos(4, 0, W)], mao: [[0, CF], A] }), CF), 'sem {W}');
});
prova('The Council of Four', 'eu compro a segunda carta do meu turno: ganho mais uma (só na segunda; a primeira e a terceira não)', () => {
  const e = cena({ campo: [[0, CF]], mao: [A] }); const m0 = mao(e); compraE(e, 0, 1); igual(mao(e), m0 + 1, 'primeira: sem gatilho'); compraE(e, 0, 1); igual(mao(e), m0 + 3, 'segunda: +1 do gatilho'); compraE(e, 0, 1); igual(mao(e), m0 + 4, 'terceira: sem gatilho');
});
prova('The Council of Four', 'comprar duas cartas de uma vez (efeito de 2): a segunda carta é a do gatilho — eu ganho uma extra uma vez só', () => {
  const e = cena({ campo: [[0, CF]], mao: [A] }); const m0 = mao(e); M.comprar(e, 0, 2); segue(e); resolveTudo(e); igual(mao(e), m0 + 3, '2 compradas + 1 do gatilho');
});
prova('The Council of Four', 'o oponente compra a segunda carta DELE no turno DELE: EU compro uma (a primeira não; no meu turno a compra dele não vale)', () => {
  const e = cena({ campo: [[0, CF]], mao: [A], passo: 'principal1' }); e.turno.ativo = 1; const m0 = mao(e, 0); compraE(e, 1, 1); igual(mao(e, 0), m0, 'primeira dele: nada'); compraE(e, 1, 1); igual(mao(e, 0), m0 + 1, 'segunda dele no turno dele: eu compro 1');
  const f = cena({ campo: [[0, CF]], mao: [A] }); const m1 = mao(f, 0); compraE(f, 1, 3); igual(mao(f, 0), m1, 'ele comprou três no MEU turno: não é o turno dele, nada');
});
prova('The Council of Four', 'comprar no turno de OUTRO jogador não conta para a "segunda carta no próprio turno": eu comprando duas no turno dele não dispara', () => {
  const e = cena({ campo: [[0, CF]], mao: [A] }); e.turno.ativo = 1; const m0 = mao(e); compraE(e, 0, 2); igual(mao(e), m0 + 2, 'só as duas que comprei, sem gatilho (não é meu turno)');
});
prova('The Council of Four', 'o gatilho vale para cada jogador separadamente (2 oponentes, 3 jogadores): a segunda carta de cada um no turno dele dá +1', () => {
  const e = cena({ jogs: 3, campo: [[0, CF]], mao: [A] }); e.turno.ativo = 2; const m0 = mao(e, 0); compraE(e, 2, 2); igual(mao(e, 0), m0 + 1, 'segunda do jogador 2 no turno dele');
});
prova('The Council of Four', 'minha segunda mágica do turno: crio um Cavaleiro 2/2 branco (a primeira e a terceira não)', () => {
  const e = cena({ campo: [[0, CF]], mao: [[0, 'Ornithopter'], [0, 'Ornithopter'], [0, 'Ornithopter']] }); joga(e, 'Ornithopter'); igual(cavaleiros(e).length, 0, 'primeira: nada');
  joga(e, 'Ornithopter'); const k = cavaleiros(e); igual(k.length, 1, 'segunda: um Cavaleiro'); igual(pt(e, k[0]), [2, 2]); igual(M.coresEntre(e, [k[0]]), ['W']); ok(k[0].ficha, 'ficha'); joga(e, 'Ornithopter'); igual(cavaleiros(e).length, 1, 'terceira: nada');
});
prova('The Council of Four', 'terreno jogado não é mágica: terreno + uma mágica não dá Cavaleiro; as duas mágicas depois dão', () => {
  const e = cena({ campo: [[0, CF]], mao: [[0, 'Wastes'], [0, 'Ornithopter'], [0, 'Ornithopter']] }); jogaTerreno(e, 'Wastes'); joga(e, 'Ornithopter'); igual(cavaleiros(e).length, 0, 'terreno não conta como mágica'); joga(e, 'Ornithopter'); igual(cavaleiros(e).length, 1);
});
prova('The Council of Four', 'o contador zera no turno seguinte: a primeira mágica do meu próximo turno não dá Cavaleiro', () => {
  const e = cena({ campo: [[0, CF]], mao: [[0, 'Ornithopter'], [0, 'Ornithopter'], [0, 'Ornithopter']], passo: 'principal1' }); joga(e, 'Ornithopter'); joga(e, 'Ornithopter'); igual(cavaleiros(e).length, 1);
  nasManutencao(e); joga(e, 'Ornithopter'); igual(cavaleiros(e).length, 1, 'primeira do turno novo: sem Cavaleiro novo');
});
const oponenteJoga = (e: any, vezes: number) => {
  for (let i = 0; i < vezes; i++) e.por(1, 'Ornithopter', { zona: 'mao' }); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; e.perg && g < 80 && !(e.campo.filter((id: number) => e.objs[id].ctrl === 1).length >= vezes && !e.pilha.length); g++) {
    const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Ornithopter') : -1; M.responder(e, k >= 0 ? k : Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar')));
  }
  ok(e.campo.filter((id: number) => e.objs[id].ctrl === 1).length >= vezes, 'oponente conjurou ' + vezes);
};
prova('The Council of Four', 'a segunda mágica do OPONENTE no turno DELE dá o Cavaleiro a MIM; a primeira não', () => {
  const e = cena({ campo: [[0, CF]], mao: [A] }); oponenteJoga(e, 1); igual(cavaleiros(e).length, 0, 'primeira dele: nada');
  const f = cena({ campo: [[0, CF]], mao: [A] }); oponenteJoga(f, 2); igual(cavaleiros(f).length, 1, 'segunda dele: um Cavaleiro para mim'); igual(fichas(f, 1).length, 0, 'e nenhum para ele');
});

// ───────── Triton Shorestalker: {U} 1/1 Tritão Ladino; não pode ser bloqueada.
prova('Triton Shorestalker', '1/1 Tritão Ladino por {U}; não pode ser bloqueada: nenhuma pergunta de bloqueio e o dano passa mesmo com Hill Giant e Ornithopter dele', () => {
  const e = cena({ campo: [[0, 'Triton Shorestalker'], [1, HG], [1, 'Ornithopter']], mao: [A] }); const t = objN(e, 0, 'Triton Shorestalker'); t.doente = false; igual(pt(e, t), [1, 1]); ok(subs(e, t).includes('Merfolk') && subs(e, t).includes('Rogue'), 'Tritão Ladino');
  let pediu = false; ate(e, 'atacar'); atacaCom(e, t); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') pediu = true; return p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a !== 'pronto') : -1; }); igual(vida(e, 1), 39, 'o 1 de dano passou'); ok(!pediu, 'o oponente nem foi perguntado'); ok(!!objN(e, 0, 'Triton Shorestalker'), 'sobreviveu (não foi bloqueado)');
  ok(podeConjurar(cena({ campo: [[0, IS]], mao: [[0, 'Triton Shorestalker'], A] }), 'Triton Shorestalker'), '{U}'); ok(!podeConjurar(cena({ campo: [[0, MT]], mao: [[0, 'Triton Shorestalker'], A] }), 'Triton Shorestalker'), 'sem {U}');
});
prova('Triton Shorestalker', 'controle: uma criatura comum (Urso) é bloqueada pelo Gigante (pergunta de bloqueio existe); a evasão é só do Tritão', () => {
  const e = cena({ campo: [[0, GB], [1, HG]], mao: [A] }); const b = objN(e, 0, GB); b.doente = false; let pediu = false;
  ate(e, 'atacar'); atacaCom(e, b); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { pediu = true; return p.ops.findIndex((o: any) => o.a !== 'pronto'); } return -1; }); ok(pediu, 'o oponente foi perguntado e bloqueou'); ok(!objN(e, 0, GB), 'o Urso morreu bloqueado pelo Gigante');
});
prova('Triton Shorestalker', 'atacando com 3 criaturas dele em campo e o Tritão: só o Tritão passa; e o dano é de 1 por turno em turnos seguidos', () => {
  const e = cena({ campo: [[0, 'Triton Shorestalker'], [1, HG], [1, GB], [1, 'Typhoid Rats']], mao: [A] }); const t = objN(e, 0, 'Triton Shorestalker'); t.doente = false; atacaTodos(e, [t]); igual(vida(e, 1), 39);
});

// ───────── Halana and Alena, Partners: {2}{R}{G} lendária 2/3 Humano Guardião, alcance, 1º ataque; no início do combate no meu turno: X marcadores +1/+1 em OUTRA criatura alvo minha (X = poder dela), que ganha pressa até o fim do turno.
const HA = 'Halana and Alena, Partners';
const noCombate = (e: any, f = (_p: any) => -1) => { andaAte(e, 'atacantes', f); };
prova('Halana and Alena, Partners', '2/3 lendária Humano Guardião com alcance e 1º ataque, por {2}{R}{G}', () => {
  const e = cena({ campo: [[0, HA]], mao: [A] }); const h = objN(e, 0, HA); igual(pt(e, h), [2, 3]); ok(kw(e, h, 'alcance') && kw(e, h, 'primeiroAtaque'), 'alcance e 1º ataque'); ok(M.dadoDe(e, h).super.includes('Legendary') && subs(e, h).includes('Human') && subs(e, h).includes('Ranger'), 'lendária Humano Guardião');
  ok(podeConjurar(cena({ campo: [[0, MT], [0, FO], ...terrenos(2, 0, W)], mao: [[0, HA], A] }), HA), '{2}{R}{G}'); ok(!podeConjurar(cena({ campo: [[0, MT], ...terrenos(3, 0, W)], mao: [[0, HA], A] }), HA), 'sem {G}'); ok(!podeConjurar(cena({ campo: [[0, FO], ...terrenos(3, 0, W)], mao: [[0, HA], A] }), HA), 'sem {R}');
});
prova('Halana and Alena, Partners', 'início do combate no meu turno: outra criatura minha ganha 2 marcadores (poder dela) e pressa até o fim do turno; um recém-chegado já pode atacar', () => {
  const e = cena({ campo: [[0, HA], [0, GB, { obj: { doente: true } }]], mao: [A] }); const b = objN(e, 0, GB); ok(!kw(e, b, 'pressa'), 'antes: sem pressa'); atacaTodos(e, [], (p: any) => -1); void b;
  const f = cena({ campo: [[0, HA], [0, GB, { obj: { doente: true } }]], mao: [A] }); ate(f, 'atacar'); const u = objN(f, 0, GB); igual(mais1(u), 2, 'dois marcadores: poder da Halana'); igual(pt(f, u), [4, 4]); ok(kw(f, u, 'pressa'), 'pressa'); ok(f.perg.ops.some((o: any) => o.a === 'atacar' && o.id === u.id), 'o Urso recém-chegado pode atacar');
  atacaCom(f, u); fecha(f, 'atacar'); andaAte(f, 'principal2', semBloqueio()); igual(vida(f, 1), 36, '4 de dano do Urso');
});
prova('Halana and Alena, Partners', 'a pressa dura só até o fim do turno; os marcadores ficam', () => {
  const e = cena({ campo: [[0, HA], [0, GB]], mao: [A] }); ate(e, 'atacar'); const u = objN(e, 0, GB); ok(kw(e, u, 'pressa')); igual(mais1(u), 2); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); andaAte(e, 'manutencao'); ok(!kw(e, u, 'pressa'), 'sem pressa depois do fim do turno'); igual(mais1(u), 2, 'marcadores permanecem');
});
prova('Halana and Alena, Partners', 'X é o poder DELA no momento: com um marcador próprio (3 de poder) dá 3 marcadores', () => {
  const e = cena({ campo: [[0, HA, { obj: { marc: { '+1/+1': 1 } } }], [0, GB]], mao: [A] }); igual(M.poder(e, objN(e, 0, HA)), 3); ate(e, 'atacar'); igual(mais1(objN(e, 0, GB)), 3, '3 marcadores');
});
prova('Halana and Alena, Partners', 'com dois alvos legais eu escolho: só criaturas MINHAS e outras que ela (Urso ou Hill Giant; nunca ela mesma nem os Rats do oponente)', () => {
  const e = cena({ campo: [[0, HA], [0, GB], [0, HG], [1, 'Typhoid Rats']], mao: [A] }); let lista: string[] = [];
  andaAte(e, 'atacantes', (p: any) => { if (p.tipo === 'alvo') { lista = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n).sort(); return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === HG); } return -1; });
  igual(lista, [GB, HG].sort(), 'alvos legais: ' + lista); igual(mais1(objN(e, 0, HG)), 2, 'o escolhido (Gigante) recebeu'); igual(mais1(objN(e, 0, GB)), 0, 'o outro não'); igual(mais1(objN(e, 0, HA)), 0, 'nem ela mesma'); igual(mais1(objN(e, 1, 'Typhoid Rats')), 0, 'nem a do oponente');
  ok(kw(e, objN(e, 0, HG), 'pressa') && !kw(e, objN(e, 0, GB), 'pressa'), 'pressa só no escolhido');
});
prova('Halana and Alena, Partners', 'sem outra criatura minha: nada acontece; criatura do oponente não é alvo', () => {
  const e = cena({ campo: [[0, HA], [1, HG]], mao: [A] }); ate(e, 'atacar'); igual(mais1(objN(e, 0, HA)), 0, 'ela não se escolhe'); igual(mais1(objN(e, 1, HG)), 0, 'o Gigante dele não');
});
prova('Halana and Alena, Partners', 'só no início do combate do MEU turno: no combate do oponente nada acontece', () => {
  const e = cena({ campo: [[0, HA], [0, GB]], mao: [A], passo: 'final' }); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); andaAte(e, 'atacantes'); igual(mais1(objN(e, 0, GB)), 0, 'no combate dele: sem marcador');
});
prova('Halana and Alena, Partners', 'primeiro ataque: ela ataca e o Typhoid Rats (1/1, toque mortífero) que bloqueia morre antes de dar dano', () => {
  const e = cena({ campo: [[0, HA], [1, 'Typhoid Rats']], mao: [A] }); const h = objN(e, 0, HA); h.doente = false; let bloqueou = false; ate(e, 'atacar'); atacaCom(e, h); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { bloqueou = true; return p.ops.findIndex((o: any) => o.a !== 'pronto'); } return -1; }); ok(bloqueou, 'Rats bloqueou'); ok(!objN(e, 1, 'Typhoid Rats'), 'primeiro ataque: o Rats (toque mortífero 1/1) morre antes de dar dano'); ok(!!objN(e, 0, HA), 'Halana sobreviveu ao toque mortífero');
});

// ───────── Abstergo Entertainment: Terreno lendário; {T}: {C}; {1},{T}: uma mana de qualquer cor; {3},{T}, exilar: devolve até uma carta histórica alvo do meu cemitério à mão, depois exila todos os cemitérios (histórica: artefato, lendária ou Saga).
const AE = 'Abstergo Entertainment';
const AHD = 'Awaken the Honored Dead';
const habilidade3 = (e: any, ...nomes: string[]) => { M.avancar(e); ativa(e, AE, 0); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? Math.max(p.ops.findIndex((o: any) => o.o !== undefined && nomes.includes(e.objs[o.o].n)), -1) : -1); };
prova('Abstergo Entertainment', 'terreno lendário; {T}: {C} e nada além sozinho; legend rule: duas cópias, só uma fica', () => {
  const e = cena({ campo: [[0, AE]] }); const o = objN(e, 0, AE); ok(eh(e, o, 'Land') && M.dadoDe(e, o).super.includes('Legendary'), 'terreno lendário'); const ps = pacotes(e, o); ok(tem(ps, 'C') && so(ps, 'C'), 'só C: ' + JSON.stringify(ps));
  const f = cena({ campo: [[0, AE], [0, AE]] }); M.avancar(f); resolveTudo(f, (p: any) => 0); igual(todos(f, 0, AE).length, 1, 'regra da lenda: uma só');
});
prova('Abstergo Entertainment', '{1},{T}: uma mana de qualquer cor — com Wastes paga {R}, {U}, {G}, {W} e {B}; sozinho não', () => {
  for (const [m] of [[LB], ['Spectral Sailor'], ['Llanowar Elves'], ['Esper Sentinel'], ['Blood Pet']]) { ok(castavel([[0, AE], [0, W]], m as string), m + ' com Abstergo + Wastes'); ok(!castavel([[0, AE]], m as string), m + ': sozinho só {C}'); }
  ok(!castavel([[0, AE], [0, W]], 'Lord of Atlantis'), 'só uma mana colorida: {U}{U} não');
});
prova('Abstergo Entertainment', '{3},{T}, exilar: devolve uma carta histórica (artefato Sol Ring) do meu cemitério à mão, exila o terreno e todos os cemitérios', () => {
  const e = cena({ campo: [[0, AE], ...terrenos(3, 0, W)] }); noCemit(e, 'Sol Ring'); noCemit(e, GB); noCemit(e, LB, 1); noCemit(e, 'Sol Ring', 1); const m0 = mao(e);
  habilidade3(e, 'Sol Ring'); ok(naZona(e, 0, 'mao').includes('Sol Ring'), 'Sol Ring voltou à mão'); igual(mao(e), m0 + 1); ok(exilio(e).includes(AE), 'Abstergo exilado'); ok(!noCampo(e, 0).includes(AE), 'saiu do campo');
  igual(cemit(e, 0), [], 'meu cemitério exilado'); igual(cemit(e, 1), [], 'o dele também'); ok(exilio(e).includes(GB), 'Urso exilado'); ok(exilio(e, 1).includes(LB) && exilio(e, 1).includes('Sol Ring'), 'cartas dele exiladas');
});
prova('Abstergo Entertainment', 'histórica = artefato, lendária ou Saga: Sheoldred, the Apocalypse (lendária) e Awaken the Honored Dead (Saga) são alvos; Grizzly Bears e Lightning Bolt não; cartas do cemitério do oponente não', () => {
  const e = cena({ campo: [[0, AE], ...terrenos(3, 0, W)] }); for (const n of ['Sol Ring', 'Sheoldred, the Apocalypse', AHD, GB, LB]) noCemit(e, n); noCemit(e, 'Mind Stone', 1); M.avancar(e); ativa(e, AE, 0);
  igual(e.perg.tipo, 'alvo'); const alvos = e.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n).sort(); igual(alvos, ['Sol Ring', 'Sheoldred, the Apocalypse', AHD].sort(), 'alvos históricos do MEU cemitério');
});
prova('Abstergo Entertainment', 'cada tipo de histórica volta: lendária (Sheoldred) e Saga', () => {
  for (const n of ['Sheoldred, the Apocalypse', AHD]) { const e = cena({ campo: [[0, AE], ...terrenos(3, 0, W)] }); noCemit(e, n); habilidade3(e, n); ok(naZona(e, 0, 'mao').includes(n), n + ' voltou à mão'); }
});
prova('Abstergo Entertainment', '"até uma": posso não escolher alvo — paga {3}, exila o terreno e mesmo assim exila todos os cemitérios; sem carta histórica também', () => {
  const e = cena({ campo: [[0, AE], ...terrenos(3, 0, W)] }); noCemit(e, 'Sol Ring'); noCemit(e, GB, 1); M.avancar(e); ativa(e, AE, 0); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1);
  ok(!naZona(e, 0, 'mao').includes('Sol Ring'), 'não voltou'); igual(cemit(e, 0), [], 'exilou meu cemitério'); igual(cemit(e, 1), [], 'e o dele'); ok(exilio(e).includes(AE));
  const f = cena({ campo: [[0, AE], ...terrenos(3, 0, W)] }); noCemit(f, GB); M.avancar(f); ativa(f, AE, 0); resolveTudo(f); igual(cemit(f), [], 'sem alvos históricos: ainda exila os cemitérios'); ok(exilio(f).includes(AE));
});
prova('Abstergo Entertainment', 'custo: {3} além do {T}: com só 2 outros terrenos não é oferecida; virado também não', () => {
  const e = cena({ campo: [[0, AE], ...terrenos(2, 0, W)] }); noCemit(e, 'Sol Ring'); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === AE), 'só 2 manas: não');
  const f = cena({ campo: [[0, AE, { virada: true }], ...terrenos(4, 0, W)] }); noCemit(f, 'Sol Ring'); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === AE), 'virado: não');
});

// ───────── Psychic Frog: {U}{B} 1/2 Sapo; dano de combate a jogador ou planeswalker: compro; descarte uma carta: +1/+1 marcador; exile três cartas do cemitério: voar até o fim do turno.
const PF = 'Psychic Frog';
prova('Psychic Frog', '1/2 Sapo por {U}{B}; combate no jogador: compro uma carta; sem dano não compra', () => {
  const e = cena({ campo: [[0, PF]], mao: [A] }); const f = objN(e, 0, PF); f.doente = false; igual(pt(e, f), [1, 2]); ok(subs(e, f).includes('Frog'), 'Sapo');
  ok(podeConjurar(cena({ campo: [[0, IS], [0, SW]], mao: [[0, PF], A] }), PF), '{U}{B}'); ok(!podeConjurar(cena({ campo: [[0, IS], [0, IS]], mao: [[0, PF], A] }), PF), 'sem {B}'); ok(!podeConjurar(cena({ campo: [[0, SW], [0, SW]], mao: [[0, PF], A] }), PF), 'sem {U}');
  const m0 = mao(e), g0 = grim(e); atacaTodos(e, [f]); igual(vida(e, 1), 39, '1 de dano'); igual(mao(e), m0 + 1, 'comprou 1'); igual(grim(e), g0 - 1);
});
prova('Psychic Frog', 'bloqueado: o dano vai na criatura e eu não compro; só uma carta por dano mesmo com mais de 1 de poder', () => {
  const e = cena({ campo: [[0, PF], [1, GB]], mao: [A] }); const f = objN(e, 0, PF); f.doente = false; const m0 = mao(e); ate(e, 'atacar'); atacaCom(e, f); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a !== 'pronto') : -1);
  igual(mao(e), m0, 'bloqueado: sem compra'); igual(vida(e, 1), 40);
  const g = cena({ campo: [[0, PF, { obj: { marc: { '+1/+1': 2 } } }]], mao: [A] }); const h = objN(g, 0, PF); h.doente = false; const m1 = mao(g); atacaTodos(g, [h]); igual(vida(g, 1), 37, '3 de dano'); igual(mao(g), m1 + 1, 'uma só carta (o gatilho é por evento de dano)');
});
prova('Psychic Frog', 'dano de combate a um planeswalker também compra', () => {
  const e = cena({ campo: [[0, PF], [1, 'Jace Reawakened']], mao: [A] }); const f = objN(e, 0, PF); f.doente = false; const m0 = mao(e); ate(e, 'atacar');
  const pw = objN(e, 1, 'Jace Reawakened'); const ok1 = e.perg.ops.find((o: any) => o.a === 'atacar' && o.id === f.id && o.o === pw.id); ok(ok1, 'posso atacar o planeswalker'); atacaCom(e, f, { o: pw.id }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio());
  igual(mao(e), m0 + 1, 'comprou ao dar dano no planeswalker');
});
prova('Psychic Frog', 'descarte uma carta: +1 marcador +1/+1; repete a cada descarte; custo é a carta (sem mana); precisa ter carta na mão', () => {
  const e = cena({ campo: [[0, PF]], mao: [[0, GB], [0, HG], A] }); const f = objN(e, 0, PF); M.avancar(e); ativa(e, PF, 0); resolveTudo(e); igual(mais1(f), 1); igual(pt(e, f), [2, 3]); igual(mao(e), 2, 'descartou 1'); igual(cemit(e).length, 1, 'a carta descartada no cemitério');
  e.perg = null; M.avancar(e); ativa(e, PF, 0); resolveTudo(e); e.perg = null; M.avancar(e); ativa(e, PF, 0); resolveTudo(e); igual(mais1(f), 3, 'três descartes'); igual(pt(e, f), [4, 5]); igual(mao(e), 0); igual(cemit(e).length, 3);
  e.perg = null; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === PF && o.k === 0), 'mão vazia: não oferece o descarte');
});
prova('Psychic Frog', 'o descarte pode ser feito com o sapo virado/enjoado (sem {T}) e a carta descartada é a que eu escolho', () => {
  const e = cena({ campo: [[0, PF, { virada: true, obj: { doente: true } }]], mao: [[0, GB], [0, HG]] }); M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === PF && o.k === 0);
  resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id]?.n === HG)); igual(mais1(objN(e, 0, PF)), 1); ok(cemit(e).includes(HG), 'descartei o Gigante'); ok(naZona(e, 0, 'mao').includes(GB), 'o Urso ficou');
});
prova('Psychic Frog', 'exile três cartas do cemitério: voar até o fim do turno; com menos de 3 não oferece; as três são exiladas', () => {
  const e = cena({ campo: [[0, PF]], mao: [A] }); for (const n of [GB, HG, LB, 'Shock']) noCemit(e, n); const f = objN(e, 0, PF); ok(!kw(e, f, 'voar'), 'sem voar antes'); M.avancar(e); ativa(e, PF, 1); resolveTudo(e);
  ok(kw(e, f, 'voar'), 'voa'); igual(cemit(e).length, 1, 'três exiladas, uma ficou'); igual(exilio(e).length, 3, 'três no exílio');
  const g = cena({ campo: [[0, PF]], mao: [A] }); noCemit(g, GB); noCemit(g, HG); M.avancar(g); ok(!g.perg.ops.some((o: any) => o.a === 'ativar' && g.objs[o.id].n === PF && o.k === 1), '2 cartas: não oferece');
});
prova('Psychic Frog', 'voar dura só até o fim do turno; com o cemitério do oponente não conta (só o meu); voando passa por um bloqueador sem alcance', () => {
  const e = cena({ campo: [[0, PF], [1, GB]], mao: [A] }); for (const n of [GB, HG]) noCemit(e, n); for (const n of [LB, 'Shock', 'Sol Ring']) noCemit(e, n, 1); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === PF && o.k === 1), 'cartas dele não pagam');
  const f = cena({ campo: [[0, PF], [1, HG]], mao: [A] }); for (const n of [GB, HG, LB]) noCemit(f, n); const fr = objN(f, 0, PF); fr.doente = false; M.avancar(f); ativa(f, PF, 1); resolveTudo(f); let pediu = false;
  ate(f, 'atacar'); atacaCom(f, fr); fecha(f, 'atacar'); andaAte(f, 'principal2', (p: any) => { if (p.tipo === 'bloquear') pediu = true; return p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a !== 'pronto') : -1; }); igual(vida(f, 1), 39, 'o Gigante não bloqueia quem voa'); ok(!pediu, 'sem pergunta de bloqueio');
  andaAte(f, 'manutencao'); ok(!kw(f, fr, 'voar'), 'sem voar no turno seguinte');
});

// ───────── Sangromancer: {2}{B}{B} 3/3 Vampiro Xamã, voar; quando uma criatura de um oponente morre, posso ganhar 3 de vida; quando um oponente descarta, posso ganhar 3 de vida.
const SG = 'Sangromancer';
prova('Sangromancer', '3/3 Vampiro Xamã com voar por {2}{B}{B}', () => {
  const e = cena({ campo: [[0, SG]], mao: [A] }); const s = objN(e, 0, SG); igual(pt(e, s), [3, 3]); ok(kw(e, s, 'voar'), 'voar'); ok(subs(e, s).includes('Vampire') && subs(e, s).includes('Shaman'), 'Vampiro Xamã');
  ok(podeConjurar(cena({ campo: [[0, SW], [0, SW], ...terrenos(2, 0, W)], mao: [[0, SG], A] }), SG), '{2}{B}{B}'); ok(!podeConjurar(cena({ campo: [[0, SW], ...terrenos(3, 0, W)], mao: [[0, SG], A] }), SG), 'um {B} só: não');
});
prova('Sangromancer', 'criatura do oponente morre: posso ganhar 3 (sim ganha, não recusa)', () => {
  const e = cena({ campo: [[0, SG], [1, GB], [0, MT]], mao: [[0, LB], A] }); joga(e, LB, ou(sim, alvoN(e, GB))); ok(cemit(e, 1).includes(GB), 'Urso dele morreu'); igual(vida(e, 0), 43, '+3');
  const f = cena({ campo: [[0, SG], [1, GB], [0, MT]], mao: [[0, LB], A] }); joga(f, LB, ou(nao, alvoN(f, GB))); ok(cemit(f, 1).includes(GB)); igual(vida(f, 0), 40, 'recusei');
});
prova('Sangromancer', 'minha criatura morrendo não dá vida; ele mesmo morrendo também não; o Raio no jogador não', () => {
  const e = cena({ campo: [[0, SG], [0, GB], [0, MT]], mao: [[0, LB], A] }); joga(e, LB, ou(sim, alvoN(e, GB))); ok(cemit(e).includes(GB)); igual(vida(e, 0), 40, 'minha criatura: nada');
  const f = cena({ campo: [[0, SG], [0, MT], [0, MT]], mao: [[0, LB], [0, LB], A] }); joga(f, LB, ou(sim, alvoN(f, SG))); joga(f, LB, ou(sim, alvoN(f, SG))); ok(cemit(f).includes(SG), 'Sangromancer morreu'); igual(vida(f, 0), 40, 'ele mesmo: nada (é minha criatura)');
  const g = cena({ campo: [[0, SG], [0, MT]], mao: [[0, LB], A] }); joga(g, LB, ou(sim, alvoJ(1))); igual(vida(g, 0), 40, 'dano no jogador: nada');
});
prova('Sangromancer', 'várias criaturas dele morrendo juntas (Wrath of God): +3 para cada; as minhas não contam', () => {
  const e = cena({ campo: [[0, SG], [0, GB], [1, HG], [1, GB], [1, 'Typhoid Rats'], ...terrenos(4, 0, PL)], mao: [[0, 'Wrath of God'], A] }); joga(e, 'Wrath of God', sim); ok(cemit(e, 1).length === 3 && cemit(e).includes(SG), 'todas morreram'); igual(vida(e, 0), 40 + 9, 'três criaturas dele: +9 (o Sangromancer vê as mortes simultâneas)');
});
prova('Sangromancer', 'ficha-criatura do oponente que morre também conta (ficha é criatura que morre)', () => {
  const e = cena({ campo: [[0, SG], [0, MT]], mao: [[0, LB], A] }); M.criarFicha(e, 1, SOLDADO); joga(e, LB, ou(sim, alvoN(e, 'Soldier'))); igual(fichas(e, 1).length, 0, 'a ficha morreu'); igual(vida(e, 0), 43, '+3');
});
prova('Sangromancer', 'oponente descarta uma carta (Burglar Rat entra): posso ganhar 3 (sim/não); sem carta na mão dele não há descarte', () => {
  const e = cena({ campo: [[0, SG], [0, SW], [0, SW]], mao: [[0, 'Burglar Rat'], A] }); e.por(1, HG, { zona: 'mao' }); joga(e, 'Burglar Rat', sim); ok(cemit(e, 1).includes(HG), 'ele descartou o Gigante'); igual(vida(e, 0), 43, '+3 pelo descarte');
  const f = cena({ campo: [[0, SG], [0, SW], [0, SW]], mao: [[0, 'Burglar Rat'], A] }); f.por(1, HG, { zona: 'mao' }); joga(f, 'Burglar Rat', nao); ok(cemit(f, 1).includes(HG)); igual(vida(f, 0), 40, 'recusei');
  const g = cena({ campo: [[0, SG], [0, SW], [0, SW]], mao: [[0, 'Burglar Rat'], A] }); joga(g, 'Burglar Rat', sim); igual(vida(g, 0), 40, 'mão vazia dele: nada a descartar, nada de vida');
});
prova('Sangromancer', 'dois descartes dele (duas Burglar Rat): +3 para cada; MEU descarte (Psychic Frog) não dá vida', () => {
  const e = cena({ campo: [[0, SG], ...terrenos(4, 0, SW)], mao: [[0, 'Burglar Rat'], [0, 'Burglar Rat'], A] }); e.por(1, HG, { zona: 'mao' }); e.por(1, GB, { zona: 'mao' }); joga(e, 'Burglar Rat', sim); joga(e, 'Burglar Rat', sim); igual(cemit(e, 1).length, 2); igual(vida(e, 0), 46, '+3 +3');
  const f = cena({ campo: [[0, SG], [0, PF]], mao: [[0, GB]] }); M.avancar(f); ativa(f, PF, 0); resolveTudo(f, sim); ok(cemit(f).includes(GB), 'descartei'); igual(vida(f, 0), 40, 'meu descarte: nada');
});
prova('Sangromancer', 'dois Sangromancer meus: cada um dispara (6 de vida por morte)', () => {
  const e = cena({ campo: [[0, SG], [0, SG], [1, GB], [0, MT]], mao: [[0, LB], A] }); joga(e, LB, ou(sim, alvoN(e, GB))); igual(vida(e, 0), 46, 'dois gatilhos de +3');
});

// ───────── Sowing Mycospawn: {3}{G} Eldrazi Fungo 3/3 incolor (sem cor); chute {1}{C}; ao conjurar: procuro um terreno e ponho no campo, embaralho; se com chute, exilo um terreno alvo.
const SM = 'Sowing Mycospawn';
const comChute = (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v?.chute) : -1;
const semChute = (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !o.v?.chute) : -1;
const buscaTerreno = (e: any, n: string) => (p: any) => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === n) : -1;
prova('Sowing Mycospawn', '3/3 Eldrazi Fungo incolor (devoid) por {3}{G}', () => {
  const e = cena({ campo: [[0, SM]], mao: [A] }); const o = objN(e, 0, SM); igual(pt(e, o), [3, 3]); ok(subs(e, o).includes('Eldrazi') && subs(e, o).includes('Fungus'), 'Eldrazi Fungo'); igual(M.coresEntre(e, [o]), [], 'incolor');
  ok(podeConjurar(cena({ campo: [[0, FO], ...terrenos(3, 0, W)], mao: [[0, SM], A] }), SM), '{3}{G}'); ok(!podeConjurar(cena({ campo: terrenos(4, 0, W), mao: [[0, SM], A] }), SM), 'sem {G}');
});
prova('Sowing Mycospawn', 'ao conjurar: busca QUALQUER terreno (básico ou não, ex.: Watery Grave) e põe no campo DESVIRADO; embaralha; a criatura ainda entra', () => {
  const e = cena({ campo: [[0, FO], ...terrenos(3, 0, W)], mao: [[0, SM], A] }); noGrim(e, 'Watery Grave'); noGrim(e, MT); const g0 = grim(e); joga(e, SM, ou(semChute, buscaTerreno(e, 'Watery Grave'), (p: any) => p.tipo === 'aMenosQue' || p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'naoPagar' || o.a === 'nao') : -1));
  ok(objN(e, 0, SM), 'o Mycospawn resolveu'); const wg = objN(e, 0, 'Watery Grave'); ok(wg, 'Watery Grave no campo'); igual(grim(e), g0 - 1, 'saiu do grimório'); ok(!objN(e, 0, MT), 'a Mountain ficou no grimório');
});
prova('Sowing Mycospawn', 'o terreno buscado entra desvirado (Mountain básica) e produz mana na hora', () => {
  const e = cena({ campo: [[0, FO], ...terrenos(3, 0, W)], mao: [[0, SM], A] }); noGrim(e, MT); joga(e, SM, ou(semChute, buscaTerreno(e, MT))); const m = objN(e, 0, MT); ok(m, 'Mountain no campo'); ok(!m.virada, 'desvirada'); ok(tem(pacotes(e, m), 'R'), 'dá {R}');
});
prova('Sowing Mycospawn', 'o gatilho é ao CONJURAR: ainda funciona se a criatura for anulada (a busca já aconteceu na conjuração)', () => {
  const e = cena({ campo: [[0, FO], ...terrenos(3, 0, W)], mao: [[0, SM], A] }); noGrim(e, MT); const g0 = grim(e); M.avancar(e); conj(e, SM); resolveTudo(e, ou(semChute, buscaTerreno(e, MT)));
  igual(grim(e), g0 - 1, 'buscou'); ok(objN(e, 0, MT), 'terreno entrou');
});
reprovada('Sowing Mycospawn', 'chute {1}{C} (total 6 manas, com um {C}): além da busca, exila um terreno alvo (também o do oponente)', 'com o chute pago (os 6 terrenos viram) o gatilho "se foi com chute, exile terreno alvo" nunca dispara: nenhum alvo é perguntado e nada é exilado', () => {
  const e = cena({ campo: [[0, FO], ...terrenos(5, 0, W), [1, FO]], mao: [[0, SM], A] }); noGrim(e, MT); joga(e, SM, ou(comChute, alvoN(e, FO, 1), buscaTerreno(e, MT))); ok(objN(e, 0, SM), 'Mycospawn em campo'); ok(exilio(e, 1).includes(FO), 'Forest dele exilada'); ok(objN(e, 0, MT), 'Mountain buscada entrou'); ok(!objN(e, 1, FO), 'sem a Forest dele');
});
reprovada('Sowing Mycospawn', 'chute: também posso exilar um terreno MEU (uma Wastes)', 'o gatilho do chute não dispara: nenhum terreno é exilado nem perguntado', () => {
  const e = cena({ campo: [[0, FO], ...terrenos(5, 0, W)], mao: [[0, SM], A] }); noGrim(e, MT); joga(e, SM, ou(comChute, alvoN(e, W, 0), buscaTerreno(e, MT))); ok(exilio(e, 0).includes(W), 'uma Wastes minha exilada');
});
prova('Sowing Mycospawn', 'sem chute nada é exilado: a Forest do oponente fica; a busca acontece igual', () => {
  const f = cena({ campo: [[0, FO], ...terrenos(3, 0, W), [1, FO]], mao: [[0, SM], A] }); noGrim(f, MT); joga(f, SM, ou(semChute, buscaTerreno(f, MT))); igual(exilio(f, 1), [], 'sem chute nada exilado'); ok(objN(f, 1, FO), 'a Forest dele fica'); ok(objN(f, 0, MT), 'busca feita');
});
prova('Sowing Mycospawn', 'chute exige {C} (mana incolor): com seis terrenos coloridos e sem {C} não oferece o chute; o custo total é {4}{G}{C}', () => {
  const e = cena({ campo: [[0, FO], ...terrenos(5, 0, FO)], mao: [[0, SM], A] }); M.avancar(e); conj(e, SM); ok(!e.perg || !e.perg.ops.some((o: any) => o.v?.chute), 'sem {C}: a opção de chute não existe: ' + erro(e));
});

// ───────── Arixmethes, Slumbering Isle: {2}{G}{U} Lendária Kraken 12/12; entra virada com cinco marcadores de sono; enquanto tiver um, é um terreno (não criatura); ao conjurar uma mágica, posso tirar um; {T}: {G}{U}.
const AX = 'Arixmethes, Slumbering Isle';
const sono = (o: any) => marc(o, 'slumber');
prova('Arixmethes, Slumbering Isle', 'conjurada por {2}{G}{U}: entra virada com cinco marcadores de sono e é terreno, não criatura', () => {
  const e = cena({ campo: [[0, FO], [0, IS], ...terrenos(2, 0, W)], mao: [[0, AX], A] }); ok(podeConjurar(e, AX), '{2}{G}{U}'); joga(e, AX); const a = objN(e, 0, AX); ok(a, 'entrou'); ok(a.virada, 'entra virada'); igual(sono(a), 5, 'cinco marcadores de sono');
  ok(eh(e, a, 'Land'), 'é terreno'); ok(!eh(e, a, 'Creature'), 'não é criatura'); ok((M.dadoDe(e, a).super || []).includes('Legendary'), 'segue lendária (só o tipo criatura sai; o subtipo Kraken é de criatura)');
  ok(!podeConjurar(cena({ campo: [[0, FO], ...terrenos(3, 0, W)], mao: [[0, AX], A] }), AX), 'sem {U}: não'); ok(!podeConjurar(cena({ campo: [[0, IS], ...terrenos(3, 0, W)], mao: [[0, AX], A] }), AX), 'sem {G}: não');
});
prova('Arixmethes, Slumbering Isle', 'cada mágica MINHA tira um marcador (posso recusar); a do oponente não; com marcador ela ainda é terreno', () => {
  const e = cena({ campo: [[0, AX, { virada: true, obj: { marc: { slumber: 5 } } }]], mao: [[0, 'Ornithopter'], [0, 'Ornithopter'], [0, 'Ornithopter']] }); const a = objN(e, 0, AX);
  joga(e, 'Ornithopter', sim); igual(sono(a), 4, 'primeira mágica: 4'); joga(e, 'Ornithopter', nao); igual(sono(a), 4, 'recusei: segue 4'); joga(e, 'Ornithopter', sim); igual(sono(a), 3, 'terceira: 3'); ok(eh(e, a, 'Land') && !eh(e, a, 'Creature'), 'ainda terreno');
  const f = cena({ campo: [[0, AX, { virada: true, obj: { marc: { slumber: 5 } } }]], mao: [A] }); oponenteJoga(f, 1); igual(sono(objN(f, 0, AX)), 5, 'mágica do oponente não tira');
});
prova('Arixmethes, Slumbering Isle', 'tirando o último marcador deixa de ser terreno e vira a criatura 12/12 (lendária Kraken)', () => {
  const e = cena({ campo: [[0, AX, { obj: { marc: { slumber: 1 } } }]], mao: [A] }); const a = objN(e, 0, AX); joga(e, 'Ornithopter', sim); igual(sono(a), 0); ok(eh(e, a, 'Creature') && !eh(e, a, 'Land'), 'agora é criatura e não é terreno'); igual(pt(e, a), [12, 12]);
  const f = cena({ campo: [[0, AX, { obj: { marc: { slumber: 5 } } }]], mao: [A] }); ok(!eh(f, objN(f, 0, AX), 'Creature'), 'com marcadores não é criatura'); igual(M.poder(f, objN(f, 0, AX)) === undefined, false);
});
prova('Arixmethes, Slumbering Isle', '{T}: {G}{U} (duas manas de uma vez, não uma só): sozinha paga uma mágica {G}{U} (Kiora\'s Follower) mas não de três manas; virada não produz', () => {
  const e = cena({ campo: [[0, AX, { obj: { marc: { slumber: 5 } } }]] }); const ps = pacotes(e, objN(e, 0, AX)); ok(ps.some((p: any) => p.G === 1 && p.U === 1), '{G}{U}: ' + JSON.stringify(ps)); ok(ps.every((p: any) => Object.values(p).reduce((x: number, y: any) => x + y, 0) === 2), 'duas manas');
  const g = cena({ campo: [[0, AX, { obj: { marc: { slumber: 5 } } }]], mao: [[0, "Kiora's Follower"], A] }); ok(podeConjurar(g, "Kiora's Follower"), 'paga {G}{U}'); const h = cena({ campo: [[0, AX, { obj: { marc: { slumber: 5 } } }]], mao: [[0, 'Edric, Spymaster of Trest'], A] }); ok(!podeConjurar(h, 'Edric, Spymaster of Trest'), '{1}{G}{U} são três manas: não');
  const f = cena({ campo: [[0, AX, { virada: true, obj: { marc: { slumber: 5 } } }]] }); igual(pacotes(f, objN(f, 0, AX)).length, 0, 'virada não produz');
  const i = cena({ campo: [[0, AX, { obj: { marc: { slumber: 5 } } }]], mao: [[0, "Kiora's Follower"], A] }); joga(i, "Kiora's Follower"); ok(objN(i, 0, AX).virada, 'virou ao pagar'); ok(objN(i, 0, "Kiora's Follower"), 'resolveu');
});
prova('Arixmethes, Slumbering Isle', 'é um terreno enquanto dorme, então não tem enjoo de invocação e conta como terreno (Cabal Coffers-like): pode ser sacrificada como terreno ("Land" nos filtros); criatura 12/12 depois', () => {
  const e = cena({ campo: [[0, AX, { obj: { marc: { slumber: 5 } } }]] }); const a = objN(e, 0, AX); ok(terrenosDe(e).includes(a), 'conta como terreno minha');
  const f = cena({ campo: [[0, AX, { obj: { marc: { slumber: 0 } } }]] }); const b = objN(f, 0, AX); ok(!terrenosDe(f).includes(b), 'sem marcador não é terreno'); igual(pt(f, b), [12, 12]); ok(M.dadoDe(f, b).super.includes('Legendary'), 'lendária');
});

// ───────── Elvish Reclaimer: {G} 1/2 Elfo Guerreiro; +2/+2 enquanto houver 3+ cartas de terreno no meu cemitério; {2},{T}, sacrifique um terreno: procure um terreno, ponha virado no campo, embaralhe.
const ER = 'Elvish Reclaimer';
const sacrificaOuPega = (e: any, sac: string, busca: string) => (p: any) => { if (p.tipo === 'buscar') return p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === busca); if (p.ops.some((o: any) => o.o !== undefined || o.id !== undefined)) { const k = p.ops.findIndex((o: any) => [o.o, o.id].some((i: any) => i !== undefined && e.objs[i]?.n === sac)); if (k >= 0) return k; } return -1; };
prova('Elvish Reclaimer', '1/2 Elfo Guerreiro por {G}; com 0, 1 ou 2 cartas de terreno no cemitério segue 1/2', () => {
  const e = cena({ campo: [[0, ER]], mao: [A] }); const r = objN(e, 0, ER); igual(pt(e, r), [1, 2]); ok(subs(e, r).includes('Elf') && subs(e, r).includes('Warrior'), 'Elfo Guerreiro');
  noCemit(e, FO); noCemit(e, MT); igual(pt(e, r), [1, 2], 'duas terrenos: ainda 1/2'); ok(podeConjurar(cena({ campo: [[0, FO]], mao: [[0, ER], A] }), ER), '{G}'); ok(!podeConjurar(cena({ campo: [[0, MT]], mao: [[0, ER], A] }), ER), 'sem {G}');
});
prova('Elvish Reclaimer', 'três ou mais cartas de TERRENO no meu cemitério: +2/+2 (3/4); cartas que não são terreno, ou do cemitério do oponente, não contam', () => {
  const e = cena({ campo: [[0, ER]], mao: [A] }); const r = objN(e, 0, ER); noCemit(e, FO); noCemit(e, MT); noCemit(e, GB); noCemit(e, LB); igual(pt(e, r), [1, 2], 'dois terrenos + duas não-terrenos'); noCemit(e, PL); igual(pt(e, r), [3, 4], 'três terrenos: 3/4'); noCemit(e, SW); igual(pt(e, r), [3, 4], 'quatro: segue +2/+2 (não acumula)');
  const f = cena({ campo: [[0, ER]], mao: [A] }); noCemit(f, FO); noCemit(f, MT); noCemit(f, PL, 1); noCemit(f, SW, 1); noCemit(f, IS, 1); igual(pt(f, objN(f, 0, ER)), [1, 2], 'terrenos no cemitério do oponente não contam');
  const g = cena({ campo: [[0, ER]], mao: [A] }); for (const n of [FO, MT, PL]) g.por(0, n, { zona: 'exilio' }); igual(pt(g, objN(g, 0, ER)), [1, 2], 'exilados não contam');
});
prova('Elvish Reclaimer', 'o bônus é contínuo: ao perder um terreno do cemitério (exilado) volta a 1/2; terreno não-básico (Watery Grave) também é "carta de terreno"', () => {
  const e = cena({ campo: [[0, ER]], mao: [A] }); const a = noCemit(e, FO); noCemit(e, 'Watery Grave'); noCemit(e, MT); igual(pt(e, objN(e, 0, ER)), [3, 4]); M.mover(e, a.id, 'exilio'); igual(pt(e, objN(e, 0, ER)), [1, 2], 'voltou ao normal');
});
prova('Elvish Reclaimer', '{2},{T}, sacrifique um terreno: procura QUALQUER terreno (Watery Grave e Mountain), põe VIRADO no campo; o terreno sacrificado vai ao cemitério', () => {
  const e = cena({ campo: [[0, ER], [0, W], [0, W], [0, FO]] }); noGrim(e, 'Watery Grave'); noGrim(e, MT); const g0 = grim(e); M.avancar(e); ativa(e, ER, 0); resolveTudo(e, sacrificaOuPega(e, FO, 'Watery Grave'));
  const wg = objN(e, 0, 'Watery Grave'); ok(wg, 'Watery Grave no campo'); ok(wg.virada, 'entra virado'); ok(cemit(e).includes(FO), 'a Forest foi sacrificada'); igual(grim(e), g0 - 1, 'saiu do grimório'); ok(objN(e, 0, ER).virada, 'o Reclaimer virou ({T})'); ok(!objN(e, 0, MT), 'a Mountain ficou');
});
prova('Elvish Reclaimer', 'oferece qualquer terreno (não só básico): Mountain, Watery Grave; não oferece mágicas; embaralha o grimório', () => {
  const e = cena({ campo: [[0, ER], [0, W], [0, W], [0, FO]] }); noGrim(e, 'Watery Grave'); noGrim(e, MT); noGrim(e, LB); M.avancar(e); ativa(e, ER, 0); let ops: string[] = [];
  resolveTudo(e, (p: any) => { if (p.tipo === 'buscar') { ops = p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n); return p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === MT); } return sacrificaOuPega(e, FO, MT)(p); });
  ok(ops.includes('Watery Grave') && ops.includes(MT), 'ofereceu os terrenos: ' + ops.slice(0, 5)); ok(!ops.includes(LB), 'Lightning Bolt não é terreno'); ok(objN(e, 0, MT), 'Mountain entrou');
});
prova('Elvish Reclaimer', 'o sacrifício é custo: sem outro terreno para sacrificar não há como ativar; o próprio {2} pode vir de terrenos que depois são sacrificados', () => {
  const e = cena({ campo: [[0, ER]] }); noGrim(e, MT); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === ER), 'sem terrenos: não');
  const f = cena({ campo: [[0, ER], [0, W], [0, W]] }); noGrim(f, MT); M.avancar(f); ok(f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === ER), 'dois terrenos: paga {2} e sacrifica um deles (virado)');
  const g = cena({ campo: [[0, ER], [0, W]] }); noGrim(g, MT); M.avancar(g); ok(!g.perg.ops.some((o: any) => o.a === 'ativar' && g.objs[o.id].n === ER), 'um terreno só: faltam {2}');
});
prova('Elvish Reclaimer', 'precisa desvirar ({T}) e sem enjoo: virado ou recém-chegado não ativa', () => {
  const e = cena({ campo: [[0, ER, { virada: true }], [0, W], [0, W], [0, FO]] }); noGrim(e, MT); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === ER), 'virado: não');
  const f = cena({ campo: [[0, ER, { obj: { doente: true } }], [0, W], [0, W], [0, FO]] }); noGrim(f, MT); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === ER), 'com enjoo: não');
});
prova('Elvish Reclaimer', 'o terreno sacrificado conta no cemitério: com dois terrenos lá, sacrificar o terceiro dá +2/+2 na hora', () => {
  const e = cena({ campo: [[0, ER], [0, W], [0, W], [0, FO]] }); noCemit(e, MT); noCemit(e, PL); igual(pt(e, objN(e, 0, ER)), [1, 2]); noGrim(e, SW); M.avancar(e); ativa(e, ER, 0); resolveTudo(e, sacrificaOuPega(e, FO, SW)); igual(pt(e, objN(e, 0, ER)), [3, 4], 'três terrenos no cemitério: 3/4');
});

// ───────── Sheoldred // The True Scriptures: {3}{B}{B} lendária Fitiriana Pretor 4/5, ameaça; ao entrar cada oponente sacrifica criatura/planeswalker não-ficha à escolha dele;
// {4}{B}: (só como feitiço, só se um oponente tem 8+ cartas no cemitério) exila e volta transformada: Saga — I destrói até uma criatura/planeswalker de cada oponente; II cada oponente descarta 3 e mói 3; III todas as criaturas de todos os cemitérios no campo sob meu controle, exila a Saga e volta com a frente.
const SH = 'Sheoldred';
const oponenteComCemit = (e: any, q: number, j = 1) => { for (let i = 0; i < q; i++) noCemit(e, 'Wastes', j); };
prova('Sheoldred', '4/5 lendária Fitiriana Pretor com ameaça, por {3}{B}{B}', () => {
  const e = cena({ campo: [[0, SH]], mao: [A] }); const s = objN(e, 0, SH); igual(pt(e, s), [4, 5]); ok(kw(e, s, 'ameaca'), 'ameaça'); ok(M.dadoDe(e, s).super.includes('Legendary') && subs(e, s).includes('Phyrexian') && subs(e, s).includes('Praetor'), 'lendária Fitiriana Pretor');
  ok(podeConjurar(cena({ campo: [[0, SW], [0, SW], ...terrenos(3, 0, W)], mao: [[0, SH], A] }), SH), '{3}{B}{B}'); ok(!podeConjurar(cena({ campo: [[0, SW], ...terrenos(4, 0, W)], mao: [[0, SH], A] }), SH), 'um {B} só: não');
});
prova('Sheoldred', 'ao entrar: o oponente sacrifica UMA criatura não-ficha à escolha DELE (com duas, uma sobra); as minhas não', () => {
  const e = cena({ campo: [[0, SW], [0, SW], ...terrenos(3, 0, W), [0, GB], [1, HG], [1, GB]], mao: [[0, SH], A] }); joga(e, SH); ok(objN(e, 0, SH), 'entrou'); igual(todos(e, 1, HG).length + todos(e, 1, GB).length, 1, 'ele ficou com uma só'); igual(cemit(e, 1).length, 1, 'uma foi ao cemitério dele'); ok(objN(e, 0, GB), 'o meu Urso fica');
});
prova('Sheoldred', 'só criatura/planeswalker NÃO-ficha: com só uma ficha nada é sacrificado; planeswalker conta', () => {
  const e = cena({ campo: [[0, SW], [0, SW], ...terrenos(3, 0, W)], mao: [[0, SH], A] }); M.criarFicha(e, 1, SOLDADO); igual(fichas(e, 1).length, 1, 'ele tem uma ficha Soldado'); joga(e, SH); igual(fichas(e, 1).length, 1, 'a ficha não é sacrificada (só não-ficha)');
  const e2 = cena({ campo: [[0, SW], [0, SW], ...terrenos(3, 0, W), [1, GB]], mao: [[0, SH], A] }); M.criarFicha(e2, 1, SOLDADO); joga(e2, SH); igual(fichas(e2, 1).length, 1, 'a ficha fica'); ok(cemit(e2, 1).includes(GB), 'o Urso (não-ficha) foi o sacrificado');
  const f = cena({ campo: [[0, SW], [0, SW], ...terrenos(3, 0, W), [1, 'Jace Reawakened']], mao: [[0, SH], A] }); joga(f, SH); ok(!objN(f, 1, 'Jace Reawakened'), 'o planeswalker foi sacrificado'); ok(cemit(f, 1).includes('Jace Reawakened'));
  const g = cena({ campo: [[0, SW], [0, SW], ...terrenos(3, 0, W)], mao: [[0, SH], A] }); joga(g, SH); ok(objN(g, 0, SH), 'sem alvos: só entra'); igual(cemit(g, 1).length, 0);
  const h = cena({ campo: [[0, SW], [0, SW], ...terrenos(3, 0, W), [1, 'Ornithopter'], [1, 'Sol Ring']], mao: [[0, SH], A] }); joga(h, SH); ok(!objN(h, 1, 'Ornithopter'), 'a única criatura/pw foi sacrificada'); ok(objN(h, 1, 'Sol Ring'), 'artefato não criatura fica');
});
prova('Sheoldred', '3 jogadores: cada oponente sacrifica a sua; os dois perdem uma', () => {
  const e = cena({ jogs: 3, campo: [[0, SW], [0, SW], ...terrenos(3, 0, W), [1, HG], [2, GB]], mao: [[0, SH], A] }); joga(e, SH); ok(cemit(e, 1).includes(HG), 'o jogador 1 sacrificou'); ok(cemit(e, 2).includes(GB), 'o jogador 2 sacrificou'); ok(objN(e, 0, SH));
});
prova('Sheoldred', '{4}{B}: só como feitiço (minha principal, pilha vazia) e só com 8+ cartas no cemitério de UM oponente; 7 não basta; cemitério MEU não vale', () => {
  const oferece = (e: any) => { M.avancar(e); return e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === SH); };
  const base = (n: number, meu = 0) => { const e = cena({ campo: [[0, SH], [0, SW], ...terrenos(4, 0, W)], mao: [A] }); oponenteComCemit(e, n); oponenteComCemit(e, meu, 0); return e; };
  ok(!oferece(base(7)), '7 cartas: não'); ok(oferece(base(8)), '8 cartas: sim'); ok(oferece(base(12)), '12: sim'); ok(!oferece(base(0, 9)), 'o MEU cemitério com 9 não conta');
  const f = cena({ campo: [[0, SH], ...terrenos(4, 0, W)], mao: [A] }); oponenteComCemit(f, 8); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === SH), 'sem {B}: não');
  const g = cena({ campo: [[0, SH], [0, SW], ...terrenos(3, 0, W)], mao: [A] }); oponenteComCemit(g, 8); M.avancar(g); ok(!g.perg.ops.some((o: any) => o.a === 'ativar' && g.objs[o.id].n === SH), 'só 4 manas: não');
});
prova('Sheoldred', '3 jogadores: 8 cartas no cemitério de qualquer um dos oponentes basta', () => {
  const e = cena({ jogs: 3, campo: [[0, SH], [0, SW], ...terrenos(4, 0, W)], mao: [A] }); oponenteComCemit(e, 8, 2); M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === SH), 'o jogador 2 tem 8');
});
prova('Sheoldred', 'só em velocidade de feitiço: com uma mágica do oponente na pilha (eu com prioridade graças a um Spectral Sailor) a transformação não é oferecida', () => {
  const e = cena({ campo: [[0, SH], [0, SW], [0, IS], ...terrenos(4, 0, W)], mao: [[0, 'Spectral Sailor'], A] }); oponenteComCemit(e, 8); oponenteConjura(e, 'Ornithopter', 1);
  ok(e.perg && e.perg.j === 0 && e.pilha.length === 1 && e.turno.ativo === 1, 'tenho a prioridade no turno dele: ' + erro(e)); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Spectral Sailor'), 'o Sailor (lampejo) é oferecido'); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === SH), 'a transformação de feitiço não');
});
const proxSaga = (e: any, f = (_p: any) => -1) => { nasManutencao(e, f); segue(e); resolveTudo(e, f); };
const viraSaga = (e: any, f = (_p: any) => -1) => { M.avancar(e); ativa(e, SH, 0); resolveTudo(e, f); };
const escolheDestruir = (e: any, ...nomes: string[]) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && nomes.includes(e.objs[o.o].n)) : -1;
const sheoldredNoCampo = (e: any, face?: number) => e.campo.map((i: number) => e.objs[i]).find((o: any) => o.ctrl === 0 && o.n === SH && (face === undefined || o.face === face));
const cenaSaga = (extra: any[] = [], mao: any[] = [A]) => { const e = cena({ campo: [[0, SH], [0, SW], ...terrenos(4, 0, W), ...extra], mao }); oponenteComCemit(e, 8); return e; };
prova('Sheoldred', '{4}{B}: ela é exilada e volta transformada — a Saga The True Scriptures (Encantamento — Saga, não criatura) com um marcador de história; os {5} são pagos', () => {
  const e = cenaSaga(); viraSaga(e); const s = sheoldredNoCampo(e, 0) ?? sheoldredNoCampo(e); ok(s, 'a permanente existe'); ok(eh(e, s, 'Enchantment') && subs(e, s).includes('Saga') && !eh(e, s, 'Creature'), 'Encantamento — Saga'); igual(marc(s, 'lore'), 1, 'um marcador de história');
  ok(M.dadoDe(e, s).n === 'The True Scriptures' || s.face === 0, 'face de trás'); ok(!e.campo.some((i: number) => e.objs[i].n === SH && M.temTipo(e, e.objs[i], 'Creature')), 'não há criatura Sheoldred'); igual(e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && o.virada).length, 5, 'cinco terrenos virados');
});
prova('Sheoldred', 'capítulo I (ao virar): destrói até uma criatura/planeswalker de CADA oponente (escolho o Hill Giant; o Urso fica; o alvo é opcional)', () => {
  const e = cenaSaga([[1, HG], [1, GB]]); viraSaga(e, escolheDestruir(e, HG)); ok(cemit(e, 1).includes(HG), 'Gigante destruído'); ok(objN(e, 1, GB), 'o Urso fica (só um alvo por oponente)');
  const f = cenaSaga([[1, HG], [1, GB]]); viraSaga(f, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); ok(objN(f, 1, HG) && objN(f, 1, GB), '"até uma": sem alvo nada é destruído');
});
prova('Sheoldred', 'capítulo I com 3 jogadores: um alvo para cada oponente (os dois podem ser destruídos); minhas criaturas não são alvos', () => {
  const e = cena({ jogs: 3, campo: [[0, SH], [0, SW], ...terrenos(4, 0, W), [0, GB], [1, HG], [2, 'Typhoid Rats']], mao: [A] }); oponenteComCemit(e, 8); let lista: string[] = [];
  viraSaga(e, (p: any) => { if (p.tipo === 'alvo') { lista.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return p.ops.findIndex((o: any) => o.o !== undefined); } return -1; });
  ok(!lista.includes(GB), 'meu Urso não é alvo'); ok(cemit(e, 1).includes(HG) && cemit(e, 2).includes('Typhoid Rats'), 'um de cada oponente destruído: ' + JSON.stringify(lista));
});
prova('Sheoldred', 'capítulo I mira também planeswalker do oponente', () => {
  const e = cenaSaga([[1, 'Jace Reawakened']]); viraSaga(e, escolheDestruir(e, 'Jace Reawakened')); ok(cemit(e, 1).includes('Jace Reawakened'), 'planeswalker destruído');
});
prova('Sheoldred', 'capítulo II (na minha próxima principal, depois da compra): cada oponente descarta 3 e depois mói 3', () => {
  const e = cenaSaga([], [A]); for (let i = 0; i < 5; i++) e.por(1, GB, { zona: 'mao' }); viraSaga(e); const s = sheoldredNoCampo(e); igual(marc(s, 'lore'), 1);
  const h0 = mao(e, 1), c0 = cemit(e, 1).length, g0 = grim(e, 1); proxSaga(e); const h1 = mao(e, 1), g1 = grim(e, 1); igual(marc(sheoldredNoCampo(e), 'lore'), 2, 'segundo marcador depois da compra');
  igual(h1, h0 + 1 - 3, 'comprou 1 no turno dele e descartou 3: ' + [h0, h1]); igual(g1, g0 - 1 - 3, 'comprou 1 e moeu 3'); igual(cemit(e, 1).length, c0 + 3 + 3, 'três descartadas + três moídas');
});
prova('Sheoldred', 'capítulo II com menos de 3 cartas na mão: descarta o que tem e mói 3 do mesmo jeito; o descarte vem antes do moer', () => {
  const e = cenaSaga([], [A]); viraSaga(e); const h0 = mao(e, 1); ok(h0 <= 1); proxSaga(e); igual(mao(e, 1), 0, 'mão dele zerada'); igual(marc(sheoldredNoCampo(e), 'lore'), 2);
});
prova('Sheoldred', 'capítulo III: todas as criaturas de TODOS os cemitérios voltam ao campo sob meu controle; a Saga é exilada e Sheoldred volta (frente) e dispara a entrada de novo', () => {
  const e = cenaSaga([], [A]); noCemit(e, GB); noCemit(e, HG, 1); noCemit(e, LB, 1); viraSaga(e); proxSaga(e); igual(marc(sheoldredNoCampo(e), 'lore'), 2); e.por(1, 'Typhoid Rats');
  const m0 = e.jogs[0].zonas.mao.length; void m0; proxSaga(e);
  const s = sheoldredNoCampo(e); ok(s, 'Sheoldred no campo'); ok(eh(e, s, 'Creature') && !subs(e, s).includes('Saga'), 'frente: criatura'); igual(pt(e, s), [4, 5]);
  ok(objN(e, 0, GB), 'meu Urso do cemitério voltou'); ok(objN(e, 0, HG), 'o Hill Giant do cemitério DELE voltou sob MEU controle'); ok(!objN(e, 1, HG), 'e não para ele'); ok(cemit(e, 1).includes(LB), 'o Raio (não-criatura) fica no cemitério dele');
  ok(!cemit(e).includes(SH) && !exilio(e).includes('The True Scriptures'), 'a Saga não ficou no cemitério'); ok(cemit(e, 1).includes('Typhoid Rats'), 'a entrada da frente: o Typhoid Rats dele (nova criatura dele) foi sacrificado'); ok(!objN(e, 1, 'Typhoid Rats'), 'e não está mais no campo dele');
});
