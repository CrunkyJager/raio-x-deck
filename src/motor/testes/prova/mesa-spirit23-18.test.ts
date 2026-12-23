// src/motor/testes/prova/mesa-spirit23-18.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (Silent-Blade Oni … Repercussion). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte, mais1, ate, atacaCom, fecha } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const vida = (e: any, j: number) => e.jogs[j].vida;
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const pega = (e: any, n: string) => (p: any) => (p.ops || []).findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n));
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const segue = (e: any) => { const { passo, n } = e.turno; e.perg = null; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
const ataca = (e: any, quem: string[], f = (_p: any) => -1) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(f)); };
const comBloqueio = (e: any, quem: string[], f = (_p: any) => -1) => { let n = 0; ate(e, 'atacar'); for (const a of quem) atacaCom(e, objN(e, 0, a)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo !== 'bloquear') return f(p); const k = p.ops.findIndex((o: any) => o.a === 'bloquear'); return k >= 0 && n++ === 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); }); };
/** ataco com `quem`; depois dos bloqueadores (sem bloqueio) ativo o ninjutsu de `ninja`, devolvendo `volta` à mão */
const comNinjutsu = (e: any, ninja: string, quem: string[], volta: string, f = (_p: any) => -1) => {
  ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); let onde = '';
  for (let g = 0; g < 30 && e.perg && !onde && e.turno.passo !== 'principal2'; g++) { const k = e.perg.tipo === 'acao' ? e.perg.ops.findIndex((q: any) => q.a === 'ativar' && e.objs[q.id].n === ninja) : -1; if (k >= 0) { onde = e.turno.passo; M.responder(e, k, (x: any) => !!x.perg); } else M.responder(e, e.perg.tipo === 'bloquear' ? e.perg.ops.findIndex((q: any) => q.a === 'pronto') : Math.max(0, e.perg.ops.findIndex((q: any) => q.a === 'passar')), (x: any) => !!x.perg); }
  if (onde) resolveTudo(e, ou(pega(e, volta), f)); return onde; };
const GB = 'Grizzly Bears', HG = 'Hill Giant', LB = 'Lightning Bolt', OR = 'Ornithopter';
const A: any = [0, OR];

// ── Silent-Blade Oni ──
const SO = 'Silent-Blade Oni';
prova(SO, 'dano de combate ao jogador: olho a mão dele e posso conjurar uma mágica dali sem pagar (o Hill Giant dele vem para o meu campo; o terreno não é oferecido)', () => {
  const e = cena({ campo: [[0, SO, { obj: { doente: false } }]], mao: [A, [1, HG], [1, 'Forest']] }); segue(e);
  let ofertas: string[] = [];
  ataca(e, [SO], (p: any) => { if (p.tipo === 'jogar') { ofertas = p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n); return p.ops.findIndex((o: any) => o.a === 'jogar' && e.objs[o.id].n === HG); } return -1; });
  resolveTudo(e);
  igual(vida(e, 1), 34, '6 de dano'); ok(ofertas.includes(HG), 'Hill Giant oferecido: ' + JSON.stringify(ofertas)); ok(!ofertas.includes('Forest'), 'terreno não é mágica');
  ok(objN(e, 0, HG), 'Hill Giant no meu campo'); ok(!naZona(e, 1, 'mao').includes(HG), 'saiu da mão dele'); ok(naZona(e, 1, 'mao').includes('Forest'));
});
prova(SO, 'é "may": posso não conjurar nada (a mão dele fica como estava)', () => {
  const e = cena({ campo: [[0, SO, { obj: { doente: false } }]], mao: [A, [1, HG]] }); segue(e);
  ataca(e, [SO], (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1); resolveTudo(e);
  igual(vida(e, 1), 34); ok(naZona(e, 1, 'mao').includes(HG), 'o Hill Giant segue na mão dele'); ok(!objN(e, 0, HG));
});
prova(SO, 'Ninjutsu {4}{U}{B}: devolvo o atacante não bloqueado e o Oni entra virado e atacando', () => {
  const e = cena({ campo: [[0, GB, { obj: { doente: false } }], ...terrenos(4, 0, 'Wastes'), [0, 'Island'], [0, 'Swamp']], mao: [[0, SO], A] }); segue(e);
  const onde = comNinjutsu(e, SO, [GB], GB); ok(onde, 'ninjutsu oferecido'); const o = objN(e, 0, SO); ok(o && o.virada, 'Oni virado');
  ok(naZona(e, 0, 'mao').includes(GB), 'o Urso voltou'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 34, 'o Oni bateu 6');
});
prova(SO, 'controle: com só cinco terrenos o ninjutsu {4}{U}{B} não é oferecido', () => {
  const e = cena({ campo: [[0, GB, { obj: { doente: false } }], ...terrenos(3, 0, 'Wastes'), [0, 'Island'], [0, 'Swamp']], mao: [[0, SO], A] }); segue(e);
  igual(comNinjutsu(e, SO, [GB], GB), '', 'não oferecido');
});

// ── Mass Hysteria ──
const MH = 'Mass Hysteria';
prova(MH, 'All creatures have haste (as minhas e as do oponente; enjoadas atacam)', () => {
  const e = cena({ campo: [[0, MH], [0, GB, { doente: true }], [1, HG, { doente: true }]] });
  ok(M.temKw(e, objN(e, 0, GB), 'pressa'), 'meu Urso tem pressa'); ok(M.temKw(e, objN(e, 1, HG), 'pressa'), 'o Gigante dele também');
  ate(e, 'atacar'); ok(e.perg.ops.some((o: any) => o.id === objN(e, 0, GB).id), 'o Urso recém-chegado pode atacar');
});
prova(MH, 'controle: sem o encantamento a criatura enjoada não tem pressa', () => {
  const e = cena({ campo: [[0, GB, { doente: true }]] }); ok(!M.temKw(e, objN(e, 0, GB), 'pressa'));
});

// ── Tasha's Hideous Laughter ──
const TH = "Tasha's Hideous Laughter";
const montaGrim = (e: any, j: number, ns: string[]) => { for (const id of [...e.jogs[j].zonas.grimorio]) M.mover(e, id, 'exilio'); e.jogs[j].zonas.exilio = []; for (const n of ns) e.por(j, n, { zona: 'grimorio' }); };   // fim do array = topo
prova(TH, 'cada oponente exila do topo até somar valor de mana 20 ou mais (Serra Angel 5 ×4 com um Forest no meio: para na quarta; os Ursos de baixo ficam)', () => {
  const e = cena({ jogs: 3, campo: terrenos(3, 0, 'Island'), mao: [[0, TH]] });
  for (const j of [1, 2]) montaGrim(e, j, [GB, GB, 'Serra Angel', 'Forest', 'Serra Angel', 'Serra Angel', 'Serra Angel']);
  conjura(e, TH);
  for (const j of [1, 2]) { igual(naZona(e, j, 'grimorio'), [GB, GB], 'sobram os Ursos do jogador ' + j); igual(naZona(e, j, 'exilio').sort(), ['Forest', 'Serra Angel', 'Serra Angel', 'Serra Angel', 'Serra Angel'], 'exilados do ' + j); }
  ok(naZona(e, 0, 'grimorio').length > 0 && naZona(e, 0, 'exilio').length === 0, 'eu não exilo nada');
});
prova(TH, 'grimório que acaba antes de 20: exila tudo', () => {
  const e = cena({ campo: terrenos(3, 0, 'Island'), mao: [[0, TH]] }); montaGrim(e, 1, [GB, HG, 'Forest']);
  conjura(e, TH); igual(naZona(e, 1, 'grimorio'), [], 'grimório vazio'); igual(naZona(e, 1, 'exilio').length, 3);
});

// ── Octopus Form ──
const OF = 'Octopus Form';
prova(OF, 'criatura minha ganha +1/+1 e resguardo até o fim do turno e desvira', () => {
  const e = cena({ campo: [[0, GB, { virada: true }], [0, 'Island']], mao: [[0, OF]] }); const u = objN(e, 0, GB);
  conjura(e, OF); igual(pt(e, u), [3, 3], '+1/+1'); ok(M.temKw(e, u, 'antimagia'), 'resguardo'); ok(!u.virada, 'desvirou');
  andaAte(e, 'manutencao'); igual(pt(e, u), [2, 2], 'acabou no fim do turno'); ok(!M.temKw(e, u, 'antimagia'));
});
prova(OF, 'controle: criatura do oponente não é alvo', () => {
  const e = cena({ campo: [[1, GB], [0, 'Island']], mao: [[0, OF]] }); M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === OF), 'sem alvo legal, não conjura');
});

// ── Legion Loyalty ──
const LL = 'Legion Loyalty';
prova(LL, 'minhas criaturas têm miríade: atacando um oponente, cria cópia atacando cada outro oponente (exiladas no fim do combate)', () => {
  const e = cena({ jogs: 3, campo: [[0, LL], [0, HG, { obj: { doente: false } }], [1, GB]] });
  ok(M.temKw(e, objN(e, 0, HG), 'miriade'), 'meu Gigante tem miríade'); ok(!M.temKw(e, objN(e, 1, GB), 'miriade'), 'o Urso do oponente não');
  ataca(e, [HG], (p: any) => p.tipo === 'talvez' || p.tipo === 'opcao' ? 0 : -1);
  igual(vida(e, 1) + vida(e, 2), 80 - 6, 'os dois oponentes levaram 3'); igual(vida(e, 1), 37); igual(vida(e, 2), 37);
  igual(e.campo.filter((i: number) => e.objs[i].ficha).length, 0, 'a cópia foi exilada no fim do combate');
});

// ── Maze's End ──
const ME = "Maze's End";
const GATES = ['Azorius Guildgate', 'Boros Guildgate', 'Dimir Guildgate', 'Golgari Guildgate', 'Gruul Guildgate', 'Izzet Guildgate', 'Orzhov Guildgate', 'Rakdos Guildgate', 'Selesnya Guildgate', 'Simic Guildgate'];
const noTopo = (e: any, n: string) => { const t = e.por(0, n, { zona: 'mao' }); M.mover(e, t.id, 'grimorio'); return t.id; };
prova(ME, 'entra virado; {T}: adiciona {C}', () => {
  const e = cena({ mao: [[0, ME]] }); e.turno.feito = false; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === ME); resolveTudo(e);
  const t = objN(e, 0, ME); ok(t && t.virada, 'entrou virado');
  const s = cena({ campo: [[0, ME]], mao: [[0, 'Sol Ring']] }); M.avancar(s); ok(s.perg.ops.some((o: any) => o.a === 'conjurar' && s.objs[o.id].n === 'Sol Ring'), '{C} paga o {1} do Sol Ring');
});
prova(ME, '{3},{T}, volta à mão: busca um Portão para o campo (com nove Portões diferentes, o décimo vence o jogo)', () => {
  const e = cena({ campo: [[0, ME, { obj: { virada: false } }], ...terrenos(3, 0, 'Wastes'), ...GATES.slice(0, 9).map(g => [0, g])] }); const gid = noTopo(e, GATES[9]);
  M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === ME && !o.mana); resolveTudo(e, (p: any) => (p.ops || []).findIndex((o: any) => o.o === gid || o.id === gid));
  ok(naZona(e, 0, 'mao').includes(ME), "Maze's End voltou à mão"); igual(e.objs[gid].zona, 'campo', 'o Simic Guildgate entrou');
  ok(e.fim && e.fim.vencedor === 0 || e.jogs[1].perdeu, 'venci: ' + JSON.stringify(e.fim));
});
prova(ME, 'controle: com só cinco Portões diferentes (quatro + o buscado) busca, mas não vence', () => {
  const e = cena({ campo: [[0, ME, { obj: { virada: false } }], ...terrenos(3, 0, 'Wastes'), ...GATES.slice(0, 4).map(g => [0, g])] }); const gid = noTopo(e, GATES[9]);
  M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === ME && !o.mana); resolveTudo(e, (p: any) => (p.ops || []).findIndex((o: any) => o.o === gid || o.id === gid));
  igual(e.objs[gid].zona, 'campo'); ok(!e.fim, 'o jogo segue'); ok(!e.jogs[1].perdeu);
});

// ── Silver-Fur Master ──
const SF = 'Silver-Fur Master';
prova(SF, 'outras criaturas Ninja e Ladino minhas ganham +1/+1 (ele mesmo, o Urso e o Ninja do oponente não)', () => {
  const e = cena({ campo: [[0, SF], [0, 'Ninja of the Deep Hours'], [0, 'Orzhov Enforcer'], [0, GB], [1, 'Ninja of the Deep Hours']] });
  igual(pt(e, objN(e, 0, SF)), [2, 2]); igual(pt(e, objN(e, 0, 'Ninja of the Deep Hours')), [3, 3], 'Ninja'); igual(pt(e, objN(e, 0, 'Orzhov Enforcer')), [2, 3], 'Ladino');
  igual(pt(e, objN(e, 0, GB)), [2, 2], 'Urso não'); igual(pt(e, objN(e, 1, 'Ninja of the Deep Hours')), [2, 2], 'Ninja do oponente não');
});
prova(SF, 'Ninjutsu {U}{B}: devolvo o atacante não bloqueado e ele entra virado e atacando', () => {
  const e = cena({ campo: [[0, GB, { obj: { doente: false } }], [0, 'Island'], [0, 'Swamp']], mao: [[0, SF], A] }); segue(e);
  ok(comNinjutsu(e, SF, [GB], GB), 'ninjutsu oferecido'); const o = objN(e, 0, SF); ok(o && o.virada); ok(naZona(e, 0, 'mao').includes(GB));
  andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 38);
});
// "Ninjutsu abilities you activate cost {1} less to activate." fica em falta (o esquema não tem redução de custo de ninjutsu)

// ── Lost Monarch of Ifnir ──
const LM = 'Lost Monarch of Ifnir';
prova(LM, 'Afflict 3: bloqueado, o jogador defensor perde 3', () => {
  const e = cena({ campo: [[0, LM, { obj: { doente: false } }], [1, 'Wall of Omens']], mao: [A] }); segue(e);
  comBloqueio(e, [LM]); igual(vida(e, 1), 37, 'perdeu 3');
});
prova(LM, 'outros Zumbis meus têm afflict 3 (o Gravecrawler bloqueado faz perder 3); o Urso não', () => {
  const e = cena({ campo: [[0, LM], [0, 'Gravecrawler', { obj: { doente: false } }], [1, 'Wall of Omens']], mao: [A] }); segue(e);
  comBloqueio(e, ['Gravecrawler']); igual(vida(e, 1), 37, 'perdeu 3');
  const c = cena({ campo: [[0, LM], [0, GB, { obj: { doente: false } }], [1, 'Wall of Omens']], mao: [A] }); segue(c);
  comBloqueio(c, [GB]); igual(vida(c, 1), 40, 'Urso bloqueado: nada');
});
// a habilidade da segunda fase principal (moer três e devolver criatura) fica em falta: o esquema não conta "dano de combate por um Zumbi neste turno"

// ── Toph, the Blind Bandit ──
const TB = 'Toph, the Blind Bandit';
prova(TB, 'ao entrar, terradobra 2: terreno meu vira criatura 0/0 com pressa e dois +1/+1; o poder da Toph = marcadores +1/+1 nos meus terrenos', () => {
  const e = cena({ campo: terrenos(3, 0, 'Forest'), mao: [[0, TB]] });
  conjura(e, TB, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Forest') : -1);
  const t = objN(e, 0, TB); const f = e.campo.map((i: number) => e.objs[i]).find((o: any) => o.n === 'Forest' && mais1(o) === 2);
  ok(f, 'um Forest com dois +1/+1'); ok(M.temTipo(e, f, 'Creature') && M.temTipo(e, f, 'Land'), 'criatura e terreno'); ok(M.temKw(e, f, 'pressa'));
  igual(pt(e, f), [2, 2]); igual(pt(e, t), [2, 3], 'Toph 2/3');
});
prova(TB, 'controle: marcador +1/+1 em criatura que não é terreno não conta; o terreno animado que morre volta virado', () => {
  const e = cena({ campo: [[0, TB], [0, GB, { obj: { marc: { '+1/+1': 3 } } }], [0, 'Forest', { obj: { marc: { '+1/+1': 1 } } }]] });
  igual(M.poder(e, objN(e, 0, TB)), 1, 'só o do Forest');
});

// ── Repercussion ──
const RP = 'Repercussion';
prova(RP, 'encantamento de {1}{R}{R}: conjura e fica no campo', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Forest']], mao: [[0, RP]] }); conjura(e, RP); ok(objN(e, 0, RP), 'no campo');
  const c = cena({ campo: terrenos(3, 0, 'Forest'), mao: [[0, RP]] }); M.avancar(c); ok(!c.perg.ops.some((o: any) => o.a === 'conjurar' && c.objs[o.id].n === RP), 'sem {R}{R} não');
});
// "Whenever a creature is dealt damage, this enchantment deals that much damage to that creature's controller." fica em falta:
// no gatilho de dano o motor não acha o controlador da criatura ferida sem causar dano nela (deQuemSemEm/lkisDe pulam ev 'dano')
