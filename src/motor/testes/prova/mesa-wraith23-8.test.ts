// src/motor/testes/prova/mesa-wraith23-8.test.ts — WRAITHSEER nuvem 23/12: famílias de "falta" consertadas pela causa. Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, ativa, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte, mais1, ate, atacaCom, fecha } from './ajuda';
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

// ---------- família: redução de custo só de habilidade de uma palavra-chave (reduzCusto deHabil soHab, mana-reducao.ts) ----------
// Silver-Fur Master: "Ninjutsu abilities you activate cost {1} less to activate." (Ninja of the Deep Hours: Ninjutsu {1}{U})
const SF = 'Silver-Fur Master', ND = 'Ninja of the Deep Hours';
const ninjaCom = (mestre: boolean) => {
  const e = cena({ campo: [[0, GB, { obj: { doente: false } }], [0, 'Island'], ...(mestre ? [[0, SF]] : [])], mao: [[0, ND], A] }); segue(e);
  return { e, onde: comNinjutsu(e, ND, [GB], GB) };
};
prova(SF, 'ninjutsu custa {1} a menos: com uma Ilha só, o Ninja of the Deep Hours (Ninjutsu {1}{U}) entra virado e atacando', () => {
  const { e, onde } = ninjaCom(true); ok(onde, 'ninjutsu oferecido'); const o = objN(e, 0, ND); ok(o && o.virada, 'entrou virado'); ok(naZona(e, 0, 'mao').includes(GB), 'o Urso voltou');
});
prova(SF, 'controle: sem o Mestre, uma Ilha não paga o Ninjutsu {1}{U}', () => { ok(!ninjaCom(false).onde, 'não oferece'); });
prova(SF, 'controle: a redução não vale para conjurar o Ninja da mão nem para outra ativada', () => {
  const e = cena({ campo: [[0, SF], ...terrenos(3, 0, 'Island')], mao: [[0, ND]] }); M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === ND), '{3}{U} com 3 Ilhas: não');
});
prova('regra 602.1', 'reduzCusto soHab: só com deHabil e palavra-chave conhecida; só a habilidade marcada', () => {
  const s = { modo: 'reduzCusto', deHabil: true, soHab: 'ninjutsu', afeta: { ctrl: 'voce', zona: 'qualquer' }, qtd: 1 } as any;
  ok(M.estReduzOk(s), 'aceita'); ok(!M.estReduzOk({ ...s, soHab: 'voar' }), 'palavra desconhecida não'); ok(!M.estReduzOk({ ...s, deHabil: undefined }), 'sem deHabil não');
  ok(M.ehHabDe(s, { _ninjutsu: true }), 'a de ninjutsu'); ok(!M.ehHabDe(s, { _equipar: true }), 'a de equipar não'); ok(!M.ehHabDe(s, undefined), 'mágica não');
});

// ---------- família: Revolt — uma permanente sua saiu do campo neste turno (palavra 'revolt'; estado/zonas.ts guarda saiuCampoT) ----------
// Fatal Push: "Destroy target creature if it has mana value 2 or less. Revolt — Destroy that creature if it has mana value 4 or
// less instead if a permanent left the battlefield under your control this turn."
const FP = 'Fatal Push', ZO = 'Zuran Orb';
const alvoN = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;
const empurra = (sacrifica: boolean, alvo: string) => {
  const e = cena({ campo: [[0, ZO], [0, 'Swamp'], [0, 'Forest'], [1, alvo]], mao: [[0, FP]] });
  if (sacrifica) { ativa(e, ZO, 0); resolveTudo(e, pega(e, 'Forest')); ok(naZona(e, 0, 'cemiterio').includes('Forest'), 'sacrifiquei a Floresta'); }
  conjura(e, FP, alvoN(e, alvo)); return e;
};
prova(FP, 'Revolt: sacrifiquei um terreno neste turno (Zuran Orb) → destrói o Hill Giant (VM 4)', () => {
  const e = empurra(true, HG); ok(!noCampo(e, 1).includes(HG), 'destruído'); ok(naZona(e, 1, 'cemiterio').includes(HG));
});
prova(FP, 'controle: com revolt, VM 5 (Serra Angel) fica', () => { ok(noCampo(empurra(true, 'Serra Angel'), 1).includes('Serra Angel'), 'ficou'); });
prova(FP, 'controle: sem nada meu sair do campo, o Hill Giant fica; o Urso (VM 2) continua morrendo', () => {
  ok(noCampo(empurra(false, HG), 1).includes(HG), 'ficou'); ok(!noCampo(empurra(false, GB), 1).includes(GB), 'Urso destruído');
});
prova('regra 207.2c', 'revolt: só permanente que EU controlava; a saída do turno anterior não conta', () => {
  const e = cena({ campo: [[0, 'Forest'], [1, GB]] }); M.avancar(e); const ctx = { voce: 0, este: -1 } as any;
  ok(!M.PALAVRA.revolt(e, ctx), 'nada saiu'); M.mover(e, objN(e, 1, GB).id, 'cemiterio'); ok(!M.PALAVRA.revolt(e, ctx), 'a do oponente não conta');
  ok(M.PALAVRA.revolt(e, { voce: 1, este: -1 } as any), 'conta para o oponente');
  M.mover(e, objN(e, 0, 'Forest').id, 'mao'); ok(M.PALAVRA.revolt(e, ctx), 'a minha voltou à mão: conta');
  e.turno.n += 1; ok(!M.PALAVRA.revolt(e, ctx), 'no turno seguinte não');
});

// ---------- família: "if a player was dealt combat damage by a [subtipo] this turn" (condição danoCombateCom, estado/lembrancas.ts) ----------
// Lost Monarch of Ifnir: "At the beginning of your second main phase, if a player was dealt combat damage by a Zombie this turn,
// mill three cards, then you may return a creature card from your graveyard to your hand."
const LM = 'Lost Monarch of Ifnir';
const monarca = (quem: string[]) => {
  const e = cena({ campo: [[0, LM, { obj: { doente: false } }], [0, GB, { obj: { doente: false } }]], mao: [A] });
  for (const n of ['Forest', 'Island', HG]) e.por(0, n, { zona: 'grimorio' });
  segue(e); ataca(e, quem, pega(e, HG)); if (!e.perg) M.avancar(e); resolveTudo(e, pega(e, HG)); return e;
};
prova(LM, 'o Zumbi (ele mesmo) causou dano de combate: na 2ª fase principal mói três e devolvo o Hill Giant à mão', () => {
  const e = monarca([LM]); igual(vida(e, 1), 36, '4 de dano'); igual(e.turno.passo, 'principal2');
  ok(naZona(e, 0, 'mao').includes(HG), 'Hill Giant na mão: ' + JSON.stringify([naZona(e, 0, 'mao'), naZona(e, 0, 'cemiterio'), naZona(e, 0, 'grimorio').slice(-4), e.pilha.length, e.perg && e.perg.tipo])); ok(['Forest', 'Island'].every(n => naZona(e, 0, 'cemiterio').includes(n)), 'os outros dois moídos');
});
prova(LM, 'controle: só o Urso (não é Zumbi) causou dano: nada é moído', () => {
  const e = monarca([GB]); igual(vida(e, 1), 38); igual(naZona(e, 0, 'cemiterio'), [], 'cemitério vazio'); ok(!naZona(e, 0, 'mao').includes(HG));
});
prova('regra 510.2', 'danoCombateCom: o subtipo de quem feriu um jogador neste turno; ctrl voce só os meus', () => {
  const e = cena({ campo: [[0, GB]] }); M.avancar(e); const c = { sub: ['Zombie'] }, ctx = { voce: 0, este: -1 } as any;
  ok(!M.danoCombateCom(e, c, ctx), 'nada'); (e.jogs[1] as any).danoCombT = { t: e.turno.n, sub: ['Zombie'], cmd: false };
  ok(M.danoCombateCom(e, c, ctx), 'o Zumbi do oponente conta'); ok(!M.danoCombateCom(e, { ...c, ctrl: 'voce' }, ctx), 'ctrl voce: não');
  (e.jogs[1] as any).danoCombT.t = e.turno.n - 1; ok(!M.danoCombateCom(e, c, ctx), 'de outro turno não');
  ok(M.danoCombateComOk(c) && !M.danoCombateComOk({ sub: [] }) && !M.danoCombateComOk({ sub: ['Zombie'], ctrl: 'oponente' }), 'validação');
});

// ---------- família: "that creature's controller" no gatilho de dano (quem 'controladorDoFerido'; ev.octrl em fx/dano-turno.ts) ----------
// Repercussion: "Whenever a creature is dealt damage, this enchantment deals that much damage to that creature's controller."
const RP = 'Repercussion';
const raio = (alvo: [number, string] | null) => {
  const e = cena({ campo: [[0, RP], [0, 'Mountain'], ...(alvo ? [alvo] : [])], mao: [[0, LB]] });
  conjura(e, LB, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => alvo ? o.o !== undefined && e.objs[o.o].n === alvo[1] : o.j === 1 || o.jog === 1) : -1);
  return e;
};
prova(RP, 'Lightning Bolt no Hill Giant do oponente: ele morre e o oponente leva 3', () => {
  const e = raio([1, HG]); ok(naZona(e, 1, 'cemiterio').includes(HG), 'morreu'); igual(vida(e, 1), 37, 'o controlador levou 3'); igual(vida(e, 0), 40);
});
prova(RP, 'a criatura é minha: quem leva o dano sou eu (Urso 2/2 leva 3: "that much" = 3)', () => {
  const e = raio([0, GB]); igual(vida(e, 0), 37); igual(vida(e, 1), 40);
});
prova(RP, 'controle: o Raio no jogador não é dano em criatura: só os 3 do Raio', () => {
  const e = cena({ campo: [[0, RP], [0, 'Mountain']], mao: [[0, LB]] }); conjura(e, LB, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === undefined) : -1);
  igual(vida(e, 1) + vida(e, 0), 77, 'só 3 no total');
});
prova('regra 603.10a', 'controladorDoFerido: o controlador de quando levou o dano (ev.octrl), mesmo se saiu do campo', () => {
  const e = cena({ campo: [[1, GB]] }); M.avancar(e); const o = objN(e, 1, GB);
  igual(M.jogDaVez(e, 'controladorDoFerido', { voce: 0, este: -1, ev: { ev: 'dano', o: o.id, octrl: 1, q: 2 } } as any, [0, 1]), [1]);
  igual(M.jogDaVez(e, 'controladorDoFerido', { voce: 0, este: -1, ev: { ev: 'dano', jog: 1, q: 2 } } as any, [0, 1]), [], 'dano em jogador: ninguém');
});

// ---------- família: manifest dread (701.62a) + "that creature" (manifestar pavor; a manifestada fica em ctx.criadas) ----------
// Moldering Gym // Weight Room: "When you unlock this door, manifest dread, then put three +1/+1 counters on that creature."
const MG = 'Moldering Gym';
const salaPeso = (escolhe: string) => {
  const e = cena({ campo: terrenos(6, 0, 'Forest'), mao: [[0, MG]] }); e.por(0, 'Island', { zona: 'grimorio' }); e.por(0, HG, { zona: 'grimorio' });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === MG && o.face === 0); resolveTudo(e, pega(e, escolhe)); return e;
};
prova(MG, 'Weight Room: olho as duas do topo, manifesto o Hill Giant (2/2 virado para baixo) com três +1/+1 = 5/5; a Ilha vai ao cemitério', () => {
  const e = salaPeso(HG); const m = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.n === HG);
  ok(m && m.viradaComo === 'manifestar', 'manifestado: ' + JSON.stringify(m && [m.viradaComo, m.zona])); igual(mais1(m), 3, 'três +1/+1'); igual(pt(e, m), [5, 5]);
  ok(naZona(e, 0, 'cemiterio').includes('Island'), 'a outra no cemitério'); ok(!naZona(e, 0, 'grimorio').includes(HG));
});
prova(MG, 'manifest dread: posso escolher a outra (a Ilha manifestada, o Hill Giant no cemitério)', () => {
  const e = salaPeso('Island'); const m = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.n === 'Island' && o.viradaComo);
  ok(m, 'Ilha manifestada'); igual(pt(e, m), [5, 5]); ok(naZona(e, 0, 'cemiterio').includes(HG), 'Hill Giant no cemitério');
});
prova('regra 701.40a', 'controle: manifestar sem pavor só pega a do topo e não mói', () => {
  const e = cena({ campo: [] }); e.por(0, 'Island', { zona: 'grimorio' }); e.por(0, HG, { zona: 'grimorio' }); M.avancar(e);
  const c0 = naZona(e, 0, 'cemiterio').length; M.executar(e, { op: 'manifestar', quem: 'voce' } as any, { voce: 0, este: -1, alvos: [] } as any, (() => ({ a: 'nenhum' })) as any);
  ok(e.campo.some((id: number) => e.objs[id].n === HG && e.objs[id].viradaComo === 'manifestar'), 'o do topo'); igual(naZona(e, 0, 'cemiterio').length, c0, 'nada moído');
});

// ---------- família: "each opponent chooses a creature they control" (repetirCada + escolherObjeto acumula ctrl cadaAtual) ----------
// Rags // Riches: Riches (aftermath {5}{U}{U}): "Each opponent chooses a creature they control. You gain control of those creatures."
const RG = 'Rags';
const riquezas = (escolhe?: string) => {
  const e = cena({ campo: [...terrenos(7, 0, 'Island'), [0, OR], [1, HG], [1, GB], [0, RG, { zona: 'cemiterio' }]], mao: [A] });
  const n = e.jogs.length; if (n > 2) e.por(2, 'Serra Angel', { zona: 'campo' });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === RG && o.face !== 'esq');
  resolveTudo(e, (p: any) => escolhe && p.j === 1 && p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === escolhe) : -1); return { e, n };
};
const deQuem = (e: any, n: string) => e.campo.filter((id: number) => e.objs[id].n === n).map((id: number) => e.objs[id].ctrl);
prova(RG, 'Riches do cemitério: cada oponente escolhe uma criatura dele e eu ganho o controle (ele escolhe o Hill Giant; o Urso fica com ele)', () => {
  const { e, n } = riquezas(HG);
  igual(deQuem(e, HG), [0], 'Hill Giant é meu'); igual(deQuem(e, GB), [1], 'o Urso fica com ele');
  if (n > 2) igual(deQuem(e, 'Serra Angel'), [0], 'a única criatura do outro oponente também');
  ok(naZona(e, 0, 'exilio').includes(RG), 'aftermath: exilada');
});
prova(RG, 'quem escolhe é o oponente: a IA dele entrega a pior (o Urso), não a melhor', () => {
  const { e } = riquezas(); igual(deQuem(e, GB), [0], 'o Urso veio'); igual(deQuem(e, HG), [1], 'o Gigante ficou');
});
prova(RG, 'controle: a minha criatura não entra na escolha e segue minha', () => { const { e } = riquezas(); igual(deQuem(e, OR), [0]); });

// ---------- família: nome escolhido por mágica, sem permanente que o guarde (efeitoTemporario grava o nome: M.fixarNome, nomear.ts) ----------
// Failure // Comply: Comply (aftermath {W}): "Choose a card name. Until your next turn, your opponents can't cast spells with the chosen name."
const FC = 'Failure';
const cumpre = (nome: string) => {
  const e = cena({ campo: [[0, 'Plains'], [0, FC, { zona: 'cemiterio' }]], mao: [[1, LB], [1, HG], [0, LB]] }); M.avancar(e);
  let ofertas: string[] = [];
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === FC && o.face !== 'esq');
  resolveTudo(e, (p: any) => { if (p.tipo !== 'escolha' || p.ctx?.o !== 'nome') return -1; ofertas = p.ops.map((o: any) => o.v); return p.ops.findIndex((o: any) => o.v === nome); });
  const da = (j: number, n: string) => e.objs[e.jogs[j].zonas.mao.find((id: number) => e.objs[id].n === n)!];
  return { e, ofertas, da };
};
prova('Failure // Comply', 'Comply: nomeio Lightning Bolt; o oponente não pode conjurá-lo, o Hill Giant sim; Comply vai ao exílio', () => {
  const { e, ofertas, da } = cumpre(LB); ok(ofertas.includes(LB) && ofertas.includes(HG), 'oferece os nomes dos oponentes: ' + JSON.stringify(ofertas));
  ok(M.naoConjura(e, 1, da(1, LB)), 'o Raio dele não'); ok(!M.naoConjura(e, 1, da(1, HG)), 'o Gigante pode');
  ok(!M.naoConjura(e, 0, da(0, LB)), 'eu posso (só os oponentes)'); ok(naZona(e, 0, 'exilio').includes(FC), 'aftermath: exilada');
});
prova('Failure // Comply', 'controle: o nome fica gravado no efeito (outro "escolhido" depois não muda) e acaba no meu próximo turno', () => {
  const { e, da } = cumpre(HG); ok(M.naoConjura(e, 1, da(1, HG)), 'o Gigante não'); ok(!M.naoConjura(e, 1, da(1, LB)), 'o Raio pode');
  for (let g = 0; g < 400 && !(e.turno.ativo === 0 && e.turno.n > 1 && e.turno.passo === 'principal1'); g++) { if (!e.perg) M.avancar(e); else M.responder(e, e.perg.tipo === 'acao' ? Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar')) : M.agenteBasico()(e, e.perg)); }
  igual(e.turno.ativo, 0); const hg = da(1, HG); ok(hg, 'segue na mão dele (sem terrenos)'); ok(!M.naoConjura(e, 1, hg), 'no meu próximo turno acabou');
});
prova('regra 611.2', 'fixarNome: troca o nome escolhido pelo do ctx; filtro sem "escolhido" fica igual', () => {
  const s = { modo: 'naoPodeConjurar', afeta: 'cadaOponente', f: { nome: 'escolhido' } };
  igual(M.fixarNome({ objs: {} } as any, s, { escolha: { nome: LB }, este: -1 }).f.nome, LB); const t = { modo: 'naoPodeConjurar', afeta: 'cadaOponente' }; ok(M.fixarNome({ objs: {} } as any, t, {}) === t);
});
