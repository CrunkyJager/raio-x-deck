// src/motor/testes/prova/mesa-wraith21-19.test.ts — WRAITHSEER nuvem 21/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, reprovada, cena as cenaBase, M, ok, igual, noCampo, resolveTudo, objN, podeConjurar, respE, ate, atacaCom, fecha, andaAte } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const roda = (e: any, fxs: any[], este: number) => { for (const fx of fxs) M.executar(e, fx, { voce: 0, este, alvos: [], ilegal: {}, lki: { alvos: [] } } as any, (_j: any, _t: any, ops: any[]) => ops[0]); e.perg = null; };

// ── família "sacrifique X. Se não puder, <efeito>" (idioma: o efeito com se existe max 0 vem ANTES do sacrifício, como o Eldrazi Monument) ──
const TH = 'Thomil, the Destroyer';
const lordDe = (e: any) => { const t = objN(e, 0, TH); t.marc.loyalty = 5; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && o.id === t.id && o.k === 2); resolveTudo(e); return objN(e, 0, 'Lord of the Pit'); };
prova(TH, '−5: ficha Lord of the Pit 7/7; na manutenção sem outra criatura causa 7 a você; com outra criatura sacrifica e não causa', () => {
  const e = cena({ campo: [[0, TH]] }); e.perg = null; const lord = lordDe(e);
  ok(lord && lord.ficha, 'ficha criada'); igual([M.poder(e, lord), M.resistencia(e, lord)], [7, 7]);
  const fxs = M.dadoDe(e, lord).gat[0].fx; const v0 = e.jogs[0].vida;
  roda(e, fxs, lord.id); igual(e.jogs[0].vida, v0 - 7, 'sem outra criatura: 7 de dano');
  ok(noCampo(e, 0).includes('Lord of the Pit'), 'o Lord não se sacrifica');
  const e2 = cena({ campo: [[0, TH], [0, 'Grizzly Bears']] }); e2.perg = null; const l2 = lordDe(e2); const v2 = e2.jogs[0].vida;
  roda(e2, M.dadoDe(e2, l2).gat[0].fx, l2.id);
  igual([e2.jogs[0].vida, noCampo(e2, 0).includes('Grizzly Bears'), noCampo(e2, 0).includes('Lord of the Pit')], [v2, false, true], 'sacrificou o Urso');
});
prova(TH, 'pode ser seu comandante: conjurado da zona de comando com {3}{B}{B}; controle: com 4 terrenos não', () => {
  ok(podeConjurar(cena({ cmd: [TH], campo: [[0, 'Swamp'], [0, 'Swamp'], [0, 'Swamp'], [0, 'Swamp'], [0, 'Swamp']] }), TH), 'da zona de comando');
  ok(!podeConjurar(cena({ cmd: [TH], campo: [[0, 'Swamp'], [0, 'Swamp'], [0, 'Swamp'], [0, 'Swamp']] }), TH), 'falta mana');
});
prova('regra: "sacrifique; se não puder" (701.21a)', 'a checagem vem antes do sacrifício: com a única outra criatura, sacrifica e não leva o efeito', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Llanowar Elves']] }); e.perg = null; const u = objN(e, 0, 'Grizzly Bears'); const v0 = e.jogs[0].vida;
  const f = { tipo: ['Creature'], ctrl: 'voce', zona: 'campo', outro: true };
  roda(e, [{ op: 'dano', quem: 'voce', qtd: 3, se: { existe: { f, max: 0 } } }, { op: 'sacrificar', quem: 'voce', f, qtd: 1 }], u.id);
  igual([e.jogs[0].vida, noCampo(e, 0)], [v0, ['Grizzly Bears']], 'Elfo sacrificado, sem dano');
});

// ── família "pular o próximo turno" (op pularTurno: jogs[j].pulaTurnos, consumido em turno.ts ao tirar o próximo turno, 614.10) ──
const proxTurnos = (e: any, n: number) => { const r: number[] = []; let ult = e.turno.n; for (let g = 0; g < 3000 && r.length < n && !e.fim; g++) { if (e.turno.n !== ult) { ult = e.turno.n; r.push(e.turno.ativo); } if (!e.perg) M.avancar(e); else M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => ['passar', 'pronto', 'nenhum', 'nao'].includes(o.a)))); } return r; };
const CT = 'Chronatog Totem';
prova(CT, '{0} só se for criatura; animado ({1}{U}) e com {0}: 4/5 até o fim do turno e eu pulo o próximo turno (o do oponente vem duas vezes seguidas)', () => {
  const e = cena({ campo: [[0, CT], [0, 'Island'], [0, 'Island']] }); e.perg = null; const t = objN(e, 0, CT);
  M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && o.id === t.id && o.k === 2), 'sem ser criatura: {0} não é oferecido');
  respE(e, (o: any) => o.a === 'ativar' && o.id === t.id && o.k === 1); resolveTudo(e); e.perg = null; M.avancar(e);
  respE(e, (o: any) => o.a === 'ativar' && o.id === t.id && o.k === 2); resolveTudo(e);
  igual([M.poder(e, t), M.resistencia(e, t)], [4, 5], '1/2 +3/+3');
  e.perg = null; M.avancar(e); ok(!(e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && o.id === t.id && o.k === 2)), 'uma vez por turno');
  igual(proxTurnos(e, 3), [1, 1, 0], 'meu turno pulado');
});
prova('Ral Zarek, Guest Lecturer', '−7: cinco moedas; o oponente alvo pula os próximos X turnos (X = caras)', () => {
  const e = cena({ campo: [[0, 'Ral Zarek, Guest Lecturer']] }); e.perg = null; const r = objN(e, 0, 'Ral Zarek, Guest Lecturer'); r.marc.loyalty = 7;
  const al = M.aleat; M.aleat = () => 0.99; M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && o.id === r.id && o.k === 3); resolveTudo(e); M.aleat = al;
  const x = e.jogs[1].pulaTurnos || 0; igual(x, 5, 'cinco caras: X = 5'); igual(e.jogs[0].pulaTurnos || 0, 0, 'eu não pulo');
  igual(proxTurnos(e, 6), [0, 0, 0, 0, 0, 1], 'só eu jogo enquanto ele pula');
});
prova('Magosi, the Waterveil', '{U},{T}: marcador eon e você pula o seu próximo turno', () => {
  const e = cena({ campo: [[0, 'Magosi, the Waterveil'], [0, 'Island']] }); e.perg = null; const m = objN(e, 0, 'Magosi, the Waterveil'); m.virada = false;
  M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && o.id === m.id && o.k === 1); resolveTudo(e);
  igual([m.marc.eon, e.jogs[0].pulaTurnos], [1, 1]); igual(proxTurnos(e, 3), [1, 1, 0]);
});
prova('regra: pular turno (614.10)', 'pular 2 consome um por turno; turno extra também é pulado; controle: sem pular, a ordem alterna', () => {
  const e = cena({}); e.perg = null; igual(proxTurnos(e, 2), [1, 0], 'normal');
  const e2 = cena({}); e2.perg = null; M.executar(e2, { op: 'pularTurno', quem: 'cadaOponente', qtd: 2 } as any, { voce: 0, alvos: [], ilegal: {}, lki: {} } as any, null);
  ok(M.fxSuportado([{ op: 'pularTurno', quem: 'voce' }]), 'aceito'); igual(proxTurnos(e2, 3), [0, 0, 1]);
  const e3 = cena({}); e3.perg = null; e3.turnosExtra = [1]; e3.jogs[1].pulaTurnos = 1; igual(proxTurnos(e3, 2), [1, 0], 'pulou o extra, depois o normal dele');
});

// ── família "sai de fase e não volta até o fim do seu próximo turno" (fasear dura fimProximoTurnoSeu: trava no objeto) ──
const TF = 'Teferi, Timeless Voyager';
const zonaUrso = (e: any) => (Object.values(e.objs).find((o: any) => o.n === 'Grizzly Bears') as any).zona;
prova(TF, '−8: as criaturas do oponente alvo saem de fase; no desvirar dele não voltam; voltam no desvirar seguinte (depois do fim do meu próximo turno)', () => {
  const e = cena({ campo: [[0, TF], [1, 'Grizzly Bears'], [1, 'Forest']] }); e.perg = null; const t = objN(e, 0, TF); t.marc.loyalty = 8;
  M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && o.id === t.id && o.k === 2); resolveTudo(e);
  igual([zonaUrso(e), noCampo(e, 1).includes('Forest')], ['faseado', true], 'só criatura');
  igual(proxTurnos(e, 1), [1]); igual(zonaUrso(e), 'faseado', 'desvirar do oponente: travada');
  igual(proxTurnos(e, 1), [0]); igual(zonaUrso(e), 'faseado', 'meu próximo turno');
  igual(proxTurnos(e, 1), [1]); igual(zonaUrso(e), 'campo', 'voltou no desvirar seguinte');
});
prova('regra: fasear sem prazo (702.26)', 'controle: volta no próximo desvirar de quem controla', () => {
  const e = cena({ campo: [[1, 'Grizzly Bears']] }); e.perg = null;
  M.executar(e, { op: 'fasear', em: { todos: { tipo: ['Creature'], zona: 'campo' } } } as any, { voce: 0, alvos: [], ilegal: {}, lki: {} } as any, null);
  igual(zonaUrso(e), 'faseado'); igual(proxTurnos(e, 1), [1]); igual(zonaUrso(e), 'campo');
});

// ── família "carta de dupla face" no filtro (duplaFace: forma duplaFace ou modal, 712.1; ficha não) ──
const IP = 'Invasion of Pyrulea';
const noTopoDe = (e: any, n: string) => { const o = e.por(0, n, { zona: 'grimorio' }); const g = e.jogs[0].zonas.grimorio; g.splice(g.indexOf(o.id), 1); g.push(o.id); return o; };
const pyrulea = (topo: string) => {
  const e = cena({ campo: [[0, IP]] }); e.perg = null; noTopoDe(e, topo); const p = objN(e, 0, IP); const m0 = e.jogs[0].zonas.mao.length;
  const fxs = M.dadoDe(e, p).gat[0].fx; igual(fxs[0], { op: 'videncia', quem: 'voce', qtd: 3 }, 'vidência 3 antes');
  roda(e, fxs.slice(1), p.id); return e.jogs[0].zonas.mao.length - m0;
};
prova(IP, 'ao entrar: vidência 3, revela o topo; terreno ou carta de dupla face → compra; outra → não (controle)', () => {
  igual([pyrulea('Forest'), pyrulea('Invasion of Kylem'), pyrulea("Agadeem's Awakening"), pyrulea('Grizzly Bears')], [1, 1, 1, 0]);
});
prova('regra: filtro duplaFace (712.1)', 'transformável e modal batem; carta comum e ficha não', () => {
  const e = cena({ campo: [[0, 'Invasion of Kylem'], [0, 'Grizzly Bears']] }); e.perg = null;
  const f = { duplaFace: true };
  igual([M.bate(e, objN(e, 0, 'Invasion of Kylem'), f), M.bate(e, objN(e, 0, 'Grizzly Bears'), f), M.bate(e, objN(e, 0, 'Grizzly Bears'), { duplaFace: false })], [true, false, true]);
  M.criarFichas(e, 0, { tipos: ['Creature'], sub: ['Warrior'], cores: 'R', pt: [1, 1] }, 1);
  ok(!M.bate(e, e.objs[e.campo[e.campo.length - 1]], f), 'ficha não');
});

// ── família "quando esta e ao menos outra [ficha de criatura] atacam" (idioma do Glimmer Lens: se existe atacando outro) ──
const IK = 'Invasion of Kylem';
const semBloq = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const guerreiros = (e: any) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.n !== 'Grizzly Bears' && M.temTipo(e, o, 'Creature'));
const tagTeam = (e: any) => { const f = (M.carta(IK) as any).faces[0].fx; roda(e, f, 0); for (const o of guerreiros(e)) o.doente = false; return guerreiros(e); };
prova(IK, "Valor's Reach Tag Team: duas fichas Guerreiro 3/2; atacando as duas juntas, cada uma ganha um +1/+1; sozinha não (controle)", () => {
  const e = cena({}); e.perg = null; const [a, b] = tagTeam(e); igual([guerreiros(e).length, M.poder(e, a), M.resistencia(e, a)], [2, 3, 2]);
  ate(e, 'atacar'); atacaCom(e, a); atacaCom(e, b); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloq);
  igual([a.marc['+1/+1'] || 0, b.marc['+1/+1'] || 0], [1, 1], 'juntas');
  const e2 = cena({ campo: [[0, 'Grizzly Bears']] }); e2.perg = null; const [c] = tagTeam(e2); const u = objN(e2, 0, 'Grizzly Bears'); u.doente = false;
  ate(e2, 'atacar'); atacaCom(e2, c); atacaCom(e2, u); fecha(e2, 'atacar'); andaAte(e2, 'principal2', semBloq);
  igual(c.marc['+1/+1'] || 0, 0, 'com criatura que não é ficha: nada');
});

// ── família "manutenção cumulativa {N}" (idioma Mystic Remora/Glacial Chasm: marcador age + sacrificar aMenosQue mana x:N × age) ──
const NS = 'Naked Singularity';
const manut = (e: any, pagar: boolean) => { const o = objN(e, 0, NS); roda0(e, M.dadoDe(e, o).gat[0].fx, o.id, pagar); return o; };
const roda0 = (e: any, fxs: any[], este: number, pagar: boolean) => { for (const fx of fxs) M.executar(e, fx, { voce: 0, este, alvos: [], ilegal: {}, lki: { alvos: [] } } as any, (_j: any, _t: any, ops: any[]) => ops.find((o: any) => o.a === (pagar ? 'pagar' : 'nao')) || ops[ops.length - 1]); e.perg = null; };
prova(NS, 'manutenção cumulativa {3}: 1º marcador paga {3} (3 terrenos) e fica; 2º pede {6}: com 3 terrenos não dá e sacrifica', () => {
  const e = cena({ campo: [[0, NS], ...[0, 1, 2].map(() => [0, 'Wastes'])] }); e.perg = null;
  const o = manut(e, true); igual([o.marc.age, noCampo(e, 0).includes(NS)], [1, true], 'pagou {3}');
  for (const id of e.campo) e.objs[id].virada = false;
  manut(e, true); igual(noCampo(e, 0).includes(NS), false, '{6} com três terrenos: sacrificado');
});
reprovada(NS, 'se virados para mana, Planícies produzem {R}, Ilhas {G}, Pântanos {W}, Montanhas {U} e Florestas {B} em vez de outro tipo',
  'peça nova: substituição do TIPO de mana produzida por terreno (106.6/614.1a) teria de entrar no plano de pagamento (mana-custo/mana-sac), não só no virar; arriscado sem tempo de passar o banco de 30', () => {});
reprovada('Tezzeret, Cruel Machinist', '−7: põe qualquer número de cartas da mão no campo viradas para baixo; são criaturas artefato 5/5',
  'falta "pôr no campo virada para baixo" com características escolhidas pelo efeito (708.2a: 2/2 é o padrão do disfarce/manifestar; aqui artefato 5/5 sem nome); peça nova de face para baixo parametrizada', () => {});
reprovada('Standard Procedure', '{1}, revelar da mão: vira uma instantânea ou feitiço de VM ≤ 3 legal no Standard (Alchemy, carta digital)',
  'carta digital (perpetual/"legal in Standard"): não existe em Commander de papel nem há lista de legalidade no motor; fica fora do formato', () => {});
