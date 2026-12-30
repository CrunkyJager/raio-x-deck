// src/motor/testes/prova/mesa-wraith21-10.test.ts — WRAITHSEER nuvem 21/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, reprovada, cena as cenaBase, M, ok, igual, objN, ativa, resolveTudo, noCampo, ate, atacaCom, fecha } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const sem = { voce: 0, alvos: [], ilegal: {}, lki: {} } as any;
const lutam = (e: any, a: string, b: string) => {   // a criatura a (sua) luta com a b (do oponente)
  const A = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.n === a), B = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.n === b);
  M.executar(e, { op: 'lutar', em: 'este', com: { alvo: 0 } } as any, { ...sem, este: A.id, alvos: [[{ o: B.id, ts: B.ts }]] }, () => ({ a: 'nao' }));
};
const oferece = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };

// ── família "criatura que lutou neste turno" (filtro lutouNoTurno; fx/lutar.ts guarda e.turno.lutas) ──
const BR = 'Boxing Ring';
prova(BR, '{T}: ficha Tesouro só se você controla uma criatura que lutou neste turno', () => {
  const e = cena({ campo: [[0, BR], [0, 'Grizzly Bears'], [1, 'Llanowar Elves']], mao: [[0, 'Forest']] });
  ok(!oferece(e, BR), 'ninguém lutou');
  lutam(e, 'Grizzly Bears', 'Llanowar Elves');
  ok(oferece(e, BR), 'o Urso lutou: pode'); ativa(e, BR, 0); resolveTudo(e);
  igual(noCampo(e, 0).filter((n: string) => n === 'Treasure').length, 1, 'um Tesouro');
  e.turno.lutas = null; objN(e, 0, BR).virada = false; ok(!oferece(e, BR), 'outro turno: não');
});
prova('regra: lutar marca as duas criaturas (701.14a), mesmo com dano 0', 'a criatura do oponente que lutou não conta para você; objeto novo (400.7) não lutou', () => {
  const e = cena({ campo: [[0, BR], [0, 'Ornithopter'], [1, 'Llanowar Elves']], mao: [[0, 'Forest']] });
  ok(M.objetosQue(e, { tipo: ['Creature'], lutouNoTurno: true } as any, sem).length === 0, 'aceito e vazio');
  lutam(e, 'Ornithopter', 'Llanowar Elves');
  igual(M.objetosQue(e, { tipo: ['Creature'], lutouNoTurno: true } as any, sem).map((o: any) => o.n).sort(), ['Llanowar Elves', 'Ornithopter'], 'as duas, poder 0');
  const t = objN(e, 0, 'Ornithopter'); M.mover(e, t.id, 'mao'); M.mover(e, t.id, 'campo'); ok(!oferece(e, BR), 'voltou: outro objeto');
});

// ── família "comandante sai da zona de comando" (903.9b não vale para quem já está no comando: o agente o devolvia ao comando) ──
const NA = 'Netherborn Altar';
prova(NA, '{T}, pôr marcador de alma: comandante da zona de comando para a mão; depois perde 3 por marcador de alma', () => {
  const e = cena({ campo: [[0, NA]], mao: [[0, 'Forest']] }); const c = e.por(0, 'Grizzly Bears', { zona: 'grimorio', obj: { cmd: true } }); M.mover(e, c.id, 'comando');
  const v0 = e.jogs[0].vida; ativa(e, NA, 0); resolveTudo(e);
  igual([e.objs[c.id].zona, objN(e, 0, NA).marc.soul, e.jogs[0].vida], ['mao', 1, v0 - 3], '1º uso');
  M.mover(e, c.id, 'comando'); objN(e, 0, NA).virada = false; igual([e.objs[c.id].zona, e.jogs[0].zonas.comando.includes(c.id)], ['comando', true], 'de volta'); e.perg = null; ativa(e, NA, 0); resolveTudo(e);
  igual([e.objs[c.id].zona, objN(e, 0, NA).marc.soul, e.jogs[0].vida], ['mao', 2, v0 - 3 - 6], '2º uso: 6');
});
prova('regra: comandante já na zona de comando não tem a escolha 903.9b', 'Command Beacon põe o comandante na mão (antes o agente escolhia "comando" e ele ficava lá)', () => {
  const e = cena({ campo: [[0, 'Command Beacon']], mao: [[0, 'Forest']] }); const c = e.por(0, 'Grizzly Bears', { zona: 'grimorio', obj: { cmd: true } }); M.mover(e, c.id, 'comando');
  ativa(e, 'Command Beacon', 0); resolveTudo(e); igual(e.objs[c.id].zona, 'mao');
});

// ── família "as cartas buscadas" (buscar guarda ctx.movidos; o efeito seguinte lê em:'anterior') ──
const NW = 'Nissa, Worldwaker';
prova(NW, '−7: busca quantos terrenos básicos quiser para o campo; eles viram Elementais 4/4 com atropelar (para sempre); embaralha', () => {
  const e = cena({ campo: [[0, NW], [0, 'Forest']], mao: [[0, 'Forest']] }); objN(e, 0, NW).marc.loyalty = 7;
  for (let i = 0; i < 3; i++) e.por(0, 'Island', { zona: 'grimorio' }); e.por(0, 'Grizzly Bears', { zona: 'grimorio' }); e.perg = null;
  ativa(e, NW, 2); resolveTudo(e);
  const ilhas = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.n === 'Island');
  igual(ilhas.map((o: any) => [M.temTipo(e, o, 'Creature'), M.poder(e, o), M.resistencia(e, o), M.kwDe(e, o).some((k: any) => k.k === 'atropelar')]), [[true, 4, 4, true], [true, 4, 4, true], [true, 4, 4, true]]);
  ok(!M.temTipo(e, objN(e, 0, 'Forest'), 'Creature'), 'o terreno que já estava não vira');
});

// ── família "anexar um/quantos quiser dos seus" (anexar com qtd {ate}: quem controla escolhe quais; antes anexava todos) ──
const NL = 'Nahiri, the Lithomancer';
const presos = (e: any, n: string) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.anexo && e.objs[o.anexo.id].n === n).map((o: any) => o.n).sort();
prova(NL, '+2: ficha Kor Soldado 1/1 e pode anexar UM Equipamento seu a ela', () => {
  const e = cena({ campo: [[0, NL], [0, 'Bonesplitter'], [0, 'Basilisk Collar']], mao: [[0, 'Forest']] }); e.perg = null;
  ativa(e, NL, 0); resolveTudo(e, (p: any) => p.tipo === 'anexar' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === 'Basilisk Collar') : -1);
  const k = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.ficha); igual(presos(e, k.n), ['Basilisk Collar'], 'só o escolhido, na ficha');
});
prova(NL, '−2: pode pôr no campo um Equipamento da mão OU do cemitério', () => {
  const e = cena({ campo: [[0, NL]], mao: [[0, 'Forest']] }); e.por(0, 'Bonesplitter', { zona: 'cemiterio' }); e.perg = null;
  ativa(e, NL, 1); resolveTudo(e); ok(noCampo(e, 0).includes('Bonesplitter'), 'veio do cemitério');
});
prova('regra: anexar com qtd {ate} escolhe (Ardenn: quantos quiser)', 'pode escolher nenhum; sem qtd continua anexando todos', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Bonesplitter'], [0, 'Basilisk Collar']] }); const u = objN(e, 0, 'Grizzly Bears');
  const fx = { op: 'anexar', em: { todos: { sub: ['Equipment'], ctrl: 'voce', zona: 'campo' } }, a: { alvo: 0 } } as any, cx = () => ({ ...sem, alvos: [[{ o: u.id, ts: u.ts }]] });
  ok(M.fxSuportado([{ ...fx, qtd: { ate: 'qualquer' } }]), 'aceito');
  M.executar(e, { ...fx, qtd: { ate: 'qualquer' } }, cx(), () => ({ a: 'nenhum' })); igual(presos(e, 'Grizzly Bears'), [], 'nenhum');
  M.executar(e, fx, cx(), () => ({ a: 'nao' })); igual(presos(e, 'Grizzly Bears'), ['Basilisk Collar', 'Bonesplitter'], 'todos');
});

// ── família "ataca você ou um planeswalker seu" (gatilho ataca com defensor voceOuPw: já existia; o dado não usava) ──
const JR = 'Jace, Reality Sculptor';
const jaceAtacado = (alvo: (e: any) => any) => {
  const e = cena({ jogs: 3, campo: [[0, JR], [1, 'Hill Giant'], [2, 'Forest']] }); e.perg = null; objN(e, 0, JR).marc.loyalty = 5;
  ativa(e, JR, 1); resolveTudo(e); e.turno.ativo = 1; const g = objN(e, 1, 'Hill Giant');
  ate(e, 'atacar'); atacaCom(e, g, alvo(e)); fecha(e, 'atacar'); resolveTudo(e); return M.poder(e, objN(e, 1, 'Hill Giant'));
};
prova(JR, '−3: até seu próximo turno, criatura de oponente que ataca você ou um planeswalker seu recebe −5/−0; atacar outro jogador não', () => {
  igual([jaceAtacado(() => ({ jog: 0 })), jaceAtacado((e: any) => ({ o: objN(e, 0, JR).id })), jaceAtacado(() => ({ jog: 2 }))], [-2, -2, 3]);
});

// ── família "mover um marcador (de qualquer tipo)" (moverMarcador sem tipoMarc: quem move escolhe o tipo; antes, o 1º da lista) ──
const AT = "Agent's Toolkit";
prova(AT, 'com +1/+1, voar, toque mortífero e escudo: quando uma criatura sua entra, pode mover UM marcador dele para ela (o escolhido)', () => {
  const e = cena({ campo: [[0, AT]], mao: [[0, 'Grizzly Bears'], [0, 'Forest']] }); const T = objN(e, 0, AT);
  T.marc = { '+1/+1': 1, flying: 1, deathtouch: 1, shield: 1 };   // a cena põe no campo sem a substituição de entrada
  e.por(0, 'Forest'); e.por(0, 'Forest'); M.avancar(e);
  const quer = (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === 'deathtouch') : p.tipo === 'talvez' || p.ops?.[0]?.a === 'sim' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
  M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Grizzly Bears')); resolveTudo(e, quer);
  const u = objN(e, 0, 'Grizzly Bears');
  igual([u.marc.deathtouch, objN(e, 0, AT).marc.deathtouch, objN(e, 0, AT).marc.flying], [1, 0, 1], 'só o toque mortífero foi');
});
prova('regra: mover "a counter" sem tipo pergunta qual (122.5)', 'Nesting Grounds também: com um tipo só, não pergunta', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Hill Giant']] }); const u = objN(e, 0, 'Grizzly Bears'), g = objN(e, 0, 'Hill Giant'); u.marc = { '+1/+1': 2, flying: 1 };
  const fx = { op: 'moverMarcador', em: { alvo: 0 }, paraObj: { alvo: 1 }, qtd: 1 } as any, cx = { ...sem, alvos: [[{ o: u.id, ts: u.ts }], [{ o: g.id, ts: g.ts }]] };
  const pergs: any[] = []; M.executar(e, fx, cx, (_j: number, t: string, ops: any[]) => { pergs.push(t); return ops.find((o: any) => o.v === 'flying'); });
  igual([pergs, g.marc.flying, u.marc['+1/+1']], [['escolha'], 1, 2]);
  u.marc = { '+1/+1': 2 }; pergs.length = 0; M.executar(e, fx, cx, (_j: number, t: string, ops: any[]) => { pergs.push(t); return ops[0]; });
  igual([pergs, g.marc['+1/+1']], [[], 1]);
});

// ── reprovadas (causa no motor grande demais para esta rodada; ver provas-falhas.md) ──
// Witness Protection: virada pela WRAITHSEER nuvem 30/12 (o conserto da camada de nome veio no wraith-faltas23-1: estado/nome.ts)
prova('Witness Protection', 'a criatura encantada se chama Legitimate Businessperson (perde o nome)', () => {
  const e = cenaBase({ campo: [[0, 'Witness Protection'], [0, 'Grizzly Bears']] }); const W = objN(e, 0, 'Witness Protection'), c = objN(e, 0, 'Grizzly Bears');
  W.anexo = { id: c.id, ts: c.ts }; e.vCamada = (e.vCamada || 0) + 1;
  igual(M.dadoDe(e, c).n, 'Legitimate Businessperson'); ok(!M.bate(e, c, { nome: 'Grizzly Bears' }, { voce: 0 }), 'sem o nome antigo');
});
reprovada('Havengul Laboratory', 'ao transformar em Havengul Mystery, volta criatura alvo do cemitério; quando ela sai do campo, transforma de volta',
  'não existe gatilho "transforma em [face]" (gatilhos.ts) nem o vínculo "a criatura posta no campo por esta" para o sai; mesma causa da Hostile Hostel e Zenos', () => {});
reprovada('Jace, Reality Sculptor', '0: com 25+ de lealdade somada entre seus Jaces, exila o grimório de cada oponente menos a última carta',
  'falta contar lealdade somada por subtipo e o exilar "todas menos a do fundo"; não deu tempo de conferir o Oracle exato nesta rodada', () => {});
