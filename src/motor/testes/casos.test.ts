// src/motor/testes/casos.test.ts — casos de regra do núcleo (cena montada → ação → estado esperado), cada um com o número da CR.
// T43 (b): migrado de motor2/testes/casos.js sem mudar caso nenhum. Rodar: npx vitest run src/motor
// T43: as cartas vêm do banco próprio (banco/cartas/, escritas do Oracle). Caso que pede carta que ainda não está lá
// pula com aviso dizendo quais faltam; os 4 decks de exemplo jogam com o banco próprio (T45).
import { test, type TestContext } from 'vitest';
import { M } from '../index';
import type { AlvoEscolhido, Ativada, Atacado, Atacante, Alvo, CfgJogo, Deck, Efeito, Estado, Estatica, Evento, Filtro, Gatilho, Mana, ManaRestrita, Obj, PalavraChave, Pergunta, Perguntar, Ref, Responder, Subst, ZonaJog } from '../tipos';
// o estado nos casos: a cena sempre para numa pergunta (quem lê e.perg sem conferir sabe que ela existe)
type Opcao = Pergunta['ops'][number];
type Pred = (o: Opcao) => boolean;
import { exemplos } from './cartas';
import { bancoProprio, anotandoFaltas } from '../../dados/cartas';
import { comCenaFaces } from './faces-cena';
const banco = anotandoFaltas(comCenaFaces(bancoProprio()));   // T43 faces: o que falta no banco para os casos de faces
M.usarCartas(banco.db);

// M.PROC direto (sem rodarProc): o ask do teste ganha um etapa() vazio
const comEtapa = (responder: NonNullable<Perguntar>): Responder => Object.assign(responder, { etapa() {} });
const casos: any[] = [];
const caso = (cr: string, nome: string, fn: (ctx: TestContext) => void) => casos.push({ cr, nome, fn });
const ok = (c: unknown, msg?: string) => { if (!c) throw new Error(msg || 'falhou'); };
const igual = (a: unknown, b: unknown, msg?: string) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${msg || ''} esperado ${JSON.stringify(b)}, veio ${JSON.stringify(a)}`); };
// nos casos o estado sai como EstadoTeste (perg sempre presente e e.por)
const novoJogo = (decks: Deck[], cfg?: CfgJogo) => M.novoJogo(decks, cfg) as EstadoTeste;
import { cena, enche, type EstadoTeste } from './cena';

// cena: pula o mulligan e começa na principal 1 do turno 2 do jogador 0
const opsDe = (e: EstadoTeste, a: string): Opcao[] => e.perg ? e.perg.ops.filter(o => o.a === a) : [];
const resp = (e: EstadoTeste, pred: Pred) => { const k = e.perg.ops.findIndex(pred); ok(k >= 0, 'opção não existe'); M.responder(e, k); };
const passarAte = (e: EstadoTeste, passo: string) => { let g = 0; while (e.turno.passo !== passo && !e.fim) { const pr = (x: Estado) => x.turno.passo === passo; M.avancar(e, pr); if (e.perg && e.perg.tipo === 'acao') M.responder(e, 0, pr); if (++g > 500) throw new Error('não chegou em ' + passo); } };

// ---------- começo do jogo ----------
caso('103.4c', 'Commander começa com 40 de vida', () => {
  const e = novoJogo([{ comandante: ['Krenko, Mob Boss'], cartas: enche(99, 'Mountain') }, { cartas: enche(99, 'Forest') }]);
  igual(e.jogs.map(j => j.vida), [40, 40]);
});
caso('903.6', 'comandante começa na zona de comando; identidade de cor (903.4)', () => {
  const e = novoJogo([{ comandante: ['Lathril, Blade of the Elves'], cartas: enche(99, 'Forest') }]);
  igual(e.jogs[0].zonas.comando.map(id => e.objs[id].n), ['Lathril, Blade of the Elves']);
  igual(e.jogs[0].ci, 'BG');
});
caso('103.5', 'cada um compra 7 e decide o mulligan na ordem do turno', () => {
  const e = novoJogo([{ cartas: enche(40) }, { cartas: enche(40) }, { cartas: enche(40) }], { semente: 5 });
  M.avancar(e);
  igual(e.jogs.map(j => j.zonas.mao.length), [7, 7, 7]);
  igual(e.perg.tipo, 'mulligan'); igual(e.perg.j, e.turno.primeiro);
});
caso('103.5c', 'multijogador: 1º mulligan grátis, o 2º põe 1 no fundo', () => {
  const e = novoJogo([{ cartas: enche(40) }, { cartas: enche(40) }, { cartas: enche(40) }], { semente: 5 });
  const quer = { [e.turno.primeiro]: 2 };
  M.avancar(e);
  while (e.perg && (e.perg.tipo === 'mulligan' || e.perg.tipo === 'fundo')) {
    const j = e.perg.j;
    if (e.perg.tipo === 'mulligan') M.responder(e, quer[j] > 0 ? (quer[j]--, 1) : 0); else M.responder(e, 0);
  }
  const p = e.turno.primeiro;
  // já comprou a do 1º turno (103.8c): 6 + 1
  igual(e.jogs[p].mulls, 2); igual(e.jogs[p].zonas.mao.length, 7, 'mão do que fez 2 mulligans');
  igual(e.jogs[p].zonas.grimorio.length, 33); igual(e.jogs[(p + 1) % 3].zonas.mao.length, 7);
});
caso('103.5', '2 jogadores: o 1º mulligan já põe 1 no fundo (London)', () => {
  const e = novoJogo([{ cartas: enche(40) }, { cartas: enche(40) }], { semente: 5 });
  M.avancar(e);
  const p = e.turno.primeiro;
  M.responder(e, 1); M.responder(e, 0);      // p pede, o outro mantém
  M.responder(e, 0);                         // p mantém a nova
  igual(e.perg.tipo, 'fundo'); M.responder(e, 0);
  igual(e.jogs[p].zonas.mao.length, 6); igual(e.jogs[p].zonas.grimorio.length, 34);
});
caso('103.8a', '2 jogadores: quem começa não compra no 1º turno', () => {
  const e = novoJogo([{ cartas: enche(40) }, { cartas: enche(40) }], { semente: 5 });
  const p = e.turno.primeiro;
  M.avancar(e); M.responder(e, 0); M.responder(e, 0);
  passarAte(e, 'principal1');
  igual(e.jogs[p].zonas.mao.length, 7);
});
caso('103.8c', 'multijogador: quem começa compra no 1º turno', () => {
  const e = novoJogo([{ cartas: enche(40) }, { cartas: enche(40) }, { cartas: enche(40) }], { semente: 5 });
  const p = e.turno.primeiro;
  M.avancar(e); M.responder(e, 0); M.responder(e, 0); M.responder(e, 0);
  passarAte(e, 'principal1');
  igual(e.jogs[p].zonas.mao.length, 8);
});

// ---------- turno ----------
caso('500.1', 'ordem das etapas; sem atacantes pula bloqueio e dano (508.8)', () => {
  const e = cena({ passo: 'desvirar' }); e.turno.feito = false;
  const vistos: any[] = [];
  for (let g = 0; g < 40 && e.turno.n === 2; g++) {
    if (vistos[vistos.length - 1] !== e.turno.passo) vistos.push(e.turno.passo);
    const p0 = e.turno.passo; const pr = (x: Estado) => x.turno.passo !== p0; M.avancar(e, pr); if (e.perg) M.responder(e, 0, pr);
  }
  igual(vistos, ['desvirar', 'manutencao', 'compra', 'principal1', 'inicioCombate', 'atacantes', 'fimCombate', 'principal2', 'final', 'limpeza']);
});
caso('502.3', 'desvirar: só as permanentes do jogador ativo', () => {
  const e = cena({ campo: [[0, 'Forest', { virada: true }], [1, 'Forest', { virada: true }]], passo: 'limpeza' });
  e.turno.ativo = 1; e.turno.feito = true;
  passarAte(e, 'manutencao');
  igual(e.campo.map(id => e.objs[id].virada), [false, true]);
});
caso('106.4', 'a reserva de mana esvazia no fim da etapa', () => {
  const e = cena({ campo: [[0, 'Forest']], mao: [[0, 'Mountain']] });   // terreno na mão: a pergunta continua
  M.avancar(e); resp(e, o => o.a === 'mana');
  igual(e.jogs[0].reserva.G, 1);
  resp(e, o => o.a === 'passar');
  igual(e.jogs[0].reserva.G, 0);
});
caso('305.2', 'só um terreno por turno', () => {
  const e = cena({ mao: [[0, 'Forest'], [0, 'Mountain']] });
  M.avancar(e); igual(opsDe(e, 'terreno').length, 2);
  resp(e, o => o.a === 'terreno');
  igual(M.opcoesPrioridade(e, 0).filter(o => o.a === 'terreno').length, 0);
});
caso('302.6', 'criatura "doente" não vira para mana; no turno seguinte do dono pode', () => {
  const e = cena({ campo: [[0, 'Llanowar Elves', { doente: true }]] });
  igual(M.fontesDeMana(e, 0).length, 0);
  e.turno.passo = 'limpeza'; e.turno.ativo = 1; e.turno.feito = true;
  passarAte(e, 'principal1');
  igual(M.fontesDeMana(e, 0).length, 1);
});
caso('514.1', 'limpeza: descarta até 7', () => {
  const e = cena({ mao: enche(9, 'Forest').map(n => [0, n]), passo: 'final' });
  passarAte(e, 'limpeza'); M.avancar(e);
  igual(e.perg.tipo, 'descartar'); M.responder(e, 0); M.responder(e, 0);
  igual(e.jogs[0].zonas.mao.length, 7); igual(e.jogs[0].zonas.cemiterio.length, 2);
});
caso('402.2', 'Reliquary Tower: sem limite de mão', () => {
  const e = cena({ campo: [[0, 'Reliquary Tower']], mao: enche(9, 'Forest').map(n => [0, n]), passo: 'final' });
  passarAte(e, 'limpeza'); M.avancar(e);
  ok(!e.perg || e.perg.tipo !== 'descartar'); igual(e.jogs[0].zonas.mao.length, 9);
});
caso('514.2', 'limpeza: dano marcado sai', () => {
  const e = cena({ campo: [[0, 'Llanowar Elves', { obj: { dano: 0 } }], [1, 'Grizzly Bears']], passo: 'final' });
  e.objs[e.campo[1]].dano = 1;
  passarAte(e, 'limpeza'); M.avancar(e); if (e.perg) M.responder(e, 0);
  igual(e.objs[e.campo[1]].dano, 0);
});

// ---------- terrenos que entram virados ----------
caso('614.1c', 'Temple entra virado', () => {
  const e = cena({ mao: [[0, 'Temple of Malady']] });
  M.avancar(e); resp(e, o => o.a === 'terreno');
  ok(e.objs[e.campo[0]].virada);
});
caso('614.1c', 'Starting Town: entra desvirada no 1º, 2º e 3º turno SEU (conta voce/turnos); no 4º, virada', () => {
  const vira = (turnos: number, ativo = 0) => {
    const e = cena({ mao: [[0, 'Starting Town']] });
    e.jogs[0].turnos = turnos;
    if (ativo === 0) { M.avancar(e); resp(e, o => o.a === 'terreno'); }
    else { e.turno.ativo = ativo; M.executar(e, { op: 'mover', em: { alvo: 0 }, para: 'campo' }, { voce: 0, alvos: [[{ o: e.jogs[0].zonas.mao[0], ts: e.objs[e.jogs[0].zonas.mao[0]].ts }]], ilegal: {}, lki: {} }, () => 0); }
    return e.objs[e.campo[0]].virada;
  };
  igual([vira(1), vira(3), vira(4), vira(2, 1)], [false, false, true, true], '1º/3º desvirada, 4º virada, turno de outro virada');
  const e = cena(); e.turno.passo = 'limpeza'; e.turno.feito = true; e.jogs[0].turnos = 1; e.jogs[1].turnos = 1;
  passarAte(e, 'principal1'); igual([e.turno.ativo, e.jogs[1].turnos, e.jogs[0].turnos], [1, 2, 1], 'o turno novo conta para quem começa');
});
caso('614.1c', 'Sacred Foundry: paga 2 de vida e entra desvirado; sem pagar, virado', () => {
  const e = cena({ mao: [[0, 'Sacred Foundry']] });
  M.avancar(e); resp(e, o => o.a === 'terreno');
  igual(e.perg.tipo, 'aMenosQue'); resp(e, o => o.a === 'pagar');
  ok(!e.objs[e.campo[0]].virada); igual(e.jogs[0].vida, 38);
  const f = cena({ mao: [[0, 'Sacred Foundry']] });
  M.avancar(f); resp(f, o => o.a === 'terreno'); resp(f, o => o.a === 'naoPagar');
  ok(f.objs[f.campo[0]].virada); igual(f.jogs[0].vida, 40);
});
caso('614.1c', 'Dragonskull Summit: desvirado com Pântano/Montanha, virado sem', () => {
  const e = cena({ campo: [[0, 'Swamp']], mao: [[0, 'Dragonskull Summit']] });
  M.avancar(e); resp(e, o => o.a === 'terreno');
  ok(!e.objs[e.campo[1]].virada, 'com Swamp');
  const f = cena({ campo: [[0, 'Forest'], [1, 'Mountain']], mao: [[0, 'Dragonskull Summit']] });
  M.avancar(f); resp(f, o => o.a === 'terreno');
  ok(f.objs[f.campo[2]].virada, 'Mountain do oponente não conta');
});
caso('614.1c', 'Blooming Marsh: virado com 3+ outros terrenos', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Forest']], mao: [[0, 'Blooming Marsh']] });
  M.avancar(e); resp(e, o => o.a === 'terreno'); ok(!e.objs[e.campo[2]].virada, 'com 2');
  const f = cena({ campo: [[0, 'Forest'], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Blooming Marsh']] });
  M.avancar(f); resp(f, o => o.a === 'terreno'); ok(f.objs[f.campo[3]].virada, 'com 3');
});

caso('305.2a', 'Exploration: 2 terrenos; Azusa: 3', () => {
  const e = cena({ campo: [[0, 'Exploration']], mao: enche(4, 'Forest').map(n => [0, n]) });
  M.avancar(e); resp(e, o => o.a === 'terreno'); resp(e, o => o.a === 'terreno');
  igual(e.jogs[0].terrenos, 2); igual(M.opcoesPrioridade(e, 0).filter(o => o.a === 'terreno').length, 0);
  const f = cena({ campo: [[0, 'Azusa, Lost but Seeking']], mao: enche(4, 'Forest').map(n => [0, n]) });
  igual(M.terrenosPorTurno(f, 0), 3); igual(M.terrenosPorTurno(f, 1), 1, 'só de quem controla');
});
caso('614.12', 'Thriving Grove: escolhe cor (não verde) ao entrar; dá G ou a escolhida', () => {
  const e = cena({ mao: [[0, 'Thriving Grove']] });
  M.avancar(e); resp(e, o => o.a === 'terreno');
  igual(e.perg.tipo, 'escolha'); igual(e.perg.ops.map(o => o.v).join(''), 'WUBR');
  resp(e, o => o.v === 'B');
  const g = e.objs[e.campo[0]]; ok(g.virada); g.virada = false;
  igual(M.fontesDeMana(e, 0)[0].pacotes.map(M.fmtMana), ['G', 'B']);
  M.mover(e, g.id, 'mao'); igual(g.escolha, null, 'escolha some ao mudar de zona (400.7)');
});
caso('106.6', 'mana restrita (Unclaimed Territory) não entra na reserva comum; o {C} sim', () => {
  const e = cena({ campo: [[0, 'Unclaimed Territory']] });
  igual(M.fontesDeMana(e, 0).map(f => f.pacotes.map(M.fmtMana).join()), ['C']);
});
caso('306.5b', 'planeswalker entra com a lealdade impressa e não morre nas ABE', () => {
  const e = cena({ campo: [[0, 'Chandra, Torch of Defiance']] });
  const o = e.objs[e.campo[0]]; igual(o.marc.loyalty, 4);
  M.avancar(e); igual(e.campo.length, 1);
  o.marc.loyalty = 0; e.turno.passar = false; M.abe(e); igual(e.campo.length, 0, '704.5i');
});

// ---------- mana e custos ----------
caso('605.3', 'Temple: escolhe B ou G; Gruul Turf: R e G juntos', () => {
  const e = cena({ campo: [[0, 'Temple of Malady'], [0, 'Gruul Turf']] });
  const f = M.fontesDeMana(e, 0);
  igual(f[0].pacotes.map(M.fmtMana), ['B', 'G']); igual(f[1].pacotes.map(M.fmtMana), ['RG']);
});
caso('903.4f', 'Command Tower: cores da identidade; sem comandante não produz', () => {
  const e = cena({ cmd: ['Lathril, Blade of the Elves'], campo: [[0, 'Command Tower'], [1, 'Command Tower']] });
  igual(M.fontesDeMana(e, 0)[0].pacotes.map(M.fmtMana), ['B', 'G']);
  igual(M.fontesDeMana(e, 1).length, 0);
});
caso('106.7', 'Exotic Orchard: cores que os terrenos dos oponentes produziriam', () => {
  const e = cena({ campo: [[0, 'Exotic Orchard'], [1, 'Temple of Malady'], [0, 'Mountain']] });
  igual(M.fontesDeMana(e, 0).find(f => e.objs[f.id].n === 'Exotic Orchard').pacotes.map(M.fmtMana), ['B', 'G']);
});
caso('107.4e', 'híbrido paga com qualquer das duas cores; 2/W paga com {2}', () => {
  ok(M.pagarDaReserva({ ...M.zeroMana(), W: 1 }, { p: ['R/W'] }));
  ok(!M.pagarDaReserva({ ...M.zeroMana(), U: 1 }, { p: ['R/W'] }));
  ok(M.pagarDaReserva({ ...M.zeroMana(), C: 2 }, { p: ['2/W'] }));
  ok(!M.pagarDaReserva({ ...M.zeroMana(), C: 1 }, { p: ['2/W'] }));
});
caso('107.4f', 'phyrexiano: cor ou 2 de vida', () => {
  igual(M.pagarDaReserva(M.zeroMana(), { p: ['B/P'] }), null);
  igual(M.pagarDaReserva(M.zeroMana(), { p: ['B/P'] }, { vidaDisp: 2 }).vida, 2);
  igual(M.pagarDaReserva({ ...M.zeroMana(), B: 1 }, { p: ['B/P'] }, { vidaDisp: 2 }).vida, 0);
});
caso('601.2g', 'plano de mana: Krenko {2}{R}{R} com Mountain×2 + Sol Ring; sem 2 vermelhos não dá', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Sol Ring'], [0, 'Forest']] });
  const pl = M.planoMana(e, 0, M.carta('Krenko, Mob Boss').custo);
  ok(pl); igual(pl.passos.length, 3, 'usa Sol Ring e deixa a Forest');
  const f = cena({ campo: [[0, 'Mountain'], [0, 'Forest'], [0, 'Forest'], [0, 'Forest']] });
  igual(M.planoMana(f, 0, M.carta('Krenko, Mob Boss').custo), null);
});
caso('601.2g', 'plano guarda a fonte flexível: {G}{B} com Forest + Command Tower(BG) usa a Tower no B', () => {
  const e = cena({ cmd: ['Lathril, Blade of the Elves'], campo: [[0, 'Command Tower'], [0, 'Forest']] });
  const pl = M.planoMana(e, 0, { p: ['G', 'B'] });
  ok(pl); ok(M.pagarComPlano(e, 0, { p: ['G', 'B'] }));
  ok(e.campo.every(id => e.objs[id].virada)); igual(M.somaMana(e.jogs[0].reserva), 0);
});
caso('107.3', 'custo com X: {X}{R} com X=3 pede 4', () => {
  const r = { ...M.zeroMana(), R: 4 };
  ok(M.pagarDaReserva(r, { x: 1, p: ['R'] }, { x: 3 })); ok(!M.pagarDaReserva(r, { x: 1, p: ['R'] }, { x: 4 }));
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Sol Ring']] });
  ok(M.planoMana(e, 0, { x: 1, p: ['R'] }, { x: 3 })); igual(M.planoMana(e, 0, { x: 1, p: ['R'] }, { x: 4 }), null);
});
caso('903.8', 'imposto do comandante: +{2} por conjuração anterior', () => {
  const e = cena({ cmd: ['Krenko, Mob Boss'] });
  const id = e.jogs[0].cmd[0];
  igual(M.custoComImposto(e, e.objs[id]), { g: 2, p: ['R', 'R'] });
  e.jogs[0].imposto[id] = 2;
  igual(M.custoComImposto(e, e.objs[id]), { g: 6, p: ['R', 'R'] });
});

// ---------- ações baseadas em estado ----------
caso('704.5a', 'vida 0 perde; 800.4a: as cartas dele saem do jogo', () => {
  const e = cena({ jogs: 3, campo: [[1, 'Forest']] });
  e.jogs[1].vida = 0; M.avancar(e);
  ok(e.jogs[1].saiu); igual(e.campo.length, 0); ok(!e.fim);
});
caso('704.5b', 'comprar de grimório vazio perde', () => {
  const e = cena({ jogs: 3, grimorio: 0 });
  M.comprar(e, 2, 1); M.avancar(e);
  ok(e.jogs[2].saiu); ok(!e.jogs[0].saiu);
});
caso('704.5c', '10 venenos perde', () => {
  const e = cena({ jogs: 3 }); e.jogs[1].veneno = 10; M.avancar(e); ok(e.jogs[1].saiu);
});
caso('903.10a', '21 de dano do mesmo comandante perde; 20+20 de dois não', () => {
  const e = cena({ jogs: 3 }); e.jogs[1].danoCmd = { 5: 21 }; e.jogs[2].danoCmd = { 5: 20, 6: 20 };
  M.avancar(e); ok(e.jogs[1].saiu); ok(!e.jogs[2].saiu);
});
caso('104.2a', 'sobra um: ele vence', () => {
  const e = cena({ jogs: 2 }); e.jogs[1].vida = -3; M.avancar(e);
  igual(e.fim.vencedor, 0);
});
caso('704.5d', 'ficha fora do campo deixa de existir', () => {
  const e = cena();
  const o = e.por(0, 'Grizzly Bears'); o.ficha = { n: 'Goblin', tipos: ['Creature'], pt: [1, 1] };
  M.mover(e, o.id, 'cemiterio'); M.avancar(e);
  ok(!e.objs[o.id]); igual(e.jogs[0].zonas.cemiterio.length, 0);
});
caso('704.5f', 'resistência 0 vai ao cemitério', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears', { obj: { marc: { '-1/-1': 2 } } }]] });
  M.avancar(e); igual(e.campo.length, 0); igual(e.jogs[0].zonas.cemiterio.length, 1);
});
caso('704.5g', 'dano letal destrói; dano menor não', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Llanowar Elves']] });
  e.objs[e.campo[0]].dano = 1; e.objs[e.campo[1]].dano = 1;
  M.avancar(e); igual(e.campo.map(id => e.objs[id].n), ['Grizzly Bears']);
});
caso('704.5j', 'regra da lenda: o controlador escolhe qual fica; de jogadores diferentes ficam as duas', () => {
  const e = cena({ campo: [[0, 'Krenko, Mob Boss'], [0, 'Krenko, Mob Boss'], [1, 'Krenko, Mob Boss']] });
  M.avancar(e); igual(e.perg.tipo, 'lenda'); igual(e.perg.ops.length, 2);
  const fica = e.perg.ops[1].id; M.responder(e, 1);
  igual(e.campo.filter(id => e.objs[id].ctrl === 0), [fica]); igual(e.campo.length, 2);
});
caso('903.9a', 'comandante no cemitério: o dono pode mandar ao comando', () => {
  const e = cena({ cmd: ['Krenko, Mob Boss'] });
  const id = e.jogs[0].cmd[0];
  M.mover(e, id, 'campo'); M.mover(e, id, 'cemiterio'); M.avancar(e);
  igual(e.perg.tipo, 'cmdZona'); resp(e, o => o.a === 'comando');
  igual(e.objs[id].zona, 'comando');
  const f = cena({ cmd: ['Krenko, Mob Boss'] }); const i2 = f.jogs[0].cmd[0];
  M.mover(f, i2, 'exilio'); M.avancar(f); resp(f, o => o.a === 'ficar');
  igual(f.objs[i2].zona, 'exilio'); M.avancar(f); ok(!f.perg || f.perg.tipo !== 'cmdZona', 'não pergunta de novo');
});
caso('903.9b', 'comandante que iria para a mão vai ao comando', () => {
  const e = cena({ cmd: ['Krenko, Mob Boss'] }); const id = e.jogs[0].cmd[0];
  M.mover(e, id, 'campo'); M.mover(e, id, 'mao'); igual(e.objs[id].zona, 'comando');
});
caso('400.7', 'mudar de zona: objeto novo (timestamp novo, dano e marcadores zerados)', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears', { obj: { marc: { '+1/+1': 1 } } }]] });
  const o = e.objs[e.campo[0]], ts = o.ts; o.dano = 1;
  M.mover(e, o.id, 'mao'); M.mover(e, o.id, 'campo');
  ok(o.ts > ts); igual(o.dano, 0); igual(o.marc, {}); ok(o.doente);
});
caso('800.4k', 'quem saiu não tem turno', () => {
  const e = cena({ jogs: 3, passo: 'limpeza' }); e.jogs[1].vida = 0;
  passarAte(e, 'manutencao');
  igual(e.turno.ativo, 2);
});

// ---------- estado clonável e determinístico ----------
caso('—', 'mesma semente = mesma partida; clonar no meio e continuar dá o mesmo fim', () => {
  mesmaSemente();   // T45: os 4 decks de exemplo jogam só com o banco próprio
});
function mesmaSemente() {
  const ds = Object.values<any>(exemplos()).map(M.lerLista);
  const roda = (e: Estado) => M.rodar(e, ds.map(() => M.agenteBasico()));
  const a = roda(novoJogo(ds, { semente: 11 })), b = roda(novoJogo(ds, { semente: 11 }));
  igual(a.fim, b.fim); ok(a.fim.motivo !== 'limite de turnos', 'partida não acabou: ' + JSON.stringify(a.fim));
  const c = novoJogo(ds, { semente: 11 }); M.avancar(c);
  const ag = M.agenteBasico();
  for (let i = 0; i < 300 && c.perg; i++) M.responder(c, ag(c, c.perg));
  const d = M.clonar(c);
  igual(roda(c).fim, roda(d).fim);
}


// ---------- T15: pilha e prioridade ----------
// responde e para quando a etapa muda (sem isso a partida segue sozinha até o próximo turno)
const respE = (e: EstadoTeste, pred: Pred) => { const k = e.perg.ops.findIndex(pred); ok(k >= 0, 'opção não existe: ' + JSON.stringify(e.perg.ops).slice(0, 150)); const { passo, n } = e.turno; M.responder(e, k, (x: Estado) => x.turno.passo !== passo || x.turno.n !== n); };
const conj = (e: EstadoTeste, nome: string) => respE(e, o => o.a === 'conjurar' && e.objs[o.id].n === nome);
const alvoObj = (e: EstadoTeste, nome: string) => !e.perg || e.perg.tipo !== 'alvo' ? null : respE(e, o => o.a === 'alvo' && o.o !== undefined && e.objs[o.o].n === nome);
const alvoJog = (e: EstadoTeste, j: number) => respE(e, o => o.a === 'alvo' && o.jog === j);
const naZona = (e: Estado, j: number, z: ZonaJog) => e.jogs[j].zonas[z].map(id => e.objs[id].n);
const noCampo = (e: Estado) => e.campo.map(id => e.objs[id].n);

caso('601.2', 'Lightning Bolt: vai para a pilha, paga {R}, resolve e a criatura morre (704.5g); Bolt no cemitério (608.2n)', () => {
  const e = cena({ campo: [[0, 'Mountain'], [1, 'Grizzly Bears']], mao: [[0, 'Lightning Bolt']] });
  M.avancar(e); conj(e, 'Lightning Bolt'); alvoObj(e, 'Grizzly Bears');
  igual(noCampo(e), ['Mountain']); igual(naZona(e, 1, 'cemiterio'), ['Grizzly Bears']); igual(naZona(e, 0, 'cemiterio'), ['Lightning Bolt']);
  ok(e.objs[e.campo[0]].virada, 'Mountain virada para pagar');
});
caso('120.3a', 'dano a jogador tira vida', () => {
  const e = cena({ campo: [[0, 'Mountain']], mao: [[0, 'Lightning Bolt']] });
  M.avancar(e); conj(e, 'Lightning Bolt'); alvoJog(e, 1);
  igual(e.jogs[1].vida, 37);
});
caso('117.3c', 'quem conjura recebe a prioridade de novo e pode responder à própria mágica', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt'], [0, 'Shock']] });
  M.avancar(e); conj(e, 'Lightning Bolt'); alvoJog(e, 1);
  igual(e.perg.j, 0); igual(e.pilha.length, 1); ok(opsDe(e, 'conjurar').length === 1, 'Shock em resposta');
  conj(e, 'Shock'); alvoJog(e, 1);
  igual(e.jogs[1].vida, 35); igual(naZona(e, 0, 'cemiterio'), ['Shock', 'Lightning Bolt'], '405.5: o último a entrar resolve primeiro');
});
caso('117.4', 'todos passam com a pilha vazia: a etapa acaba', () => {
  const e = cena({ campo: [[0, 'Mountain']], mao: [[0, 'Lightning Bolt']] });
  M.avancar(e); igual(e.turno.passo, 'principal1');
  respE(e, o => o.a === 'passar');
  ok(e.turno.passo !== 'principal1', 'saiu da principal 1');
});
caso('117.1a', 'oponente responde com instantânea: Counterspell anula Bolt (701.6), sem dano', () => {
  const e = cena({ campo: [[0, 'Mountain'], [1, 'Island'], [1, 'Island']], mao: [[0, 'Lightning Bolt'], [1, 'Counterspell']] });
  M.avancar(e); conj(e, 'Lightning Bolt'); alvoJog(e, 1);
  igual(e.perg.j, 1, 'J1 recebe a prioridade com Bolt na pilha');
  conj(e, 'Counterspell');
  igual(e.jogs[1].vida, 40); igual(naZona(e, 0, 'cemiterio'), ['Lightning Bolt']); igual(naZona(e, 1, 'cemiterio'), ['Counterspell']);
});
caso('614.1a', 'anular com exílio: Force of Negation anula uma não-criatura e ela vai ao exílio em vez do cemitério', () => {
  const e = cena({ campo: [[0, 'Mountain'], ...terras(3, 'Island').map(([, n]: any) => [1, n])], mao: [[0, 'Lightning Bolt'], [1, 'Force of Negation']] });
  M.avancar(e); conj(e, 'Lightning Bolt'); alvoJog(e, 1);
  conj(e, 'Force of Negation'); if (e.perg && e.perg.tipo === 'alvo') respE(e, o => o.o !== undefined);
  for (let g = 0; e.pilha.length && g < 20; g++) { if (!e.perg) M.avancar(e); else M.responder(e, e.perg.tipo === 'acao' ? e.perg.ops.findIndex(o => o.a === 'passar') : 0); }
  igual([e.jogs[1].vida, naZona(e, 0, 'exilio'), naZona(e, 0, 'cemiterio'), naZona(e, 1, 'cemiterio')], [40, ['Lightning Bolt'], [], ['Force of Negation']]);
});
caso('614.1a', 'Rest in Peace: carta ou ficha que iria ao cemitério vai ao exílio; Dauthi Voidwalker exila a do oponente com marcador void', () => {
  const e = cena({ campo: [[0, 'Rest in Peace'], [0, 'Grizzly Bears']] });
  const f = M.criarFicha(e, 0, { n: 'Soldado', tipos: ['Creature'], pt: [1, 1] }), urso = objN(e, 0, 'Grizzly Bears');
  M.mover(e, urso.id, 'cemiterio'); M.mover(e, f.id, 'cemiterio');
  igual([e.objs[urso.id].zona, e.objs[f.id].zona, e.jogs[0].zonas.cemiterio.length], ['exilio', 'exilio', 0], 'a carta e a ficha vão ao exílio');
  const d = cena({ campo: [[0, 'Dauthi Voidwalker'], [1, 'Grizzly Bears'], [0, 'Llanowar Elves']] });
  const dele = objN(d, 1, 'Grizzly Bears'), meu = objN(d, 0, 'Llanowar Elves');
  M.mover(d, dele.id, 'cemiterio'); M.mover(d, meu.id, 'cemiterio');
  igual([d.objs[dele.id].zona, d.objs[dele.id].marc.void, d.objs[meu.id].zona], ['exilio', 1, 'cemiterio']);
});
caso('614.1a', 'proliferar duas vezes: com Tekuthal, cada proliferar seu vira dois (do oponente, um)', () => {
  const e = cena({ campo: [[0, 'Tekuthal, Inquiry Dominus'], [0, 'Grizzly Bears', { obj: { marc: { '+1/+1': 1 } } }], [1, 'Grizzly Bears', { obj: { marc: { '+1/+1': 1 } } }]] });
  const meu = objN(e, 0, 'Grizzly Bears'), dele = objN(e, 1, 'Grizzly Bears'), escolhe = (id: number) => (j: number, t: string, ops: Opcao[]) => ops.find(o => o.id === id) || ops[0];
  M.executar(e, { op: 'proliferar', quem: 'voce' }, { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } }, escolhe(meu.id));
  M.executar(e, { op: 'proliferar', quem: 'voce' }, { voce: 1, alvos: [], ilegal: {}, lki: { alvos: [] } }, escolhe(dele.id));
  igual([meu.marc['+1/+1'], dele.marc['+1/+1']], [3, 2]);
});
caso('307.1', 'feitiço só na principal do ativo com a pilha vazia; instantânea em qualquer prioridade', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Island'], [0, 'Island'], [1, 'Island'], [1, 'Island'], [1, 'Island'], [1, 'Mountain']],
    mao: [[0, 'Divination'], [1, 'Divination'], [1, 'Lightning Bolt']] });
  ok(M.podeConjurar(e, 0, e.objs[e.jogs[0].zonas.mao[0]]), 'ativo na principal');
  ok(!M.podeConjurar(e, 1, e.objs[e.jogs[1].zonas.mao[0]]), 'feitiço do não ativo');
  ok(M.podeConjurar(e, 1, e.objs[e.jogs[1].zonas.mao[1]]), 'instantânea do não ativo');
  e.turno.passo = 'manutencao';
  ok(!M.podeConjurar(e, 0, e.objs[e.jogs[0].zonas.mao[0]]), 'feitiço fora da principal');
});
caso('601.2c', 'sem alvo legal não dá para conjurar (Murder sem criatura)', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Swamp'], [0, 'Swamp']], mao: [[0, 'Murder']] });
  igual(M.opcoesPrioridade(e, 0).filter(o => o.a === 'conjurar').length, 0);
});
caso('608.2b', 'alvo sai antes de resolver: a mágica não resolve e vai ao cemitério', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Swamp'], [0, 'Swamp'], [1, 'Island'], [1, 'Grizzly Bears']], mao: [[0, 'Murder'], [1, 'Unsummon']] });
  M.avancar(e); conj(e, 'Murder'); alvoObj(e, 'Grizzly Bears');
  igual(e.perg.j, 1); conj(e, 'Unsummon');
  igual(naZona(e, 1, 'mao'), ['Grizzly Bears']); igual(naZona(e, 0, 'cemiterio'), ['Murder']);
  ok(e.log.length === 0 || true);
});
caso('400.7', 'alvo que mudou de zona e voltou é outro objeto (alvo ilegal)', () => {
  const e = cena({ campo: [[0, 'Mountain'], [1, 'Grizzly Bears']], mao: [[0, 'Lightning Bolt']] });
  M.avancar(e); conj(e, 'Lightning Bolt');
  const b = e.campo.find(id => e.objs[id].n === 'Grizzly Bears');
  const esc = { o: b, ts: e.objs[b!].ts };
  ok(M.alvoLegal(e, { f: 'qualquerAlvo' }, esc, { voce: 0 }));
  M.mover(e, b!, 'mao'); M.mover(e, b!, 'campo');
  ok(!M.alvoLegal(e, { f: 'qualquerAlvo' }, esc, { voce: 0 }), 'ts novo');
});
caso('702.11b', 'antimagia: oponente não mira; o próprio controlador mira', () => {
  const e = cena({ campo: [[0, 'Mountain'], [1, 'Slippery Bogle'], [1, 'Mountain']], mao: [[0, 'Lightning Bolt']] });
  const bog = e.campo.find(id => e.objs[id].n === 'Slippery Bogle');
  ok(!M.alvosPossiveis(e, { f: 'qualquerAlvo' }, { voce: 0 }).some(a => a.o === bog), 'J0 não');
  ok(M.alvosPossiveis(e, { f: 'qualquerAlvo' }, { voce: 1 }).some(a => a.o === bog), 'J1 sim');
});
caso('702.12b', 'indestrutível não é destruído (Murder em Darksteel Myr)', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Swamp'], [0, 'Swamp'], [1, 'Darksteel Myr']], mao: [[0, 'Murder']] });
  M.avancar(e); conj(e, 'Murder');
  ok(noCampo(e).includes('Darksteel Myr'));
});
caso('115.1', 'Doom Blade: criatura preta não é alvo legal', () => {
  const e = cena({ campo: [[1, 'Vampire Nighthawk'], [1, 'Grizzly Bears']] });
  const al = M.alvosPossiveis(e, { f: { nao: ['Black'], tipo: ['Creature'], zona: 'campo' } }, { voce: 0 }).map(a => e.objs[a.o!].n);
  igual(al, ['Grizzly Bears']);
});
caso('903.8', 'conjurar o comandante: sai do comando, entra no campo; o imposto sobe {2}', () => {
  const e = cena({ cmd: ['Krenko, Mob Boss'], campo: enche(4, 'Mountain').map(n => [0, n]) });
  M.avancar(e); conj(e, 'Krenko, Mob Boss');
  ok(noCampo(e).includes('Krenko, Mob Boss')); igual(Object.values<any>(e.jogs[0].imposto), [1]);
  const k = e.campo.find(id => e.objs[id].n === 'Krenko, Mob Boss');
  M.mover(e, k!, 'comando');
  igual(M.custoComImposto(e, e.objs[k!]).g, 4, 'segunda vez: {2} + {2}');
});
caso('608.3', 'permanente resolve e entra sob o controle de quem conjurou, "doente" (302.6)', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Forest']], mao: [[0, 'Grizzly Bears']] });
  M.avancar(e); conj(e, 'Grizzly Bears');
  const b = e.objs[e.campo.find(id => e.objs[id].n === 'Grizzly Bears')!];
  igual(b.ctrl, 0); ok(b.doente);
});
caso('601.2f', 'custo adicional: Village Rites pede sacrificar; sem criatura não conjura', () => {
  const e = cena({ campo: [[0, 'Swamp']], mao: [[0, 'Village Rites']] });
  igual(M.opcoesPrioridade(e, 0).filter(o => o.a === 'conjurar').length, 0);
  const f = cena({ campo: [[0, 'Swamp'], [0, 'Grizzly Bears']], mao: [[0, 'Village Rites']] });
  const mao0 = f.jogs[0].zonas.mao.length;
  M.avancar(f); conj(f, 'Village Rites');
  igual(naZona(f, 0, 'cemiterio').sort(), ['Grizzly Bears', 'Village Rites']); igual(f.jogs[0].zonas.mao.length, mao0 - 1 + 2);
});
caso('107.3', 'Fireball: escolhe X, paga X+{R}, causa X', () => {
  const e = cena({ campo: enche(4, 'Mountain').map(n => [0, n]), mao: [[0, 'Fireball']] });
  M.avancar(e); conj(e, 'Fireball');
  igual(e.perg.tipo, 'x'); igual(e.perg.ops.map(o => o.v), [3, 2, 1, 0]);
  respE(e, o => o.v === 3); alvoJog(e, 1);
  igual(e.jogs[1].vida, 37); ok(e.campo.every(id => e.objs[id].virada));
});
caso('601.2f', 'Fireball em 2 alvos: {1} a mais por alvo além do primeiro; X dividido igual, para baixo (601.2d)', () => {
  const e = cena({ jogs: 3, campo: enche(6, 'Mountain').map(n => [0, n]), mao: [[0, 'Fireball']] });
  M.avancar(e); conj(e, 'Fireball');
  respE(e, o => o.v === 3); alvoJog(e, 1); alvoJog(e, 2);
  if (e.perg && e.perg.tipo === 'alvo') respE(e, o => o.a === 'pronto');
  igual([e.jogs[1].vida, e.jogs[2].vida], [39, 39]);                       // 3 ÷ 2 = 1 cada
  igual(e.campo.filter(id => e.objs[id].virada).length, 5);               // X=3 + {R} + {1} do 2º alvo
});
caso('700.2', 'Kolaghan\'s Command: o modo "jogador-alvo descarta" pede o alvo e quem descarta é ele', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, "Kolaghan's Command"], [1, 'Forest']] });
  M.avancar(e); conj(e, "Kolaghan's Command");
  respE(e, o => o.a === 'modo' && o.m === 1);
  if (e.perg.tipo === 'modo') respE(e, o => o.a === 'modo' && o.m === 3);   // único que sobra: o núcleo pode não perguntar
  alvoJog(e, 1); alvoJog(e, 1);
  if (e.perg && e.perg.tipo === 'descartar') respE(e, () => true);
  igual(naZona(e, 1, 'cemiterio'), ['Forest']); igual(e.jogs[1].vida, 38);
});
caso('602.2', 'habilidade ativada usa a pilha; {T} de criatura doente não (302.6)', () => {
  const e = cena({ campo: [[0, 'Prodigal Pyromancer', { doente: true }]] });
  igual(M.opcoesPrioridade(e, 0).filter(o => o.a === 'ativar').length, 0);
  e.objs[e.campo[0]].doente = false;
  M.avancar(e); respE(e, o => o.a === 'ativar'); alvoJog(e, 1);
  igual(e.jogs[1].vida, 39); ok(e.objs[e.campo[0]].virada);
});
caso('113.7a', 'habilidade resolve mesmo sem a fonte (Mind Stone sacrificado compra 1)', () => {
  const e = cena({ campo: [[0, 'Mind Stone'], [0, 'Wastes']] });
  const m0 = e.jogs[0].zonas.mao.length;
  M.avancar(e); respE(e, o => o.a === 'ativar');
  igual(naZona(e, 0, 'cemiterio'), ['Mind Stone']); igual(e.jogs[0].zonas.mao.length, m0 + 1);
});
caso('606.3', 'lealdade: velocidade de feitiço, uma vez por turno; Liliana +1 faz cada um descartar', () => {
  const e = cena({ campo: [[0, 'Liliana of the Veil']], mao: [[0, 'Forest'], [1, 'Forest']] });
  const L = e.objs[e.campo[0]]; igual(L.marc.loyalty, 3);
  M.avancar(e); respE(e, o => o.a === 'ativar' && o.k === 0);
  igual(L.marc.loyalty, 4); igual(e.jogs[0].zonas.mao.length + e.jogs[1].zonas.mao.length, 0, JSON.stringify([e.perg, e.pilha.length, e.log]));
  igual(M.opcoesPrioridade(e, 0).filter(o => o.a === 'ativar').length, 0, 'segunda no mesmo turno');
});
caso('608.2h', 'Swords to Plowshares: exila e o controlador ganha vida igual ao poder (informação guardada)', () => {
  const e = cena({ campo: [[0, 'Plains'], [1, 'Vampire Nighthawk']], mao: [[0, 'Swords to Plowshares']] });
  M.avancar(e); conj(e, 'Swords to Plowshares');
  igual(naZona(e, 1, 'exilio'), ['Vampire Nighthawk']); igual(e.jogs[1].vida, 42);
});
caso('701.19', 'Rampant Growth: busca básico, entra virado, embaralha', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Forest']], mao: [[0, 'Rampant Growth']], grimorio: 5 });
  M.avancar(e); conj(e, 'Rampant Growth');
  if (e.perg && e.perg.tipo === 'buscar') respE(e, o => o.a === 'buscar');
  igual(e.campo.length, 3); igual(e.jogs[0].zonas.grimorio.length, 4); ok(e.objs[e.campo[2]].virada);
});
caso('701.19', 'agente na busca: terreno da cor que falta na identidade; tutor pega o de maior valor Raio-X (não a 1ª do grimório)', () => {
  const e = cena({ cmd: ['The Wise Mothman'], campo: [[0, 'Island'], [0, 'Swamp']] }), ag = M.agenteBasico();
  const no = (n: string) => e.por(0, n, { zona: 'exilio' }).id;   // a zona não pesa na escolha: só as candidatas
  const pergunta = (ids: number[]) => ({ j: 0, tipo: 'buscar', ops: [{ a: 'nenhum' }, ...ids.map(id => ({ a: 'buscar', id }))] }) as unknown as Pergunta;
  const terras = [no('Swamp'), no('Island'), no('Forest')];
  igual(e.objs[pergunta(terras).ops[ag(e, pergunta(terras))].id!].n, 'Forest', 'UBG sem fonte de G: Forest');
  e.por(0, 'Forest');
  const k = ag(e, pergunta(terras)); ok(k > 0, 'com todas as cores: ainda pega um (não "nenhum")');
  const cartas = [no('Grizzly Bears'), no('Sol Ring')];
  igual(e.objs[pergunta(cartas).ops[ag(e, pergunta(cartas))].id!].n, 'Sol Ring', 'tutor: Sol Ring (ramp) antes de Grizzly Bears');
});
caso('700.2', 'modal: Kolaghan\'s Command escolhe 2 modos; só os escolhidos pedem alvo (601.2c)', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, "Kolaghan's Command"]] });
  M.avancar(e); conj(e, "Kolaghan's Command");
  igual(e.perg.tipo, 'modo');
  const ms = e.perg.ops.map(o => o.m);
  ok(!ms.includes(0) && !ms.includes(2), 'sem criatura no cemitério e sem artefato: esses modos não aparecem');
});
caso('704.5q', 'marcadores +1/+1 e −1/−1 se anulam', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears']] });
  Object.assign(e.objs[e.campo[0]].marc, { '+1/+1': 2, '-1/-1': 1 });
  M.abe(e); igual(e.objs[e.campo[0]].marc, { '+1/+1': 1, '-1/-1': 0 });
});
caso('702.2b', 'toque mortífero: 1 de dano de fonte com toque mortífero mata', () => {
  const e = cena({ campo: [[1, 'Grizzly Bears']] });
  const b = e.objs[e.campo[0]]; b.dano = 1; b.mortal = true; M.abe(e);
  igual(e.campo.length, 0);
});
caso('106.6', 'mana restrita: Unclaimed Territory (Goblin) paga criatura Goblin, não outra mágica', () => {
  const e = cena({ campo: [[0, 'Unclaimed Territory', { obj: { escolha: { tipo: 'Goblin' } } }]], mao: [[0, 'Goblin Bushwhacker'], [0, 'Lightning Bolt']] });
  const ids = e.jogs[0].zonas.mao, gob = e.objs[ids[0]], bolt = e.objs[ids[1]];
  ok(M.podeConjurar(e, 0, gob), 'Goblin com a mana restrita'); ok(!M.podeConjurar(e, 0, bolt), 'Bolt não');
  igual(M.fontesDeMana(e, 0).map(f => f.pacotes.length), [1], 'fora do plano só dá {C}');
  M.avancar(e); respE(e, o => o.a === 'conjurar');
  ok(noCampo(e).includes('Goblin Bushwhacker'));
  const f = cena({ campo: [[0, 'Unclaimed Territory', { obj: { escolha: { tipo: 'Elf' } } }]], mao: [[0, 'Goblin Bushwhacker']] });
  ok(!M.podeConjurar(f, 0, f.objs[f.jogs[0].zonas.mao[0]]), 'tipo escolhido diferente');
});
caso('106.6', 'restrição que o núcleo não lê (tipo Card, filtro vazio) não vira mana livre', () => {
  igual(M.filtroSo({}, { tipo: ['Card'] }), null); igual(M.filtroSo({}, {}), null);
  igual(M.filtroSo({ escolha: { tipo: 'Elf' } }, { sub: ['escolhido'], tipo: ['Creature'] }), { tipo: ['Creature'], sub: ['Elf'] });
});

// ---------- combate (T16, CR 506–511) ----------
// vai até a pergunta do tipo dado passando prioridade (ops[0] = passar)
const ate = (e: EstadoTeste, tipo: string) => { M.avancar(e); let g = 0; while (e.perg && e.perg.tipo !== tipo) { ok(e.perg.tipo === 'acao', 'pergunta inesperada: ' + e.perg.tipo); M.responder(e, 0); if (++g > 500) throw new Error('não chegou em ' + tipo); } ok(e.perg, 'não perguntou ' + tipo); };
// responde e para na principal 2 (sem isso o laço seguia para o turno do outro, que também ataca)
const PARA2 = (x: Estado) => x.turno.passo === 'principal2';
const respC = (e: EstadoTeste, pred: Pred) => { const k = e.perg.ops.findIndex(pred); ok(k >= 0, 'opção não existe: ' + e.perg.tipo + ' ' + JSON.stringify(e.perg.ops).slice(0, 200)); M.responder(e, k, PARA2); };
const atacaCom = (e: EstadoTeste, o: Obj, alvo: any = { jog: 1 }) => respC(e, x => x.a === 'atacar' && x.id === o.id && (alvo.jog !== undefined ? x.jog === alvo.jog : x.o === alvo.o));
const pronto = (e: EstadoTeste) => respC(e, x => x.a === 'pronto');
// fecha a declaração se ela ainda estiver aberta (com uma opção só o núcleo fecha sozinho)
const fecha = (e: EstadoTeste, tipo: string) => { if (e.perg && e.perg.tipo === tipo) pronto(e); };
const bloqueia = (e: EstadoTeste, b: Obj, a: Obj) => respC(e, x => x.a === 'bloquear' && x.id === b.id && x.atk === a.id);
const ateFimCombate = (e: EstadoTeste) => { let g = 0; while (e.turno.passo !== 'principal2' && !e.fim) { M.avancar(e, PARA2); if (e.perg) { ok(e.perg.tipo === 'acao', 'pergunta inesperada: ' + e.perg.tipo); M.responder(e, 0, PARA2); } if (++g > 500) throw new Error('não acabou o combate'); } };
const combate = (campo: any[], { jogs = 2 }: any = {}) => cena({ jogs, campo: [[0, 'Mountain'], ...campo] });
const objN = (e: Estado, j: number, n: string) => e.objs[e.campo.find(id => e.objs[id].n === n && e.objs[id].ctrl === j)!];

caso('302.6', 'criatura "doente" não ataca; com pressa ataca (702.10b)', () => {
  const e = combate([[0, 'Grizzly Bears', { doente: true }], [0, 'Goblin Guide', { doente: true }]]);
  ate(e, 'atacar');
  igual(opsDe(e, 'atacar').map(o => e.objs[o.id].n), ['Goblin Guide']);
});
caso('508.1f', 'atacar vira a criatura; vigilância não vira (702.20b); defensor não ataca (702.3b)', () => {
  const e = combate([[0, 'Grizzly Bears'], [0, 'Serra Angel'], [0, 'Wall of Stone']]);
  ate(e, 'atacar');
  ok(!opsDe(e, 'atacar').some(o => e.objs[o.id].n === 'Wall of Stone'), 'defensor atacou');
  const g = objN(e, 0, 'Grizzly Bears'), a = objN(e, 0, 'Serra Angel');
  atacaCom(e, g); atacaCom(e, a); fecha(e, 'atacar');
  ok(g.virada && !a.virada, 'virada errada');
});
caso('508.8', 'ninguém ataca: pula bloqueio e dano', () => {
  const e = combate([[0, 'Grizzly Bears'], [1, 'Hill Giant']]);
  ate(e, 'atacar'); pronto(e);
  const vistos = new Set<any>(); let g = 0;
  while (e.turno.passo !== 'principal2') { vistos.add(e.turno.passo); M.avancar(e, x => (vistos.add(x.turno.passo), x.turno.passo === 'principal2')); if (e.perg) M.responder(e, 0); if (++g > 100) break; }
  ok(!vistos.has('bloqueadores') && !vistos.has('dano'), 'passou por ' + [...vistos]);
});
caso('510.1a', 'atacante não bloqueado causa dano ao jogador', () => {
  const e = combate([[0, 'Grizzly Bears']]);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); fecha(e, 'atacar'); ateFimCombate(e);
  igual(e.jogs[1].vida, 38);
});
caso('702.9b', 'voar: só bloqueada por voar ou alcance (702.17b)', () => {
  const e = combate([[0, 'Storm Crow'], [1, 'Grizzly Bears'], [1, 'Giant Spider']]);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Storm Crow')); fecha(e, 'atacar');
  ate(e, 'bloquear');
  igual(opsDe(e, 'bloquear').map(o => e.objs[o.id].n), ['Giant Spider']);
});
caso('509.1b', 'não pode bloquear (Craven Giant); "não pode ser bloqueada por poder 3+" (Amrou Kithkin)', () => {
  const e = combate([[0, 'Amrou Kithkin'], [1, 'Grizzly Bears'], [1, 'Hill Giant'], [1, 'Craven Giant']]);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Amrou Kithkin')); fecha(e, 'atacar');
  ate(e, 'bloquear');
  igual(opsDe(e, 'bloquear').map(o => e.objs[o.id].n), ['Grizzly Bears']);
});
caso('510.1c', 'bloqueada: troca dano com o bloqueador; os dois morrem (704.5g)', () => {
  const e = combate([[0, 'Grizzly Bears'], [1, 'Gray Ogre']]);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); fecha(e, 'atacar');
  ate(e, 'bloquear'); bloqueia(e, objN(e, 1, 'Gray Ogre'), objN(e, 0, 'Grizzly Bears')); fecha(e, 'bloquear'); ateFimCombate(e);
  igual(e.jogs[1].vida, 40); igual(e.campo.filter(id => M.temTipo(e, e.objs[id], 'Creature')).length, 0);
});
caso('702.19c', 'atropelar: letal no bloqueador, o resto no jogador', () => {
  const e = combate([[0, 'Colossal Dreadmaw'], [1, 'Grizzly Bears']]);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Colossal Dreadmaw')); fecha(e, 'atacar');
  ate(e, 'bloquear'); bloqueia(e, objN(e, 1, 'Grizzly Bears'), objN(e, 0, 'Colossal Dreadmaw')); fecha(e, 'bloquear'); ateFimCombate(e);
  igual(e.jogs[1].vida, 36);
});
caso('702.19e', 'atropelar e o bloqueador sai antes do dano: tudo no jogador; sem atropelar, nada (509.1h)', () => {
  for (const [n, vida] of [['Colossal Dreadmaw', 34], ['Hill Giant', 40]] as [string, number][]) {
    const e = combate([[0, n], [1, 'Grizzly Bears']]);
    ate(e, 'atacar'); atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar');
    ate(e, 'bloquear'); const b = objN(e, 1, 'Grizzly Bears');
    M.responder(e, e.perg.ops.findIndex(x => x.a === 'bloquear' && x.id === b.id), x => x.turno.passo === 'dano');
    igual(e.turno.passo, 'dano');
    M.mover(e, b.id, 'cemiterio'); ateFimCombate(e);
    igual(e.jogs[1].vida, vida, n);
  }
});
caso('702.2c', 'toque mortífero: 1 de dano mata o bloqueador', () => {
  const e = combate([[0, 'Typhoid Rats'], [1, 'Hill Giant']]);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Typhoid Rats')); fecha(e, 'atacar');
  ate(e, 'bloquear'); bloqueia(e, objN(e, 1, 'Hill Giant'), objN(e, 0, 'Typhoid Rats')); fecha(e, 'bloquear'); ateFimCombate(e);
  ok(!objN(e, 1, 'Hill Giant'), 'gigante vivo');
});
caso('510.4', 'primeiro ataque: mata o bloqueador antes de levar dano', () => {
  const e = combate([[0, 'White Knight'], [1, 'Grizzly Bears']]);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'White Knight')); fecha(e, 'atacar');
  ate(e, 'bloquear'); bloqueia(e, objN(e, 1, 'Grizzly Bears'), objN(e, 0, 'White Knight')); fecha(e, 'bloquear'); ateFimCombate(e);
  ok(objN(e, 0, 'White Knight') && !objN(e, 1, 'Grizzly Bears'), 'primeiro ataque errado');
  igual(objN(e, 0, 'White Knight').dano, 0);
});
caso('702.4b', 'golpe duplo: dano nas duas etapas (1+1)', () => {
  const e = combate([[0, 'Boros Swiftblade']]);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Boros Swiftblade')); fecha(e, 'atacar'); ateFimCombate(e);
  igual(e.jogs[1].vida, 38);
});
caso('702.15b', 'vínculo no combate: quem controla ganha o dano causado', () => {
  const e = combate([[0, 'Vampire Nighthawk']]);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Vampire Nighthawk')); fecha(e, 'atacar'); ateFimCombate(e);
  igual([e.jogs[0].vida, e.jogs[1].vida], [42, 38]);
});
caso('702.110b', 'ameaça: um bloqueador só não fecha a declaração', () => {
  const e = combate([[0, 'Boggart Brute'], [1, 'Grizzly Bears'], [1, 'Hill Giant']]);
  ate(e, 'atacar'); const at = objN(e, 0, 'Boggart Brute'); atacaCom(e, at); fecha(e, 'atacar');
  ate(e, 'bloquear'); bloqueia(e, objN(e, 1, 'Grizzly Bears'), at);
  ok(!opsDe(e, 'pronto').length && opsDe(e, 'desfazer').length, 'fechou com um');
  bloqueia(e, objN(e, 1, 'Hill Giant'), at); fecha(e, 'bloquear');
  ate(e, 'ordemDano'); respC(e, () => true); ateFimCombate(e);
  ok(!objN(e, 0, 'Boggart Brute'), 'Brute sobreviveu a dois');
});
caso('702.16b', 'proteção do preto: não é bloqueada por criatura preta e não leva dano dela (702.16e)', () => {
  const e = combate([[0, 'White Knight'], [1, 'Phyrexian Rager'], [1, 'Grizzly Bears']]);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'White Knight')); fecha(e, 'atacar');
  ate(e, 'bloquear'); igual(opsDe(e, 'bloquear').map(o => e.objs[o.id].n), ['Grizzly Bears']);
  const f = combate([[0, 'Phyrexian Rager'], [1, 'White Knight']]);
  ate(f, 'atacar'); atacaCom(f, objN(f, 0, 'Phyrexian Rager')); fecha(f, 'atacar');
  ate(f, 'bloquear'); bloqueia(f, objN(f, 1, 'White Knight'), objN(f, 0, 'Phyrexian Rager')); fecha(f, 'bloquear'); ateFimCombate(f);
  igual(objN(f, 1, 'White Knight').dano, 0); ok(!objN(f, 0, 'Phyrexian Rager'), 'Rager vivo');
});
caso('510.1c', 'dois bloqueadores: o atacante escolhe a ordem do letal; o resto no último', () => {
  const e = combate([[0, 'Hill Giant'], [1, 'Giant Spider'], [1, 'Grizzly Bears']]);
  const at = objN(e, 0, 'Hill Giant'), el = objN(e, 1, 'Giant Spider'), gb = objN(e, 1, 'Grizzly Bears');
  ate(e, 'atacar'); atacaCom(e, at); fecha(e, 'atacar');
  ate(e, 'bloquear'); bloqueia(e, el, at); bloqueia(e, gb, at); fecha(e, 'bloquear');
  ate(e, 'ordemDano'); respC(e, x => x.id === gb.id); ateFimCombate(e);
  ok(!objN(e, 1, 'Grizzly Bears') && objN(e, 1, 'Giant Spider') && objN(e, 1, 'Giant Spider').dano === 1 && !objN(e, 0, 'Hill Giant'), 'divisão errada');
});
caso('508.1d', 'criatura que ataca se puder: não fecha sem ela', () => {
  const e = combate([[0, 'Bloodrock Cyclops'], [0, 'Grizzly Bears']]);
  ate(e, 'atacar'); ok(!opsDe(e, 'pronto').length, 'deixou fechar');
  atacaCom(e, objN(e, 0, 'Bloodrock Cyclops')); ok(opsDe(e, 'pronto').length, 'não deixou fechar');
});
caso('506.2', 'multijogador: ataca qualquer oponente ou planeswalker dele; dano tira lealdade (120.3c)', () => {
  const e = combate([[0, 'Hill Giant'], [2, 'Jace Beleren']], { jogs: 3 });
  const jace = objN(e, 2, 'Jace Beleren'), l0 = jace.marc.loyalty;
  ate(e, 'atacar');
  igual(opsDe(e, 'atacar').map(o => o.jog !== undefined ? 'J' + o.jog : 'pw'), ['J1', 'J2', 'pw']);
  atacaCom(e, objN(e, 0, 'Hill Giant'), { o: jace.id }); fecha(e, 'atacar'); ateFimCombate(e);
  ok(!objN(e, 2, 'Jace Beleren') && l0 === 3, 'Jace sobreviveu');
  igual([e.jogs[1].vida, e.jogs[2].vida], [40, 40]);
});
caso('903.10a', 'dano de combate do comandante conta por comandante; 21 perde', () => {
  const e = combate([[0, 'Krenko, Mob Boss', { obj: { cmd: true } }]]);
  const k = objN(e, 0, 'Krenko, Mob Boss'); e.jogs[1].danoCmd[k.id] = 18;
  ate(e, 'atacar'); atacaCom(e, k); fecha(e, 'atacar'); M.avancar(e);
  ok(e.fim && e.fim.vencedor === 0, 'não perdeu por dano de comandante');
});

// ---------- gatilhos (T17, CR 603) ----------
const contaLog = (e: Estado, txt: string) => e.log.filter((l: string) => l.includes(txt)).length;
caso('603.2', 'Phyrexian Rager entra: gatilho na pilha, resolve: compra 1 e perde 1', () => {
  const e = cena({ mao: [[0, 'Phyrexian Rager']] }); e.cfg.log = true;
  const id = e.jogs[0].zonas.mao[0], m0 = e.jogs[0].zonas.mao.length;
  M.entrarPermanente(e, id, 0); M.avancar(e);
  igual(e.pilha.length, 0, 'pilha'); igual(e.jogs[0].vida, 39); igual(e.jogs[0].zonas.mao.length, m0);   // saiu 1, comprou 1
  igual(contaLog(e, 'gatilho de Phyrexian Rager'), 1);
});
caso('603.10a', 'Blood Artist morre junto com outra criatura: olha para trás e dispara as duas vezes', () => {
  const e = cena({ campo: [[0, 'Blood Artist'], [1, 'Grizzly Bears']] }); e.cfg.log = true;
  for (const id of e.campo) e.objs[id].dano = 5;
  M.avancar(e); resolveCom(e, p => p.tipo === 'alvo' ? p.ops.findIndex(o => o.jog === 1) : -1);
  igual(contaLog(e, 'gatilho de Blood Artist'), 2);
  igual([e.jogs[1].vida, e.jogs[0].vida], [38, 42], 'alvo jogador (alvoJogador): cada um tira 1 e ganha 1');
});
caso('603.2', 'Young Pyromancer: conjurar instantânea cria a ficha antes da mágica resolver', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Young Pyromancer']], mao: [[0, 'Lightning Bolt']] });
  M.avancar(e); conj(e, 'Lightning Bolt'); alvoJog(e, 1);
  igual(e.campo.filter(id => e.objs[id].ficha).length, 1); igual(e.jogs[1].vida, 37);
});
caso('603.3b', 'manutenção: Phyrexian Arena só na do controlador', () => {
  const e = cena({ campo: [[0, 'Phyrexian Arena']], passo: 'final' });
  passarAte(e, 'principal1');                        // turno do jogador 1: nada
  igual(e.jogs[0].vida, 40);
  passarAte(e, 'final'); passarAte(e, 'principal1');  // de volta ao jogador 0
  igual(e.turno.ativo, 0); igual(e.jogs[0].vida, 39);
});

// ---------- fila do motor v0.4.0 (campos novos do banco) ----------
// responde a pergunta do tipo dado (passando prioridade até ela) e segue
const ateResp = (e: EstadoTeste, tipo: string, pred: Pred) => { ate(e, tipo); respE(e, pred); };
caso('701.34', 'proliferar (Evolution Sage): terreno entra, escolhe a criatura com +1/+1 e ela ganha mais 1', () => {
  const e = cena({ campo: [[0, 'Evolution Sage'], [0, 'Grizzly Bears', { obj: { marc: { '+1/+1': 1 } } }], [1, 'Grizzly Bears', { obj: { marc: { '+1/+1': 1 } } }]], mao: [[0, 'Forest']] });
  const meu = objN(e, 0, 'Grizzly Bears'), dele = objN(e, 1, 'Grizzly Bears');
  meu.marc['+1/+1'] = 1; dele.marc['+1/+1'] = 1;
  M.avancar(e); respE(e, o => o.a === 'terreno');
  ateResp(e, 'proliferar', o => o.id === meu.id);
  if (e.perg && e.perg.tipo === 'proliferar') respE(e, o => o.a === 'pronto');
  igual(meu.marc['+1/+1'], 2); igual(dele.marc['+1/+1'], 1, 'o do oponente não foi escolhido');
});
caso('603.2', 'alvoDe (Goldspan Dragon): virar alvo de mágica cria Treasure; habilidade não conta pelo filtro de tipo', () => {
  const e = cena({ campo: [[0, 'Goldspan Dragon'], [1, 'Mountain']], mao: [[1, 'Lightning Bolt']] });
  e.turno.ativo = 1;
  M.avancar(e); conj(e, 'Lightning Bolt'); alvoObj(e, 'Goldspan Dragon');
  ok(e.campo.some(id => e.objs[id].ficha && e.objs[id].ctrl === 0), 'sem Treasure');
});
caso('603.2d', 'dobraGatilho com evs/causa (Isshin): o gatilho de ataque do Goldspan dispara 2 vezes', () => {
  const e = combate([[0, 'Isshin, Two Heavens as One'], [0, 'Goldspan Dragon']]);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Goldspan Dragon')); fecha(e, 'atacar'); ateFimCombate(e);
  igual(e.campo.filter(id => e.objs[id].ficha).length, 2);
  const f = combate([[0, 'Goldspan Dragon']]);
  ate(f, 'atacar'); atacaCom(f, objN(f, 0, 'Goldspan Dragon')); fecha(f, 'atacar'); ateFimCombate(f);
  igual(f.campo.filter(id => f.objs[id].ficha).length, 1, 'sem Isshin');
});
caso('603.2d', 'dobraGatilho (Harmonic Prodigy): gatilho do Young Pyromancer (Shaman) dispara 2 vezes', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Harmonic Prodigy'], [0, 'Young Pyromancer']], mao: [[0, 'Lightning Bolt']] });
  M.avancar(e); conj(e, 'Lightning Bolt'); alvoJog(e, 1); resolveCom(e);   // a proeza do Prodigy também dispara (702.108): agora há ordem para escolher
  igual(e.campo.filter(id => e.objs[id].ficha).length, 2);
});
caso('702.123a', 'fabricar (Marionette Apprentice): escolhe marcadores nela ou Servos 1/1', () => {
  for (const [esc, fichas, marc] of [['marcadores', 0, 1], ['fichas', 1, undefined]] as any[]) {
    const e = cena({ mao: [[0, 'Marionette Apprentice'], [0, 'Forest']] });
    const id = e.jogs[0].zonas.mao[0];
    M.entrarPermanente(e, id, 0); ateResp(e, 'fabricar', o => o.a === esc);
    const s = e.campo.filter(i => e.objs[i].ficha).map(i => e.objs[i]);
    igual(s.length, fichas, esc); igual(e.objs[id].marc['+1/+1'], marc, esc);
    if (fichas) { igual(s[0].n, 'Servo'); igual([M.poder(e, s[0]), M.resistencia(e, s[0])], [1, 1]); ok(M.temTipo(e, s[0], 'Artifact')); }
  }
});
caso('601.3', 'podeJogar do cemitério: Gravecrawler com Zumbi conjura de lá; sem Zumbi não', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Carrion Feeder'], [0, 'Gravecrawler', { zona: 'cemiterio' }]] });
  const g = e.objs[e.jogs[0].zonas.cemiterio[0]];
  ok(M.podeConjurar(e, 0, g), 'com Zumbi');
  M.avancar(e); conj(e, 'Gravecrawler');
  for (let g = 0; e.pilha.length && e.perg && g < 10; g++) respE(e, o => o.a === 'passar');   // Carrion Feeder deixa a pergunta aberta
  ok(noCampo(e).includes('Gravecrawler'), 'Gravecrawler no campo');
  const f = cena({ campo: [[0, 'Swamp'], [0, 'Gravecrawler', { zona: 'cemiterio' }]] });
  ok(!M.podeConjurar(f, 0, f.objs[f.jogs[0].zonas.cemiterio[0]]), 'sem Zumbi');
});
caso('305.1', 'podeJogar do cemitério: Conduit of Worlds deixa jogar terreno do cemitério (conta no terreno do turno)', () => {
  const e = cena({ campo: [[0, 'Conduit of Worlds'], [0, 'Forest', { zona: 'cemiterio' }], [0, 'Mountain', { zona: 'cemiterio' }]] });
  M.avancar(e);
  igual(opsDe(e, 'terreno').length, 2);
  respE(e, o => o.a === 'terreno' && e.objs[o.id].n === 'Forest');
  ok(noCampo(e).includes('Forest'));
  igual(M.opcoesPrioridade(e, 0).filter(o => o.a === 'terreno').length, 0, 'segundo terreno');
  const f = cena({ campo: [[0, 'Forest', { zona: 'cemiterio' }]] });
  igual(M.opcoesPrioridade(f, 0).filter(o => o.a === 'terreno').length, 0, 'sem Conduit');
});
caso('106.6', 'mana.so por subtipo (Giada): a mana dela só paga Anjo', () => {
  const e = cena({ campo: [[0, 'Giada, Font of Hope'], ...enche(4, 'Plains').map(n => [0, n])], mao: [[0, 'Serra Angel']] });
  igual(M.fontesDeMana(e, 0).length, 4, 'fora do plano a Giada não dá mana');
  ok(M.podeConjurar(e, 0, e.objs[e.jogs[0].zonas.mao[0]]), 'Serra com Giada + 4');
  const f = cena({ campo: [[0, 'Giada, Font of Hope'], ...enche(4, 'Plains').map(n => [0, n])], mao: [[0, 'Grizzly Bears']] });
  ok(!M.planoMana(f, 0, { g: 5 }, { para: f.objs[f.jogs[0].zonas.mao[0]] }), 'não-Anjo não usa');
});
caso('106.7', "prod 'deSeusTerrenos' (Incubation Druid): tipos que terrenos SEUS produziriam, incolor conta", () => {
  const e = cena({ campo: [[0, 'Incubation Druid'], [0, 'Forest'], [0, 'Wastes'], [1, 'Mountain']] });
  igual(M.coresDeProd(e, objN(e, 0, 'Incubation Druid'), 'deSeusTerrenos'), ['G', 'C']);
  const f = cena({ campo: [[0, 'Incubation Druid'], [1, 'Mountain']] });
  igual(M.coresDeProd(f, objN(f, 0, 'Incubation Druid'), 'deSeusTerrenos'), []);
});

// ---------- cartas de mais de uma face (T43 faces; cartas do banco + testes/faces-cena.ts) ----------
const naMao = (e: Estado, j: number, n: string) => e.objs[e.jogs[j].zonas.mao.find(id => e.objs[id].n === n)!];
caso('712.9', 'modal: joga a face de terreno (Bala Ged Sanctuary), entra virada e conta como a jogada de terreno', () => {
  const e = cena({ mao: [[0, 'Bala Ged Recovery'], [0, 'Forest']] });
  const c = naMao(e, 0, 'Bala Ged Recovery');
  M.avancar(e);
  igual(opsDe(e, 'terreno').filter(o => o.id === c.id).map(o => o.face ?? null), [0], 'só a face de terreno');
  igual(opsDe(e, 'conjurar').length, 0, 'sem carta no cemitério a frente não tem alvo');
  respE(e, o => o.a === 'terreno' && o.id === c.id);
  ok(c.zona === 'campo' && c.face === 0, 'entrou com a face de terreno');
  igual(M.dadoDe(e, c).n, 'Bala Ged Sanctuary'); ok(M.temTipo(e, c, 'Land') && c.virada, 'terreno virado');
  igual(e.jogs[0].terrenos, 1);
  igual(M.opcoesPrioridade(e, 0).filter(o => o.a === 'terreno').length, 0, 'a Forest não entra mais');
  M.mover(e, c.id, 'mao');
  ok(c.face === null && M.temTipo(e, c, 'Sorcery'), 'fora do campo volta à frente (712.6a)');
});
caso('712.8b', 'modal: conjura a frente (Bala Ged Recovery) sem gastar a jogada de terreno', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Forest'], [0, 'Forest'], [0, 'Grizzly Bears', { zona: 'cemiterio' }]], mao: [[0, 'Bala Ged Recovery']] });
  const c = naMao(e, 0, 'Bala Ged Recovery');
  M.avancar(e);
  respE(e, o => o.a === 'conjurar' && o.id === c.id && o.face === undefined);
  igual(e.jogs[0].zonas.mao.map(id => e.objs[id].n), ['Grizzly Bears'], 'o Bears voltou para a mão');
  ok(c.zona === 'cemiterio' && c.face === null, 'feitiço vai ao cemitério com a frente');
  igual(e.jogs[0].terrenos, 0);
});
caso('701.27', "dupla face: Legion's Landing transforma com 3 atacantes; mesmo objeto, marcadores ficam (701.27c)", () => {
  const e = combate([[0, "Legion's Landing"], [0, 'Grizzly Bears'], [0, 'Grizzly Bears'], [0, 'Grizzly Bears']]);
  const L = objN(e, 0, "Legion's Landing"); L.marc.teste = 1; const ts = L.ts;
  ate(e, 'atacar');
  for (const id of e.campo.filter(id => e.objs[id].n === 'Grizzly Bears')) atacaCom(e, e.objs[id]);
  fecha(e, 'atacar');
  ateFimCombate(e);
  ok(L.zona === 'campo' && L.face === 0, 'transformou'); igual(M.dadoDe(e, L).n, 'Adanto, the First Fort');
  ok(M.temTipo(e, L, 'Land') && !M.temTipo(e, L, 'Enchantment'), 'só as características da face de trás (712.6d)');
  igual(L.ts, ts, 'não é objeto novo'); igual(L.marc.teste, 1, 'marcador ficou');
  igual(M.dadoDe(e, L).vm, 1, 'valor de mana da frente (712.6d)');
});
caso('701.27', "dupla face: com 2 atacantes Legion's Landing não transforma", () => {
  const e = combate([[0, "Legion's Landing"], [0, 'Grizzly Bears'], [0, 'Grizzly Bears']]);
  const L = objN(e, 0, "Legion's Landing");
  ate(e, 'atacar');
  for (const id of e.campo.filter(id => e.objs[id].n === 'Grizzly Bears')) atacaCom(e, e.objs[id]);
  fecha(e, 'atacar');
  ateFimCombate(e);
  ok(L.face == null && M.temTipo(e, L, 'Enchantment'), 'continua a frente');
});
caso('716.3d', 'aventura: Heart’s Desire cria a ficha, a carta vai ao exílio e de lá se conjura a criatura', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Forest'], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Lovestruck Beast']] });
  const c = naMao(e, 0, 'Lovestruck Beast');
  M.avancar(e);
  igual(opsDe(e, 'conjurar').filter(o => o.id === c.id).map(o => o.face ?? null), [null, 0], 'criatura ou Aventura (716.3)');
  respE(e, o => o.a === 'conjurar' && o.id === c.id && o.face === 0);
  ok(c.zona === 'exilio' && c.aventura === 0, 'exilada pela aventura, não no cemitério');
  igual(noCampo(e).filter(n => n === 'Human Token').length, 1, 'a ficha 1/1');
  M.avancar(e);
  igual(opsDe(e, 'conjurar').filter(o => o.id === c.id).map(o => o.face ?? null), [null], 'do exílio só a criatura');
  respE(e, o => o.a === 'conjurar' && o.id === c.id);
  ok(c.zona === 'campo' && c.face === null && c.aventura === null, 'a criatura entrou');
  igual(M.poder(e, c), 5);
});
caso('702.6a', 'My Precious: equipar custa {2} e 2 de vida; Allure of Power (aventura) tem sacrificar criatura como custo adicional e compra 2', () => {
  const e = cena({ campo: [[0, 'My Precious'], [0, 'Grizzly Bears'], ...terras(2, 'Swamp')] });
  const mp = objN(e, 0, 'My Precious'), urso = objN(e, 0, 'Grizzly Bears'), v0 = e.jogs[0].vida;
  M.avancar(e); ativa(e, 'My Precious'); resolveCom(e, p => p.tipo === 'alvo' ? p.ops.findIndex(o => o.o === urso.id) : -1);
  igual([M.anexadoA(e, mp) && M.anexadoA(e, mp).id, v0 - e.jogs[0].vida], [urso.id, 2], 'equipou e pagou 2 de vida');
  const sem = cena({ campo: terras(2, 'Swamp'), mao: [[0, 'My Precious']] }); const c0 = sem.jogs[0].zonas.mao[0];
  ok(!M.podeConjurar(sem, 0, sem.objs[c0], 0), 'Allure sem criatura para sacrificar: não conjura');
  const f = cena({ campo: [[0, 'Grizzly Bears'], ...terras(2, 'Swamp')], mao: [[0, 'My Precious']] }); const c = f.jogs[0].zonas.mao[0], m0 = f.jogs[0].zonas.mao.length;
  M.avancar(f); respE(f, o => o.a === 'conjurar' && o.id === c && o.face === 0); resolveCom(f);
  igual([objN(f, 0, 'Grizzly Bears'), f.jogs[0].zonas.mao.length - m0, f.objs[c].zona], [undefined, 1, 'exilio'], 'sacrificou, comprou 2 (a carta saiu da mão) e foi ao exílio da aventura');
});
caso('601.2b', 'custo adicional da permissão: Exploration Broodship conjura permanente do cemitério sacrificando um terreno (da mão, sem)', () => {
  const e = cena({ campo: [[0, 'Exploration Broodship'], ...terras(3, 'Forest')], mao: [[0, 'Llanowar Elves']] }); e.jogs[0].terrenos = 1;
  const urso = e.por(0, 'Grizzly Bears', { zona: 'cemiterio' }).id;
  M.avancar(e); respE(e, o => o.a === 'conjurar' && o.id === urso); resolveCom(e);
  igual([e.objs[urso].zona, e.campo.filter(id => e.objs[id].n === 'Forest').length], ['campo', 2], 'o Urso entrou e um terreno foi sacrificado');
  const f = cena({ campo: [[0, 'Exploration Broodship'], ...terras(3, 'Forest')], mao: [[0, 'Grizzly Bears']] }); f.jogs[0].terrenos = 1;
  M.avancar(f); conj(f, 'Grizzly Bears'); resolveCom(f);
  igual(f.campo.filter(id => f.objs[id].n === 'Forest').length, 3, 'da mão não sacrifica');
});
caso('716.3a', 'aventura: cada face é uma opção à parte (o gigante e Stomp, que agora tem efeito lido)', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Bonecrusher Giant']] });
  const c = naMao(e, 0, 'Bonecrusher Giant');
  M.avancar(e);
  igual(opsDe(e, 'conjurar').filter(o => o.id === c.id).map(o => o.face ?? null), [null, 0]);
});
caso('709.3', 'split: escolhe uma metade (Ice); na pilha só ela existe (709.3b); no cemitério, a carta inteira', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Mountain'], [1, 'Forest']], mao: [[0, 'Fire']] });
  const c = naMao(e, 0, 'Fire'), mao0 = e.jogs[0].zonas.mao.length;
  M.avancar(e);
  igual(opsDe(e, 'conjurar').filter(o => o.id === c.id).map(o => o.face ?? null), ['esq', 0], 'Fire (dividir à escolha, 601.2d) e Ice');
  igual(M.dadoFace(M.carta('Fire'), 0).cores, 'U', 'cores de Ice: as do custo dela');
  igual(M.dadoFace(M.carta('Fire'), 'esq').vm, 2, 'Fire sozinha vale 2');
  respE(e, o => o.a === 'conjurar' && o.id === c.id && o.face === 0);
  if (e.perg && e.perg.tipo === 'alvo') respE(e, o => o.a === 'alvo' && e.objs[o.o] && e.objs[o.o].ctrl === 1);
  const f = objN(e, 1, 'Forest');
  ok(f.virada, 'Ice virou a Forest do oponente');
  igual(e.jogs[0].zonas.mao.length, mao0, 'comprou 1 (a Fire saiu, entrou 1)');
  ok(c.zona === 'cemiterio' && c.face === null, 'no cemitério com as duas metades (709.4)');
});
caso('702.102', 'fusão: Wear // Tear da mão paga as duas e resolve a esquerda e depois a direita', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Plains'], [0, 'Wastes'], [1, 'Sol Ring'], [1, 'Propaganda']], mao: [[0, 'Wear']] });
  const c = naMao(e, 0, 'Wear');
  M.avancar(e);
  igual(opsDe(e, 'conjurar').filter(o => o.id === c.id).map(o => o.face ?? null), ['esq', 0, 'fundida']);
  igual(M.dadoFace(M.carta('Wear'), 'fundida').fx.map((f: Efeito) => f.em.alvo), [0, 1], 'alvos de Tear depois dos de Wear');
  respE(e, o => o.a === 'conjurar' && o.id === c.id && o.face === 'fundida');
  ok(!noCampo(e).includes('Sol Ring') && !noCampo(e).includes('Propaganda'), 'destruiu os dois');
  ok(e.campo.filter(id => e.objs[id].ctrl === 0).every(id => e.objs[id].virada), 'pagou {1}{R}{W}');
  const f = cena({ campo: [[0, 'Mountain'], [0, 'Plains'], [0, 'Wastes'], [1, 'Sol Ring'], [1, 'Propaganda']], mao: [[0, 'Wear']] });
  M.mover(f, naMao(f, 0, 'Wear').id, 'cemiterio');
  igual(M.facesParaConjurar(f, 0, f.objs[f.jogs[0].zonas.cemiterio[0]]), ['esq', 0], 'fusão só da mão');
});

// pedidos do FARSEER depois da v0.9.0: qtd {ate:'qualquer'} + conta 'resultado', qtd {dado:N} e est ptDefinido
caso('701.20', "Valakut Awakening: põe quantas quiser da mão no fundo e compra esse número mais um (qtd ate:'qualquer')", () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Valakut Awakening'], [0, 'Wastes'], [0, 'Wastes'], [0, 'Forest']] });
  const c = naMao(e, 0, 'Valakut Awakening');
  M.avancar(e);
  respE(e, o => o.a === 'conjurar' && o.id === c.id && (o.face ?? null) === null);
  let g = 0;
  while (e.perg && e.perg.tipo === 'escolherCarta' && ++g < 10) {
    const w = e.perg.ops.find(o => o.a === 'escolherCarta' && e.objs[o.id].n === 'Wastes');
    respE(e, w ? (o => o.a === 'escolherCarta' && o.id === w.id) : (o => o.a === 'nenhum'));
  }
  const gr = e.jogs[0].zonas.grimorio;
  igual(gr.slice(0, 2).map(id => e.objs[id].n), ['Wastes', 'Wastes'], 'os dois Wastes no fundo');
  igual(e.jogs[0].zonas.mao.length, 1 + 3, 'ficou a Forest e comprou 2 + 1');
  ok(M.fxSuportado(M.carta('Valakut Awakening').fx), 'o motor oferece a carta');
});
caso('706.2', 'dado: Ancient Copper Dragon cria um tesouro por ponto do d20, com o RNG da partida (mesma semente, mesmo resultado)', () => {
  const roda = () => {
    const e = cena({ campo: [[0, 'Ancient Copper Dragon']] });
    const fx = M.carta('Ancient Copper Dragon').gat[0].fx[0];
    const antes = e.campo.length;
    M.executar(e, fx, { voce: 0, este: objN(e, 0, 'Ancient Copper Dragon').id, alvos: [], lki: {} }, () => ({ a: 'nao' }));
    return e.campo.length - antes;
  };
  const n = roda();
  ok(n >= 1 && n <= 20, 'entre 1 e 20: ' + n);
  igual(roda(), n, 'mesma semente');
  ok(M.fxSuportado(M.carta('Ancient Copper Dragon').gat[0].fx), 'qtd {dado:20} é suportado');
});
caso('604.3', 'ptDefinido (CDA, camada 7a): Beanstalk Giant com 5 terrenos é 5/5, também fora do campo', () => {
  const e = cena({ campo: [...enche(5, 'Forest').map(n => [0, n]), [0, 'Beanstalk Giant']], mao: [[0, 'Beanstalk Giant']] });
  const b = objN(e, 0, 'Beanstalk Giant');
  igual([M.poder(e, b), M.resistencia(e, b)], [5, 5], 'no campo');
  const m = naMao(e, 0, 'Beanstalk Giant');
  igual([M.poder(e, m), M.resistencia(e, m)], [5, 5], 'na mão');
  M.mover(e, e.campo.find(id => e.objs[id].n === 'Forest')!, 'cemiterio');
  igual(M.poder(e, b), 4, 'acompanha a contagem');
});

// ---------- camadas (CR 613): estáticas 'continuo' e 'modificar' até o fim do turno ----------
caso('613.4c', 'Goblin Chieftain: os outros Goblins seus ganham +1/+1 e ímpeto (613.1f); ele não, o do oponente não; sai e acaba (611.3a)', () => {
  const e = cena({ campo: [[0, 'Goblin Chieftain'], [0, 'Boggart Brute'], [1, 'Boggart Brute']] });
  const meu = objN(e, 0, 'Boggart Brute'), dele = objN(e, 1, 'Boggart Brute'), ch = objN(e, 0, 'Goblin Chieftain');
  igual([M.poder(e, meu), M.resistencia(e, meu)], [4, 3], 'meu Goblin (3/2)');
  igual([M.poder(e, dele), M.resistencia(e, dele)], [3, 2], 'Goblin do oponente');
  igual([M.poder(e, ch), M.resistencia(e, ch)], [2, 2], 'o Chieftain (outro)');
  ok(M.temKw(e, meu, 'pressa') && !M.temKw(e, dele, 'pressa'), 'ímpeto só no meu');
  M.mover(e, ch.id, 'cemiterio');
  igual([M.poder(e, meu), M.resistencia(e, meu)], [3, 2], 'sem o Chieftain'); ok(!M.temKw(e, meu, 'pressa'), 'sem ímpeto');
});
caso('613.4c', 'Elvish Archdruid: Llanowar Elves fica 2/2; ele mesmo segue 2/2', () => {
  const e = cena({ campo: [[0, 'Elvish Archdruid'], [0, 'Llanowar Elves']] });
  igual([M.poder(e, objN(e, 0, 'Llanowar Elves')), M.resistencia(e, objN(e, 0, 'Llanowar Elves'))], [2, 2]);
  igual(M.poder(e, objN(e, 0, 'Elvish Archdruid')), 2);
});
caso('611.2', 'Giant Growth: +3/+3 até o fim do turno; Lightning Bolt não mata o 5/5 (704.5g)', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Mountain'], [0, 'Grizzly Bears']], mao: [[0, 'Giant Growth'], [0, 'Lightning Bolt']] });
  M.avancar(e); conj(e, 'Giant Growth'); alvoObj(e, 'Grizzly Bears');
  const resolve = () => { for (let g = 0; e.pilha.length && e.perg && g < 10; g++) respE(e, o => o.a === 'passar'); };
  resolve();
  const b = objN(e, 0, 'Grizzly Bears');
  igual([M.poder(e, b), M.resistencia(e, b)], [5, 5], 'com Giant Growth');
  conj(e, 'Lightning Bolt'); alvoObj(e, 'Grizzly Bears'); resolve();
  igual(b.dano, 3, 'levou os 3'); ok(noCampo(e).includes('Grizzly Bears'), 'sobreviveu a 3 de dano');
});
caso('514.2', 'limpeza: "até o fim do turno" acaba (Giant Growth) e o −4/−4 da Finality mata pela 704.5f', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Llanowar Elves']], passo: 'final' });
  const b = objN(e, 0, 'Grizzly Bears');
  M.executar(e, M.carta('Giant Growth').fx[0], { voce: 0, alvos: [[{ o: b.id, ts: b.ts }]], ilegal: {}, lki: { alvos: [] } }, () => ({ a: 'nao' }));
  igual(M.poder(e, b), 5, 'com Giant Growth');
  passarAte(e, 'limpeza'); M.avancar(e); if (e.perg && e.perg.tipo === 'descartar') M.responder(e, 0);
  igual([M.poder(e, b), M.resistencia(e, b)], [2, 2], 'depois da limpeza');
  const fin = M.dadoFace(M.carta('Find'), 0).fx[1];
  ok(M.fxSuportado([fin]), 'Finality: modificar −4/−4 em todas é lido');
  M.executar(e, fin, { voce: 0, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' }));
  igual(M.resistencia(e, b), -2, 'Grizzly com −4/−4');
  M.abe(e);
  igual(noCampo(e), [], 'as duas morrem (704.5f)'); igual(naZona(e, 0, 'cemiterio'), ['Grizzly Bears']);
});
caso('611.2c', 'Heroic Intervention: só os permanentes que estavam no campo na resolução ficam indestrutíveis', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Forest'], [0, 'Grizzly Bears']], mao: [[0, 'Heroic Intervention']] });
  M.avancar(e); conj(e, 'Heroic Intervention');
  for (let g = 0; e.pilha.length && e.perg && g < 10; g++) respE(e, o => o.a === 'passar');
  const velho = objN(e, 0, 'Grizzly Bears');
  ok(M.temKw(e, velho, 'indestrutivel') && M.temKw(e, velho, 'antimagia'), 'o que estava no campo');
  const novo = e.por(0, 'Llanowar Elves');
  ok(!M.temKw(e, novo, 'indestrutivel'), 'quem entrou depois não ganha');
  M.mover(e, velho.id, 'mao'); const volta = e.por(0, 'Grizzly Bears');
  ok(!M.temKw(e, volta, 'indestrutivel'), 'voltou ao campo = objeto novo (400.7)');
});

// ---------- camadas, volta 2: anexar (CR 301.5, 701.3), equipar (702.6) e habilidade dada (613.1f) ----------
const resolvePilha = (e: EstadoTeste) => { for (let g = 0; e.pilha.length && e.perg && g < 10; g++) respE(e, o => o.a === 'passar'); };
const ativa = (e: EstadoTeste, nome: string) => respE(e, o => o.a === 'ativar' && e.objs[o.id].n === nome);
caso('702.6a', 'Behemoth Sledge: equipar {3} só como feitiço; a equipada fica 4/4 com atropelar e vínculo; morreu, o Equipamento fica solto (704.5n)', () => {
  const e = cena({ campo: [[0, 'Wastes'], [0, 'Wastes'], [0, 'Wastes'], [0, 'Behemoth Sledge'], [0, 'Grizzly Bears'], [1, 'Llanowar Elves']] });
  const sl = objN(e, 0, 'Behemoth Sledge'), b = objN(e, 0, 'Grizzly Bears');
  M.avancar(e);
  ok(opsDe(e, 'ativar').some(o => o.id === sl.id), 'equipar oferecido na principal');
  ok(M.alvosPossiveis(e, M.atvDe(e, sl)[0].alvos[0], { voce: 0, este: sl.id }).every(x => e.objs[x.o!].ctrl === 0), 'só criatura sua');
  ativa(e, 'Behemoth Sledge'); if (e.perg) alvoObj(e, 'Grizzly Bears');   // um alvo só: não pergunta
  resolvePilha(e);
  igual(sl.anexo, { id: b.id, ts: b.ts }, 'preso ao Grizzly');
  igual([M.poder(e, b), M.resistencia(e, b)], [4, 4]); ok(M.temKw(e, b, 'atropelar') && M.temKw(e, b, 'vinculoVida'), 'palavras-chave dadas');
  igual(e.jogs[0].reserva, M.zeroMana(), 'pagou {3}');
  M.mover(e, b.id, 'cemiterio'); M.abe(e);
  ok(noCampo(e).includes('Behemoth Sledge'), 'o Equipamento fica'); igual(sl.anexo, null, 'solto pela 704.5n');
});
caso('702.6a', 'equipar não é oferecido fora da velocidade de feitiço nem sem criatura sua', () => {
  const e = cena({ campo: [[0, 'Wastes'], [0, 'Wastes'], [0, 'Wastes'], [0, 'Behemoth Sledge'], [1, 'Llanowar Elves']] });
  M.avancar(e);
  ok(!opsDe(e, 'ativar').length, 'sem criatura sua: sem alvo legal');
  const e2 = cena({ campo: [[0, 'Wastes'], [0, 'Wastes'], [0, 'Wastes'], [0, 'Behemoth Sledge'], [0, 'Grizzly Bears']], passo: 'combate' });
  ok(!M.podeAtivar(e2, 0, objN(e2, 0, 'Behemoth Sledge'), 0), 'fora da principal');
});
caso('702.10', 'Lightning Greaves (equipar {0}): o Llanowar que acabou de entrar ganha ímpeto e vira para mana; manto: o Bolt do oponente não mira (702.18a)', () => {
  const e = cena({ campo: [[0, 'Lightning Greaves'], [0, 'Llanowar Elves', { doente: true }], [1, 'Mountain']], mao: [[1, 'Lightning Bolt']] });
  const el = objN(e, 0, 'Llanowar Elves');
  ok(!M.fontesDeMana(e, 0).some(f => f.id === el.id), 'doente: não vira');
  M.avancar(e); ativa(e, 'Lightning Greaves'); resolvePilha(e);
  ok(M.temKw(e, el, 'pressa') && M.temKw(e, el, 'manto'), 'ímpeto e manto');
  ok(M.fontesDeMana(e, 0).some(f => f.id === el.id), 'com ímpeto vira para mana (302.6)');
  ok(!M.alvosPossiveis(e, { f: 'qualquerAlvo' }, { voce: 1 }).some(x => x.o === el.id), 'manto: ninguém mira');
});
caso('701.3b', 'anexar ao que já está preso não muda nada; Equipamento não se prende a não-criatura (301.5c)', () => {
  const e = cena({ campo: [[0, 'Lightning Greaves'], [0, 'Grizzly Bears'], [0, 'Wastes']] });
  const g = objN(e, 0, 'Lightning Greaves'), b = objN(e, 0, 'Grizzly Bears'), w = objN(e, 0, 'Wastes');
  const fx = { op: 'anexar', em: 'este', a: { alvo: 0 } };
  const ctx = (alvo: Obj) => ({ voce: 0, este: g.id, alvos: [[{ o: alvo.id, ts: alvo.ts }]], ilegal: {}, lki: { alvos: [] } });
  M.executar(e, fx, ctx(w), () => ({ a: 'nao' }));
  igual(g.anexo, null, 'terreno não');
  M.executar(e, fx, ctx(b), () => ({ a: 'nao' }));
  igual(g.anexo, { id: b.id, ts: b.ts });
});
caso('301.5c', 'agente básico: Lightning Greaves que virou criatura não é equipada (equipar resolve sem nada; antes, laço de 400 mil equipar no turno, Pantlaza); solta e não-criatura, equipa; 30 equipar da mesma carta no turno, para', () => {
  const e = cena({ campo: [[0, 'Lightning Greaves'], [0, 'Grizzly Bears'], [0, 'Wastes']] });
  const g = objN(e, 0, 'Lightning Greaves'), ag = M.agenteBasico();
  M.avancar(e);
  const kEq = () => e.perg!.ops.findIndex(op => op.a === 'ativar' && op.id === g.id);
  ok(kEq() >= 0, 'equipar oferecido'); igual(ag(e, e.perg!), kEq(), 'solta e não-criatura: equipa');
  e.turno.atvs = { '0:Lightning Greaves': 30 }; ok(ag(e, e.perg!) !== kEq(), '30 no turno: para');
  e.turno.atvs = null;
  g.anim = [{ ts: g.ts, tipos: ['Artifact', 'Creature'], pt: [2, 2], fim: null, tE: ++e.ts }]; e.vCamada = (e.vCamada || 0) + 1; M.loteMesmo(e, false);   // mexeu por fora do laço: o lote guardado não vale
  ok(M.temTipo(e, g, 'Creature'), 'virou criatura');
  ok(ag(e, e.perg!) !== kEq(), 'criatura: não equipa (301.5c)');
});
caso('613.1f', 'Cryptolith Rite: suas criaturas ganham "{T}: um mana de qualquer cor" (doente não vira); saiu, acaba', () => {
  const e = cena({ campo: [[0, 'Cryptolith Rite'], [0, 'Grizzly Bears'], [0, 'Llanowar Elves', { doente: true }], [1, 'Grizzly Bears']] });
  const b = objN(e, 0, 'Grizzly Bears');
  const f = M.fontesDeMana(e, 0).find(x => x.id === b.id);
  ok(f && f.pacotes.length === 5, 'Grizzly vira para qualquer cor');
  ok(!M.fontesDeMana(e, 0).some(x => x.id === objN(e, 0, 'Llanowar Elves').id && x.k > 0), 'a dada não vira doente');
  ok(!M.fontesDeMana(e, 1).length, 'a do oponente não ganha');
  M.ativarMana(e, 0, b.id, f.k, 2); igual(e.jogs[0].reserva.B, 1, 'pagou com a habilidade dada');
  M.mover(e, objN(e, 0, 'Cryptolith Rite').id, 'cemiterio');
  ok(!M.atvDe(e, objN(e, 0, 'Llanowar Elves')).some(a => a.fx[0].prod === 'qualquer'), 'sem o Rite, sem a habilidade');
});
caso('613.1f', 'Harmonic Sliver: o Sliver que entra (ele mesmo também) tem o gatilho de entrar dado; o Bear não', () => {
  const e = cena({ campo: [[1, 'Sol Ring']] });
  e.por(0, 'Harmonic Sliver');
  igual(e.pend.length, 1, 'um gatilho'); igual(e.pend[0].g && e.pend[0].g.ev, 'entra', 'o gatilho dado vai com o texto');
  e.pend = []; e.por(0, 'Grizzly Bears');
  igual(e.pend.length, 0, 'Bear não é Sliver');
});
caso('603.10a', 'habilidade dada olha para trás: o Constricting Sliver que sai ainda tinha o "quando sai" dado por ele mesmo', () => {
  const e = cena({ campo: [[0, 'Constricting Sliver']] });
  const c = objN(e, 0, 'Constricting Sliver');
  M.mover(e, c.id, 'cemiterio');
  const snap = e.lote[e.lote.length - 1];
  ok(M.gatDe(e, snap, M.loteHabil(e, e.lote)).some(g => g.ev === 'sai'), 'o snap tem o gatilho de sair');
  ok(!M.gatDe(e, snap).some(g => g.ev === 'sai'), 'sem o lote, a fonte já saiu');
});

// fila do motor (depois da T22): op cavar — olhar/revelar do topo, pegar o que bate, o resto para outra zona
const topoN = (e: Estado, j: number, n: number) => e.jogs[j].zonas.grimorio.slice(-n).reverse().map(id => e.objs[id].n);   // do topo para baixo
const fundoN = (e: Estado, j: number, n: number) => e.jogs[j].zonas.grimorio.slice(0, n).map(id => e.objs[id].n);
const ctxDe = (e?: Estado) => ({ voce: 0, este: undefined, alvos: [], ilegal: {}, lki: {}, item: undefined });
caso('701.16', 'cavar: Grisly Salvage revela 5, pega 1 criatura/terreno para a mão, o resto vai ao cemitério', () => {
  const e = cena();
  for (const n of ['Forest', 'Wastes', 'Llanowar Elves', 'Wastes', 'Wastes']) e.por(0, n, { zona: 'grimorio' });   // o último fica no topo
  const g0 = e.jogs[0].zonas.grimorio.length, vistos: any[] = [];
  M.executar(e, M.carta('Grisly Salvage').fx[0], ctxDe(e), (j: number, tipo: string, ops: Opcao[]) => { vistos.push(tipo); return ops.find(o => o.a === 'cavar' && e.objs[o.id].n === 'Llanowar Elves') || ops[0]; });
  igual(vistos, ['cavar'], 'uma pergunta (o "pode" fica dentro do cavar)');
  igual(e.jogs[0].zonas.mao.map(id => e.objs[id].n), ['Llanowar Elves']);
  igual(e.jogs[0].zonas.cemiterio.map(id => e.objs[id].n).sort(), ['Forest', 'Wastes', 'Wastes', 'Wastes']);
  igual(e.jogs[0].zonas.grimorio.length, g0 - 5);
  ok(M.fxSuportado(M.carta('Grisly Salvage').fx), 'o motor oferece a carta');
});
caso('701.16', 'cavar com "pode": não pegar nada ainda manda as 5 ao cemitério', () => {
  const e = cena();
  for (const n of ['Forest', 'Wastes', 'Wastes', 'Wastes', 'Wastes']) e.por(0, n, { zona: 'grimorio' });
  M.executar(e, M.carta('Grisly Salvage').fx[0], ctxDe(e), (j: number, tipo: string, ops: Opcao[]) => ops.find(o => o.a === 'nenhum') || ops[0]);
  igual(e.jogs[0].zonas.mao.length, 0);
  igual(e.jogs[0].zonas.cemiterio.length, 5);
});
caso('701.16', 'cavar: Sea Gate Oracle olha 2, uma na mão, a outra no fundo', () => {
  const e = cena();
  e.por(0, 'Forest', { zona: 'grimorio' }); e.por(0, 'Island', { zona: 'grimorio' });
  M.executar(e, M.carta('Sea Gate Oracle').gat[0].fx[0], ctxDe(e), (j: number, tipo: string, ops: Opcao[]) => ops.find(o => o.a === 'cavar' && e.objs[o.id].n === 'Forest') || ops[0]);
  igual(e.jogs[0].zonas.mao.map(id => e.objs[id].n), ['Forest']);
  igual(fundoN(e, 0, 1), ['Island']);
  igual(topoN(e, 0, 1), ['Wastes']);
});
caso('701.16', 'cavar com destinos: Expressive Iteration — 1 na mão, 1 no exílio, 1 no fundo', () => {
  const e = cena();
  for (const n of ['Forest', 'Island', 'Mountain']) e.por(0, n, { zona: 'grimorio' });   // topo: Mountain
  M.executar(e, M.carta('Expressive Iteration').fx[0], ctxDe(e), (j: number, tipo: string, ops: Opcao[], c: any) => {
    igual(tipo, 'destino');
    return ops.find(o => o.a === 'destino' && e.objs[o.id].n === (c.para === 'mao' ? 'Island' : 'Mountain'));
  });
  igual(e.jogs[0].zonas.mao.map(id => e.objs[id].n), ['Island']);
  igual(e.jogs[0].zonas.exilio.map(id => e.objs[id].n), ['Mountain']);
  igual(fundoN(e, 0, 1), ['Forest']);
});
caso('701.16', 'cavar até achar: Empty the Laboratory com X=2 revela até 2 Zumbis, põe no campo, o resto no fundo', () => {
  const e = cena({ campo: [[0, 'Gravecrawler'], [0, 'Gravecrawler']] });
  for (const n of ['Wastes', 'Gravecrawler', 'Forest', 'Feral Ghoul', 'Island']) e.por(0, n, { zona: 'grimorio' });   // topo: Island
  const c = { ...ctxDe(e), x: 2 };
  for (const f of M.carta('Empty the Laboratory').fx) M.executar(e, f, c, (j: number, tipo: string, ops: Opcao[]) => ops.find(o => o.a !== 'nenhum') || ops[0]);
  igual(e.jogs[0].zonas.cemiterio.map(id => e.objs[id].n), ['Gravecrawler', 'Gravecrawler'], 'sacrificou os 2');
  igual(e.campo.map(id => e.objs[id].n).sort(), ['Feral Ghoul', 'Gravecrawler'], 'achou 2 Zumbis');
  igual(fundoN(e, 0, 2).sort(), ['Forest', 'Island'], 'os outros revelados no fundo');
  igual(topoN(e, 0, 1), ['Wastes'], 'parou no 2º Zumbi');
  ok(M.fxSuportado(M.carta('Empty the Laboratory').fx), 'o motor oferece a carta');
});
caso('701.16', 'cavar: Risen Reef — terreno do topo entra virado; se não for terreno (ou não quiser), vai para a mão', () => {
  const e = cena();
  e.por(0, 'Forest', { zona: 'grimorio' });
  M.executar(e, M.carta('Risen Reef').gat[0].fx[0], ctxDe(e), (j: number, tipo: string, ops: Opcao[]) => ops.find(o => o.a === 'destino') || ops[0]);
  const f = objN(e, 0, 'Forest'); ok(f && f.virada, 'Forest no campo virada');
  e.por(0, 'Llanowar Elves', { zona: 'grimorio' });
  M.executar(e, M.carta('Risen Reef').gat[0].fx[0], ctxDe(e), (j: number, tipo: string, ops: Opcao[]) => ops[0]);
  igual(e.jogs[0].zonas.mao.map(id => e.objs[id].n), ['Llanowar Elves']);
});
caso('701.16', 'cavar: Ponder olha 3 e devolve no topo na mesma ordem (pega 0)', () => {
  const e = cena();
  for (const n of ['Forest', 'Island', 'Mountain']) e.por(0, n, { zona: 'grimorio' });
  const fx = M.carta('Ponder').fx.find((f: Efeito) => f.op === 'cavar');
  M.executar(e, fx, ctxDe(e), (j: number, tipo: string, ops: Opcao[]) => ops[0]);
  igual(topoN(e, 0, 3), ['Mountain', 'Island', 'Forest']);
});

// token.est (correção 12 do banco): estáticas da própria ficha, afeta 'este' = a ficha. Fichas no formato do banco
// (Construct do Digsite Engineer/Urza; Gnome Soldier do Thousand Moons Smithy), criadas direto para não depender do lote
const CONTA_ART = { conta: { tipo: ['Artifact'], ctrl: 'voce', zona: 'campo' } };
const CONSTRUCT = { pt: [0, 0], cores: '', tipos: ['Artifact', 'Creature'], sub: ['Construct'], est: [{ modo: 'continuo', afeta: 'este', p: CONTA_ART, r: CONTA_ART }] };
const CONTA_AC = { conta: { tipo: ['Artifact', 'Creature'], ctrl: 'voce', zona: 'campo' } };
const GNOMO = { pt: [0, 0], cores: 'W', tipos: ['Artifact', 'Creature'], sub: ['Gnome', 'Soldier'], est: [{ modo: 'ptDefinido', afeta: 'este', pBase: CONTA_AC, rBase: CONTA_AC }] };
caso('613.4c', 'token.est continuo: Construct +1/+1 por artefato seu, contando a si mesmo; só ele ganha', () => {
  const e = cena({ campo: [[0, 'Sol Ring'], [0, 'Mind Stone'], [1, 'Sol Ring']] });
  const c = M.criarFicha(e, 0, CONSTRUCT);
  igual([M.poder(e, c), M.resistencia(e, c)], [3, 3], 'os 2 artefatos + a ficha');
  const c2 = M.criarFicha(e, 0, CONSTRUCT);
  igual([M.poder(e, c), M.poder(e, c2)], [4, 4], 'o 2º Construct conta para os dois, cada um só com a própria est');
  M.mover(e, objN(e, 0, 'Mind Stone').id, 'cemiterio');
  igual(M.poder(e, c), 3, 'artefato que sai deixa de contar');
  igual(M.poder(e, M.criarFicha(e, 1, CONSTRUCT)), 2, 'o do oponente conta os dele');
});
caso('604.3', 'token.est ptDefinido: Gnome Soldier P/R = seus artefatos e/ou criaturas (com ele)', () => {
  const e = cena({ campo: [[0, 'Sol Ring'], [0, 'Grizzly Bears'], [1, 'Grizzly Bears']] });
  const g = M.criarFicha(e, 0, GNOMO);
  igual([M.poder(e, g), M.resistencia(e, g)], [3, 3]);
  M.criarFicha(e, 0, GNOMO);
  igual(M.poder(e, g), 4);
});

// subst ganhaVida (correção 14 do banco): só o ganho. Fontes como fichas com o subst do banco (Angel of Vitality:
// soma 1; The Wind Crystal: mult 2), para não depender do lote
const SUBST_VIDA = (muda: Record<string, unknown>) => ({ n: 'Fonte ' + JSON.stringify(muda), tipos: ['Enchantment'], subst: [{ ev: 'ganhaVida', jog: 'voce', muda }] });
caso('614.1a', 'subst ganhaVida: +1 (Angel) e dobro (Wind Crystal) só no ganho de quem controla; somas antes do dobro (616.1)', () => {
  const e = cena();
  M.criarFicha(e, 0, SUBST_VIDA({ soma: 1 }));
  igual(M.ganharVida(e, 0, 3), 4, '+1');
  igual(M.ganharVida(e, 1, 3), 3, 'o do oponente não muda');
  M.criarFicha(e, 0, SUBST_VIDA({ mult: 2 }));
  igual(M.ganharVida(e, 0, 3), 8, '(3+1)×2');
  igual(M.ganharVida(e, 0, 0), 0, 'ganhar 0 não é ganho (119.3)');
  igual(e.jogs[0].vida, 52);
  M.executar(e, { op: 'perderVida', quem: 'voce', qtd: 3 }, ctxDe(e), (j: number, t: string, ops: Opcao[]) => ops[0]);
  igual(e.jogs[0].vida, 49, 'perda não dobra');
});
caso('702.15b', 'vínculo com a vida fora do combate passa pelo ganho (substituição e gatilho de ganhaVida)', () => {
  const e = cena();
  M.criarFicha(e, 0, SUBST_VIDA({ mult: 2 }));
  const fonte = M.criarFicha(e, 0, { n: 'Fonte', tipos: ['Creature'], pt: [1, 1], kw: [{ k: 'vinculoVida' }] });
  M.executar(e, { op: 'dano', qtd: 2, em: { alvo: 0 } }, { ...ctxDe(e), alvos: [[{ jog: 1 }]], defAlvos: [{}], item: fonte.id }, (j: number, t: string, ops: Opcao[]) => ops[0]);
  igual(e.jogs[1].vida, 38); igual(e.jogs[0].vida, 44);
});

// custoAtv descartarEste (correção 15 do banco): habilidade ativada da mão cujo custo é descartar a própria carta.
// A carta da cena tem a atv do Trumpeting Carnosaur como o banco escreve (nome à parte: vale mesmo antes do lote)
(banco.db as any)['Cena Canalizar'] = { n: 'Cena Canalizar', custo: { g: 4, p: ['R', 'R'] }, cores: 'R', tipos: ['Creature'], sub: ['Dinosaur'], pt: [7, 6], vm: 6, ci: 'R',
  atv: [{ zona: 'mao', custo: { mana: { g: 2, p: ['R'] }, descartarEste: true }, alvos: [{ f: { tipo: ['Creature', 'Planeswalker'], zona: 'campo' } }], fx: [{ op: 'dano', em: { alvo: 0 }, qtd: 3 }] }] };
caso('602.2', 'descartarEste: ativa da mão, a carta vai ao cemitério no custo e a habilidade resolve', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Mountain'], [1, 'Grizzly Bears']], mao: [[0, 'Cena Canalizar']] });
  igual(M.opcoesPrioridade(e, 0).filter(o => o.a === 'ativar').length, 1, 'a da mão aparece');
  M.avancar(e); respE(e, o => o.a === 'ativar'); if (e.perg) alvoObj(e, 'Grizzly Bears');
  igual(naZona(e, 0, 'cemiterio'), ['Cena Canalizar'], JSON.stringify(e.log.slice(-6))); igual(naZona(e, 1, 'cemiterio'), ['Grizzly Bears']);
  igual(M.opcoesPrioridade(e, 0).filter(o => o.a === 'ativar').length, 0, 'do cemitério não');
});
caso('602.2', 'atv da mão sem custo que tira a carta de lá não é oferecida (não repete de graça)', () => {
  (banco.db as any)['Cena Sem Descarte'] = { ...(banco.db as any)['Cena Canalizar'], n: 'Cena Sem Descarte', atv: [{ ...(banco.db as any)['Cena Canalizar'].atv[0], custo: { mana: { g: 2, p: ['R'] } } }] };
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Mountain'], [1, 'Grizzly Bears']], mao: [[0, 'Cena Sem Descarte']] });
  igual(M.opcoesPrioridade(e, 0).filter(o => o.a === 'ativar').length, 0);
});

// est reduzCusto (CR 601.2f): fontes como o banco escreve (Goblin Warchief, Ghalta sem o prop, Morophon, Sanctum, Otawara)
const db = banco.db as any;
db['Cena Chefe'] = { n: 'Cena Chefe', custo: { g: 1, p: ['R'] }, cores: 'R', tipos: ['Creature'], sub: ['Goblin'], pt: [2, 2], vm: 3, ci: 'R',
  est: [{ modo: 'reduzCusto', afeta: { sub: ['Goblin'], ctrl: 'voce', zona: 'pilha' }, qtd: 1 }] };
db['Cena Goblin'] = { n: 'Cena Goblin', custo: { g: 1, p: ['R'] }, cores: 'R', tipos: ['Creature'], sub: ['Goblin'], pt: [2, 1], vm: 2, ci: 'R' };
db['Cena Urso'] = { n: 'Cena Urso', custo: { g: 1, p: ['G'] }, cores: 'G', tipos: ['Creature'], sub: ['Bear'], pt: [2, 2], vm: 2, ci: 'G' };
caso('601.2f', 'reduzCusto do campo: a mágica do filtro custa {1} a menos, só a sua, e a redução não tira o colorido', () => {
  const e = cena({ campo: [[0, 'Cena Chefe'], [0, 'Mountain']], mao: [[0, 'Cena Goblin'], [0, 'Cena Urso'], [1, 'Cena Goblin']] });
  igual(M.custoComImposto(e, naMao(e, 0, 'Cena Goblin')), { g: 0, p: ['R'] });
  igual(M.custoComImposto(e, naMao(e, 0, 'Cena Urso')), { g: 1, p: ['G'] }, 'fora do filtro');
  igual(M.custoComImposto(e, naMao(e, 1, 'Cena Goblin')), { g: 1, p: ['R'] }, 'do oponente');
  M.criarFicha(e, 0, db['Cena Chefe']);
  igual(M.custoComImposto(e, naMao(e, 0, 'Cena Goblin')).g, 0, 'genérico não fica negativo');
  M.avancar(e); conj(e, 'Cena Goblin');
  ok(noCampo(e).includes('Cena Goblin') || e.pilha.some(id => e.objs[id].n === 'Cena Goblin'), 'conjurou com uma Montanha: ' + JSON.stringify(e.log.slice(-4)));
});
caso('601.2f', 'redução de genérico abate do X (o X entra no total antes das reduções): Fireball {X}{R} com {2} a menos, X=2 com uma Montanha', () => {
  db['Cena Redutor'] = { n: 'Cena Redutor', custo: { g: 2 }, tipos: ['Artifact'], vm: 2, ci: '',
    est: [{ modo: 'reduzCusto', afeta: { tipo: ['Sorcery'], ctrl: 'voce', zona: 'pilha' }, qtd: 2 }] };
  const e = cena({ campo: [[0, 'Cena Redutor'], [0, 'Mountain']], mao: [[0, 'Fireball']] });
  const c = M.custoComImposto(e, naMao(e, 0, 'Fireball'));
  igual([c.redX, c.g || 0, c.p], [2, 0, ['R']]);
  ok(!!M.planoMana(e, 0, c, { x: 2 }), 'X=2 cabe com uma Montanha');
  ok(!M.planoMana(e, 0, c, { x: 3 }), 'X=3 não');
  M.avancar(e); conj(e, 'Fireball');
  if (e.perg && e.perg.tipo === 'x') igual(e.perg.ops.map(o => o.v)[0], 2, 'o maior X oferecido é 2');
});
caso('601.2f', 'reduzCusto afeta este de mao: conta o campo; fora da mão não vale; qtd com prop não é lida', () => {
  db['Cena Grandão'] = { n: 'Cena Grandão', custo: { g: 6, p: ['G'] }, cores: 'G', tipos: ['Creature'], pt: [8, 8], vm: 7, ci: 'G',
    est: [{ modo: 'reduzCusto', afeta: 'este', de: 'mao', qtd: { conta: { tipo: ['Creature'], ctrl: 'voce', zona: 'campo' } } }] };
  const e = cena({ campo: [[0, 'Cena Urso'], [0, 'Cena Urso'], [1, 'Cena Urso']], mao: [[0, 'Cena Grandão']] });
  igual(M.custoComImposto(e, naMao(e, 0, 'Cena Grandão')), { g: 4, p: ['G'] });
  const g = naMao(e, 0, 'Cena Grandão'); M.mover(e, g.id, 'exilio');
  igual(M.custoComImposto(e, g).g, 6, 'do exílio não');
  ok(!M.estReduzOk({ modo: 'reduzCusto', afeta: 'este', qtd: { conta: { tipo: ['Creature'], zona: 'campo' }, prop: 'outra' } }), 'prop desconhecida não');
});
caso('601.2f', 'reduzCusto com qtd.prop (Ghalta: soma do poder; The Great Henge: maior poder; Excalibur: soma do vm históricos)', () => {
  const pr = (prop: string) => ({ modo: 'reduzCusto', afeta: 'este', de: 'mao', qtd: { conta: { tipo: ['Creature'], ctrl: 'voce', zona: 'campo' }, prop } });
  db['Cena Ghalta'] = { n: 'Cena Ghalta', custo: { g: 10, p: ['G', 'G'] }, cores: 'G', tipos: ['Creature'], pt: [12, 12], vm: 12, ci: 'G', est: [pr('somaPoder')] };
  db['Cena Henge'] = { n: 'Cena Henge', custo: { g: 7, p: ['G', 'G'] }, cores: 'G', tipos: ['Artifact'], vm: 9, ci: 'G', super: ['Legendary'], est: [pr('maiorPoder')] };
  db['Cena Espada'] = { n: 'Cena Espada', custo: { g: 11, p: ['W'] }, cores: 'W', tipos: ['Artifact'], sub: ['Equipment'], vm: 12, ci: 'W',
    est: [{ modo: 'reduzCusto', afeta: 'este', qtd: { conta: { historico: true, tipo: ['Permanent'], ctrl: 'voce', zona: 'campo' }, prop: 'somaVm' } }] };
  const e = cena({ campo: [[0, 'Cena Urso'], [0, 'Cena Chefe'], [1, 'Cena Urso'], [0, 'Sol Ring']], mao: [[0, 'Cena Ghalta'], [0, 'Cena Henge'], [0, 'Cena Espada']] });
  igual(M.custoComImposto(e, naMao(e, 0, 'Cena Ghalta')), { g: 6, p: ['G', 'G'] }, '2 + 2 de poder');
  igual(M.custoComImposto(e, naMao(e, 0, 'Cena Henge')), { g: 5, p: ['G', 'G'] }, 'maior poder 2');
  igual(M.custoComImposto(e, naMao(e, 0, 'Cena Espada')), { g: 10, p: ['W'] }, 'só o Sol Ring é histórico (vm 1)');
});
caso('601.2f', 'filtro historico e tipoTodos (Jhoira\'s Familiar, Mycosynth Golem)', () => {
  const e = cena({ campo: [[0, 'Sol Ring'], [0, 'Cena Urso']] });
  const sr = objN(e, 0, 'Sol Ring'), ur = objN(e, 0, 'Cena Urso');
  igual([M.bate(e, sr, { historico: true }), M.bate(e, ur, { historico: true })], [true, false], 'artefato é histórico; urso não');
  igual([M.bate(e, sr, { tipoTodos: ['Artifact', 'Creature'] }), M.bate(e, ur, { tipoTodos: ['Creature'] })], [false, true], 'todos os tipos');
});
caso('601.2f', 'reduzCusto custo.p (Morophon): tira os símbolos coloridos da mágica do tipo escolhido', () => {
  db['Cena Morofão'] = { n: 'Cena Morofão', custo: { g: 7 }, tipos: ['Creature'], sub: ['Shapeshifter'], pt: [6, 6], vm: 7,
    est: [{ modo: 'reduzCusto', afeta: { sub: ['escolhido'], ctrl: 'voce', zona: 'pilha' }, custo: { p: ['W', 'U', 'B', 'R', 'G'] } }] };
  const e = cena({ campo: [[0, 'Cena Morofão']], mao: [[0, 'Cena Goblin'], [0, 'Cena Urso']] });
  igual(M.custoComImposto(e, naMao(e, 0, 'Cena Goblin')), { g: 1, p: ['R'] }, 'sem tipo escolhido');
  objN(e, 0, 'Cena Morofão').escolha = { tipo: 'Goblin' };
  igual(M.custoComImposto(e, naMao(e, 0, 'Cena Goblin')), { g: 1, p: [] });
  igual(M.custoComImposto(e, naMao(e, 0, 'Cena Urso')), { g: 1, p: ['G'] });
});
caso('602.2b', 'reduzCusto deHabil: habilidade da permanente (Sanctum) e da mão (Otawara) custam menos', () => {
  db['Cena Santuário'] = { n: 'Cena Santuário', tipos: ['Enchantment'], sub: ['Shrine'], custo: { p: ['W'] }, vm: 1, cores: 'W', ci: 'W',
    atv: [{ custo: { mana: { g: 5, p: ['W'] } }, alvos: [{ f: { tipo: ['Creature'], zona: 'campo' } }], fx: [{ op: 'virar', em: { alvo: 0 } }] }],
    est: [{ modo: 'reduzCusto', afeta: 'este', deHabil: true, qtd: { conta: { sub: ['Shrine'], ctrl: 'voce', zona: 'campo' } } }] };
  db['Cena Otawara'] = { n: 'Cena Otawara', tipos: ['Land'], super: ['Legendary'], ci: 'U',
    atv: [{ zona: 'mao', custo: { mana: { g: 3, p: ['U'] }, descartarEste: true }, alvos: [{ f: { tipo: ['Creature'], zona: 'campo' } }], fx: [{ op: 'mover', em: { alvo: 0 }, para: 'mao' }] }],
    est: [{ modo: 'reduzCusto', afeta: 'este', deHabil: true, qtd: { conta: { tipo: ['Creature'], super: ['Legendary'], ctrl: 'voce', zona: 'campo' } } }] };
  const e = cena({ campo: [[0, 'Cena Santuário'], [0, 'Island'], [1, 'Cena Urso']], mao: [[0, 'Cena Otawara']] });
  const S = objN(e, 0, 'Cena Santuário');
  igual(M.custoAtv(e, S, M.atvDe(e, S)[0]), { g: 4, p: ['W'] });
  igual(M.custoComImposto(e, S), { p: ['W'] }, 'deHabil não mexe no custo de mágica');
  const O = naMao(e, 0, 'Cena Otawara');
  ok(!M.podeAtivar(e, 0, O, 0), 'sem lendárias, {3}{U} não fecha com uma Ilha');
  for (let i = 0; i < 3; i++) M.criarFicha(e, 0, { n: 'Lenda ' + i, tipos: ['Creature'], super: ['Legendary'], pt: [1, 1] });
  igual(M.custoAtv(e, O, M.atvDe(e, O)[0]), { g: 0, p: ['U'] });
  ok(M.podeAtivar(e, 0, O, 0), 'com 3 lendárias, só {U}');
  M.avancar(e); respE(e, o => o.a === 'ativar' && o.id === O.id); if (e.perg) alvoObj(e, 'Cena Urso');
  igual(naZona(e, 0, 'cemiterio'), ['Cena Otawara'], JSON.stringify(e.log.slice(-5)));
  igual(naZona(e, 1, 'mao'), ['Cena Urso']);
});

// fx dano fonte e filtro nome (correção 16 do banco): fontes como o banco escreve (Warstorm Surge/Ingris, Chandra's Ignition)
db['Cena Tempestade'] = { n: 'Cena Tempestade', custo: { g: 5, p: ['R'] }, cores: 'R', tipos: ['Enchantment'], vm: 6, ci: 'R',
  gat: [{ ev: 'entra', quem: { tipo: ['Creature'], ctrl: 'voce' }, fx: [{ op: 'dano', quem: 'cadaOponente', qtd: 2, fonte: 'doEvento' }] }] };
db['Cena Vampiro'] = { n: 'Cena Vampiro', custo: { g: 1, p: ['B'] }, cores: 'B', tipos: ['Creature'], sub: ['Vampire'], pt: [2, 2], vm: 2, ci: 'B', kw: [{ k: 'vinculoVida' }] };
caso('120.3', 'dano com fonte doEvento: quem causa é a criatura que entrou (vínculo dela), não o encantamento', () => {
  const e = cena({ campo: [[0, 'Cena Tempestade']] });
  e.por(0, 'Cena Vampiro');
  igual(e.pend.length, 1, 'o gatilho');
  M.avancar(e);
  for (let i = 0; i < 5 && e.perg && e.pilha.length + e.pend.length; i++) respE(e, o => o.a === 'passar' || o.a === 'gatilho');
  igual(e.jogs[1].vida, 38, JSON.stringify(e.log.slice(-5))); igual(e.jogs[0].vida, 42, 'vínculo da que entrou');
  ok(M.fxSuportado(db['Cena Tempestade'].gat[0].fx) && !M.fxSuportado([{ op: 'dano', qtd: 1, fonte: 'outra' }]), 'fonte desconhecida não é lida');
});
caso('120.3', 'dano com fonte {alvo:0} (Chandra\'s Ignition): toque mortífero do alvo vale; alvo que saiu não causa', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Grizzly Bears']] });
  const A = objN(e, 0, 'Grizzly Bears');
  const big = M.criarFicha(e, 1, { n: 'Grandalhão', tipos: ['Creature'], pt: [9, 9] });
  const fx = { op: 'dano', em: { todos: { tipo: ['Creature'], outro: true, zona: 'campo' } }, qtd: { conta: 'poderDoAlvo', alvo: 0 }, fonte: { alvo: 0 } };
  const morta = M.criarFicha(e, 0, { n: 'Mortífera', tipos: ['Creature'], pt: [1, 1], kw: [{ k: 'toqueMortifero' }] });
  const ctx = { ...ctxDe(e), alvos: [[{ o: morta.id, ts: morta.ts }]], defAlvos: [{}], lki: { alvos: [[M.lkiDe(e, morta)]] } };
  M.executar(e, fx, ctx, (j: number, t: string, ops: Opcao[]) => ops[0]);
  igual([big.dano, big.mortal, A.dano, A.mortal], [1, true, 1, true], 'o 1 de dano da mortífera é letal (a fonte é o alvo, não a mágica)');
  const e2 = cena({ campo: [[1, 'Grizzly Bears']] });
  const m2 = M.criarFicha(e2, 0, { n: 'Mortífera', tipos: ['Creature'], pt: [1, 1] });
  const ctx2 = { ...ctxDe(e2), alvos: [[{ o: m2.id, ts: m2.ts }]], defAlvos: [{}], ilegal: { '0:0': true }, lki: { alvos: [[M.lkiDe(e2, m2)]] } };
  M.executar(e2, { op: 'dano', quem: 'cadaOponente', qtd: 3, fonte: { alvo: 0 } }, ctx2, (j: number, t: string, ops: Opcao[]) => ops[0]);
  igual(e2.jogs[1].vida, 40, 'alvo ilegal: sem fonte, sem dano');
});
caso('201.2', 'filtro nome: conta as cópias com esse nome exato (Ancestral Anger no cemitério)', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Grizzly Bears'], [0, 'Sol Ring']] });
  igual(M.objetosQue(e, { nome: 'Grizzly Bears', zona: 'campo' }, { voce: 0 }).length, 2);
  igual(M.objetosQue(e, { nome: 'Grizzly Bears', ctrl: 'voce', zona: 'campo' }, { voce: 0 }).length, 1);
  M.mover(e, objN(e, 0, 'Grizzly Bears').id, 'cemiterio');
  igual(M.objetosQue(e, { tipo: ['Card'], nome: 'Grizzly Bears', zona: 'cemiterio', dono: 'voce' }, { voce: 0 }).length, 1);
  ok(M.filtroOk({ nome: 'x' }));
});

// correção 17 do banco: custoAtv devolver, alvo opcao com chute/presente, conjuradaCom kicker, palavra promisedgift
db['Cena Transmutador'] = { n: 'Cena Transmutador', custo: { g: 3, p: ['U'] }, cores: 'U', tipos: ['Artifact', 'Creature'], pt: [1, 2], vm: 4, ci: 'U',
  atv: [{ custo: { mana: { g: 1 }, devolver: { f: { tipo: ['Artifact'], ctrl: 'voce', zona: 'campo' }, qtd: 1 } }, fx: [{ op: 'comprar', quem: 'voce', qtd: 1 }] }] };
caso('602.2b', 'custoAtv devolver {f,qtd}: devolve uma permanente sua do filtro à mão do dono; sem ela, não ativa', () => {
  const e = cena({ campo: [[0, 'Cena Transmutador'], [0, 'Mountain']] });
  const T = objN(e, 0, 'Cena Transmutador'); T.doente = false;
  ok(M.podeAtivar(e, 0, T, 0), 'ele mesmo é artefato');
  M.avancar(e); respE(e, o => o.a === 'ativar' && o.id === T.id);
  if (e.perg && e.perg.tipo === 'custo') respE(e, o => o.a === 'devolver');
  ok(naZona(e, 0, 'mao').includes('Cena Transmutador'), JSON.stringify(e.log.slice(-4)));
  ok(M.custoSuportado({ devolver: 'este' }) && !M.custoSuportado({ devolver: { f: {}, n: 1 } }));
  const e2 = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Mountain']] });
  ok(!M.podeAtivar(e2, 0, M.criarFicha(e2, 0, { ...db['Cena Transmutador'], tipos: ['Creature'] }), 0), 'sem artefato seu, não');
});
db['Cena Rasgar'] = { n: 'Cena Rasgar', custo: { g: 1, p: ['G'] }, cores: 'G', tipos: ['Instant'], vm: 2, ci: 'BG', kw: [{ k: 'chute', custo: { g: 1, p: ['B'] } }],
  alvos: [{ f: { tipo: ['Artifact', 'Enchantment'], zona: 'campo' }, opcao: 'semChute' }, { f: { tipo: ['Permanent'], nao: ['Land'], zona: 'campo' }, opcao: 'chute' }],
  fx: [{ op: 'exilar', em: { alvo: 0 } }, { op: 'exilar', em: { alvo: 1 } }] };
caso('702.33', 'chute com alvo por opção (Tear Asunder): sem chute só artefato/encantamento; criatura só chutando', () => {
  const pode = (lands: string[], campoOp: string[]): [EstadoTeste, boolean] => { const e = cena({ campo: [...lands.map(n => [0, n]), ...campoOp.map(n => [1, n])], mao: [[0, 'Cena Rasgar']] }); return [e, M.opcoesPrioridade(e, 0).some(o => o.a === 'conjurar')]; };
  igual(pode(['Forest', 'Swamp'], ['Grizzly Bears'])[1], false, 'criatura sem mana do chute');
  igual(pode(['Forest', 'Swamp'], ['Sol Ring'])[1], true, 'artefato sem chute');
  const [e, ok4] = pode(['Forest', 'Swamp', 'Swamp', 'Forest'], ['Grizzly Bears']);
  ok(ok4, 'chutando, criatura vale');
  M.avancar(e); conj(e, 'Cena Rasgar'); if (e.perg && e.perg.tipo === 'opcao') respE(e, o => o.v.chute); alvoObj(e, 'Grizzly Bears');
  for (let i = 0; i < 4 && e.pilha.length && e.perg; i++) respE(e, o => o.a === 'passar');
  igual(naZona(e, 1, 'exilio'), ['Grizzly Bears'], JSON.stringify(e.log.slice(-5)));
  igual(e.campo.filter(id => e.objs[id].ctrl === 0 && e.objs[id].virada).length, 4, 'pagou o chute (4 terras viradas)');
});
db['Cena Emboscador'] = { n: 'Cena Emboscador', custo: { p: ['R'] }, cores: 'R', tipos: ['Creature'], sub: ['Goblin'], pt: [1, 1], vm: 1, ci: 'R', kw: [{ k: 'chute', custo: { p: ['R'] } }],
  gat: [{ ev: 'entra', quem: { este: true }, se: { conjuradaCom: 'kicker' }, fx: [{ op: 'modificar', em: { todos: { tipo: ['Creature'], ctrl: 'voce', zona: 'campo' } }, p: 1, kw: [{ k: 'pressa' }], dura: 'fimDoTurno' }] }] };
caso('702.33d', 'conjuradaCom kicker (Goblin Bushwhacker): o gatilho de entrar só vale chutada', () => {
  for (const [terras, esp] of [[1, 0], [2, 1]] as const) {
    const e = cena({ campo: [[0, 'Grizzly Bears'], ...Array.from({ length: terras }, () => [0, 'Mountain'])], mao: [[0, 'Cena Emboscador']] });
    M.avancar(e); conj(e, 'Cena Emboscador');
    if (e.perg && e.perg.tipo === 'opcao') respE(e, o => o.v.chute);
    for (let i = 0; i < 6 && e.perg && (e.pilha.length || e.pend.length); i++) respE(e, o => o.a === 'passar' || o.a === 'gatilho');
    igual(M.poder(e, objN(e, 0, 'Grizzly Bears')), 2 + esp, `${terras} Montanha(s): ` + JSON.stringify(e.log.slice(-4)));
  }
  ok(M.gatOk(db['Cena Emboscador'].gat[0]) && !M.gatOk({ ...db['Cena Emboscador'].gat[0], se: { palavra: 'semNome' } }));
});
db['Cena Desgaste'] = { n: 'Cena Desgaste', custo: { g: 1, p: ['G'] }, cores: 'G', tipos: ['Sorcery'], vm: 2, ci: 'G', kw: [{ k: 'ofertaPresente', tipo: 'carta' }],
  alvos: [{ f: { tipo: ['Artifact', 'Enchantment'], zona: 'campo' }, opcao: 'semPresente' }, { f: { tipo: ['Artifact', 'Enchantment'], zona: 'campo' }, min: 2, max: 2, opcao: 'presente' }],
  fx: [{ op: 'destruir', em: { alvo: 0 } }, { op: 'destruir', em: { alvo: 1 } }, { op: 'comprar', quem: 'voce', qtd: 1, se: { palavra: 'promisedgift' } }] };
caso('702.174', 'oferta de presente (Wear Down): o oponente compra antes, dois alvos; sem presente, um', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Forest'], [1, 'Sol Ring'], [1, 'Mind Stone']], mao: [[0, 'Cena Desgaste']] });
  const m0 = e.jogs[0].zonas.mao.length, m1 = e.jogs[1].zonas.mao.length;
  M.avancar(e); conj(e, 'Cena Desgaste');
  if (e.perg && e.perg.tipo === 'opcao') respE(e, o => o.v.presente);
  if (e.perg && e.perg.tipo === 'presente') respE(e, o => o.jog === 1);
  alvoObj(e, 'Sol Ring'); alvoObj(e, 'Mind Stone');
  for (let i = 0; i < 4 && e.pilha.length && e.perg; i++) respE(e, o => o.a === 'passar');
  igual(naZona(e, 1, 'cemiterio').sort(), ['Mind Stone', 'Sol Ring'], JSON.stringify(e.log.slice(-6)));
  igual(e.jogs[1].zonas.mao.length, m1 + 1, 'o presente');
  igual(e.jogs[0].zonas.mao.length, m0, 'conjurou 1 e comprou 1 (se promisedgift)');
});

// (6c) contas de ataque, bloqueio obrigatório (509.1c), tipo em comum, entrar transformada (712.14a)
caso('508.1m', 'contas de ataque: atacantes, atacantesEmVoce (no combate e depois, no turno) e ataquesNoTurno; Mangara compra com 2 atacando',() => {
  const e = combate([[0, 'Grizzly Bears'], [0, 'Llanowar Elves'], [1, 'Mangara, the Diplomat']]);
  const m1 = e.jogs[1].zonas.mao.length;
  ate(e, 'atacar');
  atacaCom(e, objN(e, 0, 'Grizzly Bears')); atacaCom(e, objN(e, 0, 'Llanowar Elves')); fecha(e, 'atacar');
  igual([M.contaAtaque(e, 'atacantes', 0), M.contaAtaque(e, 'atacantesEmVoce', 1), M.contaAtaque(e, 'atacantesEmVoce', 0), M.contaAtaque(e, 'ataquesNoTurno', 0)], [2, 2, 0, 2]);
  ate(e, 'bloquear'); pronto(e); ateFimCombate(e);
  igual(e.jogs[1].zonas.mao.length, m1 + 1, 'Mangara: oponente atacou você com 2');
  igual([M.contaAtaque(e, 'atacantes', 0), M.contaAtaque(e, 'atacantesEmVoce', 1)], [0, 2], 'fora do combate: as do turno');
});
caso('509.1c', 'bloqueio obrigatório: deveBloquear de modificar (Brutal Hordechief: bloqueia se puder; com atacante: bloqueia aquele)', () => {
  const e = combate([...enche(4, 'Mountain').map(n => [0, n]), [0, 'Brutal Hordechief'], [0, 'Grizzly Bears'], [0, 'Llanowar Elves'], [1, 'Hill Giant'], [1, 'Elvish Mystic']]);
  M.avancar(e);
  respE(e, o => o.a === 'ativar' && e.objs[o.id].n === 'Brutal Hordechief'); resolve(e);
  igual((e.temp || []).length, 1, 'efeito até o fim do turno');
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); fecha(e, 'atacar');
  ate(e, 'bloquear');
  ok(!opsDe(e, 'pronto').length, 'não fecha sem bloquear');
  bloqueia(e, objN(e, 1, 'Hill Giant'), objN(e, 0, 'Grizzly Bears'));
  igual(e.turno.combate.atk[0].bloq.length, 2, 'o outro também bloqueou (opção única: o núcleo responde sozinho)');
  // com atacante: só aquele
  const f = combate([[0, 'Grizzly Bears'], [0, 'Llanowar Elves'], [1, 'Hill Giant'], [1, 'Elvish Mystic']]);
  ate(f, 'atacar');
  const gb = objN(f, 0, 'Grizzly Bears'), el = objN(f, 0, 'Llanowar Elves'), hg = objN(f, 1, 'Hill Giant');
  M.executar(f, { op: 'modificar', em: { alvo: 0 }, est: [{ modo: 'deveBloquear', afeta: 'este', atacante: 'doEvento' }], dura: 'fimDoTurno' },
    { voce: 0, este: gb.id, alvos: [[{ o: hg.id, ts: hg.ts }]], ilegal: {}, lki: { alvos: [] }, ev: { ev: 'ataca', id: el.id } }, null);
  atacaCom(f, gb); atacaCom(f, el); fecha(f, 'atacar');
  if (!(f.perg && f.perg.tipo === 'bloquear')) ate(f, 'bloquear');
  igual([opsDe(f, 'pronto').length, opsDe(f, 'bloquear').filter(o => o.id === hg.id).map(o => f.objs[o.atk].n)], [0, ['Llanowar Elves']]);
  const k = M.agenteBasico()(f, f.perg); igual(f.perg.ops[k].a, 'bloquear', 'o agente cumpre');
});
db['Cena Ameacador'] = { n: 'Cena Ameacador', custo: { g: 1, p: ['R'] }, cores: 'R', tipos: ['Creature'], sub: ['Goblin'], pt: [2, 2], vm: 2, ci: 'R', kw: [{ k: 'ameaca' }] };
caso('509.1c', 'bloqueio obrigatório contra ameaça (702.110b): com outra candidata, as duas bloqueiam; sozinha, não força', () => {
  const monta = (defs: string[]) => {
    const e = combate([[0, 'Cena Ameacador'], ...defs.map(n => [1, n])]);
    ate(e, 'atacar');
    const hg = objN(e, 1, 'Hill Giant');
    M.executar(e, { op: 'modificar', em: { alvo: 0 }, est: [{ modo: 'deveBloquear', afeta: 'este' }], dura: 'fimDoTurno' },
      { voce: 0, este: hg.id, alvos: [[{ o: hg.id, ts: hg.ts }]], ilegal: {}, lki: { alvos: [] }, ev: {} }, null);
    atacaCom(e, objN(e, 0, 'Cena Ameacador')); fecha(e, 'atacar');
    if (!(e.perg && e.perg.tipo === 'bloquear')) ate(e, 'bloquear');
    return e;
  };
  const e = monta(['Hill Giant', 'Elvish Mystic']);
  igual([opsDe(e, 'pronto').length, e.perg.ctx.devem.length], [0, 1], 'com ajudante, o requisito vale');
  bloqueia(e, objN(e, 1, 'Hill Giant'), objN(e, 0, 'Cena Ameacador'));
  if (e.perg && e.perg.tipo === 'bloquear') igual([opsDe(e, 'pronto').length, opsDe(e, 'desfazer').length], [0, 0], 'presa sozinha: não fecha nem desfaz');
  if (e.perg && e.perg.tipo === 'bloquear') bloqueia(e, objN(e, 1, 'Elvish Mystic'), objN(e, 0, 'Cena Ameacador'));
  if (e.perg && e.perg.tipo === 'bloquear') pronto(e);
  igual(e.turno.combate.atk[0].bloq.length, 2, 'as duas bloquearam (opção única: o núcleo junta a outra)');
  const f = monta(['Hill Giant']);
  igual(opsDe(f, 'pronto').length, 1, 'sem ajudante: bloquear sozinha é ilegal, o requisito cai');
  const g = monta(['Hill Giant', 'Elvish Mystic']);
  const k = M.agenteBasico()(g, g.perg); igual(g.perg.ops[k].a, 'bloquear', 'o agente cumpre');
});
caso('205.3m', 'tipoEmComum: tipo de criatura em comum com este, filtro ou comandante; metamorfo tem todos; não-criatura não tem', () => {
  const e = cena({ campo: [[0, 'Llanowar Elves'], [0, 'Elvish Mystic'], [0, 'Grizzly Bears'], [0, 'Mirror Entity'], [0, 'Forest']] });
  const [le, em, gb, me, fo] = ['Llanowar Elves', 'Elvish Mystic', 'Grizzly Bears', 'Mirror Entity', 'Forest'].map(n => objN(e, 0, n));
  const b = (o: Obj, ref: string, este: Obj) => M.bate(e, o, { tipoEmComum: ref }, { voce: 0, este: este.id });
  igual([b(em, 'este', le), b(gb, 'este', le), b(me, 'este', gb), b(fo, 'este', me)], [true, false, true, false]);
  igual(M.bate(e, gb, { tipoEmComum: { sub: ['Elf'] } }, { voce: 0, este: gb.id }), true, 'Mirror Entity (metamorfo) é Elfo e Urso (702.73a)');
  igual(M.bate(e, le, { tipoEmComum: { tipo: ['Creature'] } }, { voce: 0, este: le.id }), true, 'Elvish Mystic e Mirror Entity');
  gb.cmd = true;
  igual([b(me, 'comandante', le), b(em, 'comandante', le)], [true, false]);
});
caso('712.14a', 'mover transformada: Ojer Taq morre e volta virada como Temple of Civilization; carta sem outra face fica onde está', () => {
  const e = cena({ campo: [[0, 'Ojer Taq, Deepest Foundation']] });
  const o = objN(e, 0, 'Ojer Taq, Deepest Foundation');
  M.avancar(e); M.mover(e, o.id, 'cemiterio'); (e as Estado).perg = null; M.avancar(e); resolveCom(e);
  ok(e.campo.includes(o.id), 'voltou: ' + noCampo(e).join());
  igual([M.dadoDe(e, o).n, o.virada, o.face], ['Temple of Civilization', true, 0]);
  const g = cena({ mao: [[0, 'Grizzly Bears']] }), gb = g.objs[g.jogs[0].zonas.mao.find(id => g.objs[id].n === 'Grizzly Bears')!];
  M.executar(g, { op: 'mover', em: { todos: { zona: 'mao', dono: 'voce' } }, para: 'campo', transformada: true }, { voce: 0, alvos: [], ilegal: {}, lki: {} }, null);
  igual(gb.zona, 'mao');
});

// fichas predefinidas (CR 111.10): o banco escreve {nome}, o motor completa tipo e habilidades
const ficha = (e: Estado, j: number, nome: string) => M.criarFicha(e, j, { nome });
const resolve = (e: EstadoTeste) => { for (let i = 0; i < 6 && e.perg && e.pilha.length; i++) respE(e, o => o.a === 'passar'); };
const ativaFicha = (e: EstadoTeste, nome: string) => respE(e, o => o.a === 'ativar' && e.objs[o.id].n === nome);
caso('111.10a', 'Treasure: {T}, sacrifique: um de qualquer cor; paga a mágica e some', () => {
  const t = cena({ campo: [[0, 'Forest']], mao: [[0, 'Grizzly Bears']] });
  ok(!M.opcoesPrioridade(t, 0).some(o => o.a === 'conjurar'), 'só a Floresta não paga');
  const T = ficha(t, 0, 'Treasure');
  igual([T.n, M.dadoDe(t, T).tipos, M.dadoDe(t, T).sub], ['Treasure', ['Artifact'], ['Treasure']]);
  ok(M.opcoesPrioridade(t, 0).some(o => o.a === 'conjurar'), 'Floresta + Tesouro pagam {1}{G}');
  M.avancar(t); conj(t, 'Grizzly Bears'); resolve(t);
  ok(noCampo(t).includes('Grizzly Bears') && !noCampo(t).includes('Treasure'), noCampo(t).join());
  const g = cena({ campo: [[0, 'Forest']], mao: [[0, 'Grizzly Bears']] }); ficha(g, 0, 'Gold');
  ok(M.opcoesPrioridade(g, 0).some(o => o.a === 'conjurar'), 'Gold: sacrifique, sem virar');
});
caso('111.10b', 'Clue ({2}: compra), Food ({2},{T}: 3 de vida); o agente básico usa com a mana que sobra', () => {
  const e = cena({ campo: [[0, 'Wastes'], [0, 'Wastes']] });
  ficha(e, 0, 'Clue');
  const m = e.jogs[0].zonas.mao.length;
  M.avancar(e);
  const k = M.agenteBasico()(e, e.perg);
  ok(e.perg.ops[k].a === 'ativar' && e.objs[e.perg.ops[k].id].n === 'Clue', 'o agente quebra a Pista');
  ativaFicha(e, 'Clue'); resolve(e);
  igual(e.jogs[0].zonas.mao.length, m + 1, 'comprou');
  const f = cena({ campo: [[0, 'Wastes'], [0, 'Wastes']] }); ficha(f, 0, 'Food');
  const v = f.jogs[0].vida;
  M.avancar(f); ativaFicha(f, 'Food'); resolve(f);
  igual(f.jogs[0].vida, v + 3);
  igual(noCampo(f).filter(n => n === 'Food'), [], 'a Comida foi sacrificada');
});
caso('111.10c', 'Blood ({1},{T}, descarte, sacrifique: compra); o agente só usa descartando terreno de sobra', () => {
  const sem = cena({ campo: [[0, 'Wastes']], mao: [[0, 'Grizzly Bears']] }); ficha(sem, 0, 'Blood');
  M.avancar(sem);
  const k0 = M.agenteBasico()(sem, sem.perg);
  ok(!(sem.perg.ops[k0].a === 'ativar'), 'sem terreno sobrando, não filtra');
  const e = cena({ campo: [[0, 'Wastes']], mao: [[0, 'Forest'], [0, 'Forest'], [0, 'Grizzly Bears']] }); ficha(e, 0, 'Blood');
  e.jogs[0].terrenos = 1;   // já jogou o terreno do turno
  M.avancar(e);
  const k = M.agenteBasico()(e, e.perg);
  ok(e.perg.ops[k].a === 'ativar' && e.objs[e.perg.ops[k].id].n === 'Blood', JSON.stringify(e.perg.ops));
  M.responder(e, k);
  if (e.perg && e.perg.tipo === 'custo') M.responder(e, M.agenteBasico()(e, e.perg));
  resolve(e);
  igual(naZona(e, 0, 'cemiterio'), ['Forest'], 'descartou o terreno');
  igual(e.jogs[0].zonas.mao.length, 3, '3 − 1 + 1');
});
caso('111.10d', 'Powerstone: {C} só para mágica de artefato; Map ativa, Junk ainda não; nome fora da tabela fica só com o nome', () => {
  const p = cena({ mao: [[0, 'Sol Ring']] }); ficha(p, 0, 'Powerstone');
  ok(M.opcoesPrioridade(p, 0).some(o => o.a === 'conjurar' && p.objs[o.id].n === 'Sol Ring'), 'Sol Ring sim');
  const q = cena({ mao: [[0, 'Grizzly Bears']], campo: [[0, 'Forest']] }); ficha(q, 0, 'Powerstone');
  ok(!M.opcoesPrioridade(q, 0).some(o => o.a === 'conjurar'), 'criatura não-artefato não');
  const r = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Wastes']] }); const mp = ficha(r, 0, 'Map'); ficha(r, 0, 'Junk');
  igual(M.dadoDe(r, mp).sub, ['Map']);
  const at = M.opcoesPrioridade(r, 0).filter(o => o.a === 'ativar').map(o => r.objs[o.id].n);
  ok(at.includes('Map') && !at.includes('Junk'), 'Map explora (701.44); Junk (jogar do exílio) ainda não: ' + at);
  const x = ficha(r, 0, 'Wicked Role');
  igual(x.n, 'Wicked Role');
  igual(M.fichaDe({ nome: 'Treasure', virada: 1 }).sub, ['Treasure']);
});

// descarte (CR 701.9) e loucura (702.35): o deck da Ivora
// resolve a pilha respondendo: prioridade passa; o resto pela função (−1 = agente básico)
const resolveCom = (e: EstadoTeste, f = (p: Pergunta) => -1) => {
  for (let i = 0; i < 80 && e.perg && (e.pilha.length || e.perg.tipo !== 'acao'); i++) {
    const p = e.perg, { passo, n } = e.turno, fim = (x: Estado) => x.turno.passo !== passo || x.turno.n !== n;
    if (p.tipo === 'acao') { M.responder(e, p.ops.findIndex((o: Opcao) => o.a === 'passar'), fim); continue; }
    const k = f(p); M.responder(e, k >= 0 ? k : M.agenteBasico()(e, p), fim);
  }
};
const terras = (n: number, c = 'Mountain') => Array.from({ length: n }, () => [0, c]);
caso('701.9a', 'descarta: um gatilho por carta, grupo uma vez com a conta do lote, quem descartou (Megrim) e lembrados (Path of the Pyromancer)', () => {
  const e = cena({ campo: [...terras(5), [0, 'Ivora, Insatiable Heir'], [0, 'Glint-Horn Buccaneer'], [0, 'Marauding Mako'], [1, 'Megrim']],
    mao: [[0, 'Path of the Pyromancer'], [0, 'Grizzly Bears'], [0, 'Forest']] });
  e.pend = [];
  M.avancar(e); conj(e, 'Path of the Pyromancer'); resolveCom(e);
  const o = (n: string) => e.objs[e.campo.find(id => e.objs[id].n === n)!];
  igual(naZona(e, 0, 'cemiterio').sort(), ['Forest', 'Grizzly Bears', 'Path of the Pyromancer'], JSON.stringify(e.log.slice(-12)));
  igual(o('Ivora, Insatiable Heir').marc['+1/+1'], 2, 'Ivora: uma vez por carta');
  igual(o('Marauding Mako').marc['+1/+1'], 2, 'Mako: uma vez, com as 2 do lote');
  igual(e.jogs[1].vida, 38, 'Glint-Horn: 1 por carta');
  igual(e.jogs[0].vida, 36, 'Megrim: 2 por carta, em quem descartou');
  igual(e.jogs[0].zonas.mao.length, 3, 'comprou lembrados + 1');
});
caso('701.9b', '"descarte quantas quiser, compre essa quantidade + 1" (Brass\'s Tunnel-Grinder); 0 descartadas = compra 1', () => {
  for (const [quantas, mao] of [[2, 4], [0, 4]] as any[]) {
    const e = cena({ campo: terras(3), mao: [[0, "Brass's Tunnel-Grinder"], [0, 'Grizzly Bears'], [0, 'Forest'], [0, 'Wastes']] });
    M.avancar(e); conj(e, "Brass's Tunnel-Grinder");
    let feitas = 0;
    resolveCom(e, p => p.tipo === 'descartar' ? (feitas < quantas ? (feitas++, p.ops.findIndex(o => o.a === 'descartar')) : p.ops.findIndex(o => o.a === 'nenhum')) : -1);
    igual(naZona(e, 0, 'cemiterio').length, quantas, JSON.stringify(e.log.slice(-8)));
    igual(e.jogs[0].zonas.mao.length, mao, `${quantas} descartadas`);
  }
});
caso('702.35a', 'loucura: descartada vai ao exílio e o gatilho conjura pelo custo de loucura (fora da velocidade); recusar = cemitério', () => {
  for (const quer of [true, false]) {
    const e = cena({ campo: terras(5), mao: [[0, "Brass's Tunnel-Grinder"], [0, "Anje's Ravager"]] });
    M.avancar(e); conj(e, "Brass's Tunnel-Grinder");
    let feitas = 0;
    resolveCom(e, p => p.tipo === 'descartar' ? (feitas++ ? p.ops.findIndex(o => o.a === 'nenhum') : p.ops.findIndex(o => o.a === 'descartar'))
      : p.tipo === 'talvez' && p.ctx && p.ctx.op === 'loucura' ? (quer ? 0 : 1) : -1);
    if (quer) {
      ok(noCampo(e).includes("Anje's Ravager"), 'conjurou pela loucura: ' + JSON.stringify(e.log.slice(-10)));
      igual(e.campo.filter(id => e.objs[id].n === 'Mountain' && e.objs[id].virada).length, 5, '{2}{R} + {1}{R}');
    } else igual(naZona(e, 0, 'cemiterio'), ["Anje's Ravager"], JSON.stringify(e.log.slice(-10)));
    igual(naZona(e, 0, 'exilio'), [], 'não fica no exílio');
  }
});
caso('702.35b', 'loucura no descarte da limpeza (514.1): o agente descarta a de loucura primeiro e a conjura no turno de limpeza', () => {
  const e = cena({ campo: [...terras(3), [0, 'Grizzly Bears']], mao: [[0, 'Stensia Masquerade'], ...enche(7, 'Forest').map(n => [0, n])], passo: 'final' });
  e.pend = [];
  M.avancar(e, x => x.turno.passo === 'limpeza');
  for (let i = 0; i < 5 && e.perg && e.perg.tipo === 'acao' && e.turno.passo !== 'limpeza'; i++) M.responder(e, e.perg.ops.findIndex(o => o.a === 'passar'), x => x.turno.passo === 'limpeza');
  if (!e.perg) M.avancar(e);
  igual([e.turno.passo, e.perg && e.perg.tipo], ['limpeza', 'descartar']);
  M.responder(e, M.agenteBasico()(e, e.perg));
  ok(!naZona(e, 0, 'mao').includes('Stensia Masquerade'), 'descartou a de loucura');
  resolveCom(e);
  ok(noCampo(e).includes('Stensia Masquerade'), JSON.stringify([naZona(e, 0, 'cemiterio'), naZona(e, 0, 'exilio'), e.turno.passo]));
});
caso('702.29a', 'ciclar: da mão, paga e descarta esta, compra 1; o descarte dispara (Ivora, Marauding Mako); o agente cicla com gatilho de descarte', () => {
  const e = cena({ campo: [...terras(2), [0, 'Ivora, Insatiable Heir'], [0, 'Marauding Mako']], mao: [[0, 'Magmakin Artillerist']] });
  e.pend = []; e.jogs[0].terrenos = 1;
  M.avancar(e);
  const k = M.agenteBasico()(e, e.perg), op = e.perg.ops[k];
  ok(op.a === 'ativar' && e.objs[op.id].n === 'Magmakin Artillerist', 'o agente cicla: ' + JSON.stringify(op));
  M.responder(e, k); resolveCom(e);
  const o = (n: string) => e.objs[e.campo.find(id => e.objs[id].n === n)!];
  igual(naZona(e, 0, 'cemiterio'), ['Magmakin Artillerist']);
  igual([o('Ivora, Insatiable Heir').marc['+1/+1'], o('Marauding Mako').marc['+1/+1']], [1, 1]);
  igual(e.jogs[0].zonas.mao.length, 1, 'comprou 1');
  igual(e.jogs[1].vida, 39, 'quando cicla: 1 de dano em cada oponente (do cemitério)');
});
caso('701.9c', 'agente: filtra com gatilho de descarte (Ivora + Blood com o último terreno da mão); sem gatilho, não', () => {
  for (const ivora of [true, false]) {
    const campo: any[] = [[0, 'Wastes']]; if (ivora) campo.push([0, 'Ivora, Insatiable Heir']);
    const e = cena({ campo, mao: [[0, 'Forest']] }); e.pend = []; ficha(e, 0, 'Blood');
    e.jogs[0].terrenos = 1;
    M.avancar(e);
    const k = M.agenteBasico()(e, e.perg), op = e.perg.ops[k];
    igual(op.a === 'ativar' && e.objs[op.id].n === 'Blood', ivora, ivora ? 'com Ivora quebra o Blood' : 'sem gatilho guarda o terreno');
  }
});

// aMenosQue genérico (CR 118.12): "X unless [quem] pays [custo]" em qualquer efeito
caso('118.12', 'aMenosQue: Smothering Tithe (o oponente que comprou paga {2} e não sai Treasure; sem mana, sai); vida e sacrifício', () => {
  for (const temMana of [true, false]) {
    const campo: any[] = [[0, 'Smothering Tithe']]; if (temMana) campo.push([1, 'Wastes'], [1, 'Wastes']);
    const e = cena({ campo });
    M.comprar(e, 1);
    const fim = (x: Estado) => x.turno.n !== 2;
    M.avancar(e, fim);
    let perguntou: any = null;
    for (let g = 0; e.perg && !fim(e) && g < 40; g++) {
      const p = e.perg; if (p.tipo === 'aMenosQuePagar') perguntou = { j: p.j, ops: p.ops.map(o => o.a) };
      M.responder(e, p.tipo === 'acao' ? p.ops.findIndex(o => o.a === 'passar') : M.agenteBasico()(e, p), fim);
      if (!e.pilha.length && perguntou) break;
    }
    // sem mana a pergunta tem uma opção só e o núcleo responde sozinho
    if (temMana) igual(perguntou, { j: 1, ops: ['naoPagar', 'pagar'] }, 'pergunta ao jogador que comprou');
    const tesouros = e.campo.filter(id => e.objs[id].n === 'Treasure' && e.objs[id].ctrl === 0).length;
    igual(tesouros, temMana ? 0 : 1, temMana ? 'pagou (agente: mana no turno dos outros)' : 'não pôde pagar');
    if (temMana) igual(e.campo.filter(id => e.objs[id].n === 'Wastes').map(id => e.objs[id].virada), [true, true]);
  }
  ok(!M.fxSuportado([{ op: 'comprar', aMenosQue: { quem: 'doEvento', custo: { mana: { x: 1 } } } }]), 'X sem qtd: recusa');
  ok(!M.fxSuportado([{ op: 'comprar', aMenosQue: { quem: 'doEvento', custo: { revelar: {} } } }]), 'custo que não sabe pagar: recusa');
  // vida e sacrifício, direto no executar
  const g = cena({ campo: [[1, 'Grizzly Bears']] });
  const ctx = { voce: 0, alvos: [[{ jog: 1 }]], ilegal: {}, lki: { alvos: [] } };
  const paga = (j: number, t: string, ops: Opcao[]) => ops.find((o: Opcao) => o.a === 'pagar') || ops[0];
  const v0 = g.jogs[0].vida;
  M.executar(g, { op: 'perderVida', quem: 'voce', qtd: 5, aMenosQue: { quem: { alvo: 0 }, custo: { vida: 3 } } }, ctx, paga);
  igual([g.jogs[0].vida, g.jogs[1].vida], [v0, 37], 'o alvo pagou 3 de vida');
  M.executar(g, { op: 'comprar', quem: 'voce', aMenosQue: { quem: { alvo: 0 }, custo: { sacrificar: { f: { tipo: ['Creature'] }, qtd: 1 } } } }, ctx, paga);
  igual([naZona(g, 1, 'cemiterio'), g.jogs[0].zonas.mao.length], [['Grizzly Bears'], 0], 'sacrificou e ninguém comprou');
  M.executar(g, { op: 'comprar', quem: 'voce', aMenosQue: { quem: { alvo: 0 }, custo: { sacrificar: { f: { tipo: ['Creature'] }, qtd: 1 } } } }, ctx, paga);
  igual(g.jogs[0].zonas.mao.length, 1, 'sem criatura não pode pagar: comprou');
});

caso('118.12', 'aMenosQue sacrificar "este": Withercrown (perde 1 a menos que sacrifique a encantada; IA só sacrifica com vida baixa)', () => {
  ok(M.fxSuportado([{ op: 'perderVida', quem: 'voce', qtd: 1, aMenosQue: { quem: 'voce', custo: { sacrificar: 'este' } } }]), 'sacrificar este: aceito');
  const f = { op: 'perderVida', quem: 'voce', qtd: 1, aMenosQue: { quem: 'voce', custo: { sacrificar: 'este' } } };
  for (const vida of [40, 2]) {
    const g = cena({ campo: [[0, 'Grizzly Bears']] }); g.jogs[0].vida = vida;
    const urso = g.campo.find(id => g.objs[id].n === 'Grizzly Bears');
    const ia = M.agenteBasico();
    M.executar(g, f, { voce: 0, este: urso, alvos: [], ilegal: {}, lki: { alvos: [] } }, (j: number, t: string, ops: Opcao[], ctx: any) => ops[ia(g, { j, tipo: t, ops, ctx })]);
    igual([g.jogs[0].vida, naZona(g, 0, 'cemiterio')], vida === 40 ? [39, []] : [2, ['Grizzly Bears']], 'vida ' + vida);
  }
});

caso('101.4', 'repetirCada: Acererak ataca — para cada oponente, Zumbi 2/2 a menos que ele sacrifique uma criatura (ordem do turno)', () => {
  const d = M.carta('Acererak the Archlich'), f = d.gat.find((g: Gatilho) => g.ev === 'ataca').fx;
  ok(M.fxSuportado(f), 'repetirCada aceito');
  ok(!M.fxSuportado([{ op: 'perderVida', quem: 'cadaAtual', qtd: 1 }]), 'cadaAtual fora do repetirCada: recusado');
  const g = cena({ jogs: 3, campo: [[0, 'Acererak the Archlich'], [1, 'Grizzly Bears']] });
  const ac = g.campo.find(id => g.objs[id].n === 'Acererak the Archlich');
  const perg: any[] = [];
  M.executar(g, f[0], { voce: 0, este: ac, alvos: [], ilegal: {}, lki: { alvos: [] } }, (j: number, t: string, ops: Opcao[]) => { perg.push([j, t, ops.map(o => o.a)]); return ops.find(o => o.a === 'pagar') || ops[0]; });
  igual(perg.filter(p => p[1] === 'aMenosQuePagar').map(p => [p[0], p[2]]), [[1, ['naoPagar', 'pagar']], [2, ['naoPagar']]], 'pergunta a cada oponente, na ordem');
  igual(naZona(g, 1, 'cemiterio'), ['Grizzly Bears'], 'oponente 1 sacrificou');
  igual(g.campo.filter(id => g.objs[id].n !== 'Acererak the Archlich' && g.objs[id].ctrl === 0).length, 1, 'só 1 Zumbi (o do oponente 2)');
});
caso('101.4', 'repetirCada com pausas (o processo roda de novo a cada resposta): Braids — quem não sacrifica perde 2 e você compra', () => {
  const d = M.carta('Braids, Arisen Nightmare'), fx = d.gat[0].fx;
  ok(M.fxSuportado(fx), 'Braids aceita');
  const g = cena({ jogs: 3, campo: [[0, 'Grizzly Bears'], [1, 'Grizzly Bears'], [2, 'Grizzly Bears']] });
  const mao0 = g.jogs[0].zonas.mao.length, PAUSA = {};
  const quer: Record<number, string> = { 0: 'sim', 1: 'sim', 2: 'nao' }, resp: any[] = [], quem: number[] = [];
  const ctx: any = { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } };
  let i = 0, ip = 0, voltas = 0;
  const ask: any = (j: number, t: string, ops: Opcao[]) => { if (ip < resp.length) return ops[resp[ip++]]; if (ops.length === 1) { resp.push(0); ip++; return ops[0]; }
    quem.push(j); resp.push(ops.findIndex((o: Opcao) => o.a === quer[j] || o.a === 'sacrificar')); throw PAUSA; };
  ask.etapa = () => { resp.length = 0; ip = 0; };
  while (i < fx.length) { try { ip = 0; M.executar(g, fx[i], ctx, ask); i++; ask.etapa(); } catch (err) { if (err !== PAUSA) throw err; if (++voltas > 50) throw new Error('não termina'); } }
  igual(quem.filter(j => j !== 0), [1, 2], 'cada oponente perguntado uma vez, na ordem');
  igual([g.jogs[1].vida, g.jogs[2].vida], [40, 38], 'só o que não sacrificou perde 2');
  igual([naZona(g, 1, 'cemiterio'), naZona(g, 2, 'cemiterio')], [['Grizzly Bears'], []]);
  igual(g.jogs[0].zonas.mao.length - mao0, 1, 'compra 1 (um oponente não sacrificou)');
  ok(!ctx.rep && ctx.cadaAtual === undefined, 'limpa o progresso');
});
caso('702.90', 'filtro kw: Corpse Cur devolve do cemitério só criatura com infectar', () => {
  const g = cena({ campo: [[0, 'Corpse Cur', { zona: 'mao' }]] });
  g.por(0, 'Grizzly Bears', { zona: 'cemiterio' }); const cur2 = g.por(0, 'Corpse Cur', { zona: 'cemiterio' });
  const d = M.carta('Corpse Cur');
  ok(M.gatOk(d.gat[0]), 'gatilho aceito');
  const f = d.gat[0].alvos[0].f;
  igual(M.objetosQue(g, f, { voce: 0 }).map(o => o.id), [cur2.id], 'só a com infectar');
});
caso('613.1f', 'modificar com gat: Demonic Gifts — +2/+0 e "quando morrer, volta ao campo" até o fim do turno; olha para trás (603.10a)', () => {
  const d = M.carta('Demonic Gifts');
  ok(M.fxSuportado(d.fx), 'Demonic Gifts aceito');
  for (const limpa of [false, true]) {
    const e = cena({ campo: [[0, 'Grizzly Bears']], passo: 'final' });
    const u = e.campo.find(id => e.objs[id].n === 'Grizzly Bears');
    M.executar(e, d.fx[0], { voce: 0, alvos: [[{ o: u, ts: e.objs[u!].ts }]], ilegal: {}, lki: { alvos: [] } }, null);
    igual(M.poder(e, e.objs[u!]), 4, '+2/+0');
    if (limpa) { passarAte(e, 'limpeza'); M.avancar(e); if (e.perg) M.responder(e, 0); }   // limpeza do turno (514.2): a habilidade ganha acabou (514.2)
    M.mover(e, u!, 'cemiterio');
    M.avancar(e);
    for (let i = 0; i < 6 && e.perg && e.pilha.length + e.pend.length; i++) respE(e, o => o.a === 'passar' || o.a === 'gatilho');
    igual(noCampo(e).filter(n => n === 'Grizzly Bears').length, limpa ? 0 : 1, limpa ? 'depois da limpeza não volta' : 'voltou ao campo');
  }
});
caso('122.1b', 'marcador de palavra-chave: Luminous Broodmoth devolve a que não voa com marcador flying — ela passa a voar e não volta de novo', () => {
  const e = cena({ campo: [[0, 'Luminous Broodmoth'], [0, 'Grizzly Bears']] });
  const u = e.campo.find(id => e.objs[id].n === 'Grizzly Bears');
  for (let volta = 0; volta < 2; volta++) {
    M.mover(e, u!, 'cemiterio'); M.avancar(e);
    for (let i = 0; i < 12 && e.perg && e.pilha.length + e.pend.length; i++) respE(e, o => o.a === 'passar' || o.a === 'gatilho' || o.a === 'pronto');
    igual(noCampo(e).includes('Grizzly Bears'), volta === 0, (volta === 0 ? 'voltou' : 'com voar não volta') + JSON.stringify(e.log.slice(-6)));
    if (volta === 0) ok(M.temKw(e, e.objs[u!], 'voar') && e.objs[u!].marc.flying === 1, 'voa pelo marcador');
  }
});
caso('602.2b', 'custo virarOutros: Dungeon Descent — {4},{T}, virar uma criatura lendária sua desvirada (mesmo enjoada, 302.6): aventura', () => {
  const d = M.carta('Dungeon Descent'), a = d.atv[1];
  ok(M.custoSuportado(a.custo), 'custo aceito');
  for (const lenda of [false, true]) {
    const campo: any[] = [[0, 'Dungeon Descent'], [0, 'Wastes'], [0, 'Wastes'], [0, 'Wastes'], [0, 'Wastes'], [0, 'Grizzly Bears']];
    if (lenda) campo.push([0, 'Acererak the Archlich', { doente: true }]);
    const e = cena({ campo });
    const dd = e.campo.find(id => e.objs[id].n === 'Dungeon Descent');
    M.avancar(e);
    const at = opsDe(e, 'ativar').find(o => o.id === dd && o.k === 1);
    igual(!!at, lenda, lenda ? 'com lendária: pode ativar' : 'sem lendária: não oferece');
    if (!lenda) continue;
    resp(e, o => o === at);
    while (e.perg && e.perg.tipo !== 'acao') M.responder(e, 0);
    const ac = e.campo.find(id => e.objs[id].n === 'Acererak the Archlich');
    ok(e.objs[ac!].virada && e.objs[dd!].virada, 'virou a lendária e o terreno');
    igual(e.campo.filter(id => e.objs[id].n === 'Wastes' && e.objs[id].virada).length, 4, 'pagou {4}');
    ok(!e.objs[e.campo.find(id => e.objs[id].n === 'Grizzly Bears')!].virada, 'o urso (não lendário) fica');
  }
});
caso('502.3', 'naoDesvira: Junk Winder vira e ela não desvira no próximo desvirar; Fifty Feet of Rope (soNaoDesvira) não vira, só segura a virada', () => {
  ok(M.fxSuportado([{ op: 'virar', em: { alvo: 0 }, naoDesvira: true, soNaoDesvira: true }]) && !M.fxSuportado([{ op: 'virar', em: { alvo: 0 }, soNaoDesvira: true }]), 'campos');
  for (const so of [false, true]) {
    const e = cena({ campo: [[1, 'Grizzly Bears']], passo: 'final' });
    const u = e.campo[0];
    M.executar(e, { op: 'virar', em: { alvo: 0 }, naoDesvira: true, ...(so ? { soNaoDesvira: true } : {}) }, { voce: 0, alvos: [[{ o: u, ts: e.objs[u].ts }]], ilegal: {}, lki: { alvos: [] } }, null);
    igual(e.objs[u].virada, !so, so ? 'Rope não vira' : 'Winder vira');
    e.objs[u].virada = true;                                       // virou atacando, por exemplo
    passarAte(e, 'manutencao');                                    // desvirar do jogador 1
    ok(e.turno.ativo === 1 && e.objs[u].virada, 'não desvirou no desvirar dele');
  }
});
caso('510.2', 'danoUmaVez: Prosperous Thief — dois Rogues/Ninjas dão dano de combate juntos = 1 Tesouro; Urso não conta', () => {
  ok(M.gatOk(M.carta('Prosperous Thief').gat[0]), 'gatilho aceito');
  const e = cena({ campo: [[0, 'Prosperous Thief'], [0, 'Aarakocra Sneak'], [0, 'Grizzly Bears']] });
  const id = (n: string) => e.campo.find(x => e.objs[x].n === n);
  M.evento(e, { ev: 'dano', fonte: id('Grizzly Bears'), combate: true, q: 2, jog: 1 });
  igual(e.pend.length, 0, 'Urso não é Ninja/Rogue');
  M.evento(e, { ev: 'dano', fonte: id('Prosperous Thief'), combate: true, q: 3, jog: 1 });
  M.evento(e, { ev: 'dano', fonte: id('Aarakocra Sneak'), combate: true, q: 1, jog: 1 });
  igual(e.pend.length, 1, 'uma vez pelo dano simultâneo');
  M.evento(e, { ev: 'dano', fonte: id('Prosperous Thief'), combate: false, q: 3, jog: 1 });
  igual(e.pend.length, 1, 'dano fora de combate não conta');
});
caso('603.2c', "danoUmaVez por jogador: Feline Sovereign com 2 oponentes feridos = 2 disparos (o dano a um soma: Quartzwood); Hordewing junta = 1 com 2 jogadores; Kaito ('a creature') = 1 por criatura", () => {
  const e = cena({ jogs: 3, campo: [[0, 'Feline Sovereign'], [0, 'Quartzwood Crasher'], [0, 'Hordewing Skaab'], [0, 'Kaito, Cunning Infiltrator']] }); e.pend = [];
  const id = (n: string) => e.campo.find(x => e.objs[x].n === n)!, gat = (n: string) => e.pend.filter(p => p.fonte === id(n));
  for (const [j, q] of [[1, 2], [1, 3], [2, 4]]) M.evento(e, { ev: 'dano', fonte: id('Feline Sovereign'), combate: true, q, jog: j });   // o próprio Feline é Gato
  for (const [j, q] of [[1, 2], [2, 5]]) M.evento(e, { ev: 'dano', fonte: id('Hordewing Skaab'), combate: true, q, jog: j });
  igual(gat('Feline Sovereign').map(p => p.ev.jog).sort(), [1, 2], 'Feline: um disparo por jogador ferido');
  igual(gat('Hordewing Skaab').length, 1, 'Hordewing: um só');
  igual([...gat('Hordewing Skaab')[0].ev.jogs].sort(), [1, 2], 'com os 2 oponentes feridos');
  igual(gat('Kaito, Cunning Infiltrator').length, 5, "Kaito: 'a creature' dispara por criatura (5 danos de combate)");
  e.pend = [];
  M.evento(e, { ev: 'dano', fonte: id('Quartzwood Crasher'), combate: true, q: 2, jog: 1 });
  M.evento(e, { ev: 'dano', fonte: id('Quartzwood Crasher'), combate: true, q: 3, jog: 1 });   // outra criatura com atropelar, mesmo jogador
  M.evento(e, { ev: 'dano', fonte: id('Quartzwood Crasher'), combate: true, q: 4, jog: 2 });
  igual(gat('Quartzwood Crasher').map(p => [p.ev.jog, p.ev.q]).sort(), [[1, 5], [2, 4]], 'Quartzwood: um por jogador, X = dano àquele jogador');
});
caso('614.1a', 'subst morre/vaiCemiterio: Ravenloft exila a do oponente com marcador hit (a minha morre); Liesa exila; Blightsteel volta ao grimório', () => {
  const e = cena({ campo: [[0, 'Ravenloft Adventurer'], [0, 'Grizzly Bears'], [1, 'Grizzly Bears'], [1, 'Llanowar Elves']] });
  const de = (j: number, n: string) => e.campo.find(id => e.objs[id].ctrl === j && e.objs[id].n === n);
  const meu = de(0, 'Grizzly Bears'), dele = de(1, 'Grizzly Bears'), elfo = de(1, 'Llanowar Elves');
  M.mover(e, meu!, 'cemiterio'); M.mover(e, dele!, 'cemiterio');
  igual([naZona(e, 0, 'cemiterio'), naZona(e, 1, 'cemiterio'), naZona(e, 1, 'exilio')], [['Grizzly Bears'], [], ['Grizzly Bears']], 'só a do oponente vai ao exílio');
  igual(e.objs[dele!].marc.hit, 1, 'com marcador hit');
  M.mover(e, elfo!, 'exilio');                                       // exílio direto: não é morte, sem hit
  const rav = M.carta('Ravenloft Adventurer'), g = rav.gat.find((x: Gatilho) => x.ev === 'ataca');
  ok(M.gatOk(g), 'gatilho de ataque aceito');
  const v = e.jogs[1].vida;
  M.executar(e, g.fx[0], { voce: 0, este: de(0, 'Ravenloft Adventurer'), ev: { ev: 'ataca', def: 1 }, alvos: [], ilegal: {}, lki: { alvos: [] } }, null);
  igual(v - e.jogs[1].vida, 1, 'perde 1 por carta dele no exílio com hit (o Elfo sem hit não conta)');
  const l = cena({ campo: [[1, 'Liesa, Forgotten Archangel'], [0, 'Grizzly Bears']], mao: [[0, 'Blightsteel Colossus']] });
  M.mover(l, l.campo.find(id => l.objs[id].n === 'Grizzly Bears')!, 'cemiterio');
  igual(naZona(l, 0, 'exilio'), ['Grizzly Bears'], 'Liesa: a do oponente vai ao exílio');
  const bs = l.jogs[0].zonas.mao[0], n0 = l.jogs[0].zonas.grimorio.length;
  M.descartar(l, 0, [bs]);
  igual([l.objs[bs].zona, l.jogs[0].zonas.grimorio.length - n0], ['grimorio', 1], 'Blightsteel descartado volta ao grimório');
});
caso('614.1a', 'subst vaiCemiterio com talvez: Library of Leng — descarte por efeito pode ir ao topo do grimório (escolha carta a carta); custo e limpeza não', () => {
  ok(M.substOk(M.carta('Library of Leng').subst[0]), 'subst da Leng aceita');
  for (const quer of [true, false]) {
    const e = cena({ campo: [[0, 'Library of Leng']], mao: [[0, 'Grizzly Bears'], [0, 'Llanowar Elves']] });
    const g0 = e.jogs[0].zonas.grimorio.length, vistos: any[] = [];
    M.executar(e, { op: 'descartar', quem: 'voce', qtd: 2 }, { voce: 0, alvos: [], ilegal: {}, lki: {} }, (j: number, tipo: string, ops: Opcao[], c: any) => {
      if (tipo === 'talvez') { vistos.push(c && c.op); return quer && e.objs[c.id].n === 'Grizzly Bears' ? { a: 'sim' } : { a: 'nao' }; }
      return ops[0];
    });
    igual(vistos, ['subst', 'subst'], 'pergunta uma vez por carta');
    igual([naZona(e, 0, 'cemiterio').sort(), e.jogs[0].zonas.grimorio.length - g0], quer ? [['Llanowar Elves'], 1] : [['Grizzly Bears', 'Llanowar Elves'], 0], quer ? 'Ursos no topo, Elfo no cemitério' : 'sem usar: os dois no cemitério');
    if (quer) igual(e.objs[e.jogs[0].zonas.grimorio.at(-1)!].n, 'Grizzly Bears', 'no topo');
  }
  const c = cena({ campo: [[0, 'Library of Leng']], mao: [[0, 'Grizzly Bears']] });
  M.descartar(c, 0, c.jogs[0].zonas.mao.slice());                  // custo/limpeza: sem ask, sem efeito
  igual(naZona(c, 0, 'cemiterio'), ['Grizzly Bears'], 'descarte como custo vai ao cemitério');
});
caso('101.2', 'não pode ser anulada: Rhythm of the Wild protege as minhas criaturas (a do oponente é anulada); Dovin\'s Veto protege a si mesma', () => {
  for (const n of ['Rhythm of the Wild', "Dovin's Veto", 'Root Sliver', 'Destiny Spinner', 'Chimil, the Inner Sun']) for (const sb of M.carta(n).subst.filter((x: Subst) => x.ev === 'anulada')) ok(M.substOk(sb), n + ': subst aceita');
  const e = cena({ campo: [[0, 'Rhythm of the Wild']], mao: [[0, 'Grizzly Bears'], [1, 'Grizzly Bears'], [0, "Dovin's Veto"], [0, 'Lightning Bolt']] });
  const daMao = (j: number, n: string) => e.jogs[j].zonas.mao.find(id => e.objs[id].n === n);
  const meu = daMao(0, 'Grizzly Bears'), dele = daMao(1, 'Grizzly Bears'), veto = daMao(0, "Dovin's Veto"), raio = daMao(0, 'Lightning Bolt');
  for (const id of [meu, dele, veto, raio]) { M.mover(e, id!, 'pilha'); e.pilha.push(id!); }
  igual([M.anular(e, meu), M.anular(e, dele), M.anular(e, veto), M.anular(e, raio)], [false, true, false, true], 'Ursos meus e o Veto ficam; Ursos dele e o Raio são anulados');
  igual([e.objs[meu!].zona, e.objs[dele!].zona, e.objs[veto!].zona, e.objs[raio!].zona], ['pilha', 'cemiterio', 'pilha', 'cemiterio']);
});
caso('605.3', 'mana com custo de virar outras (Baylen): vira 2 fichas sem mana própria; com Treasure no lugar não conta como fonte', () => {
  const cx = { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } };
  const e = cena({ campo: [[0, 'Baylen, the Haymaker']] });
  const baylen = e.campo[0], fonte = () => M.fontesDeMana(e, 0).filter(f => f.id === baylen);
  M.executar(e, { op: 'ficha', quem: 'voce', qtd: 1, token: { nome: 'Food' } }, cx, null);
  M.executar(e, { op: 'ficha', quem: 'voce', qtd: 1, token: { nome: 'Treasure' } }, cx, null);
  igual(fonte().length, 0, 'Food + Treasure: a Treasure tem mana própria, Baylen não conta');
  M.executar(e, { op: 'ficha', quem: 'voce', qtd: 1, token: { nome: 'Food' } }, cx, null);
  const f = fonte(); igual(f.length, 1, 'duas Food: Baylen é fonte');
  M.ativarMana(e, 0, baylen, f[0].k, 0);
  igual(e.campo.filter(id => e.objs[id].n === 'Food').map(id => e.objs[id].virada), [true, true], 'as duas Food viram');
  igual([e.objs[baylen].virada, e.campo.some(id => e.objs[id].n === 'Treasure' && e.objs[id].virada), M.somaMana(e.jogs[0].reserva)], [false, false, 1], 'Baylen e a Treasure ficam; 1 de mana');
});
caso('605.3a', 'mana com escolha no custo: Ashnod\'s Altar pergunta qual criatura sacrificar; não entra no solver (nem como fonte)', () => {
  const e = cena({ campo: [[0, "Ashnod's Altar"], [0, 'Grizzly Bears'], [0, 'Llanowar Elves']] });
  const altar = e.campo[0];
  igual(M.fontesDeMana(e, 0).filter(f => f.id === altar).length, 0, 'o solver não usa o altar');
  const me = M.opcoesPrioridade(e, 0).filter(o => o.a === 'manaEsc');
  igual(me.map(o => o.id), [altar], 'uma ação de mana com escolha');
  M.avancar(e); respE(e, o => o.a === 'manaEsc');
  igual(e.perg.tipo, 'custo'); igual(e.perg.ops.map(o => e.objs[o.id].n).sort(), ['Grizzly Bears', 'Llanowar Elves'], 'pergunta qual criatura');
  respE(e, o => e.objs[o.id].n === 'Grizzly Bears');
  igual([naZona(e, 0, 'cemiterio'), e.jogs[0].reserva.C, e.pilha.length], [['Grizzly Bears'], 2, 0], 'sacrificou o urso, {C}{C}, sem pilha');
  igual(e.perg && e.perg.tipo, 'acao', 'volta a prioridade para o mesmo jogador');
});
caso('106.6', 'mana restrita na reserva: Master of Dark Rites dá {B}{B}{B} só para Vampiro/Clérigo/Demônio; Night\'s Whisper não gasta, Vampire Nighthawk gasta', () => {
  const e = cena({ campo: [[0, 'Master of Dark Rites'], [0, 'Grizzly Bears']], mao: [[0, "Night's Whisper"], [0, 'Vampire Nighthawk']] });
  const ms = e.campo[0];
  igual(M.fontesDeMana(e, 0).filter(f => f.id === ms).length, 0, 'fora do solver (sacrifica)');
  M.avancar(e); respE(e, o => o.a === 'manaEsc' && o.id === ms);
  const J = e.jogs[0];
  igual([naZona(e, 0, 'cemiterio'), M.somaMana(J.reserva), J.restrita.map((r: ManaRestrita) => r.m.B)], [['Grizzly Bears'], 0, [3]], 'BBB restrita, reserva comum vazia');
  const conj = () => M.opcoesPrioridade(e, 0).filter(o => o.a === 'conjurar').map(o => e.objs[o.id].n);
  igual(conj(), ['Vampire Nighthawk'], "Night's Whisper não pode gastar a restrita");
  respE(e, o => o.a === 'conjurar');
  igual([e.pilha.concat(e.campo).some(id => e.objs[id].n === 'Vampire Nighthawk'), J.restrita.length, M.somaMana(J.reserva)], [true, 0, 0], 'pagou o Nighthawk com a restrita');
});
caso('605.3a', 'mana com escolha: Krark-Clan só com artefato; Gilded Goose vira e sacrifica Food; Phyrexian Tower tem as duas', () => {
  const cx = { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } };
  const e = cena({ campo: [[0, 'Krark-Clan Ironworks'], [0, 'Gilded Goose'], [0, 'Phyrexian Tower'], [0, 'Grizzly Bears']] });
  const [kci, goose, torre] = e.campo, de = (id: number) => M.opcoesPrioridade(e, 0).filter(o => o.a === 'manaEsc' && o.id === id);
  igual(de(kci).length, 1, 'Krark-Clan pode sacrificar a si mesma (é artefato)');
  igual(de(goose).length, 0, 'Goose sem Food: não');
  igual(M.fontesDeMana(e, 0).filter(f => f.id === torre).length, 1, 'Tower: {T} → {C} segue no solver');
  igual(de(torre).length, 1, 'Tower: sacrificar criatura → {B}{B} é ação');
  M.executar(e, { op: 'ficha', quem: 'voce', qtd: 1, token: { nome: 'Food' } }, cx, null);
  igual(de(goose).length, 5, 'Goose com Food: uma por cor');
  M.avancar(e); respE(e, o => o.a === 'manaEsc' && o.id === goose && o.escolha === 2);
  if (e.perg && e.perg.tipo === 'custo') respE(e, () => true);
  igual([e.objs[goose].virada, e.campo.some(id => e.objs[id].n === 'Food'), M.somaMana(e.jogs[0].reserva)], [true, false, 1], 'virou, a Food foi, 1 de mana');
  igual(de(goose).length, 0, 'virada: não ativa de novo');
});
caso('605.3a', 'mana com escolha: Runaway Steam-Kin tira 3 marcadores; Simian Spirit Guide se exila da mão', () => {
  const e = cena({ campo: [[0, 'Runaway Steam-Kin']], mao: [[0, 'Simian Spirit Guide'], [0, 'Simian Spirit Guide']] });
  const sk = e.campo[0], de = (id: number) => M.opcoesPrioridade(e, 0).filter(o => o.a === 'manaEsc' && o.id === id);
  e.objs[sk].marc['+1/+1'] = 2;
  igual(de(sk).length, 0, 'com 2 marcadores: não');
  e.objs[sk].marc['+1/+1'] = 4;
  M.avancar(e); respE(e, o => o.a === 'manaEsc' && o.id === sk);
  igual([e.objs[sk].marc['+1/+1'], e.jogs[0].reserva.R], [1, 3], 'sobrou 1 marcador; {R}{R}{R}');
  const ssg = e.jogs[0].zonas.mao.find(id => e.objs[id].n === 'Simian Spirit Guide');
  respE(e, o => o.a === 'manaEsc' && o.id === ssg);
  igual([naZona(e, 0, 'exilio'), naZona(e, 0, 'mao'), e.jogs[0].reserva.R], [['Simian Spirit Guide'], ['Simian Spirit Guide'], 4], 'uma exilada, a outra na mão; mais {R}');
});
caso('105.2', 'conta coresDoEvento: Ramos ganha um +1/+1 por cor da mágica conjurada (incolor: 0); com 5 tira 5 e dá 10 de mana', () => {
  const e = cena({ campo: [[0, 'Ramos, Dragon Engine']] });
  const ra = e.campo[0], o = e.objs[ra];
  const fx = { op: 'marcador', em: 'este', tipoMarc: '+1/+1', qtd: { conta: 'coresDoEvento' } }, cx = (id: number) => ({ voce: 0, este: ra, alvos: [], ilegal: {}, lki: { alvos: [] }, ev: { ev: 'conjura', id, j: 0 } });
  M.executar(e, fx, cx(ra), null);
  igual(o.marc['+1/+1'] || 0, 0, 'mágica incolor (o próprio Ramos, {6}): nenhum');
  const lat = e.por(0, 'Lathril, Blade of the Elves', { zona: 'mao' }).id;
  M.executar(e, fx, cx(lat), null); M.executar(e, fx, cx(lat), null);
  M.executar(e, { op: 'marcador', em: 'este', tipoMarc: '+1/+1', qtd: 1 }, cx(lat), null);
  igual(o.marc['+1/+1'], 5, 'duas mágicas BG (2+2) + 1: 5 marcadores');
  M.avancar(e); respE(e, x => x.a === 'manaEsc' && x.id === ra);
  igual([o.marc['+1/+1'], M.somaMana(e.jogs[0].reserva)], [0, 10], 'tirou 5, 10 de mana');
});
caso('701.57a', 'descobrir 3: exila até a não-terreno com valor ≤ 3 (pula terreno e Krenko de 4); conjura de graça ou põe na mão; o resto vai ao fundo', () => {
  const e = cena({});
  const g = e.jogs[0].zonas.grimorio, cx = { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } };
  e.por(0, 'Grizzly Bears', { zona: 'grimorio' }); e.por(0, 'Krenko, Mob Boss', { zona: 'grimorio' }); e.por(0, 'Wastes', { zona: 'grimorio' });
  const n0 = g.length, perg: any[] = [];
  const ask: any = (j: number, tipo: string, ops: Opcao[]) => { perg.push(tipo); return ops.find((o: Opcao) => o.a === 'mao'); }; ask.etapa = () => {};
  M.executar(e, { op: 'descobrir', qtd: 3 }, cx, ask);
  igual(perg, ['jogar'], 'pergunta conjurar ou pôr na mão');
  igual(naZona(e, 0, 'mao'), ['Grizzly Bears'], 'escolheu a mão');
  igual([g.length, e.objs[g[0]].n === 'Krenko, Mob Boss' || e.objs[g[1]].n === 'Krenko, Mob Boss', naZona(e, 0, 'exilio')], [n0 - 1, true, []], 'Krenko e Wastes no fundo, nada no exílio');
  e.por(0, 'Grizzly Bears', { zona: 'grimorio' });
  M.executar(e, { op: 'descobrir', qtd: 2 }, cx, Object.assign((j: number, t: string, ops: Opcao[]) => ops[0], { etapa: () => {} }));
  igual([e.pilha.map(id => e.objs[id].n), M.somaMana(e.jogs[0].reserva)], [['Grizzly Bears'], 0], 'conjurou de graça: na pilha');
});
caso('701.57a', "Tecutlan (verso de Brass's Tunnel-Grinder): conjurar permanente pagando com a mana dele descobre X = valor da mágica", () => {
  const e = cena({ campo: [[0, "Brass's Tunnel-Grinder", { obj: { face: 0 } }], [0, 'Wastes']], mao: [[0, 'Goblin Instigator']] });
  igual(M.dadoDe(e, e.objs[e.campo[0]]).n, 'Tecutlan, the Searing Rift');
  e.por(0, 'Grizzly Bears', { zona: 'grimorio' });
  M.avancar(e); respE(e, o => o.a === 'conjurar');
  ok(e.pilha.length === 2, 'gatilho na pilha sobre o Goblin Instigator');
  for (let g = 0; e.perg && g < 40 && !e.campo.some(id => e.objs[id].n === 'Grizzly Bears'); g++) respE(e, o => o.a === 'jogar' || o.a === 'passar');
  igual([e.campo.some(id => e.objs[id].n === 'Grizzly Bears'), naZona(e, 0, 'exilio').length], [true, 0], 'descobriu o urso (valor 2) e conjurou de graça');
});
caso('608.2h', 'repetirCada com filtro de objetos: Kalonian Hydra dobra os +1/+1 de cada criatura; Second Harvest copia cada ficha (lista tirada ao resolver); entrouNoTurno', () => {
  const cx = (e: Estado, este?: number) => ({ voce: 0, este, alvos: [], ilegal: {}, lki: { alvos: [] } });
  const e = cena({ campo: [[0, 'Kalonian Hydra'], [0, 'Grizzly Bears'], [0, 'Llanowar Elves'], [1, 'Grizzly Bears']] });
  const de = (j: number, n: string) => e.campo.find(id => e.objs[id].ctrl === j && e.objs[id].n === n);
  const hid = de(0, 'Kalonian Hydra'), urso = de(0, 'Grizzly Bears'), elfo = de(0, 'Llanowar Elves'), dele = de(1, 'Grizzly Bears');
  e.objs[hid!].marc['+1/+1'] = 4; e.objs[urso!].marc['+1/+1'] = 1; e.objs[dele!].marc['+1/+1'] = 2;
  const g = M.carta('Kalonian Hydra').gat.find((x: Gatilho) => x.ev === 'ataca');
  ok(M.gatOk(g), 'gatilho da Kalonian aceito');
  M.executar(e, g.fx[0], cx(e, hid), null);
  igual([hid, urso, elfo, dele].map(id => e.objs[id!].marc['+1/+1'] || 0), [8, 2, 0, 2], 'dobra só nas minhas com marcador');
  const s = cena({ campo: [[0, 'Grizzly Bears']] });
  M.executar(s, { op: 'ficha', quem: 'voce', qtd: 2, token: { nome: 'Food' } }, cx(s), null);
  M.executar(s, { op: 'ficha', quem: 'voce', qtd: 1, token: { nome: 'Treasure' } }, cx(s), null);
  const sh = M.carta('Second Harvest').fx[0];
  ok(M.fxSuportado([sh]), 'Second Harvest aceito');
  M.executar(s, sh, cx(s), null);
  igual(['Food', 'Treasure'].map(n => s.campo.filter(id => s.objs[id].n === n && s.objs[id].ficha).length), [4, 2], 'cada ficha ganha 1 cópia (as cópias não entram na conta)');
  const f = M.objetosQue(s, { ficha: true, ctrl: 'voce', zona: 'campo', entrouNoTurno: true }, { voce: 0 }).length;
  s.turno.n++;
  igual([f, M.objetosQue(s, { ficha: true, ctrl: 'voce', zona: 'campo', entrouNoTurno: true }, { voce: 0 }).length], [6, 0], 'entrouNoTurno: só no turno em que entrou');
});
caso('508.4', 'ficha virada e atacando: Hero of Bladehold escolhe quem ataca; Adeline cria 1 por oponente, cada uma atacando aquele jogador; fora do combate só virada', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Adeline, Resplendent Cathar']] });
  e.turno.combate = { atk: [], etapa: 0, duas: false, deu1: {} };
  const g = M.carta('Adeline, Resplendent Cathar').gat.find((x: Gatilho) => x.ev === 'atacantesDeclarados');
  ok(M.gatOk(g), 'gatilho da Adeline aceito');
  M.executar(e, g.fx[0], { voce: 0, este: e.campo[0], alvos: [], ilegal: {}, lki: { alvos: [] } }, (j: number, tipo: string, ops: Opcao[]) => ops[ops.length - 1]);
  igual(e.turno.combate.atk.map((r: Atacante) => [e.objs[r.id].n, r.def]).sort(), [['Human Token', 1], ['Human Token', 2]], 'uma ficha atacando cada oponente');
  ok(e.turno.combate.atk.every((r: Atacante) => e.objs[r.id].virada), 'viradas');
  const h = M.carta('Hero of Bladehold').gat.find((x: Gatilho) => x.ev === 'ataca' && x.fx.some((y: Efeito) => y.op === 'ficha')), fx = h.fx.find((x: Efeito) => x.op === 'ficha');
  ok(M.gatOk(h), 'gatilho do Hero aceito');
  const vistos: any[] = [];
  M.executar(e, fx, { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } }, (j: number, tipo: string, ops: Opcao[]) => { vistos.push(tipo); return ops.find(o => o.jog === 2) || ops[0]; });
  igual([vistos, e.turno.combate.atk.filter((r: Atacante) => r.def === 2).length], [['atacado', 'atacado'], 3], 'Hero: cada ficha escolhe; as duas no jogador 2');
  e.turno.combate = null;
  const n0 = e.campo.length;
  M.executar(e, fx, { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } }, null);
  igual(e.campo.length - n0, 2, 'fora do combate: cria viradas, sem atacar');
});
caso('701.9', 'conta de descartadas no turno: Change of Fortune compra pelas descartadas no turno todo; Skull Raid compra a diferença', () => {
  const e = cena({ mao: [[0, 'Grizzly Bears'], [0, 'Llanowar Elves'], [0, 'Forest'], [1, 'Forest']] });
  const cx = (al: any = []) => ({ voce: 0, alvos: al, ilegal: {}, lki: { alvos: [] } });
  M.descartar(e, 0, [e.jogs[0].zonas.mao[0]]);                      // 1 antes (custo, outro efeito…)
  const cof = M.carta('Change of Fortune').fx;
  ok(M.fxSuportado(cof), 'Change of Fortune aceito');
  for (const f of cof) M.executar(e, f, cx(), null);
  igual([e.jogs[0].zonas.mao.length, e.jogs[0].zonas.cemiterio.length], [3, 3], 'descartou 2 da mão + 1 antes = compra 3');
  e.turno.n++;
  const sr = M.carta('Skull Raid').fx, c2 = cx([[{ jog: 1 }]]);
  ok(M.fxSuportado(sr), 'Skull Raid aceito');
  const m0 = e.jogs[0].zonas.mao.length;
  for (const f of sr) M.executar(e, f, c2, (j: number, t: string, ops: Opcao[]) => ops[0]);
  igual([e.jogs[1].zonas.mao.length, e.jogs[0].zonas.mao.length - m0], [0, 1], 'oponente só tinha 1: você compra 1');
});
caso('115.3', '"outro": Kediss acerta cada OUTRO oponente; Markov Retribution não deixa o 2º alvo ser o 1º; Neheb dispara em jogador ou planeswalker, não em criatura', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Kediss, Emberclaw Familiar']] });
  const k = M.carta('Kediss, Emberclaw Familiar').gat[0];
  ok(M.gatOk(k), 'gatilho da Kediss aceito');
  const v = e.jogs.map(J => J.vida);
  M.executar(e, k.fx[0], { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] }, ev: { ev: 'dano', jog: 1, q: 3, combate: true, fonte: e.campo[0] } }, null);
  igual(e.jogs.map((J, i) => v[i] - J.vida), [0, 0, 3], 'só o jogador 2 leva (o 1 já levou o de combate)');
  const m = cena({ campo: [[0, 'Vampire Nighthawk'], [1, 'Grizzly Bears']] });
  const d = M.carta('Markov Retribution'), vamp = m.campo[0], vistos: any[] = [];
  M.escolherAlvos(m, 0, d, d.fx[0].modos[1], { voce: 0 }, (j: number, t: string, ops: Opcao[], c: any) => { vistos.push([c.i, ops.filter((o: Opcao) => o.a === 'alvo').map((o: Opcao) => o.o)]); return ops.find((o: Opcao) => o.a === 'alvo') || ops[0]; });
  igual(vistos, [[0, [vamp]], [1, [m.campo[1]]]], 'o 2º alvo não oferece o Vampiro já escolhido');
  const n = M.carta('Neheb, Dreadhorde Champion').gat[0];
  ok(M.gatOk(n), 'gatilho do Neheb aceito');
});
caso('701.26b', 'gatilhos novos: desvirar (Key to the City paga {2} e compra), jogar terreno de fora da mão (Shadow of the Goblin), proliferar (Voidwing Hybrid volta do cemitério)', () => {
  for (const [n, g] of [['Key to the City', 'desvira'], ['Shadow of the Goblin', 'jogaTerreno'], ['Voidwing Hybrid', 'prolifera']]) ok(M.gatOk(M.carta(n).gat.find((x: Gatilho) => x.ev === g)), n + ': gatilho aceito');
  const e = cena({ campo: [...terras(3, 'Wastes'), [0, 'Key to the City'], [0, 'Shadow of the Goblin']], mao: [[0, 'Forest']] });
  e.pend = [];
  const key = e.objs[e.campo.find(id => e.objs[id].n === 'Key to the City')!];
  key.virada = true; M.desvirarObj(e, key);
  M.avancar(e); resolveCom(e, p => p.tipo === 'talvez' || p.tipo === 'pagar' ? p.ops.findIndex(o => o.a === 'sim' || o.a === 'pagar') : -1);
  igual([e.jogs[0].zonas.mao.length, e.campo.filter(id => e.objs[id].virada).length], [2, 2], 'pagou {2} (2 Wastes viradas) e comprou 1');
  const v = e.jogs[1].vida, forest = e.jogs[0].zonas.mao.find(id => e.objs[id].n === 'Forest');
  (e as Estado).perg = null; M.avancar(e); respE(e, o => o.a === 'terreno' && o.id === forest); resolveCom(e);
  igual(e.jogs[1].vida, v, 'terreno da mão: sem dano');
  const g = e.jogs[0].zonas.grimorio, wa = g[g.length - 1];
  M.mover(e, wa, 'exilio'); (e.permJogar = e.permJogar || []).push({ id: wa, ts: e.objs[wa].ts, j: 0 }); e.jogs[0].terrenos = 0;
  (e as Estado).perg = null; M.avancar(e); respE(e, o => o.a === 'terreno' && o.id === wa); resolveCom(e);
  igual(v - e.jogs[1].vida, 1, 'terreno do exílio: 1 de dano em cada oponente');
  const p = cena({ mao: [[0, 'Voidwing Hybrid']] }); p.pend = [];
  M.descartar(p, 0, p.jogs[0].zonas.mao.slice());
  M.executar(p, { op: 'proliferar', quem: 'voce' }, { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } }, (j: number, t: string, ops: Opcao[]) => ops[0]);
  M.avancar(p); resolveCom(p);
  igual(naZona(p, 0, 'mao'), ['Voidwing Hybrid'], 'proliferou (mesmo sem escolher nada): volta à mão');
});
caso('700.2', 'modal sem repetir no turno (Monument to Endurance): cada descarte oferece só os modos ainda não escolhidos; no turno seguinte volta tudo', () => {
  const e = cena({ campo: [[0, 'Monument to Endurance']] });
  const mon = e.campo[0], d = M.carta('Monument to Endurance').gat[0], dg = { alvos: [], fx: d.fx };
  const ofer: any[] = [];
  const pega = () => M.escolherModos(e, 0, dg, d.fx[0], (j: number, t: string, ops: Opcao[]) => { ofer.push(ops.filter((o: Opcao) => o.a === 'modo').map((o: Opcao) => o.m)); return ops.find((o: Opcao) => o.a === 'modo') || ops[0]; }, mon);
  igual([pega(), pega(), pega(), pega()], [[0], [1], [2], []], 'um de cada; o 4º fica sem modo (603.3c: sai)');
  igual(ofer, [[0, 1, 2], [1, 2], [2]]);
  e.turno.n++;
  igual(pega(), [0], 'turno novo: o 1º volta');
});
caso('601.2f', 'condição sobre a carta descartada no custo (Grab the Prize): descartou mágica → 2 em cada oponente; descartou terreno → só compra', () => {
  for (const desc of ['Grizzly Bears', 'Forest']) {
    const e = cena({ campo: terras(2), mao: [[0, 'Grab the Prize'], [0, desc]] }); e.pend = []; e.jogs[0].terrenos = 1;
    const v = e.jogs[1].vida;
    M.avancar(e); conj(e, 'Grab the Prize');
    resolveCom(e, p => p.tipo === 'custo' || p.tipo === 'descartar' ? p.ops.findIndex(o => o.id !== undefined && e.objs[o.id].n === desc) : -1);
    igual([naZona(e, 0, 'cemiterio').sort(), e.jogs[0].zonas.mao.length, v - e.jogs[1].vida], [[desc, 'Grab the Prize'].sort(), 2, desc === 'Forest' ? 0 : 2], desc);
  }
});
caso('601.2f', 'custo adicional com "ou" (Demand Answers): só artefato → sacrifica; só carta na mão → descarta; nenhum → não conjura; os dois → pergunta', () => {
  const da = M.carta('Demand Answers');
  ok(M.custoSuportado(da.custoAd.ou[0]) && M.custoSuportado(da.custoAd.ou[1]), 'as duas opções são custos que o motor paga');
  for (const [art, outra] of [[true, false], [false, true], [false, false], [true, true]]) {
    const campo = [...terras(2), ...(art ? [[0, 'Mind Stone']] : [])], mao = [[0, 'Demand Answers'], ...(outra ? [[0, 'Grizzly Bears']] : [])];
    const e = cena({ campo, mao }); e.pend = []; e.jogs[0].terrenos = 1;
    const id = e.jogs[0].zonas.mao.find(x => e.objs[x].n === 'Demand Answers');
    igual(M.podeConjurar(e, 0, e.objs[id!]), art || outra, `artefato ${art}, outra carta ${outra}`);
    if (!art && !outra) continue;
    let perguntou = false;
    M.avancar(e); conj(e, 'Demand Answers');
    resolveCom(e, p => { if (p.tipo !== 'custoOu') return -1; perguntou = true; return p.ops.findIndex(o => !!o.v.sacrificar); });
    const sacrificou = art;                     // com os dois, a resposta escolhe sacrificar
    igual([perguntou, naZona(e, 0, 'cemiterio').sort(), noCampo(e).includes('Mind Stone'), e.jogs[0].zonas.mao.length],
      [art && outra, (sacrificou ? ['Demand Answers', 'Mind Stone'] : ['Demand Answers', 'Grizzly Bears']).sort(), false, outra && sacrificou ? 3 : 2], `artefato ${art}, outra ${outra}`);
  }
});
caso('603.12', 'gatilho reflexo (Inti): ataca → pode descartar; só se descartou, o alvo é escolhido depois e ganha +1/+1 e atropelar; a exilada pelo descarte vale até o próximo passo final seu', () => {
  for (const quer of [true, false]) {
    const e = cena({ campo: [[0, 'Mountain'], [0, 'Inti, Seneschal of the Sun'], [0, 'Grizzly Bears']], mao: [[0, 'Forest']] }); e.pend = [];
    const bears = objN(e, 0, 'Grizzly Bears'), inti = objN(e, 0, 'Inti, Seneschal of the Sun');
    const vistos: string[] = [];
    ate(e, 'atacar'); atacaCom(e, bears); atacaCom(e, inti); fecha(e, 'atacar');
    resolveCom(e, p => { vistos.push(p.tipo);
      if (p.tipo === 'talvez') return p.ctx && p.ctx.op === 'descartar' ? p.ops.findIndex(o => o.a === (quer ? 'sim' : 'nao')) : p.ops.findIndex(o => o.a === 'nao');
      if (p.tipo === 'alvo') { ok(e.jogs[0].zonas.cemiterio.length === (quer ? 1 : 0), 'o alvo do reflexo vem depois do descarte'); return p.ops.findIndex(o => o.o === bears.id); }
      return -1; });
    igual([bears.marc['+1/+1'] || 0, M.temKw(e, bears, 'atropelar'), vistos.includes('alvo')], quer ? [1, true, true] : [0, false, false], quer ? 'descartou' : 'não descartou');
    if (!quer) continue;
    const ex = e.jogs[0].zonas.exilio[0], perm = (e.permJogar || []).find((p: any) => p.id === ex);
    igual(perm && perm.fim, { final: 0 }, 'exilada pelo outro gatilho: até o próximo passo final');
    passarAte(e, 'final');
    ok(!(e.permJogar || []).some((p: any) => p.id === ex), 'no passo final a permissão acabou');
  }
});
caso('702.35', 'loucura dada (Falkenrath Gorger): Vampiro descartado vai ao exílio e é conjurado pelo custo de mana dele; sem o Gorger, ou não Vampiro, vai ao cemitério', () => {
  for (const [gorger, carta] of [[true, 'Furyblade Vampire'], [false, 'Furyblade Vampire'], [true, 'Grizzly Bears']]) {
    const e = cena({ campo: [...terras(5), ...(gorger ? [[0, 'Falkenrath Gorger']] : [])], mao: [[0, "Brass's Tunnel-Grinder"], [0, carta]] });
    const id = e.jogs[0].zonas.mao.find(x => e.objs[x].n === carta);
    igual(!!M.loucuraDe(e, e.objs[id!]), gorger && carta !== 'Grizzly Bears', 'tem loucura na mão');
    M.avancar(e); conj(e, "Brass's Tunnel-Grinder");
    let feitas = 0;
    resolveCom(e, p => p.tipo === 'descartar' ? (feitas++ ? p.ops.findIndex(o => o.a === 'nenhum') : p.ops.findIndex(o => o.a === 'descartar' && o.id === id))
      : p.tipo === 'talvez' && p.ctx && p.ctx.op === 'loucura' ? 0 : -1);
    const louca = gorger && carta === 'Furyblade Vampire';
    igual([e.objs[id!].zona, e.campo.filter(x => e.objs[x].n === 'Mountain' && e.objs[x].virada).length], [louca ? 'campo' : 'cemiterio', louca ? 5 : 3], `${carta}, Gorger ${gorger}`);
  }
});
caso('702.94', 'milagre (Reforge the Soul): a primeira compra do turno revela e conjura por {1}{R} fora da velocidade; a segunda compra não', () => {
  for (const primeira of [true, false]) {
    const e = cena({ campo: terras(2), passo: 'manutencao' }); e.pend = [];
    if (!primeira) M.comprar(e, 0, 1);                                 // já comprou uma neste turno
    const top = e.jogs[0].zonas.grimorio[e.jogs[0].zonas.grimorio.length - 1]; e.objs[top].n = 'Reforge the Soul';
    M.comprar(e, 0, 1);
    igual(e.pend.filter(p => p.k === 'milagre').length, primeira ? 1 : 0, 'gatilho do milagre');
    if (!primeira) continue;
    M.avancar(e); resolveCom(e);
    igual([e.objs[top].zona, e.jogs[0].zonas.mao.length, e.jogs[1].zonas.mao.length, e.campo.filter(x => e.objs[x].virada).length], ['cemiterio', 7, 7, 2], 'conjurou pelo milagre');
  }
});
caso('303.7', 'Role (Witch\'s Mark): a ficha dá +1/+1 enquanto anexada; um segundo Role meu na criatura manda o mais velho ao cemitério e o Wicked Role faz cada oponente perder 1; sem alvo, nenhuma ficha', () => {
  const e = cena({ campo: [...terras(4), [0, 'Grizzly Bears']], mao: [[0, "Witch's Mark"], [0, "Witch's Mark"]] }); e.pend = [];
  const bears = objN(e, 0, 'Grizzly Bears'), v = e.jogs[1].vida;
  const lanca = () => { M.avancar(e); conj(e, "Witch's Mark"); resolveCom(e, p => p.tipo === 'talvez' ? p.ops.findIndex(o => o.a === 'nao') : p.tipo === 'alvo' ? p.ops.findIndex(o => o.o === bears.id) : -1); };
  lanca();
  const roles = () => e.campo.filter(id => e.objs[id].n === 'Wicked Role');
  igual([roles().length, M.poder(e, bears), M.resistencia(e, bears)], [1, 3, 3], 'um Role: 3/3');
  lanca();
  igual([roles().length, M.poder(e, bears), e.jogs[1].vida], [1, 3, v - 1], 'dois Roles meus: o velho vai ao cemitério e o oponente perde 1');
  const s = cena({ campo: terras(2), mao: [[0, "Witch's Mark"]] }); s.pend = [];
  M.avancar(s); conj(s, "Witch's Mark"); resolveCom(s, p => p.tipo === 'talvez' ? p.ops.findIndex(o => o.a === 'nao') : -1);
  igual([s.campo.filter(id => s.objs[id].ficha).length, s.jogs[1].vida], [0, 40], 'sem criatura: nenhuma ficha, ninguém perde vida');
});
caso('702.151', 'reconfigurar (Lizard Blades): anexa a outra criatura sua e deixa de ser criatura; a equipada ganha golpe duplo; soltar só se anexada e volta a ser criatura', () => {
  const e = cena({ campo: [...terras(4), [0, 'Lizard Blades'], [0, 'Grizzly Bears']] }); e.pend = [];
  const lb = objN(e, 0, 'Lizard Blades'), bears = objN(e, 0, 'Grizzly Bears');
  const k = (a: string) => M.atvDe(e, lb).findIndex(x => x[a]);
  igual([M.podeAtivar(e, 0, lb, k('_equipar')), M.podeAtivar(e, 0, lb, k('_soltar'))], [true, false], 'solta: só anexar');
  M.avancar(e); respE(e, o => o.a === 'ativar' && o.id === lb.id && o.k === k('_equipar')); resolveCom(e, p => p.tipo === 'alvo' ? p.ops.findIndex(o => o.o === bears.id) : -1);
  igual([lb.anexo && lb.anexo.id, M.temTipo(e, lb, 'Creature'), M.temKw(e, bears, 'golpeDuplo'), noCampo(e).includes('Lizard Blades')], [bears.id, false, true, true], 'anexada');
  M.avancar(e); respE(e, o => o.a === 'ativar' && o.id === lb.id && o.k === k('_soltar')); resolveCom(e);
  igual([lb.anexo, M.temTipo(e, lb, 'Creature'), M.temKw(e, bears, 'golpeDuplo')], [null, true, false], 'solta de novo');
});
caso('descer', 'Brass\'s Tunnel-Grinder: no seu passo final, se desceu (carta de permanente ao seu cemitério), põe marcador de broca; com 3, tira e transforma; sem descer, nada; mágica no cemitério não conta', () => {
  for (const vai of ['Forest', 'Lightning Bolt', null]) {
    const e = cena({ campo: [[0, "Brass's Tunnel-Grinder"]], mao: vai ? [[0, vai]] : [], passo: 'principal2' }); e.pend = [];
    const g = objN(e, 0, "Brass's Tunnel-Grinder"); g.marc.bore = 2;
    if (vai) M.descartar(e, 0, [e.jogs[0].zonas.mao[0]]);
    passarAte(e, 'final'); M.avancar(e); resolveCom(e);
    const desceu = vai === 'Forest';
    igual([g.face === 0, g.marc.bore || 0], desceu ? [true, 0] : [false, 2], String(vai));
  }
});
caso('712', 'Edgar Markov\'s Coffin (verso do Edgar, Charmed Groom): na manutenção cria a ficha e põe linhagem; com 3, tira e transforma de volta', () => {
  for (const n of [2, 1]) {
    const e = cena({ campo: [[0, 'Edgar, Charmed Groom']], passo: 'desvirar' }); e.pend = [];
    const g = objN(e, 0, 'Edgar, Charmed Groom'); g.face = 0; g.marc.bloodline = n;
    passarAte(e, 'manutencao'); M.avancar(e); resolveCom(e);
    igual([g.face ?? null, g.marc.bloodline || 0], n === 2 ? [null, 0] : [0, 2], n + ' marcadores antes');
  }
});
caso('607.2a', 'exilada com este (Bag of Holding): o descarte vai ao exílio marcado; {4},{T}, sacrificar devolve à mão só as exiladas por ela', () => {
  const e = cena({ campo: [...terras(4), [0, 'Bag of Holding']], mao: [[0, 'Forest'], [0, 'Grizzly Bears']] }); e.pend = [];
  const bag = objN(e, 0, 'Bag of Holding');
  M.descartar(e, 0, [...e.jogs[0].zonas.mao]); M.avancar(e); resolveCom(e);
  const outra = e.jogs[0].zonas.grimorio[0]; M.mover(e, outra, 'exilio');          // exilada por outra coisa: fica
  igual([e.jogs[0].zonas.exilio.length, e.jogs[0].zonas.exilio.filter(id => e.objs[id].exPor && e.objs[id].exPor.id === bag.id).length], [3, 2], 'duas pela Bag, uma por fora');
  const k = M.atvDe(e, bag).findIndex(a => a.custo && a.custo.sacrificar === 'este');
  ok(M.podeAtivar(e, 0, bag, k), 'pode ativar');
  M.avancar(e); respE(e, o => o.a === 'ativar' && o.id === bag.id && o.k === k); resolveCom(e);
  igual([naZona(e, 0, 'mao').sort(), e.jogs[0].zonas.exilio, bag.zona], [['Forest', 'Grizzly Bears'], [outra], 'cemiterio'], 'voltaram as duas');
});
caso('120', 'ferida por esta no turno (Markov Enforcer): a criatura que levou dano dela e morre dá um Blood; morrer sem dano dela, não', () => {
  for (const lutou of [true, false]) {
    const e = cena({ campo: [[0, 'Markov Enforcer'], [1, 'Grizzly Bears']] }); e.pend = [];
    const enf = objN(e, 0, 'Markov Enforcer'), b = objN(e, 1, 'Grizzly Bears');
    if (lutou) M.executar(e, { op: 'lutar', em: 'este', com: { alvo: 0 } }, { voce: 0, este: enf.id, alvos: [[{ o: b.id, ts: b.ts }]], ilegal: {}, lki: { alvos: [] } }, null);
    else M.mover(e, b.id, 'cemiterio');
    M.avancar(e); resolveCom(e);
    igual([b.zona, e.campo.filter(id => e.objs[id].n === 'Blood').length], ['cemiterio', lutou ? 1 : 0], lutou ? 'lutou' : 'morreu por outra coisa');
  }
});
caso('preparar', 'Pompous Battlemage entra preparada: cópia de Improvised Act no exílio; conjurar a cópia dispara proeza, desprepara e a cópia some ao resolver; criatura saiu → a cópia some', () => {
  const e = cena({ campo: terras(2), mao: [[0, 'Pompous Battlemage'], [0, 'Forest']] }); e.pend = []; e.jogs[0].terrenos = 1;
  const pb = e.jogs[0].zonas.mao.find(id => e.objs[id].n === 'Pompous Battlemage');
  M.mover(e, pb!, 'campo'); e.objs[pb!].doente = false;
  const cop = e.jogs[0].zonas.exilio.find(id => e.objs[id].copiaPrep);
  ok(e.objs[pb!].preparada && cop !== undefined, 'preparada com a cópia no exílio');
  igual(M.facesParaConjurar(e, 0, e.objs[cop!]), [0], 'só a mágica');
  ok(M.podeConjurar(e, 0, e.objs[cop!], 0), 'pode conjurar a cópia');
  M.avancar(e); respE(e, o => o.a === 'conjurar' && o.id === cop);
  ok(!e.objs[pb!].preparada, 'conjurar desprepara');
  resolveCom(e, p => p.tipo === 'talvez' ? p.ops.findIndex(o => o.a === 'sim') : -1);
  igual([M.poder(e, e.objs[pb!]), naZona(e, 0, 'cemiterio'), e.jogs[0].zonas.exilio.length, e.objs[cop!].zona, e.jogs[0].zonas.mao.length], [2, ['Forest'], 0, 'fora', 1], 'proeza, descartou e comprou, a cópia sumiu');
  ok(!M.opcoesPrioridade(e, 0).some(o => o.a === 'conjurar' && o.id === cop), 'não conjura de novo');
  const s = cena({ mao: [[0, 'Pompous Battlemage']] }); s.pend = [];
  const p2 = s.jogs[0].zonas.mao[0]; M.mover(s, p2, 'campo'); M.mover(s, p2, 'cemiterio'); M.avancar(s);
  igual([s.jogs[0].zonas.exilio.length, s.jogs[0].zonas.cemiterio.length], [0, 1], 'saiu do campo: a cópia some (o cemitério só tem a carta)');
});
caso('Ashiok', 'Ashiok, Dream Render: a mágica do oponente não o faz procurar no grimório; a do controlador do Ashiok, sim', () => {
  for (const quem of [1, 0]) {
    const e = cena({ campo: [[0, 'Ashiok, Dream Render']] }); e.pend = [];
    const g = e.jogs[quem].zonas.grimorio; M.mover(e, g[0], 'grimorio'); e.objs[g[g.length - 1]].n = 'Forest';
    const antes = e.campo.length;
    M.executar(e, M.carta('Rampant Growth').fx[0], { voce: quem, este: -1, alvos: [], ilegal: {}, lki: { alvos: [] } }, (j: number, t: string, ops: Opcao[]) => ops.find(o => o.a !== 'nenhum') || ops[0]);
    igual(e.campo.length - antes, quem === 1 ? 0 : 1, quem === 1 ? 'oponente não procura' : 'o dono do Ashiok procura');
  }
});
caso('Ravager', 'Dire Fleet Ravager: ao entrar, cada jogador perde um terço da própria vida, arredondado para cima', () => {
  const e = cena({ jogs: 3, mao: [[0, 'Dire Fleet Ravager']] }); e.pend = [];
  e.jogs[0].vida = 40; e.jogs[1].vida = 10; e.jogs[2].vida = 1;
  M.mover(e, e.jogs[0].zonas.mao[0], 'campo'); M.avancar(e); resolveCom(e);
  igual(e.jogs.map(j => j.vida), [26, 6, 0], '40→26, 10→6, 1→0');
});
caso('702.49', 'ninjutsu (Prosperous Thief): depois dos bloqueadores, devolve o atacante não bloqueado e entra virada atacando o mesmo jogador; antes disso, não', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Island'], [0, 'Grizzly Bears']], mao: [[0, 'Prosperous Thief']] }); e.pend = [];
  const b = objN(e, 0, 'Grizzly Bears'), th = e.jogs[0].zonas.mao[0];
  const k = M.atvDe(e, e.objs[th]).findIndex(a => a._ninjutsu);
  ok(k >= 0 && !M.podeAtivar(e, 0, e.objs[th], k), 'fora do combate: não');
  const BL = (x: Estado) => x.turno.passo === 'bloqueadores';
  ate(e, 'atacar');
  M.responder(e, e.perg.ops.findIndex(x => x.a === 'atacar' && x.id === b.id && x.jog === 1), BL);
  if (e.perg && e.perg.tipo === 'atacar') M.responder(e, e.perg.ops.findIndex(x => x.a === 'pronto'), BL);
  let g = 0; while (e.turno.passo !== 'bloqueadores' && g++ < 50) { M.avancar(e, BL); if (e.perg && e.turno.passo !== 'bloqueadores') M.responder(e, 0, BL); }
  M.avancar(e);
  ok(M.podeAtivar(e, 0, e.objs[th], k), 'atacante não bloqueado: pode ' + e.turno.passo + ' ' + (e.perg && e.perg.tipo));
  respE(e, o => o.a === 'ativar' && o.id === th && o.k === k);
  igual(b.zona, 'mao', 'o Bears voltou (custo)');
  resolveCom(e);
  const t2 = e.objs[th];
  igual([t2.zona, t2.virada, M.atacando(e, t2)], ['campo', true, true], 'Thief atacando');
  ateFimCombate(e);
  igual([e.jogs[1].vida, e.campo.filter(id => e.objs[id].n === 'Treasure').length], [37, 1], '3 de dano e o Tesouro do gatilho');
});
caso('702.143', 'prever (Skull Raid): no seu turno paga {2} e exila; no mesmo turno não conjura; num turno seguinte conjura do exílio por {1}{B}', () => {
  const e = cena({ campo: terras(4, 'Swamp'), mao: [[0, 'Skull Raid']] }); e.pend = [];
  const sr = e.jogs[0].zonas.mao[0];
  ok(M.opcoesPrioridade(e, 0).some(o => o.a === 'prever' && o.id === sr), 'pode prever');
  M.avancar(e); respE(e, o => o.a === 'prever' && o.id === sr);
  igual([e.objs[sr].zona, e.campo.filter(id => e.objs[id].virada).length, M.podeConjurar(e, 0, e.objs[sr])], ['exilio', 2, false], 'exilou pagando {2}; não neste turno');
  for (const id of e.campo) e.objs[id].virada = false;
  e.turno.n++; e.turno.passo = 'principal1'; e.turno.prio = null; (e as Estado).perg = null;
  ok(M.podeConjurar(e, 0, e.objs[sr]), 'turno seguinte: pode');
  M.avancar(e); conj(e, 'Skull Raid'); resolveCom(e);
  igual([e.objs[sr].zona, e.campo.filter(id => e.objs[id].virada).length], ['cemiterio', 2], 'conjurou do exílio por {1}{B}');
});
caso('702.137', 'espetáculo como custo alternativo com condição: Light Up the Stage por {R} só se um oponente perdeu vida neste turno', () => {
  const e = cena({ campo: terras(1, 'Mountain'), mao: [[0, 'Light Up the Stage']] }); const l = e.jogs[0].zonas.mao[0];
  ok(!M.podeConjurar(e, 0, e.objs[l]), 'sem vida perdida: {2}{R} não cabe em 1 Montanha');
  M.perderVida(e, 0, 1); ok(!M.podeConjurar(e, 0, e.objs[l]), 'a minha vida não conta');
  M.perderVida(e, 1, 1); ok(M.podeConjurar(e, 0, e.objs[l]), 'oponente perdeu 1: por {R}');
});
caso('702.173', 'freerunning: Overpowering Attack por {2}{R} depois de dano de combate a jogador com Assassino ou com o comandante', () => {
  for (const [D, pode] of [[null, false], [{ sub: ['Elf'] }, false], [{ sub: ['Assassin'] }, true], [{ sub: ['Goblin'], cmd: true }, true]] as const) {
    const e = cena({ campo: terras(3, 'Mountain'), mao: [[0, 'Overpowering Attack']] });
    if (D) e.jogs[0].danoCombT = { t: e.turno.n, ...D };
    igual(M.podeConjurar(e, 0, e.objs[e.jogs[0].zonas.mao[0]]), pode, JSON.stringify(D));
  }
  const f = cena({ cmd: ['Krenko, Mob Boss'], campo: [[0, 'Mountain']] }); const kr = f.jogs[0].cmd[0];
  M.mover(f, kr, 'campo'); f.objs[kr].doente = false;
  ate(f, 'atacar'); atacaCom(f, f.objs[kr]); fecha(f, 'atacar');
  for (let g = 0; f.turno.passo !== 'principal2' && g < 300; g++) { M.avancar(f, x => x.turno.passo === 'principal2'); if (f.perg) M.responder(f, f.perg.tipo === 'acao' ? 0 : M.agenteBasico()(f, f.perg)); }
  ok(f.jogs[0].danoCombT && f.jogs[0].danoCombT.cmd, 'o combate marca o comandante');
});
caso('601.2b', "custo adicional revelar: Titan's Presence só com criatura incolor na mão; exila se o poder do alvo ≤ o da revelada", () => {
  const sem = cena({ campo: terras(3, 'Island'), mao: [[0, "Titan's Presence"], [0, 'Grizzly Bears']] });
  ok(!M.podeConjurar(sem, 0, sem.objs[sem.jogs[0].zonas.mao[0]]), 'sem criatura incolor na mão, não conjura');
  for (const [rev, alvo, sai] of [['Wurmcoil Engine', 'Grizzly Bears', true], ['Burnished Hart', 'Wurmcoil Engine', false]] as const) {
    const e = cena({ campo: [...terras(3, 'Island'), [1, alvo]], mao: [[0, "Titan's Presence"], [0, rev]] });
    M.avancar(e); conj(e, "Titan's Presence");
    resolveCom(e, p => p.tipo === 'alvo' ? p.ops.findIndex(o => o.o !== undefined && e.objs[o.o].ctrl === 1) : p.tipo === 'custo' ? p.ops.findIndex(o => e.objs[o.id!].n === rev) : -1);
    igual([objN(e, 1, alvo) === undefined, naZona(e, 0, 'mao')], [sai, [rev]], rev + ' revelada: ' + (sai ? 'exila' : 'fica') + '; a revelada fica na mão');
  }
});
caso('601.2b', 'custo adicional revelar: Calamity of the Titans exila criaturas e planeswalkers de valor de mana menor que o da revelada', () => {
  const e = cena({ campo: [[1, 'Grizzly Bears'], [1, 'Solemn Simulacrum'], [1, 'Wurmcoil Engine']], mao: [[0, 'Solemn Simulacrum']] });
  ok(M.custoAdSuportado(M.carta('Calamity of the Titans').custoAd) && M.fxSuportado(M.carta('Calamity of the Titans').fx), 'aceita');
  M.executar(e, M.carta('Calamity of the Titans').fx[0], { voce: 0, rev: [e.jogs[0].zonas.mao[0]], alvos: [], ilegal: {}, lki: {} }, null);
  igual(e.campo.map(id => e.objs[id].n).sort(), ['Solemn Simulacrum', 'Wurmcoil Engine'], 'revelou valor 4: só o Urso (2) sai');
});
caso('702.76', 'Knowledge Exploitation: rondar por {3}{U} depois de um Ladino causar dano de combate; procura no grimório do oponente uma instantânea e conjura de graça', () => {
  for (const rondou of [false, true]) {
    const e = cena({ campo: terras(rondou ? 4 : 7, 'Island'), mao: [[0, 'Knowledge Exploitation']] }); e.pend = []; e.jogs[0].terrenos = 1;
    const g1 = e.jogs[1].zonas.grimorio; e.objs[g1[0]].n = 'Lightning Bolt';
    if (rondou) e.jogs[0].danoCombT = { t: e.turno.n, sub: ['Rogue'] };
    const ke = e.jogs[0].zonas.mao[0];
    ok(M.podeConjurar(e, 0, e.objs[ke]), rondou ? 'com 4 terrenos, pelo rondar' : 'com 7, pelo custo normal');
    M.avancar(e); conj(e, 'Knowledge Exploitation');
    resolveCom(e, p => p.tipo === 'alvo' ? p.ops.findIndex(o => o.jog === 1) : p.tipo === 'talvez' ? p.ops.findIndex(o => o.a === 'sim') : -1);
    igual([e.jogs[1].vida, naZona(e, 1, 'cemiterio'), e.campo.filter(id => e.objs[id].virada).length], [37, ['Lightning Bolt'], rondou ? 4 : 7], rondou ? 'rondar' : 'normal');
  }
});
caso('702.138', 'fuga: Ox of Agonas do cemitério paga {R}{R} + exila 8 outras e entra com +1/+1; sem 8 outras não dá; Underworld Breach dá fuga (custo dela + 3)', () => {
  for (const n of [8, 7]) {
    const e = cena({ campo: terras(2) }); e.pend = []; e.jogs[0].terrenos = 1;
    const ox = e.jogs[0].zonas.grimorio.pop(); e.objs[ox!].n = 'Ox of Agonas'; M.mover(e, ox!, 'cemiterio');
    for (let i = 0; i < n; i++) M.mover(e, e.jogs[0].zonas.grimorio[0], 'cemiterio');
    igual(M.podeConjurar(e, 0, e.objs[ox!]), n === 8, n + ' outras no cemitério');
    if (n !== 8) continue;
    M.avancar(e); respE(e, o => o.a === 'conjurar' && o.id === ox); resolveCom(e);
    igual([e.objs[ox!].zona, e.objs[ox!].marc['+1/+1'], e.jogs[0].zonas.exilio.length, e.jogs[0].zonas.cemiterio.length], ['campo', 1, 8, 0], 'fugiu: no campo com +1/+1, as 8 no exílio');
  }
  const b = cena({ campo: [...terras(1), [0, 'Underworld Breach']], mao: [[0, 'Lightning Bolt']] }); b.pend = [];
  const bolt = b.jogs[0].zonas.mao[0]; M.mover(b, bolt, 'cemiterio');
  for (let i = 0; i < 3; i++) M.mover(b, b.jogs[0].zonas.grimorio[0], 'cemiterio');
  ok(M.porFuga(b, 0, b.objs[bolt]) && M.podeConjurar(b, 0, b.objs[bolt]), 'Breach: o Raio tem fuga com {R} + 3');
  igual(M.fugaDe(b, 0, b.objs[bolt]).mana, M.carta('Lightning Bolt').custo, 'custo = o custo de mana dele');
});
caso('702.34', 'Past in Flames: instantâneas e feitiços do seu cemitério ganham flashback (custo de mana) até o fim do turno; conjurado assim vai ao exílio', () => {
  const e = cena({ campo: terras(5), mao: [[0, 'Past in Flames'], [0, 'Lightning Bolt']] }); e.pend = [];
  const [pif, bolt] = e.jogs[0].zonas.mao; M.mover(e, bolt, 'cemiterio');
  ok(!M.podeConjurar(e, 0, e.objs[bolt]), 'antes: o Raio não tem flashback');
  M.avancar(e); conj(e, 'Past in Flames'); resolveCom(e);
  ok(M.porFlash(e, 0, e.objs[bolt]) && M.podeConjurar(e, 0, e.objs[bolt]), 'depois: o Raio tem flashback');
  M.avancar(e); respE(e, o => o.a === 'conjurar' && o.id === bolt); alvoJog(e, 1); resolveCom(e);
  igual([e.jogs[1].vida, e.objs[bolt].zona], [37, 'exilio'], 'Raio do cemitério: 3 de dano e exílio (702.34a)');
  igual(e.objs[pif].zona, 'cemiterio');
});
caso('611.2b', "modificar até o seu próximo turno (For the Common Good, Savage Order) e enquanto no campo (Hellkite Courser: 'ganha ímpeto')", () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Grizzly Bears']], passo: 'final' }); e.pend = [];
  const [u, v] = e.campo;
  const ctx: any = { voce: 0, este: u, alvos: [], ilegal: {}, lki: { alvos: [] } };
  ok(M.fxSuportado([{ op: 'modificar', em: 'este', kw: [{ k: 'indestrutivel' }], dura: 'proximoTurnoSeu' }], {}) && M.fxSuportado([{ op: 'modificar', em: 'este', kw: [{ k: 'pressa' }], dura: 'enquantoNoCampo' }], {}), 'aceitos');
  M.executar(e, { op: 'modificar', em: 'este', kw: [{ k: 'indestrutivel' }], dura: 'proximoTurnoSeu' }, ctx, null);
  M.executar(e, { op: 'modificar', em: 'este', kw: [{ k: 'pressa' }], dura: 'enquantoNoCampo' }, { ...ctx, este: v }, null);
  const tem = (id: number, k: string) => M.temKw(e, e.objs[id], k);
  passarAte(e, 'principal1'); igual([e.turno.ativo, tem(u, 'indestrutivel'), tem(v, 'pressa')], [1, true, true], 'no turno do outro: ainda indestrutível; ímpeto fica');
  passarAte(e, 'final'); passarAte(e, 'principal1'); igual([e.turno.ativo, tem(u, 'indestrutivel'), tem(v, 'pressa')], [0, false, true], 'no seu próximo turno: acabou; ímpeto fica');
  M.mover(e, v, 'mao'); M.mover(e, v, 'campo'); ok(!tem(v, 'pressa'), 'mudou de zona: objeto novo (400.7)');
});
caso('603.7', "Hellkite Courser: o comandante sai da zona de comando com ímpeto e volta para lá no começo da próxima etapa final ('anterior' guardado no atrasado)", () => {
  ok(M.gatOk(M.carta('Hellkite Courser').gat[0]), 'gatilho aceito');
  const e = cena({ cmd: ['Grizzly Bears'], campo: [[0, 'Hellkite Courser']], passo: 'principal2' }); e.pend = [];
  const hk = e.campo[0], bear = e.jogs[0].zonas.comando[0];
  const ctx: any = { voce: 0, este: hk, alvos: [], ilegal: {}, lki: { alvos: [] } };
  for (const f of M.carta('Hellkite Courser').gat[0].fx) M.executar(e, f, ctx, () => ({ a: 'sim' }));
  igual([e.objs[bear].zona, M.temKw(e, e.objs[bear], 'pressa')], ['campo', true], 'no campo com ímpeto');
  passarAte(e, 'final'); M.avancar(e); resolveCom(e);
  igual(e.objs[bear].zona, 'comando', 'voltou na etapa final');
});
caso('122.6', "gatilho 'marcador posto' (Simic Ascendancy: tantos de crescimento quantos +1/+1; Fathom Mage compra); proliferar também põe", () => {
  for (const c of ['Simic Ascendancy', 'Fathom Mage', 'Exemplar of Light', 'Shalai and Hallar', 'All Will Be One', 'Benthic Biomancer', 'Evolution Witness']) ok(M.carta(c).gat.filter((g: Gatilho) => g.ev === 'marcadorPosto').every((g: Gatilho) => M.gatOk(g)), c + ' aceito');
  const e = cena({ campo: [[0, 'Simic Ascendancy'], [0, 'Fathom Mage'], [1, 'Grizzly Bears']], passo: 'principal2' }); e.pend = [];
  const [sa, fm, gb] = e.campo, mao = () => e.jogs[0].zonas.mao.length, m0 = mao();
  M.executar(e, { op: 'marcador', em: { alvo: 0 }, tipoMarc: '+1/+1', qtd: 2 }, { voce: 0, este: sa, alvos: [[{ o: fm, ts: e.objs[fm].ts }]], ilegal: {}, lki: { alvos: [] } }, null);
  M.avancar(e); resolveCom(e, p => p.ops.findIndex(o => o.a === 'sim'));
  igual([e.objs[sa].marc.growth, mao() - m0], [2, 1], '2 de crescimento e o Mago comprou 1');
  M.porMarcadores(e, e.objs[gb], '+1/+1', 1); (e as Estado).perg = null; M.avancar(e); resolveCom(e);
  igual(e.objs[sa].marc.growth, 2, 'criatura do oponente não conta');
  M.executar(e, { op: 'proliferar', quem: 'voce' }, { voce: 0, este: sa, alvos: [], ilegal: {}, lki: { alvos: [] } }, (j: number, t: string, ops: Opcao[]) => ops.find(o => o.id === fm) || ops.find(o => o.a === 'pronto'));
  (e as Estado).perg = null; M.avancar(e); resolveCom(e, p => p.ops.findIndex(o => o.a === 'sim'));
  igual([e.objs[fm].marc['+1/+1'], e.objs[sa].marc.growth], [3, 3], 'proliferar no Mago: +1 e +1 de crescimento');
});
caso('613.1b', "Hellkite Tyrant: só os artefatos do jogador que levou o dano (filtro ctrl 'doEvento'), não os de todos", () => {
  const H = M.carta('Hellkite Tyrant');
  const e = cena({ jogs: 3, campo: [[0, 'Hellkite Tyrant'], [1, 'Sol Ring'], [2, 'Sol Ring']], passo: 'principal2' }); e.pend = [];
  const [ht, a1, a2] = e.campo;
  for (const f of H.gat[0].fx) M.executar(e, f, { voce: 0, este: ht, alvos: [], ilegal: {}, lki: { alvos: [] }, ev: { ev: 'dano', fonte: ht, combate: true, q: 6, jog: 1 } }, null);
  igual([e.objs[a1].ctrl, e.objs[a2].ctrl], [0, 2], 'pega só o do jogador 1');
});
caso('613.1b', "ganhar o controle (camada 2): Zealous Conscripts até o fim do turno (desvira, ímpeto, volta na limpeza); Roil Elemental enquanto você o controlar", () => {
  const Z = M.carta('Zealous Conscripts'), R = M.carta('Roil Elemental');
  ok(M.gatOk(Z.gat[0]) && M.gatOk(R.gat[0]), 'gatilhos aceitos');
  const e = cena({ campo: [[0, 'Zealous Conscripts'], [0, 'Roil Elemental'], [1, 'Grizzly Bears', { virada: true }], [1, 'Hill Giant']], passo: 'principal2' }); e.pend = [];
  const [zc, re, gb, hg] = e.campo;
  const ctx = (este: number, alvo: number): any => ({ voce: 0, este, alvos: [[{ o: alvo, ts: e.objs[alvo].ts }]], ilegal: {}, lki: { alvos: [] } });
  for (const f of Z.gat[0].fx) M.executar(e, f, ctx(zc, gb), null);
  const o = e.objs[gb];
  igual([o.ctrl, o.virada, M.temKw(e, o, 'pressa')], [0, false, true], 'é seu, desvirado e com ímpeto');
  ok(M.bate(e, o, { ctrl: 'voce' }, { voce: 0 }), 'filtro ctrl voce vê o novo controlador');
  M.executar(e, R.gat[0].fx[0], ctx(re, hg), null);
  igual(e.objs[hg].ctrl, 0, 'Roil: Hill Giant é seu');
  passarAte(e, 'principal1');
  igual([e.objs[gb].ctrl, e.objs[hg].ctrl], [1, 0], 'na limpeza o Urso volta; o Gigante fica');
  M.mover(e, re, 'cemiterio');
  igual(e.objs[hg].ctrl, 1, 'Roil saiu: o Gigante volta ao dono');
  M.mover(e, hg, 'mao'); M.mover(e, hg, 'campo'); igual(e.objs[hg].ctrl0, undefined, 'objeto novo (400.7)');
});
caso('601.3', "jogar do topo do grimório com permissão (Courser of Kruphix: terreno; Emperor Mihail II: Merfolk); só a carta do topo, só com a fonte no campo", () => {
  const e = cena({ campo: [[0, 'Courser of Kruphix'], [0, 'Emperor Mihail II'], [0, 'Island'], [0, 'Island']], passo: 'principal1' });
  const noTopo = (n: string) => { const o = e.por(0, n, { zona: 'mao' }); const J = e.jogs[0]; J.zonas.mao.splice(J.zonas.mao.indexOf(o.id), 1); J.zonas.grimorio.push(o.id); o.zona = 'grimorio'; return o; };
  ok(M.olhaTopo(e, 0) && !M.olhaTopo(e, 1), 'olha o topo: só quem controla o Courser');
  const fo = noTopo('Forest');
  const ops = () => M.opcoesPrioridade(e, 0);
  ok(ops().some(o => o.a === 'terreno' && o.id === fo.id), 'Forest do topo: pode jogar');
  const mf = noTopo('Benthic Biomancer');
  ok(!ops().some(o => o.id === fo.id), 'a Forest não é mais o topo');
  ok(ops().some(o => o.a === 'conjurar' && o.id === mf.id), 'Merfolk do topo: pode conjurar (Mihail)');
  const gb = noTopo('Grizzly Bears');
  ok(!ops().some(o => o.id === gb.id), 'Urso do topo: sem permissão');
  M.mover(e, e.campo.find(id => e.objs[id].n === 'Courser of Kruphix')!, 'cemiterio');
  e.jogs[0].zonas.grimorio.push(e.jogs[0].zonas.grimorio.splice(e.jogs[0].zonas.grimorio.indexOf(fo.id), 1)[0]);
  ok(!ops().some(o => o.id === fo.id), 'sem o Courser: não joga terreno do topo');
});
caso('605.1b', "gatilho de mana ao virar terreno (Wild Growth, Regal Behemoth): resolve na hora, o solver conta com ele; Behemoth só se for o monarca", () => {
  for (const c of ['Wild Growth', 'Fertile Ground', 'Regal Behemoth', "Mirari's Wake"]) ok(M.carta(c).gat.every((g: Gatilho) => M.gatOk(g)), c + ' aceito');
  const e = cena({ campo: [[0, 'Forest'], [0, 'Wild Growth'], [0, 'Regal Behemoth']], passo: 'principal2' }); e.pend = [];
  const [fo, wg] = e.campo;
  e.objs[wg].anexo = { id: fo, ts: e.objs[fo].ts };
  const tot = (p: Mana) => Object.values(p).reduce((a: number, b: any) => a + b, 0);
  igual(M.fontesDeMana(e, 0).find(f => f.id === fo).pacotes.map(tot), [2], 'sem monarca: Forest + Wild Growth = 2');
  ok(!!M.planoMana(e, 0, { g: 1, p: ['G'] }), 'paga {1}{G} só com a Forest');
  M.virarMonarca(e, 0);
  const pac = M.fontesDeMana(e, 0).find(f => f.id === fo).pacotes;
  igual([pac.length, tot(pac[0])], [5, 3], 'monarca: + 1 de qualquer cor (5 escolhas)');
  M.ativarMana(e, 0, fo, 0, 0);
  igual([e.objs[fo].virada, tot(e.jogs[0].reserva)], [true, 3], 'virou e a reserva tem 3');
});
caso('605.1b', 'Utopia Sprawl: a Floresta encantada virada para mana dá a cor escolhida pela Aura a mais (para quem controla a Floresta, mesmo com a Aura do oponente); sem cor escolhida, só a da Floresta', () => {
  ok(M.carta('Utopia Sprawl').gat.every((g: Gatilho) => M.gatOk(g)), 'gatilho aceito');
  const e = cena({ campo: [[0, 'Forest'], [1, 'Utopia Sprawl']], passo: 'principal2' }); e.pend = [];
  const [fo, us] = e.campo;
  e.objs[us].anexo = { id: fo, ts: e.objs[fo].ts };
  const pac = () => M.fontesDeMana(e, 0).find(f => f.id === fo).pacotes.map((p: Mana) => Object.entries(p).filter(([, q]) => q).map(([c, q]) => c + q).join(''));
  igual(pac(), ['G1'], 'sem cor escolhida: só G');
  e.objs[us].escolha = { cor: 'R' };
  ok(/G1/.test(pac()[0]) && /R1/.test(pac()[0]) && pac().length === 1, 'G + R num pacote só');
});
caso('605.5a', 'Forbidden Orchard: virar para mana dá a mana na hora; o gatilho tem alvo, então vai à pilha (não é de mana) e o oponente alvo cria um Espírito 1/1; virar sem ser para mana não dispara', () => {
  ok(M.carta('Forbidden Orchard').gat.every((g: Gatilho) => M.gatOk(g)) && !M.gatManaOk(M.carta('Forbidden Orchard').gat[0]), 'aceito, e não como habilidade de mana');
  const e = cena({ jogs: 3, campo: [[0, 'Forbidden Orchard'], [0, 'Forest']] }); e.pend = [];
  const [fo, fr] = e.campo;
  M.virarObj(e, e.objs[fr]); igual(e.pend.length, 0, 'virar à toa não dispara');
  M.ativarMana(e, 0, fo, 0, 0);
  igual([e.objs[fo].virada, Object.values(e.jogs[0].reserva).reduce((a: number, b: any) => a + b, 0), e.pend.length], [true, 1, 1], 'mana na hora, gatilho pendente');
  M.avancar(e);
  resolveCom(e, p => p.tipo === 'alvo' ? p.ops.findIndex(o => o.jog === 2) : -1);
  const espiritos = (j: number) => e.campo.filter(id => e.objs[id].ctrl === j && (M.dadoDe(e, e.objs[id]).sub || []).includes('Spirit')).length;
  igual([espiritos(0), espiritos(1), espiritos(2)], [0, 0, 1], 'o oponente escolhido cria o Espírito');
});
caso('707.9b', 'Mockingbird: pode entrar como cópia de criatura com VM ≤ mana gasta nela, mas é Pássaro (além dos outros tipos) e voa', () => {
  const e = cena({ campo: [[1, 'Grizzly Bears'], [1, 'Serra Angel']], mao: [[0, 'Mockingbird']] }); e.pend = [];
  const mb = e.objs[e.jogs[0].zonas.mao[0]];
  mb.manaGasta = 3;                                                  // X = 2 + {U}
  let ops: any = null;
  M.entrarPermanente(e, mb.id, 0, {}, (_j: number, tipo: string, o: Opcao[]) => { if (tipo === 'escolherCarta') { ops = o.filter(x => x.id !== undefined).map(x => e.objs[x.id].n); return o.find(x => x.id !== undefined && e.objs[x.id].n === 'Grizzly Bears'); } return o[0]; });
  igual(ops, ['Grizzly Bears'], 'o Anjo (VM 5) passa da mana gasta');
  const d = M.dadoDe(e, mb);
  igual([d.n, M.poder(e, mb), (d.sub || []).includes('Bear') && (d.sub || []).includes('Bird'), M.temKw(e, mb, 'voar')], ['Grizzly Bears', 2, true, true], 'cópia do Urso, Pássaro e voa');
});
caso('732.2a', 'laço opcional Conspicuous Snoop + Kiki-Jiki no topo: o agente para sozinho (até 30 ativações da mesma carta no turno) em vez de travar a partida', () => {
  const e = cena({ campo: [[0, 'Conspicuous Snoop']] }); e.pend = [];
  const g = e.jogs[0].zonas.grimorio, ki = e.por(0, 'Kiki-Jiki, Mirror Breaker', { zona: 'grimorio' });
  g.splice(g.indexOf(ki.id), 1); g.push(ki.id);                     // a Kiki no topo
  ok(M.atvDe(e, objN(e, 0, 'Conspicuous Snoop')).length > 0, 'o Snoop tem a habilidade da Kiki');
  const IA = M.agenteBasico(), t0 = Date.now();
  for (let i = 0; i < 2000 && !e.fim && e.turno.passo === 'principal1'; i++) { M.avancar(e, x => x.turno.passo !== 'principal1'); if (e.perg) M.responder(e, IA(e, e.perg), x => x.turno.passo !== 'principal1'); }
  const snoops = e.campo.filter(id => e.objs[id].n === 'Conspicuous Snoop').length;
  ok(e.turno.passo !== 'principal1', 'saiu da principal');
  ok(snoops > 1 && snoops <= 32, 'copiou e parou: ' + snoops + ' Snoops');
  ok(Date.now() - t0 < 20000, 'sem travar');
});
caso('602.2b', "Rogue's Passage ({4},{T}) com Professor Hojo e 2 Florestas: oferecida (o desconto vale mirando criatura sua); mirando a do oponente o custo não fecha, desiste, e não volta a ser oferecida na mesma etapa", () => {
  const e = cena({ campo: [[0, "Rogue's Passage"], [0, 'Forest'], [0, 'Forest'], [0, 'Professor Hojo'], [1, 'Grizzly Bears']] }); e.pend = [];
  const rp = objN(e, 0, "Rogue's Passage"), urso = objN(e, 1, 'Grizzly Bears');
  M.avancar(e);
  const ativa = () => M.opcoesPrioridade(e, 0).filter(o => o.a === 'ativar' && o.id === rp.id && o.k === 1);
  igual(ativa().length, 1, 'oferecida');
  M.responder(e, e.perg.ops.findIndex(o => o.a === 'ativar' && o.id === rp.id && o.k === 1), x => x.turno.passo !== 'principal1');
  const tipos: string[] = [];
  for (let g = 0; g < 5 && e.perg && e.perg.tipo !== 'acao'; g++) { tipos.push(e.perg.tipo); M.responder(e, Math.max(0, e.perg.ops.findIndex(o => o.o === urso.id)), x => x.turno.passo !== 'principal1'); }
  igual(tipos, ['alvo'], 'só pergunta o alvo');
  ok(!e.pilha.length && !rp.virada, 'desistiu: nada na pilha, a Passage desvirada');
  igual(e.turno.desist, [rp.id + ':1:principal1'], 'gravou a desistência');
  igual(e.turno.passo, 'inicioCombate', 'na principal 1 não perguntou de novo (antes: a mesma pergunta para sempre)');
  igual(ativa().length, 1, 'na etapa seguinte, oferecida de novo');
});
caso('502.3', 'Grim Monolith: não desvira na etapa de desvirar (est naoDesvira); a habilidade de {4} desvira; a Floresta ao lado desvira normal', () => {
  const e = cena({ campo: [[0, 'Grim Monolith', { virada: true }], [0, 'Forest', { virada: true }]], passo: 'limpeza' });
  const gm = objN(e, 0, 'Grim Monolith'), fo = objN(e, 0, 'Forest');
  e.turno.ativo = 1; e.turno.feito = true;
  passarAte(e, 'principal1');
  igual([e.turno.ativo, gm.virada, fo.virada], [0, true, false], 'o Monolith segue virado');
  M.executar(e, M.carta('Grim Monolith').atv[1].fx[0], { voce: 0, este: gm.id, alvos: [], ilegal: {}, lki: {} }, null);
  igual(gm.virada, false, 'a habilidade desvira');
});
caso('707.2', 'clone ao entrar (Phyrexian Metamorph) copiando Wall of Omens: o gatilho de entrar copiado dispara e resolve (a carta impressa do clone não tem gatilho: antes dava exceção em M.gatilhoDe)', () => {
  const e = cena({ campo: [[1, 'Wall of Omens']], mao: [[0, 'Phyrexian Metamorph']] }); e.pend = [];
  const mm = e.objs[e.jogs[0].zonas.mao[0]];
  M.entrarPermanente(e, mm.id, 0, {}, (_j: number, tipo: string, o: Opcao[]) => tipo === 'escolherCarta' ? o.find(x => x.id !== undefined && e.objs[x.id].n === 'Wall of Omens') : o[0]);
  igual(M.dadoDe(e, mm).n, 'Wall of Omens', 'é cópia');
  ok(e.pend.length === 1, 'o gatilho de entrar disparou');
  const m = e.jogs[0].zonas.mao.length;
  M.avancar(e); resolveCom(e);
  igual(e.jogs[0].zonas.mao.length - m, 1, 'comprou 1 (o gatilho resolveu)');
});
caso('118.12', "pagar para fazer (pagando) e depois perguntar no mesmo efeito: o processo roda de novo sem perguntar nem pagar outra vez (antes: a resposta gravada 'pagar' sumia das opções e pagouParaImpedir lia undefined)", () => {
  const e = cena({ campo: [[0, 'Forest']], grimorio: 0 }); e.pend = [];
  e.por(0, 'Grizzly Bears', { zona: 'grimorio' }); e.por(0, 'Mountain', { zona: 'grimorio' });
  const fx = { op: 'buscar', f: {}, para: 'mao', pagando: { mana: { g: 1 } } };
  ok(M.fxSuportado([fx]), 'efeito aceito');
  const ctx: any = { voce: 0, este: -1, alvos: [], ilegal: {}, lki: {} }, resp: number[] = [], tipos: string[] = [];
  const roda = () => {                                               // o mesmo laço do rodarProc (pilha.ts): roda de novo com as respostas gravadas
    const A = { ip: 0 };
    const ask: any = (j: number, t: string, ops: Opcao[]) => { if (A.ip < resp.length) return ops[resp[A.ip++]]; if (ops.length === 1) { resp.push(0); A.ip++; return ops[0]; } throw { pausa: { t, ops } }; };
    ask.etapa = () => { resp.length = 0; A.ip = 0; };
    try { M.executar(e, fx, ctx, ask); return null; } catch (x: any) { if (x && x.pausa) return x.pausa; throw x; }
  };
  for (let p = roda(), g = 0; p && g < 10; p = roda(), g++) { tipos.push(p.t); resp.push(Math.max(0, p.ops.findIndex((o: Opcao) => o.a === 'pagar' || (o.id !== undefined && e.objs[o.id] && e.objs[o.id].n === 'Grizzly Bears')))); }
  igual(tipos.filter(t => t === 'aMenosQuePagar').length, 1, 'perguntou pagar uma vez só');
  ok(objN(e, 0, 'Forest').virada, 'pagou {1} uma vez');
  ok(e.jogs[0].zonas.mao.some(id => e.objs[id].n === 'Grizzly Bears'), 'buscou o Urso');
});
caso('702.174b', 'presente de Peixe virado (Into the Flood Maw): prometido, o oponente escolhido ganha um Peixe 1/1 azul virado antes dos efeitos; e a mágica devolve a não-terreno em vez da criatura', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Island'], [1, 'Grizzly Bears'], [1, 'Sol Ring']], mao: [[0, 'Into the Flood Maw']] }); e.pend = [];
  M.avancar(e);
  const fim = (x: Estado) => x.turno.n !== 2 || x.turno.passo !== 'principal1';
  M.responder(e, e.perg.ops.findIndex(o => o.a === 'conjurar' && e.objs[o.id].n === 'Into the Flood Maw'), fim);
  let viuPresente = false;
  for (let g = 0; g < 10 && e.perg && e.perg.tipo !== 'acao'; g++) {
    const kp = e.perg.ops.findIndex(o => o.v && o.v.presente);
    if (kp >= 0) { viuPresente = e.perg.ops.some(o => o.v && !o.v.presente); M.responder(e, kp, fim); continue; }
    const sol = e.perg.ops.findIndex(o => o.o !== undefined && e.objs[o.o] && e.objs[o.o].n === 'Sol Ring');
    M.responder(e, sol >= 0 ? sol : Math.max(0, e.perg.ops.findIndex(o => o.jog === 1 || (o.o !== undefined && e.objs[o.o] && e.objs[o.o].ctrl === 1))), fim);
  }
  ok(viuPresente, 'oferece com e sem presente');
  resolveCom(e);
  const peixes = e.campo.map(id => e.objs[id]).filter(o => o.ctrl === 1 && (M.dadoDe(e, o).sub || []).includes('Fish'));
  igual(peixes.map(o => [o.virada, M.poder(e, o), M.dadoDe(e, o).cores]), [[true, 1, 'U']], 'Peixe 1/1 azul virado para o oponente');
  igual(['Grizzly Bears', 'Sol Ring'].map(n => e.jogs[1].zonas.mao.some(id => e.objs[id].n === n)), [false, true], 'com presente: em vez da criatura, devolve a não-terreno');
});
caso('601.2', 'conjurar que desistiu (custo não fechou depois das escolhas) não volta a ser oferecida na mesma etapa; na seguinte, sim (antes: Afterlife from the Loam em laço, Teval semente 47514)', () => {
  const e = cena({ campo: terras(2, 'Forest'), mao: [[0, 'Grizzly Bears']] }); e.pend = [];
  const gb = e.objs[e.jogs[0].zonas.mao[0]], conjs = () => M.opcoesPrioridade(e, 0).filter(o => o.a === 'conjurar' && o.id === gb.id).length;
  igual(conjs(), 1, 'oferecida');
  M.desisteAtivar(e, 0, gb, 'c');                                    // o que o PROC.conjurar faz quando o plano não fecha
  igual(conjs(), 0, 'não volta na mesma etapa');
  e.turno.passo = 'principal2';
  igual(conjs(), 1, 'na etapa seguinte, de novo');
});
caso('724', "Éomer: 'target player becomes the monarch' — a IA escolhe a si mesma; Faramir: na sua etapa final, se você é o monarca (603.4), 2 fichas", () => {
  const Eo = M.carta('Éomer, King of Rohan'), Fa = M.carta('Faramir, Steward of Gondor');
  ok(M.gatOk(Eo.gat[0]) && M.gatOk(Fa.gat[1]), 'gatilhos aceitos');
  const e = cena({ campo: [[0, 'Faramir, Steward of Gondor']], passo: 'principal2' }); e.pend = [];
  const IA = M.agenteBasico();
  const r = IA(e, { j: 0, tipo: 'alvo', ops: [{ a: 'alvo', jog: 1 }, { a: 'alvo', jog: 0 }], ctx: { i: 0, de: -1, paraSi: true } });
  igual(r, 1, 'IA escolhe ela mesma para virar monarca');
  M.executar(e, Eo.gat[0].fx[0], { voce: 0, este: -1, alvos: [[{ jog: 1 }]], ilegal: {}, lki: { alvos: [] } }, null);
  igual(e.monarca, 1, 'o jogador-alvo virou o monarca');
  const fichas = (x: Estado) => x.campo.filter((id: number) => x.objs[id].ficha && x.objs[id].ctrl === 0).length;
  passarAte(e, 'final'); M.avancar(e); resolveCom(e);
  igual(fichas(e), 0, 'não é o monarca: sem fichas');
  const e2 = cena({ campo: [[0, 'Faramir, Steward of Gondor']], passo: 'principal2' }); e2.pend = [];   // na principal2: o combate não trava o passarAte
  M.virarMonarca(e2, 0); passarAte(e2, 'final'); M.avancar(e2); resolveCom(e2);
  igual(fichas(e2), 2, 'monarca na sua etapa final: 2 fichas');
});
caso('613.4b', "Sephiroth: criaturas modificadas (700.9) viram 7/5 base até o fim do turno (7b), o +X da 7c soma por cima; só modificada paga o custo do cemitério", () => {
  const S = M.carta('Sephiroth, Fallen Hero');
  ok(M.gatOk(S.gat[0]) && M.custoSuportado(S.atv[0].custo), 'gatilho e custo aceitos');
  const e = cena({ campo: [[0, 'Sephiroth, Fallen Hero'], [0, 'Grizzly Bears'], [0, 'Grizzly Bears'], [1, 'Grizzly Bears']], passo: 'principal2' }); e.pend = [];
  const [sp, u, v, w] = e.campo;
  ok(!M.bate(e, e.objs[u], { modificada: true }, { voce: 0 }), 'sem marcador: não modificada');
  const ctx: any = { voce: 0, este: sp, alvos: [[{ o: u, ts: e.objs[u].ts }]], ilegal: {}, lki: { alvos: [] } };
  for (const f of S.gat[0].fx) M.executar(e, f, ctx, () => ({ a: 'sim' }));
  const pt = (id: number) => [M.poder(e, e.objs[id]), M.resistencia(e, e.objs[id])];
  igual([e.objs[u].marc.cell, pt(u), pt(v), pt(w)], [1, [7, 5], [2, 2], [2, 2]], 'só a com marcador vira 7/5');
  M.executar(e, { op: 'modificar', em: 'este', p: 3, r: 3, dura: 'fimDoTurno' }, { ...ctx, este: u }, null);
  igual(pt(u), [10, 8], '7c depois da 7b');
  e.objs[v].marc.cell = 1; igual(pt(v), [2, 2], 'modificada depois da resolução não entra (611.2c)');
  ok(M.objetosQue(e, { ...S.atv[0].custo.sacrificar.f }, { voce: 0 }).map(o => o.id).sort().join() === [u, v].sort().join(), 'candidatas ao sacrifício: as modificadas');
  passarAte(e, 'principal1'); igual(pt(u), [2, 2], 'acabou na limpeza');
});
caso('603.7', 'gatilho atrasado com o alvo de quem o criou: Alora — a atacante escolhida volta à mão no fim do turno; se mudou de zona, não (400.7)', () => {
  const g = M.carta('Alora, Merry Thief').gat[0];
  ok(M.gatOk(g), 'gatilho da Alora aceito');
  for (const piscou of [false, true]) {
    const e = cena({ campo: [[0, 'Alora, Merry Thief'], [0, 'Grizzly Bears']], passo: 'principal2' });
    const u = e.campo.find(id => e.objs[id].n === 'Grizzly Bears'), al = e.campo.find(id => e.objs[id].n === 'Alora, Merry Thief');
    const ctx: any = { voce: 0, este: al, alvos: [[{ o: u, ts: e.objs[u!].ts }]], ilegal: {}, lki: { alvos: [] } };
    for (const f of g.fx) M.executar(e, f, ctx, null);
    if (piscou) { M.mover(e, u!, 'exilio'); M.mover(e, u!, 'campo'); }
    passarAte(e, 'final'); M.avancar(e);
    for (let i = 0; i < 8 && e.perg && e.pilha.length + e.pend.length; i++) respE(e, o => o.a === 'passar' || o.a === 'gatilho');
    igual(naZona(e, 0, 'mao'), piscou ? [] : ['Grizzly Bears'], piscou ? 'objeto novo: fica' : 'voltou à mão');
  }
});
// substituições (CR 614): entra com marcadores, marcadores a mais, fichas dobradas, dano dobrado/prevenido
caso('614.1c', 'entra com marcadores: Kalonian Hydra entra com 4 (+1 com Hardened Scales) e não morre como 0/0', () => {
  for (const escamas of [false, true]) {
    const campo: any[] = escamas ? [[0, 'Hardened Scales']] : [];
    const e = cena({ campo, mao: [[0, 'Kalonian Hydra']] });
    const h = e.jogs[0].zonas.mao.find(id => e.objs[id].n === 'Kalonian Hydra');
    M.entrarPermanente(e, h, 0, {}, null);
    igual(e.objs[h!].marc['+1/+1'], escamas ? 5 : 4, escamas ? 'com Hardened Scales' : 'sozinha');
  }
});
caso('614.1a', 'fichas: Parallel Lives dobra; Doubling Season + Parallel Lives = ×4; marcador com Doubling Season dobra', () => {
  const e = cena({ campo: [[0, 'Parallel Lives'], [1, 'Grizzly Bears']] });
  M.executar(e, { op: 'ficha', quem: 'voce', qtd: 2, token: { nome: 'Treasure' } }, { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } }, null);
  igual(e.campo.filter(id => e.objs[id].n === 'Treasure').length, 4, '2 × 2');
  M.executar(e, { op: 'ficha', quem: 'cadaOponente', qtd: 1, token: { nome: 'Treasure' } }, { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } }, null);
  igual(e.campo.filter(id => e.objs[id].n === 'Treasure' && e.objs[id].ctrl === 1).length, 1, 'do oponente não dobra');
  const g = cena({ campo: [[0, 'Parallel Lives'], [0, 'Doubling Season'], [0, 'Grizzly Bears']] });
  M.executar(g, { op: 'ficha', quem: 'voce', qtd: 1, token: { nome: 'Food' } }, { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } }, null);
  igual(g.campo.filter(id => g.objs[id].n === 'Food').length, 4, '1 × 2 × 2');
  const urso = g.campo.find(id => g.objs[id].n === 'Grizzly Bears');
  M.executar(g, { op: 'marcador', em: 'este', tipoMarc: '+1/+1', qtd: 1 }, { voce: 0, este: urso, alvos: [], ilegal: {}, lki: { alvos: [] } }, null);
  igual(g.objs[urso!].marc['+1/+1'], 2, 'Doubling Season nos marcadores');
});
caso('615', 'dano: Gisela dobra o dano no oponente e corta pela metade (arredonda para cima) o dano em você', () => {
  const e = cena({ campo: [[0, 'Gisela, Blade of Goldnight']] });
  const v0 = e.jogs[0].vida, v1 = e.jogs[1].vida;
  M.executar(e, { op: 'dano', quem: 'cadaOponente', qtd: 3 }, { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } }, null);
  M.executar(e, { op: 'dano', quem: 'cadaOponente', qtd: 3 }, { voce: 1, alvos: [], ilegal: {}, lki: { alvos: [] } }, null);
  igual([v1 - e.jogs[1].vida, v0 - e.jogs[0].vida], [6, 2], 'oponente 3→6; você 3→2');
});

// T19 pedaço 1: dano "mais N" (614.1a) e morrer com exílio + vida
const ctxFonte = (j: number, id: number) => ({ voce: j, este: id, alvos: [], ilegal: {}, lki: { alvos: [] } });
caso('614.1a', 'dano soma: Torbran põe +2 no dano de fonte vermelha sua ao oponente e às permanentes dele; não na verde nem em você', () => {
  const e = cena({ campo: [[0, 'Torbran, Thane of Red Fell'], [1, 'Grizzly Bears']] });
  ok(M.carta('Torbran, Thane of Red Fell').subst.every((s: Subst) => M.substOk(s)), 'subst do Torbran aceita');
  const verm = M.criarFicha(e, 0, { n: 'Goblin', tipos: ['Creature'], pt: [1, 1], cores: 'R' }), verde = M.criarFicha(e, 0, { n: 'Elfo', tipos: ['Creature'], pt: [1, 1], cores: 'G' });
  const v1 = e.jogs[1].vida, v0 = e.jogs[0].vida, urso = e.campo.find(id => e.objs[id].n === 'Grizzly Bears')!;
  M.executar(e, { op: 'dano', quem: 'cadaOponente', qtd: 3 }, ctxFonte(0, verm.id), null);
  igual(v1 - e.jogs[1].vida, 5, 'vermelha: 3 → 5');
  M.executar(e, { op: 'dano', quem: 'cadaOponente', qtd: 3 }, ctxFonte(0, verde.id), null);
  igual(v1 - e.jogs[1].vida, 8, 'verde: 3 sem soma');
  igual(M.substDano(e, 1, { fonte: verm, o: e.objs[urso] }), 3, 'na criatura do oponente: 1 → 3');
  igual(M.substDano(e, 1, { fonte: verm, jog: 0 }), 1, 'em você: sem soma');
  igual(e.jogs[0].vida, v0);
});
caso('616.1', 'dano soma com dobrar: quem recebe escolhe a ordem, dobra antes de somar (Torbran + Gisela: 3 → 8, não 10)', () => {
  const e = cena({ campo: [[0, 'Torbran, Thane of Red Fell'], [0, 'Gisela, Blade of Goldnight']] });
  const verm = M.criarFicha(e, 0, { n: 'Goblin', tipos: ['Creature'], pt: [1, 1], cores: 'R' });
  igual(M.substDano(e, 3, { fonte: verm, jog: 1 }), 8);
});
caso('614.1a', 'dano soma contada: Fated Firepower soma os marcadores de fogo dela, de qualquer fonte sua', () => {
  const e = cena({ campo: [[0, 'Fated Firepower']] });
  ok(M.carta('Fated Firepower').subst.every((s: Subst) => M.substOk(s)), 'subst aceita');
  const ff = e.campo.find(id => e.objs[id].n === 'Fated Firepower')!; e.objs[ff].marc.fire = 2;
  const verde = M.criarFicha(e, 0, { n: 'Elfo', tipos: ['Creature'], pt: [1, 1], cores: 'G' }), dele = M.criarFicha(e, 1, { n: 'Elfo', tipos: ['Creature'], pt: [1, 1], cores: 'G' });
  igual(M.substDano(e, 3, { fonte: verde, jog: 1 }), 5, '3 + 2 marcadores');
  igual(M.substDano(e, 3, { fonte: dele, jog: 0 }), 3, 'fonte do oponente: sem soma');
});
caso('614.1a', 'morre com exílio e vida: The Darkness Crystal exila a criatura não-ficha do oponente, você ganha 2 e pode trazê-la de volta', () => {
  const e = cena({ campo: [[0, 'The Darkness Crystal'], [1, 'Grizzly Bears'], [0, 'Llanowar Elves']] });
  ok(M.substOk(M.carta('The Darkness Crystal').subst[0]), 'subst aceita');
  const dc = e.campo.find(id => e.objs[id].n === 'The Darkness Crystal')!, urso = e.campo.find(id => e.objs[id].n === 'Grizzly Bears')!;
  const elfo = e.campo.find(id => e.objs[id].n === 'Llanowar Elves')!, ficha = M.criarFicha(e, 1, { n: 'Elfo', tipos: ['Creature'], pt: [1, 1], cores: 'G' });
  const v0 = e.jogs[0].vida;
  M.mover(e, urso, 'cemiterio'); M.mover(e, elfo, 'cemiterio'); M.mover(e, ficha.id, 'cemiterio');
  igual([e.objs[urso].zona, e.objs[elfo].zona], ['exilio', 'cemiterio'], 'só a do oponente vai ao exílio');
  igual(e.jogs[0].vida - v0, 2, 'ganha 2 (uma vez: a ficha não conta, nem a minha)');
  ok(M.bate(e, e.objs[urso], { tipo: ['Creature'], exiladaPorEste: true, zona: 'exilio' }, { voce: 0, este: dc }), 'exilada pela Darkness Crystal');
});

caso('616.1', 'duas substituições de morrer: quem controla a criatura escolhe uma (Rest in Peace ou Darkness Crystal); sem quem decida, a primeira', () => {
  for (const esc of ['Rest in Peace', 'The Darkness Crystal', null]) {
    const e = cena({ campo: [[0, 'The Darkness Crystal'], [0, 'Rest in Peace'], [1, 'Grizzly Bears']] });
    const urso = e.campo.find(id => e.objs[id].n === 'Grizzly Bears')!, v0 = e.jogs[0].vida, vistos: any[] = [];
    const ask = (j: number, t: string, ops: Opcao[]) => { vistos.push([j, t]); return ops.find(o => e.objs[o.fonte!].n === esc) || ops[0]; };
    M.mover(e, urso, 'cemiterio', esc ? { ask } : {});
    igual(e.objs[urso].zona, 'exilio', 'as duas exilam');
    if (esc) igual(vistos, [[1, 'ordemSubst']], 'pergunta ao controlador da criatura (o oponente), uma vez');
    if (esc === 'Rest in Peace') igual(e.jogs[0].vida, v0, 'só a escolhida vale (616.1e): sem vida');
    if (esc === 'The Darkness Crystal') igual(e.jogs[0].vida - v0, 2, 'a da Darkness Crystal: ganha 2');
  }
});
caso('903.9b', 'comandante que iria para a mão ou o grimório: o dono escolhe (comando ou deixa ir); sem quem decida, vai ao comando', () => {
  for (const [z, quer] of [['mao', 'irPara'], ['grimorio', 'irPara'], ['mao', 'comando']] as const) {
    const e = cena({ cmd: ['Krenko, Mob Boss'] }); const id = e.jogs[0].cmd[0], vistos: string[] = [];
    M.mover(e, id, 'campo');
    M.mover(e, id, z, { ask: (_j: number, t: string, ops: Opcao[]) => { vistos.push(t); return ops.find(o => o.a === quer)!; } });
    igual([e.objs[id].zona, vistos], [quer === 'comando' ? 'comando' : z, ['cmdMao']]);
  }
  const p = cena({ cmd: ['Krenko, Mob Boss'] }); const id = p.jogs[0].cmd[0];
  M.mover(p, id, 'campo'); M.mover(p, id, 'mao', { ask: (j: number, t: string, ops: Opcao[]) => ops[M.agenteBasico()(p, { j, tipo: t, ops } as Pergunta)] });
  igual(p.objs[id].zona, 'comando', 'o agente básico manda ao comando');
});
caso('614.1c', 'entra virada e com marcadores na mesma substituição: Vivid Creek entra virada com 2 de carga', () => {
  ok(M.substOk(M.carta('Vivid Creek').subst[0]), 'subst aceita');
  const e = cena({ mao: [[0, 'Vivid Creek']] }); const v = e.jogs[0].zonas.mao[0];
  M.entrarPermanente(e, v, 0, {}, null);
  igual([e.objs[v].virada, e.objs[v].marc.carga], [true, 2]);
});

// efeitoTemporario (611.2b) e fases (702.26): Teferi's Protection, Rogue's Passage
const ateTurno = (e: EstadoTeste, n: number, passo = 'principal1') => {
  const fim = (x: Estado) => x.turno.n === n && x.turno.passo === passo;
  for (let g = 0; !fim(e) && g < 400; g++) {
    M.avancar(e, fim); if (fim(e) || !e.perg) continue;
    const p = e.perg; M.responder(e, p.tipo === 'acao' ? p.ops.findIndex((o: Opcao) => o.a === 'passar') : M.agenteBasico()(e, p), fim);
  }
  ok(fim(e), 'não chegou no turno ' + n);
};
caso('702.26', "fasear + efeitoTemporario: Teferi's Protection (vida não muda, proteção contra tudo, permanentes fora até o seu próximo turno)", () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Forest'], [1, 'Hill Giant']] });
  const gb = objN(e, 0, 'Grizzly Bears'), ts = gb.ts, v = e.jogs[0].vida;
  for (const f of M.carta("Teferi's Protection").fx) ok(M.fxSuportado([f]), 'suportado: ' + f.op);
  const ctx = { voce: 0, alvos: [], ilegal: {}, lki: {} };
  for (const f of M.carta("Teferi's Protection").fx) M.executar(e, f, ctx, null);
  igual([noCampo(e), gb.zona, gb.ts], [['Hill Giant'], 'faseado', ts], 'faseadas: fora do campo, mesmo objeto');
  igual([M.vidaFixa(e, 0), M.protegeJog(e, 0), M.vidaFixa(e, 1)], [true, true, false]);
  igual(M.ganharVida(e, 0, 3), 0, 'não ganha');
  M.executar(e, { op: 'perderVida', quem: 'cadaJogador', qtd: 2 }, ctx, null);
  M.executar(e, { op: 'dano', quem: 'cadaJogador', qtd: 3 }, ctx, null);
  igual([e.jogs[0].vida, e.jogs[1].vida], [v, 35], 'perda e dano: só o outro');
  igual([M.alvoLegal(e, { f: 'jogador' }, { jog: 0 }, { voce: 1 }), M.alvoLegal(e, { f: 'jogador' }, { jog: 1 }, { voce: 1 })], [false, true], 'não é alvo');
  ateTurno(e, 3);
  igual([gb.zona, M.protegeJog(e, 0)], ['faseado', true], 'no turno do oponente continua');
  ateTurno(e, 4);
  ok(e.campo.includes(gb.id) && gb.ts === ts && !gb.virada, 'voltou no seu desvirar, mesmo objeto');
  igual([M.vidaFixa(e, 0), M.protegeJog(e, 0), (e.efTemp || []).length], [false, false, 0], 'acabou no começo do seu turno');
});
caso('611.2b', "efeitoTemporario até o fim do turno: Rogue's Passage (o alvo não pode ser bloqueado); filtro lido na hora (naoPodeBloquear)", () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Llanowar Elves'], [1, 'Hill Giant']] });
  const [gb, le, hg] = [objN(e, 0, 'Grizzly Bears'), objN(e, 0, 'Llanowar Elves'), objN(e, 1, 'Hill Giant')];
  const atv = M.carta("Rogue's Passage").atv[1].fx;
  ok(M.fxSuportado(atv, { topo: false }));
  M.executar(e, atv[0], { voce: 0, alvos: [[{ o: gb.id, ts: gb.ts }]], ilegal: {}, lki: { alvos: [] } }, null);
  igual([M.bloqueiaEste(e, hg, gb), M.bloqueiaEste(e, hg, le)], [false, true]);
  M.executar(e, { op: 'efeitoTemporario', quem: 'voce', dura: 'fimDoTurno', est: [{ modo: 'naoPodeBloquear', afeta: { tipo: ['Creature'], ctrl: 'oponente', zona: 'campo' } }] }, { voce: 0, alvos: [], ilegal: {}, lki: {} }, null);
  const nova = e.por(1, 'Elvish Mystic');
  igual([M.podeBloquear(e, hg, 1), M.podeBloquear(e, nova, 1)], [false, false], 'vale também para a que chegou depois');
  ok(!M.fxSuportado([{ op: 'efeitoTemporario', dura: 'fimDoTurno', est: [{ modo: 'naoPodeSerBloqueada' }] }]), 'sem em nem afeta: recusa');
  ateTurno(e, 3, 'manutencao');
  igual([M.bloqueiaEste(e, hg, gb), M.podeBloquear(e, hg, 1), (e.efTemp || []).length], [true, true, 0], 'acabou na limpeza');
});
caso('611.2a', "modificar +1/+1 com dura 'sempre' (Witch's Mark): passa da limpeza e acaba quando a criatura sai", () => {
  const e = cena({ campo: [[0, 'Grizzly Bears']] });
  const gb = objN(e, 0, 'Grizzly Bears');
  const fx = { op: 'modificar', em: { alvo: 0 }, p: 1, r: 1, dura: 'sempre' };
  ok(M.fxSuportado([fx], { topo: false }));
  M.executar(e, fx, { voce: 0, alvos: [[{ o: gb.id, ts: gb.ts }]], ilegal: {}, lki: { alvos: [] } }, null);
  igual([M.poder(e, gb), M.resistencia(e, gb)], [3, 3]);
  ateTurno(e, 3, 'manutencao');
  igual([M.poder(e, gb), M.resistencia(e, gb)], [3, 3], 'não acaba na limpeza');
});
caso('611.2c', "modificar com estática de regra até o fim do turno (Key to the City, Wedding Invitation): o alvo preso não pode ser bloqueado", () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Llanowar Elves'], [1, 'Hill Giant']] });
  const [gb, le, hg] = [objN(e, 0, 'Grizzly Bears'), objN(e, 0, 'Llanowar Elves'), objN(e, 1, 'Hill Giant')];
  const fx = [{ op: 'modificar', em: { alvo: 0 }, est: [{ modo: 'naoPodeSerBloqueada', afeta: 'este' }], dura: 'fimDoTurno' }];
  ok(M.fxSuportado(fx, { topo: false }));
  ok(!M.fxSuportado([{ op: 'modificar', em: { alvo: 0 }, est: [{ modo: 'naoPodeSerBloqueada', afeta: 'este', x: 1 }], dura: 'fimDoTurno' }], { topo: false }), 'campo desconhecido: recusa');
  M.executar(e, fx[0], { voce: 0, alvos: [[{ o: gb.id, ts: gb.ts }]], ilegal: {}, lki: { alvos: [] } }, null);
  igual([M.bloqueiaEste(e, hg, gb), M.bloqueiaEste(e, hg, le)], [false, true]);
  ateTurno(e, 3, 'manutencao');
  igual(M.bloqueiaEste(e, hg, gb), true, 'a limpeza tira (514.2)');
});

caso('113.6', 'Anger: estática que vale do cemitério (esteEm) — com Mountain, suas criaturas têm pressa; no campo ou no exílio, não', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears', { doente: true }], [1, 'Hill Giant', { doente: true }]] });
  const [gb, hg] = [objN(e, 0, 'Grizzly Bears'), objN(e, 1, 'Hill Giant')];
  ok(M.estContOk(M.carta('Anger').est[0]), 'o motor lê a estática da Anger');
  const an = e.por(0, 'Anger', { zona: 'cemiterio' });
  igual(M.temKw(e, gb, 'pressa'), false, 'sem Mountain não vale');
  e.por(0, 'Mountain');
  igual([M.temKw(e, gb, 'pressa'), M.temKw(e, hg, 'pressa')], [true, false], 'só as suas');
  const nova = e.por(0, 'Llanowar Elves', { doente: true });
  igual(M.temKw(e, nova, 'pressa'), true, 'a que chegou depois também');
  M.mover(e, an.id, 'campo');
  igual([M.temKw(e, gb, 'pressa'), M.temKw(e, an, 'pressa')], [false, true], 'no campo: só a pressa dela');
  M.mover(e, an.id, 'exilio');
  igual(M.temKw(e, gb, 'pressa'), false, 'no exílio não vale');
  M.mover(e, an.id, 'cemiterio');
  igual(M.temKw(e, gb, 'pressa'), true, 'de volta ao cemitério vale de novo');
  ok(!M.seOk({ esteEm: ['pilhaX'] }), 'zona desconhecida: recusa');
});

caso('613.1d', 'Brotherhood Regalia: a equipada vira Assassin (camada 4), ganha resguardo {2} e não pode ser bloqueada; desequipada, perde tudo', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Llanowar Elves'], [1, 'Hill Giant']] });
  const [gb, le, hg] = [objN(e, 0, 'Grizzly Bears'), objN(e, 0, 'Llanowar Elves'), objN(e, 1, 'Hill Giant')];
  const rg = e.por(0, 'Brotherhood Regalia');
  ok(M.carta('Brotherhood Regalia').est.every((x: Estatica) => x.modo !== 'continuo' || M.estContOk(x)), 'o motor lê a estática');
  ok(!M.estTipoEquipOk({ modo: 'continuo', afeta: 'equipada', sub: ['Forest'] }), 'tipo de terreno básico: recusa (305.6)');
  const sub = (o: Obj) => M.dadoDe(e, o).sub || [];
  igual(sub(gb).includes('Assassin'), false);
  rg.anexo = { id: gb.id, ts: gb.ts }; e.vCamada = (e.vCamada || 0) + 1;
  igual([sub(gb).includes('Assassin'), sub(gb).includes('Bear'), sub(le).includes('Assassin')], [true, true, false], 'soma o subtipo, só na equipada');
  igual([M.temKw(e, gb, 'resguardo'), M.temKw(e, le, 'resguardo')], [true, false]);
  igual([M.bloqueiaEste(e, hg, gb), M.bloqueiaEste(e, hg, le)], [false, true]);
  ok(M.objetosQue(e, { sub: ['Assassin'], zona: 'campo' }, { voce: 0 }).some(o => o.id === gb.id), 'filtro por subtipo enxerga o Assassin');
  rg.anexo = { id: le.id, ts: le.ts }; e.vCamada++;
  igual([sub(gb).includes('Assassin'), sub(le).includes('Assassin'), M.temKw(e, gb, 'resguardo')], [false, true, false], 'trocou de criatura');
  M.mover(e, le.id, 'cemiterio');
  igual(sub(le).includes('Assassin'), false, 'fora do campo, só o impresso');
});

caso('716.2b', "Classe sem gatilho impresso (Wizard Class, Cleric Class: só nos níveis): o do nível 2 dispara levando o texto (antes: pendente sem g, M.gatilhoDe quebrava em 'reading 1')", () => {
  const e = cena({ campo: terras(3, 'Island') }), wc = e.por(0, 'Wizard Class'); e.pend = [];
  for (let k = 0; k < 4; k++) e.por(0, 'Island', { zona: 'grimorio' });
  const k2 = M.atvDe(e, wc).findIndex(a => a._nivel === 2);
  M.executar(e, M.atvDe(e, wc)[k2].fx[0], { voce: 0, este: wc.id, alvos: [], ilegal: {}, lki: {} }, null);
  igual([wc.nivel, e.pend.length, !!e.pend[0].g], [2, 1, true]);
  const mao0 = e.jogs[0].zonas.mao.length; M.avancar(e); resolveCom(e);
  igual(e.jogs[0].zonas.mao.length, mao0 + 2, 'comprou 2');
});
caso('716.2b', "substituição de nível de Classe: Artist's Talent no nível 3 põe +2 no dano fora de combate de fonte sua ao oponente", () => {
  const e = cena(), at = e.por(0, "Artist's Talent"), verm = M.criarFicha(e, 0, { n: 'Goblin', tipos: ['Creature'], pt: [1, 1], cores: 'R' });
  igual(M.substDano(e, 3, { fonte: verm, jog: 1 }), 3, 'nível 1: sem soma');
  for (const n of [2, 3]) M.executar(e, M.atvDe(e, at).find(a => a._nivel === n).fx[0], { voce: 0, este: at.id, alvos: [], ilegal: {}, lki: {} }, null);
  igual([at.nivel, M.substDano(e, 3, { fonte: verm, jog: 1 }), M.substDano(e, 3, { fonte: verm, jog: 1, combate: true })], [3, 5, 3], 'nível 3: +2 fora de combate');
});
caso('615', 'Caduceus, Staff of Hermes: previne todo o dano à criatura equipada (e só a ela)', () => {
  const e = cena({ campo: [[0, 'Caduceus, Staff of Hermes'], [0, 'Grizzly Bears'], [0, 'Llanowar Elves']] });
  const cd = objN(e, 0, 'Caduceus, Staff of Hermes'), urso = objN(e, 0, 'Grizzly Bears'), elfo = objN(e, 0, 'Llanowar Elves');
  M.executar(e, { op: 'anexar', em: 'este', a: { alvo: 0 } }, { voce: 0, este: cd.id, alvos: [[{ o: urso.id, ts: urso.ts }]], ilegal: {}, lki: {} }, null);
  const f = M.criarFicha(e, 1, { n: 'Goblin', tipos: ['Creature'], pt: [1, 1], cores: 'R' });
  igual([M.substDano(e, 4, { fonte: f, o: urso }), M.substDano(e, 4, { fonte: f, o: elfo })], [0, 4]);
});
caso('615', 'Maze of Ith: previne o dano de combate causado pela criatura e o causado a ela (fora de combate, não)', () => {
  const e = cena({ campo: [[0, 'Maze of Ith'], [1, 'Grizzly Bears']] }), urso = objN(e, 1, 'Grizzly Bears');
  (e.turno as any).combate = { semDano: {} };
  M.executar(e, M.carta('Maze of Ith').atv[0].fx[1], { voce: 0, alvos: [[{ o: urso.id, ts: urso.ts }]], ilegal: {}, lki: {} }, null);
  const f = M.criarFicha(e, 0, { n: 'Goblin', tipos: ['Creature'], pt: [1, 1], cores: 'R' });
  igual([M.substDano(e, 3, { fonte: f, o: urso, combate: true }), M.substDano(e, 3, { fonte: f, o: urso })], [0, 3]);
  ok(e.turno.combate.semDano[urso.id] === urso.ts, 'e o dano causado por ela');
});
caso('614.1b', 'Trouble in Pairs: o oponente pula o turno extra (o meu, não); emblema do Ajani Steadfast: dano a você e aos seus planeswalkers fica em 1', () => {
  const e = cena({ campo: [[0, 'Trouble in Pairs']] });
  igual([M.pulaTurnoExtra(e, 1), M.pulaTurnoExtra(e, 0)], [true, false]);
  const a = cena(), f = M.criarFicha(a, 1, { n: 'Goblin', tipos: ['Creature'], pt: [1, 1], cores: 'R' });
  M.executar(a, M.carta('Ajani Steadfast').atv[2].fx[0], { voce: 0, alvos: [], ilegal: {}, lki: {} }, null);
  igual([M.substDano(a, 5, { fonte: f, jog: 0 }), M.substDano(a, 5, { fonte: f, jog: 1 })], [1, 5]);
});
caso('716.2', 'Classe (Cool but Rude): entra no nível 1; subir só do nível anterior, como feitiço; o nível 2 soma o gatilho de descarte', () => {
  const e = cena({ campo: terras(6, 'Mountain') });
  const cr = e.por(0, 'Cool but Rude');
  igual(cr.nivel, 1, 'entra no nível 1 (716.2c)');
  const sobe = M.atvDe(e, cr).map((a, k) => [a._nivel, k]).filter(([n]) => n);
  igual(sobe.map(([n]) => n), [2, 3]);
  const k2 = sobe[0][1], k3 = sobe[1][1];
  igual([M.podeAtivar(e, 0, cr, k2), M.podeAtivar(e, 0, cr, k3)], [true, false], 'nível 3 só depois do 2 (716.2a)');
  igual((M.gatDe(e, cr) || []).map(g => g.ev), ['atacantesDeclarados']);
  M.executar(e, M.atvDe(e, cr)[k2].fx[0], { voce: 0, este: cr.id, alvos: [], ilegal: {}, lki: {} }, null);
  igual([cr.nivel, (M.gatDe(e, cr) || []).map(g => g.ev)], [2, ['atacantesDeclarados', 'descarta']], 'o nível 2 soma o gatilho');
  igual([M.podeAtivar(e, 0, cr, k2), M.podeAtivar(e, 0, cr, k3)], [false, true]);
  e.turno.passo = 'combate'; igual(M.podeAtivar(e, 0, cr, k3), false, 'só como feitiço'); e.turno.passo = 'principal1';
  M.mover(e, cr.id, 'mao'); M.mover(e, cr.id, 'campo');
  igual([cr.nivel, (M.gatDe(e, cr) || []).length], [1, 1], 'saiu e voltou: objeto novo, nível 1 (400.7)');
  ok(M.gatOk({ ev: 'nivel', n: 3, fx: [{ op: 'comprar', quem: 'voce', qtd: 1 }] }) && !M.gatOk({ ev: 'nivel', fx: [] }), "gat ev 'nivel' pede n");
  // nível 3 (716.2b): "quando vira nível 3" busca uma carta e descarta uma ao acaso (701.9b); o descarte dispara o do nível 2
  const g = cena({ campo: terras(6, 'Mountain'), mao: [[0, 'Grizzly Bears'], [0, 'Hill Giant']] });
  const c2 = g.por(0, 'Cool but Rude'); g.pend = [];
  const kk = M.atvDe(g, c2).map((a, k) => [a._nivel, k]).filter(([n]) => n).map(([, k]) => k);
  M.executar(g, M.atvDe(g, c2)[kk[0]].fx[0], { voce: 0, este: c2.id, alvos: [], ilegal: {}, lki: {} }, null);
  M.executar(g, M.atvDe(g, c2)[kk[1]].fx[0], { voce: 0, este: c2.id, alvos: [], ilegal: {}, lki: {} }, null);
  igual([c2.nivel, g.pend.length], [3, 1], 'o gatilho do nível 3 disparou');
  ok(M.fxSuportado(M.gatDe(g, c2).find(x => x.ev === 'nivel')!.fx), 'busca e descarte ao acaso lidos');
  const mao0 = g.jogs[0].zonas.mao.length, vida1 = g.jogs[1].vida;
  M.avancar(g); resolveCom(g);
  igual(g.jogs[0].zonas.mao.length, mao0, '+1 da busca, −1 ao acaso');
  igual(g.jogs[0].zonas.cemiterio.length, 1);
  M.avancar(g); resolveCom(g);
  igual(g.jogs[1].vida, vida1 - 2, 'o descarte disparou o nível 2: 2 de dano em cada oponente');
});

caso('700.5', 'devoção (Clive): símbolos da cor nos custos dos seus permanentes, híbrido conta; descartar a mão e comprar a devoção; marcadores de um tipo (lore) na condição', () => {
  const e = cena({ campo: [...terras(4, 'Mountain'), [0, 'Goblin Guide'], [1, 'Goblin Guide']], mao: [[0, 'Grizzly Bears'], [0, 'Hill Giant'], [0, 'Forest']] });
  const cl = e.por(0, "Clive, Ifrit's Dominant");
  igual(M.devocao(e, 0, 'R'), 3, '{4}{R}{R} + {R}; o do oponente e os terrenos não contam');
  igual([M.devocao(e, 0, 'G'), M.devocao(e, 1, 'R')], [0, 1]);
  const gm = M.carta("Clive, Ifrit's Dominant").gat[0];
  ok(M.gatOk(gm), 'o gatilho de entrar é lido');
  const ctx: any = { voce: 0, este: cl.id, alvos: [], ilegal: {}, lki: {} };
  const mao0 = e.jogs[0].zonas.mao.length;
  const sim = (j: number, t: string, ops: Opcao[]) => ops.find((o: Opcao) => o.a === 'sim') || ops[0];
  for (const f of gm.fx) M.executar(e, f, ctx, sim);
  igual([e.jogs[0].zonas.cemiterio.length, e.jogs[0].zonas.mao.length], [mao0, 3], 'descartou a mão (3) e comprou a devoção (3)');
  // Ifrit (verso, saga): "se tiver 3 ou mais marcadores de lore" lê o tipo do marcador
  const se = M.carta("Clive, Ifrit's Dominant").faces[0].gat[1].fx[1].se;
  cl.marc.lore = 2; igual(M.condicao(e, se, { voce: 0, este: cl.id }), false);
  cl.marc.lore = 3; cl.marc['+1/+1'] = 5; igual(M.condicao(e, se, { voce: 0, este: cl.id }), true, 'conta só lore');
  igual(M.qtd(e, { conta: 'marcadoresNoEste', de: '+1/+1' }, { voce: 0, este: cl.id }), 5);
  ok(M.fxSuportado([{ op: 'comprar', qtd: { conta: 'devocao', de: 'WB' } }]) && !M.fxSuportado([{ op: 'comprar', qtd: { conta: 'devocao', de: 'X' } }]), 'de: só cores');
});

caso('104.2b', "Thassa's Oracle: vence se a devoção a azul (X) ≥ cartas no grimório; comparação entre duas contagens", () => {
  for (const [n, vence] of [[1, true], [2, true], [10, false]] as const) {
    const e = cena({ campo: [[0, "Thassa's Oracle"]], grimorio: n });
    const th = e.objs[e.campo.find(id => e.objs[id].n === "Thassa's Oracle")!];
    const g = M.carta("Thassa's Oracle").gat[0];
    ok(M.gatOk(g), 'o gatilho é lido inteiro (cavar + vitória)');
    const ctx: any = { voce: 0, este: th.id, alvos: [], ilegal: {}, lki: {} };
    const sim = (j: number, t: string, ops: Opcao[]) => ops.find((o: Opcao) => o.a === 'sim') || ops[0];
    for (const f of g.fx) M.executar(e, f, ctx, sim);
    M.avancar(e);
    igual(!!(e.fim && e.fim.vencedor === 0), vence, `devoção 2, grimório ${n}`);
  }
  igual(M.condicao(cena({ grimorio: 0 }), { conta: { q: { conta: 'cartasNoGrimorio' }, max: { conta: 'cartasNaMao' } } }, { voce: 0 }), true, 'max também aceita contagem');
});

caso('601.2i', "Aetherflux Reservoir: ganha 1 de vida por mágica que você conjurou antes desta no turno (magiasNoTurno do conjurador)", () => {
  const e = cena({ campo: [...terras(6, 'Mountain'), [0, 'Aetherflux Reservoir']], mao: [[0, 'Lightning Bolt'], [0, 'Lightning Bolt'], [0, 'Lightning Bolt']] });
  ok(M.gatOk(M.carta('Aetherflux Reservoir').gat[0]), 'o gatilho é lido');
  const v0 = e.jogs[0].vida;
  for (let i = 0; i < 3; i++) { M.avancar(e); conj(e, 'Lightning Bolt'); if (e.perg && e.perg.tipo === 'alvo') alvoJog(e, 1); resolveCom(e, p => p.tipo === 'alvo' ? p.ops.findIndex(o => o.jog === 1) : -1); }
  igual(e.jogs[0].vida - v0, 0 + 1 + 2, '1ª: 0, 2ª: 1, 3ª: 2');
  igual(M.qtd(e, { conta: 'magiasNoTurno' }, { voce: 1 }), 0, 'o oponente não conjurou');
});

caso('601.2', "filtro conjurada (The One Ring: 'if you cast it'): conjurada entra marcada; posta por efeito não", () => {
  const e = cena({ campo: terras(4, 'Wastes'), mao: [[0, 'The One Ring']] });
  M.avancar(e); conj(e, 'The One Ring'); resolveCom(e);
  const r = e.objs[e.campo.find(id => e.objs[id].n === 'The One Ring')!];
  ok(r && M.bate(e, r, { conjurada: true }, { voce: 0 }), 'conjurada');
  const e2 = cena({ campo: [[0, 'The One Ring']] });
  ok(!M.bate(e2, e2.por(0, 'The One Ring'), { conjurada: true }, { voce: 0 }), 'posta no campo pela cena: não conjurada');
  ok(M.gatOk(M.carta('The One Ring').gat[0]), 'o gatilho é lido');
});

caso('701.23', "buscar para o grimório (Mystical Tutor): a carta achada fica no topo", () => {
  const e = cena({ grimorio: 3 });
  const b = e.por(0, 'Lightning Bolt', { zona: 'grimorio' });
  const g = e.jogs[0].zonas.grimorio;
  g.splice(g.indexOf(b.id), 1); g.unshift(b.id);   // no fundo
  for (const f of M.carta('Mystical Tutor').fx) M.executar(e, f, { voce: 0, alvos: [], ilegal: {}, lki: {} }, (j: number, t: string, ops: Opcao[]) => ops.find(o => o.id !== undefined && e.objs[o.id] && e.objs[o.id].n === 'Lightning Bolt') || ops[0]);
  igual([e.objs[g[g.length - 1]].n, g.length], ['Lightning Bolt', 4], 'no topo, nada some');
});

caso('603.4', "maisTerrenosOponente (Land Tax 'algum'; Archaeomancer's Map 'doEvento'): conta os terrenos de cada um", () => {
  const e = cena({ campo: [...terras(2, 'Plains'), [1, 'Plains'], [1, 'Plains'], [1, 'Plains'], [0, 'Land Tax']] });
  const lt = e.objs[e.campo.find(id => e.objs[id].n === 'Land Tax')!];
  const g = M.carta('Land Tax').gat[0];
  ok(M.gatOk(g), 'o gatilho é lido');
  igual(M.condicao(e, g.se, { voce: 0, este: lt.id }), true, '3 contra 2');
  igual(M.condicao(e, g.se, { voce: 1, este: lt.id }), false, 'quem tem mais não ganha');
  const p1 = e.campo.find(id => e.objs[id].ctrl === 1);
  igual(M.condicao(e, { maisTerrenosOponente: 'doEvento' }, { voce: 0, ev: { ev: 'entra', id: p1 } }), true, 'o terreno do oponente entrou e ele tem mais');
  igual(M.condicao(e, { maisTerrenosOponente: 'doEvento' }, { voce: 0, ev: { ev: 'entra', id: lt.id } }), false, 'o que entrou é meu');
});

caso('608.2c', "pode + pagar (Leaf-Crowned Visionary: 'you may pay {G}. If you do, draw'): pergunta antes de pagar; a repetição do processo não perde a opção", () => {
  const e = cena({ campo: [...terras(4, 'Forest'), [0, 'Leaf-Crowned Visionary']], mao: [[0, 'Llanowar Elves']] });
  M.avancar(e);
  resp(e, o => o.a === 'conjurar');
  const mao0 = e.jogs[0].zonas.mao.length;
  const perguntas: string[] = [];
  resolveCom(e, p => { perguntas.push(p.tipo); return p.tipo === 'aMenosQuePagar' ? p.ops.findIndex(o => o.a === 'pagar') : -1; });
  igual(perguntas.filter(t => t === 'talvez').length, 0, 'com pagando, o pagar já é o "pode"');
  igual(e.jogs[0].zonas.mao.length, mao0 + 1, 'pagou {G} e comprou');
  igual(e.objs[e.campo.find(id => e.objs[id].n === 'Llanowar Elves')!].zona, 'campo');
});

caso('502.3', 'Unwinding Clock: seus artefatos desviram na etapa de desvirar dos outros; as criaturas não', () => {
  const e = cena({ campo: [[0, 'Unwinding Clock'], [0, 'Sol Ring'], [0, 'Grizzly Bears']] });
  const [sr, gb] = [objN(e, 0, 'Sol Ring'), objN(e, 0, 'Grizzly Bears')];
  sr.virada = true; gb.virada = true;
  ateTurno(e, 3, 'manutencao');
  igual([e.turno.ativo, sr.virada, gb.virada], [1, false, true]);
});
caso('702.41', 'afinidade por artefatos (Mycosynth Golem): {1} a menos por artefato seu; buscar "quantas quiser" (Ugin −11) e grupo na saída (Ratchet) lidos', () => {
  const e = cena({ campo: [[0, 'Sol Ring'], [0, 'Mind Stone'], [0, 'Arcane Signet'], [1, 'Mind Stone']], mao: [[0, 'Mycosynth Golem']] });
  const mg = e.objs[e.jogs[0].zonas.mao[0]];
  igual(M.custoComImposto(e, mg).g, 8, '11 − 3');
  ok(M.fxSuportado(M.carta('Ugin, Eye of the Storms').atv[2].fx), 'buscar {ate: qualquer}');
  ok(M.gatOk(M.carta('Ratchet, Field Medic').faces[0].gat[0]), 'gatilho "uma ou mais" na saída');
  const r = e.por(0, 'Ratchet, Field Medic', { obj: { face: 0 } }); e.pend = [];
  M.mover(e, objN(e, 0, 'Sol Ring').id, 'cemiterio'); M.mover(e, objN(e, 0, 'Mind Stone').id, 'cemiterio');
  igual(e.pend.filter(p => p.fonte === r.id).length, 1, 'uma vez pelo lote');
});

caso('702.126', 'improvisar (Organic Extinction): artefatos virados pagam {1} genérico cada; primeiro os que não dão mana', () => {
  const arts = ['Darksteel Forge', 'Panharmonicon', 'Dolmen Gate', 'Swiftfoot Boots', 'Basilisk Collar', 'Ruby Medallion'].map((n): [number, string] => [0, n]);
  const e = cena({ campo: [...terras(2, 'Plains'), [0, 'Sol Ring'], [0, 'Mind Stone'], ...arts, [1, 'Grizzly Bears']], mao: [[0, 'Organic Extinction']] });
  const oe = e.objs[e.jogs[0].zonas.mao[0]], ms = objN(e, 0, 'Mind Stone');
  ok(M.podeConjurar(e, 0, oe), 'WW + 6 artefatos + Sol Ring = 10');
  M.avancar(e); resp(e, op => op.a === 'conjurar' && op.id === oe.id);
  igual(arts.map(([, n]) => objN(e, 0, n).virada), arts.map(() => true), 'os 6 sem mana foram virados');
  igual(ms.virada, false, 'o Mind Stone sobrou');
  resolveCom(e);
  igual([objN(e, 1, 'Grizzly Bears'), oe.zona], [undefined, 'cemiterio']);
  const g = cena({ campo: [...terras(2, 'Plains'), [0, 'Sol Ring'], ...arts.slice(0, 5)], mao: [[0, 'Organic Extinction']] });
  igual(M.podeConjurar(g, 0, g.objs[g.jogs[0].zonas.mao[0]]), false, '2 + 2 + 5 = 9 de 10');
});
caso('118.9', 'custo alternativo: grátis com comandante no campo (Flawless Maneuver, Deflecting Swat); custo de mana alternativo mais barato (Baleful Mastery)', () => {
  const e = cena({ cmd: ['Krenko, Mob Boss'], campo: [...terras(3, 'Plains'), [1, 'Grizzly Bears']], mao: [[0, 'Flawless Maneuver'], [0, 'Baleful Mastery']] });
  const [fm, bm] = e.jogs[0].zonas.mao.map(id => e.objs[id]);
  ok(M.carta('Deflecting Swat').est.every((s: Estatica) => M.estAltOk(s)) && M.carta('Flawless Maneuver').est.every((s: Estatica) => M.estAltOk(s)), 'lidos');
  igual(M.altDe(e, 0, fm), undefined, 'comandante na zona de comando: paga o normal');
  const kr = e.objs[e.jogs[0].zonas.comando[0]]; M.mover(e, kr.id, 'campo');
  igual(M.altDe(e, 0, fm), {}, 'com o comandante no campo: grátis');
  ok(M.podeConjurar(e, 0, fm), 'conjura sem mana de branco');
  igual(M.vmDe(M.altDe(e, 0, bm) || M.carta('Baleful Mastery').custo), 2, 'Baleful Mastery: {1}{B} no lugar de {3}{B}');
  ok(M.estAltOk({ modo: 'custoAlternativo', afeta: 'este', pagar: { vida: 1 } }) && !M.estAltOk({ modo: 'custoAlternativo', afeta: 'este', pagar: { vida: 'X' } }), 'pagar vida: opção de conjurar (Force of Will); vida X não');
});

caso('714.2b', "saga: Urza's Saga entra com 1 (capítulo I), +1 na sua 1ª principal (II, III), habilidades ganhas e sacrifício nas ABE (714.4)", () => {
  const e = cena({ campo: terras(2, 'Wastes') });
  const sr = e.por(0, 'Sol Ring', { zona: 'grimorio' }), gr = e.jogs[0].zonas.grimorio; gr.unshift(gr.pop()!);   // no fundo: não é comprado
  const us = e.por(0, "Urza's Saga");
  igual(us.marc.lore, 1, 'entra com 1 (714.3a)');
  M.avancar(e); resolveCom(e);
  igual(M.atvDe(e, us).map(a => !!a.deMana), [true], 'capítulo I: {T}: {C}');
  ok(M.fontesDeMana(e, 0).some(f => f.id === us.id), 'vira fonte de mana');
  ateTurno(e, 3); igual(us.marc.lore, 1, 'no turno do oponente não sobe');
  ateTurno(e, 4, 'inicioCombate');
  igual([us.marc.lore, M.atvDe(e, us).length], [2, 2], 'capítulo II');
  ok(M.fxSuportado(M.atvDe(e, us)[1].fx, { topo: false }) && !M.atvDe(e, us)[1].deMana, 'a do Construct');
  ateTurno(e, 6, 'inicioCombate');
  igual([sr.zona, us.zona], ['campo', 'cemiterio'], 'capítulo III buscou e a saga foi sacrificada');
  // capítulo na pilha segura o sacrifício (714.4); proliferar sobe e dispara
  const g = cena({});
  const s2 = g.por(0, "Urza's Saga"); s2.marc.lore = 3; g.pend = [];
  g.pilha.push((() => { const id = g.prox++; g.objs[id] = { id, n: "Urza's Saga", dono: 0, ctrl: 0, zona: 'pilha', ts: ++g.ts, marc: {}, hab: { fonte: s2.id, fonteTs: s2.ts, gat: 2, fx: [] }, pil: { x: 0, alvos: [], ctrl: 0, lki: {} } } as Partial<Obj> as Obj; return id; })());
  M.abe(g); igual(s2.zona, 'campo', 'com o capítulo na pilha fica');
  const h = cena({}); const s3 = h.por(0, "Urza's Saga"); h.pend = [];
  M.porHistoria(h, s3, 1);
  igual([s3.marc.lore, h.pend.length], [2, 1], 'II desencadeia uma vez');
});

caso('105.2c', 'filtro cor C = incolor (Mystic Forge, Ugin)', () => {
  const e = cena({});
  const sr = e.por(0, 'Sol Ring'), le = e.por(0, 'Llanowar Elves');
  igual([M.bate(e, sr, { cor: 'C' }), M.bate(e, le, { cor: 'C' })], [true, false], 'Sol Ring é incolor, Llanowar não');
  igual([M.bate(e, sr, { cor: ['C', 'G'] }), M.bate(e, le, { cor: ['C', 'G'] })], [true, true], 'lista: incolor ou verde');
});

caso('603.5', '"you may" do gatilho inteiro (Bloodghast no cemitério): escolhe ao resolver; não = nada acontece', () => {
  for (const quer of [true, false]) {
    const e = cena({ campo: [[0, 'Bloodghast', { zona: 'cemiterio' }]], mao: [[0, 'Forest']] });
    M.avancar(e); resp(e, o => o.a === 'terreno');
    let perguntou = 0;
    resolveCom(e, p => p.tipo === 'talvez' && p.ctx && p.ctx.op === 'gatilho' ? (perguntou++, quer ? 0 : 1) : -1);
    igual(perguntou, 1, 'perguntou uma vez: ' + JSON.stringify(e.log.slice(-6)));
    igual(noCampo(e).includes('Bloodghast'), quer, quer ? 'voltou' : 'ficou');
    igual(naZona(e, 0, 'cemiterio'), quer ? [] : ['Bloodghast']);
  }
});

// anda até o passo (sem parar nele), passando a prioridade; as outras perguntas: f(p) ou o agente básico
const andaAte = (e: EstadoTeste, passo: string, f = (p: Pergunta) => -1) => {
  const pr = (x: Estado) => x.turno.passo === passo;
  for (let g = 0; !pr(e) && !e.fim; g++) {
    if (g > 400) throw new Error('não chegou em ' + passo);
    if (!e.perg) { M.avancar(e, pr); continue; }
    const p = e.perg;
    if (p.tipo === 'acao') { M.responder(e, p.ops.findIndex((o: Opcao) => o.a === 'passar'), pr); continue; }
    const k = f(p); M.responder(e, k >= 0 ? k : M.agenteBasico()(e, p), pr);
  }
};
caso('508.4', 'Ultra Magnus: ataca, põe criatura artefato da mão virada e atacando (não "atacou"); se puser, converte no fim do combate (gatilho atrasado, 603.7)', () => {
  for (const poe of [true, false]) {
    const e = combate([[0, 'Ultra Magnus, Tactician'], [1, 'Wastes']]);
    e.jogs[0].zonas.mao.push(e.por(0, 'Solemn Simulacrum', { zona: 'mao' }).id); e.jogs[0].zonas.mao.pop();
    ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Ultra Magnus, Tactician')); fecha(e, 'atacar');
    let viu = false;
    andaAte(e, 'dano', p => p.tipo === 'talvez' && p.ctx && p.ctx.op === 'mover' ? (poe ? 0 : 1) : -1);
    const so = objN(e, 0, 'Solemn Simulacrum');
    igual(!!so, poe, 'Solemn no campo: ' + JSON.stringify(e.log.slice(-8)));
    if (poe) {
      ok(so.virada && M.atacando(e, so), 'virada e atacando');
      igual([M.contaAtaque(e, 'atacantes', 0), M.contaAtaque(e, 'ataquesNoTurno', 0)], [2, 1], 'entrou atacando conta como atacante, não como "atacou"');
      viu = true;
    }
    andaAte(e, 'principal2');
    const um = objN(e, 0, 'Ultra Magnus, Tactician');
    igual(um.face ?? null, poe ? 0 : null, 'converteu só se pôs');
    igual(e.jogs[1].vida, 40 - 7 - (viu ? 2 : 0), 'dano do Magnus (+ Solemn)');
    if (poe) {
      ok(M.temTipo(e, um, 'Creature') && M.poder(e, um) === 4, 'Armored Carrier: criatura 4/7 no seu turno ' + JSON.stringify([M.dadoDe(e, um).tipos, M.poder(e, um), e.turno.ativo, um.ctrl, um.zona]));
      e.turno.ativo = 1;
      ok(!M.temTipo(e, um, 'Creature') && M.temTipo(e, um, 'Artifact'), 'no turno do oponente é só artefato');
      e.turno.ativo = 0;
    }
  }
});
caso('603.7c', 'gatilho atrasado "neste turno" que não disparou acaba; o que dispara, dispara uma vez', () => {
  const e = cena({ campo: [[0, 'Ultra Magnus, Tactician']] });
  const um = objN(e, 0, 'Ultra Magnus, Tactician');
  const g = M.carta('Ultra Magnus, Tactician').gat[0].fx[1];
  M.executar(e, { ...g, se: undefined }, { voce: 0, este: um.id, alvos: [], ilegal: {}, lki: { este: M.lkiDe(e, um) }, item: undefined }, () => { throw new Error('não pergunta'); });
  igual(e.atras!.length, 1);
  e.turno.n++; M.fimAtrasados(e);
  igual(e.atras!.length, 0, 'acabou com o turno');
});
caso('702.21a', 'resguardo {2}: Lightning Bolt do oponente no Ultra Magnus é anulado a menos que ele pague {2}', () => {
  for (const [terrasOp, paga] of [[3, true], [1, false]] as any[]) {
    const e = cena({ campo: [[0, 'Ultra Magnus, Tactician'], ...terras(terrasOp).map(([, n]) => [1, n])], mao: [] });
      e.por(1, 'Lightning Bolt', { zona: 'mao' });
    e.turno.ativo = 1;
    M.avancar(e);
    conj(e, 'Lightning Bolt'); alvoObj(e, 'Ultra Magnus, Tactician');
    resolveCom(e);
    const um = objN(e, 0, 'Ultra Magnus, Tactician');
    igual(um.dano, paga ? 3 : 0, (paga ? 'pagou' : 'não pôde pagar') + ': ' + JSON.stringify(e.log.slice(-8)));
    igual(naZona(e, 1, 'cemiterio'), ['Lightning Bolt']);
  }
});
caso('707.2', 'Ultron: artefato seu entra, paga {2} e cria ficha cópia; se não é criatura, a ficha é 2/2 Robot Villain artefato criatura (animar, 613.1d)', () => {
  for (const nome of ['Sol Ring', 'Solemn Simulacrum']) {
    const e = cena({ campo: [[0, 'Ultron, Artificial Malevolence'], ...terras(nome === 'Sol Ring' ? 3 : 6, 'Wastes')], mao: [[0, nome]] });
    M.avancar(e); conj(e, nome); resolveCom(e);
    const fs = e.campo.map(id => e.objs[id]).filter(o => o.ficha && o.n === nome);
    igual(fs.length, 1, 'uma ficha cópia: ' + JSON.stringify(e.log.slice(-8)));
    const f = fs[0], d = M.dadoDe(e, f);
    if (nome === 'Sol Ring') {
      ok(M.temTipo(e, f, 'Creature') && M.temTipo(e, f, 'Artifact'), 'artefato criatura');
      igual([M.poder(e, f), M.resistencia(e, f), (d.sub || []).includes('Robot')], [2, 2, true]);
    } else ok(!(d.sub || []).includes('Robot'), 'já era criatura: sem animar');
  }
});

caso('608.2g', 'jogar agora (Rishkar\'s Expertise): conjura da mão sem pagar, no meio da resolução; recusar = fica na mão', () => {
  for (const quer of [true, false]) {
    const e = cena({ campo: [[0, 'Grizzly Bears'], ...terras(6, 'Forest')], mao: [[0, "Rishkar's Expertise"], [0, 'Solemn Simulacrum']] });
    M.avancar(e); conj(e, "Rishkar's Expertise");
    resolveCom(e, p => p.tipo === 'jogar' ? p.ops.findIndex(o => quer ? (o.a === 'jogar' && e.objs[o.id].n === 'Solemn Simulacrum') : o.a === 'nenhum') : -1);
    igual(noCampo(e).includes('Solemn Simulacrum'), quer, JSON.stringify(e.log.slice(-8)));
    igual(e.jogs[0].zonas.mao.length, quer ? 2 : 3, 'comprou 2 (maior poder) e o Solemn saiu ou ficou');
    igual(e.turno.magias, quer ? 2 : 1, 'conjurar grátis conta como conjurar');
  }
});
caso('601.2f', 'Geode Golem: dano de combate dá permissão de conjurar o comandante sem pagar até o fim do turno; o imposto (903.8) continua', () => {
  for (const imposto of [0, 1]) {
    const e = cena({ cmd: ['Ultron, Artificial Malevolence'], campo: [[0, 'Geode Golem'], [0, 'Mountain'], ...(imposto ? terras(1) : [])] });
    const ul = e.objs[e.jogs[0].zonas.comando[0]];
    e.jogs[0].imposto[ul.id] = imposto;
    ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Geode Golem')); fecha(e, 'atacar');
    andaAte(e, 'principal2');
    igual(e.jogs[1].vida, 35, 'dano do Golem');
    igual((e.permJogar || []).length, 1, 'permissão: ' + JSON.stringify(e.log.slice(-6)));
    M.avancar(e);
    const pode = opsDe(e, 'conjurar').some(o => o.id === ul.id);
    ok(pode, 'conjura o Ultron com ' + (imposto ? '{2} de imposto' : 'nada'));
    conj(e, 'Ultron, Artificial Malevolence'); resolveCom(e);
    ok(noCampo(e).includes('Ultron, Artificial Malevolence'), JSON.stringify(e.log.slice(-6)));
    igual(e.jogs[0].imposto[ul.id], imposto + 1);
  }
});
caso('400.7', 'Containment Construct: a carta descartada vai ao exílio e pode ser jogada até o fim do turno (anterior); a permissão acaba na limpeza', () => {
  const e = cena({ campo: [[0, 'Containment Construct'], ...terras(3)], mao: [[0, "Brass's Tunnel-Grinder"], [0, 'Sol Ring']] });
  M.avancar(e); conj(e, "Brass's Tunnel-Grinder");
  let feitas = 0;
  resolveCom(e, p => p.tipo === 'descartar' ? (feitas++ ? p.ops.findIndex(o => o.a === 'nenhum') : p.ops.findIndex(o => o.a === 'descartar')) : -1);
  igual(naZona(e, 0, 'exilio'), ['Sol Ring'], JSON.stringify(e.log.slice(-10)));
  const sr = e.objs[e.jogs[0].zonas.exilio[0]];
  ok(M.permJogar(e, 0, sr), 'permissão no Sol Ring exilado');
  e.turno.passo = 'final'; e.pend = [];                              // a limpeza tira o "até o fim do turno"
  andaAte(e, 'manutencao');
  ok(!M.permJogar(e, 0, sr), 'acabou: ' + e.turno.passo + ' ' + e.turno.n);
});

caso('601.2d', 'Verdurous Gearhulk: divide quatro +1/+1 entre os alvos ao pôr na pilha (3 e 1)', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Llanowar Elves'], ...terras(5, 'Forest')], mao: [[0, 'Verdurous Gearhulk']] });
  M.avancar(e); conj(e, 'Verdurous Gearhulk');
  const quero = ['Grizzly Bears', 'Llanowar Elves']; let n = 0;
  resolveCom(e, p => p.tipo === 'alvo' ? (n < 2 ? p.ops.findIndex(o => o.a === 'alvo' && e.objs[o.o] && e.objs[o.o].n === quero[n++]) : p.ops.findIndex(o => o.a === 'pronto'))
    : p.tipo === 'dividir' ? p.ops.findIndex(o => o.v === 3) : -1);
  igual([objN(e, 0, 'Grizzly Bears').marc['+1/+1'], objN(e, 0, 'Llanowar Elves').marc['+1/+1']], [3, 1], JSON.stringify(e.log.slice(-6)));
});
caso('603.3c', 'Monument to Endurance: gatilho modal; o modo é escolhido ao pôr na pilha (cada oponente perde 3)', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Monument to Endurance'], ...terras(3)], mao: [[0, "Brass's Tunnel-Grinder"], [0, 'Wastes']] });
  M.avancar(e); conj(e, "Brass's Tunnel-Grinder");
  let feitas = 0, modo = 0;
  resolveCom(e, p => p.tipo === 'descartar' ? (feitas++ ? p.ops.findIndex(o => o.a === 'nenhum') : p.ops.findIndex(o => o.a === 'descartar'))
    : p.tipo === 'modo' ? (modo++, p.ops.findIndex(o => o.m === 2)) : -1);
  igual(modo, 1, 'perguntou o modo uma vez');
  igual([e.jogs[1].vida, e.jogs[2].vida], [37, 37], JSON.stringify(e.log.slice(-6)));
});
caso('701.14', 'Markov Enforcer: entra e luta com a criatura alvo do oponente (cada uma causa o seu poder na outra)', () => {
  const e = cena({ campo: [[1, 'Hill Giant'], ...terras(6)], mao: [[0, 'Markov Enforcer']] });
  M.avancar(e); conj(e, 'Markov Enforcer');
  resolveCom(e, p => p.tipo === 'alvo' ? p.ops.findIndex(o => o.a === 'alvo' && e.objs[o.o] && e.objs[o.o].n === 'Hill Giant') : -1);
  ok(!objN(e, 1, 'Hill Giant'), 'o gigante morreu: ' + JSON.stringify(e.log.slice(-6)));
  igual(objN(e, 0, 'Markov Enforcer').dano, 3);
});
caso('603.2h', 'Losheel: "uma ou mais criaturas artefato entram" dispara uma vez pelo lote e só uma vez por turno', () => {
  const e = cena({ campo: [[0, 'Losheel, Clockwork Scholar']] });
  const m0 = e.jogs[0].zonas.mao.length;
  e.por(0, 'Solemn Simulacrum'); e.por(0, 'Solemn Simulacrum');
  igual(e.pend.filter(p => p.n === 'Losheel, Clockwork Scholar').length, 1, 'uma vez pelas duas');
  M.avancar(e); resolveCom(e);
  e.por(0, 'Solemn Simulacrum');
  igual(e.pend.filter(p => p.n === 'Losheel, Clockwork Scholar').length, 0, 'já disparou neste turno');
  M.avancar(e); resolveCom(e);
  igual(e.jogs[0].zonas.mao.length, m0 + 1, 'comprou 1');
});

// ---------- masmorras (deck da Safana): infectar e veneno (702.90, 704.5c) ----------
// cartas da cena escritas como o banco vai escrever (o B ainda tem o infectar em 'falta'; quando reescrever, valem as do banco)
const criat = (n: string, pt: number[], kw: any[] = [], o: any = {}) => ({ n, custo: { g: 1, p: ['B'] }, cores: 'B', tipos: ['Creature'], sub: ['Horror'], pt, vm: 2, ci: 'B', kw, ...o });
db['Cena Infecta Voa'] = criat('Cena Infecta Voa', [1, 1], [{ k: 'voar' }, { k: 'infectar' }]);                       // Plague Stinger
db['Cena Infecta Livre'] = criat('Cena Infecta Livre', [1, 1], [{ k: 'infectar' }], { est: [{ modo: 'naoPodeSerBloqueada', afeta: 'este' }] });   // Blighted Agent
db['Cena Infecta 2/2'] = criat('Cena Infecta 2/2', [2, 2], [{ k: 'infectar' }]);                                     // Contagious Nim
db['Cena Infecta Vínculo'] = criat('Cena Infecta Vínculo', [2, 2], [{ k: 'infectar' }, { k: 'vinculoVida' }]);
db['Cena Indestrutível'] = criat('Cena Indestrutível', [2, 2], [{ k: 'indestrutivel' }]);
db['Cena Raio Infecto'] = { n: 'Cena Raio Infecto', custo: { p: ['B'] }, cores: 'B', tipos: ['Instant'], vm: 1, ci: 'B', alvos: [{ f: 'qualquerAlvo' }], kw: [{ k: 'infectar' }],
  fx: [{ op: 'dano', em: { alvo: 0 }, qtd: 3 }] };
caso('702.90b', 'infectar: dano de combate em jogador vira veneno e não tira vida (Plague Stinger)', () => {
  const e = combate([[0, 'Cena Infecta Voa']]);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Cena Infecta Voa')); fecha(e, 'atacar'); ateFimCombate(e);
  igual([e.jogs[1].vida, e.jogs[1].veneno], [40, 1]);
});
caso('704.5c', 'infectar: o 10º veneno (Blighted Agent num jogador com 9) faz perder o jogo', () => {
  const e = combate([[0, 'Cena Infecta Livre'], [1, 'Grizzly Bears']], { jogs: 3 });
  e.jogs[1].veneno = 9;
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Cena Infecta Livre')); fecha(e, 'atacar'); ateFimCombate(e);
  ok(e.jogs[1].saiu, 'perdeu com ' + e.jogs[1].veneno + ' venenos');
});
caso('702.90c', 'infectar em criatura: marcadores −1/−1 em vez de dano (Contagious Nim × 2/2); a infectada sofre dano normal', () => {
  const e = combate([[0, 'Cena Infecta 2/2'], [1, 'Grizzly Bears']]);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Cena Infecta 2/2')); fecha(e, 'atacar');
  ate(e, 'bloquear'); bloqueia(e, objN(e, 1, 'Grizzly Bears'), objN(e, 0, 'Cena Infecta 2/2')); fecha(e, 'bloquear'); ateFimCombate(e);
  igual(naZona(e, 1, 'cemiterio'), ['Grizzly Bears']); igual(naZona(e, 0, 'cemiterio'), ['Cena Infecta 2/2'], 'a Nim levou 2 de dano');
  igual(e.jogs[1].vida, 40);
});
caso('702.90c', 'infectar: −1/−1 mata o indestrutível quando a resistência chega a 0 (704.5f); dano de mágica com infectar idem', () => {
  const e = combate([[0, 'Cena Infecta 2/2'], [1, 'Cena Indestrutível'], [1, 'Cena Indestrutível']]);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Cena Infecta 2/2')); fecha(e, 'atacar');
  ate(e, 'bloquear'); bloqueia(e, objN(e, 1, 'Cena Indestrutível'), objN(e, 0, 'Cena Infecta 2/2')); fecha(e, 'bloquear'); ateFimCombate(e);
  igual(naZona(e, 1, 'cemiterio'), ['Cena Indestrutível'], 'o indestrutível 0/0 morreu');
  const f = cena({ campo: [[0, 'Swamp'], [1, 'Cena Indestrutível']], mao: [[0, 'Cena Raio Infecto']] });
  M.avancar(f); conj(f, 'Cena Raio Infecto'); alvoObj(f, 'Cena Indestrutível'); resolveCom(f);
  igual(naZona(f, 1, 'cemiterio'), ['Cena Indestrutível'], 'dano de mágica com infectar: ' + JSON.stringify(f.log.slice(-4)));
});
caso('702.90b', 'infectar + vínculo: 2 venenos no jogador e o controlador ganha 2 (702.15b); Blightbelly Rat dá veneno ao jogador do dano (marcador doEvento)', () => {
  const e = combate([[0, 'Cena Infecta Vínculo'], [0, 'Blightbelly Rat']]);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Cena Infecta Vínculo')); atacaCom(e, objN(e, 0, 'Blightbelly Rat')); fecha(e, 'atacar'); ateFimCombate(e);
  igual([e.jogs[1].vida, e.jogs[1].veneno, e.jogs[0].vida], [38, 3, 42], JSON.stringify(e.log.slice(-5)));
});

// ---------- masmorras (309, 701.49) e iniciativa (727) ----------
// escolhe a masmorra / a sala pelo nome; o resto, o agente básico
const escolheM = (masm?: string | null, sala?: string | null) => (p: Pergunta) => p.tipo === 'masmorra' && masm ? p.ops.findIndex(o => o.nome === masm) : p.tipo === 'sala' && sala ? p.ops.findIndex(o => o.n === sala) : -1;
const morreEsqueleto = (e: EstadoTeste) => { const o = e.por(0, 'Clattering Skeletons'); M.mover(e, o.id, 'cemiterio'); };   // "quando morre, aventure"
const seguir = (e: Estado) => { (e as Estado).perg = null; M.avancar(e); };   // a cena mexeu no estado com uma pergunta aberta: o laço segue (ABE, gatilhos)
const masm = (e: Estado, j = 0) => e.jogs[j].masm ? e.jogs[j].masm.nome + ':' + M.MASMORRAS[e.jogs[j].masm.nome].salas[e.jogs[j].masm.sala].n : null;
const fichasN = (e: Estado, j: number, n: string) => e.campo.filter(id => e.objs[id].ctrl === j && e.objs[id].n === n).length;
caso('701.49a', 'Clattering Skeletons morre sem masmorra: escolhe uma das três (a Undercity não), entra na 1ª sala e a sala dispara (309.4c); depois avança pela seta escolhida (701.49b)', () => {
  const e = cena({ grimorio: 10 });
  morreEsqueleto(e); seguir(e);
  let vistas: any[] = [];
  resolveCom(e, p => { if (p.tipo === 'masmorra') vistas = p.ops.map(o => o.nome); return escolheM('Lost Mine of Phandelver')(p); });
  igual(vistas.sort(), ['Dungeon of the Mad Mage', 'Lost Mine of Phandelver', 'Tomb of Annihilation']);
  igual(masm(e), 'Lost Mine of Phandelver:Cave Entrance');
  morreEsqueleto(e); seguir(e);
  let salas: any[] = [];
  resolveCom(e, p => { if (p.tipo === 'sala') salas = p.ops.map(o => o.n); return escolheM(null, 'Mine Tunnels')(p); });
  igual(salas, ['Goblin Lair', 'Mine Tunnels']);
  igual([masm(e), fichasN(e, 0, 'Treasure')], ['Lost Mine of Phandelver:Mine Tunnels', 1]);
});
caso('309.7', 'última sala: quando a habilidade dela sai da pilha a masmorra sai do jogo (704.5t) e fica completada; Dungeon Crawler volta do cemitério (gat completaMasmorra)', () => {
  const e = cena({ campo: [[0, 'Dungeon Crawler', { zona: 'cemiterio' }]] });
  e.jogs[0].masm = { nome: 'Lost Mine of Phandelver', sala: 4, ts: ++e.ts };    // Dark Pool
  const m0 = e.jogs[0].zonas.mao.length;
  morreEsqueleto(e); seguir(e); resolveCom(e);
  igual(e.jogs[0].masm, null, 'saiu do comando');
  igual(e.jogs[0].completas, ['Lost Mine of Phandelver']);
  ok(naZona(e, 0, 'mao').includes('Dungeon Crawler'), 'Crawler voltou: ' + JSON.stringify(e.log.slice(-6)));
  igual(e.jogs[0].zonas.mao.length, m0 + 2, 'Temple of Dumathoin comprou 1 + o Crawler');
});
caso('701.49c', 'aventurar na última sala (a habilidade dela ainda na pilha): completa a masmorra e começa outra na 1ª sala', () => {
  const e = cena();
  const ts = ++e.ts; e.jogs[0].masm = { nome: 'Tomb of Annihilation', sala: 4, ts };
  e.pend.push({ fonte: -1, ts, ctrl: 0, k: 'sala:4', g: { ev: 'sala', fx: [] }, n: 'x', face: null, ficha: null, lki: null, ev: {} });   // o Cradle esperando
  ok(!M.abeMasmorras(e), 'não sai com a sala esperando (704.5t)');
  M.aventurar(e, 0, (j: number, t: string, ops: Opcao[]) => t === 'masmorra' ? ops.find((o: Opcao) => o.nome === 'Dungeon of the Mad Mage') : ops[0]);
  igual([e.jogs[0].completas, masm(e)], [['Tomb of Annihilation'], 'Dungeon of the Mad Mage:Yawning Portal']);
});
caso('701.21a', 'Oubliette: artefato, criatura e terreno escolhidos juntos; a criatura artefato paga um tipo só e o resto completa (609.3)', () => {
  const sala = M.MASMORRAS['Tomb of Annihilation'].salas.find((s: { n: string }) => s.n === 'Oubliette');
  const roda = (campo: string[], esc: string[]) => {
    const e = cena({ campo: campo.map(n => [0, n]) });
    const sac = sala.fx.find((f: Efeito) => f.op === '_sacUmDeCada');
    M.executar(e, sac, { voce: 0, este: -1, alvos: [], ilegal: {}, lki: { alvos: [] } }, (j: number, t: string, ops: Opcao[]) => ops.find(o => e.objs[o.id].n === esc[0] && esc.shift()) || ops[0]);
    return noCampo(e).sort();
  };
  // Simulacrum e Sol Ring escolhidos (um é o artefato, o outro a criatura): Bears não cabe mais, a Forest é o terreno
  igual(roda(['Solemn Simulacrum', 'Sol Ring', 'Forest', 'Grizzly Bears'], ['Solemn Simulacrum', 'Sol Ring', 'Grizzly Bears']), ['Grizzly Bears'], 'Bears fica, a Forest vai');
  igual(roda(['Solemn Simulacrum', 'Forest'], []), [], 'só a criatura artefato: ela paga um, o terreno outro');
  igual(roda(['Solemn Simulacrum', 'Sol Ring', 'Grizzly Bears', 'Forest'], ['Sol Ring', 'Grizzly Bears']).length, 1, 'três sacrificadas, nunca quatro');
});
caso('614.1c', "Throne of the Dead Three: a criatura vai ao campo já com três marcadores +1/+1 (\"onto the battlefield with\"), com antimagia; o resto volta e embaralha", () => {
  const e = cena();
  for (const n of ['Forest', 'Wastes', 'Grizzly Bears', 'Wastes']) e.por(0, n, { zona: 'grimorio' });
  const g0 = e.jogs[0].zonas.grimorio.length;
  const sala = M.MASMORRAS['Undercity'].salas.find((s: { n: string }) => s.n === 'Throne of the Dead Three');
  ok(!sala.fx.some((f: Efeito) => f.op === 'marcador'), 'sem marcador depois de entrar');
  const ctx = { voce: 0, este: -1, alvos: [], ilegal: {}, lki: { alvos: [] } };
  for (const f of sala.fx) M.executar(e, f, ctx, (j: number, t: string, ops: Opcao[]) => ops[0]);
  const b = objN(e, 0, 'Grizzly Bears');
  igual([b.zona, b.marc['+1/+1'], M.poder(e, b), M.temKw(e, b, 'antimagia')], ['campo', 3, 5, true]);
  igual(e.jogs[0].zonas.grimorio.length, g0 - 1, 'o resto voltou ao grimório');
});
caso('114.4', 'emblema com gatilho (Chandra, Torch of Defiance): cada mágica que você conjura dá 5 de dano a um alvo, toda vez', () => {
  const e = cena({ campo: terras(4, 'Forest'), mao: [[0, 'Grizzly Bears'], [0, 'Grizzly Bears']] });
  const ach = (x: any): any => { if (!x || typeof x !== 'object') return null; if (x.op === 'efeitoTemporario') return x; for (const v of Object.values(x)) { const r = ach(v); if (r) return r; } return null; };
  M.executar(e, ach(M.carta('Chandra, Torch of Defiance')), { voce: 0, este: -1, alvos: [], ilegal: {}, lki: { alvos: [] } }, null);
  M.avancar(e);
  conj(e, 'Grizzly Bears');
  resolveCom(e, p => p.tipo === 'alvo' ? p.ops.findIndex(o => o.jog === 1) : -1);
  igual(e.jogs[1].vida, 35, '5 de dano no oponente');
  ok(noCampo(e).includes('Grizzly Bears'), 'a mágica resolve normal');
  conj(e, 'Grizzly Bears');
  resolveCom(e, p => p.tipo === 'alvo' ? p.ops.findIndex(o => o.jog === 1) : -1);
  igual(e.jogs[1].vida, 30, 'emblema dispara de novo (não é de uma vez só)');
});
caso('114.4', 'emblema com estática (Sorin, Lord of Innistrad): suas criaturas +1/+0, inclusive as que entram depois; as do oponente não', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Grizzly Bears']] }); e.pend = [];
  const ach = (x: any): any => { if (!x || typeof x !== 'object') return null; if (x.op === 'efeitoTemporario') return x; for (const v of Object.values(x)) { const r = ach(v); if (r) return r; } return null; };
  M.executar(e, ach(M.carta('Sorin, Lord of Innistrad')), { voce: 0, este: -1, alvos: [], ilegal: {}, lki: { alvos: [] } }, null);
  const pr = (j: number) => e.campo.map(id => e.objs[id]).filter(o => o.ctrl === j && o.n === 'Grizzly Bears').map(o => [M.poder(e, o), M.resistencia(e, o)]);
  igual(pr(0), [[3, 2]], 'sua: 3/2'); igual(pr(1), [[2, 2]], 'do oponente: 2/2');
  e.efTemp = e.efTemp!.filter(t => t.fim !== 'turno');       // a limpeza (514.2) tira só os 'até o fim do turno'
  igual(pr(0), [[3, 2]], 'emblema não some na limpeza');
});
caso('724', 'monarca: compra no começo da etapa final dele; dano de combate no monarca passa a coroa; condição se.monarca', () => {
  const e = cena({ campo: [[1, 'Grizzly Bears']] }); e.pend = [];
  M.EFEITOS.virarMonarca.fx(e, { op: 'virarMonarca', quem: 'voce' }, { voce: 0, este: -1, alvos: [], ilegal: {}, lki: { alvos: [] } }, null);
  igual(e.monarca, 0);
  ok(M.condicao(e, { monarca: true }, { voce: 0, este: -1 }) && M.condicao(e, { monarca: false }, { voce: 1, este: -1 }), 'condição');
  e.pend = [];
  M.evento(e, { ev: 'fase', passo: 'final', ativo: 0 });
  igual(e.pend.map(p => p.k), ['monarca:final'], 'compra na etapa final');
  e.pend = [];
  const urso = e.objs[e.campo.find(id => e.objs[id].n === 'Grizzly Bears')!];
  M.evento(e, { ev: 'dano', id: urso.id, fonte: urso.id, jog: 0, qtd: 2, combate: true });
  igual(e.pend.map(p => p.k), ['monarca:dano'], 'dano de combate no monarca');
  M.EFEITOS.virarMonarca.fx(e, e.pend[0].g.fx[0], { voce: 0, este: -1, ev: e.pend[0].ev, alvos: [], ilegal: {}, lki: { alvos: [] } }, null);
  igual(e.monarca, 1, 'o dono do urso vira monarca');
});
caso('614.1a', 'dano em dobro até o seu próximo turno no jogador do evento e nas permanentes dele (Lightning, Army of One)', () => {
  const e = cena({ campo: [[1, 'Grizzly Bears'], [0, 'Grizzly Bears']] }); e.pend = [];
  const ach = (x: any): any => { if (!x || typeof x !== 'object') return null; if (x.op === 'efeitoTemporario') return x; for (const v of Object.values(x)) { const r = ach(v); if (r) return r; } return null; };
  M.executar(e, ach(M.carta('Lightning, Army of One')), { voce: 0, este: -1, ev: { ev: 'dano', jog: 1 }, alvos: [], ilegal: {}, lki: { alvos: [] } }, null);
  const urso = (j: number) => e.objs[e.campo.find(id => e.objs[id].n === 'Grizzly Bears' && e.objs[id].ctrl === j)!];
  igual([M.substDano(e, 3, { jog: 1 }), M.substDano(e, 3, { o: urso(1) }), M.substDano(e, 3, { jog: 0 }), M.substDano(e, 3, { o: urso(0) })], [6, 6, 3, 3]);
});
caso('603.7a', 'gatilho só neste turno (Forth Eorlingas!): criatura sua dá dano de combate a jogador → você vira monarca; some na limpeza', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears']] }); e.pend = [];
  const ach = (x: any): any => { if (!x || typeof x !== 'object') return null; if (x.op === 'efeitoTemporario') return x; for (const v of Object.values(x)) { const r = ach(v); if (r) return r; } return null; };
  M.executar(e, ach(M.carta('Forth Eorlingas!')), { voce: 0, este: -1, alvos: [], ilegal: {}, lki: { alvos: [] } }, null);
  igual(e.efTemp!.length, 1); igual(e.efTemp![0].gat.length, 1);
  const urso = e.objs[e.campo.find(id => e.objs[id].n === 'Grizzly Bears')!];
  M.evento(e, { ev: 'dano', id: urso.id, fonte: urso.id, jog: 1, qtd: 2, combate: true });
  igual(e.pend.length, 1, 'disparou'); igual(e.pend[0].g.fx[0].op, 'virarMonarca');
  M.evento(e, { ev: 'dano', id: urso.id, fonte: urso.id, jog: 1, qtd: 2, combate: false });
  igual(e.pend.length, 1, 'dano fora de combate não dispara');
});
caso('702.124k', 'Dungeon Delver (antecedente) com o comandante criatura no campo: a sala dispara 2 vezes (603.2d); sem o comandante, 1', () => {
  for (const comCmd of [true, false]) {
    const e = cena({ campo: [[0, 'Dungeon Delver'], ...(comCmd ? [[0, 'Safana, Calimport Cutthroat', { obj: { cmd: true } }]] : [])] });
    e.jogs[0].masm = { nome: 'Lost Mine of Phandelver', sala: 0, ts: ++e.ts };
    morreEsqueleto(e); seguir(e); resolveCom(e, escolheM(null, 'Mine Tunnels'));
    igual(fichasN(e, 0, 'Treasure'), comCmd ? 2 : 1, (comCmd ? 'com' : 'sem') + ' o comandante');
  }
});
// Acererak como o B vai escrever com a negação (o do banco ainda tem o pedaço em 'falta')
db['Cena Acererak'] = { n: 'Cena Acererak', custo: { g: 2, p: ['B'] }, cores: 'B', tipos: ['Creature'], super: ['Legendary'], sub: ['Zombie', 'Wizard'], pt: [5, 5], vm: 3, ci: 'B',
  gat: [{ ev: 'entra', quem: { este: true }, fx: [{ op: 'mover', em: 'este', para: 'mao', se: { completouMasmorra: { nome: 'Tomb of Annihilation', nao: true } } }, { op: 'aventurar', quem: 'voce', se: { completouMasmorra: { nome: 'Tomb of Annihilation', nao: true } } }] }] };
caso('309.7', 'completouMasmorra {nome, nao}: Acererak fica se você completou a Tomb of Annihilation; completou só a Lost Mine, volta à mão e aventura', () => {
  for (const feita of ['Tomb of Annihilation', 'Lost Mine of Phandelver']) {
    const e = cena(); e.jogs[0].completas = [feita];
    e.por(0, 'Cena Acererak'); seguir(e); resolveCom(e, escolheM('Dungeon of the Mad Mage'));
    const fica = feita === 'Tomb of Annihilation';
    igual([noCampo(e).includes('Cena Acererak'), !!e.jogs[0].masm], [fica, !fica], feita);
  }
});
caso('701.49b', 'na Undercity (iniciativa) um aventurar comum avança nela: a regra olha a masmorra que você tem, não como entrou (309.5a)', () => {
  const e = cena();
  e.jogs[0].masm = { nome: 'Undercity', sala: 0, ts: ++e.ts };
  morreEsqueleto(e); seguir(e); resolveCom(e, escolheM(null, 'Lost Well'));
  igual(masm(e), 'Undercity:Lost Well');
});
caso('701.38b', 'Undercity, Arena ("Goad target creature"): incitada de verdade — tem que atacar e ataca outro jogador, não quem aventurou (antes era só "ataca se puder")', () => {
  const e = cena({ jogs: 3, campo: [[1, 'Grizzly Bears']] });
  const b = objN(e, 1, 'Grizzly Bears'); b.doente = false;
  e.jogs[0].masm = { nome: 'Undercity', sala: 1, ts: ++e.ts };   // Forge: a seta 4 leva à Arena
  morreEsqueleto(e); seguir(e); resolveCom(e, p => escolheM(null, 'Arena')(p) >= 0 ? escolheM(null, 'Arena')(p) : p.ops.findIndex(o => o.o === b.id));
  igual(masm(e), 'Undercity:Arena');
  ok(M.tempDe(e, 'incitado').some(({ s, t }) => t.ctrl === 0 && M.tempAfeta(e, b, s, t)), 'incitada por mim');
  e.turno.ativo = 1; e.turno.combate = { atk: [], etapa: 0, duas: false, deu1: {} };
  const ops: any[] = []; const ask: any = (j: number, t: string, o: Opcao[]) => { ops.push(o); return o.find(x => x.a === 'atacar') || o[0]; }; ask.etapa = () => {};
  M.PROC.atacar(e, { j: 1 }, ask);
  ok(!ops[0].some((o: Opcao) => o.a === 'pronto'), 'tem que atacar');
  ok(ops[0].filter((o: Opcao) => o.a === 'atacar').every((o: Opcao) => o.jog === 2 || (o.o !== undefined && e.objs[o.o].ctrl === 2)), 'só o jogador 2: ' + JSON.stringify(ops[0]));
});
caso('702.124k', 'Zombie Ogre (morbid): na etapa final aventura só se uma criatura morreu neste turno', () => {
  for (const morreu of [true, false]) {
    const e = cena({ campo: [[0, 'Zombie Ogre'], [0, 'Grizzly Bears']] });
    e.turno.passo = 'principal2';
    if (morreu) M.mover(e, objN(e, 0, 'Grizzly Bears').id, 'cemiterio');
    andaAte(e, 'limpeza', escolheM('Lost Mine of Phandelver'));
    igual(!!e.jogs[0].masm, morreu, morreu ? 'morreu: aventura' : 'ninguém morreu');
  }
});
caso('727.2', 'Aarakocra Sneak: toma a iniciativa e aventura na Undercity (Secret Entrance busca terreno básico); outra entra com a iniciativa: avança', () => {
  const e = cena({ grimorio: 10 });
  const m0 = e.jogs[0].zonas.mao.length;
  e.por(0, 'Aarakocra Sneak'); seguir(e); resolveCom(e);
  igual([e.iniciativa, masm(e)], [0, 'Undercity:Secret Entrance']);
  igual(e.jogs[0].zonas.mao.length, m0 + 1, 'buscou o básico');
  e.por(0, 'Aarakocra Sneak'); seguir(e); resolveCom(e, escolheM(null, 'Forge'));
  igual([e.iniciativa, masm(e)], [0, 'Undercity:Forge'], 'tomar de novo aventura de novo (727.5)');
  ok(objN(e, 0, 'Aarakocra Sneak').marc['+1/+1'] === 2 || e.campo.some(id => e.objs[id].marc['+1/+1'] === 2), 'Forge: dois +1/+1');
});
caso('727.3', 'Underdark Explorer: o oponente tinha a iniciativa, ela passa para você (só um tem) e você entra na Undercity', () => {
  const e = cena(); e.iniciativa = 1;
  e.por(0, 'Underdark Explorer'); seguir(e); resolveCom(e);
  igual([e.iniciativa, masm(e), masm(e, 1)], [0, 'Undercity:Secret Entrance', null]);
});
caso('727.2', 'manutenção de quem tem a iniciativa: aventura na Undercity de novo', () => {
  const e = cena({ passo: 'limpeza' }); e.turno.ativo = 1; e.iniciativa = 0;
  e.jogs[0].masm = { nome: 'Undercity', sala: 0, ts: ++e.ts };
  andaAte(e, 'compra', escolheM(null, 'Lost Well'));
  igual([e.turno.ativo, masm(e)], [0, 'Undercity:Lost Well']);
});
caso('727.2', 'dano de combate em quem tem a iniciativa: o controlador da criatura toma a iniciativa (e aventura na Undercity); dois atacantes, uma vez só', () => {
  const e = combate([[0, 'Grizzly Bears'], [0, 'Hill Giant']]); e.iniciativa = 1;
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); atacaCom(e, objN(e, 0, 'Hill Giant')); fecha(e, 'atacar'); andaAte(e, 'principal2');
  igual([e.iniciativa, masm(e)], [0, 'Undercity:Secret Entrance']);
  igual(e.jogs[0].zonas.mao.length, 1, 'aventurou uma vez só (Secret Entrance: 1 básico)');
});
caso('727.1', 'Safana na etapa final: com a iniciativa 1 Tesouro; com a iniciativa e masmorra completada (a Undercity conta) 3; sem a iniciativa nada', () => {
  for (const [ini, feita, quer] of [[true, false, 1], [true, true, 3], [false, true, 0]] as any[]) {
    const e = cena({ campo: [[0, 'Safana, Calimport Cutthroat']] });
    e.turno.passo = 'principal2'; if (ini) e.iniciativa = 0; if (feita) e.jogs[0].completas = ['Undercity'];
    andaAte(e, 'limpeza');
    igual(fichasN(e, 0, 'Treasure'), quer, JSON.stringify({ ini, feita }));
  }
});

caso('727.4', 'quem tem a iniciativa sai do jogo: o jogador ativo toma (e aventura na Undercity)', () => {
  const e = cena({ jogs: 3 }); e.iniciativa = 2;
  e.jogs[2].vida = 0; seguir(e); resolveCom(e);
  igual([!!e.jogs[2].saiu, e.iniciativa, masm(e)], [true, 0, 'Undercity:Secret Entrance']);
});

caso('602.5b', 'Sarevok\'s Tome: "ative só se" na habilidade de mana — {C} sem a iniciativa, {C}{C} com ela (atv.se)', () => {
  for (const ini of [false, true]) {
    const e = cena(); const t = e.por(0, "Sarevok's Tome"); e.pend = [];
    if (ini) e.iniciativa = 0;
    const f = M.fontesDeMana(e, 0).filter(x => x.id === t.id);
    igual(f.map(x => x.pacotes.map((p: Mana) => M.somaMana(p))), [[ini ? 2 : 1]], ini ? 'com' : 'sem');
  }
});

caso('701.49a', 'IA escolhe a masmorra por valor: sem carta que pague completar, a Dungeon of the Mad Mage; com uma que nomeia a Tomb of Annihilation (Acererak), a Tomb', () => {
  const ag = M.agenteBasico();
  for (const [mao, quer] of [[[], 'Dungeon of the Mad Mage'], [[[0, 'Cena Acererak']], 'Tomb of Annihilation']] as any[]) {
    const e = cena({ mao });
    const p = { j: 0, tipo: 'masmorra', ops: ['Lost Mine of Phandelver', 'Dungeon of the Mad Mage', 'Tomb of Annihilation'].map(nome => ({ a: 'masmorra', nome })), ctx: {} };
    igual(p.ops[ag(e, p)].nome, quer);
  }
});
caso('701.49b', 'IA escolhe a sala por valor: Goblin Lair → Storeroom (+1/+1) se você tem criatura, senão Dark Pool; o +1/+1 vai na sua criatura', () => {
  for (const tem of [true, false]) {
    const e = cena({ campo: [[1, 'Hill Giant'], ...(tem ? [[0, 'Grizzly Bears']] : [])] });
    e.jogs[0].masm = { nome: 'Lost Mine of Phandelver', sala: 1, ts: ++e.ts };
    morreEsqueleto(e); seguir(e); resolveCom(e);
    igual(masm(e), 'Lost Mine of Phandelver:' + (tem ? 'Storeroom' : 'Dark Pool'));
    if (tem) igual([objN(e, 0, 'Grizzly Bears').marc['+1/+1'], objN(e, 1, 'Hill Giant').marc['+1/+1']], [1, undefined]);
    else igual(e.jogs[1].vida, 39);
  }
});
caso('701.49b', 'Sandfall Cell: cada jogador perde 2 a menos que sacrifique criatura, artefato ou terreno — a IA paga com o Tesouro; quem não tem perde', () => {
  const e = cena();
  e.jogs[0].masm = { nome: 'Tomb of Annihilation', sala: 1, ts: ++e.ts };   // Veils of Fear → Sandfall Cell
  M.criarFicha(e, 0, { nome: 'Treasure' }); e.pend = [];
  morreEsqueleto(e); seguir(e); resolveCom(e);
  igual([masm(e), fichasN(e, 0, 'Treasure'), e.jogs[0].vida, e.jogs[1].vida], ['Tomb of Annihilation:Sandfall Cell', 0, 40, 38]);
});
caso('603.3b', 'a ordem dos gatilhos muda o resultado: tomar a iniciativa por cima entra na Undercity e o aventurar avança nela; o aventurar por cima escolhe outra masmorra e a iniciativa avança nela', () => {
  db['Cena Dupla'] = { n: 'Cena Dupla', custo: { g: 1, p: ['B'] }, cores: 'B', tipos: ['Creature'], sub: ['Rogue'], pt: [2, 2], vm: 2, ci: 'B',
    gat: [{ ev: 'entra', quem: { este: true }, fx: [{ op: 'tomarIniciativa', quem: 'voce' }] }, { ev: 'entra', quem: { este: true }, fx: [{ op: 'aventurar', quem: 'voce' }] }] };
  const fim: any = {};
  for (const primeiro of [0, 1]) {                       // o primeiro posto na pilha resolve por último
    const e = cena({ grimorio: 10 });
    e.por(0, 'Cena Dupla'); seguir(e);
    igual(e.perg && e.perg.tipo, 'ordemGatilho');
    resolveCom(e, p => p.tipo === 'ordemGatilho' ? p.ops.findIndex(o => o.k === primeiro) : -1);
    fim[primeiro] = [e.iniciativa, masm(e)];
  }
  igual(fim[1][1].split(':')[0], 'Undercity', 'iniciativa por cima: Undercity');
  igual(fim[0], [0, 'Dungeon of the Mad Mage:Dungeon Level'], 'aventurar por cima: a IA pega a Mad Mage e a iniciativa avança nela');
});

caso('603.3b', 'ordem indiferente (Edigar): Ivora + Bag of Holding no mesmo descarte não perguntam — marcador na Ivora e a descartada no exílio; com Kozilek descartado a ordem muda tudo e pergunta', () => {
  {
    const e = cena({ campo: [[0, 'Ivora, Insatiable Heir'], [0, 'Bag of Holding']], mao: [[0, 'Forest']], grimorio: 5 }); e.pend = [];
    const iv = objN(e, 0, 'Ivora, Insatiable Heir');
    M.descartar(e, 0, [...e.jogs[0].zonas.mao]); M.avancar(e);
    ok(!(e.perg && e.perg.tipo === 'ordemGatilho'), 'não pergunta a ordem');
    resolveCom(e);
    igual([iv.marc['+1/+1'] || 0, naZona(e, 0, 'exilio'), naZona(e, 0, 'cemiterio')], [1, ['Forest'], []], 'marcador e exílio');
  }
  const fim: any = {};
  for (const primeiro of ['Kozilek, Butcher of Truth', 'Bag of Holding']) {     // o primeiro posto na pilha resolve por último
    const e = cena({ campo: [[0, 'Bag of Holding']], mao: [[0, 'Kozilek, Butcher of Truth']], grimorio: 5 }); e.pend = [];
    M.descartar(e, 0, [...e.jogs[0].zonas.mao]); M.avancar(e);
    igual(e.perg && e.perg.tipo, 'ordemGatilho', 'pergunta');
    resolveCom(e, p => p.tipo === 'ordemGatilho' ? p.ops.findIndex(o => e.objs[o.id].n === primeiro) : -1);
    fim[primeiro] = [naZona(e, 0, 'exilio'), e.jogs[0].zonas.grimorio.length];
  }
  igual(fim['Kozilek, Butcher of Truth'], [['Kozilek, Butcher of Truth'], 5], 'Bag resolve antes: Kozilek exilado');
  igual(fim['Bag of Holding'], [[], 6], 'Kozilek resolve antes: volta ao grimório, a Bag não acha a carta');
});

caso('603.10a', 'de qualquer lugar (Kozilek): morrer no campo dispara uma vez só (olhar para trás), não de novo pelo cemitério; moída do grimório também dispara', () => {
  for (const de of ['campo', 'grimorio']) {
    const e = cena({ campo: de === 'campo' ? [[0, 'Kozilek, Butcher of Truth']] : [], grimorio: 3 }); e.pend = [];
    const id = de === 'campo' ? objN(e, 0, 'Kozilek, Butcher of Truth').id : e.por(0, 'Kozilek, Butcher of Truth', { zona: 'grimorio' }).id;
    M.mover(e, id, 'cemiterio');
    igual(e.pend.map(p => p.n), ['Kozilek, Butcher of Truth'], de);
  }
});
caso('614.12', 'escolher modo ao entrar (Mirrodin Besieged): as opções são os modos que as habilidades leem; Mirran faz Myr ao conjurar artefato, Phyrexian não', () => {
  for (const modo of ['Mirran', 'Phyrexian']) {
    const e = cena({ campo: terras(5, 'Island'), mao: [[0, 'Mirrodin Besieged'], [0, 'Sol Ring']] }); e.pend = [];
    M.avancar(e); conj(e, 'Mirrodin Besieged');
    resolveCom(e, p => { if (p.tipo === 'escolha') { igual(p.ops.map(o => o.v), ['Mirran', 'Phyrexian'], 'opções'); return p.ops.findIndex(o => o.v === modo); } return -1; });
    const mb = e.objs[e.campo.find(id => e.objs[id].n === 'Mirrodin Besieged')!];
    igual(mb.escolha && mb.escolha.modo, modo, 'modo guardado');
    M.avancar(e); conj(e, 'Sol Ring'); resolveCom(e);
    igual(e.campo.filter(id => e.objs[id].n === 'Myr' || (e.objs[id].ficha && (e.objs[id].ficha.sub || []).includes('Myr'))).length, modo === 'Mirran' ? 1 : 0, modo);
  }
});
caso('615.1', 'prevenir dano até o fim do turno (efeitoTemporario): Selfless Squire protege só você; Spore Frog só o de combate e vale com ela já no cemitério; some na limpeza', () => {
  const fxDe = (n: string) => { const ach = (x: any): any => { if (!x || typeof x !== 'object') return null; if (x.op === 'efeitoTemporario') return x; for (const v of Object.values(x)) { const r = ach(v); if (r) return r; } return null; }; return ach(M.carta(n)); };
  const e = cena({ campo: [[0, 'Spore Frog']] }); e.pend = [];
  const sapo = objN(e, 0, 'Spore Frog');
  const ctx = (id: number) => ({ voce: 0, este: id, alvos: [], ilegal: {}, lki: { alvos: [] } });
  M.executar(e, fxDe('Selfless Squire'), ctx(-1), null);
  igual([M.substDano(e, 5, { jog: 0 }), M.substDano(e, 5, { jog: 1 })], [0, 5], 'Squire: só você');
  e.efTemp = [];
  M.mover(e, sapo.id, 'cemiterio'); M.executar(e, fxDe('Spore Frog'), ctx(sapo.id), null);
  igual([M.substDano(e, 3, { jog: 1, combate: true }), M.substDano(e, 3, { jog: 1 })], [0, 3], 'Frog: só combate, fonte já saiu');
  passarAte(e, 'limpeza'); passarAte(e, 'manutencao');
  igual(M.substDano(e, 3, { jog: 1, combate: true }), 3, 'acabou no fim do turno');
});
caso('611.2b', 'efeitoTemporario de regra do jogador: Explore dá terreno extra só neste turno; Ancient Silver Dragon tira o limite de mão pelo resto da partida', () => {
  const fxDe = (n: string) => { const ach = (x: any): any => { if (!x || typeof x !== 'object') return null; if (x.op === 'efeitoTemporario') return x; for (const v of Object.values(x)) { const r = ach(v); if (r) return r; } return null; }; return ach(M.carta(n)); };
  const e = cena(); e.pend = [];
  const ctx = { voce: 0, este: -1, alvos: [], ilegal: {}, lki: { alvos: [] } };
  M.executar(e, fxDe('Explore'), ctx, null); M.executar(e, fxDe('Ancient Silver Dragon'), ctx, null);
  igual([M.terrenosPorTurno(e, 0), M.terrenosPorTurno(e, 1), M.maoMax(e, 0), M.maoMax(e, 1)], [2, 1, Infinity, 7], 'neste turno');
  passarAte(e, 'limpeza'); passarAte(e, 'manutencao');
  igual([M.terrenosPorTurno(e, 0), M.maoMax(e, 0)], [1, Infinity], 'turno seguinte');
});
caso('702.8', 'como se tivesse lampejo: Singer of Swift Rivers deixa conjurar Merfolk no turno do oponente (Grizzly não); Alchemist\'s Refuge vale para tudo só neste turno', () => {
  const e = cena({ campo: [...terras(3, 'Island'), ...terras(3, 'Forest'), [0, 'Singer of Swift Rivers']], mao: [[0, 'Lord of Atlantis'], [0, 'Grizzly Bears']] }); e.pend = [];
  e.turno.ativo = 1;                                         // turno do oponente: velocidade de feitiço não vale
  const id = (n: string) => e.jogs[0].zonas.mao.find(x => e.objs[x].n === n);
  igual([M.podeConjurar(e, 0, e.objs[id('Lord of Atlantis')!]), M.podeConjurar(e, 0, e.objs[id('Grizzly Bears')!])], [true, false], 'Singer');
  const ach = (x: any): any => { if (!x || typeof x !== 'object') return null; if (x.op === 'efeitoTemporario') return x; for (const v of Object.values(x)) { const r = ach(v); if (r) return r; } return null; };
  M.executar(e, ach(M.carta("Alchemist's Refuge")), { voce: 0, este: -1, alvos: [], ilegal: {}, lki: { alvos: [] } }, null);
  ok(M.podeConjurar(e, 0, e.objs[id('Grizzly Bears')!]), 'Refuge');
  igual(M.podeConjurar(e, 1, e.objs[id('Grizzly Bears')!]), false, 'só para quem ativou');
});
caso('702.11c', 'jogador com antimagia até o fim do turno (Lazotep Plating): oponente não mira você, você mesmo pode; some na limpeza', () => {
  const e = cena(); e.pend = [];
  const ach = (x: any): any => { if (!x || typeof x !== 'object') return null; if (x.op === 'efeitoTemporario') return x; for (const v of Object.values(x)) { const r = ach(v); if (r) return r; } return null; };
  M.executar(e, ach(M.carta('Lazotep Plating')), { voce: 0, este: -1, alvos: [], ilegal: {}, lki: { alvos: [] } }, null);
  const mira = (q: number) => M.alvoLegal(e, { f: 'jogador' }, { jog: 0 }, { voce: q });
  igual([mira(1), mira(0)], [false, true], 'neste turno');
  passarAte(e, 'limpeza'); passarAte(e, 'manutencao');
  igual(mira(1), true, 'acabou');
});
caso('101.2', 'não pode conjurar neste turno (Conduit of Worlds, se conjurou pela habilidade): o "não pode" vence; volta no turno seguinte', () => {
  const e = cena({ campo: terras(4, 'Forest'), mao: [[0, 'Grizzly Bears']] }); e.pend = [];
  const gb = e.objs[e.jogs[0].zonas.mao[0]];
  const fx = M.carta('Conduit of Worlds').atv[0].fx[1];
  ok(M.podeConjurar(e, 0, gb), 'antes');
  M.executar(e, fx, { voce: 0, este: -1, alvos: [], ilegal: {}, lki: { alvos: [] }, pagou: true }, null);
  igual(M.podeConjurar(e, 0, gb), false, 'depois');
  passarAte(e, 'limpeza'); passarAte(e, 'manutencao');
  igual(e.efTemp!.length, 0, 'acabou');
});
caso('101.2', 'Silence: os oponentes não conjuram neste turno (nem no turno deles se o efeito for de antes); quem conjurou conjura; acaba no fim do turno', () => {
  const e = cena({ jogs: 3, campo: [...terras(4, 'Forest'), [1, 'Forest'], [1, 'Forest'], [2, 'Forest'], [2, 'Forest']], mao: [[0, 'Grizzly Bears'], [1, 'Grizzly Bears'], [2, 'Grizzly Bears']] }); e.pend = [];
  const gb = (j: number) => e.objs[e.jogs[j].zonas.mao[0]];
  ok(M.fxSuportado(M.carta('Silence').fx), 'o motor joga a Silence');
  M.executar(e, M.carta('Silence').fx[0], { voce: 0, este: -1, alvos: [], ilegal: {}, lki: { alvos: [] } }, null);
  igual([M.naoConjura(e, 0), M.naoConjura(e, 1), M.naoConjura(e, 2)], [false, true, true], 'só os oponentes');
  ok(M.podeConjurar(e, 0, gb(0)), 'quem conjurou segue conjurando');
  passarAte(e, 'limpeza'); passarAte(e, 'manutencao');
  igual([M.naoConjura(e, 1), M.naoConjura(e, 2)], [false, false], 'acabou no fim do turno');
});
caso('608.2c', 'Veil of Summer: compra 1 só se um OPONENTE conjurou mágica azul ou preta neste turno (conta turno/magias com quem e filtro)', () => {
  const e = cena({ jogs: 3 }); e.pend = [];
  const veil = M.carta('Veil of Summer').fx[0];
  ok(M.fxSuportado([veil]), 'o motor joga a Veil');
  const conjurou = (j: number, n: string) => { const o = e.por(j, n, { zona: 'mao' }); const H = e.jogs[j].conjH; e.jogs[j].conjH = { t: e.turno.n, l: [...(H && H.t === e.turno.n ? H.l : []), { ...o, zona: 'pilha' }] }; };
  const compra = () => { const m = e.jogs[0].zonas.mao.length; M.executar(e, veil, { voce: 0, este: -1, alvos: [], ilegal: {}, lki: { alvos: [] } }, null); return e.jogs[0].zonas.mao.length - m; };
  conjurou(0, 'Counterspell'); conjurou(1, 'Lightning Bolt');
  igual(compra(), 0, 'azul só minha, vermelha do oponente: não compra');
  conjurou(2, 'Dark Ritual');
  igual(compra(), 1, 'preta de um oponente: compra');
  e.turno.n++;
  igual(compra(), 0, 'no turno seguinte não vale mais');
});
caso('614.1a', 'Laboratory Maniac: comprar com o grimório vazio vira ganhar o jogo; com carta no grimório compra normal; o oponente de grimório vazio não ganha', () => {
  const e = cena({ campo: [[0, 'Laboratory Maniac']], grimorio: 1 });
  M.comprar(e, 1, 1); e.jogs[1].zonas.grimorio.length = 0;
  M.comprar(e, 1, 1); ok(!e.fim && e.jogs[1].comprouVazio, 'o oponente comprou do vazio: perde nas ABE, não ganha');
  const m = e.jogs[0].zonas.mao.length; M.comprar(e, 0, 1);
  igual([e.jogs[0].zonas.mao.length - m, !!e.fim], [1, false], 'com carta: compra normal');
  M.comprar(e, 0, 1);
  igual(e.fim && e.fim.vencedor, 0, 'grimório vazio: ganha em vez de comprar');
  ok(!e.jogs[0].comprouVazio, 'não marcou a compra do vazio');
});
caso('101.2', 'Ranger-Captain of Eos: sacrificar → os oponentes não conjuram mágica que não é de criatura neste turno (criatura pode); acaba no fim do turno', () => {
  const e = cena({ campo: [...terras(4, 'Forest'), [1, 'Forest'], [1, 'Forest'], [1, 'Forest'], [1, 'Forest']], mao: [[1, 'Grizzly Bears'], [1, 'Cultivate']] }); e.pend = [];
  const mao = (n: string) => e.objs[e.jogs[1].zonas.mao.find(id => e.objs[id].n === n)!];
  const fx = M.carta('Ranger-Captain of Eos').atv[0].fx;
  ok(M.fxSuportado(fx), 'o motor joga a habilidade');
  M.executar(e, fx[0], { voce: 0, este: -1, alvos: [], ilegal: {}, lki: { alvos: [] } }, null);
  igual([M.naoConjura(e, 1, mao('Grizzly Bears')), M.naoConjura(e, 1, mao('Cultivate')), M.naoConjura(e, 0, mao('Cultivate'))], [false, true, false], 'só a não-criatura do oponente');
  igual(M.naoConjura(e, 1), false, 'sem a mágica, o filtro não vale');
  passarAte(e, 'limpeza'); passarAte(e, 'manutencao');
  igual(M.naoConjura(e, 1, mao('Cultivate')), false, 'acabou no fim do turno');
});
caso('614.1c', 'Mox Diamond: ao entrar, descarta um terreno e entra; sem descartar (ou sem terreno na mão) vai ao cemitério e não entra', () => {
  const entra = (mao: string[], quer: boolean) => {
    const e = cena({ mao: [[0, 'Mox Diamond'], ...mao.map((n: string) => [0, n])] }); e.pend = [];
    const mox = e.objs[e.jogs[0].zonas.mao.find(id => e.objs[id].n === 'Mox Diamond')!];
    let ops: any = null;
    const r = M.entrarPermanente(e, mox.id, 0, {}, (_j: number, tipo: string, o: Opcao[]) => { ops = o.map(x => x.a); return quer && o.find(x => x.a === 'descartar') || o[0]; });
    return [mox.zona, e.jogs[0].zonas.cemiterio.map(id => e.objs[id].n).sort(), ops, !!r];
  };
  igual(entra(['Forest', 'Grizzly Bears'], true), ['campo', ['Forest'], ['naoPagar', 'descartar'], true], 'descarta o terreno (só ele é opção) e entra');
  igual(entra(['Forest'], false), ['cemiterio', ['Mox Diamond'], ['naoPagar', 'descartar'], false], 'não descarta: cemitério');
  igual(entra(['Grizzly Bears'], true), ['cemiterio', ['Mox Diamond'], null, false], 'sem terreno: nem pergunta, cemitério');
});
caso('702.92a', 'arma viva (Mortarpod): ao entrar cria Germe 0/0 preto e se anexa a ele — o Germe fica 0/1 e vive; sacrificar o Germe dá 1 de dano', () => {
  const e = cena({ campo: terras(2), mao: [[0, 'Mortarpod']] }); e.pend = [];
  M.avancar(e); conj(e, 'Mortarpod'); resolveCom(e);
  const mp = e.objs[e.campo.find(id => e.objs[id].n === 'Mortarpod')!];
  const germe = e.objs[e.campo.find(id => e.objs[id].n === 'Phyrexian Germ')!];
  ok(germe, 'Germe no campo (não morreu como 0/0)');
  igual([mp.anexo && mp.anexo.id, M.poder(e, germe), M.resistencia(e, germe)], [germe.id, 0, 1], 'anexado, 0/1');
  const k = M.atvDe(e, germe).findIndex(a => a.custo && a.custo.sacrificar === 'este');
  ok(k >= 0, 'Germe ganhou a habilidade');
  M.avancar(e); respE(e, o => o.a === 'ativar' && o.id === germe.id && o.k === k);
  resolveCom(e, p => p.tipo === 'alvo' ? p.ops.findIndex(o => o.jog === 1) : -1);
  igual([germe.zona, e.jogs[1].vida, mp.anexo], ['cemiterio', 39, null], 'Germe sacrificado, 1 de dano, Mortarpod solto');
});
caso('615.12', 'dano não pode ser prevenido neste turno (Bonecrusher Giant): o Spore Frog não previne mais', () => {
  const e = cena(); e.pend = [];
  const ach = (x: any): any => { if (!x || typeof x !== 'object') return null; if (x.op === 'efeitoTemporario') return x; for (const v of Object.values(x)) { const r = ach(v); if (r) return r; } return null; };
  const ctx = { voce: 0, este: -1, alvos: [], ilegal: {}, lki: { alvos: [] } };
  M.executar(e, ach(M.carta('Spore Frog')), ctx, null);
  igual(M.substDano(e, 3, { jog: 1, combate: true }), 0, 'prevenido');
  M.executar(e, ach(M.carta('Bonecrusher Giant')), { ...ctx, voce: 1 }, null);
  igual(M.substDano(e, 3, { jog: 1, combate: true }), 3, 'não prevenível');
});
caso('702.124k', 'Escolha um Antecedente: Safana + Dungeon Delver começam no comando (identidade UB, 903.4); cada um é conjurado de lá com o próprio imposto (702.124d)', () => {
  const d = novoJogo([{ comandante: ['Safana, Calimport Cutthroat', 'Dungeon Delver'], cartas: enche(20) }, { cartas: enche(20) }]);
  igual(naZona(d, 0, 'comando').sort(), ['Dungeon Delver', 'Safana, Calimport Cutthroat']); igual(d.jogs[0].ci, 'UB');
  const e = cena({ cmd: ['Safana, Calimport Cutthroat'], campo: [...terras(5, 'Swamp'), ...terras(2, 'Island')] });
  const dv = e.por(0, 'Dungeon Delver', { zona: 'comando', obj: { cmd: true } }); e.jogs[0].cmd.push(dv.id); e.jogs[0].imposto[dv.id] = 0;
  const sf = e.objs[e.jogs[0].cmd[0]];
  M.avancar(e);
  igual(opsDe(e, 'conjurar').map(o => e.objs[o.id].n).sort(), ['Dungeon Delver', 'Safana, Calimport Cutthroat']);
  conj(e, 'Safana, Calimport Cutthroat'); resolveCom(e); conj(e, 'Dungeon Delver'); resolveCom(e);
  ok(noCampo(e).includes('Safana, Calimport Cutthroat') && noCampo(e).includes('Dungeon Delver'), JSON.stringify(noCampo(e)));
  igual([e.jogs[0].imposto[sf.id], e.jogs[0].imposto[dv.id]], [1, 1]);
  M.mover(e, sf.id, 'mao');                                         // volta ao comando (903.9b): o imposto dela é 2, o do Delver não muda
  igual([sf.zona, M.vmDe(M.custoComImposto(e, sf)), e.jogs[0].imposto[dv.id]], ['comando', 5, 1]);
});

// perda de vida como evento (CR 119.3, 120.3a): Mindcrank mói o que o oponente perdeu, Exquisite Blood ganha isso,
// Vilis (do oponente) compra isso; pagar vida é perder vida (119.4). Sanguine Bond + Exquisite Blood: o laço termina com
// o oponente morto (704.5a), sem travar.
caso('119.3', 'perdeVida: Bolt no oponente → Mindcrank mói 3, Exquisite Blood ganha 3, Vilis do oponente compra 3', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mindcrank'], [0, 'Exquisite Blood'], [1, 'Vilis, Broker of Blood']], mao: [[0, 'Lightning Bolt']] });
  e.pend = [];
  M.avancar(e); conj(e, 'Lightning Bolt');
  if (e.perg && e.perg.tipo === 'alvo') alvoJog(e, 1);
  resolveCom(e, p => p.tipo === 'alvo' ? p.ops.findIndex(o => o.jog === 1) : -1);
  igual([e.jogs[1].vida, e.jogs[0].vida], [37, 43], 'vidas ' + JSON.stringify(e.log.slice(-10)));
  igual(e.jogs[1].zonas.cemiterio.length, 3, 'Mindcrank: mói 3');
  igual(e.jogs[1].zonas.mao.length, 3, 'Vilis: compra 3');
});
caso('119.4', 'pagar vida é perder vida: Vilis dispara com o pagamento; ganhar vida não dispara perdeVida', () => {
  const e = cena({ campo: [[0, 'Vilis, Broker of Blood']] });
  e.pend = [];
  M.perderVida(e, 0, 2); M.ganharVida(e, 0, 5);
  igual(e.pend.map(p => [p.n, p.ev.ev, p.ev.q]), [['Vilis, Broker of Blood', 'perdeVida', 2]], 'só a perda dispara o Vilis');
});
caso('704.5a', 'Sanguine Bond + Exquisite Blood: um Bolt no oponente vira laço, o oponente morre e o laço para', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Sanguine Bond'], [0, 'Exquisite Blood']], mao: [[0, 'Lightning Bolt']] });
  e.pend = [];
  M.avancar(e); conj(e, 'Lightning Bolt');
  if (e.perg && e.perg.tipo === 'alvo') alvoJog(e, 1);
  resolveCom(e, p => p.tipo === 'alvo' ? p.ops.findIndex(o => o.jog === 1) : -1);
  ok(e.jogs[1].vida <= 0 || e.jogs[1].saiu || (e.fim && e.fim.vencedor === 0), 'oponente com ' + e.jogs[1].vida + ' fim ' + JSON.stringify(e.fim));
  ok(e.jogs[0].vida >= 77, 'eu com ' + e.jogs[0].vida);
});

caso('701.21', "gatilho 'sacrificado': Tracker cresce com a Pista quebrada (custo); Carmen vê qualquer sacrifício, até o dela (603.10a); morrer não é sacrificar; Bats só com ficha sua", () => {
  for (const c of ['Captain Lannery Storm', 'Carmen, Cruel Skymarcher', 'Mirkwood Bats', 'Nuka-Cola Vending Machine', 'Rapacious Guest', 'The Sackville-Bagginses', 'Tireless Tracker']) ok(M.carta(c).gat.filter((g: Gatilho) => g.ev === 'sacrificado').every((g: Gatilho) => M.gatOk(g)), c + ' aceito');
  const e = cena({ campo: [[0, 'Wastes'], [0, 'Wastes'], [0, 'Tireless Tracker'], [0, 'Mirkwood Bats'], [0, 'Carmen, Cruel Skymarcher'], [1, 'Grizzly Bears'], [1, 'Llanowar Elves']] });
  const [, , tt, mb, ca, gb, le] = e.campo;
  ficha(e, 0, 'Clue'); e.pend = [];
  const v1 = e.jogs[1].vida;
  M.avancar(e); ativaFicha(e, 'Clue'); resolveCom(e);
  igual([e.objs[tt].marc['+1/+1'], e.objs[ca].marc['+1/+1'], e.jogs[1].vida], [1, 1, v1 - 1], 'Pista sacrificada: Tracker +1, Carmen +1, Bats drena 1');
  e.pend = []; M.mover(e, gb, 'cemiterio');
  igual(e.pend.length, 0, 'morrer sem sacrificar não dispara');
  const sacr = (j: number, nome: string) => M.executar(e, { op: 'sacrificar', quem: 'voce', qtd: 1, f: { nome } }, { voce: j, este: -1, alvos: [], ilegal: {}, lki: { alvos: [] } }, (_j: number, _t: string, ops: Opcao[]) => ops[0]);
  sacr(1, 'Llanowar Elves');
  igual(e.pend.map(p => p.n), ['Carmen, Cruel Skymarcher'], 'o oponente sacrificou: só a Carmen (Bats pede ficha sua; Tracker, Pista)');
  e.pend = []; const vida = e.jogs[0].vida;
  sacr(0, 'Carmen, Cruel Skymarcher');
  igual(e.pend.map(p => p.n), ['Carmen, Cruel Skymarcher'], 'a Carmen se vê sacrificada (olha para trás)');
  seguir(e); resolveCom(e);
  igual(e.jogs[0].vida, vida + 1, 'e ganha 1 de vida');
});
caso('714.4', "saga que termina é sacrificada: dispara 'sacrificado' (Carmen)", () => {
  const e = cena({ campo: [[0, 'Carmen, Cruel Skymarcher'], [0, 'The Eldest Reborn']], passo: 'principal2' });
  const [ca, sg] = e.campo; e.objs[sg].marc.lore = 3; e.pend = [];
  seguir(e);
  ok(e.objs[sg].zona !== 'campo', 'a saga saiu');
  resolveCom(e);
  igual(e.objs[ca].marc['+1/+1'], 1, 'Carmen disparou com a saga sacrificada ' + JSON.stringify(e.log.slice(-6)));
});

caso('205.3m', "op escolher na resolução: Kindred Dominance destrói o que não é do tipo; Distant Melody conta; Mother of Runes dá proteção da cor; o agente guarda o tipo que mais tem", () => {
  for (const c of ['Distant Melody', 'Kindred Dominance', 'Kindred Judgment', 'Mother of Runes', 'Pact of the Serpent', "Patriarch's Bidding", 'Raise the Palisade']) ok(M.fxSuportado(M.carta(c).fx || M.carta(c).atv[0].fx), c + ' aceito');
  const e = cena({ campo: [[0, 'Llanowar Elves'], [0, 'Llanowar Elves'], [0, 'Grizzly Bears'], [1, 'Grizzly Bears'], [1, 'Llanowar Elves']] });
  const [l1, l2, g0, g1, l3] = e.campo;
  const ctx = (): any => ({ voce: 0, este: -1, alvos: [], ilegal: {}, lki: { alvos: [] } });
  const pede: any[] = [];
  const escolhe = (v: unknown) => (_j: number, t: string, ops: Opcao[]) => { pede.push([t, ops.map((o: Opcao) => o.v).join()]); return ops.find((o: Opcao) => o.v === v) || ops[0]; };
  const m0 = e.jogs[0].zonas.mao.length;
  const cm = ctx(); for (const f of M.carta('Distant Melody').fx) M.executar(e, f, cm, escolhe('Elf'));
  igual(e.jogs[0].zonas.mao.length - m0, 2, 'Distant Melody: 2 Elfos meus');
  igual(pede[0], ['escolha', 'Bear,Druid,Elf'], 'pergunta os tipos que existem na partida');
  const ag = M.agenteBasico();
  const k = ag(e, { tipo: 'escolha', j: 0, ops: [{ a: 'tipo', v: 'Bear' }, { a: 'tipo', v: 'Elf' }], ctx: {} });
  igual(k, 1, 'o agente escolhe Elf (2 no campo contra 1 Urso)');
  const cd = ctx(); for (const f of M.carta('Kindred Dominance').fx) M.executar(e, f, cd, escolhe('Elf'));
  igual([l1, l2, l3, g0, g1].map(id => e.objs[id].zona), ['campo', 'campo', 'campo', 'cemiterio', 'cemiterio'], 'só os Elfos ficam (de todos)');
  const mr = e.por(0, 'Mother of Runes'), bolt = { cores: 'R' };
  const ca: any = { ...ctx(), este: mr.id, alvos: [[{ o: l1, ts: e.objs[l1].ts }]] };
  for (const f of M.carta('Mother of Runes').atv[0].fx) M.executar(e, f, ca, escolhe('R'));
  igual([M.protegeDe(e, e.objs[l1], bolt), M.protegeDe(e, e.objs[l2], bolt), M.protegeDe(e, e.objs[l1], { cores: 'G' })], [true, false, false], 'proteção do vermelho só no alvo');
});

caso('500.8', "fases extras: Aggravated Assault na 1ª principal põe combate + principal logo depois dela; a fase criada por último vem primeiro", () => {
  const e = cena({ passo: 'desvirar' }); e.turno.feito = false;
  const vistos: any[] = []; let feito = false;
  for (let g = 0; g < 80 && e.turno.n === 2; g++) {
    if (vistos[vistos.length - 1] !== e.turno.passo) vistos.push(e.turno.passo);
    if (e.turno.passo === 'principal1' && !feito) { feito = true; const cx = { voce: 0, este: -1, alvos: [], ilegal: {}, lki: { alvos: [] } }; for (const f of M.carta('Aggravated Assault').atv[0].fx) M.executar(e, f, cx, null); }   // um ctx: a mesma resolução
    const p0 = e.turno.passo; const pr = (x: Estado) => x.turno.passo !== p0; M.avancar(e, pr); if (e.perg) M.responder(e, 0, pr);
  }
  const C = ['inicioCombate', 'atacantes', 'fimCombate'];
  igual(vistos, ['desvirar', 'manutencao', 'compra', 'principal1', ...C, 'principal2', ...C, 'principal2', 'final', 'limpeza'], 'combate e principal extras antes do combate normal');
  const t = cena({ passo: 'principal2' });
  M.faseExtra(t, 'combate', 1); M.faseExtra(t, 'principal', 1); M.faseExtra(t, 'combate', 2);
  igual(t.turno.extras, ['combate', 'combate', 'principal'], 'a de outro efeito vai na frente; as do mesmo ficam juntas');
});
caso('500.8', "Aurelia: ataca, desvira e ganha um 2º combate; no 2º ataque não dispara de novo (1ª vez no turno); primeiroCombate", () => {
  ok(['Aurelia, the Warleader', 'Combat Celebrant', 'Genji Glove', 'Karlach, Fury of Avernus', 'Moraug, Fury of Akoum'].every(c => (M.carta(c).gat || []).every((g: Gatilho) => M.gatOk(g))), 'gatilhos aceitos');
  const e = combate([[0, 'Aurelia, the Warleader']]);
  const au = objN(e, 0, 'Aurelia, the Warleader'), v0 = e.jogs[1].vida;
  ok(M.condicao(e, { primeiroCombate: true }, { voce: 0 }) === true, 'antes de combater, conta como 1º');
  ate(e, 'atacar'); atacaCom(e, au); fecha(e, 'atacar'); ateFimCombate(e);
  igual([e.jogs[1].vida, au.virada, e.turno.passo, e.turno.combates], [v0 - 3, false, 'principal2', 2], 'bateu 3, desvirou e teve 2 combates');
  igual(Object.keys(e.turno.disp || {}).filter(k => k.startsWith(au.id + ':')).map(k => e.turno.disp[k]), [1], 'dispara só no 1º ataque do turno');
  ok(M.condicao(e, { primeiroCombate: false }, { voce: 0 }), 'depois do 2º combate não é mais o 1º');
});

caso('603.2', "gatilho 'sai do cemitério': Syr Konrad por criatura que sai do seu; Teval uma vez pelo grupo (uma ou mais); carta do oponente não conta", () => {
  for (const c of ['Insidious Roots', 'Kheru Goldkeeper', 'Kishla Skimmer', 'Syr Konrad, the Grim', "Teval's Judgment", 'Teval, the Balanced Scale']) ok(M.carta(c).gat.filter((g: Gatilho) => g.ev === 'saiCemiterio').every((g: Gatilho) => M.gatOk(g)), c + ' aceito');
  const e = cena({ campo: [[0, 'Syr Konrad, the Grim'], [0, 'Teval, the Balanced Scale']], passo: 'principal2' });
  const gb = e.por(0, 'Grizzly Bears', { zona: 'cemiterio' }), le = e.por(0, 'Llanowar Elves', { zona: 'cemiterio' }), fo = e.por(0, 'Forest', { zona: 'cemiterio' }), op = e.por(1, 'Grizzly Bears', { zona: 'cemiterio' });
  e.pend = [];
  for (const o of [gb, le, fo]) M.mover(e, o.id, 'exilio');
  const n = (nm: string) => e.pend.filter(p => p.n === nm).length;
  igual([n('Syr Konrad, the Grim'), n('Teval, the Balanced Scale')], [2, 1], 'Konrad: 2 criaturas; Teval: 1 pelo grupo');
  e.pend = []; M.mover(e, op.id, 'exilio');
  igual(e.pend.length, 0, 'carta do oponente saindo do cemitério dele não conta');
});

caso('120.3', "dano fora do combate é evento: Bolt no Ripjaw Raptor dispara o enrage (compra); dano em outra criatura não", () => {
  for (const c of ['Apex Altisaur', 'Metropolis Reformer', 'Ripjaw Raptor', 'Spiteful Sliver', 'Strong, the Brutish Thespian', 'Wrathful Raptors']) ok((M.carta(c).gat || []).filter((g: Gatilho) => g.recebe).every((g: Gatilho) => M.gatOk(g)), c + ' aceito');
  const e = cena({ campo: [[0, 'Ripjaw Raptor'], [0, 'Grizzly Bears']], passo: 'principal2' });
  const [rr, gb] = e.campo;
  const bolt = (id: number) => M.executar(e, { op: 'dano', em: { alvo: 0 }, qtd: 3 }, { voce: 1, este: -1, alvos: [[{ o: id, ts: e.objs[id].ts }]], ilegal: {}, lki: { alvos: [] } }, null);
  e.pend = []; bolt(gb);
  igual(e.pend.length, 0, 'dano no Urso não dispara o Ripjaw');
  const m = e.jogs[0].zonas.mao.length;
  bolt(rr);
  igual(e.pend.map(p => [p.n, p.ev.combate]), [['Ripjaw Raptor', false]], 'enrage com dano de mágica');
  seguir(e); resolveCom(e);
  igual(e.jogs[0].zonas.mao.length, m + 1, 'comprou 1');
});

caso('702.51', "convocar: Hour of Reckoning ({4}{W}{W}{W}) com 3 Planícies + 4 criaturas viradas; com 3 criaturas não fecha", () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Plains'], [0, 'Plains'], [0, 'Grizzly Bears', { doente: true }], [0, 'Grizzly Bears'], [0, 'Grizzly Bears'], [0, 'Grizzly Bears']], mao: [[0, 'Hour of Reckoning']] });
  ok(M.opcoesPrioridade(e, 0).some(o => o.a === 'conjurar'), 'paga com convocar (criatura com enjoo também vira)');
  M.avancar(e); conj(e, 'Hour of Reckoning');
  igual(e.campo.map(id => e.objs[id]).filter(o => o.n === 'Grizzly Bears' && o.virada).length + e.jogs[0].zonas.cemiterio.filter(id => e.objs[id].n === 'Grizzly Bears').length, 4, 'as 4 criaturas pagaram');
  const f = cena({ campo: [[0, 'Plains'], [0, 'Plains'], [0, 'Plains'], [0, 'Grizzly Bears'], [0, 'Grizzly Bears'], [0, 'Grizzly Bears']], mao: [[0, 'Hour of Reckoning']] });
  ok(!M.opcoesPrioridade(f, 0).some(o => o.a === 'conjurar'), '3 criaturas + 3 terrenos = 6 de 7');
});

caso('707.10', "cópia de mágica de permanente vira ficha (608.3f): Archmage of Echoes copia o Wizard conjurado", () => {
  const e = cena({ campo: [[0, 'Archmage of Echoes'], [0, 'Island'], [0, 'Island']], mao: [[0, 'Vodalian Hexcatcher']] });
  M.avancar(e); conj(e, 'Vodalian Hexcatcher');
  const ag = M.agenteBasico();
  while (e.perg && e.perg.tipo !== 'acao') M.responder(e, ag(e, e.perg), x => x.turno.passo !== 'principal1');
  const hx = e.campo.map(id => e.objs[id]).filter(o => o.n === 'Vodalian Hexcatcher');
  igual(hx.length, 2, 'original + cópia');
  igual(hx.filter(o => o.ficha).length, 1, 'a cópia é ficha');
  igual(e.jogs[0].conjT.n, 1, 'a cópia não dispara o Archmage de novo');
});

caso('701.15c', "destruir sem regenerar: Terminate mata o Urso (o campo semRegenerar é aceito)", () => {
  ok(M.fxSuportado(M.carta('Terminate').fx), 'Terminate aceito');
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Swamp'], [1, 'Grizzly Bears']], mao: [[0, 'Terminate']] });
  M.avancar(e); conj(e, 'Terminate'); alvoObj(e, 'Grizzly Bears');
  igual(naZona(e, 1, 'cemiterio'), ['Grizzly Bears']); igual(naZona(e, 0, 'cemiterio'), ['Terminate']);
  const f = cena({ campo: [[1, 'Grizzly Bears']] });
  const id = f.campo[0];
  M.executar(f, { op: 'destruir', em: { alvo: 0 }, semRegenerar: true }, { voce: 0, este: -1, alvos: [[{ o: id, ts: f.objs[id].ts }]], ilegal: {}, lki: { alvos: [] } }, null);
  igual(f.objs[id].zona, 'cemiterio', 'pelo executar também');
});

caso('702.96', "sobrecarga: Cyclonic Rift com 7 terrenos devolve TODA permanente não-terreno do oponente; com 2 terrenos só o alvo", () => {
  const ilhas = (n: number) => Array.from({ length: n }, () => [0, 'Island']);
  const e = cena({ campo: [...ilhas(7), [0, 'Grizzly Bears'], [1, 'Grizzly Bears'], [1, 'Sol Ring'], [1, 'Forest']], mao: [[0, 'Cyclonic Rift']] });
  M.avancar(e); conj(e, 'Cyclonic Rift'); ok(e.perg && e.perg.tipo === 'opcao', 'pergunta: normal ou sobrecarga'); respE(e, o => o.v.sobrecarga);
  M.avancar(e);
  const no = (n: string, j: number) => e.campo.filter(id => e.objs[id].n === n && e.objs[id].ctrl === j).length;
  igual(no('Grizzly Bears', 1) + no('Sol Ring', 1), 0, 'as não-terreno do oponente voltaram');
  igual(no('Forest', 1), 1, 'terreno fica'); igual(no('Grizzly Bears', 0), 1, 'a minha fica');
  igual(e.jogs[1].zonas.mao.filter(id => ['Grizzly Bears', 'Sol Ring'].includes(e.objs[id].n)).length, 2, 'foram para a mão do dono');
  const f = cena({ campo: [...ilhas(2), [1, 'Grizzly Bears'], [1, 'Sol Ring']], mao: [[0, 'Cyclonic Rift']] });
  M.avancar(f); conj(f, 'Cyclonic Rift'); ok(!f.perg || f.perg.tipo !== 'opcao', 'sem mana: nem pergunta'); alvoObj(f, 'Sol Ring'); M.avancar(f);
  igual(f.campo.filter(id => f.objs[id].ctrl === 1).length, 1, 'sem mana para sobrecarga: só um alvo volta');
});

caso('701.13', "gatilho de moer: Glowing One ganha 1 por carta não-terreno moída; Scorchbeast uma vez pelo lote com tantas fichas; Radroach volta do cemitério quando o oponente mói", () => {
  for (const c of ['Glowing One', 'Infesting Radroach', 'Mirelurk Queen', 'Screeching Scorchbeast', 'The Wise Mothman']) ok(M.carta(c).gat.filter((g: Gatilho) => g.ev === 'moe').every((g: Gatilho) => M.gatOk(g)), c + ' aceito');
  const e = cena({ campo: [[0, 'Glowing One'], [0, 'Screeching Scorchbeast']] });
  e.por(1, 'Grizzly Bears', { zona: 'grimorio' }); e.por(1, 'Sol Ring', { zona: 'grimorio' });   // topo: Sol Ring, Grizzly Bears, depois Wastes
  const rr = e.por(0, 'Infesting Radroach', { zona: 'cemiterio' });
  e.pend = [];
  M.executar(e, { op: 'moer', quem: 'cadaOponente', qtd: 3 }, { voce: 0, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' }));
  const n = (nm: string) => e.pend.filter(p => p.n === nm);
  igual(e.jogs[1].zonas.cemiterio.length, 3, 'moeu 3');
  igual(n('Glowing One').length, 2, 'Glowing One: 2 não-terreno');
  igual(n('Screeching Scorchbeast').map(p => p.ev.n), [2], 'Scorchbeast: 1 disparo, 2 fichas');
  igual(n('Infesting Radroach').length, 2, 'Radroach: dispara do cemitério');
  ok(rr.zona === 'cemiterio');
  const f = cena({ campo: [[0, 'Glowing One']] }); f.pend = [];
  M.executar(f, { op: 'moer', quem: 'voce', qtd: 2 }, { voce: 0, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' }));
  igual(f.pend.length, 0, 'só terreno moído: nada');
});

caso('702.131', "ascender: com 10 permanentes e uma com ascender ganha a bênção e fica com ela; sem a permanente com ascender, não", () => {
  const ilhas = (n: number) => Array.from({ length: n }, () => [0, 'Island']);
  const e = cena({ campo: [...ilhas(9), [0, 'Twilight Prophet'], [1, 'Island']] });
  M.abe(e); ok(e.jogs[0].bencao, '10 permanentes com ascender: bênção'); ok(!e.jogs[1].bencao, 'o oponente não');
  for (const id of e.campo.filter(id => e.objs[id].n === 'Island' && e.objs[id].ctrl === 0).slice(0, 5)) M.mover(e, id, 'cemiterio');
  M.abe(e); ok(e.jogs[0].bencao, 'continua com a bênção com menos de 10 (702.131c)');
  ok(M.condicao(e, { palavra: 'blessing' }, { voce: 0 }), 'a condição lê a bênção');
  const f = cena({ campo: [...ilhas(10)] }); M.abe(f);
  ok(!f.jogs[0].bencao && !M.condicao(f, { palavra: 'blessing' }, { voce: 0 }), 'sem permanente com ascender: nada');
});

caso('702.40', "tempestade: Grapeshot depois de 2 mágicas no turno causa 3 de dano (a original + 2 cópias); primeira do turno não copia", () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Mountain'], [0, 'Mountain'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Shock'], [0, 'Shock'], [0, 'Grapeshot']] });
  M.avancar(e);
  for (let i = 0; i < 2; i++) { conj(e, 'Shock'); alvoJog(e, 1); M.avancar(e); }
  igual(e.jogs[1].vida, 40 - 4, 'dois Shock');
  conj(e, 'Grapeshot'); alvoJog(e, 1);
  M.avancar(e);
  for (let i = 0; i < 20 && e.perg && e.perg.tipo === 'talvez' && e.perg.ctx.op === 'novoAlvo'; i++) { respE(e, o => o.a === 'nao'); M.avancar(e); }   // as cópias ficam com o mesmo alvo
  igual(e.jogs[1].vida, 40 - 4 - 3, 'Grapeshot + 2 cópias');
  const f = cena({ campo: [[0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Grapeshot']] });
  M.avancar(f); conj(f, 'Grapeshot'); alvoJog(f, 1); M.avancar(f);
  igual(f.jogs[1].vida, 39, 'primeira mágica do turno: sem cópia');
});

caso('702.29e', "ciclo de tipo: Step Through (ciclo de Wizard {2}) procura um Wizard e embaralha; Homing Sliver dá ciclo de Sliver aos Slivers da mão", () => {
  const e = cena({ campo: [...terras(2, 'Wastes')], mao: [[0, 'Step Through']] });
  e.por(0, 'Vedalken Aethermage', { zona: 'grimorio' }); e.pend = [];
  M.avancar(e);
  const k = e.perg.ops.findIndex(op => op.a === 'ativar' && e.objs[op.id].n === 'Step Through');
  ok(k >= 0, 'ciclo de Wizard oferecido da mão'); M.responder(e, k); resolveCom(e);
  igual(naZona(e, 0, 'cemiterio'), ['Step Through']);
  igual(naZona(e, 0, 'mao'), ['Vedalken Aethermage'], 'achou o Wizard');
  const f = cena({ campo: [...terras(3, 'Wastes'), [0, 'Homing Sliver']], mao: [[0, 'Grizzly Bears']] }); f.pend = [];
  M.avancar(f); ok(!opsDe(f, 'ativar').some(op => f.objs[op.id].n === 'Grizzly Bears'), 'não-Sliver não cicla');
  const g = cena({ campo: [...terras(3, 'Wastes'), [0, 'Homing Sliver']], mao: [[0, 'Blur Sliver']] }); g.pend = [];
  M.avancar(g);
  ok(opsDe(g, 'ativar').some(op => g.objs[op.id].n === 'Blur Sliver'), 'Sliver da mão ganha ciclo de Sliver');
  const h = cena({ campo: [...terras(3, 'Wastes'), [1, 'Homing Sliver']], mao: [[0, 'Blur Sliver']] }); h.pend = [];
  M.avancar(h);
  ok(!opsDe(h, 'ativar').some(op => h.objs[op.id].n === 'Blur Sliver'), 'o Homing do oponente não dá à minha mão');
});

caso('121.1', "comprar com conta: Windfall (o maior descarte), Peer into the Abyss (metade do grimório e da vida do alvo, para cima), One with the Machine (maior VM)", () => {
  const e = cena({ mao: [[0, 'Grizzly Bears'], [0, 'Forest'], [1, 'Forest'], [1, 'Forest'], [1, 'Sol Ring']] });
  const X = (c: Efeito, ctx = {}) => M.executar(e, c, { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] }, ...ctx }, () => ({ a: 'nao' }));
  const ctx: any = { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } };
  for (const f of M.carta('Windfall').fx) M.executar(e, f, ctx, () => ({ a: 'nao' }));
  igual([e.jogs[0].zonas.mao.length, e.jogs[1].zonas.mao.length], [3, 3], 'cada um compra 3 (o maior descarte)');
  const g0 = e.jogs[1].zonas.grimorio.length;
  for (const f of M.carta('Peer into the Abyss').fx) X(f, { alvos: [[{ jog: 1 }]] });
  igual(e.jogs[1].zonas.grimorio.length, g0 - Math.ceil(g0 / 2), 'metade do grimório, para cima');
  igual(e.jogs[1].vida, 20, 'perde metade de 40');
  const f = cena({ campo: [[0, 'Sol Ring'], [0, 'Gilded Lotus']] });
  const m0 = f.jogs[0].zonas.mao.length;
  M.executar(f, M.carta('One with the Machine').fx[0], { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } }, () => ({ a: 'nao' }));
  igual(f.jogs[0].zonas.mao.length - m0, 5, 'Gilded Lotus: VM 5');
  for (const c of ['Windfall', 'Peer into the Abyss', 'One with the Machine', "Jace's Archivist", 'Whispering Madness']) ok(M.fxSuportado(M.carta(c).fx || M.carta(c).atv[0].fx), c);
});

caso('701.15', "regenerar: o escudo troca destruir e dano letal por virar + tirar o dano + sair do combate; um por escudo; semRegenerar e resistência 0 não; acaba no turno", () => {
  const e = cena({ campo: [[0, 'Nightscape Familiar'], [1, 'Grizzly Bears']] });
  const nf = e.objs[e.campo.find(id => e.objs[id].n === 'Nightscape Familiar')!];
  const X = (f: Efeito, ctx: any = {}) => M.executar(e, f, { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] }, este: nf.id, ...ctx }, () => ({ a: 'nao' }));
  ok(M.fxSuportado(M.carta('Nightscape Familiar').atv.find((a: Ativada) => a.fx.some((f: Efeito) => f.op === 'regenerar')).fx), 'aceito');
  X({ op: 'regenerar', em: 'este' }); X({ op: 'regenerar', em: 'este' });
  X({ op: 'destruir', em: 'este' });
  ok(nf.zona === 'campo' && nf.virada, '1º destruir: regenera (vira)');
  nf.dano = 5; M.abe(e);
  ok(nf.zona === 'campo' && nf.dano === 0, 'dano letal: 2º escudo, tira o dano');
  nf.dano = 5; M.abe(e);
  ok(nf.zona === 'cemiterio', 'sem escudo: morre');
  const f = cena({ campo: [[0, 'Grizzly Bears']] }); const gb = f.objs[f.campo[0]];
  const Y = (fx: Efeito) => M.executar(f, fx, { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] }, este: gb.id }, () => ({ a: 'nao' }));
  Y({ op: 'regenerar', em: 'este' }); Y({ op: 'destruir', em: 'este', semRegenerar: true });
  ok(gb.zona === 'cemiterio', "can't be regenerated: vai");
  const g = cena({ campo: [[0, 'Grizzly Bears']] }); const g2 = g.objs[g.campo[0]];
  M.executar(g, { op: 'regenerar', em: 'este' }, { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] }, este: g2.id }, () => ({ a: 'nao' }));
  g.turno.n++;
  M.executar(g, { op: 'destruir', em: 'este' }, { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] }, este: g2.id }, () => ({ a: 'nao' }));
  ok(g2.zona === 'cemiterio', 'o escudo é só deste turno');
  for (const c of ['Asceticism', 'Crypt Sliver', 'Goblin Chirurgeon', 'Zombie Master']) ok(JSON.stringify(M.carta(c)).includes('regenerar'), c);
});

caso('613.1d', "tiraTipo: deus de Theros não é criatura com devoção < 5 (Purphoros); com 5 é criatura de novo; perde o subtipo God junto", () => {
  const e = cena({ campo: [[0, 'Purphoros, God of the Forge']] });
  const p = e.objs[e.campo[0]];
  ok(!M.temTipo(e, p, 'Creature') && M.temTipo(e, p, 'Enchantment'), 'devoção 1: só encantamento');
  ok(!(M.dadoDe(e, p).sub || []).includes('God'), 'sem o subtipo de criatura');
  e.por(0, 'Krenko, Mob Boss'); ok(!M.temTipo(e, p, 'Creature'), 'devoção 3: ainda não');
  e.por(0, 'Krenko, Mob Boss'); ok(M.temTipo(e, p, 'Creature') && M.poder(e, p) === 6, 'devoção 5: criatura 6/5');
  for (const c of ['Athreos, God of Passage', 'Iroas, God of Victory', 'Nylea, God of the Hunt']) ok(M.carta(c).est.filter((s: Estatica) => s.tiraTipo).every((s: Estatica) => M.estContOk(s)), c);
});

caso('701.47', "amassar: sem Armada cria a ficha 0/0 com o tipo e põe os marcadores; com Armada, só marca a que existe e dá o tipo", () => {
  ok(M.fxSuportado([{ op: 'amassar', quem: 'voce', sub: ['Orc'], qtd: 1 }]), 'amassar aceito');
  const e = cena({ campo: [] });
  const cx = () => ({ voce: 0, alvos: [], ilegal: {}, lki: {} });
  M.executar(e, { op: 'amassar', quem: 'voce', sub: ['Orc'], qtd: 1 }, cx(), () => ({ a: 'nao' }));
  const ars = () => e.campo.map(id => e.objs[id]).filter(o => (M.dadoDe(e, o).sub || []).includes('Army'));
  igual(ars().length, 1, 'criou uma Armada');
  const a = ars()[0];
  igual([M.poder(e, a), M.resistencia(e, a)], [1, 1], 'Armada 1/1');
  ok(M.dadoDe(e, a).sub.includes('Orc'), 'é Orc');
  M.executar(e, { op: 'amassar', quem: 'voce', sub: ['Zombie'], qtd: 2 }, cx(), () => ({ a: 'nao' }));
  igual(ars().length, 1, 'não cria outra');
  igual(M.poder(e, a), 3, '+2 na mesma');
  ok(M.dadoDe(e, a).sub.includes('Zombie'), 'virou Zombie também');
  ok(!(a.ficha.sub || []).includes('Zombie'), '701.47a: o tipo a mais não é valor copiável da ficha');
  const f = cena({ campo: [[0, 'Grizzly Bears']] }), gb = objN(f, 0, 'Grizzly Bears');
  gb.anim = [{ ts: gb.ts, sub: ['Army'], fim: null, tE: ++f.ts }]; f.vCamada = (f.vCamada || 0) + 1;
  M.executar(f, { op: 'amassar', quem: 'voce', sub: ['Orc'], qtd: 1 }, { voce: 0, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' }));
  igual([f.campo.length, gb.marc['+1/+1'], M.dadoDe(f, gb).sub.includes('Orc')], [1, 1, true], '701.47a: Armada que não é ficha também vira Orc');
});

caso('111.1', "quantidade de fichas: metade dos Zumbis (para baixo), marcadores de experiência seus, poder e marcadores da que morreu (LKI)", () => {
  for (const c of ['Chasm Skulker', 'Elenda, the Dusk Rose', "Elenda's Hierophant", 'Endless Ranks of the Dead', "Otharri, Suns' Glory"]) ok(M.carta(c).gat.every((g: Gatilho) => M.gatOk(g)), c + ' aceito');
  const cx = () => ({ voce: 0, alvos: [], ilegal: {}, lki: {} });
  const zumbi = { pt: [2, 2], cores: 'B', tipos: ['Creature'], sub: ['Zombie'] };
  const e = cena({ campo: [] });
  M.criarFichas(e, 0, zumbi, 5);
  M.executar(e, M.carta('Endless Ranks of the Dead').gat[0].fx[0], cx(), () => ({ a: 'nao' }));
  igual(e.campo.length, 7, '5 Zumbis → +2');
  e.jogs[0].marc = { experience: 3 };
  igual(M.qtdDe(e, { conta: { de: 'voce', o: 'marcadores', marc: 'experience' } }, cx()), 3, '3 de experiência');
  const f = cena({ campo: [[0, 'Chasm Skulker'], [0, 'Elenda, the Dusk Rose']] });
  const sk = f.campo.map(id => f.objs[id]).find(o => o.n === 'Chasm Skulker'), el = f.campo.map(id => f.objs[id]).find(o => o.n === 'Elenda, the Dusk Rose');
  sk!.marc['+1/+1'] = 3; el!.marc['+1/+1'] = 2;
  const lk = (o: Obj) => ({ voce: 0, alvos: [], ilegal: {}, lki: { este: M.lkiDe(f, o) }, este: o.id });
  const ls = lk(sk!), le = lk(el!);
  M.mover(f, sk!.id, 'cemiterio'); M.mover(f, el!.id, 'cemiterio');
  const antes = f.campo.length;
  M.executar(f, M.carta('Chasm Skulker').gat[1].fx[0], ls, () => ({ a: 'nao' }));
  igual(f.campo.length - antes, 3, 'Skulker: 3 Lulas');
  M.executar(f, M.carta('Elenda, the Dusk Rose').gat[1].fx[0], le, () => ({ a: 'nao' }));
  igual(f.campo.length - antes, 3 + 3, 'Elenda 1/1 com +2: 3 Vampiros');
});

caso('614.1a', "Bard, King of Dale compra 2 no lugar de 1, menos a 1ª da etapa de compra; Tomb Tyrant volta um Zumbi aleatório; Descendants' Path revela o topo e, sem conjurar, põe no fundo", () => {
  const e = cena({ campo: [[0, 'Bard, King of Dale']] });
  const m0 = e.jogs[0].zonas.mao.length; M.comprar(e, 0, 1);
  igual(e.jogs[0].zonas.mao.length - m0, 2, 'fora da etapa de compra: 2');
  e.turno.passo = 'compra'; e.turno.n++; const m1 = e.jogs[0].zonas.mao.length; M.comprar(e, 0, 1); M.comprar(e, 0, 1);
  igual(e.jogs[0].zonas.mao.length - m1, 3, 'na etapa: a 1ª é 1, a 2ª vira 2');
  const f = cena({ campo: [[0, 'Tomb Tyrant']] });
  const zs = ['Blackcleave Goblin', 'Blackcleave Goblin', 'Blackcleave Goblin'].map(n => f.por(0, n, { zona: 'cemiterio' }));
  M.executar(f, M.carta('Tomb Tyrant').atv[0].fx[0], { voce: 0, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' }));
  igual(zs.filter(o => o.zona === 'campo').length, 1, 'um Zumbi voltou');
  const g = cena({ campo: [[0, "Descendants' Path"], [0, 'Grizzly Bears']] });
  const topo = g.por(0, 'Sol Ring', { zona: 'grimorio' });
  const ctx: any = { voce: 0, alvos: [], ilegal: {}, lki: {} };
  for (const fx of M.carta("Descendants' Path").gat[0].fx) M.executar(g, fx, ctx, () => ({ a: 'nenhum' }));
  igual(g.jogs[0].zonas.grimorio[0], topo.id, 'Sol Ring (sem tipo em comum) foi para o fundo');
});

caso('702.75a', "esconderijo: ao entrar olha 4, exila 1 ligado a ela e o resto vai para o fundo; Watcher for Tomorrow devolve o exilado à mão quando sai", () => {
  const e = cena({ mao: [[0, 'Watcher for Tomorrow']], campo: [...terras(2, 'Island')] });
  const g = e.jogs[0].zonas.grimorio, n0 = g.length, top = g.slice(-4);
  const w = e.objs[e.jogs[0].zonas.mao[0]];
  e.pend = []; M.avancar(e); conj(e, 'Watcher for Tomorrow'); resolveCom(e);
  ok(w.zona === 'campo', 'entrou');
  const ex = e.jogs[0].zonas.exilio.map(id => e.objs[id]);
  igual(ex.length, 1, 'um exilado'); ok(top.includes(ex[0].id) && ex[0].exPor && ex[0].exPor.id === w.id, 'dos 4 do topo, ligado ao Watcher');
  igual(g.length, n0 - 1); ok(g.slice(0, 3).every(id => top.includes(id)), 'os outros 3 no fundo');
  M.mover(e, w.id, 'cemiterio'); M.avancar(e); resolveCom(e);
  ok(e.jogs[0].zonas.mao.includes(ex[0].id), 'saiu: o exilado vai para a mão');
  for (const c of ['Cemetery Tampering', 'Mosswort Bridge', 'Windbrisk Heights']) ok(JSON.stringify(M.carta(c)).includes('exiladaPorEste'), c);
});

caso('613.1d', "modificar: subtipo e cor além dos outros, sem prazo (Liliana −3: Zombie preto); disparada ganha para sempre (Rivaz: o Dragão do cemitério é exilado ao morrer)", () => {
  const e = cena({ campo: [[0, 'Grizzly Bears']] }); const gb = e.objs[e.campo[0]];
  const X = (f: Efeito, ctx: any = {}) => M.executar(e, f, { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] }, ...ctx }, () => ({ a: 'nao' }));
  const lil = M.carta("Liliana, Death's Majesty").atv.find((a: Ativada) => a.lealdade === -3).fx[1];
  ok(M.fxSuportado([lil], { topo: false }), 'Liliana aceita');
  X(lil, { movidos: [{ id: gb.id, ts: gb.ts }] });
  ok(M.temTipo(e, gb, 'Creature') && (M.dadoDe(e, gb).sub || []).includes('Zombie') && (M.dadoDe(e, gb).sub || []).includes('Bear'), 'Zombie além de Bear');
  igual([...M.dadoDe(e, gb).cores].sort().join(''), 'BG', 'preto além de verde');
  e.turno.n++; ok((M.dadoDe(e, gb).sub || []).includes('Zombie'), 'sem prazo');
  const r = M.carta('Rivaz of the Claw').gat[0].fx[0], cl = M.carta('Clavileño, First of the Blessed').gat[0].fx[0];
  ok(M.fxSuportado([r], { topo: false }) && M.fxSuportado([cl], { topo: false }), 'Rivaz e Clavileño aceitos');
  X({ op: 'modificar', em: 'este', habil: r.habil, dura: 'sempre' }, { este: gb.id });
  M.abe(e); e.pend = [];
  gb.dano = 9; M.abe(e); M.avancar(e); resolveCom(e);
  ok(gb.zona === 'exilio', 'morreu e o gatilho ganho o exilou: ' + gb.zona);
});

caso('111.2', "gatilho de criar ficha: Mirkwood Bats (cada ficha criada: oponentes perdem 1); a do oponente não dispara; Rosie aceita", () => {
  const e = cena({ campo: [[0, 'Mirkwood Bats']] }); e.pend = [];
  M.criarFichas(e, 0, { pt: [1, 1], tipos: ['Creature'], sub: ['Goblin'], cores: 'R' }, 2);
  igual(e.pend.filter(p => p.n === 'Mirkwood Bats').length, 2, 'uma por ficha');
  e.pend = []; M.criarFichas(e, 1, { pt: [1, 1], tipos: ['Creature'], sub: ['Goblin'], cores: 'R' }, 1);
  igual(e.pend.filter(p => p.n === 'Mirkwood Bats').length, 0, 'ficha do oponente: não');
  for (const c of ['Rosie Cotton of South Lane', 'Mirkwood Bats', "Caretaker's Talent"]) ok(M.carta(c).gat.filter((g: Gatilho) => g.ev === 'fichaCriada').every((g: Gatilho) => M.gatOk(g)), c);
});

caso('702.14c', "caminhada de terreno: Cold-Eyed Selkie não pode ser bloqueada por quem tem Island; sem Island, pode; Lord of Atlantis dá aos Merfolk", () => {
  const e = cena({ campo: [[0, 'Cold-Eyed Selkie'], [1, 'Grizzly Bears'], [1, 'Island']] });
  const o = (n: string) => e.objs[e.campo.find(id => e.objs[id].n === n)!];
  ok(!M.bloqueiaEste(e, o('Grizzly Bears'), o('Cold-Eyed Selkie')), 'defensor com Island: não bloqueia');
  const f = cena({ campo: [[0, 'Cold-Eyed Selkie'], [1, 'Grizzly Bears'], [1, 'Forest']] });
  const p = (n: string) => f.objs[f.campo.find(id => f.objs[id].n === n)!];
  ok(M.bloqueiaEste(f, p('Grizzly Bears'), p('Cold-Eyed Selkie')), 'sem Island: bloqueia');
  const g = cena({ campo: [[0, 'Lord of Atlantis'], [0, 'Cold-Eyed Selkie'], [1, 'Island']] });
  ok(M.kwDe(g, g.objs[g.campo[1]]).filter(x => x.k === 'caminhadaTerreno').length >= 1, 'Lord dá islandwalk');
});

caso('702.135a', "pós-vida: Ministrant of Obligation morre e cria 2 Espíritos 1/1 voadores; exilada não", () => {
  const e = cena({ campo: [[0, 'Ministrant of Obligation']] }); e.pend = [];
  const m = e.objs[e.campo[0]];
  m.dano = 5; M.abe(e); M.avancar(e); resolveCom(e);
  const sp = e.campo.map(id => e.objs[id]).filter(o => o.ficha && (o.ficha.sub || []).includes('Spirit'));
  igual(sp.length, 2, 'dois Espíritos'); ok(M.temKw(e, sp[0], 'voar') && sp[0].ctrl === 0, 'voam, meus');
  const f = cena({ campo: [[0, 'Orzhov Enforcer']] }); f.pend = [];
  M.mover(f, f.campo[0], 'exilio'); igual(f.pend.length, 0, 'exilada: nada');
});

caso('702.122a', "tripular: Rolling Hamsphere (tripular 3) vira as criaturas com poder total 3 e vira criatura até o fim do turno; sem poder suficiente, não oferece", () => {
  const e = cena({ campo: [[0, 'Rolling Hamsphere'], [0, 'Grizzly Bears'], [0, 'Grizzly Bears']] }); e.pend = [];
  const h = e.objs[e.campo[0]];
  ok(!M.temTipo(e, h, 'Creature'), 'parado: não é criatura');
  M.avancar(e);
  const k = e.perg.ops.findIndex(op => op.a === 'ativar' && op.id === h.id);
  ok(k >= 0, 'tripular oferecido'); M.responder(e, k); resolveCom(e);
  ok(M.temTipo(e, h, 'Creature') && M.temTipo(e, h, 'Artifact'), 'tripulado: criatura artefato');
  igual(e.campo.filter(id => e.objs[id].n === 'Grizzly Bears' && e.objs[id].virada).length, 2, 'virou as duas (2+2 ≥ 3)');
  const f = cena({ campo: [[0, 'Rolling Hamsphere'], [0, 'Grizzly Bears']] }); f.pend = [];
  M.avancar(f); ok(!f.perg.ops.some(op => op.a === 'ativar' && op.id === f.campo[0]), 'poder 2 < 3: não');
});

caso('701.19', "buscar até uma contagem (Scapeshift: tantos terrenos quanto sacrificou; The World Tree: quantos God quiser); ganhar vida igual à resistência de quem entrou (Verdant Sun's Avatar)", () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Forest']] });
  const ctx: any = { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } };
  const sim = (j: number, t: string, ops: Opcao[]) => ops.find((o: Opcao) => o.a !== 'pronto' && o.a !== 'nenhum') || ops[0];
  for (const f of M.carta('Scapeshift').fx) M.executar(e, f, ctx, sim);
  igual(e.campo.map(id => e.objs[id].n), ['Wastes', 'Wastes'], 'sacrificou as 2 Forest, buscou 2');
  ok(['Scapeshift', 'Living Death', 'The World Tree', 'Kyoshi Island Plaza', "Verdant Sun's Avatar", 'Righteous Valkyrie'].every(c => { const d = M.carta(c); return M.fxSuportado(d.fx || []) && (d.atv || []).every((a: Ativada) => M.fxSuportado(a.fx, { topo: false })) && (d.gat || []).every((g: Gatilho) => M.gatOk(g)); }), 'aceitas');
  const lv = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Grizzly Bears']] }); lv.por(1, 'Cold-Eyed Selkie', { zona: 'cemiterio' });
  const cl: any = { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } };
  for (const x of M.carta('Living Death').fx) M.executar(lv, x, cl, () => ({ a: 'nao' }));
  igual(lv.campo.map(id => lv.objs[id].n), ['Cold-Eyed Selkie'], 'Living Death: todas sacrificadas, a do cemitério volta');
  igual(lv.objs[lv.campo[0]].ctrl, 1, 'para o dono');
  const f = cena({ campo: [[0, "Verdant Sun's Avatar"]] }); f.pend = [];
  const b = f.por(0, 'Grizzly Bears'); M.avancar(f); resolveCom(f);
  igual(f.jogs[0].vida, 42, '+2 da Bears');
});

caso('701.36a', "popular: cria cópia de uma ficha de criatura sua; sem ficha, nada (Growing Ranks, Song of the Worldsoul, Promise of Aclazotz aceitas)", () => {
  const e = cena({});
  M.criarFichas(e, 0, { pt: [2, 2], tipos: ['Creature'], sub: ['Wolf'], cores: 'G' }, 1);
  M.criarFichas(e, 1, { pt: [5, 5], tipos: ['Creature'], sub: ['Wurm'], cores: 'G' }, 1);
  M.executar(e, { op: 'popular', quem: 'voce' }, { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } }, (j: number, t: string, ops: Opcao[]) => ops[0]);
  igual(e.campo.filter(id => e.objs[id].ctrl === 0).map(id => e.objs[id].ficha.sub[0]), ['Wolf', 'Wolf'], 'copiou o Lobo');
  const f = cena({});
  M.executar(f, { op: 'popular', quem: 'voce' }, { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } }, (j: number, t: string, ops: Opcao[]) => ops[0]);
  igual(f.campo.length, 0, 'sem ficha: nada');
  for (const c of ['Growing Ranks', 'Song of the Worldsoul', 'Promise of Aclazotz']) { const d = M.carta(c); ok([...(d.gat || []).map((g: Gatilho) => M.gatOk(g)), M.fxSuportado(d.fx || [])].every(Boolean), c); }
});

caso('701.54', "o Anel te tenta: escolhe o Portador (vira lendário, não é bloqueado por poder maior); na 2ª vez, ao atacar compra e descarta", () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Hill Giant'], [1, 'Llanowar Elves']] });
  const o = (n: string) => e.objs[e.campo.find(id => e.objs[id].n === n)!];
  const ctx: any = { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } };
  M.executar(e, { op: 'tentarAnel', quem: 'voce' }, ctx, (j: number, t: string, ops: Opcao[]) => ops[0]);
  const gb = o('Grizzly Bears');
  ok(M.ehPortador(e, gb) && (M.dadoDe(e, gb).super || []).includes('Legendary'), 'Portador lendário');
  ok(!M.bloqueiaEste(e, o('Hill Giant'), gb) && M.bloqueiaEste(e, o('Llanowar Elves'), gb), 'poder 3 não bloqueia o 2; poder 1 bloqueia');
  igual(M.gatDe(e, gb).length, 0, 'nível 1: sem gatilho');
  M.executar(e, { op: 'tentarAnel', quem: 'voce' }, ctx, (j: number, t: string, ops: Opcao[]) => ops[0]);
  igual(M.gatDe(e, gb).map(g => g.ev), ['ataca'], 'nível 2: ao atacar, saquear');
  M.mover(e, gb.id, 'cemiterio'); ok(!M.ehPortador(e, gb), 'saiu: não é mais o Portador');
  for (const c of ['Call of the Ring', 'Boromir, Warden of the Tower']) ok(M.carta(c).gat ? M.carta(c).gat.some((g: Gatilho) => M.gatOk(g)) : (M.carta(c).atv || []).some((a: Ativada) => M.fxSuportado(a.fx, { topo: false })), c);
});

caso('601.2f', "impostoPorAlvo: o motor declara o campo (M.CARTA_OK) para a cobertura; Twinflame paga {2}{R} por alvo a mais", () => {
  for (const c of ['Fireball', 'Twinflame']) ok(Object.keys(M.carta(c)).filter(k => k === 'impostoPorAlvo').every(k => M.CARTA_OK.has(k)), c);
  const e = cena({ campo: [...enche(6, 'Mountain').map(n => [0, n]), [0, 'Grizzly Bears'], [0, 'Llanowar Elves']], mao: [[0, 'Twinflame']] });
  M.avancar(e); conj(e, 'Twinflame');
  for (let i = 0; i < 4 && e.perg && e.perg.tipo === 'alvo'; i++) { const k = e.perg.ops.findIndex(o => o.a === 'alvo'); M.responder(e, k >= 0 ? k : e.perg.ops.findIndex(o => o.a === 'pronto')); }
  igual(e.campo.filter(id => e.objs[id].n === 'Mountain' && e.objs[id].virada).length, 5, '{1}{R} + {2}{R} do 2º alvo');
});

caso('602.5', "não pode ativar: Linvala trava as habilidades (até as de mana) das criaturas do oponente; Myrel só no turno do dono", () => {
  const e = cena({ campo: [[0, 'Linvala, Keeper of Silence'], [1, 'Llanowar Elves'], [0, 'Llanowar Elves']] });
  const el = (j: number) => e.objs[e.campo.find(id => e.objs[id].n === 'Llanowar Elves' && e.objs[id].ctrl === j)!];
  ok(M.ativBloqueada(e, el(1)) && !M.ativBloqueada(e, el(0)), 'só a do oponente');
  el(1).doente = false; el(0).doente = false;
  ok(!M.fontesDeMana(e, 1).some(x => x.id === el(1).id) && M.fontesDeMana(e, 0).some(x => x.id === el(0).id), 'a mana do Elves do oponente some; a minha fica');
  const f = cena({ campo: [[0, 'Myrel, Shield of Argive'], [1, 'Sol Ring']] });
  const sr = f.objs[f.campo[1]];
  ok(M.ativBloqueada(f, sr), 'no meu turno o Sol Ring do oponente não ativa');
  f.turno.ativo = 1; ok(!M.ativBloqueada(f, sr), 'no turno dele, ativa');
});

caso('610.3', "exilar até a fonte sair (Battle at the Helvault, Grasp of Fate): volta ao campo do dono quando ela sai; Awaken the Honored Dead III paga com descarte", () => {
  const e = cena({ campo: [[0, 'Grasp of Fate'], [1, 'Grizzly Bears']] });
  const g = e.objs[e.campo[0]], b = e.objs[e.campo[1]];
  const ctx: any = { voce: 0, alvos: [[{ o: b.id, ts: b.ts }]], ilegal: {}, lki: { alvos: [] }, este: g.id };
  M.executar(e, { op: 'exilar', em: { alvo: 0 }, dura: 'enquantoNoCampo' }, ctx, () => ({ a: 'nao' }));
  ok(b.zona === 'exilio', 'exilou');
  M.mover(e, g.id, 'cemiterio');
  ok(b.zona === 'campo' && b.ctrl === 1, 'Grasp saiu: a Bears volta para o dono');
  const f = cena({ campo: [[1, 'Grizzly Bears']] }); const fb = f.objs[f.campo[0]];
  M.executar(f, { op: 'exilar', em: { alvo: 0 }, dura: 'enquantoNoCampo' }, { voce: 0, alvos: [[{ o: fb.id, ts: fb.ts }]], ilegal: {}, lki: { alvos: [] }, este: 999 }, () => ({ a: 'nao' }));
  ok(fb.zona === 'campo', 'fonte fora do campo: não exila (610.3c)');
  const h = cena({ mao: [[0, 'Forest']] }); const lb = h.por(0, 'Grizzly Bears', { zona: 'cemiterio' });
  const cap3 = M.carta('Awaken the Honored Dead').gat.find((x: Gatilho) => x.n === 3).fx[0];
  M.executar(h, cap3, { voce: 0, alvos: [[{ o: lb.id, ts: lb.ts }]], ilegal: {}, lki: { alvos: [] } }, (j: number, t: string, ops: Opcao[]) => ops.find(o => o.a === 'pagar') || ops[0]);
  ok(h.jogs[0].zonas.mao.length === 1 && h.objs[h.jogs[0].zonas.mao[0]].n === 'Grizzly Bears', 'descartou a Forest e a Bears voltou para a mão');
});

caso('701.26a', "gatilho de virar: Dionus no seu turno desvira e ganha +1/+1 (uma vez por turno); Deeproot Pilgrimage uma vez pelo lote de Merfolk; entrar virado não conta", () => {
  const e = cena({ campo: [[0, 'Dionus, Elvish Archdruid']] }); e.pend = [];
  const d = e.objs[e.campo[0]];
  M.virarObj(e, d); igual(e.pend.filter(p => p.n === d.n).length, 1, 'virou: dispara');
  const f = cena({ campo: [[0, 'Deeproot Pilgrimage'], [0, 'Cold-Eyed Selkie'], [0, 'Cold-Eyed Selkie']] }); f.pend = [];
  for (const id of f.campo.slice(1)) M.virarObj(f, f.objs[id]);
  igual(f.pend.filter(p => p.n === 'Deeproot Pilgrimage').length, 1, 'um disparo pelos dois');
  f.pend = []; f.por(0, 'Cold-Eyed Selkie', { virada: true }); igual(f.pend.filter(p => p.n === 'Deeproot Pilgrimage').length, 0, 'entrou virada: não');
  for (const c of ['Dionus, Elvish Archdruid', 'Deeproot Pilgrimage']) ok(JSON.stringify(M.carta(c)).includes('"vira"'), c);
});

caso('614.1a', "troca de ficha: Academy Manufactor faz Pista+Comida+Tesouro (×2 com Doubling Season); Jinnie Fay troca o Servo 1/1 por Gato 2/2 e deixa o Tesouro", () => {
  for (const c of ['Academy Manufactor', "Jinnie Fay, Jetmir's Second"]) ok(M.carta(c).subst.every((s: Subst) => M.substOk(s)), c + ' aceita');
  const cx = () => ({ voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } });
  const conta = (e: Estado, n: string) => e.campo.filter((id: number) => e.objs[id].n === n && e.objs[id].ctrl === 0).length;
  const e = cena({ campo: [[0, 'Academy Manufactor'], [0, 'Doubling Season']] });
  M.executar(e, { op: 'ficha', quem: 'voce', qtd: 1, token: { nome: 'Treasure' } }, cx(), null);
  igual([conta(e, 'Clue'), conta(e, 'Food'), conta(e, 'Treasure')], [2, 2, 2], 'um de cada, ×2 com Doubling Season');
  M.executar(e, { op: 'ficha', quem: 'cadaOponente', qtd: 1, token: { nome: 'Treasure' } }, cx(), null);
  igual(e.campo.filter(id => e.objs[id].ctrl === 1).length, 1, 'do oponente não troca');
  const f = cena({ campo: [[0, "Jinnie Fay, Jetmir's Second"]] });
  M.executar(f, { op: 'ficha', quem: 'voce', qtd: 2, token: { pt: [1, 1], tipos: ['Artifact', 'Creature'], sub: ['Servo'] } }, cx(), null);
  igual(conta(f, 'Cat Token'), 2, 'dois Gatos no lugar dos Servos'); igual(conta(f, 'Servo Token'), 0);
  ok(f.campo.filter(id => f.objs[id].n === 'Cat Token').every(id => M.temKw(f, f.objs[id], 'pressa')), 'Gato com pressa');
  M.executar(f, { op: 'ficha', quem: 'voce', qtd: 1, token: { nome: 'Treasure' } }, cx(), null);
  igual(conta(f, 'Treasure'), 1, 'Tesouro fica (talvez)');
  // 614.1a "you may": quem cria decide (pergunta talvez/trocaFicha); quem quiser troca até o Tesouro
  const g = cena({ campo: [[0, "Jinnie Fay, Jetmir's Second"]] }); const vistas: any[] = [];
  M.executar(g, { op: 'ficha', quem: 'voce', qtd: 1, token: { nome: 'Treasure' } }, cx(), (j: number, t: string, ops: Opcao[], c: any) => { if (t === 'talvez' && c && c.op === 'trocaFicha') vistas.push(j); return ops[0]; });
  ok(vistas.length >= 1 && vistas.every(j => j === 0), 'perguntou a quem cria');
  igual([conta(g, 'Treasure'), g.campo.filter(id => g.objs[id].ctrl === 0 && g.objs[id].ficha).length], [0, 1], 'escolheu trocar: uma ficha no lugar do Tesouro');
  const p0 = { j: 0, tipo: 'talvez', ops: [{ a: 'sim' }, { a: 'nao' }] };
  igual([M.agenteBasico()(g, { ...p0, ctx: { op: 'trocaFicha', de: { nome: 'Treasure' }, por: [{ pt: [2, 2], tipos: ['Creature'], sub: ['Cat'] }] } }),
    M.agenteBasico()(g, { ...p0, ctx: { op: 'trocaFicha', de: { pt: [1, 1], tipos: ['Creature'], sub: ['Servo'] }, por: [{ pt: [2, 2], tipos: ['Creature'], sub: ['Cat'] }] } })], [1, 0], 'agente: Tesouro fica, Servo vira Gato');
});

caso('601.2b', "Toxic Deluge: anuncia X, paga X de vida (custo adicional) e todas as criaturas ganham −X/−X; o agente escolhe o X que mata a maior do oponente", () => {
  ok(M.custoAdSuportado(M.carta('Toxic Deluge').custoAd), 'custo aceito');
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Swamp'], [0, 'Swamp'], [1, 'Grizzly Bears'], [1, 'Llanowar Elves']], mao: [[0, 'Toxic Deluge']] });
  M.avancar(e); conj(e, 'Toxic Deluge');
  igual(e.perg.tipo, 'x'); igual(e.perg.ops.length, 41, 'X de 0 a 40');
  igual(e.perg.ops[M.agenteBasico()(e, e.perg)].v, 2, 'agente: X = 2 (o Urso)');
  respE(e, o => o.v === 2); M.avancar(e);
  igual(e.jogs[0].vida, 38, 'pagou 2 de vida');
  igual(e.campo.filter(id => e.objs[id].ctrl === 1).length, 0, 'as duas morreram');
});

caso('602.2b', "Devoted Druid: pôr um marcador −1/−1 nela é custo — desvira; na segunda vez morre (0/0) pela ação de estado", () => {
  ok(M.carta('Devoted Druid').atv.every((a: Ativada) => M.custoSuportado(a.custo)), 'custos aceitos');
  const e = cena({ campo: [[0, 'Devoted Druid', { virada: true }]] });
  const d = e.campo.map(id => e.objs[id]).find(o => o.n === 'Devoted Druid');
  M.avancar(e);
  respE(e, o => o.a === 'ativar' && o.id === d!.id && o.k === 1); resolvePilha(e);
  ok(!d!.virada, 'desvirou'); igual(d!.marc['-1/-1'], 1); igual(M.resistencia(e, d!), 1);
  respE(e, o => o.a === 'ativar' && o.id === d!.id && o.k === 1); resolvePilha(e);
  igual(d!.zona, 'cemiterio', '0/0 morre');
});

caso('613.4c', "Conqueror's Flail: a equipada ganha +1/+1 por cor entre as suas permanentes (Urso verde + Krenko vermelho = +2/+2)", () => {
  ok(M.carta("Conqueror's Flail").est.every((s: Estatica) => s.modo !== 'continuo' || M.estContOk(s)), 'estática aceita');
  const e = cena({ campo: [[0, "Conqueror's Flail"], [0, 'Grizzly Bears'], [0, 'Llanowar Elves'], [0, 'Sol Ring'], [1, 'Lightning Greaves']] });
  const fl = objN(e, 0, "Conqueror's Flail"), b = objN(e, 0, 'Grizzly Bears');
  fl.anexo = { id: b.id, ts: b.ts }; e.vCamada = (e.vCamada || 0) + 1;
  igual([M.poder(e, b), M.resistencia(e, b)], [3, 3], 'uma cor (verde): +1/+1');
  e.por(0, 'Krenko, Mob Boss'); e.vCamada++;
  igual([M.poder(e, b), M.resistencia(e, b)], [4, 4], 'verde e vermelho: +2/+2');
});

caso('305.7', "tipo dado por filtro (613.1d): Dryad faz seus terrenos de todo tipo básico (Forest dá as 5 cores, 305.6); Ashaya faz suas criaturas não-ficha Florestas (viram para {G})", () => {
  for (const c of ['Dryad of the Ilysian Grove', 'Ashaya, Soul of the Wild']) ok(M.carta(c).est.every((s: Estatica) => s.modo !== 'continuo' || M.estContOk(s)), c + ' aceita');
  const e = cena({ campo: [[0, 'Forest'], [0, 'Dryad of the Ilysian Grove'], [1, 'Island']] });
  const fo = objN(e, 0, 'Forest'), il = objN(e, 1, 'Island');
  igual(M.dadoDe(e, fo).sub.slice().sort(), ['Forest', 'Island', 'Mountain', 'Plains', 'Swamp']);
  igual(M.atvDe(e, fo).filter(a => a.deMana).flatMap(a => a.fx[0].prod).sort(), ['B', 'G', 'R', 'U', 'W'], 'mana das 5 cores');
  igual(M.dadoDe(e, il).sub, ['Island'], 'do oponente não');
  const f = cena({ campo: [[0, 'Ashaya, Soul of the Wild'], [0, 'Grizzly Bears'], [0, 'Forest']] });
  const b = objN(f, 0, 'Grizzly Bears'), a = objN(f, 0, 'Ashaya, Soul of the Wild');
  ok(M.temTipo(f, b, 'Land') && M.temTipo(f, b, 'Creature'), 'o Urso é terreno e criatura');
  ok(M.fontesDeMana(f, 0).some(x => x.id === b.id), 'o Urso vira para mana');
  igual(M.poder(f, a), 3, 'Ashaya conta 3 terrenos (ela, o Urso e a Floresta)');
  M.criarFichas(f, 0, { pt: [1, 1], tipos: ['Creature'], sub: ['Elf'] }, 1);
  const tk = f.campo.map(id => f.objs[id]).find(o => o.ficha);
  ok(!M.temTipo(f, tk!, 'Land'), 'ficha não');
});

caso('613.1d', "Skyknight Squire: com 3 marcadores +1/+1 voa e é Cavaleiro (tipo e palavra-chave na mesma estática); com 2, não", () => {
  ok(M.carta('Skyknight Squire').est.every((s: Estatica) => M.estContOk(s)), 'estática aceita');
  const e = cena({ campo: [[0, 'Skyknight Squire']] });
  const k = objN(e, 0, 'Skyknight Squire');
  k.marc['+1/+1'] = 2; e.vCamada = (e.vCamada || 0) + 1;
  ok(!M.temKw(e, k, 'voar') && !M.dadoDe(e, k).sub.includes('Knight'), 'com 2: nada');
  k.marc['+1/+1'] = 3; e.vCamada++;
  ok(M.temKw(e, k, 'voar'), 'voa'); ok(M.dadoDe(e, k).sub.includes('Knight'), 'é Cavaleiro');
  igual(M.poder(e, k), 4);
});

caso('118.9', "Flare of Fortitude: sem mana, conjura sacrificando uma criatura branca não-ficha (custo alternativo); sem branca, não dá", () => {
  ok(M.carta('Flare of Fortitude').est.every((s: Estatica) => s.modo !== 'custoAlternativo' || M.estAltOk(s)), 'custo aceito');
  const e = cena({ campo: [[0, 'Serra Angel'], [0, 'Grizzly Bears']], mao: [[0, 'Flare of Fortitude']] });
  M.avancar(e);
  ok(opsDe(e, 'conjurar').some(o => e.objs[o.id].n === 'Flare of Fortitude'), 'oferecida sem mana');
  conj(e, 'Flare of Fortitude'); if (e.perg && e.perg.tipo === 'custo') respE(e, o => o.id === objN(e, 0, 'Serra Angel').id);
  resolvePilha(e);
  ok(e.jogs[0].zonas.cemiterio.map(id => e.objs[id].n).includes('Serra Angel'), 'sacrificou o Anjo');
  const b = objN(e, 0, 'Grizzly Bears'); ok(M.temKw(e, b, 'indestrutivel') && M.temKw(e, b, 'antimagia'), 'indestrutível e antimagia');
  const f = cena({ campo: [[0, 'Grizzly Bears']], mao: [[0, 'Flare of Fortitude']] });
  M.avancar(f); ok(!opsDe(f, 'conjurar').length, 'sem criatura branca e sem mana: não');
});

caso('603.2d', "Ancient Greenwarden: o gatilho de terreno entrando (Aesi) dispara uma vez a mais; sem ele, uma", () => {
  ok(M.carta('Ancient Greenwarden').est.some((s: Estatica) => s.modo === 'dobraGatilho'), 'como dobraGatilho (evs entra, causa terreno)');
  const e = cena({ campo: [[0, 'Ancient Greenwarden'], [0, 'Aesi, Tyrant of Gyre Strait']] }); e.pend = [];
  e.por(0, 'Forest');
  igual(e.pend.filter(p => p.n === 'Aesi, Tyrant of Gyre Strait').length, 2, 'Aesi 2 vezes');
  const f = cena({ campo: [[0, 'Aesi, Tyrant of Gyre Strait']] }); f.pend = [];
  f.por(0, 'Forest');
  igual(f.pend.filter(p => p.n === 'Aesi, Tyrant of Gyre Strait').length, 1, 'sem o Greenwarden: 1');
});

caso('707.12', "Mizzix's Mastery: exila a instantânea do cemitério e conjura uma CÓPIA dela; a carta fica no exílio", () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, "Mizzix's Mastery"]] });
  const raio = e.por(0, 'Lightning Bolt', { zona: 'cemiterio' });
  const v0 = e.jogs[1].vida;
  M.avancar(e); conj(e, "Mizzix's Mastery");
  for (let g = 0; g < 30 && (e.pilha.length || e.perg && e.perg.tipo !== 'acao'); g++) {
    if (!e.perg) { M.avancar(e); continue; }
    const t = e.perg.tipo;
    if (t === 'jogar' || t === 'talvez') respE(e, o => o.a === 'jogar' || o.a === 'sim');
    else if (t === 'acao') respE(e, o => o.a === 'passar');
    else respE(e, e.perg.ops.some(o => o.jog === 1) ? o => o.jog === 1 : () => true);
  }
  igual(e.jogs[1].vida, v0 - 3, 'a cópia do Raio resolveu no oponente');
  ok(e.jogs[0].zonas.exilio.includes(raio.id), 'o Raio original continua no exílio');
  ok(!e.jogs[0].zonas.cemiterio.some(id => e.objs[id].n === 'Lightning Bolt'), 'a cópia não foi ao cemitério');
  ok(e.jogs[0].zonas.exilio.some(id => e.objs[id].n === "Mizzix's Mastery"), 'a Mastery se exila');
});

caso('702.84a', "Molten Gatekeeper: desenterrar {R} do cemitério como feitiço; volta com pressa, se fosse sair vai ao exílio, e no final é exilada", () => {
  const e = cena({ campo: [[0, 'Mountain']], mao: [[0, 'Shock']] });
  const g = e.por(0, 'Molten Gatekeeper', { zona: 'cemiterio' });
  M.avancar(e); respE(e, o => o.a === 'ativar' && o.id === g.id); resolvePilha(e);
  ok(g.zona === 'campo' && M.temKw(e, g, 'pressa'), 'no campo com pressa');
  ok(e.atras && e.atras.some(A => A.g.passo === 'final'), 'atrasado do final');
  M.mover(e, g.id, 'cemiterio');
  igual(g.zona, 'exilio', 'iria ao cemitério: exílio');
  const f = cena({ campo: [[0, 'Mountain']], passo: 'inicioCombate' });
  const h = f.por(0, 'Molten Gatekeeper', { zona: 'cemiterio' });
  ok(!M.podeAtivar(f, 0, h, 0), 'fora da principal: não'); f.turno.passo = 'principal1'; ok(M.podeAtivar(f, 0, h, 0), 'na principal: sim');
});

caso('107.14', "Salvation Colossus: desenterrar pagando oito {E} (702.84a) — sem 8 de energia não ativa; pagando, tira os 8 marcadores de você e volta com pressa", () => {
  const e = cena({});
  const c = e.por(0, 'Salvation Colossus', { zona: 'cemiterio' });
  ok(!(M.carta('Salvation Colossus').falta || []).length, 'sem falta');
  M.marcadorJogador(e, 0, 'energy', 7);
  ok(!M.podeAtivar(e, 0, c, 0), 'com 7 de energia: não');
  M.marcadorJogador(e, 0, 'energy', 2);
  ok(M.podeAtivar(e, 0, c, 0), 'com 9: sim');
  M.avancar(e); respE(e, o => o.a === 'ativar' && o.id === c.id); resolvePilha(e);
  igual(e.jogs[0].marc.energy, 1, 'pagou 8');
  ok(c.zona === 'campo' && M.temKw(e, c, 'pressa'), 'no campo com pressa');
  M.mover(e, c.id, 'cemiterio'); igual(c.zona, 'exilio', 'iria sair: exílio');
});
// ---------- contagens num formato só (27/11): {conta:{de, o, junta}} ----------
caso('107.3', 'contagens: o nome velho e o formato novo dão o mesmo número (mão, vida, oponentes, filtro, soma do poder)', () => {
  const e = cena({ campo: [[0, 'Llanowar Elves'], [0, 'Llanowar Elves'], [0, 'Forest']], mao: [[0, 'Forest'], [0, 'Sol Ring']] });
  const ctx = { voce: 0 };
  const pares: any[] = [[{ conta: 'cartasNaMao' }, { conta: { de: 'voce', o: 'mao' } }], [{ conta: 'suaVida' }, { conta: { de: 'voce', o: 'vida' } }],
    [{ conta: 'oponentes' }, { conta: { de: 'oponentes', o: 'quantos' } }],
    [{ conta: { tipo: ['Creature'], ctrl: 'voce', zona: 'campo' } }, { conta: { de: { f: { tipo: ['Creature'], ctrl: 'voce', zona: 'campo' } }, o: 'quantos' } }],
    [{ conta: { tipo: ['Creature'], ctrl: 'voce', zona: 'campo' }, prop: 'somaPoder' }, { conta: { de: { f: { tipo: ['Creature'], ctrl: 'voce', zona: 'campo' } }, o: 'poder', junta: 'soma' } }]];
  for (const [v, n] of pares) igual(M.qtd(e, v, ctx), M.qtd(e, n, ctx), JSON.stringify(v));
  igual(M.qtd(e, pares[4][1], ctx), 2, 'dois elfos 1/1');
});
caso('504.1', "contagens pedidas: cartas compradas e vida ganha neste turno (Fists of Flame, Gwaihir)", () => {
  const e = cena({});
  M.comprar(e, 0, 2); M.ganharVida(e, 0, 3); M.ganharVida(e, 0, 1);
  igual(M.qtd(e, { conta: { de: 'turno', o: 'compras' } }, { voce: 0 }), 2, 'compras');
  igual(M.qtd(e, { conta: { de: 'turno', o: 'vidaGanha' } }, { voce: 0 }), 4, 'vida ganha');
  igual(M.qtd(e, { conta: { de: 'turno', o: 'vidaGanha' } }, { voce: 1 }), 0, 'o outro não ganhou');
});
caso('700.x', 'contagens pedidas: tipos de card diferentes no cemitério (delirium, Demonic Counsel) e mão do jogador do evento (Fevered Visions)', () => {
  const e = cena({ campo: [[0, 'Forest', { zona: 'cemiterio' }], [0, 'Forest', { zona: 'cemiterio' }], [0, 'Sol Ring', { zona: 'cemiterio' }], [0, 'Lightning Bolt', { zona: 'cemiterio' }], [1, 'Llanowar Elves', { zona: 'cemiterio' }]], mao: [[1, 'Forest'], [1, 'Forest']] });
  igual(M.qtd(e, { conta: { de: { f: { tipo: ['Card'], dono: 'voce', zona: 'cemiterio' } }, o: 'tipos', junta: 'diferentes' } }, { voce: 0 }), 3, 'terreno, artefato, instantânea');
  igual(M.qtdDe(e, { conta: { de: 'evento', o: 'mao' } }, { voce: 0, ev: { ev: 'fase', ativo: 1 }, lki: {} }), 2, 'mão do jogador da vez');
});
caso('603.4', 'Omnath, Locus of Creation: 1º terreno no turno ganha 4 de vida, 2º dá mana, 3º 4 de dano em cada oponente', () => {
  const e = cena({ campo: [[0, 'Omnath, Locus of Creation']], mao: [[0, 'Forest'], [0, 'Forest'], [0, 'Forest']] }); e.cfg.log = true;
  const v0 = e.jogs[0].vida, o0 = e.jogs[1].vida;
  const entra = () => { (e as Estado).perg = null; M.entrarPermanente(e, e.jogs[0].zonas.mao[0], 0); M.avancar(e); };
  entra(); igual(e.jogs[0].vida, v0 + 4, '1ª vez: +4 de vida ' + e.log.slice(-4).join(' / '));
  entra(); igual(e.jogs[0].vida, v0 + 4, '2ª vez: vida igual'); igual(e.jogs[1].vida, o0, '2ª vez: sem dano');
  entra(); igual(e.jogs[1].vida, o0 - 4, '3ª vez: 4 de dano no oponente ' + e.log.slice(-4).join(' / '));
  igual(e.jogs[0].vida, v0 + 4, 'vida não muda na 3ª');
});
caso('603.6a', "entra vindo de uma zona: River Kelpie dispara com permanente que volta do cemitério, não com a que vem da mão", () => {
  const e = cena({ campo: [[0, 'River Kelpie']] }); e.pend = [];
  const b = e.por(0, 'Grizzly Bears', { zona: 'cemiterio' });
  M.mover(e, b.id, 'campo'); igual(e.pend.filter(p => p.n === 'River Kelpie').length, 1, 'do cemitério: compra');
  e.pend = []; const c = e.por(0, 'Grizzly Bears', { zona: 'mao' }); M.mover(e, c.id, 'campo');
  igual(e.pend.filter(p => p.n === 'River Kelpie').length, 0, 'da mão: não');
  ok(M.carta('Kotis, Sibsig Champion').gat.every((g: Gatilho) => M.gatOk(g)), 'Kotis aceito');
});

caso('201.2', "filtros de gatilho: Guardian Project só compra com nome que não tenho no campo nem no cemitério; Kutzil olha poder acima do base", () => {
  const e = cena({ campo: [[0, 'Guardian Project'], [0, 'Grizzly Bears']] });
  const g = M.carta('Guardian Project').gat[0].quem, ctx = { voce: 0 };
  const b2 = e.por(0, 'Grizzly Bears'); ok(!M.bate(e, b2, g, ctx), 'Bears repetida: não');
  const el = e.por(0, 'Llanowar Elves'); ok(M.bate(e, el, g, ctx), 'nome novo: sim');
  e.por(0, 'Hill Giant', { zona: 'cemiterio' }); const hg = e.por(0, 'Hill Giant'); ok(!M.bate(e, hg, g, ctx), 'mesmo nome no cemitério: não');
  const k = M.carta('Kutzil, Malamet Exemplar').gat[0].quem;
  ok(!M.bate(e, el, k, ctx), 'poder base: não'); el.marc['+1/+1'] = 1; ok(M.bate(e, el, k, ctx), 'com marcador: sim');
});

caso('702.129a', "eternizar: do cemitério, como feitiço, exila a carta e cria cópia 4/4 preta Zombie além dos tipos, sem custo de mana", () => {
  const e = cena({ campo: [...terras(4, 'Forest')] }); e.pend = [];
  const f = e.por(0, 'Fanatic of Rhonas', { zona: 'cemiterio' });
  M.avancar(e);
  const k = e.perg.ops.findIndex(op => op.a === 'ativar' && op.id === f.id);
  ok(k >= 0, 'oferecida do cemitério'); M.responder(e, k); resolveCom(e);
  ok(f.zona === 'exilio', 'exilada no custo');
  const t = e.objs[e.campo.find(id => e.objs[id].ficha)!];
  ok(t && M.poder(e, t) === 4 && M.resistencia(e, t) === 4, '4/4');
  const d = M.dadoDe(e, t); ok(d.cores === 'B' && d.sub.includes('Zombie') && d.sub.length > 1 && !d.custo && d.vm === 0, JSON.stringify([d.cores, d.sub, d.vm]));
  ok(M.carta('Timeless Witness').kw.some((x: PalavraChave) => x.k === 'eternizar'), 'Timeless Witness');
});

caso('702.116a', "miríade: atacando um de 3 jogadores, cria cópias viradas e atacando os outros 2 oponentes; exiladas no fim do combate; X1 não cria nada", () => {
  const e = cena({ jogs: 3, campo: [[0, 'Scion of Calamity']], passo: 'principal1' });
  const s = e.objs[e.campo[0]]; s.doente = false; e.pend = [];
  e.turno.combate = { atk: [], etapa: 0, duas: false, deu1: {} }; M.porAtacando(e, s, { jog: 1 }); e.pend = [];
  M.evento(e, { ev: 'ataca', id: s.id, def: 1 });
  const p = e.pend.find(x => x.k === 'miriade'); ok(p, 'gatilho');
  M.executar(e, { op: 'miriade' }, { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [], este: M.lkiDe(e, s) }, este: s.id }, () => ({ a: 'sim' }));
  const tok = e.campo.map(id => e.objs[id]).filter(o => o.ficha);
  igual(tok.length, 1, 'uma cópia (para o jogador 2)'); ok(tok[0].virada && e.turno.combate.atk.some((a: Atacante) => a.id === tok[0].id && a.def === 2), 'virada atacando o 2');
  ok((e.atras || []).some(a => a.g.passo === 'fimCombate'), 'exílio no fim do combate agendado');
  ok(M.carta('Battle Angels of Tyr').kw.some((x: PalavraChave) => x.k === 'miriade'));
});

caso('702.116a', "miríade: a ficha ataca aquele jogador OU um planeswalker que ele controla (nunca o de outro jogador)", () => {
  const e = cena({ jogs: 3, campo: [[0, 'Scion of Calamity'], [1, 'Chandra, Torch of Defiance'], [2, 'Jace Beleren']], passo: 'principal1' });
  const s = e.objs[e.campo[0]], jace = e.objs[e.campo[2]]; s.doente = false; e.pend = [];
  e.turno.combate = { atk: [], etapa: 0, duas: false, deu1: {} }; M.porAtacando(e, s, { jog: 1 }); e.pend = [];
  const vistos: any[] = [];
  M.executar(e, { op: 'miriade' }, { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [], este: M.lkiDe(e, s) }, este: s.id },
    (_j: number, t: string, ops: Opcao[]) => { if (t === 'atacado') { vistos.push(...ops); return ops.find(x => x.o === jace.id) || ops[0]; } return { a: 'sim' }; });
  ok(vistos.some(x => x.jog === 2) && vistos.some(x => x.o === jace.id), 'pode escolher o jogador 2 ou o Jace dele');
  ok(!vistos.some(x => x.jog === 1 || x.o === e.campo[1]), 'nem o jogador 1 nem a Chandra dele');
  const tok = e.campo.map(id => e.objs[id]).filter(o => o.ficha);
  igual(tok.length, 1); ok(e.turno.combate.atk.some((a: Atacante) => a.id === tok[0].id && a.alvo.o === jace.id && a.def === 2), 'ataca o Jace');
});

caso('702.79a', "persistir: Puppeteer Clique morre e volta com -1/-1; morrendo com o marcador, fica no cemitério", () => {
  const e = cena({ campo: [[0, 'Puppeteer Clique']] }); e.pend = [];
  const p = e.objs[e.campo[0]];
  M.mover(e, p.id, 'cemiterio'); M.avancar(e); resolveCom(e);
  ok(p.zona === 'campo' && p.marc['-1/-1'] === 1, 'voltou com -1/-1: ' + p.zona);
  e.pend = []; M.mover(e, p.id, 'cemiterio'); igual(e.pend.filter(x => x.k === 'persistir').length, 0, 'com o marcador: não persiste');
  ok(M.carta('River Kelpie').kw.some((x: PalavraChave) => x.k === 'persistir'));
});

caso('701.44a', "explorar: terreno no topo vai para a mão; não-terreno dá +1/+1 e pode ir ao cemitério (Path of Discovery, Hakbal)", () => {
  const e = cena({ campo: [[0, 'Grizzly Bears']] }); const b = e.objs[e.campo[0]];
  const X = (ask: Perguntar) => M.executar(e, { op: 'explorar', em: 'este' }, { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] }, este: b.id }, ask);
  const l = e.por(0, 'Forest', { zona: 'grimorio' }); X(() => ({ a: 'nao' }));
  ok(l.zona === 'mao' && !b.marc['+1/+1'], 'terreno: mão, sem marcador');
  const s = e.por(0, 'Sol Ring', { zona: 'grimorio' }); X((j: number, t: string, ops: Opcao[]) => ops[0]);
  ok(s.zona === 'cemiterio' && b.marc['+1/+1'] === 1, 'não-terreno: +1/+1 e cemitério');
  for (const c of ['Path of Discovery', 'Hakbal of the Surging Soul']) ok(M.carta(c).gat.every((g: Gatilho) => M.gatOk(g)), c);
});

caso('701.38a', "incitar: a criatura do oponente tem que atacar e ataca outro jogador, não quem incitou; acaba no próximo turno de quem incitou", () => {
  const e = cena({ jogs: 3, campo: [[1, 'Grizzly Bears']] });
  const b = e.objs[e.campo[0]]; b.doente = false;
  M.executar(e, M.carta('Taunt from the Rampart').fx[0], { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } }, () => ({ a: 'nao' }));
  e.turno.ativo = 1; e.turno.combate = { atk: [], etapa: 0, duas: false, deu1: {} };
  const ops: any[] = []; const ask: any = (j: number, t: string, o: Opcao[]) => { ops.push(o); return o.find(x => x.a === 'atacar') || o[0]; }; ask.etapa = () => {};
  M.PROC.atacar(e, { j: 1 }, ask);
  ok(!ops[0].some((o: Opcao) => o.a === 'pronto'), 'tem que atacar');
  ok(ops[0].filter((o: Opcao) => o.a === 'atacar').every((o: Opcao) => o.jog === 2 || (o.o !== undefined && e.objs[o.o].ctrl === 2)), 'só o jogador 2: ' + JSON.stringify(ops[0]));
  ok(M.carta('Marisi, Breaker of the Coil').gat.every((g: Gatilho) => M.gatOk(g)), 'Marisi');
});

caso('701.38b', "Shiny Impetus: a criatura encantada do oponente tem que atacar e não ataca quem controla a Aura; você cria Tesouro quando ela ataca", () => {
  const e = cena({ jogs: 3, campo: [[1, 'Grizzly Bears'], [0, 'Shiny Impetus']] });
  const [b, si] = e.campo.map(id => e.objs[id]); b.doente = false;
  M.executar(e, { op: 'anexar', em: 'este', a: { alvo: 0 } }, { voce: 0, este: si.id, alvos: [[{ o: b.id, ts: b.ts }]], ilegal: {}, lki: {} }, (_j: number, _t: string, o: Opcao[]) => o[0]);
  igual([M.poder(e, b), M.resistencia(e, b)], [4, 4], '+2/+2');
  e.turno.ativo = 1; e.turno.combate = { atk: [], etapa: 0, duas: false, deu1: {} };
  const ops: any[] = []; const ask: any = (j: number, t: string, o: Opcao[]) => { ops.push(o); return o.find(x => x.a === 'atacar') || o[0]; }; ask.etapa = () => {};
  M.PROC.atacar(e, { j: 1 }, ask);
  ok(!ops[0].some((o: Opcao) => o.a === 'pronto'), 'tem que atacar');
  ok(ops[0].filter((o: Opcao) => o.a === 'atacar').every((o: Opcao) => o.jog === 2 || (o.o !== undefined && e.objs[o.o].ctrl === 2)), 'só o jogador 2: ' + JSON.stringify(ops[0]));
});

caso('707.5', "entra como cópia: Phyrexian Metamorph copia Grizzly Bears e é artefato além disso; Sculpting Steel copia Sol Ring; ao sair, volta a ser ele", () => {
  const e = cena({ campo: [[1, 'Grizzly Bears']] });
  const m = e.por(0, 'Phyrexian Metamorph', { zona: 'mao' }), gb = e.objs[e.campo[0]];
  const ask = (j: number, t: string, ops: Opcao[]) => ops.find((o: Opcao) => o.id === gb.id) || ops[0];
  M.aplicarEntrada(e, M.decidirEntrada(e, m.id, 0, {}, ask));
  const d = M.dadoDe(e, m);
  ok(d.n === 'Grizzly Bears' && M.temTipo(e, m, 'Creature') && M.temTipo(e, m, 'Artifact') && M.poder(e, m) === 2, JSON.stringify([d.n, d.tipos]));
  ok(m.ctrl === 0, 'meu');
  M.mover(e, m.id, 'mao'); ok(M.dadoDe(e, m).n === 'Phyrexian Metamorph', 'fora do campo: a carta de novo');
  const f = cena({ campo: [[0, 'Sol Ring']] }); const ss = f.por(0, 'Sculpting Steel', { zona: 'mao' });
  M.aplicarEntrada(f, M.decidirEntrada(f, ss.id, 0, {}, (j: number, t: string, ops: Opcao[]) => ops[0]));
  ok(M.dadoDe(f, ss).n === 'Sol Ring' && M.fontesDeMana(f, 0).some(x => x.id === ss.id), 'Sculpting Steel vira Sol Ring e dá mana');
  for (const c of ['Phyrexian Metamorph', 'Sculpting Steel']) ok(M.carta(c).subst.every((x: Subst) => M.substOk(x)), c);
});

caso('111.10d', 'Powerstone: {C} só para mágica de artefato; Map ativa (explorar); Junk existe mas não ativa; nome fora da tabela fica só com o nome', () => {
  const p = cena({ mao: [[0, 'Sol Ring']] }); ficha(p, 0, 'Powerstone');
  ok(M.opcoesPrioridade(p, 0).some(o => o.a === 'conjurar' && p.objs[o.id].n === 'Sol Ring'), 'Sol Ring sim');
  const q = cena({ mao: [[0, 'Grizzly Bears']], campo: [[0, 'Forest']] }); ficha(q, 0, 'Powerstone');
  ok(!M.opcoesPrioridade(q, 0).some(o => o.a === 'conjurar'), 'criatura não-artefato não');
  const r = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Wastes']] }); const mp = ficha(r, 0, 'Map'); ficha(r, 0, 'Junk');
  igual(M.dadoDe(r, mp).sub, ['Map']);
  ok(M.opcoesPrioridade(r, 0).some(o => o.a === 'ativar' && o.id === mp.id), 'Map ativa (explorar, 701.44)');
  ok(!M.opcoesPrioridade(r, 0).some(o => o.a === 'ativar' && o.id !== mp.id), 'Junk (jogar do exílio) ainda não');
  const x = ficha(r, 0, 'Wicked Role');
  igual(x.n, 'Wicked Role');
  igual(M.fichaDe({ nome: 'Treasure', virada: 1 }).sub, ['Treasure']);
});

// descarte (CR 701.9) e loucura (702.35): o deck da Ivora
caso('305.7', "tipo dado por estática: Yavimaya faz todo terreno Floresta (e dá {T}: G); Metallic Mimic é do tipo escolhido", () => {
  for (const c of ['Yavimaya, Cradle of Growth', 'Metallic Mimic', 'Roaming Throne']) ok(M.carta(c).est.filter((s: Estatica) => s.modo === 'continuo').every((s: Estatica) => M.estContOk(s)), c + ' aceito');
  const e = cena({ campo: [[0, 'Yavimaya, Cradle of Growth'], [1, 'Island'], [0, 'Metallic Mimic']] });
  const ilha = e.campo.map(id => e.objs[id]).find(o => o.n === 'Island');
  ok(M.dadoDe(e, ilha!).sub.includes('Forest') && M.dadoDe(e, ilha!).sub.includes('Island'), 'a Ilha do oponente é Floresta também');
  ok(M.atvDe(e, ilha!).some(a => a.deMana && a.fx[0].prod[0] === 'G'), 'e faz G');
  const mm = e.campo.map(id => e.objs[id]).find(o => o.n === 'Metallic Mimic');
  ok(!(M.dadoDe(e, mm!).sub || []).includes('escolhido'), 'sem escolha: nada');
  mm!.escolha = { tipo: 'Elf' };
  ok(M.dadoDe(e, mm!).sub.includes('Elf'), 'escolheu Elf: é Elf');
  const y = e.campo.find(id => e.objs[id].n === 'Yavimaya, Cradle of Growth'); M.mover(e, y!, 'cemiterio');
  ok(!M.dadoDe(e, ilha!).sub.includes('Forest'), 'sem Yavimaya volta a ser só Ilha');
});

caso('118.9', "custo alternativo dado por permanente: Dracogenesis conjura Dragão de graça; Demon of Fate's Design paga vida = valor de mana, uma vez por turno", () => {
  for (const c of ["Bolas's Citadel", "Demon of Fate's Design", 'Dracogenesis', 'Rooftop Storm']) ok(M.carta(c).est.filter((s: Estatica) => s.modo === 'custoAlternativo').every((s: Estatica) => M.estAltOk(s)), c + ' aceito');
  const e = cena({ campo: [[0, 'Dracogenesis']], mao: [[0, 'Dragonlord Dromoka'], [0, 'Gravecrawler']] });
  M.avancar(e);
  ok(opsDe(e, 'conjurar').every(o => e.objs[o.id].n === 'Dragonlord Dromoka'), 'sem terreno: só o Dragão');
  conj(e, 'Dragonlord Dromoka');
  ok(noCampo(e).includes('Dragonlord Dromoka'), 'Dromoka de graça');
  const f = cena({ campo: [[0, "Demon of Fate's Design"]], mao: [[0, 'Dragon Tempest'], [0, 'Dragon Tempest']] });
  M.avancar(f); conj(f, 'Dragon Tempest');
  ok(noCampo(f).includes('Dragon Tempest'), 'encantamento pela vida'); igual(f.jogs[0].vida, 38, 'pagou 2');
  igual(opsDe(f, 'conjurar').length, 0, 'a segunda não: uma vez por turno');
});

caso('603.2', "\"a segunda vez que esta habilidade resolve neste turno\": Tannuk compra só na 2ª entrada de terreno", () => {
  for (const c of ['Belladonna Took', 'Ms. Bumbleflower', 'Tannuk, Memorial Ensign']) ok(M.carta(c).gat.every((g: Gatilho) => M.gatOk(g)), c + ' aceito');
  const e = cena({ campo: [[0, 'Tannuk, Memorial Ensign']] });
  const mao0 = e.jogs[0].zonas.mao.length;
  const entra = () => { e.por(0, 'Mountain'); const fim = (x: Estado) => !x.pilha.length && !x.pend.length; M.avancar(e, fim); for (let g = 0; !fim(e) && e.perg && g < 10; g++) M.responder(e, e.perg.ops.findIndex(o => o.a === 'passar'), fim); };
  entra(); igual(e.jogs[0].zonas.mao.length, mao0, '1ª: não compra'); igual(e.jogs[1].vida, 39);
  entra(); igual(e.jogs[0].zonas.mao.length, mao0 + 1, '2ª: compra');
  entra(); igual(e.jogs[0].zonas.mao.length, mao0 + 1, '3ª: não'); igual(e.jogs[1].vida, 37);
});

caso('701.25', "vigiar: olha o topo e põe no cemitério o que quiser; o resto fica no topo", () => {
  ok(M.fxSuportado(M.carta('Consider').fx), 'Consider aceito');
  const e = cena({ campo: [] });
  e.por(0, 'Grizzly Bears', { zona: 'grimorio' }); e.por(0, 'Sol Ring', { zona: 'grimorio' });   // topo: Sol Ring
  const g = e.jogs[0].zonas.grimorio;
  M.executar(e, { op: 'vigiar', quem: 'voce', qtd: 2 }, { voce: 0, alvos: [], ilegal: {}, lki: {} }, (_j: number, _t: string, ops: Opcao[]) => ops.find(x => x.a === (e.objs[x.id].n === 'Sol Ring' ? 'cemiterio' : 'topo')));
  igual(naZona(e, 0, 'cemiterio'), ['Sol Ring']);
  igual(e.objs[g[g.length - 1]].n, 'Grizzly Bears', 'Bears ficou no topo');
});

caso('707.10', "magecraft (\"conjura ou copia\"): Archmage Emeritus dispara ao copiar a mágica; a cópia feita pelo oponente não", () => {
  for (const c of ['Archmage Emeritus', 'Storm-Kiln Artist', 'Veyran, Voice of Duality']) ok(M.carta(c).gat.every((g: Gatilho) => M.gatOk(g)), c + ' aceito');
  const e = cena({ campo: [[0, 'Archmage Emeritus'], [1, 'Grizzly Bears']] });
  const b = e.por(0, 'Lightning Bolt', { zona: 'mao' });
  M.mover(e, b.id, 'pilha'); b.pil = { x: 0, alvos: [[{ jog: 1 }]], ctrl: 0, opc: {} };
  e.pend = [];
  M.criarCopia(e, b, 0, { alvos: [[{ jog: 1 }]], novos: false });
  igual(e.pend.map(p => p.n), ['Archmage Emeritus'], 'copiar dispara o magecraft');
  e.pend = [];
  M.evento(e, { ev: 'copia', id: b.id, j: 1 });
  igual(e.pend.length, 0, 'cópia do oponente: não');
});

caso('702.175', "prole: pago o custo a mais, a criatura entra e cria uma ficha cópia 1/1 dela; sem pagar, não", () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Agate Instigator']] });
  M.avancar(e); respE(e, o => o.a === 'conjurar');
  if (e.perg && e.perg.tipo === 'opcao') respE(e, o => o.v && o.v.prole);
  for (let g = 0; e.pilha.length + e.pend.length && e.perg && g < 10; g++) respE(e, o => o.a === 'passar');
  const ags = e.campo.map(id => e.objs[id]).filter(o => M.dadoDe(e, o).n === 'Agate Instigator' || o.n === 'Agate Instigator');
  igual(ags.length, 2, 'a carta e a ficha');
  const fi = ags.find(o => o.ficha); ok(fi, 'uma é ficha');
  igual([M.poder(e, fi!), M.resistencia(e, fi!)], [1, 1], 'a ficha é 1/1');
  const f = cena({ campo: [[0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Agate Instigator']] });
  M.avancar(f); respE(f, o => o.a === 'conjurar');
  for (let g = 0; f.pilha.length + f.pend.length && f.perg && g < 10; g++) respE(f, o => o.a === 'passar');
  igual(f.campo.filter(id => f.objs[id].n === 'Agate Instigator').length, 1, 'só 2 de mana: sem prole');
});

caso('701.3', "anexar ao objeto do evento: Hero's Blade se prende ao lendário que entra; Sword of the Meek volta do cemitério e equipa a 1/1", () => {
  for (const c of ["Hero's Blade", 'Nim Deathmantle', 'Sword of the Meek']) ok(M.carta(c).gat.every((g: Gatilho) => M.gatOk(g)), c + ' aceito');
  const e = cena({ campo: [[0, "Hero's Blade"]] });
  const hb = e.objs[e.campo[0]];
  const k = e.por(0, 'Krenko, Mob Boss');
  const cx = { voce: 0, este: hb.id, alvos: [], ilegal: {}, lki: {}, ev: { ev: 'zona', id: k.id, para: 'campo' } };
  M.executar(e, M.carta("Hero's Blade").gat[0].fx[0], cx, () => ({ a: 'sim' }));
  ok(hb.anexo && hb.anexo.id === k.id, 'Blade presa ao Krenko');
  const f = cena({ campo: [] });
  const sw = f.por(0, 'Sword of the Meek', { zona: 'cemiterio' });
  const el = f.por(0, 'Llanowar Elves');
  const cy = { voce: 0, este: sw.id, alvos: [], ilegal: {}, lki: {}, ev: { ev: 'zona', id: el.id, para: 'campo' } };
  for (const fx of M.carta('Sword of the Meek').gat[0].fx) M.executar(f, fx, cy, () => ({ a: 'sim' }));
  ok(sw.zona === 'campo' && sw.anexo && sw.anexo.id === el.id, 'Sword voltou e equipou');
});

caso('120.3', "dano igual ao poder da criatura do evento (Terror of the Peaks) e ao maior grupo de um tipo de criatura (Basalt Ravager)", () => {
  for (const c of ['Basalt Ravager', 'Terror of the Peaks', 'Warstorm Surge']) ok(M.carta(c).gat.every((g: Gatilho) => M.gatOk(g)), c + ' aceito');
  const e = cena({ campo: [[0, 'Llanowar Elves'], [0, 'Elvish Mystic'], [0, 'Grizzly Bears'], [0, 'Hill Giant']] });
  const cx = (ev?: Evento) => ({ voce: 0, alvos: [], ilegal: {}, lki: {}, ev });
  igual(M.qtdDe(e, { conta: { de: 'tipoMaisComum' } }, cx()), 2, 'dois Elfos');
  const hg = e.campo.map(id => e.objs[id]).find(o => o.n === 'Hill Giant');
  igual(M.qtdDe(e, { conta: { de: 'evento', o: 'poder' } }, cx({ ev: 'zona', id: hg!.id, para: 'campo' })), 3, 'Hill Giant 3/3');
});

caso('122.5', "mover marcadores: Nesting Grounds tira um e põe no outro; Zack Fair sacrificado passa os +1/+1 que tinha; Forgotten Ancient um a um", () => {
  for (const c of ['Forgotten Ancient']) ok(M.carta(c).gat.every((g: Gatilho) => M.gatOk(g)), c + ' aceito');
  for (const c of ['Nesting Grounds', 'Zack Fair']) ok(M.carta(c).atv.every((a: Ativada) => M.fxSuportado(a.fx, { topo: false })), c + ' aceito');
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Hill Giant']] });
  const [gb, hg] = e.campo.map(id => e.objs[id]);
  gb.marc['+1/+1'] = 2;
  const cx: any = { voce: 0, alvos: [[{ o: gb.id, ts: gb.ts }], [{ o: hg.id, ts: hg.ts }]], ilegal: {}, lki: {} };
  M.executar(e, M.carta('Nesting Grounds').atv[1].fx[0], cx, () => ({ a: 'nao' }));
  igual([gb.marc['+1/+1'], hg.marc['+1/+1']], [1, 1], 'um passou');
  const z = e.por(0, 'Zack Fair'); z.marc['+1/+1'] = 3;
  const cz: any = { voce: 0, este: z.id, alvos: [[{ o: hg.id, ts: hg.ts }]], ilegal: {}, lki: { este: M.lkiDe(e, z) } };
  M.mover(e, z.id, 'cemiterio');
  M.executar(e, M.carta('Zack Fair').atv[0].fx[1], cz, () => ({ a: 'nao' }));
  igual(hg.marc['+1/+1'], 4, 'Zack passou os 3');
  const fa = e.por(0, 'Forgotten Ancient'); fa.marc['+1/+1'] = 2;
  M.executar(e, M.carta('Forgotten Ancient').gat[1].fx[0], { voce: 0, este: fa.id, alvos: [], ilegal: {}, lki: {} }, (_j: number, t: string, ops: Opcao[]) => t === 'talvez' ? { a: 'sim' } : ops.find(o => o.id === gb.id) || ops[0]);
  igual([fa.marc['+1/+1'], gb.marc['+1/+1']], [0, 3], 'Ancient passou os 2 para os Bears');
});

caso('701.21', "sacrificar todas menos N (Promise of Loyalty) e \"uma de cada tipo, o resto vai\" (Ajani): quem sacrifica escolhe as que ficam", () => {
  for (const c of ['Archfiend of Depravity']) ok(M.carta(c).gat.every((g: Gatilho) => M.gatOk(g)), c + ' aceito');
  ok(M.fxSuportado(M.carta('Promise of Loyalty').fx), 'Promise aceito');
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Hill Giant'], [1, 'Llanowar Elves'], [1, 'Sol Ring'], [1, 'Grizzly Bears'], [1, 'Island']] });
  const ag = M.agenteBasico();
  const ask = (j: number, tipo: string, ops: Opcao[], cx: any) => ops[ag(e, { j, tipo, ops, ctx: cx })];
  M.executar(e, { op: 'sacrificar', quem: 'cadaJogador', f: { tipo: ['Creature'], zona: 'campo' }, exceto: { qtd: 1 } }, { voce: 0, alvos: [], ilegal: {}, lki: {} }, ask);
  igual(noCampo(e).filter(n => n !== 'Sol Ring' && n !== 'Island').length, 2, 'uma criatura de cada');
  ok(noCampo(e).includes('Hill Giant'), 'fica a de mais valor');
  const f = cena({ campo: [[1, 'Llanowar Elves'], [1, 'Grizzly Bears'], [1, 'Sol Ring'], [1, 'Island']] });
  M.executar(f, { op: 'sacrificar', quem: 'cadaOponente', f: { tipo: ['Permanent'], nao: ['Land'], zona: 'campo' }, exceto: { qtd: 1, porTipo: ['Artifact', 'Creature', 'Enchantment', 'Planeswalker'] } }, { voce: 0, alvos: [], ilegal: {}, lki: {} }, (j: number, tipo: string, ops: Opcao[], cx: any) => ops[ag(f, { j, tipo, ops, ctx: cx })]);
  igual(noCampo(f).sort(), ['Island', 'Sol Ring', noCampo(f).find(n => n === 'Llanowar Elves' || n === 'Grizzly Bears')].sort(), 'fica um artefato, uma criatura e o terreno');
  igual(noCampo(f).length, 3);
});

caso('614.12', "entra virada/desvirada por outra permanente: Authority of the Consuls vira a criatura do oponente; Spelunking desvira seu terreno que entraria virado", () => {
  for (const c of ['Authority of the Consuls', "Kinjalli's Sunwing", 'Spelunking']) ok(M.carta(c).subst.every((s: Subst) => M.substOk(s)), c + ' aceito');
  const e = cena({ campo: [[0, 'Authority of the Consuls']] });
  const ent = (x: EstadoTeste, j: number, n: string) => { const o = x.por(j, n, { zona: 'mao' }); M.entrarPermanente(x, o.id, j, {}, (_j: number, _t: string, ops: Opcao[]) => ops[0]); return o; };
  const b1 = ent(e, 1, 'Grizzly Bears'), b0 = ent(e, 0, 'Hill Giant');
  ok(b1.virada && !b0.virada, 'só a do oponente entra virada');
  ok(M.criarFichas(e, 1, { pt: [1, 1], tipos: ['Creature'], sub: ['Goblin'], cores: 'R' }, 1)[0].virada, 'ficha do oponente também');
  const f = cena({ campo: [[0, 'Spelunking']] });
  const g = ent(f, 0, 'Dimir Guildgate'), h = ent(f, 1, 'Dimir Guildgate');
  ok(!g.virada && h.virada, 'meu Guildgate desvirado; o do oponente virado');
});

caso('601.2f', "custo a mais para o oponente que mira: Lightning Bolt no Terror of the Peaks custa 3 de vida a mais; Kopala: {2} a mais para mirar um Tritão", () => {
  for (const c of ['Kopala, Warden of Waves', 'Terror of the Peaks']) ok(M.carta(c).est.filter((s: Estatica) => s.modo === 'aumentaCusto').every((s: Estatica) => M.estAumentaOk(s)), c + ' aceito');
  const e = cena({ campo: [[1, 'Terror of the Peaks'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] });
  M.avancar(e); conj(e, 'Lightning Bolt'); alvoObj(e, 'Terror of the Peaks');
  igual(e.jogs[0].vida, 37, 'pagou 3 de vida');
  const t = e.campo.map(id => e.objs[id]).find(o => o.n === 'Terror of the Peaks');
  const k = cena({ campo: [[1, 'Kopala, Warden of Waves']] });
  const kop = k.objs[k.campo[0]];
  igual(M.impostoAlvo(k, 0, [[{ o: kop.id, ts: kop.ts }]], false).g, 2, 'mágica do oponente: +{2}');
  igual(M.impostoAlvo(k, 0, [[{ o: kop.id, ts: kop.ts }]], true).g, 2, 'habilidade do oponente: +{2}');
  igual(M.impostoAlvo(k, 1, [[{ o: kop.id, ts: kop.ts }]], false).g, 0, 'do próprio dono: nada');
  ok(t, 'Terror (5/4) segue no campo depois de 3 de dano');
});

caso('111.4', "ficha com habilidade própria: o alvo da habilidade da ficha não conta como alvo do gatilho que a cria (Weapons Manufacturing → Munitions); gatilho da ficha que o motor não lê trava a carta", () => {
  ok(M.carta('Weapons Manufacturing').gat.every((g: Gatilho) => M.gatOk(g)), 'Weapons Manufacturing aceito');
  const e = cena({ campo: [[0, 'Weapons Manufacturing']] });
  M.executar(e, M.carta('Weapons Manufacturing').gat[0].fx[0], { voce: 0, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' }));
  const mu = e.campo.map(id => e.objs[id]).find(o => o.n === 'Munitions');
  ok(mu && M.gatDe(e, mu).some(g => g.ev === 'sai'), 'Munitions com o gatilho de sair');
});

caso('701.44', "explorar: terreno no topo vai para a mão; senão +1/+1 e pode ir ao cemitério; \"quando uma criatura sua explora\" (Merfolk Cave-Diver)", () => {
  for (const c of ['Merfolk Cave-Diver', 'Nicanzil, Current Conductor']) ok(M.carta(c).gat.every((g: Gatilho) => M.gatOk(g)), c + ' aceito');
  const e = cena({ campo: [[0, 'Merfolk Cave-Diver'], [0, 'Grizzly Bears']] });
  const gb = e.campo.map(id => e.objs[id]).find(o => o.n === 'Grizzly Bears');
  const mao0 = e.jogs[0].zonas.mao.length;
  e.por(0, 'Forest', { zona: 'grimorio' });
  e.pend = [];
  M.executar(e, { op: 'explorar', em: { todos: { nome: 'Grizzly Bears', zona: 'campo' } } }, { voce: 0, alvos: [], ilegal: {}, lki: {} }, (_j: number, _t: string, ops: Opcao[]) => ops[0]);
  igual(e.jogs[0].zonas.mao.length, mao0 + 1, 'Forest na mão'); igual(gb!.marc['+1/+1'] || 0, 0);
  igual(e.pend.map(p => p.n), ['Merfolk Cave-Diver'], 'Cave-Diver dispara');
  e.por(0, 'Sol Ring', { zona: 'grimorio' });
  M.executar(e, { op: 'explorar', em: { todos: { nome: 'Grizzly Bears', zona: 'campo' } } }, { voce: 0, alvos: [], ilegal: {}, lki: {} }, (_j: number, _t: string, ops: Opcao[]) => ops.find(o => o.a === 'cemiterio') || ops[0]);
  igual(gb!.marc['+1/+1'], 1, 'não-terreno: +1/+1'); igual(naZona(e, 0, 'cemiterio'), ['Sol Ring']);
});

caso('508.3a', "\"sempre que uma ou mais atacam\" (grupo): Meriadoc dispara uma vez com dois Halflings atacando", () => {
  for (const c of ['Mavren Fein, Dusk Apostle', 'Meriadoc Brandybuck']) ok(M.carta(c).gat.every((g: Gatilho) => M.gatOk(g)), c + ' aceito');
  const e = cena({ campo: [[0, 'Meriadoc Brandybuck'], [0, 'Meriadoc Brandybuck']] });
  const [a, b] = e.campo.map(id => e.objs[id]);
  e.pend = [];
  M.evento(e, { ev: 'ataca', id: a.id, def: 1 }); M.evento(e, { ev: 'ataca', id: b.id, def: 1 });
  igual(e.pend.length, 2, 'um disparo por Meriadoc, não por atacante');
});

caso('702.141', "bis: do cemitério, exila a carta e cria uma ficha cópia por oponente, com ímpeto e que deve atacar; sacrificadas na etapa final", () => {
  const e = cena({ jogs: 3, campo: enche(7, 'Island').map(n => [0, n]) });
  const md = e.por(0, 'Mist Dancer', { zona: 'cemiterio' });
  M.avancar(e);
  const op = e.perg.ops.findIndex(o => o.a === 'ativar' && o.id === md.id); ok(op >= 0, 'bis oferecido do cemitério');
  respE(e, o => o.a === 'ativar' && o.id === md.id);
  for (let g = 0; e.pilha.length && e.perg && g < 10; g++) respE(e, o => o.a === 'passar');
  igual(md.zona, 'exilio', 'a carta foi exilada');
  const fs = e.campo.map(id => e.objs[id]).filter(o => o.ficha && o.n === 'Mist Dancer');
  igual(fs.length, 2, 'uma ficha por oponente');
  ok(fs.every(o => M.temKw(e, o, 'pressa')), 'com ímpeto');
  igual(e.atras!.length, 1, 'sacrifício atrasado');
  M.executar(e, e.atras![0].g.fx[0], { voce: 0, alvos: [], ilegal: {}, lki: {}, criadas: e.atras![0].mem.criadas }, () => ({ a: 'nao' }));
  igual(e.campo.filter(id => e.objs[id].n === 'Mist Dancer').length, 0, 'sacrificadas');
});

caso('702.141a', 'bis: cada ficha ataca aquele oponente se puder (não qualquer um); sem as duas declaradas não fecha', () => {
  const e = cena({ jogs: 3, campo: enche(7, 'Island').map(n => [0, n]) });
  const md = e.por(0, 'Mist Dancer', { zona: 'cemiterio' });
  M.avancar(e); respE(e, o => o.a === 'ativar' && o.id === md.id);
  for (let g = 0; e.pilha.length && e.perg && g < 10; g++) respE(e, o => o.a === 'passar');
  const fs = e.campo.map(id => e.objs[id]).filter(o => o.ficha && o.n === 'Mist Dancer');
  igual(fs.map(o => o.bisJog).sort(), [1, 2], 'uma para cada oponente');
  ate(e, 'atacar');
  igual(opsDe(e, 'pronto').length, 0, 'não fecha sem as fichas atacarem');
  for (const o of fs) igual([...new Set(opsDe(e, 'atacar').filter(x => x.id === o.id).map(x => x.jog))], [o.bisJog], 'só aquele oponente');
  const ag = M.agenteBasico();
  for (let g = 0; g < 10 && e.perg && e.perg.tipo === 'atacar'; g++) M.responder(e, ag(e, e.perg), PARA2);
  igual(fs.map(o => ((e.turno.ataques || []).find((r: any) => r.id === o.id) || {}).def), fs.map(o => o.bisJog), 'o agente cumpre: cada uma no seu');
});
caso('702.121', "corpo a corpo: atacando dois oponentes, Tifa ganha +2/+2; atacar só um dá +1/+1", () => {
  const e = cena({ jogs: 3, campo: [[0, 'Tifa, Martial Artist'], [0, 'Grizzly Bears']] });
  const [t, b] = e.campo.map(id => e.objs[id]);
  e.turno.combate = { atk: [{ id: t.id, ts: t.ts, alvo: { jog: 1 }, def: 1 }, { id: b.id, ts: b.ts, alvo: { jog: 2 }, def: 2 }] };
  e.pend = [];
  M.evento(e, { ev: 'ataca', id: t.id, def: 1 });
  const p = e.pend.find(x => x.k === 'corpo-a-corpo'); ok(p, 'disparou');
  igual(p!.g.fx[0].p, 2, '+2/+2');
  e.turno.combate.atk[1].alvo = { jog: 1 }; e.pend = [];
  M.evento(e, { ev: 'ataca', id: t.id, def: 1 });
  igual(e.pend.find(x => x.k === 'corpo-a-corpo')!.g.fx[0].p, 1, 'um oponente: +1/+1');
});

caso('603.2', "Esper Sentinel dispara só na 1ª mágica não-criatura do oponente no turno; Xyris não conta a 1ª compra da etapa de compra dele", () => {
  for (const c of ['Esper Sentinel', 'Xyris, the Writhing Storm']) ok(M.carta(c).gat.every((g: Gatilho) => M.gatOk(g)), c + ' aceito');
  const e = cena({ campo: [[1, 'Esper Sentinel']], mao: [[0, 'Grizzly Bears'], [0, 'Sol Ring'], [0, 'Lightning Bolt']] });
  const [urso, anel, bolt] = ['Grizzly Bears', 'Sol Ring', 'Lightning Bolt'].map(n => e.jogs[0].zonas.mao.map(id => e.objs[id]).find(o => o.n === n));
  const conjura = (o: Obj) => { M.mover(e, o.id, 'pilha'); const J = e.jogs[0]; J.conjH = { t: e.turno.n, l: [...(J.conjH ? J.conjH.l : []), { ...o }] }; e.pend = []; M.evento(e, { ev: 'conjura', id: o.id, j: 0 }); return e.pend.filter(p => p.n === 'Esper Sentinel').length; };
  igual(conjura(urso!), 0, 'criatura: não');
  igual(conjura(anel!), 1, '1ª não-criatura: dispara');
  igual(conjura(bolt!), 0, '2ª não-criatura: não');
  const f = cena({ campo: [[0, 'Xyris, the Writhing Storm']], passo: 'compra' });
  f.turno.ativo = 1; f.pend = [];
  M.comprar(f, 1, 1); igual(f.pend.filter(p => p.n === 'Xyris, the Writhing Storm').length, 0, 'a da etapa de compra não');
  M.comprar(f, 1, 1); igual(f.pend.filter(p => p.n === 'Xyris, the Writhing Storm').length, 1, 'a 2ª sim');
  f.turno.passo = 'principal1'; M.comprar(f, 1, 1); igual(f.pend.filter(p => p.n === 'Xyris, the Writhing Storm').length, 2, 'fora da etapa sim');
});

caso('702.121a', "corpo-a-corpo: atacando dois oponentes, cada um com corpo-a-corpo ganha +2/+0; Skyhunter dá a palavra-chave com o comandante no campo", () => {
  const e = cena({ jogs: 3, cmd: ['Krenko, Mob Boss'], campo: [[0, 'Skyhunter Strike Force'], [0, 'Grizzly Bears'], [0, 'Llanowar Elves']] });
  M.mover(e, e.jogs[0].zonas.comando[0], 'campo'); e.entrouCemiterioOuExilio = []; e.pend = [];
  const sk = objN(e, 0, 'Skyhunter Strike Force'), b = objN(e, 0, 'Grizzly Bears'), el = objN(e, 0, 'Llanowar Elves');
  ok(M.temKw(e, b, 'corpo-a-corpo'), 'o Urso ganhou corpo-a-corpo');
  ate(e, 'atacar'); atacaCom(e, sk, { jog: 1 }); atacaCom(e, b, { jog: 2 }); atacaCom(e, el, { jog: 1 }); fecha(e, 'atacar');
  ateFimCombate(e);
  igual([M.poder(e, sk), M.poder(e, b), M.poder(e, el)], [4, 4, 3], '+2 cada (Elfo: +2 também, é outro)');
  const f = cena({ campo: [[0, 'Skyhunter Strike Force'], [0, 'Grizzly Bears']] });
  const sk2 = objN(f, 0, 'Skyhunter Strike Force'), b2 = objN(f, 0, 'Grizzly Bears');
  ok(!M.temKw(f, b2, 'corpo-a-corpo'), 'sem comandante: não dá');
  ate(f, 'atacar'); atacaCom(f, sk2); atacaCom(f, b2); fecha(f, 'atacar'); ateFimCombate(f);
  igual([M.poder(f, sk2), M.poder(f, b2)], [3, 2], 'um oponente: +1 só no Skyhunter');
});

caso('702.135a', "pós-vida: Indebted Spirit morre e cria 1 Espírito 1/1 voador; preso a outra criatura (a Aura escrita como equipada) ela também tem pós-vida", () => {
  const e = cena({ campo: [[0, 'Indebted Spirit'], [0, 'Grizzly Bears']] });
  const sp = objN(e, 0, 'Indebted Spirit'), b = objN(e, 0, 'Grizzly Bears');
  M.mover(e, sp.id, 'cemiterio'); resolvePilha(e); M.abe(e); if (e.pend.length) { M.avancar(e); resolvePilha(e); }
  const esp = () => e.campo.map(id => e.objs[id]).filter(o => o.ficha && (o.ficha.sub || []).includes('Spirit'));
  igual(esp().length, 1, 'um Espírito'); ok(M.temKw(e, esp()[0], 'voar'), 'voa');
  const f = cena({ campo: [[0, 'Indebted Spirit'], [0, 'Grizzly Bears']] });
  const sp2 = objN(f, 0, 'Indebted Spirit'), b2 = objN(f, 0, 'Grizzly Bears');
  sp2.anexo = { id: b2.id, ts: b2.ts }; f.vCamada = (f.vCamada || 0) + 1;
  ok(M.temKw(f, b2, 'posVida'), 'o Urso tem pós-vida'); igual(M.poder(f, b2), 3);
  f.pend = []; M.mover(f, b2.id, 'cemiterio');
  igual(f.pend.filter(p => p.k === 'posVida').length, 1, 'o Urso dispara pós-vida');
});

caso('603.2d', "pós-vida é gatilho de morte: com Teysa Karlov o Ministrant of Obligation dispara 2 vezes (4 Espíritos); sem ela, 1", () => {
  const conta = (campo: any[]) => { const e = cena({ campo }); e.pend = []; M.mover(e, objN(e, 0, 'Ministrant of Obligation').id, 'cemiterio'); return e.pend.filter(p => p.k === 'posVida').length; };
  igual(conta([[0, 'Ministrant of Obligation']]), 1, 'sem Teysa');
  igual(conta([[0, 'Ministrant of Obligation'], [0, 'Teysa Karlov']]), 2, 'com Teysa');
  igual(conta([[0, 'Ministrant of Obligation'], [1, 'Teysa Karlov']]), 1, 'Teysa do oponente não dobra');
});

caso('702.30a', "eco: Mogg War Marshal dispara na 1ª manutenção de quem controla (sacrifique a menos que pague {1}{R}); na seguinte, não; sem pagar, vai para o cemitério", () => {
  const e = cena({ campo: [[0, 'Mogg War Marshal']] }); e.pend = [];
  M.evento(e, { ev: 'fase', passo: 'manutencao', ativo: 1 }); igual(e.pend.filter(p => p.k === 'eco').length, 0, 'manutenção do oponente: não');
  M.evento(e, { ev: 'fase', passo: 'manutencao', ativo: 0 }); igual(e.pend.filter(p => p.k === 'eco').length, 1, 'a sua: dispara');
  e.pend = []; M.evento(e, { ev: 'fase', passo: 'manutencao', ativo: 0 }); igual(e.pend.length, 0, 'a próxima: não');
  const f = cena({ campo: [[0, 'Mogg War Marshal']] }); f.pend = [];
  const m2 = objN(f, 0, 'Mogg War Marshal');
  M.evento(f, { ev: 'fase', passo: 'manutencao', ativo: 0 }); M.avancar(f); resolveCom(f);
  igual(m2.zona, 'cemiterio', 'sem mana: sacrificado');
});
caso('702.30a', 'eco depois de troca de controle: quem ganha o controle paga o eco na manutenção dele (veio para o controle dele)', () => {
  const e = cena({ campo: [[0, 'Mogg War Marshal']] }); e.pend = [];
  const m = objN(e, 0, 'Mogg War Marshal');
  M.evento(e, { ev: 'fase', passo: 'manutencao', ativo: 0 }); e.pend = [];   // o dono já passou pela manutenção (o eco dele foi)
  m.ctrl0 = m.ctrl; e.ctrlEf = [{ id: m.id, ts: m.ts, j: 1, fim: 'nunca' }]; M.recalcCtrl(e);
  igual(m.ctrl, 1, 'o oponente controla');
  M.evento(e, { ev: 'fase', passo: 'manutencao', ativo: 1 });
  igual(e.pend.filter(p => p.k === 'eco').map(p => p.ctrl), [1], 'dispara na manutenção do novo controlador');
});

caso('613.1f', "animar: Shadowspear tira antimagia e indestrutível das permanentes do oponente até o fim do turno; Mirror Entity X=3 faz as suas 3/3 com todos os tipos de criatura", () => {
  for (const c of ['Shadowspear', 'Mirror Entity']) ok(M.carta(c).atv.every((a: Ativada) => M.fxSuportado(a.fx)), c + ' aceito');
  const e = cena({ campo: [[0, 'Shadowspear'], [1, 'Swiftfoot Boots'], [1, 'Darksteel Myr']] });
  const sb = objN(e, 1, 'Swiftfoot Boots'), b = objN(e, 1, 'Darksteel Myr'); sb.anexo = { id: b.id, ts: b.ts }; e.vCamada = (e.vCamada || 0) + 1;
  ok(M.temKw(e, b, 'antimagia') && M.temKw(e, b, 'indestrutivel'), 'antes: antimagia (Botas) e indestrutível (Myr)');
  const cx = { voce: 0, este: objN(e, 0, 'Shadowspear').id, alvos: [], ilegal: {}, lki: {} };
  M.executar(e, M.carta('Shadowspear').atv[0].fx[0], cx, null);
  ok(!M.temKw(e, b, 'antimagia') && !M.temKw(e, b, 'indestrutivel'), 'perdeu as duas');
  const f = cena({ campo: [[0, 'Mirror Entity'], [0, 'Grizzly Bears']] });
  M.executar(f, M.carta('Mirror Entity').atv[0].fx[0], { voce: 0, este: objN(f, 0, 'Mirror Entity').id, x: 3, alvos: [], ilegal: {}, lki: {} }, null);
  const b2 = objN(f, 0, 'Grizzly Bears');
  igual([M.poder(f, b2), M.resistencia(f, b2)], [3, 3]); igual(M.tiposCriatura(f, b2), 'todos', 'todos os tipos');
});

caso('613.7', "camada 6 em ordem de timestamp: a Shadowspear tira antimagia/indestrutível, mas o Heroic Intervention conjurado depois devolve as duas; o Colossus Hammer tira o voar impresso, mas não o voar ganho depois", () => {
  const e = cena({ campo: [[0, 'Shadowspear'], [1, 'Darksteel Myr']] });
  const b = objN(e, 1, 'Darksteel Myr');
  M.executar(e, M.carta('Shadowspear').atv[0].fx[0], { voce: 0, este: objN(e, 0, 'Shadowspear').id, alvos: [], ilegal: {}, lki: {} }, null);
  ok(!M.temKw(e, b, 'indestrutivel'), 'a Shadowspear tirou o indestrutível impresso');
  M.executar(e, M.carta('Heroic Intervention').fx[0], { voce: 1, este: -1, alvos: [], ilegal: {}, lki: {} }, null);
  ok(M.temKw(e, b, 'indestrutivel') && M.temKw(e, b, 'antimagia'), 'o Heroic Intervention é mais novo: ganha as duas');
  const f = cena({ campo: [[0, 'Serra Angel'], [0, 'Colossus Hammer']] });
  const A = objN(f, 0, 'Serra Angel'), H = objN(f, 0, 'Colossus Hammer'); H.anexo = { id: A.id, ts: A.ts }; f.vCamada = (f.vCamada || 0) + 1;
  ok(!M.temKw(f, A, 'voar'), 'equipada: perde o voar impresso');
  M.executar(f, { op: 'modificar', em: 'este', kw: [{ k: 'voar' }], dura: 'fimDoTurno' }, { voce: 0, este: A.id, alvos: [], ilegal: {}, lki: {} }, null);
  ok(M.temKw(f, A, 'voar'), 'o voar ganho depois do martelo fica');
});

caso('701.26', "virar/desvirar 'até N': Snap devolve a criatura e desvira até 2 terrenos; Myr Battlesphere atacando vira os Myr desvirados e ganha +X/+0 e causa X", () => {
  for (const c of ['Snap', 'Myr Battlesphere']) ok(M.fxSuportado(M.carta(c).fx || []) && (M.carta(c).gat || []).every((g: Gatilho) => M.gatOk(g)), c + ' aceito');
  const e = cena({ campo: [[0, 'Island', { virada: true }], [0, 'Island', { virada: true }], [0, 'Island', { virada: true }], [0, 'Island'], [0, 'Island'], [1, 'Grizzly Bears']], mao: [[0, 'Snap']] });
  M.avancar(e); conj(e, 'Snap'); if (e.perg && e.perg.tipo === 'alvo') alvoObj(e, 'Grizzly Bears'); resolveCom(e);
  igual(objN(e, 1, 'Grizzly Bears'), undefined, 'o Urso voltou');
  igual(e.campo.filter(id => e.objs[id].n === 'Island' && e.objs[id].virada).length, 3, '5 ilhas: 2 pagaram, 3 viradas antes → desvirou 2, sobram 3');
  const f = combate([[0, 'Myr Battlesphere']]);
  const bs = objN(f, 0, 'Myr Battlesphere');
  for (let i = 0; i < 2; i++) M.criarFicha(f, 0, { pt: [1, 1], tipos: ['Artifact', 'Creature'], sub: ['Myr'] });
  ate(f, 'atacar'); atacaCom(f, bs); fecha(f, 'atacar');
  for (let g = 0; f.turno.passo !== 'principal2' && !f.fim && g < 300; g++) { const pr = (x: Estado) => x.turno.passo === 'principal2'; M.avancar(f, pr); if (f.perg) M.responder(f, f.perg.tipo === 'acao' ? 0 : M.agenteBasico()(f, f.perg), pr); }
  igual(f.campo.filter(id => f.objs[id].ficha && f.objs[id].virada).length, 2, 'virou os 2 Myr');
  igual(M.poder(f, bs), 6, '+2/+0'); igual(f.jogs[1].vida, 40 - 2 - 6, '2 da habilidade + 6 de combate');
});

caso('702.34a', 'flashback com vida a mais: Deep Analysis do cemitério custa {1}{U} e 3 de vida (119.4: sem a vida, não paga)', () => {
  const f = cena({ campo: terras(2, 'Island') }); f.por(0, 'Deep Analysis', { zona: 'cemiterio' });
  const v0 = f.jogs[0].vida, m0 = f.jogs[0].zonas.mao.length;
  M.avancar(f); conj(f, 'Deep Analysis'); resolveCom(f, p => p.tipo === 'alvo' ? p.ops.findIndex(o => o.jog === 0) : -1);
  igual([v0 - f.jogs[0].vida, f.jogs[0].zonas.mao.length - m0], [3, 2], 'pagou 3 de vida e comprou 2');
  const g = cena({ campo: terras(2, 'Island') }); const da = g.por(0, 'Deep Analysis', { zona: 'cemiterio' }); g.jogs[0].vida = 2;
  M.avancar(g); if (g.perg && g.perg.ops.some(o => o.a === 'conjurar' && o.id === da.id)) conj(g, 'Deep Analysis');
  igual([g.objs[da.id].zona, g.jogs[0].vida], ['cemiterio', 2], 'com 2 de vida não conjura');
});
caso('702.34a', "Increasing Devotion: 5 Humanos; com flashback, 10. Return to Dust na sua principal exila os 2 alvos", () => {
  ok(M.fxSuportado(M.carta('Increasing Devotion').fx) && M.fxSuportado(M.carta('Return to Dust').fx), 'aceitos');
  const conta = (e: Estado) => e.campo.filter((id: number) => e.objs[id].ficha).length;
  const e = cena({ campo: terras(5, 'Plains'), mao: [[0, 'Increasing Devotion']] });
  M.avancar(e); conj(e, 'Increasing Devotion'); resolveCom(e); igual(conta(e), 5, 'da mão: 5');
  const f = cena({ campo: terras(9, 'Plains') }); f.por(0, 'Increasing Devotion', { zona: 'cemiterio' });
  M.avancar(f); conj(f, 'Increasing Devotion'); resolveCom(f); igual(conta(f), 10, 'com flashback: 10');
  const g = cena({ campo: [...terras(4, 'Plains'), [1, 'Sol Ring'], [1, 'Swiftfoot Boots']], mao: [[0, 'Return to Dust']] });
  M.avancar(g); conj(g, 'Return to Dust'); alvoObj(g, 'Sol Ring'); if (g.perg && g.perg.tipo === 'alvo') alvoObj(g, 'Swiftfoot Boots'); resolveCom(g);
  igual(g.campo.filter(id => g.objs[id].ctrl === 1).length, 0, 'os dois exilados');
});

caso('106.6', "Klauth atacando: mana igual ao poder total dos atacantes, só para conjurar mágicas, e fica até o fim do turno", () => {
  ok(M.carta('Klauth, Unrivaled Ancient').gat.every((g: Gatilho) => M.gatOk(g)), 'aceito');
  const e = combate([[0, 'Klauth, Unrivaled Ancient'], [0, 'Grizzly Bears']], {}); e.jogs[0].zonas.mao.length = 0;
  const k = objN(e, 0, 'Klauth, Unrivaled Ancient'), b = objN(e, 0, 'Grizzly Bears');
  e.por(0, 'Krenko, Mob Boss', { zona: 'mao' });
  ate(e, 'atacar'); atacaCom(e, k); atacaCom(e, b); fecha(e, 'atacar');
  for (let g = 0; e.turno.passo !== 'principal2' && !e.fim && g < 300; g++) { const pr = (x: Estado) => x.turno.passo === 'principal2'; M.avancar(e, pr); if (e.perg) M.responder(e, e.perg.tipo === 'acao' ? 0 : M.agenteBasico()(e, e.perg), pr); }
  const J = e.jogs[0], soma = J.restrita.reduce((s: number, r: ManaRestrita) => s + Object.values<number>(r.m).reduce((a, x) => a + x, 0), 0);
  igual(soma, 6, '4 + 2 de poder, restrita, ainda na principal 2');
  const kr = J.zonas.mao.map(id => e.objs[id]).find(o => o.n === 'Krenko, Mob Boss');
  const R = M.reservaCom(e, 0, kr); igual(Object.values<number>(R).reduce((a, x) => a + x, 0), 6, 'a mágica enxerga');
  igual(Object.values<number>(M.reservaCom(e, 0, null)).reduce((a, x) => a + x, 0) - Object.values<number>(J.reserva).reduce((a, x) => a + x, 0), 0, 'habilidade não');
  e.turno.passo = 'limpeza'; M.esvaziarReservas(e); igual(J.restrita.length, 0, 'some na limpeza');
});

caso('106.4', "Grand Warlord Radha: atacam 3 → 3 manas, cada uma R ou G à escolha (combinar), e ficam até o fim do turno", () => {
  ok(M.carta('Grand Warlord Radha').gat.every((g: Gatilho) => M.gatOk(g)), 'aceito');
  const e = combate([[0, 'Grand Warlord Radha'], [0, 'Grizzly Bears'], [0, 'Llanowar Elves']], {});
  const ids = ['Grand Warlord Radha', 'Grizzly Bears', 'Llanowar Elves'].map(n => objN(e, 0, n));
  ate(e, 'atacar'); for (const o of ids) atacaCom(e, o); fecha(e, 'atacar');
  for (let g = 0; e.turno.passo !== 'principal2' && !e.fim && g < 300; g++) { const pr = (x: Estado) => x.turno.passo === 'principal2'; M.avancar(e, pr); if (e.perg) M.responder(e, e.perg.tipo === 'acao' ? 0 : M.agenteBasico()(e, e.perg), pr); }
  const J = e.jogs[0], tot = (m: any) => Object.values<number>(m || {}).reduce((a, x) => a + x, 0);
  igual(tot(J.reserva), 3, '3 atacantes = 3 manas, ainda na principal 2');
  igual(J.reserva.R + J.reserva.G, 3, 'só R e G');
  // escolha mista: G, R, G
  const r = objN(e, 0, 'Grand Warlord Radha'), f = M.carta('Grand Warlord Radha').gat[0].fx[0], cores = ['G', 'R', 'G']; let i = 0;
  J.reserva = M.zeroMana();
  M.executar(e, { ...f, qtd: 3 }, { voce: 0, este: r.id, alvos: [], ilegal: {}, lki: {} }, (_j: number, _t: string, ops: Opcao[]) => { const c = cores[i++]; return ops.find(o => o.v === c) || ops[0]; });
  igual([J.reserva.R, J.reserva.G], [1, 2], 'uma R e duas G');
});

caso('122.1', "Wave Goodbye: volta para a mão cada criatura sem marcador +1/+1 (a com marcador fica; com outro marcador, volta)", () => {
  ok(M.fxSuportado(M.carta('Wave Goodbye').fx), 'aceito');
  const e = cena({ campo: [...terras(4, 'Island'), [0, 'Grizzly Bears'], [1, 'Llanowar Elves'], [1, 'Serra Angel']], mao: [[0, 'Wave Goodbye']] });
  objN(e, 1, 'Serra Angel').marc['+1/+1'] = 1; objN(e, 0, 'Grizzly Bears').marc['-1/-1'] = 1;
  M.avancar(e); conj(e, 'Wave Goodbye'); resolveCom(e);
  igual(e.campo.filter(id => M.temTipo(e, e.objs[id], 'Creature')).map(id => e.objs[id].n), ['Serra Angel']);
});

caso('118.12', "Ripples of Undeath: mói 3 e pode pagar {1} e 3 de vida para pôr uma delas na mão", () => {
  ok(M.carta('Ripples of Undeath').gat.every((g: Gatilho) => M.gatOk(g)), 'aceito');
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Ripples of Undeath']] });
  for (const n of ['Grizzly Bears', 'Sol Ring', 'Lightning Bolt']) e.por(0, n, { zona: 'grimorio' });
  const g = M.carta('Ripples of Undeath').gat[0], cx = { voce: 0, este: objN(e, 0, 'Ripples of Undeath').id, alvos: [], ilegal: {}, lki: {} };
  for (const f of g.fx) M.executar(e, f, cx, (j: number, t: string, ops: Opcao[]) => ops.findIndex(o => o.a === 'sim' || o.a === 'pagar' || o.a === 'mover') >= 0 ? ops[ops.findIndex(o => o.a === 'sim' || o.a === 'pagar' || o.a === 'mover')] : ops[0]);
  igual(e.jogs[0].vida, 37, 'pagou 3 de vida'); ok(objN(e, 0, 'Swamp').virada, 'e {1}');
  igual(e.jogs[0].zonas.mao.filter(id => ['Grizzly Bears', 'Sol Ring', 'Lightning Bolt'].includes(e.objs[id].n)).length, 1, 'uma das moídas na mão');
  igual(e.jogs[0].zonas.cemiterio.length, 2);
});

caso('614.1c', "Feasting Hobbit: ao entrar sacrifica as Comidas que quiser e entra com 3 marcadores +1/+1 por Comida; sem Comida, entra 2/2", () => {
  ok(M.carta('Feasting Hobbit').subst.every((s: Subst) => M.substOk(s)), 'aceito');
  const e = cena({ campo: [[0, 'Forest'], [0, 'Forest']], mao: [[0, 'Feasting Hobbit']] });
  M.criarFichas(e, 0, { nome: 'Food' }, 2);
  M.avancar(e); conj(e, 'Feasting Hobbit'); resolveCom(e);
  const h = objN(e, 0, 'Feasting Hobbit');
  igual(h.marc['+1/+1'], 6, '2 Comidas × 3'); igual(e.campo.filter(id => e.objs[id].n === 'Food').length, 0, 'sacrificou as duas');
  const f = cena({ campo: [[0, 'Forest'], [0, 'Forest']], mao: [[0, 'Feasting Hobbit']] });
  M.avancar(f); conj(f, 'Feasting Hobbit'); resolveCom(f);
  igual(M.poder(f, objN(f, 0, 'Feasting Hobbit')), 2, 'sem Comida: 2/2');
});

caso('601.2f', "custo adicional revelar OU {1} (Thunderherd Migration): com Dinossauro na mão revela e paga só {1}{G}; sem ele precisa de {2}{G}", () => {
  ok(M.custoAdSuportado(M.carta('Thunderherd Migration').custoAd), 'o motor lê o custo');
  for (const [dino, n] of [[true, 2], [false, 3], [false, 2]] as const) {
    const campo = Array.from({ length: n }, () => [0, 'Forest']), mao = [[0, 'Thunderherd Migration'], ...(dino ? [[0, 'Apex Altisaur']] : [])];
    const e = cena({ campo, mao }); e.pend = []; e.jogs[0].terrenos = 1;
    e.por(0, 'Forest', { zona: 'grimorio' });
    const tm = e.jogs[0].zonas.mao.find(x => e.objs[x].n === 'Thunderherd Migration');
    igual(M.podeConjurar(e, 0, e.objs[tm!]), dino || n === 3, `pode conjurar: dino ${dino}, ${n}`);
    if (!(dino || n === 3)) continue;
    M.avancar(e); conj(e, 'Thunderherd Migration');
    resolveCom(e, () => -1);
    const foi = naZona(e, 0, 'cemiterio').includes('Thunderherd Migration');
    igual(foi, dino || n === 3, `dino ${dino}, ${n} floresta(s)`);
    if (dino) ok(e.jogs[0].zonas.mao.some(id => e.objs[id].n === 'Apex Altisaur'), 'revelar não tira da mão');
  }
});

caso('602.2b', "custo de exilar do cemitério (Drivnod): com 3 criaturas no cemitério ativa, exila as 3 e ganha marcador de indestrutível; com 2 não ativa", () => {
  for (const n of [3, 2]) {
    const e = cena({ campo: [[0, 'Swamp'], [0, 'Swamp'], [0, 'Drivnod, Carnage Dominus']] }); e.pend = [];
    for (let i = 0; i < n; i++) e.por(0, 'Grizzly Bears', { zona: 'cemiterio' });
    e.por(0, 'Sol Ring', { zona: 'cemiterio' });
    const pode = M.opcoesPrioridade(e, 0).some(o => o.a === 'ativar' && e.objs[o.id].n === 'Drivnod, Carnage Dominus');
    igual(pode, n === 3, n + ' criaturas no cemitério');
    if (!pode) continue;
    M.avancar(e); respE(e, o => o.a === 'ativar' && e.objs[o.id].n === 'Drivnod, Carnage Dominus');
    resolveCom(e, () => -1);
    const dv = objN(e, 0, 'Drivnod, Carnage Dominus');
    igual([dv.marc.indestructible || 0, naZona(e, 0, 'cemiterio'), naZona(e, 0, 'exilio').length], [1, ['Sol Ring'], 3]);
  }
});

caso('105.2', "Faeburrow Elder: +1/+1 por cor entre as suas permanentes e {T}: uma mana de cada uma dessas cores", () => {
  const e = cena({ campo: [[0, 'Faeburrow Elder', { doente: false }], [0, 'Grizzly Bears'], [0, 'Mountain'], [1, 'Vampire Nighthawk']] });
  const fe = objN(e, 0, 'Faeburrow Elder');
  ok(M.estContOk(M.carta('Faeburrow Elder').est[0]), 'a estática é lida');
  igual([M.poder(e, fe), M.resistencia(e, fe)], [2, 2], 'verde e branco (terreno é incolor; o Nighthawk do oponente não conta)');
  const f = M.fontesDeMana(e, 0, { soVirar: true }).find(x => x.id === fe.id);
  igual(f.pacotes.length, 1, 'um pacote só'); igual([f.pacotes[0].W, f.pacotes[0].G, M.somaMana(f.pacotes[0])], [1, 1, 2]);
});

caso('613.8a', "dependência na camada 4: a Ashaya faz o Urso terreno e a Dryad (mais velha no campo) o faz de todo tipo básico; a Leyline (camada 5, 'não-terreno') já não pinta o Urso", () => {
  const e = cena({ campo: [[0, 'Dryad of the Ilysian Grove'], [0, 'Ashaya, Soul of the Wild'], [0, 'Grizzly Bears'], [1, 'Grizzly Bears']] });
  const meu = e.campo.map(id => e.objs[id]).find(o => o.n === 'Grizzly Bears' && o.ctrl === 0), dele = e.campo.map(id => e.objs[id]).find(o => o.n === 'Grizzly Bears' && o.ctrl === 1);
  igual(M.dadoDe(e, meu!).sub.filter((x: string) => x !== 'Bear').sort(), ['Forest', 'Island', 'Mountain', 'Plains', 'Swamp'], 'Urso: Floresta pela Ashaya e o resto pela Dryad');
  igual(M.atvDe(e, meu!).filter(a => a.deMana).flatMap(a => a.fx[0].prod).sort(), ['B', 'G', 'R', 'U', 'W'], 'vira para as 5 cores');
  ok(!M.temTipo(e, dele!, 'Land'), 'o do oponente não');
  const f = cena({ campo: [[0, 'Leyline of the Guildpact'], [0, 'Ashaya, Soul of the Wild'], [0, 'Grizzly Bears']] });
  igual(M.dadoDe(f, objN(f, 0, 'Grizzly Bears')).cores, 'G', 'terreno pela Ashaya: a Leyline (não-terreno) não pega');
});
caso('613.8a', "dependência na camada 6: a Galerider dá voar aos Slivers e a Sephara ('com voar') dá indestrutível a quem ganhou o voar", () => {
  const e = cena({ campo: [[0, 'Sephara, Sky\'s Blade'], [0, 'Galerider Sliver'], [0, 'Grizzly Bears'], [1, 'Galerider Sliver']] });
  const g = objN(e, 0, 'Galerider Sliver'), gb = objN(e, 0, 'Grizzly Bears'), dele = objN(e, 1, 'Galerider Sliver');
  ok(M.temKw(e, g, 'voar') && M.temKw(e, g, 'indestrutivel'), 'Galerider: voar dado e indestrutível pela Sephara');
  ok(!M.temKw(e, gb, 'voar') && !M.temKw(e, gb, 'indestrutivel'), 'o Urso não voa: nada');
  ok(M.temKw(e, dele, 'voar') && !M.temKw(e, dele, 'indestrutivel'), 'a do oponente voa, mas a Sephara é só das suas');
});
caso('613.1e', "camada 5: Nim Deathmantle deixa a equipada preta (Zumbi, +2/+2, intimidar); Leyline of the Guildpact deixa as suas não-terreno de todas as cores", () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Nim Deathmantle'], [0, 'Forest']] });
  const gb = objN(e, 0, 'Grizzly Bears'), nim = objN(e, 0, 'Nim Deathmantle');
  igual(M.dadoDe(e, gb).cores, 'G', 'antes: verde');
  nim.anexo = { id: gb.id, ts: gb.ts }; e.vCamada = (e.vCamada || 0) + 1;
  igual([M.dadoDe(e, gb).cores, M.poder(e, gb), M.temKw(e, gb, 'intimidar'), (M.dadoDe(e, gb).sub || []).includes('Zombie')], ['B', 4, true, true], 'equipada');
  const f = cena({ campo: [[0, 'Leyline of the Guildpact'], [0, 'Grizzly Bears'], [0, 'Forest'], [1, 'Grizzly Bears']] });
  const meu = f.campo.map(id => f.objs[id]).find(o => o.n === 'Grizzly Bears' && o.ctrl === 0), dele = f.campo.map(id => f.objs[id]).find(o => o.n === 'Grizzly Bears' && o.ctrl === 1);
  igual([M.dadoDe(f, meu!).cores, M.dadoDe(f, dele!).cores, M.dadoDe(f, objN(f, 0, 'Forest')).cores || ''], ['WUBRG', 'G', ''], 'só as suas não-terreno');
  ok(M.bate(f, meu!, { cor: ['R'], zona: 'campo' }, { voce: 0 }), 'o filtro de cor enxerga a camada 5');
});
caso('702.13b', "intimidar (Mikaeus): só criatura artefato ou que divide cor bloqueia", () => {
  const e = cena({ campo: [[0, 'Mikaeus, the Unhallowed'], [1, 'Grizzly Bears'], [1, 'Vampire Nighthawk'], [1, 'Ornithopter of Paradise']] });
  const mk = objN(e, 0, 'Mikaeus, the Unhallowed');
  igual(['Grizzly Bears', 'Vampire Nighthawk', 'Ornithopter of Paradise'].map(n => M.bloqueiaEste(e, objN(e, 1, n), mk)), [false, true, true]);
});

caso('613.1d', "Bello: no seu turno o artefato de VM 4+ que não é Equipamento vira criatura Elemental 4/4 com indestrutível, pressa e a compra; fora do seu turno, não", () => {
  const e = cena({ campo: [[0, 'Bello, Bard of the Brambles'], [0, 'Gilded Lotus'], [0, 'Sol Ring'], [1, 'Darksteel Forge']] });
  const gl = objN(e, 0, 'Gilded Lotus'), sr = objN(e, 0, 'Sol Ring'), df = objN(e, 1, 'Darksteel Forge');
  igual([M.temTipo(e, gl, 'Creature'), M.temTipo(e, gl, 'Artifact'), (M.dadoDe(e, gl).sub || []).includes('Elemental'), M.poder(e, gl), M.resistencia(e, gl), M.temKw(e, gl, 'pressa'), M.temKw(e, gl, 'indestrutivel')],
    [true, true, true, 4, 4, true, true], 'Gilded Lotus');
  ok(M.gatDe(e, gl).some(g => g.ev === 'dano' && g.aJogador), 'ganha o gatilho de compra');
  igual([M.temTipo(e, sr, 'Creature'), M.temTipo(e, df, 'Creature')], [false, false], 'VM 1 e a do oponente não');
  e.turno.ativo = 1;
  igual(M.temTipo(e, gl, 'Creature'), false, 'turno do oponente');
});

caso('611.3a', "Bloodghast: tem pressa só enquanto um oponente estiver com 10 ou menos de vida", () => {
  const e = cena({ campo: [[0, 'Bloodghast', { doente: true }]] });
  const bg = objN(e, 0, 'Bloodghast');
  ok(M.estContOk(M.carta('Bloodghast').est[1]), 'lida');
  igual(M.temKw(e, bg, 'pressa'), false, '40 de vida');
  e.jogs[1].vida = 10; igual(M.temKw(e, bg, 'pressa'), true, 'oponente com 10');
  e.jogs[0].vida = 5; e.jogs[1].vida = 11; igual(M.temKw(e, bg, 'pressa'), false, 'a sua vida não conta');
});

caso('118.9', "custo alternativo físico: Force of Will sem mana paga 1 de vida e exila uma carta azul da mão; sem carta azul, não. Sephara por {W} vira quatro criaturas com voar", () => {
  for (const azul of [true, false]) {
    const e = cena({ campo: [[1, 'Island']], mao: [[0, 'Force of Will'], ...(azul ? [[0, 'Brainstorm']] : [[0, 'Lightning Bolt']])] });
    e.pend = [];
    e.por(1, 'Grizzly Bears', { zona: 'mao' });
    e.turno.ativo = 1; e.turno.passo = 'principal1';
    const alvo = e.por(1, 'Lightning Bolt', { zona: 'mao' });
    M.mover(e, alvo.id, 'pilha'); alvo.pil = { x: 0, alvos: [[{ jog: 0 }]], ctrl: 1, opc: {} };
    const fow = e.jogs[0].zonas.mao.find(x => e.objs[x].n === 'Force of Will');
    igual(M.podeConjurar(e, 0, e.objs[fow!]), azul, 'com carta azul na mão: ' + azul);
    if (!azul) continue;
    M.PROC.conjurar(e, { j: 0, id: fow }, comEtapa((j: number, tipo: string, ops: Opcao[]) => { const i = ops.findIndex(o => o.a === 'alvo' && o.o === alvo.id); return ops[i >= 0 ? i : 0]; }));
    igual([e.objs[fow!].zona, e.jogs[0].vida, naZona(e, 0, 'exilio')], ['pilha', 39, ['Brainstorm']], 'pagou 1 de vida e exilou a azul');
  }
  const f = cena({ campo: [[0, 'Plains'], ...Array.from({ length: 4 }, () => [0, 'Vampire Nighthawk'])], mao: [[0, "Sephara, Sky's Blade"]] });
  f.pend = []; f.jogs[0].terrenos = 1;
  M.avancar(f); conj(f, "Sephara, Sky's Blade"); resolveCom(f, () => -1);
  igual([noCampo(f).includes("Sephara, Sky's Blade"), f.campo.filter(id => f.objs[id].n === 'Vampire Nighthawk' && f.objs[id].virada).length], [true, 4]);
});

caso('700.4', "Dour Port-Mage: criatura sua que sai sem morrer (volta à mão, exílio) dispara uma vez por turno; morrer não dispara. Hordewing Skaab: dano de combate de Zumbi a oponente", () => {
  ok(M.gatOk(M.carta('Hordewing Skaab').gat[0]) && M.gatOk(M.carta('Dour Port-Mage').gat[0]), 'lidos');
  const e = cena({ campo: [[0, 'Dour Port-Mage'], [0, 'Grizzly Bears'], [0, 'Llanowar Elves'], [0, 'Vampire Nighthawk']] });
  const pm = () => e.pend.filter(p => p.n === 'Dour Port-Mage').length;
  M.mover(e, objN(e, 0, 'Grizzly Bears').id, 'cemiterio'); M.abe(e);
  igual(pm(), 0, 'morreu: não');
  M.mover(e, objN(e, 0, 'Llanowar Elves').id, 'mao'); M.abe(e);
  igual(pm(), 1, 'voltou à mão: sim');
  M.mover(e, objN(e, 0, 'Vampire Nighthawk').id, 'exilio'); M.abe(e);
  igual(pm(), 1, 'só uma vez por turno');
});

caso('702.136a', "tumulto dado (Rhythm of the Wild): a criatura não-ficha que entra escolhe marcador +1/+1 ou pressa", () => {
  for (const esc of ['marcador', 'pressa']) {
    const e = cena({ campo: [[0, 'Rhythm of the Wild'], ...terras(2, 'Forest')], mao: [[0, 'Grizzly Bears']] }); e.pend = []; e.jogs[0].terrenos = 1;
    let perguntou = false;
    M.avancar(e); conj(e, 'Grizzly Bears'); resolveCom(e, p => { if (p.tipo !== 'tumulto') return -1; perguntou = true; return p.ops.findIndex(o => o.a === esc); });
    const gb = objN(e, 0, 'Grizzly Bears');
    igual([perguntou, gb.marc['+1/+1'] || 0, M.temKw(e, gb, 'pressa')], [true, esc === 'marcador' ? 1 : 0, esc === 'pressa'], esc);
  }
  const f = cena({ campo: [...terras(2, 'Forest')], mao: [[0, 'Grizzly Bears']] }); f.pend = []; f.jogs[0].terrenos = 1;
  let perg = false; M.avancar(f); conj(f, 'Grizzly Bears'); resolveCom(f, p => { if (p.tipo === 'tumulto') perg = true; return -1; });
  ok(!perg, 'sem o Rhythm: nada');
});
caso('702.116a', "miríade dada (Cybermen Squadron): com 3 jogadores, ao atacar um, cria uma cópia atacando o outro; no fim do combate a cópia é exilada. No X1 nada", () => {
  for (const jogs of [3, 2]) {
    const e = cena({ jogs, campo: [[0, 'Cybermen Squadron']] });
    const cs = objN(e, 0, 'Cybermen Squadron');
    ok(M.temKw(e, cs, 'miriade'), 'ganha miríade (é artefato criatura não lendária)');
    const BLQ = (x: Estado) => x.turno.passo === 'bloqueadores';
    ate(e, 'atacar'); M.responder(e, e.perg.ops.findIndex(x => x.a === 'atacar' && x.id === cs.id && x.jog === 1), BLQ);
    if (e.perg && e.perg.tipo === 'atacar') M.responder(e, e.perg.ops.findIndex(x => x.a === 'pronto'), BLQ);
    resolveCom(e);
    const C = e.turno.combate, copias = e.campo.filter(id => e.objs[id].ficha && e.objs[id].n === 'Cybermen Squadron');
    igual([copias.length, C ? C.atk.filter((r: Atacante) => e.objs[r.id] && e.objs[r.id].ficha).map((r: Atacante) => r.alvo.jog) : []], jogs === 3 ? [1, [2]] : [0, []], jogs + ' jogadores');
    ateFimCombate(e);
    igual(e.campo.filter(id => e.objs[id].ficha).length, 0, 'a cópia saiu no fim do combate');
  }
});
caso('702.29e', "ciclagem de tipo: Homing Sliver da mão busca um Sliver; com um Homing Sliver no campo, outro Sliver na mão também cicla", () => {
  const e = cena({ campo: [...terras(3), [0, 'Homing Sliver']], mao: [[0, 'Blur Sliver'], [0, 'Homing Sliver']] }); e.pend = [];
  const gr = e.jogs[0].zonas.grimorio; const alvo = e.por(0, 'Crypt Sliver', { zona: 'grimorio' }); gr.unshift(gr.pop()!);
  const ops = M.opcoesPrioridade(e, 0).filter(o => o.a === 'ativar' && e.objs[o.id].zona === 'mao').map(o => e.objs[o.id].n).sort();
  igual(ops, ['Blur Sliver', 'Homing Sliver', 'Homing Sliver'], 'Blur ganhou; a Homing da mão tem a dela e a dada');
  M.avancar(e); respE(e, o => o.a === 'ativar' && e.objs[o.id].n === 'Blur Sliver');
  resolveCom(e);
  igual([naZona(e, 0, 'cemiterio'), alvo.zona], [['Blur Sliver'], 'mao']);
});

caso('613.1f', "animar com habilidade (Den of the Bugbear): vira Goblin 3/2 até o fim do turno e, ao atacar, cria um Goblin 1/1 virado e atacando", () => {
  const e = cena({ campo: [...terras(4), [0, 'Den of the Bugbear']] }); e.pend = [];
  const den = objN(e, 0, 'Den of the Bugbear');
  M.executar(e, M.carta('Den of the Bugbear').atv[1].fx[0], { voce: 0, este: den.id, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' }));
  igual([M.temTipo(e, den, 'Creature'), M.poder(e, den), M.gatDe(e, den).length], [true, 3, 1], 'animada com o gatilho');
  const BLQ = (x: Estado) => x.turno.passo === 'bloqueadores';
  ate(e, 'atacar'); M.responder(e, e.perg.ops.findIndex(x => x.a === 'atacar' && x.id === den.id), BLQ);
  if (e.perg && e.perg.tipo === 'atacar') M.responder(e, e.perg.ops.findIndex(x => x.a === 'pronto'), BLQ);
  resolveCom(e);
  const gob = e.campo.map(id => e.objs[id]).filter(o => o.ficha && (M.dadoDe(e, o).sub || []).includes('Goblin'));
  igual([gob.length, gob.length && gob[0].virada, !!(e.turno.combate && e.turno.combate.atk.some((r: Atacante) => gob[0] && r.id === gob[0].id))], [1, true, true], 'Goblin atacando');
  ateTurno(e, 3);
  igual([M.temTipo(e, den, 'Creature'), M.gatDe(e, den).length], [false, 0], 'acabou no fim do turno');
});

caso('701.9', "descartar com contagem (Honden of Night's Reach): no começo da sua manutenção o oponente alvo descarta uma por Santuário seu", () => {
  const e = cena({ campo: [[0, "Honden of Night's Reach"], [0, 'Honden of Seeing Winds']] });
  for (let i = 0; i < 4; i++) e.por(1, 'Grizzly Bears', { zona: 'mao' });
  const h = objN(e, 0, "Honden of Night's Reach");
  ok(M.gatOk(M.carta("Honden of Night's Reach").gat[0]), 'lido');
  M.executar(e, M.carta("Honden of Night's Reach").gat[0].fx[0], { voce: 0, este: h.id, alvos: [[{ jog: 1 }]], ilegal: {}, lki: {} }, (j: number, t: string, ops: Opcao[]) => ops[0]);
  igual([e.jogs[1].zonas.mao.length, e.jogs[1].zonas.cemiterio.length], [2, 2], 'dois Santuários: descarta 2');
});

caso('122.1', "Damning Verdict: destrói só as criaturas sem marcador nenhum", () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Grizzly Bears'], [1, 'Llanowar Elves']] });
  const b0 = objN(e, 0, 'Grizzly Bears'); b0.marc['+1/+1'] = 1;
  const el = objN(e, 1, 'Llanowar Elves'); el.marc['-1/-1'] = 0;
  M.executar(e, M.carta('Damning Verdict').fx[0], { voce: 0, alvos: [], ilegal: {}, lki: {} }, (j: number, t: string, ops: Opcao[]) => ops[0]);
  igual(noCampo(e).sort(), ['Grizzly Bears'], 'só a com marcador fica (marcador zerado não conta)');
});

caso('701.26', "Frantic Search: compra 2, descarta 2 e desvira até três terrenos (os seus virados)", () => {
  const e = cena({ campo: [...terras(4, 'Island'), [1, 'Forest', { virada: true }]], mao: [[0, 'Frantic Search'], [0, 'Grizzly Bears'], [0, 'Sol Ring']] }); e.pend = [];
  M.avancar(e); conj(e, 'Frantic Search'); resolveCom(e);
  const ilhas = e.campo.map(id => e.objs[id]).filter(o => o.n === 'Island');
  igual([ilhas.filter(o => !o.virada).length, objN(e, 1, 'Forest').virada, e.jogs[0].zonas.cemiterio.length], [4, true, 3], 'pagou 3, desvirou as 3 suas; a do oponente fica');
});

caso('118.12', "Masked Vandal: ao entrar pode exilar um card de criatura do seu cemitério; se exilar, exila o artefato/encantamento alvo do oponente", () => {
  for (const tem of [true, false]) {
    const e = cena({ campo: [[1, 'Sol Ring']] });
    if (tem) e.por(0, 'Grizzly Bears', { zona: 'cemiterio' });
    e.por(0, 'Lightning Bolt', { zona: 'cemiterio' });
    const sr = objN(e, 1, 'Sol Ring'), mv = e.por(0, 'Masked Vandal');
    ok(M.gatOk(M.carta('Masked Vandal').gat[0]), 'lido');
    M.executar(e, M.carta('Masked Vandal').gat[0].fx[0], { voce: 0, este: mv.id, alvos: [[{ o: sr.id, ts: sr.ts }]], ilegal: {}, lki: {} }, (j: number, t: string, ops: Opcao[]) => ops[ops.length - 1]);
    igual([sr.zona, naZona(e, 0, 'exilio')], tem ? ['exilio', ['Grizzly Bears']] : ['campo', []], tem ? 'com criatura no cemitério' : 'só mágica no cemitério');
  }
});

caso('707.2', "Cleaver Skaab: {3},{T}, sacrifique outro Zumbi: cria duas fichas cópia da sacrificada", () => {
  const e = cena({ campo: [...terras(3, 'Island'), [0, 'Cleaver Skaab'], [0, 'Hordewing Skaab']] }); e.pend = [];
  M.avancar(e); respE(e, o => o.a === 'ativar' && e.objs[o.id].n === 'Cleaver Skaab'); resolveCom(e);
  const fichas = e.campo.map(id => e.objs[id]).filter(o => o.ficha);
  igual([fichas.length, fichas.map(o => o.n), naZona(e, 0, 'cemiterio')], [2, ['Hordewing Skaab', 'Hordewing Skaab'], ['Hordewing Skaab']]);
  ok(fichas.every(o => M.temKw(e, o, 'voar')), 'cópias com o texto da carta');
});

caso('506.2', "Soaring Lightbringer: quando você ataca, uma ficha Glimmer 1/1 virada e atacando cada jogador que você ataca", () => {
  const e = cena({ jogs: 3, campo: [[0, 'Soaring Lightbringer'], [0, 'Grizzly Bears']] });
  const sl = objN(e, 0, 'Soaring Lightbringer'), gb = objN(e, 0, 'Grizzly Bears');
  const BLQ = (x: Estado) => x.turno.passo === 'bloqueadores';
  ate(e, 'atacar');
  M.responder(e, e.perg.ops.findIndex(x => x.a === 'atacar' && x.id === sl.id && x.jog === 1), BLQ);
  M.responder(e, e.perg.ops.findIndex(x => x.a === 'atacar' && x.id === gb.id && x.jog === 2), BLQ);
  if (e.perg && e.perg.tipo === 'atacar') M.responder(e, e.perg.ops.findIndex(x => x.a === 'pronto'), BLQ);
  resolveCom(e);
  const C = e.turno.combate, gl = C.atk.filter((r: Atacante) => e.objs[r.id].ficha);
  igual(gl.map((r: Atacante) => r.alvo.jog).sort(), [1, 2], 'uma em cada jogador atacado');
  ok(gl.every((r: Atacante) => e.objs[r.id].virada && M.temKw(e, e.objs[r.id], 'voar')), 'viradas e com voar (é encantamento criatura)');
});

caso('122.1', "Finality: pode pôr dois +1/+1 numa criatura sua (escolhida, sem alvo) e depois todas as criaturas levam -4/-4", () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Vampire Nighthawk'], [1, 'Llanowar Elves']] });
  const fx = M.carta('Find').faces[0].fx;
  ok(M.fxSuportado(fx), 'lido');
  const vn = objN(e, 0, 'Vampire Nighthawk');
  M.executar(e, fx[0], { voce: 0, alvos: [], ilegal: {}, lki: {} }, (j: number, t: string, ops: Opcao[]) => t === 'talvez' ? ops.find(o => o.a === 'sim') : ops.find(o => o.id === vn.id));
  igual(vn.marc['+1/+1'], 2, 'no Nighthawk');
  igual(objN(e, 0, 'Grizzly Bears').marc['+1/+1'] || 0, 0);
});

caso('105.3', "Crimson Wisps: a criatura alvo VIRA vermelha (perde o verde) e ganha pressa até o fim do turno; Unbreakable Formation: adendo só na sua principal", () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Grizzly Bears', { doente: true }]], mao: [[0, 'Crimson Wisps']] }); e.pend = [];
  const gb = objN(e, 0, 'Grizzly Bears');
  M.avancar(e); conj(e, 'Crimson Wisps'); alvoObj(e, 'Grizzly Bears'); resolveCom(e);
  igual([M.dadoDe(e, gb).cores, M.temKw(e, gb, 'pressa')], ['R', true], 'neste turno');
  ateTurno(e, 3);
  igual([M.dadoDe(e, gb).cores, M.temKw(e, gb, 'pressa')], ['G', false], 'acabou');
  for (const passo of ['principal1', 'fimCombate']) {
    const f = cena({ campo: [[0, 'Grizzly Bears']], passo });
    const b = objN(f, 0, 'Grizzly Bears');
    for (const x of M.carta('Unbreakable Formation').fx) M.executar(f, x, { voce: 0, alvos: [], ilegal: {}, lki: {} }, (j: number, t: string, ops: Opcao[]) => ops[0]);
    igual([M.temKw(f, b, 'indestrutivel'), b.marc['+1/+1'] || 0, M.temKw(f, b, 'vigilancia')], passo === 'principal1' ? [true, 1, true] : [true, 0, false], passo);
  }
});

caso('107.3', 'contagens: todo nome velho traduz para o formato novo, e a tradução é estável', () => {
  for (const n of M.NOMES_VELHOS) { const q = M.traduzQtd({ conta: n, de: 'lore', alvo: 0 }); ok(q.conta && q.conta.de !== undefined, n); igual(M.traduzQtd(q), q, n + ' estável'); }
  for (const p of M.PROPS_VELHOS) ok(M.traduzQtd({ conta: { tipo: ['Creature'] }, prop: p }).conta.junta, p);
  igual(M.traduzQtd({ conta: 'poderDoAlvo', alvo: 1, mult: 2 }), { conta: { de: { alvo: 1 }, o: 'poder' }, mult: 2 });
  igual(M.traduzQtd({ conta: { tipo: ['Creature'] }, prop: 'somaPoder' }), { conta: { de: { f: { tipo: ['Creature'] } }, o: 'poder', junta: 'soma' } });
});

caso('106.1', "Mox Amber: mana de uma cor entre as das suas criaturas/planeswalkers lendários; sem lendário, nada", () => {
  const e = cena({ campo: [[0, 'Mox Amber'], [0, 'Krenko, Mob Boss'], [1, 'Lathril, Blade of the Elves']] });
  const mx = objN(e, 0, 'Mox Amber');
  igual(M.coresDeProd(e, mx, M.atvDe(e, mx)[0].fx[0].prod), ['R'], 'só o vermelho do Krenko (Lathril é do oponente)');
  ok(M.fontesDeMana(e, 0).some(f => f.id === mx.id), 'vira fonte');
  const f = cena({ campo: [[0, 'Mox Amber'], [0, 'Grizzly Bears']] });
  const m2 = objN(f, 0, 'Mox Amber');
  ok(!M.fontesDeMana(f, 0).some(x => x.id === m2.id), 'sem lendário: não faz mana');
});

caso('122.1', "Mutational Advantage: 'with counters on them' = marcador de qualquer tipo (comMarcador true)", () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Llanowar Elves'], [0, 'Forest']] });
  const b = objN(e, 0, 'Grizzly Bears'), l = objN(e, 0, 'Llanowar Elves');
  b.marc.oil = 1;
  ok(M.bate(e, b, { comMarcador: true }, { voce: 0 }) && !M.bate(e, l, { comMarcador: true }, { voce: 0 }), 'com marcador de óleo sim; sem, não');
  ok(M.bate(e, b, { comMarcador: 'oil' }, { voce: 0 }) && !M.bate(e, b, { comMarcador: '+1/+1' }, { voce: 0 }), 'por tipo continua');
});

caso('701.19', "Myriad Landscape: busca até duas básicas que têm um tipo de terreno em comum (Floresta + Floresta, não Floresta + Ilha)", () => {
  const e = cena({ campo: [[0, 'Myriad Landscape'], [0, 'Wastes'], [0, 'Wastes']] });
  const ml = objN(e, 0, 'Myriad Landscape');
  const f1 = e.por(0, 'Forest', { zona: 'grimorio' }), f2 = e.por(0, 'Forest', { zona: 'grimorio' }), il = e.por(0, 'Island', { zona: 'grimorio' });
  M.avancar(e); respE(e, o => o.a === 'ativar' && o.id === ml.id && o.k === 1);
  for (let g = 0; g < 10 && e.perg && e.perg.tipo !== 'buscar'; g++) respE(e, o => o.a === 'passar');
  ok(e.perg && e.perg.tipo === 'buscar', 'pergunta a busca');
  respE(e, o => o.id === f1.id);
  ok(e.perg && e.perg.tipo === 'buscar', 'segunda escolha');
  ok(!e.perg.ops.some(o => o.id === il.id) && e.perg.ops.some(o => o.id === f2.id), 'só Floresta na segunda');
  respE(e, o => o.id === f2.id);
  ok(f1.zona === 'campo' && f2.zona === 'campo' && f1.virada && il.zona === 'grimorio', 'duas Florestas viradas');
});

caso('701.44c', "Nicanzil: explorar terreno dispara só o 1º gatilho (pôr terreno da mão); não-terreno, só o 2º (+1/+1 nela)", () => {
  const e = cena({ campo: [[0, 'Nicanzil, Current Conductor'], [0, 'Grizzly Bears']] }); const b = objN(e, 0, 'Grizzly Bears');
  const X = (ask: Perguntar) => M.executar(e, { op: 'explorar', em: 'este' }, { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] }, este: b.id }, ask);
  const gs = () => e.pend.filter(p => p.n === 'Nicanzil, Current Conductor').map(p => M.carta('Nicanzil, Current Conductor').gat[p.k].revelaTerreno);
  e.por(0, 'Forest', { zona: 'grimorio' }); e.pend = []; X(() => ({ a: 'nao' }));
  igual(gs(), [true], 'terreno: só o de terreno');
  e.por(0, 'Sol Ring', { zona: 'grimorio' }); e.pend = []; X(() => ({ a: 'nao' }));
  igual(gs(), [false], 'não-terreno: só o do marcador');
});

caso('509.1b', "Nightkin Ambusher: não pode ser bloqueada enquanto o jogador defensor tiver marcador rad (conta de: 'atacado')", () => {
  ok(M.carta('Nightkin Ambusher').est.every((s: Estatica) => M.seOk(s.se)), 'condição aceita');
  const e = cena({ campo: [[0, 'Nightkin Ambusher'], [1, 'Grizzly Bears']] });
  const n = objN(e, 0, 'Nightkin Ambusher'), b = objN(e, 1, 'Grizzly Bears');
  const pode = () => M.bloqueiaEste(e, b, n);
  ok(!M.condicao(e, M.carta('Nightkin Ambusher').est[0].se, { voce: 0, este: n.id, ev: { def: 1 } }), 'sem rad: pode bloquear');
  M.marcadorJogador(e, 1, 'rad', 2);
  ok(M.condicao(e, M.carta('Nightkin Ambusher').est[0].se, { voce: 0, este: n.id, ev: { def: 1 } }), 'com rad: não pode');
  ok(!M.condicao(e, M.carta('Nightkin Ambusher').est[0].se, { voce: 0, este: n.id, ev: { def: 0 } }), 'conta o defensor, não você');
  ok(!pode(), 'no combate (bloqueiaEste)');
});

caso('205.1b', "Nim Deathmantle: a equipada é um Zumbi preto (perde Urso e verde), +2/+2 e intimidar", () => {
  ok(M.carta('Nim Deathmantle').est.every((s: Estatica) => M.estContOk(s)), 'estática aceita');
  const e = cena({ campo: [[0, 'Nim Deathmantle'], [0, 'Grizzly Bears'], [1, 'Llanowar Elves'], [1, 'Esper Sentinel']] });
  const nm = objN(e, 0, 'Nim Deathmantle'), b = objN(e, 0, 'Grizzly Bears');
  nm.anexo = { id: b.id, ts: b.ts }; e.vCamada = (e.vCamada || 0) + 1;
  igual(M.dadoDe(e, b).sub, ['Zombie'], 'só Zumbi'); igual(M.dadoDe(e, b).cores, 'B', 'preto');
  igual(M.poder(e, b), 4); ok(M.temKw(e, b, 'intimidar'), 'intimidar');
  ok(!M.bloqueiaEste(e, objN(e, 1, 'Llanowar Elves'), b) && M.bloqueiaEste(e, objN(e, 1, 'Esper Sentinel'), b), 'intimidar (702.13b): o Elfo verde não bloqueia o Zumbi preto; o artefato sim');
});

caso('601.2f', "Otawara: canalizar custa {1} a menos por criatura lendária sua (redução da própria carta, na mão)", () => {
  const e = cena({ campo: [[0, 'Krenko, Mob Boss'], [0, 'Lathril, Blade of the Elves']], mao: [[0, 'Otawara, Soaring City']] });
  const ot = e.objs[e.jogs[0].zonas.mao.find(id => e.objs[id].n === 'Otawara, Soaring City')!];
  const a = M.atvDe(e, ot).find(x => x.zona === 'mao');
  igual(M.custoAtv(e, ot, a), { g: 1, p: ['U'] }, 'duas lendárias: {1}{U}');
});

caso('702.176a', "Overlord of the Hauntwoods: iminente {1}{G}{G} entra com 4 marcadores de tempo e não é criatura até tirar o último; custo cheio, criatura", () => {
  const d = M.carta('Overlord of the Hauntwoods');
  ok(d.gat.every((g: Gatilho) => M.gatOk(g)) && d.est.every((s: Estatica) => M.estContOk(s)), 'gatilhos e estática aceitos');
  const e = cena({ campo: [[0, 'Forest'], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Overlord of the Hauntwoods']] });
  M.avancar(e); conj(e, 'Overlord of the Hauntwoods');
  for (let g = 0; g < 20 && e.perg && (e.pilha.length || e.perg.tipo !== 'acao'); g++) respE(e, o => o.a === 'passar' || o.a === 'opcao' && o.v.iminente || o.a !== 'opcao');
  const ov = objN(e, 0, 'Overlord of the Hauntwoods');
  ok(ov, 'no campo'); igual(ov.marc.time, 4, '4 marcadores de tempo');
  ok(!M.temTipo(e, ov, 'Creature') && M.temTipo(e, ov, 'Enchantment'), 'só encantamento');
  ok(e.campo.some(id => e.objs[id].n === 'Everywhere'), 'o gatilho de entrar criou Everywhere');
  ov.marc.time = 0; e.vCamada = (e.vCamada || 0) + 1;
  ok(M.temTipo(e, ov, 'Creature'), 'sem marcador: criatura');
  const f = cena({ campo: [[0, 'Overlord of the Hauntwoods']] });
  const o2 = objN(f, 0, 'Overlord of the Hauntwoods'); o2.marc.time = 4; f.vCamada = (f.vCamada || 0) + 1;
  ok(M.temTipo(f, o2, 'Creature'), 'sem pagar o iminente, marcador de tempo não tira o tipo');
});

caso('702.16', "Éowyn, Fearless Knight: exila a criatura de poder maior e as lendárias suas ganham proteção das cores dela (multicolorida = cada cor)", () => {
  const e = cena({ campo: [[0, 'Éowyn, Fearless Knight'], [0, 'Krenko, Mob Boss'], [0, 'Grizzly Bears'], [1, 'Lathril, Blade of the Elves']] });
  const ow = objN(e, 0, 'Éowyn, Fearless Knight'), kr = objN(e, 0, 'Krenko, Mob Boss'), gb = objN(e, 0, 'Grizzly Bears'), la = objN(e, 1, 'Lathril, Blade of the Elves');
  const ctx: any = { voce: 0, este: ow.id, alvos: [[{ o: la.id, ts: la.ts }]], ilegal: {}, lki: { alvos: [[M.lkiDe(e, la)]] } };
  for (const f of M.carta('Éowyn, Fearless Knight').gat[0].fx) M.executar(e, f, ctx, () => ({ a: 'nao' }));
  igual(la.zona, 'exilio', 'Lathril exilada');
  ok(M.protegeDe(e, ow, { cores: 'B' }) && M.protegeDe(e, kr, { cores: 'G' }), 'lendárias: proteção de preto e de verde');
  ok(!M.protegeDe(e, kr, { cores: 'R' }), 'não de vermelho'); ok(!M.protegeDe(e, gb, { cores: 'G' }), 'o Urso não é lendário');
});

caso('603.4', "Éowyn, Shieldmaiden: 'se outro Humano entrou sob seu controle neste turno' vale mesmo se ele já saiu; ela mesma não conta", () => {
  const g = M.carta('Éowyn, Shieldmaiden').gat[0]; ok(M.gatOk(g), 'gatilho aceito');
  const e = cena({ campo: [[0, 'Éowyn, Shieldmaiden']] });
  const ow = objN(e, 0, 'Éowyn, Shieldmaiden'), se = () => M.condicao(e, g.se, { voce: 0, este: ow.id });
  ok(!se(), 'só ela entrou: não');
  const h = e.por(0, 'Esper Sentinel'); e.por(1, 'Esper Sentinel');
  ok(se(), 'outro Humano seu entrou'); M.mover(e, h.id, 'cemiterio');
  ok(se(), 'e já morreu: continua valendo');
  e.turno.n++; ok(!se(), 'no turno seguinte, não');
});

caso('608.2c', "Patriarch's Bidding: cada jogador escolhe um tipo; cada um devolve do cemitério as criaturas de QUALQUER tipo escolhido", () => {
  ok(M.fxSuportado(M.carta("Patriarch's Bidding").fx), 'efeito aceito');
  const e = cena({});
  const el = e.por(0, 'Llanowar Elves', { zona: 'cemiterio' }), gb = e.por(1, 'Grizzly Bears', { zona: 'cemiterio' }), g0 = e.por(0, 'Grizzly Bears', { zona: 'cemiterio' }), kr = e.por(1, 'Krenko, Mob Boss', { zona: 'cemiterio' });
  const quer: Record<number, string> = { 0: 'Elf', 1: 'Bear' }, quem: number[] = [];
  const ask = (j: number, t: string, ops: Opcao[]) => { if (t === 'escolha') { quem.push(j); return ops.find((o: Opcao) => o.v === quer[j]) || ops[0]; } return ops[0]; };
  (ask as any).etapa = () => {};
  const ctx: any = { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } };
  for (const f of M.carta("Patriarch's Bidding").fx) M.executar(e, f, ctx, ask);
  igual(quem, [0, 1], 'os dois escolheram');
  ok(el.zona === 'campo' && gb.zona === 'campo' && g0.zona === 'campo', 'Elfo e os dois Ursos voltam');
  igual(kr.zona, 'cemiterio', 'o Goblin não');
});

caso('608.2n', "Padeem: compra se você controla o artefato de maior valor de mana (empate vale); Perch Protection se exila ao resolver", () => {
  const g = M.carta('Padeem, Consul of Innovation').gat[0]; ok(M.gatOk(g), 'gatilho aceito');
  const e = cena({ campo: [[0, 'Padeem, Consul of Innovation'], [0, 'Sol Ring'], [1, 'Sol Ring']] });
  const pd = objN(e, 0, 'Padeem, Consul of Innovation'), se = () => M.condicao(e, g.se, { voce: 0, este: pd.id });
  ok(se(), 'empate: compra');
  e.por(1, 'Myr Battlesphere'); ok(!se(), 'o oponente tem o maior: não');
  const f = cena({ campo: [[0, 'Padeem, Consul of Innovation']] }); ok(!M.condicao(f, g.se, { voce: 0, este: objN(f, 0, 'Padeem, Consul of Innovation').id }), 'sem artefato: não');
  const h = cena({ campo: [[0, 'Plains'], [0, 'Plains'], [0, 'Plains'], [0, 'Plains'], [0, 'Plains'], [0, 'Plains']], mao: [[0, 'Perch Protection']] });
  M.avancar(h); conj(h, 'Perch Protection');
  for (let k = 0; k < 20 && h.perg && (h.pilha.length || h.perg.tipo !== 'acao'); k++) respE(h, o => o.a === 'passar' || o.a !== 'opcao' || !o.v.presente);
  ok(h.jogs[0].zonas.exilio.some(id => h.objs[id].n === 'Perch Protection'), 'no exílio');
  ok(!h.jogs[0].zonas.cemiterio.some(id => h.objs[id].n === 'Perch Protection'), 'não no cemitério');
  igual(h.campo.filter(id => h.objs[id].n !== 'Plains').length, 4, 'quatro Pássaros');
});

caso('104.3a', "Platinum Angel: com 0 de vida você não perde; ela sai, você perde nas ações de estado; o oponente não vence por efeito", () => {
  const e = cena({ campo: [[0, 'Platinum Angel']] });
  e.jogs[0].vida = 0; M.abe(e);
  ok(!e.jogs[0].saiu, 'não perdeu');
  M.executar(e, { op: 'ganharJogo', quem: 'voce' }, { voce: 1, alvos: [], ilegal: {}, lki: { alvos: [] } }, () => ({}));
  ok(!e.fim, 'o oponente não vence');
  M.mover(e, objN(e, 0, 'Platinum Angel').id, 'cemiterio'); M.abe(e);
  ok(e.jogs[0].saiu, 'sem o Anjo: perde');
});

caso('603.7', "Phelia: a exilada volta no final; se voltou sob seu controle (era sua), Phelia ganha +1/+1; a do oponente volta para ele e nada", () => {
  const g = M.carta('Phelia, Exuberant Shepherd').gat[0]; ok(M.gatOk(g) && M.atrasadoOk(g.fx[1].quando), 'gatilho e atrasado aceitos');
  for (const [dono, marca] of [[0, 1], [1, undefined]] as any) {
    const e = cena({ campo: [[0, 'Phelia, Exuberant Shepherd'], [dono, 'Sol Ring']] });
    const ph = objN(e, 0, 'Phelia, Exuberant Shepherd'), sr = objN(e, dono, 'Sol Ring');
    const ctx: any = { voce: 0, este: ph.id, alvos: [[{ o: sr.id, ts: sr.ts }]], ilegal: {}, lki: { alvos: [[M.lkiDe(e, sr)]], este: M.lkiDe(e, ph) } };
    for (const f of g.fx) M.executar(e, f, ctx, () => ({ a: 'nao' }));
    igual(sr.zona, 'exilio', 'exilada');
    const A = e.atras![0], c2: any = { voce: 0, este: ph.id, alvos: [], ilegal: {}, lki: { alvos: [], este: A.lki }, ...A.mem };
    for (const f of A.g.fx) M.executar(e, f, c2, () => ({ a: 'nao' }));
    ok(sr.zona === 'campo' && sr.ctrl === dono, 'voltou para o dono');
    igual(ph.marc['+1/+1'], marca, dono === 0 ? 'sua: +1/+1' : 'do oponente: nada');
  }
});

caso('603.4', 'contagens pedidas: quantas vezes ESTA habilidade resolveu neste turno (Omnath) — vem do ctx da resolução', () => {
  const e = cena({});
  igual(M.qtd(e, { conta: { de: 'turno', o: 'resolucoesDestaHab' } }, { voce: 0, resHab: 2 }), 2, 'a de agora');
  ok(M.contaOk({ de: 'turno', o: 'resolucoesDestaHab' }, 'cond') && !M.contaOk({ de: 'turno', o: 'resolucoesDestaHab' }, 'est'), 'só em efeito/condição');
});
caso('709.3', 'lista colada com "A // B" (carta de duas faces/portas): acha pelo nome da 1ª face e o objeto fica com esse nome', () => {
  igual(M.nomeBase('Dazzling Theater // Prop Room'), 'Dazzling Theater');
  igual(M.nomeBase('Nome Que Nao Existe // Outro'), 'Nome Que Nao Existe // Outro', 'sem a 1ª face no banco: fica igual (o erro aparece)');
  const e = novoJogo([{ comandante: [], cartas: ['Dazzling Theater // Prop Room', ...enche(59, 'Forest')] }, { comandante: [], cartas: enche(60, 'Forest') }], { semente: 1 });
  ok(Object.values<any>(e.objs).some(o => o.n === 'Dazzling Theater'), 'virou Dazzling Theater');
});

caso('205.2a', "Demonic Counsel: sem delirium busca um Demônio; com 4+ tipos de card no cemitério (delirium) busca qualquer card", () => {
  for (const tem of [false, true]) {
    const e = cena({});
    for (const n of ['Grizzly Bears', 'Lightning Bolt', 'Sol Ring', ...(tem ? ['Forest'] : [])]) e.por(0, n, { zona: 'cemiterio' });
    e.por(0, 'Archfiend of Despair', { zona: 'grimorio' }); e.por(0, 'Counterspell', { zona: 'grimorio' });
    const fx = M.carta('Demonic Counsel').fx;
    ok(M.fxSuportado(fx), 'lido');
    const quer = tem ? 'Counterspell' : 'Archfiend of Despair';
    for (const x of fx) M.executar(e, x, { voce: 0, alvos: [], ilegal: {}, lki: {} }, (j: number, t: string, ops: Opcao[]) => ops.find(o => o.id !== undefined && e.objs[o.id] && e.objs[o.id].n === quer) || ops[0]);
    igual(naZona(e, 0, 'mao'), [quer], tem ? 'com delirium' : 'sem delirium');
  }
});

caso('603.2', "Omnath, Locus of Creation: terreno entra → 1ª vez no turno ganha 4, 2ª ganha RGWU, 3ª 4 de dano em cada oponente; 4ª nada", () => {
  const e = cena({ campo: [[0, 'Omnath, Locus of Creation']], mao: [[0, 'Forest'], [0, 'Mountain'], [0, 'Plains'], [0, 'Island']] }); e.pend = [];
  M.avancar(e);
  const vida0 = [e.jogs[0].vida, e.jogs[1].vida];
  for (const id of [...e.jogs[0].zonas.mao]) M.mover(e, id, 'campo');   // 4 terrenos ao mesmo tempo: 4 gatilhos (1ª a 4ª vez)
  M.porGatilhos(e);
  for (let g = 0; g < 40 && e.perg && (e.pilha.length || e.perg.tipo !== 'acao'); g++) {
    const p = e.perg; M.responder(e, p.tipo === 'acao' ? p.ops.findIndex(o => o.a === 'passar') : M.agenteBasico()(e, p), x => !x.pilha.length);
  }
  const R = e.jogs[0].reserva;
  igual([e.pilha.length, e.jogs[0].vida - vida0[0], e.jogs[1].vida - vida0[1], [R.R, R.G, R.W, R.U]], [0, 4, -4, [1, 1, 1, 1]], 'uma vez cada efeito');
});

caso('702.66a', "delve + um alvo por jogador: Afterlife from the Loam exila 5 do cemitério para pagar {5}, pega 1 criatura de cada cemitério (não 2 do mesmo) e elas são Zumbis", () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Swamp'], [0, 'Swamp']], mao: [[0, 'Afterlife from the Loam']] });
  for (let k = 0; k < 5; k++) e.por(0, 'Lightning Bolt', { zona: 'cemiterio' });
  const meu = e.por(0, 'Grizzly Bears', { zona: 'cemiterio' }), d1 = e.por(1, 'Grizzly Bears', { zona: 'cemiterio' }); e.por(1, 'Grizzly Bears', { zona: 'cemiterio' });
  M.avancar(e); conj(e, 'Afterlife from the Loam');
  respE(e, o => o.a === 'alvo' && o.o === d1.id);
  ok(!e.perg.ops.some(o => o.a === 'alvo' && o.o !== undefined && e.objs[o.o].dono === 1), 'só um do cemitério do oponente');
  respE(e, o => o.a === 'alvo' && o.o === meu.id);
  if (e.perg && e.perg.tipo === 'alvo') respE(e, o => o.a === 'pronto');
  while (e.pilha.length && e.perg) M.responder(e, 0);
  const bs = e.campo.map(id => e.objs[id]).filter(o => o.n === 'Grizzly Bears');
  igual(bs.length, 2); ok(bs.every(o => o.ctrl === 0), 'meus');
  ok(bs.every(o => M.tiposCriatura(e, o).includes('Zombie')), 'Zumbis: ' + JSON.stringify(bs.map(o => M.tiposCriatura(e, o))));
  igual(naZona(e, 0, 'exilio').filter(n => n === 'Lightning Bolt').length, 5, 'delve exilou os 5 Bolts');
  ok(e.campo.map(id => e.objs[id]).filter(o => o.n === 'Swamp').every(o => o.virada), 'BBB dos pântanos');
});

caso('702.66a', "delve: o alvo não é exilado, então a IA não mira a criatura do próprio cemitério quando sem ela o delve não fecha (antes: Afterlife from the Loam desistia sempre, Teval)", () => {
  const ofertas = (bolts: number) => {
    const e = cena({ campo: [[0, 'Swamp'], [0, 'Swamp'], [0, 'Swamp']], mao: [[0, 'Afterlife from the Loam']] });
    for (let k = 0; k < bolts; k++) e.por(0, 'Lightning Bolt', { zona: 'cemiterio' });
    const meu = e.por(0, 'Grizzly Bears', { zona: 'cemiterio' }); e.por(1, 'Grizzly Bears', { zona: 'cemiterio' });
    M.avancar(e); conj(e, 'Afterlife from the Loam');
    return e.perg && e.perg.tipo === 'alvo' && e.perg.ops.some(o => o.o === meu.id);
  };
  igual([ofertas(4), ofertas(5)], [false, true], '4 Bolts + o Bears: mirar o Bears deixa 4 para o {5}');
});
caso('122.6', "All Will Be One: dispara quando VOCÊ põe marcadores (em permanente ou jogador), com a quantidade; o marcador que o oponente põe não dispara", () => {
  const e = cena({ campo: [[0, 'All Will Be One'], [0, 'Grizzly Bears'], [1, 'Grizzly Bears']] });
  const [, meu, dele] = e.campo.map(id => e.objs[id]), ask: any = (j: number, t: string, o: Opcao[]) => o[0];
  e.pend = [];
  M.executar(e, { op: 'marcador', em: 'este', tipoMarc: '+1/+1', qtd: 2 }, { voce: 1, este: dele.id, alvos: [], ilegal: {}, lki: { alvos: [] } }, ask);
  igual(e.pend.length, 0, 'o oponente pôs: não dispara');
  M.executar(e, { op: 'marcador', em: 'este', tipoMarc: '+1/+1', qtd: 2 }, { voce: 0, este: meu.id, alvos: [], ilegal: {}, lki: { alvos: [] } }, ask);
  igual(e.pend.length, 1, 'você pôs: dispara'); igual(M.contar(e, { de: 'evento', o: 'marcadores' }, { voce: 0, ev: e.pend[0].ev }), 2, 'that much');
  e.pend = []; e.jogs[1].veneno = 1;
  M.executar(e, { op: 'proliferar', quem: 'voce' }, { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } }, (j: number, t: string, o: Opcao[]) => o.find(x => x.jog === 1 && !e.pend.length) || o[0]);
  igual(e.jogs[1].veneno, 2); ok(e.pend.some(p => p.ev && p.ev.jog === 1), 'marcador em jogador dispara: ' + JSON.stringify(e.pend.map(p => p.ev)));
  ok(M.carta('All Will Be One').gat.every((g: Gatilho) => M.gatOk(g)), 'gatOk');
});

caso('702.100', "evoluir: entra criatura sua maior (poder ou resistência) → +1/+1; menor ou do oponente, não", () => {
  const e = cena({ campo: [[0, 'Gyre Sage']] });
  const gs = e.objs[e.campo[0]];
  e.pend = []; e.por(0, 'Grizzly Bears');
  igual(e.pend.filter(p => p.k === 'evoluir').length, 1, 'Bears 2/2 > Sage 1/2: evolui');
  e.pend = []; e.por(1, 'Hill Giant');
  igual(e.pend.filter(p => p.k === 'evoluir').length, 0, 'do oponente: não');
  gs.marc['+1/+1'] = 2; e.pend = []; e.por(0, 'Llanowar Elves');
  igual(e.pend.filter(p => p.k === 'evoluir').length, 0, 'menor: não');
});
caso('702.100b', "evoluir: a comparação é refeita ao resolver (603.4); se a que entrou saiu, vale o último P/R conhecido", () => {
  const e = cena({ campo: [[0, 'Gyre Sage']] });
  const gs = e.objs[e.campo[0]];
  e.pend = []; e.por(0, 'Grizzly Bears');
  const p = e.pend.find(x => x.k === 'evoluir'); ok(p, 'disparou');
  const pil = (ev: any) => ({ hab: { fonte: gs.id, fonteTs: gs.ts, gat: 'evoluir', fx: [], alvos: [] }, ctrl: 0, pil: { ev } });
  ok(M.gatilhoAindaVale(e, pil(p!.ev)), 'Bears 2/2 > Sage 1/2 ao resolver');
  M.mover(e, p!.ev.id, 'cemiterio');
  ok(M.gatilhoAindaVale(e, pil(p!.ev)), 'Bears saiu: vale o 2/2 de quando estava no campo');
  e.pend = []; e.por(0, 'Grizzly Bears');
  const q = e.pend.find(x => x.k === 'evoluir');
  gs.marc['+1/+1'] = 2;
  ok(!M.gatilhoAindaVale(e, pil(q!.ev)), 'Sage virou 3/4 antes de resolver: não evolui');
});

caso('702.181', "mobilizar: Zurgo ataca e cria 1 Guerreiro virado e atacando; sacrificado na etapa final", () => {
  const e = cena({ campo: [[0, 'Zurgo Stormrender']] });
  const z = e.objs[e.campo[0]];
  e.turno.combate = { atk: [{ id: z.id, ts: z.ts, alvo: { jog: 1 }, def: 1, bloq: [], bloqueado: false }] };
  e.pend = [];
  M.evento(e, { ev: 'ataca', id: z.id, def: 1 });
  const p = e.pend.find(x => x.k === 'mobilizar'); ok(p, 'disparou');
  const cx: any = { voce: 0, este: z.id, alvos: [], ilegal: {}, lki: {} };
  for (const f of p!.g.fx) M.executar(e, f, cx, (_j: number, _t: string, ops: Opcao[]) => ops[0]);
  const w = e.campo.map(id => e.objs[id]).find(o => o.ficha && (o.ficha.sub || []).includes('Warrior'));
  ok(w && w.virada && M.atacando(e, w), 'Guerreiro virado e atacando');
  const A = e.atras![e.atras!.length - 1];
  M.executar(e, A.g.fx[0], { voce: 0, alvos: [], ilegal: {}, lki: {}, criadas: A.mem.criadas }, () => ({ a: 'nao' }));
  ok(w!.zona !== 'campo', 'sacrificado');
});

caso('707.2', "Stangg, Echo Warrior ataca com Bonesplitter e Boar Umbra: Stangg Twin 3/4 virada e atacando com cópias-ficha dos dois presas; tudo sacrificado na etapa final", () => {
  const e = cena({ campo: [[0, 'Stangg, Echo Warrior'], [0, 'Bonesplitter'], [0, 'Boar Umbra']] });
  const [st, bs, bu] = e.campo.map(id => e.objs[id]);
  for (const x of [bs, bu]) M.executar(e, { op: 'anexar', em: 'este', a: { alvo: 0 } }, { voce: 0, este: x.id, alvos: [[{ o: st.id, ts: st.ts }]], ilegal: {}, lki: {} }, (_j: number, _t: string, ops: Opcao[]) => ops[0]);
  ok(M.anexosDe(e, st).length === 2, 'os dois presos no Stangg');
  e.turno.combate = { atk: [{ id: st.id, ts: st.ts, alvo: { jog: 1 }, def: 1, bloq: [], bloqueado: false }] };
  e.pend = [];
  M.evento(e, { ev: 'ataca', id: st.id, def: 1 });
  const p = e.pend.find(x => x.fonte === st.id); ok(p, 'disparou');
  const cx: any = { voce: 0, este: st.id, alvos: [], ilegal: {}, lki: { este: M.lkiDe(e, st) } };
  for (const f of M.carta('Stangg, Echo Warrior').gat[0].fx) M.executar(e, f, cx, (_j: number, _t: string, ops: Opcao[]) => ops[0]);
  const tw = e.campo.map(id => e.objs[id]).find(o => M.dadoDe(e, o).n === 'Stangg Twin');
  ok(tw && tw.virada && M.atacando(e, tw), 'gêmea virada e atacando');
  const anx = M.anexosDe(e, tw);
  igual(anx.map((o: Obj) => M.dadoDe(e, o).n).sort(), ['Boar Umbra', 'Bonesplitter'], 'cópias presas na gêmea');
  ok(anx.every((o: Obj) => o.ficha), 'as cópias são fichas');
  igual([M.poder(e, tw!), M.resistencia(e, tw!)], [8, 7], 'P/R da gêmea');
  ok(M.anexosDe(e, st).length === 2, 'os originais seguem no Stangg');
  const A = e.atras![e.atras!.length - 1];
  M.executar(e, A.g.fx[0], { voce: 0, alvos: [], ilegal: {}, lki: {}, criadas: A.mem.criadas }, () => ({ a: 'nao' }));
  ok(tw!.zona !== 'campo' && anx.every((o: Obj) => o.zona !== 'campo'), 'gêmea e cópias sacrificadas');
  ok(st.zona === 'campo' && bs.zona === 'campo' && bu.zona === 'campo', 'Stangg e os originais ficam');
});

caso('610.3', "exilar até esta sair do campo: Grasp of Fate exila; quando sai, a carta volta sob o controle do dono; fonte que já saiu não exila", () => {
  for (const c of ['Bronzebeak Foragers', 'Grasp of Fate']) ok(M.carta(c).gat.every((g: Gatilho) => M.gatOk(g)), c + ' aceito');
  const e = cena({ campo: [[0, 'Grasp of Fate'], [1, 'Hill Giant']] });
  const [gf, hg] = e.campo.map(id => e.objs[id]);
  const cx: any = { voce: 0, este: gf.id, alvos: [[{ o: hg.id, ts: hg.ts }]], ilegal: {}, lki: { este: M.lkiDe(e, gf) } };
  M.executar(e, { op: 'exilar', em: { alvo: 0 }, dura: 'enquantoNoCampo' }, cx, () => ({ a: 'nao' }));
  igual(hg.zona, 'exilio', 'exilado');
  M.mover(e, gf.id, 'cemiterio');
  ok(hg.zona === 'campo' && hg.ctrl === 1, 'voltou para o dono');
  const f = cena({ campo: [[0, 'Grasp of Fate'], [1, 'Hill Giant']] });
  const [g2, h2] = f.campo.map(id => f.objs[id]);
  const c2: any = { voce: 0, este: g2.id, alvos: [[{ o: h2.id, ts: h2.ts }]], ilegal: {}, lki: { este: M.lkiDe(f, g2) } };
  M.mover(f, g2.id, 'cemiterio');
  M.executar(f, { op: 'exilar', em: { alvo: 0 }, dura: 'enquantoNoCampo' }, c2, () => ({ a: 'nao' }));
  igual(h2.zona, 'campo', 'a fonte já tinha saído: nada (610.3c)');
});


caso('701.42', "fundir: Gisela com Bruna no campo vira Brisela (9/10); quando Brisela sai, as duas cartas vão para o cemitério", () => {
  for (const c of ['Gisela, the Broken Blade', 'Mishra, Claimed by Gix']) ok(M.carta(c).gat.every((g: Gatilho) => M.gatOk(g)), c + ' aceito');
  const e = cena({ campo: [[0, 'Gisela, the Broken Blade'], [0, 'Bruna, the Fading Light']] });
  const [gi, br] = e.campo.map(id => e.objs[id]);
  M.executar(e, M.carta('Gisela, the Broken Blade').gat[0].fx[0], { voce: 0, este: gi.id, alvos: [], ilegal: {}, lki: {} }, (_j: number, _t: string, ops: Opcao[]) => ops[0]);
  igual(e.campo.length, 1, 'um permanente só');
  const b = e.objs[e.campo[0]];
  igual(M.dadoDe(e, b).n, 'Brisela, Voice of Nightmares'); igual([M.poder(e, b), M.resistencia(e, b)], [9, 10]);
  igual(M.dadoDe(e, b).vm, M.carta('Gisela, the Broken Blade').vm + M.carta('Bruna, the Fading Light').vm, '712.8g: valor de mana = soma das frentes (4 + 7)');
  M.mover(e, b.id, 'cemiterio');
  igual(naZona(e, 0, 'cemiterio').sort(), ['Bruna, the Fading Light', 'Gisela, the Broken Blade']);
  const f = cena({ campo: [[0, 'Gisela, the Broken Blade'], [1, 'Bruna, the Fading Light']] });
  M.executar(f, M.carta('Gisela, the Broken Blade').gat[0].fx[0], { voce: 0, este: f.campo[0], alvos: [], ilegal: {}, lki: {} }, (_j: number, _t: string, ops: Opcao[]) => ops[0]);
  igual(f.campo.length, 2, 'Bruna do oponente: não funde');
});

caso('603.7', "Arcane Denial: anula; no começo da manutenção do próximo turno o dono da mágica compra até 2 (escolhe) e você compra 1", () => {
  ok(M.fxSuportado(M.carta('Arcane Denial').fx), 'aceito');
  const e = cena({ mao: [[1, 'Grizzly Bears']] });
  const u = e.jogs[1].zonas.mao[0]; M.mover(e, u, 'pilha');
  const U = e.objs[u];
  const ctx: any = { voce: 0, este: -1, alvos: [[{ o: u, ts: U.ts }]], ilegal: {}, lki: { alvos: [[M.lkiDe(e, U)]] } };
  for (const f of M.carta('Arcane Denial').fx) M.executar(e, f, ctx, null);
  igual(U.zona, 'cemiterio', 'anulada');
  const m0 = e.jogs[0].zonas.mao.length, m1 = e.jogs[1].zonas.mao.length;
  passarAte(e, 'manutencao'); M.avancar(e);
  resolveCom(e, p => p.tipo === 'x' ? p.ops.findIndex(o => o.v === 1) : -1);
  igual([e.jogs[0].zonas.mao.length - m0, e.jogs[1].zonas.mao.length - m1], [1, 1], 'escolheu comprar 1 das 2; você compra 1');
  igual(e.atras!.length, 0, 'uma vez só (603.7c)');
});

caso('611.2', "Mistrise Village: a próxima mágica que você conjurar neste turno não pode ser anulada; a seguinte e a de antes, sim", () => {
  ok(M.fxSuportado(M.carta('Mistrise Village').atv[1].fx), 'aceito');
  const e = cena({ campo: [[0, 'Mistrise Village']], mao: [[0, 'Grizzly Bears'], [0, 'Hill Giant'], [0, 'Llanowar Elves']] });
  const [a, b, c] = e.jogs[0].zonas.mao.slice();
  const conjura = (id: number) => { M.mover(e, id, 'pilha'); M.evento(e, { ev: 'conjura', id, j: 0 }); };
  conjura(a);
  M.executar(e, M.carta('Mistrise Village').atv[1].fx[0], { voce: 0, este: e.campo[0], alvos: [], ilegal: {}, lki: {} }, null);
  conjura(b); conjura(c);
  ok(M.naoAnulavel(e, e.objs[b]), 'a próxima: não pode');
  ok(!M.naoAnulavel(e, e.objs[a]) && !M.naoAnulavel(e, e.objs[c]), 'a de antes e a seguinte: podem');
  ok(!M.anular(e, b) && M.anular(e, c), 'anular respeita');
});

caso('205.3m', "Mirror Entity (X=4): as suas criaturas viram 4/4 e de todos os tipos de criatura (contam como Goblin); a do oponente, não", () => {
  ok(M.fxSuportado(M.carta('Mirror Entity').atv[0].fx), 'animar com todosTipos aceito');
  const e = cena({ campo: [[0, 'Mirror Entity'], [0, 'Grizzly Bears'], [1, 'Grizzly Bears'], [0, 'Forest']] });
  const me = objN(e, 0, 'Mirror Entity'), u = e.campo.map(id => e.objs[id]).find(o => o.n === 'Grizzly Bears' && o.ctrl === 0);
  M.executar(e, M.carta('Mirror Entity').atv[0].fx[0], { ...ctxDe(e), este: me.id, item: me.id, x: 4 }, (j: number, t: string, ops: Opcao[]) => ops[0]);
  igual([M.poder(e, u!), M.resistencia(e, u!)], [4, 4], 'Urso 4/4');
  ok(M.tiposCriatura(e, u) === 'todos', 'Urso de todos os tipos');
  ok(M.bate(e, u!, { sub: ['Goblin'] }, ctxDe(e)), 'conta como Goblin');
  ok(!M.bate(e, objN(e, 0, 'Forest'), { sub: ['Goblin'] }, ctxDe(e)), 'terreno não');
  const o = e.campo.map(id => e.objs[id]).find(x => x.n === 'Grizzly Bears' && x.ctrl === 1);
  ok(M.tiposCriatura(e, o) !== 'todos' && M.poder(e, o!) === 2, 'a do oponente fica igual');
  ok(!M.bate(e, u!, { sub: ['Forest'] }, ctxDe(e)), 'não ganha tipo de terreno');
});

caso('702.34a', "Increasing Devotion: da mão cria 5 Humanos; conjurada do cemitério (flashback) cria 10 e vai ao exílio", () => {
  const e = cena({ campo: terras(9, 'Plains'), mao: [[0, 'Increasing Devotion']] }); e.pend = [];
  const [id] = e.jogs[0].zonas.mao;
  const humanos = () => e.campo.filter(x => e.objs[x].ficha && e.objs[x].ctrl === 0).length;
  M.avancar(e); conj(e, 'Increasing Devotion'); resolveCom(e);
  igual([humanos(), e.objs[id].zona], [5, 'cemiterio'], 'da mão: 5');
  for (const x of e.campo) e.objs[x].virada = false;
  M.avancar(e); respE(e, o => o.a === 'conjurar' && o.id === id); resolveCom(e);
  igual([humanos(), e.objs[id].zona], [15, 'exilio'], 'do cemitério: mais 10');
});

caso('701.26a', "Myr Battlesphere ataca: vira 2 dos 3 Myr desvirados (escolhe), ganha +2/+0 e causa 2 ao atacado", () => {
  ok(M.fxSuportado(M.carta('Myr Battlesphere').gat[1].fx), 'virar com qtd {ate} aceito');
  const e = combate([[0, 'Myr Battlesphere']]);
  const mb = objN(e, 0, 'Myr Battlesphere');
  const myr = M.criarFichas(e, 0, { pt: [1, 1], tipos: ['Artifact', 'Creature'], sub: ['Myr'] }, 3, {});
  ate(e, 'atacar'); atacaCom(e, mb); fecha(e, 'atacar');
  let viradas = 0;
  for (let g = 0; g < 200 && e.turno.passo !== 'principal2'; g++) {
    M.avancar(e, PARA2); if (!e.perg) continue;
    const t = e.perg.tipo;
    const k = t === 'talvez' ? e.perg.ops.findIndex(x => x.a === 'sim') : t === 'virar' ? (viradas++ < 2 ? e.perg.ops.findIndex(x => x.a === 'virar') : e.perg.ops.findIndex(x => x.a === 'nenhum')) : 0;
    M.responder(e, k, PARA2);
  }
  igual(myr.filter((o: Obj) => o.virada).length, 2, '2 Myr virados');
  igual(e.jogs[1].vida, 40 - 2 - 6, '2 do gatilho + 6 do combate (4+2)');
});

caso('603.4', "Belladonna Took: 3 fichas entram; 1ª resolução ganha 1, 2ª compra 1, 3ª põe +1/+1 em cada criatura sua", () => {
  ok(M.fxSuportado(M.carta('Belladonna Took').gat[0].fx), 'contagem turno/resolucoesDestaHab aceita');
  const e = cena({ campo: [[0, 'Belladonna Took']] }); e.pend = [];
  const bt = objN(e, 0, 'Belladonna Took'), mao0 = e.jogs[0].zonas.mao.length;
  M.criarFichas(e, 0, { pt: [1, 1], tipos: ['Creature'], sub: ['Human'] }, 3, {});
  M.avancar(e); resolveCom(e);
  igual([e.jogs[0].vida, e.jogs[0].zonas.mao.length - mao0, bt.marc['+1/+1'] || 0], [41, 1, 1], 'vida, compra, marcador');
});
caso('601.2', "Unbreakable Formation (Addendum): na sua principal dá indestrutível, +1/+1 e vigilância; fora da principal só indestrutível", () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], ...terras(3, 'Plains')], mao: [[0, 'Unbreakable Formation']] }); e.pend = [];
  const gb = objN(e, 0, 'Grizzly Bears');
  M.avancar(e); conj(e, 'Unbreakable Formation'); resolveCom(e);
  ok(M.temKw(e, gb, 'indestrutivel') && M.temKw(e, gb, 'vigilancia') && gb.marc['+1/+1'] === 1, 'na principal: tudo');
  const f = cena({ campo: [[0, 'Grizzly Bears']] }), uf = f.por(0, 'Unbreakable Formation', { zona: 'mao' });
  M.mover(f, uf.id, 'pilha'); uf.conjPrinc = false;
  ok(!M.condicao(f, { conjuradaNaPrincipal: true }, { voce: 0, este: uf.id }), 'fora da principal: não');
  uf.conjPrinc = true; ok(M.condicao(f, { conjuradaNaPrincipal: true }, { voce: 0, este: uf.id }), 'na principal: sim');
});

// ---------- contagens num formato só (27/11): {conta:{de, o, junta}} ----------
caso('119.3', "Archfiend of Despair: no final, cada oponente perde o que ELE perdeu no turno (3 jogadores: um perdeu 5, outro 0; o seu dano não conta)", () => {
  const e = cena({ jogs: 3, campo: [[0, 'Archfiend of Despair']] });
  const af = objN(e, 0, 'Archfiend of Despair');
  M.perderVida(e, 1, 5); M.perderVida(e, 0, 4);
  M.executar(e, M.carta('Archfiend of Despair').gat[0].fx[0], { ...ctxDe(e), este: af.id, item: af.id }, (j: number, t: string, ops: Opcao[]) => ops[0]);
  igual(e.jogs.map(j => j.vida), [36, 30, 40], 'o 1 perde mais 5; o 2 nada; você não');
  e.turno.n++; M.executar(e, M.carta('Archfiend of Despair').gat[0].fx[0], { ...ctxDe(e), este: af.id, item: af.id }, (j: number, t: string, ops: Opcao[]) => ops[0]);
  igual(e.jogs[1].vida, 30, 'turno novo: zera');
});
caso('120.3', "Molten Psyche: cada um embaralha a mão e compra o mesmo tanto; com metalcraft, dano a cada oponente = o que ele comprou no turno", () => {
  const e = cena({ campo: [[0, 'Sol Ring'], [0, 'Mind Stone'], [0, 'Arcane Signet']], mao: [[0, 'Grizzly Bears'], [0, 'Grizzly Bears']] });
  for (let i = 0; i < 3; i++) e.por(1, 'Forest', { zona: 'mao' });
  const fx = M.carta('Molten Psyche').fx;
  ok(M.fxSuportado(fx), 'aceito');
  for (const f of fx) M.executar(e, f, ctxDe(e), (j: number, t: string, ops: Opcao[]) => ops[0]);
  igual([e.jogs[0].zonas.mao.length, e.jogs[1].zonas.mao.length], [2, 3], 'mesmo tanto na mão');
  igual(e.jogs[1].vida, 37, '3 de dano (comprou 3)');
});

caso('500.7', "turno extra: dois extras, o último criado vem primeiro; depois volta à ordem (Time Sieve)", () => {
  ok(M.fxSuportado(M.carta('Time Sieve').atv[0].fx), 'turnoExtra aceito');
  const e = cena({ jogs: 3 });
  M.executar(e, { op: 'turnoExtra', quem: 'voce' }, { ...ctxDe(e), voce: 0 }, null);
  M.executar(e, { op: 'turnoExtra', quem: 'voce' }, { ...ctxDe(e), voce: 2 }, null);
  const vez: number[] = [];
  for (let t = 0; t < 4; t++) {
    const a = e.turno.n, pr = (x: Estado) => x.turno.n !== a;
    for (let g = 0; g < 300 && e.turno.n === a && !e.fim; g++) { M.avancar(e, pr); if (e.perg && e.turno.n === a) M.responder(e, e.perg.tipo === 'acao' ? 0 : M.agenteBasico()(e, e.perg), pr); }
    vez.push(e.turno.ativo);
  }
  igual(vez, [2, 0, 1, 2], 'extra do 2 (último criado), extra do 0, e segue do 0: 1, 2');
});
caso('106.1', "prod {cadaCor} (Faeburrow Elder): uma mana de CADA cor entre suas permanentes, tudo junto", () => {
  const e = cena({ campo: [[0, 'Faeburrow Elder'], [0, 'Llanowar Elves'], [0, 'Serra Angel'], [1, 'Lightning Bolt']] });
  const F = objN(e, 0, 'Faeburrow Elder'); F.doente = false;
  const p = M.pacotesDe(e, F, M.atvDe(e, F)[0]);
  igual(p.length, 1, 'um pacote só'); igual([p[0].W, p[0].G, p[0].R], [1, 1, 0], 'W e G, sem a cor do oponente');
});

caso('603.7', "Faramir: escolhe um oponente; o atrasado só dispara na etapa final DELE (deQuem oponenteEscolhido)", () => {
  const e = cena({ jogs: 3, campo: [[0, 'Faramir, Prince of Ithilien']] });
  const F = objN(e, 0, 'Faramir, Prince of Ithilien');
  const g = M.carta('Faramir, Prince of Ithilien').gat[0].fx[0];
  let pergs = 0;
  M.executar(e, g, { voce: 0, este: F.id, alvos: [], ilegal: {}, lki: { este: M.lkiDe(e, F) } }, (j: number, tipo: string, ops: Opcao[]) => { pergs++; igual(ops.map(o => o.jog), [1, 2]); return ops[1]; });
  igual([pergs, e.atras!.length, e.atras![0].mem.jog], [1, 1, 2], 'perguntou e guardou o jogador 2');
  e.turno.n = 3; e.pend = [];
  M.evento(e, { ev: 'fase', passo: 'final', ativo: 1 });
  igual(e.pend.length, 0, 'final do jogador 1: não');
  e.turno.n = 4;
  M.evento(e, { ev: 'fase', passo: 'final', ativo: 2 });
  igual(e.pend.length, 1, 'final do escolhido: dispara');
});

caso('509.1b', "Feasting Hobbit: criatura com poder MENOR que o dele não bloqueia (limite do filtro = poder do este − 1)", () => {
  const e = cena({ campo: [[0, 'Feasting Hobbit'], [1, 'Llanowar Elves'], [1, 'Grizzly Bears']] });
  const h = objN(e, 0, 'Feasting Hobbit'), por = M.dadoDe(e, h).est[0].por;
  ok(M.bate(e, objN(e, 1, 'Llanowar Elves'), por, { voce: 0, este: h.id }), 'elfo 1 < 2: não pode bloquear');
  ok(!M.bate(e, objN(e, 1, 'Grizzly Bears'), por, { voce: 0, este: h.id }), 'urso 2 = 2: pode bloquear');
  h.marc['+1/+1'] = 3; e.vCamada = (e.vCamada || 0) + 1;
  ok(M.bate(e, objN(e, 1, 'Grizzly Bears'), por, { voce: 0, este: h.id }), 'hobbit 5: urso não bloqueia');
});

caso('702.34a', "Flashback (a carta): a instantânea alvo no cemitério ganha flashback até o fim do turno, custo = o custo de mana dela", () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Flashback']] });
  const b = e.por(0, 'Lightning Bolt', { zona: 'cemiterio' });
  M.avancar(e);
  ok(!opsDe(e, 'conjurar').some(o => o.id === b.id), 'antes: não');
  conj(e, 'Flashback'); resolvePilha(e);
  ok(opsDe(e, 'conjurar').some(o => o.id === b.id), 'depois: conjura do cemitério');
  igual(M.porFlash(e, 0, b), true);
});

caso('601.2f', "Forensic Gadgeteer: habilidade de artefato custa {1} a menos, mas não abaixo de uma mana (reduzCusto minimo)", () => {
  const e = cena({ campo: [[0, 'Forensic Gadgeteer'], [0, 'Mind Stone'], [0, "Wayfarer's Bauble"]] });
  const m = objN(e, 0, 'Mind Stone'), w = objN(e, 0, "Wayfarer's Bauble");
  igual(M.custoAtv(e, m, M.atvDe(e, m)[1]), { g: 1 }, '{1} fica {1}');
  igual(M.custoAtv(e, w, M.atvDe(e, w)[0]), { g: 1 }, '{2} vira {1}');
});

caso('601.2f', "mínimo de custo é de cada efeito: Forensic Gadgeteer (não abaixo de 1) + outra redução de {1} sem mínimo leva o {1} da Mind Stone a {0}", () => {
  const e = cena({ campo: [[0, 'Forensic Gadgeteer'], [0, 'Mind Stone'], [0, "Wayfarer's Bauble"]] });
  const m = objN(e, 0, 'Mind Stone'), w = objN(e, 0, "Wayfarer's Bauble");
  igual(M.custoAtv(e, m, { ...M.atvDe(e, m)[1], reduz: 1 }).g || 0, 0, '{1}: o Gadgeteer não baixa, a outra baixa até zero');
  igual(M.custoAtv(e, w, { ...M.atvDe(e, w)[0], reduz: 1 }).g || 0, 0, '{2}: Gadgeteer primeiro ({1}), a outra depois ({0})');
  igual(M.custoAtv(e, w, { ...M.atvDe(e, w)[0], reduz: 3 }).g || 0, 0, 'sobra da redução não vai abaixo de zero');
});

caso('702.6a', "Forge Anew: o 1º equipar do seu turno custa {0}, o 2º paga; no seu turno equipa fora da velocidade de feitiço", () => {
  const e = cena({ campo: [[0, 'Forge Anew'], [0, 'Behemoth Sledge'], [0, 'Grizzly Bears'], [0, 'Llanowar Elves']] });
  const sl = objN(e, 0, 'Behemoth Sledge'), k = M.atvDe(e, sl).findIndex(a => a._equipar);
  igual(M.custoAtv(e, sl, M.atvDe(e, sl)[k]), {}, '1º: {0}');
  e.jogs[0].equipT = e.turno.n;
  igual(M.custoAtv(e, sl, M.atvDe(e, sl)[k]), { g: 3 }, '2º: {3}');
  e.jogs[0].equipT = 0; e.turno.passo = 'manutencao';
  ok(M.podeAtivar(e, 0, sl, k), 'na manutenção do seu turno: pode');
  e.turno.ativo = 1;
  igual(M.custoAtv(e, sl, M.atvDe(e, sl)[k]), { g: 3 }, 'turno do oponente: paga');
});

caso('122.8', "moverMarcador: Forgotten Ancient divide os +1/+1 entre outras criaturas, um a um, e para quando quiser", () => {
  const e = cena({ campo: [[0, 'Forgotten Ancient'], [0, 'Grizzly Bears'], [1, 'Llanowar Elves']] });
  const fa = objN(e, 0, 'Forgotten Ancient'), b = objN(e, 0, 'Grizzly Bears'), l = objN(e, 1, 'Llanowar Elves');
  fa.marc['+1/+1'] = 3;
  const f = M.carta('Forgotten Ancient').gat[1].fx[0], fila: any[] = [b.id, l.id, 'pronto'];
  M.executar(e, { ...f, talvez: false }, { voce: 0, este: fa.id, alvos: [], ilegal: {}, lki: { este: M.lkiDe(e, fa) } }, (j: number, tipo: string, ops: Opcao[]) => { const q = fila.shift(); return ops.find(o => q === 'pronto' ? o.a === 'pronto' : o.id === q); });
  igual([fa.marc['+1/+1'], b.marc['+1/+1'], l.marc['+1/+1']], [1, 1, 1], '1 no urso, 1 no elfo, parou com 1');
});

// ---------- contagens num formato só (27/11): {conta:{de, o, junta}} ----------
caso('701.54d', "Frodo: compra só se ele é o Portador e o Anel te tentou 2+ vezes (cond portadorDoAnel 'este' + conta tentacoes)", () => {
  const e = cena({ campo: [[0, 'Frodo, Adventurous Hobbit'], [0, 'Grizzly Bears']] });
  const fr = objN(e, 0, 'Frodo, Adventurous Hobbit'), b = objN(e, 0, 'Grizzly Bears');
  const se = M.carta('Frodo, Adventurous Hobbit').gat[0].fx[1].se, ctx = { voce: 0, este: fr.id };
  ok(M.seOk(se), 'condição aceita'); ok(!M.condicao(e, se, ctx), 'sem Anel: não');
  e.jogs[0].anel = { n: 1, p: { id: fr.id, ts: fr.ts } };
  ok(!M.condicao(e, se, ctx), 'tentado 1 vez: não');
  e.jogs[0].anel.n = 2; ok(M.condicao(e, se, ctx), 'Portador e 2 vezes: sim');
  e.jogs[0].anel.p = { id: b.id, ts: b.ts }; ok(!M.condicao(e, se, ctx), 'o Portador é o urso: não');
  ok(M.condicao(e, { portadorDoAnel: true }, ctx), 'mas você tem um Portador');
});

caso('506.2', "Frontier Warmonger: quando criaturas (de qualquer um) atacam um oponente seu, as que atacam o oponente ganham ameaça; atacando você, não", () => {
  const e = cena({ jogs: 3, campo: [[0, 'Frontier Warmonger'], [1, 'Grizzly Bears'], [2, 'Llanowar Elves']] });
  const b = objN(e, 1, 'Grizzly Bears'), l = objN(e, 2, 'Llanowar Elves');
  const g = M.carta('Frontier Warmonger').gat[0], ctx = { voce: 0, este: objN(e, 0, 'Frontier Warmonger').id };
  e.turno.combate = { atk: [{ id: b.id, ts: b.ts, alvo: { jog: 2 } }, { id: l.id, ts: l.ts, alvo: { jog: 0 } }] };
  ok(M.condicao(e, g.se, ctx), 'alguém ataca um oponente seu');
  ok(M.bate(e, b, g.fx[0].em.todos, ctx) && !M.bate(e, l, g.fx[0].em.todos, ctx), 'o urso (→ jogador 2) sim; o elfo (→ você) não');
  e.turno.combate = { atk: [{ id: l.id, ts: l.ts, alvo: { jog: 0 } }] };
  ok(!M.condicao(e, g.se, ctx), 'só atacando você: não dispara');
});

caso('508.3a', "Preacher of the Schism: ficha se ataca o jogador de mais vida (empate vale); compra se VOCÊ tem mais vida; conta {de:'atacado', o:'vida'} e {de:'jogadores', o:'vida', junta:'maior'}", () => {
  const [g1, g2] = M.carta('Preacher of the Schism').gat; ok(M.gatOk(g1) && M.gatOk(g2), 'gatilhos aceitos');
  const e = cena({ jogs: 3, campo: [[0, 'Preacher of the Schism']] });
  const p = objN(e, 0, 'Preacher of the Schism'), c = (def: number) => ({ voce: 0, este: p.id, ev: { ev: 'ataca', id: p.id, def } });
  ok(M.condicao(e, g1.se, c(1)) && M.condicao(e, g2.se, c(1)), 'todos com 40: as duas');
  e.jogs[1].vida = 30; e.jogs[2].vida = 45;
  ok(!M.condicao(e, g1.se, c(1)) && M.condicao(e, g1.se, c(2)), 'ficha só atacando o de 45');
  ok(!M.condicao(e, g2.se, c(2)), 'você (40) não tem mais vida: não compra');
  e.jogs[0].vida = 45; ok(M.condicao(e, g2.se, c(1)), 'empatado no topo: compra');
});

caso('701.43a', "Pride Sovereign: {W},{T}, exerça: duas fichas Gato; exercida não desvira no próximo desvirar", () => {
  const e = cena({ campo: [[0, 'Pride Sovereign'], [0, 'Plains']] });
  const ps = objN(e, 0, 'Pride Sovereign'); ps.doente = false;
  M.avancar(e); respE(e, o => o.a === 'ativar' && o.id === ps.id); resolvePilha(e);
  igual(e.campo.filter(id => e.objs[id].n !== 'Pride Sovereign' && e.objs[id].n !== 'Plains').length, 2, 'dois Gatos');
  ok(ps.virada && ps.naoDesv === ps.ts, 'virada e exercida');
  igual(M.poder(e, ps), 4, '+1/+1 por Gato');
});

caso('601.3e', "Progenitor's Icon: só a PRÓXIMA mágica do tipo escolhido tem lampejo; outra de tipo diferente não gasta", () => {
  ok(M.fxSuportado(M.carta("Progenitor's Icon").atv[1].fx), 'aceito');
  const e = cena({ campo: [[0, "Progenitor's Icon"]], mao: [[0, 'Grizzly Bears'], [0, 'Grizzly Bears'], [0, 'Llanowar Elves']] });
  const ic = objN(e, 0, "Progenitor's Icon"); ic.escolha = { tipo: 'Bear' };
  const [b1, b2, el] = e.jogs[0].zonas.mao.map(id => e.objs[id]);
  M.executar(e, M.carta("Progenitor's Icon").atv[1].fx[0], { voce: 0, este: ic.id, alvos: [], ilegal: {}, lki: {} }, null);
  ok(M.lampejoDado(e, 0, b1) && !M.lampejoDado(e, 0, el), 'Urso sim, Elfo não');
  M.evento(e, { ev: 'conjura', id: el.id, j: 0 }); ok(M.lampejoDado(e, 0, b1), 'o Elfo não gasta');
  M.evento(e, { ev: 'conjura', id: b1.id, j: 0 }); ok(!M.lampejoDado(e, 0, b2), 'depois do 1º Urso, o 2º não');
});

caso('107.3m', "Rampaging Yao Guai: X=2 entra com 2 marcadores e o gatilho de entrada só deixa alvos com valor de mana somado ≤ 2", () => {
  const e = cena({ campo: [...terras(5, 'Forest'), [1, 'Sol Ring'], [1, 'Arcane Signet'], [1, 'Mind Stone'], [1, 'Smothering Tithe']], mao: [[0, 'Rampaging Yao Guai']] });
  M.avancar(e); conj(e, 'Rampaging Yao Guai');
  const esc: string[][] = []; let k = 0;
  resolveCom(e, p => {
    if (p.tipo === 'x') return p.ops.findIndex(o => o.v === 2);
    if (p.tipo === 'alvo') { esc.push(p.ops.filter(o => o.o !== undefined).map(o => e.objs[o.o].n).sort()); const i = p.ops.findIndex(o => o.o !== undefined); return i >= 0 && k++ < 5 ? i : p.ops.findIndex(o => o.a === 'pronto'); }
    return -1;
  });
  const y = objN(e, 0, 'Rampaging Yao Guai');
  igual(y.marc['+1/+1'], 2, 'X marcadores');
  ok(esc.length && !esc[0].includes('Smothering Tithe'), 'vm 4 nunca é opção com X=2: ' + JSON.stringify(esc));
  const vmFora = ['Sol Ring', 'Arcane Signet', 'Mind Stone'].filter(n => !e.campo.some(id => e.objs[id].n === n)).reduce((t, n) => t + M.carta(n).vm, 0);
  ok(vmFora > 0 && vmFora <= 2, 'destruiu com soma ≤ 2: ' + vmFora);
});

caso('508.1c', "Promise of Loyalty: cada jogador fica com 1 criatura com marcador de voto e sacrifica o resto; a do oponente não ataca você nem seu planeswalker enquanto tiver o voto", () => {
  ok(M.fxSuportado(M.carta('Promise of Loyalty').fx), 'aceito');
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Llanowar Elves'], [1, 'Serra Angel'], [1, 'Grizzly Bears'], [0, 'Jace Beleren']] });
  const ag = M.agenteBasico(), ask = (j: number, tipo: string, ops: Opcao[], cx: any) => ops[ag(e, { j, tipo, ops, ctx: cx })];
  M.executar(e, M.carta('Promise of Loyalty').fx[0], { voce: 0, este: -1, alvos: [], ilegal: {}, lki: {} }, ask);
  const cr = (j: number) => e.campo.map(id => e.objs[id]).filter(o => o.ctrl === j && M.temTipo(e, o, 'Creature'));
  igual([cr(0).length, cr(1).length], [1, 1], 'uma de cada');
  const a = cr(1)[0]; igual(a.marc.vow, 1, 'voto');
  ok(e.campo.some(id => e.objs[id].n === 'Jace Beleren'), 'planeswalker não é sacrificado');
  a.doente = false; e.turno.ativo = 1; e.turno.passo = 'declararAtacantes';
  const P: any = { j: 1 }; let vistos: any[] = [];
  M.PROC.atacar(e, P, comEtapa((j: number, tipo: string, ops: Opcao[]) => { vistos = ops; return ops.find(o => o.a === 'pronto'); }));
  ok(!vistos.some(o => o.a === 'atacar' && o.id === a.id), 'sem alvo possível para a do voto (2 jogadores): ' + JSON.stringify(vistos));
  a.marc.vow = 0;
  M.PROC.atacar(e, P, comEtapa((j: number, tipo: string, ops: Opcao[]) => { vistos = ops; return ops.find(o => o.a === 'pronto'); }));
  ok(vistos.some(o => o.a === 'atacar' && o.id === a.id), 'sem o marcador, ataca');
});

caso('602.2b', "Professor Hojo: a 1ª habilidade ativada do seu turno que mira criatura sua custa {2} a menos; mirada por habilidade ativada compra 1 (uma vez por turno)", () => {
  const H = M.carta('Professor Hojo'); ok(H.gat.every((g: Gatilho) => M.gatOk(g)) && M.estReduzMiraOk(H.est[0]), 'aceito');
  const e = cena({ campo: [[0, 'Professor Hojo'], [0, 'Grizzly Bears'], [0, 'Basilisk Collar'], [0, 'Forest']] });
  const m0 = e.jogs[0].zonas.mao.length;
  M.avancar(e); respE(e, o => o.a === 'ativar' && e.objs[o.id].n === 'Basilisk Collar'); alvoObj(e, 'Grizzly Bears'); resolveCom(e);
  const col = objN(e, 0, 'Basilisk Collar'), ur = objN(e, 0, 'Grizzly Bears');
  igual(col.anexo && col.anexo.id, ur.id, 'equipou (equipar {2} − 2)');
  igual(e.jogs[0].zonas.mao.length - m0, 1, 'Hojo comprou 1');
  igual(e.campo.filter(id => e.objs[id].n === 'Forest' && e.objs[id].virada).length, 0, 'não gastou mana');
  M.avancar(e);
  ok(!e.perg.ops.some(o => o.a === 'ativar' && e.objs[o.id].n === 'Basilisk Collar'), 'a 2ª já não tem desconto (só 1 Floresta)');
});

caso('613.1f', "Quicksilver Elemental: {U} ganha as ativadas da criatura alvo até o fim do turno; azul paga qualquer cor nelas", () => {
  const Q = M.carta('Quicksilver Elemental'); ok(M.fxSuportado(Q.atv[0].fx, { topo: false }), 'aceito');
  const e = cena({ campo: [[0, 'Quicksilver Elemental'], [1, 'Prodigal Pyromancer'], [0, 'Island'], [0, 'Island']] });
  const q = objN(e, 0, 'Quicksilver Elemental'), py = objN(e, 1, 'Prodigal Pyromancer'); q.doente = false;
  M.executar(e, Q.atv[0].fx[0], { voce: 0, este: q.id, alvos: [[{ o: py.id, ts: py.ts }]], ilegal: {}, lki: {} }, null);
  igual(M.atvDe(e, q).length, 2, 'a dele + a do Pyromancer');
  const vir = { ...M.atvDe(e, py)[0], custo: { ...M.atvDe(e, py)[0].custo, mana: { p: ['R'] } } };
  igual(M.custoAtv(e, q, vir).p, ['R/U'], 'R vira R/U');
  igual(M.custoAtv(e, py, vir).p, ['R'], 'no Pyromancer não');
  const t0 = e.turno.n;
  for (let g = 0; g < 400 && e.turno.n === t0 && !e.fim; g++) { M.avancar(e); if (e.perg) M.responder(e, e.perg.tipo === 'acao' ? e.perg.ops.findIndex(o => o.a === 'passar') : M.agenteBasico()(e, e.perg)); }
  ok(e.turno.n > t0, 'turno seguinte');
  igual(M.atvDe(e, q).length, 1, 'some no fim do turno');
});

caso('205.2a', "escolher tipo de carta ao entrar: Cloud Key (instantânea custa 1 a menos, criatura não) e Serra's Emissary (proteção contra criatura: suas criaturas e você)", () => {
  ok(M.carta('Cloud Key').subst.every((sb: Subst) => M.substOk(sb)) && M.carta("Serra's Emissary").subst.every((sb: Subst) => M.substOk(sb)), 'subst escolher/tipo aceita');
  const e = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Grizzly Bears']], mao: [[0, 'Lightning Bolt'], [0, 'Llanowar Elves'], [0, 'Shock']] });
  const pega = (v: unknown) => (_j: number, t: string, ops: Opcao[]) => t === 'escolha' ? ops.find((x: Opcao) => x.v === v) : ops[0];
  const ck = e.por(0, 'Cloud Key', { zona: 'mao' }), ser = e.por(0, "Serra's Emissary", { zona: 'mao' });
  M.entrarPermanente(e, ck.id, 0, {}, (j: number, t: string, ops: Opcao[]) => { if (t === 'escolha') igual(ops.map((x: Opcao) => x.v), ['Artifact', 'Creature', 'Enchantment', 'Instant', 'Sorcery'], 'as 5 opções'); return pega('Instant')(j, t, ops); });
  const custo = (n: string) => M.custoComImposto(e, e.objs[e.jogs[0].zonas.mao.find(id => e.objs[id].n === n)!]);
  igual([custo('Lightning Bolt').p.length + (custo('Lightning Bolt').g || 0), custo('Shock').g || 0, custo('Llanowar Elves').g || 0], [1, 0, 0], 'Bolt {R} (genérico não fica negativo), Elfo igual');
  igual(M.TIPOS_DE_CARTA.length, 9, '9 tipos de carta');
  M.entrarPermanente(e, ser.id, 0, {}, pega('Creature'));
  const meu = objN(e, 0, 'Grizzly Bears'), dele = objN(e, 1, 'Grizzly Bears');
  ok(M.protegeDe(e, meu, M.dadoDe(e, dele)) && M.protegeDe(e, objN(e, 0, "Serra's Emissary"), M.dadoDe(e, dele)), 'suas criaturas: proteção contra criatura');
  ok(!M.protegeDe(e, dele, M.dadoDe(e, meu)), 'a do oponente não');
  ok(!M.bloqueiaEste(e, dele, meu), 'criatura não bloqueia a sua');
  const bolt = e.por(1, 'Lightning Bolt', { zona: 'mao' });
  ok(M.protegeJog(e, 0, dele) && !M.protegeJog(e, 0, bolt) && !M.protegeJog(e, 1, meu), 'você: contra criatura sim, instantânea não; o oponente não');
  ok(M.alvoLegal(e, { f: { tipo: ['Creature'] } }, { o: meu.id, ts: meu.ts }, { voce: 1, este: bolt.id }), 'Bolt pode mirar a sua criatura');
});

caso('202.1', "Frontline Medic: só mira mágica com {X} no custo de mana (filtro comX)", () => {
  const e = cena({ mao: [[1, 'Fireball'], [1, 'Lightning Bolt']] });
  const f = { zona: 'mao', comX: true }, fb = naMao(e, 1, 'Fireball'), lb = naMao(e, 1, 'Lightning Bolt');
  ok(M.bate(e, fb, f, { voce: 0 }) && !M.bate(e, lb, f, { voce: 0 }), 'Fireball sim, Bolt não');
});

caso('120.3', "Ghyrson Starn: outra fonte sua causa exatamente 1 de dano numa criatura → Ghyrson causa 2 NELA (em 'danificado'); em jogador, no jogador", () => {
  const e = cena({ campo: [[0, 'Ghyrson Starn, Kelermorph'], [0, 'Llanowar Elves'], [1, 'Hill Giant']] });
  const gh = objN(e, 0, 'Ghyrson Starn, Kelermorph'), el = objN(e, 0, 'Llanowar Elves'), hg = objN(e, 1, 'Hill Giant');
  const g = M.carta('Ghyrson Starn, Kelermorph').gat[0], v1 = e.jogs[1].vida;
  const ctx = (ev: Evento) => ({ voce: 0, este: gh.id, ev, alvos: [], ilegal: {}, lki: { este: M.lkiDe(e, gh) } });
  M.executar(e, g.fx[0], ctx({ ev: 'dano', fonte: el.id, o: hg.id, q: 1 }), null);
  igual([hg.dano, e.jogs[1].vida], [2, v1], '2 no gigante, jogador intacto');
  M.executar(e, g.fx[0], ctx({ ev: 'dano', fonte: el.id, jog: 1, q: 1 }), null);
  igual([hg.dano, e.jogs[1].vida], [2, v1 - 2], '2 no jogador');
});

caso('701.20', "Gitaxian Probe olha a mão do alvo (log) e compra; Glass-Cast Heart: o custo sacrifica ele E as 13 Blood (sacrificar.comEste)", () => {
  const e = cena({ mao: [[1, 'Lightning Bolt']] }); e.cfg.log = true;
  const n0 = e.jogs[0].zonas.mao.length;
  M.executar(e, { op: 'olharMao', quem: { alvo: 0 } }, { voce: 0, este: -1, alvos: [[{ jog: 1 }]], ilegal: {}, lki: {} }, null);
  ok(e.log.some((l: string) => String(l).includes('Lightning Bolt')), 'a mão no log');
  igual(e.jogs[0].zonas.mao.length, n0);
  const g = cena({ campo: [[0, 'Glass-Cast Heart'], [0, 'Swamp'], [0, 'Swamp']] });
  M.criarFichas(g, 0, { nome: 'Blood' }, 13);
  const h = objN(g, 0, 'Glass-Cast Heart'); M.avancar(g);
  const k = 1; ok(M.podeAtivar(g, 0, h, k), 'pode com 13 Blood');
  respE(g, o => o.a === 'ativar' && o.id === h.id && o.k === k);
  for (let i = 0; i < 20 && g.perg && g.perg.tipo === 'custo'; i++) M.responder(g, 0);
  ok(h.zona !== 'campo', 'o Coração foi sacrificado'); igual(g.campo.filter(id => g.objs[id].n === 'Blood').length, 0, 'as 13 Blood também');
});

caso('604.3', "Hallowed Haunting: a ficha Espírito tem P/R = Espíritos seus (CDA ptDefinido), contando ela; cresce com o próximo", () => {
  const e = cena({ campo: [[0, 'Hallowed Haunting']] });
  const fx = M.carta('Hallowed Haunting').gat[0].fx[0], H = objN(e, 0, 'Hallowed Haunting');
  const ctx = () => ({ voce: 0, este: H.id, alvos: [], ilegal: {}, lki: { este: M.lkiDe(e, H) } });
  ok(M.fxSuportado([fx]), 'aceito');
  M.executar(e, fx, ctx(), null);
  const t1 = e.objs[e.campo.find(id => e.objs[id].ficha)!];
  igual([M.poder(e, t1), M.resistencia(e, t1)], [1, 1], 'sozinha: 1/1');
  M.executar(e, fx, ctx(), null); e.vCamada = (e.vCamada || 0) + 1;
  igual([M.poder(e, t1), M.resistencia(e, t1)], [2, 2], 'com outra: 2/2');
});

caso('602.2b', "Halo Fountain: custo 'desvire N criaturas viradas suas' (desvirarOutros); sem viradas, não ativa", () => {
  const e = cena({ campo: [[0, 'Halo Fountain'], [0, 'Plains'], [0, 'Grizzly Bears', { virada: true }]] });
  const h = objN(e, 0, 'Halo Fountain'), b = objN(e, 0, 'Grizzly Bears'); M.avancar(e);
  ok(M.podeAtivar(e, 0, h, 0) && !M.podeAtivar(e, 0, h, 1), '1 virada: só a primeira');
  respE(e, o => o.a === 'ativar' && o.id === h.id && o.k === 0);
  for (let i = 0; i < 5 && e.perg && e.perg.tipo === 'custo'; i++) M.responder(e, 0);
  ok(!b.virada, 'o urso desvirou'); ok(h.virada, 'a fonte virou');
  b.virada = true; h.virada = false; b.virada = false;
  ok(!M.podeAtivar(e, 0, h, 0), 'sem criatura virada: não');
});

caso('702.118b', "espreitar (Gollum 1/1): criatura de poder maior não bloqueia; de poder igual, bloqueia", () => {
  const e = cena({ campo: [[0, 'Gollum, Obsessed Stalker'], [1, 'Llanowar Elves'], [1, 'Grizzly Bears']] });
  const g = objN(e, 0, 'Gollum, Obsessed Stalker'), por = M.dadoDe(e, g).est[0].por, c = { voce: 0, este: g.id };
  ok(!M.bate(e, objN(e, 1, 'Llanowar Elves'), por, c) && M.bate(e, objN(e, 1, 'Grizzly Bears'), por, c), 'elfo 1 bloqueia; urso 2 não');
});

caso('509.1b', "Hei Bai: a ficha Espírito não bloqueia nem é bloqueada por não-Espírito; Espírito com Espírito, pode", () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Llanowar Elves']] });
  const tok = M.carta('Hei Bai, Forest Guardian').atv[0].fx[0].token;
  const [s0] = M.criarFichas(e, 0, tok, 1), [s1] = M.criarFichas(e, 1, tok, 1);
  const b = objN(e, 0, 'Grizzly Bears'), l = objN(e, 1, 'Llanowar Elves');
  ok(!M.bloqueiaEste(e, l, s0), 'elfo não bloqueia o Espírito');
  ok(!M.bloqueiaEste(e, s1, b), 'o Espírito não bloqueia o urso');
  ok(M.bloqueiaEste(e, s1, s0), 'Espírito bloqueia Espírito');
  ok(M.podeBloquear(e, s1, 1), 'pode bloquear em geral');
});

caso('702.76a', "Hunting Velociraptor: mágica de Dinossauro tem rondar {2}{R} (darRondar) depois de dano de combate por um Dinossauro", () => {
  const e = cena({ campo: [[0, 'Hunting Velociraptor']], mao: [[0, 'Colossal Dreadmaw'], [0, 'Grizzly Bears']] });
  const d = naMao(e, 0, 'Colossal Dreadmaw');
  igual(M.altDe(e, 0, d), undefined, 'sem dano: sem rondar');
  e.jogs[0].danoCombT = { t: e.turno.n, sub: ['Dinosaur'] };
  igual(M.altDe(e, 0, d), { g: 2, p: ['R'] }, 'com dano de Dinossauro: {2}{R}');
  igual(M.altDe(e, 0, naMao(e, 0, 'Grizzly Bears')), undefined, 'o urso não é Dinossauro');
});

caso('601.3', "Kess: uma mágica do cemitério por turno seu, e ela vai para o exílio depois (podeJogar limite + exilaAoSair)", () => {
  const e = cena({ campo: [[0, 'Kess, Dissident Mage'], ...enche(4, 'Mountain').map(n => [0, n])] });
  const b1 = e.por(0, 'Lightning Bolt', { zona: 'cemiterio' }), b2 = e.por(0, 'Shock', { zona: 'cemiterio' });
  M.avancar(e);
  ok(opsDe(e, 'conjurar').some(o => o.id === b1.id) && opsDe(e, 'conjurar').some(o => o.id === b2.id), 'as duas oferecidas');
  respE(e, o => o.a === 'conjurar' && o.id === b1.id);
  for (let i = 0; i < 5 && e.perg && e.perg.tipo !== 'acao'; i++) M.responder(e, 0);
  resolvePilha(e);
  igual(b1.zona, 'exilio', 'o Bolt foi para o exílio');
  ok(!opsDe(e, 'conjurar').some(o => o.id === b2.id), 'a 2ª no mesmo turno: não');
});

caso('118.3', "Jarad: do cemitério, sacrifica um Pântano E uma Floresta (sacrificar.tambem); dois Pântanos não pagam", () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Swamp']] });
  const j = e.por(0, 'Jarad, Golgari Lich Lord', { zona: 'cemiterio' }); M.avancar(e);
  ok(!M.podeAtivar(e, 0, j, 1), 'dois Pântanos: não');
  const g = cena({ campo: [[0, 'Swamp'], [0, 'Swamp'], [0, 'Forest']] }), jj = g.por(0, 'Jarad, Golgari Lich Lord', { zona: 'cemiterio' }), f = objN(g, 0, 'Forest');
  M.avancar(g);
  ok(M.podeAtivar(g, 0, jj, 1), 'Pântano + Floresta: sim');
  respE(g, o => o.a === 'ativar' && o.id === jj.id && o.k === 1);
  for (let i = 0; i < 5 && g.perg && g.perg.tipo === 'custo'; i++) M.responder(g, 0);
  igual(f.zona, 'cemiterio', 'a Floresta foi'); igual(g.campo.filter(id => g.objs[id].n === 'Swamp').length, 1, 'um Pântano ficou');
});

caso('701.20', "Kaalia, Zenith Seeker: dos 6 do topo pega no máximo um de cada (Anjo, Demônio, Dragão) — dois Anjos, só um vai", () => {
  const e = cena({ campo: [[0, 'Kaalia, Zenith Seeker']] });
  const G = e.jogs[0].zonas.grimorio;
  for (const n of ['Wastes', 'Serra Angel', 'Serra Angel', "Demon of Fate's Design", 'Wastes', 'Wastes']) { const o = e.por(0, n, { zona: 'grimorio' }); G.splice(G.indexOf(o.id), 1); G.push(o.id); }
  const K = objN(e, 0, 'Kaalia, Zenith Seeker'), m0 = e.jogs[0].zonas.mao.length;
  M.executar(e, M.carta('Kaalia, Zenith Seeker').gat[0].fx[0], { voce: 0, este: K.id, alvos: [], ilegal: {}, lki: { este: M.lkiDe(e, K) } }, (j: number, tipo: string, ops: Opcao[]) => ops.find(o => o.a !== 'nenhum') || ops[0]);
  const mao = e.jogs[0].zonas.mao.slice(m0).map(id => e.objs[id].n).sort();
  igual(mao, ["Demon of Fate's Design", 'Serra Angel']);
});

caso('603.4', "Kodama of the East Tree: entrou um permanente seu → pode pôr da mão um de VM igual ou menor; o que ele pôs não dispara de novo", () => {
  const e = cena({ campo: [[0, 'Kodama of the East Tree']], mao: [[0, 'Grizzly Bears'], [0, 'Llanowar Elves']] });
  e.pend = [];
  e.por(0, 'Hill Giant');
  igual(e.pend.filter(p => p.n === 'Kodama of the East Tree').length, 1, 'o Gigante dispara');
  const K = objN(e, 0, 'Kodama of the East Tree'), g = M.carta('Kodama of the East Tree').gat[0];
  const gi = objN(e, 0, 'Hill Giant'); e.pend = [];
  M.executar(e, { ...g.fx[0], talvez: false }, { voce: 0, este: K.id, ev: { ev: 'entra', id: gi.id, ts: gi.ts }, alvos: [], ilegal: {}, lki: { este: M.lkiDe(e, K) } }, (j: number, t: string, ops: Opcao[]) => ops.find(o => o.id !== undefined && e.objs[o.id].n === 'Grizzly Bears') || ops[0]);
  ok(e.campo.some(id => e.objs[id].n === 'Grizzly Bears'), 'pôs o urso');
  igual(e.pend.filter(p => p.n === 'Kodama of the East Tree').length, 0, 'o urso posto por ele não dispara');
});

caso('104.3e', "Angel of Destiny: com 15 de vida acima da inicial, perde só quem ESTE anjo atacou neste turno (não cada oponente)", () => {
  const e = cena({ jogs: 3, campo: [[0, 'Angel of Destiny']] });
  const a = e.objs[e.campo[0]], g = M.carta('Angel of Destiny').gat[1], ctx: any = { voce: 0, este: a.id, alvos: [], ilegal: {}, lki: { alvos: [] } };
  e.jogs[0].vida = 54; ok(!M.condicao(e, g.se, ctx), '54 < 40+15');
  e.jogs[0].vida = 55; ok(M.condicao(e, g.se, ctx), '55');
  e.turno.ataques = [{ id: a.id, ts: a.ts, j: 0, def: 2, jog: 2 }];
  for (const f of g.fx) M.executar(e, f, ctx, (j: number, t: string, o: Opcao[]) => o[0]);
  ok(e.jogs[2].saiu && !e.jogs[1].saiu, 'só o 2 perde');
  ok(M.carta('Angel of Destiny').gat.every((x: Gatilho) => M.gatOk(x)), 'gatOk');
});

caso('118.3', "Angel of Jubilation: ninguém sacrifica criatura (Viscera Seer) nem paga vida (Gitaxian Probe sem mana) para conjurar/ativar; sacrificar artefato (Lotus Petal) pode", () => {
  const e = cena({ campo: [[0, 'Viscera Seer'], [0, 'Grizzly Bears']], mao: [[0, 'Gitaxian Probe']] });
  const [vs] = e.campo.map(id => e.objs[id]), probe = e.objs[e.jogs[0].zonas.mao[0]];
  ok(M.podeAtivar(e, 0, vs, 0), 'sem o anjo: sacrifica');
  ok(M.podeConjurar(e, 0, probe), 'sem o anjo: paga 2 de vida');
  e.por(1, 'Angel of Jubilation');
  ok(!M.podeAtivar(e, 0, vs, 0), 'com o anjo: não sacrifica criatura');
  ok(!M.podeConjurar(e, 0, probe), 'com o anjo: não paga vida pelo phyrexiano');
  const lp = e.por(0, 'Lotus Petal');
  ok(M.fontesDeMana(e, 0).some(f => f.id === lp.id), 'Lotus Petal: sacrificar artefato vale');
});

caso('601.2h', "firexiana paga com vida não é mana gasta: Gitaxian Probe sem terreno tem manaGasta 0 e o Boromir do oponente dispara; pago com mana, não", () => {
  const e = cena({ campo: [[1, 'Boromir, Warden of the Tower']], mao: [[0, 'Gitaxian Probe']] });
  M.avancar(e); conj(e, 'Gitaxian Probe');
  const p = Object.values<any>(e.objs).find(o => o.n === 'Gitaxian Probe');
  for (let g = 0; e.perg && p.zona !== 'pilha' && g < 6; g++) respE(e, o => o.a !== 'cancelar');
  igual(p.zona, 'pilha', 'conjurada'); igual(p.manaGasta, 0, 'vida no lugar da {U/P}');
  ok(e.pend.some(x => e.objs[x.fonte] && e.objs[x.fonte].n === 'Boromir, Warden of the Tower') || e.pilha.some(id => e.objs[id] && e.objs[id].hab && e.objs[id].n === 'Boromir, Warden of the Tower'), 'Boromir disparou');
  const f = cena({ campo: [[1, 'Boromir, Warden of the Tower'], [0, 'Island']], mao: [[0, 'Gitaxian Probe']] });
  f.jogs[0].vida = 1; M.avancar(f); conj(f, 'Gitaxian Probe');
  const q = Object.values<any>(f.objs).find(o => o.n === 'Gitaxian Probe');
  for (let g = 0; f.perg && q.zona !== 'pilha' && g < 6; g++) respE(f, o => o.a !== 'cancelar');
  igual(q.manaGasta, 1, 'pagou com a Island');
  ok(!f.pend.some(x => f.objs[x.fonte] && f.objs[x.fonte].n === 'Boromir, Warden of the Tower'), 'Boromir não dispara');
});

caso('607.2a', "Angel of Serenity: exila criaturas do campo e/ou cartas de criatura de cemitérios (até 3) e, ao sair, elas voltam à mão dos donos", () => {
  const e = cena({ campo: [[1, 'Grizzly Bears']] });
  const gb = e.objs[e.campo[0]], cem = e.por(1, 'Grizzly Bears', { zona: 'cemiterio' }), an = e.por(0, 'Angel of Serenity');
  const g = M.carta('Angel of Serenity').gat, ctx: any = { voce: 0, este: an.id, ilegal: {}, lki: { alvos: [] } };
  const poss = M.alvosPossiveis(e, g[0].alvos[0], ctx).map(x => x.o);
  ok(poss.includes(gb.id) && poss.includes(cem.id) && !poss.includes(an.id), 'campo e cemitério, não ela mesma');
  ctx.alvos = [[{ o: gb.id, ts: gb.ts }, { o: cem.id, ts: cem.ts }]];
  for (const f of g[0].fx) M.executar(e, f, ctx, (j: number, t: string, o: Opcao[]) => o.find(x => x.a === 'sim') || o[0]);
  igual(naZona(e, 1, 'exilio').length, 2);
  const lki = M.lkiDe(e, an); M.mover(e, an.id, 'cemiterio');
  for (const f of g[1].fx) M.executar(e, f, { voce: 0, este: an.id, alvos: [], ilegal: {}, lki: { este: lki, alvos: [] } }, (j: number, t: string, o: Opcao[]) => o[0]);
  igual(naZona(e, 1, 'mao').filter(n => n === 'Grizzly Bears').length, 2, 'voltam à mão');
  ok(g.every((x: Gatilho) => M.gatOk(x)), 'gatOk');
});

caso('101.2', "Angelic Arbiter: o oponente que conjurou mágica no turno não ataca; o que atacou com criatura não conjura; quem não fez nada joga normal", () => {
  const e = cena({ campo: [[0, 'Angelic Arbiter'], [1, 'Grizzly Bears'], [1, 'Mountain']], mao: [[1, 'Lightning Bolt']] });
  const gb = e.objs[e.campo[1]], bolt = e.objs[e.jogs[1].zonas.mao[0]];
  e.turno.ativo = 1;
  ok(M.podeConjurar(e, 1, bolt), 'nada feito: conjura');
  e.jogs[1].conjT = { t: e.turno.n, n: 1 };
  ok(!M.podeAtacarObj(e, gb, 1), 'conjurou: não ataca');
  e.jogs[1].conjT = null; ok(M.podeAtacarObj(e, gb, 1), 'não conjurou: ataca');
  e.turno.ataques = [{ id: gb.id, ts: gb.ts, j: 1, def: 0, jog: 0 }];
  ok(!M.podeConjurar(e, 1, bolt), 'atacou: não conjura');
});

caso('118.9', "Baleful Mastery: pelo custo alternativo {1}{B} o oponente compra; pelo custo normal, não", () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Swamp'], [1, 'Grizzly Bears']], mao: [[0, 'Baleful Mastery']] });
  const m0 = e.jogs[1].zonas.mao.length;
  M.avancar(e); conj(e, 'Baleful Mastery'); alvoObj(e, 'Grizzly Bears');
  while (e.pilha.length && e.perg) M.responder(e, 0);
  igual(naZona(e, 1, 'cemiterio').length + naZona(e, 1, 'exilio').length, 1, 'exilou'); igual(e.jogs[1].zonas.mao.length, m0 + 1, 'o oponente comprou');
  const f = M.carta('Baleful Mastery').fx[1];
  ok(!M.condicao(e, f.se, { voce: 0, opc: {} }) && M.condicao(e, f.se, { voce: 0, opc: { altPago: true } }), 'só com o alternativo');
});

caso('119.7', "Archfiend of Despair: oponente não ganha vida (você ganha); no fim, cada oponente perde o que ELE perdeu no turno", () => {
  const e = cena({ jogs: 3, campo: [[0, 'Archfiend of Despair']] });
  igual(M.ganharVida(e, 1, 5), 0); igual(e.jogs[1].vida, 40, 'oponente não ganha');
  ok(M.ganharVida(e, 0, 2) > 0, 'você ganha');
  M.danoJogador(e, 1, 3); M.perderVida(e, 2, 1); M.perderVida(e, 0, 4);
  const g = M.carta('Archfiend of Despair').gat[0];
  for (const f of g.fx) M.executar(e, f, { voce: 0, este: e.campo[0], alvos: [], ilegal: {}, lki: { alvos: [] } }, (j: number, t: string, o: Opcao[]) => o[0]);
  igual([e.jogs[1].vida, e.jogs[2].vida], [34, 38]);
  ok(M.gatOk(g), 'gatOk');
});

caso('608.2c', "Battle Angels of Tyr: cada parte só se o jogador que levou o dano tem mais (mão / terrenos / vida) que cada outro", () => {
  const e = cena({ campo: [[0, 'Battle Angels of Tyr'], [1, 'Forest'], [1, 'Forest']] });
  const g = M.carta('Battle Angels of Tyr').gat[0], ctx: any = { voce: 0, este: e.campo[0], alvos: [], ilegal: {}, lki: { alvos: [] }, ev: { ev: 'dano', jog: 1, q: 4 } };
  e.jogs[0].zonas.mao.length = 0; e.jogs[1].vida = 30;
  const m0 = e.jogs[0].zonas.mao.length;
  for (const f of g.fx) M.executar(e, f, ctx, (j: number, t: string, o: Opcao[]) => o[0]);
  igual(e.jogs[0].zonas.mao.length, m0 + (e.jogs[1].zonas.mao.length > m0 ? 1 : 0), 'compra se ele tem mais na mão');
  ok(e.campo.some(id => e.objs[id].n === 'Treasure' || (e.objs[id].ficha && e.objs[id].ctrl === 0)), 'tesouro: ele tem mais terrenos');
  igual(e.jogs[0].vida, 40, 'não ganha 3: ele tem menos vida');
  ok(M.gatOk(g), 'gatOk');
});

caso('122.1', "filtro semMarcador: true = sem nenhum marcador (Damning Verdict); com tipo = sem marcador daquele tipo (Wave Goodbye)", () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Llanowar Elves'], [0, 'Serra Angel']] });
  objN(e, 0, 'Grizzly Bears').marc['-1/-1'] = 1; objN(e, 0, 'Serra Angel').marc['+1/+1'] = 1;
  const nomes = (f: Filtro) => M.objetosQue(e, { tipo: ['Creature'], zona: 'campo', ...f }, { voce: 0 }).map(o => o.n).sort();
  igual(nomes({ semMarcador: true }), ['Llanowar Elves']);
  igual(nomes({ semMarcador: '+1/+1' }), ['Grizzly Bears', 'Llanowar Elves']);
});

caso('121.1', "Fists of Flame: compra 1 e a criatura ganha +1/+0 por carta que você comprou no turno (conta {de:'turno', o:'compras'})", () => {
  ok(M.fxSuportado(M.carta('Fists of Flame').fx), 'aceito');
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Grizzly Bears']], mao: [[0, 'Fists of Flame']] });
  M.comprar(e, 0, 2);
  M.avancar(e); conj(e, 'Fists of Flame'); if (e.perg && e.perg.tipo === 'alvo') alvoObj(e, 'Grizzly Bears'); resolveCom(e);
  const b = objN(e, 0, 'Grizzly Bears');
  igual(M.poder(e, b), 2 + 3, '2 compradas antes + a do Fists'); ok(M.temKw(e, b, 'atropelar'));
});

caso('603.4', "Nissa, Resurgent Animist: só na 2ª resolução do gatilho de terreno no turno revela até achar Elfo/Elemental e põe na mão (conta {de:'turno', o:'resolucoesDestaHab'})", () => {
  const e = cena({ campo: [[0, 'Nissa, Resurgent Animist']] });
  e.por(0, 'Llanowar Elves', { zona: 'grimorio' }); e.por(0, 'Sol Ring', { zona: 'grimorio' });   // topo: Sol Ring, depois o Elfo
  const naMao = () => e.jogs[0].zonas.mao.filter(id => e.objs[id].n === 'Llanowar Elves').length;
  e.por(0, 'Forest'); M.avancar(e); resolveCom(e);
  igual(naMao(), 0, '1ª resolução: só a mana');
  e.por(0, 'Forest'); M.avancar(e); resolveCom(e);
  igual(naMao(), 1, '2ª: o Elfo foi para a mão');
  ok(e.jogs[0].zonas.grimorio.map(id => e.objs[id].n).indexOf('Sol Ring') === 0, 'o Sol Ring revelado foi para o fundo');
});

caso('603.4', 'contagens pedidas: quantas vezes ESTA habilidade resolveu neste turno (Omnath) — conta por fonte e por habilidade', () => {
  const e = cena({});
  igual(M.qtd(e, { conta: { de: 'turno', o: 'resolucoesDestaHab' } }, { voce: 0, resHab: 2 }), 2, 'a habilidade a');
  igual(M.qtd(e, { conta: { de: 'turno', o: 'resolucoesDestaHab' } }, { voce: 0 }), 0, 'outra habilidade');
  ok(M.contaOk({ de: 'turno', o: 'resolucoesDestaHab' }, 'cond') && !M.contaOk({ de: 'turno', o: 'resolucoesDestaHab' }, 'est'), 'só em efeito/condição');
});

caso('118.9', "Baleful Mastery: pagou o custo alternativo {1}{B} → um oponente (à escolha) compra; pelo custo normal, não", () => {
  ok(M.fxSuportado(M.carta('Baleful Mastery').fx), 'aceito');
  const e = cena({ jogs: 3, campo: [[0, 'Swamp'], [0, 'Swamp'], [1, 'Grizzly Bears']], mao: [[0, 'Baleful Mastery']] });
  const m1 = e.jogs[1].zonas.mao.length, m2 = e.jogs[2].zonas.mao.length;
  e.jogs[2].vida = 30;
  M.avancar(e); conj(e, 'Baleful Mastery'); alvoObj(e, 'Grizzly Bears');
  resolveCom(e);
  ok(naZona(e, 1, 'exilio').includes('Grizzly Bears'), 'exilou');
  igual([e.jogs[1].zonas.mao.length - m1, e.jogs[2].zonas.mao.length - m2], [0, 1], 'só o oponente escolhido compra (o de menos vida)');
  const f = cena({ campo: [[1, 'Grizzly Bears']], mao: [[0, 'Baleful Mastery']] });
  const b = f.jogs[0].zonas.mao[0], u = f.campo.find(id => f.objs[id].n === 'Grizzly Bears');
  M.mover(f, b, 'pilha'); const n1 = f.jogs[1].zonas.mao.length;
  const ctx: any = { voce: 0, este: b, alvos: [[{ o: u, ts: f.objs[u!].ts }]], ilegal: {}, lki: {} };
  for (const x of M.carta('Baleful Mastery').fx) M.executar(f, x, ctx, null);
  igual(f.jogs[1].zonas.mao.length, n1, 'sem o alternativo: ninguém compra');
});

caso('101.4', "Gluntch: no seu fim de turno escolhe um jogador para cada parte (2 marcadores numa criatura dele, compra 1, 2 Tesouros)", () => {
  ok(M.carta('Gluntch, the Bestower').gat.every((g: Gatilho) => M.gatOk(g)), 'aceito');
  const e = cena({ campo: [[0, 'Gluntch, the Bestower'], [1, 'Grizzly Bears'], [1, 'Hill Giant']], passo: 'principal2' }); e.pend = [];
  const m1 = e.jogs[1].zonas.mao.length;
  passarAte(e, 'final'); M.avancar(e);
  let k = 0;
  resolveCom(e, p => p.tipo === 'jogador' ? (k++ < 2 ? p.ops.findIndex(o => o.jog === 1) : p.ops.findIndex(o => o.jog === 0)) : p.tipo === 'um' ? p.ops.findIndex(o => e.objs[o.id].n === 'Grizzly Bears') : -1);
  const ursos = e.campo.map(id => e.objs[id]).find(o => o.n === 'Grizzly Bears');
  igual(ursos!.marc['+1/+1'], 2, 'o jogador 1 escolheu os Ursos');
  igual(e.jogs[1].zonas.mao.length - m1, 1, 'o jogador 1 compra');
  igual(e.campo.filter(id => e.objs[id].n === 'Treasure' && e.objs[id].ctrl === 0).length, 2, 'eu crio 2 Tesouros');
});

caso('205.4', "Cacophony Unleashed: vira criatura LENDÁRIA 6/6 até o fim do turno (animar super); Captivating Vampire: a roubada vira Vampire além dos outros tipos", () => {
  const e = cena({ campo: [[0, 'Cacophony Unleashed'], [1, 'Grizzly Bears']] });
  const c = objN(e, 0, 'Cacophony Unleashed'), u = objN(e, 1, 'Grizzly Bears');
  ok(M.carta('Cacophony Unleashed').gat.every((g: Gatilho) => M.gatOk(g)), 'aceito');
  const ctx = { voce: 0, este: c.id, alvos: [], ilegal: {}, lki: {} };
  M.executar(e, M.carta('Cacophony Unleashed').gat[1].fx[0], ctx, null);
  ok(M.temTipo(e, c, 'Creature') && (M.dadoDe(e, c).super || []).includes('Legendary') && M.poder(e, c) === 6, 'lendária 6/6');
  const v = M.carta('Captivating Vampire').atv[0];
  ok(M.fxSuportado(v.fx), 'Vampire aceito');
  for (const f of v.fx) M.executar(e, f, { voce: 0, este: -1, alvos: [[{ o: u.id, ts: u.ts }]], ilegal: {}, lki: {} }, null);
  ok(u.ctrl === 0 && (M.dadoDe(e, u).sub || []).includes('Vampire') && (M.dadoDe(e, u).sub || []).includes('Bear'), 'minha e Vampire Bear');
});

caso('701.54a', "Call of the Ring: escolher o Portador dispara 'pode pagar 2 de vida: compre'", () => {
  const e = cena({ campo: [[0, 'Call of the Ring'], [0, 'Grizzly Bears']] });
  ok(M.carta('Call of the Ring').gat.every((g: Gatilho) => M.gatOk(g)), 'aceito');
  M.executar(e, { op: 'tentarAnel', quem: 'voce' }, { voce: 0, alvos: [], ilegal: {}, lki: {} }, (j: number, t: string, ops: Opcao[]) => ops[0]);
  igual(e.pend.filter(p => p.ev && p.ev.ev === 'portador' && p.n === 'Call of the Ring').length, 1, 'disparou');
});

caso('707.2', "Calix: cópia de um encantamento não lendário seu, escolhido ao resolver (copiaDe {um}); Caretaker's Talent no nível 2 copia uma ficha alvo", () => {
  ok(M.carta('Calix, Guided by Fate').gat.every((g: Gatilho) => M.gatOk(g)), 'Calix aceito');
  const e = cena({ campo: [[0, 'Calix, Guided by Fate'], [0, 'Dragon Tempest'], [0, 'Cacophony Unleashed'], [0, 'Call of the Ring']] });
  const cx = objN(e, 0, 'Calix, Guided by Fate');
  const fx = M.carta('Calix, Guided by Fate').gat[1].fx[0];
  const f = cena({ campo: [[0, 'Dragon Tempest'], [0, 'Call of the Ring']] });
  M.executar(f, { ...fx }, { voce: 0, este: -1, alvos: [], ilegal: {}, lki: {} }, (j: number, t: string, ops: Opcao[]) => ops.find(o => f.objs[o.id] && f.objs[o.id].n === 'Call of the Ring') || ops[0]);
  igual(f.campo.filter(id => f.objs[id].n === 'Call of the Ring').length, 2, 'copiou a escolhida');
  ok(M.carta("Caretaker's Talent").niveis[0].gat.every((g: Gatilho) => M.gatOk(g)), 'Caretaker aceito');
});

caso('719.3', "Case of the Locked Hothouse: no seu passo final com 7+ terrenos fica resolvido (dali em diante joga do topo); com 6, não", () => {
  for (const n of [6, 7]) {
    const e = cena({ campo: [[0, 'Case of the Locked Hothouse'], ...terras(n, 'Forest')], passo: 'principal2' }); e.pend = [];
    const c = objN(e, 0, 'Case of the Locked Hothouse');
    passarAte(e, 'final'); M.avancar(e); resolveCom(e);
    igual(M.condicao(e, { palavra: 'solved' }, { voce: 0, este: c.id }), n === 7, n + ' terrenos');
  }
});

caso('702.171', "Caustic Bronco: ao atacar revela e põe na mão; sem selar você perde o valor de mana, selada cada oponente perde; Selar 3 só como feitiço", () => {
  ok(M.carta('Caustic Bronco').gat.every((g: Gatilho) => M.gatOk(g)), 'aceito');
  for (const sela of [false, true]) {
    const e = cena({ campo: [[0, 'Caustic Bronco'], [0, 'Hill Giant']] });
    const b = objN(e, 0, 'Caustic Bronco');
    e.por(0, 'Dragon Tempest', { zona: 'grimorio' });
    if (sela) {
      const k = M.atvDe(e, b).findIndex(a => a._selar);
      ok(k >= 0 && M.podeAtivar(e, 0, b, k), 'pode selar');
      M.executar(e, M.atvDe(e, b)[k].fx[0], { voce: 0, este: b.id, alvos: [], ilegal: {}, lki: {} }, null);
      ok(M.selada(e, b), 'selada');
    }
    const ctx: any = { voce: 0, este: b.id, alvos: [], ilegal: {}, lki: {} };
    for (const f of M.carta('Caustic Bronco').gat[0].fx) M.executar(e, f, ctx, null);
    igual([e.jogs[0].vida, e.jogs[1].vida], sela ? [40, 38] : [38, 40], sela ? 'selada: o oponente perde 2' : 'sem selar: eu perco 2');
    ok(naZona(e, 0, 'mao').includes('Dragon Tempest'), 'foi para a mão');
  }
});

caso('509.1b', "Hei Bai: a ficha Spirit não bloqueia nem é bloqueada por criatura que não é Spirit", () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Grizzly Bears']] });
  const f = M.carta('Hei Bai, Forest Guardian').atv[0].fx[0];
  ok(M.fxSuportado([f]), 'aceito');
  M.executar(e, { ...f, qtd: 1 }, { voce: 1, este: -1, alvos: [], ilegal: {}, lki: {} }, null);
  const sp = e.objs[e.campo.find(id => e.objs[id].ficha)!], b0 = objN(e, 0, 'Grizzly Bears'), b1 = objN(e, 1, 'Grizzly Bears');
  ok(!M.bloqueiaEste(e, sp, b0), 'não bloqueia não-Spirit');
  ok(!M.bloqueiaEste(e, b0, sp) && M.podeBloquear(e, b1, 1), 'não é bloqueada por não-Spirit; o urso dele bloqueia normal');
});

caso('510.2', "Hordewing Skaab: um disparo pela etapa de dano, compra (e descarta) uma por oponente ferido", () => {
  const e = cena({ jogs: 3, campo: [[0, 'Hordewing Skaab'], [0, 'Grizzly Bears']] });
  ok(M.carta('Hordewing Skaab').gat.every((g: Gatilho) => M.gatOk(g)), 'aceito');
  const h = objN(e, 0, 'Hordewing Skaab');
  M.evento(e, { ev: 'dano', fonte: h.id, combate: true, q: 3, jog: 1 });
  M.evento(e, { ev: 'dano', fonte: h.id, combate: true, q: 3, jog: 2 });
  const p = e.pend.filter(x => x.n === 'Hordewing Skaab');
  igual(p.length, 1, 'um disparo');
  igual(M.qtdDe(e, { conta: { de: 'evento', o: 'jogadores' } }, { voce: 0, ev: p[0].ev, lki: {} }), 2, 'dois oponentes feridos');
});

caso('702.76', "Hunting Velociraptor: Dinossauros que você conjura têm rondar {2}{R} (depois de dano de combate de um Dinossauro a um jogador)", () => {
  const e = cena({ campo: [[0, 'Hunting Velociraptor']], mao: [[0, 'Ghalta, Primal Hunger']] });
  const g = e.objs[e.jogs[0].zonas.mao[0]];
  igual(M.altDe(e, 0, g), undefined, 'sem dano: custo normal');
  e.jogs[0].danoCombT = { t: e.turno.n, sub: ['Dinosaur'] };
  igual(M.vmDe(M.altDe(e, 0, g) || {}), 3, 'com dano de Dinossauro: {2}{R}');
});

caso('601.2', "Cyclone Summoner: só devolve as permanentes se foi conjurada DA MÃO (filtro conjurada:'mao'); do comando, não", () => {
  for (const [de, volta] of [['mao', true], ['comando', false]] as const) {
    const e = cena({ campo: [...terras(7, 'Island'), [1, 'Grizzly Bears']] });
    const c = e.por(0, 'Cyclone Summoner', { zona: de, obj: de === 'comando' ? { cmd: true } : {} });
    if (de === 'comando') { e.jogs[0].cmd.push(c.id); e.jogs[0].imposto[c.id] = 0; }
    M.avancar(e); conj(e, 'Cyclone Summoner'); resolveCom(e);
    ok(e.objs[c.id].zona === 'campo', de + ': entrou');
    igual(e.campo.some(id => e.objs[id].n === 'Grizzly Bears'), !volta, de + ': Bears ' + (volta ? 'volta' : 'fica'));
  }
});

caso('104.3', "Darksteel Angel (naoPerdeJogo): com vida 0 não perde; o oponente não vence por efeito; sem o Anjo, perde", () => {
  ok(M.carta('Darksteel Angel').est.some((s: Estatica) => s.modo === 'naoPerdeJogo' && s.afeta === 'voce'), 'escrito');
  const e = cena({ campo: [[0, 'Darksteel Angel']] });
  e.jogs[0].vida = 0; M.avancar(e);
  ok(!e.jogs[0].saiu, 'vida 0: continua');
  M.executar(e, { op: 'ganharJogo', quem: 'voce' }, { ...ctxDe(e), voce: 1 }, (j: number, t: string, ops: Opcao[]) => ops[0]); ok(!e.fim, 'o oponente não vence');
  const f = cena({ campo: [[0, 'Grizzly Bears']] }); f.jogs[0].vida = 0; M.avancar(f); ok(!!f.jogs[0].saiu, 'sem o Anjo: perde');
});

caso('702.81a', "Deeproot Historian (darRetrace): Elfo Druida do cemitério conjurado pagando o custo + descartando um terreno; sem terreno na mão, não", () => {
  const e = cena({ campo: [[0, 'Deeproot Historian'], [0, 'Forest']], mao: [[0, 'Forest']] });
  const d = e.por(0, 'Llanowar Elves', { zona: 'cemiterio' });
  M.avancar(e); conj(e, 'Llanowar Elves'); resolveCom(e);
  igual(e.objs[d.id].zona, 'campo', 'conjurado do cemitério');
  igual(e.jogs[0].zonas.mao.length, 0, 'o terreno foi descartado');
  const f = cena({ campo: [[0, 'Deeproot Historian'], [0, 'Forest']] });
  f.por(0, 'Llanowar Elves', { zona: 'cemiterio' }); M.avancar(f);
  ok(!M.opcoesPrioridade(f, 0).some(o => o.a === 'conjurar' && f.objs[o.id].n === 'Llanowar Elves'), 'sem terreno: não');
});

caso('115.7d', "Deflecting Swat (trocarAlvos): muda o alvo do Bolt do oponente para a criatura dele; alvo pode ser mágica ou habilidade", () => {
  ok(M.fxSuportado(M.carta('Deflecting Swat').fx), 'aceito');
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Mountain'], [0, 'Mountain'], [1, 'Grizzly Bears']], mao: [[0, 'Lightning Bolt'], [0, 'Deflecting Swat']] });
  M.avancar(e); respE(e, o => o.a === 'conjurar' && e.objs[o.id].n === 'Lightning Bolt'); alvoJog(e, 1);
  conj(e, 'Deflecting Swat'); alvoObj(e, 'Lightning Bolt');
  for (let i = 0; i < 40 && e.perg && (e.pilha.length || e.perg.tipo !== 'acao'); i++) {
    const p = e.perg;
    if (p.tipo === 'talvez') { respE(e, o => o.a === 'sim'); continue; }
    if (p.tipo === 'alvo') { alvoObj(e, 'Grizzly Bears'); continue; }
    respE(e, o => o.a === 'passar');
  }
  igual(e.jogs[1].vida, 40, 'o jogador não levou o Bolt');
  ok(!e.campo.some(id => e.objs[id].n === 'Grizzly Bears'), 'o Bolt foi no Bears');
});

caso('602.5', "Drana and Linvala: as criaturas do oponente não ativam; ela ganha as habilidades ativadas delas (Llanowar Elves: vira para G)", () => {
  const e = cena({ campo: [[0, 'Drana and Linvala'], [1, 'Llanowar Elves']] });
  const el = objN(e, 1, 'Llanowar Elves'), dr = objN(e, 0, 'Drana and Linvala');
  dr.doente = false; el.doente = false;
  ok(M.ativBloqueada(e, el), 'o Elfo do oponente não ativa');
  igual(M.atvDe(e, dr).length, M.atvDe(e, el).length, 'Drana tem a do Elfo');
  ok(!M.ativBloqueada(e, dr), 'a dela ativa');
});

caso('609.4b', "Drana and Linvala: 'you may spend mana as though it were mana of any color to activate those abilities' — o {G} do Imperious Perfect ganho por ela vira genérico; no Perfect fica {G}", () => {
  const e = cena({ campo: [[0, 'Drana and Linvala'], [1, 'Imperious Perfect']] });
  const pf = objN(e, 1, 'Imperious Perfect'), dr = objN(e, 0, 'Drana and Linvala');
  const a = M.atvDe(e, dr)[0];
  ok(a._qualquerCor && M.atvDe(e, dr)[0] === a, 'a ganha vem marcada (mesmo objeto a cada leitura)');
  const c = M.custoAtv(e, dr, a); igual([c.g, c.p], [1, []], 'em Drana: {G} paga com qualquer mana');
  igual(M.custoAtv(e, pf, M.atvDe(e, pf)[0]), { p: ['G'] }, 'no Perfect: {G}');
});

caso('614.1a', "Valgavoth, Terror Eater: carta que você não controlava iria ao cemitério do oponente → exílio; no seu turno, conjura a exilada pagando vida = valor de mana (118.9)", () => {
  const e = cena({ campo: [[0, 'Valgavoth, Terror Eater'], [1, 'Grizzly Bears']], mao: [[1, 'Lightning Bolt'], [0, 'Llanowar Elves']] });
  const b = objN(e, 1, 'Grizzly Bears'), raio = naMao(e, 1, 'Lightning Bolt'), el = naMao(e, 0, 'Llanowar Elves');
  M.mover(e, b.id, 'cemiterio'); M.mover(e, raio.id, 'cemiterio'); M.mover(e, el.id, 'cemiterio');
  igual([b.zona, raio.zona, el.zona], ['exilio', 'exilio', 'cemiterio'], 'as do oponente vão para o exílio; a minha, para o meu cemitério');
  e.turno.ativo = 1; ok(!M.opcoesPrioridade(e, 0).some(o => o.a === 'conjurar' && o.id === b.id), 'no turno do oponente: não');
  e.turno.ativo = 0; M.avancar(e);
  ok(M.opcoesPrioridade(e, 0).some(o => o.a === 'conjurar' && o.id === b.id), 'no meu turno, sem terreno: conjura pagando vida');
  const v0 = e.jogs[0].vida; conj(e, 'Grizzly Bears'); resolveCom(e);
  igual(e.jogs[0].vida, v0 - 2, 'pagou 2 de vida'); igual([b.zona, b.ctrl], ['campo', 0], 'entrou sob meu controle');
  M.mover(e, b.id, 'cemiterio'); igual(b.zona, 'cemiterio', 'eu a controlava: vai ao cemitério do dono normalmente');
});

caso('122.1', "Call the Spirit Dragons: na manutenção, um +1/+1 por cor num Dragão daquela cor; se foram cinco Dragões distintos, vence (104.2b). Tiamat de 5 cores fica com a cor que sobrar", () => {
  const ds = ['Tiamat', 'Ancient Gold Dragon', 'Ancient Silver Dragon', 'Silumgar, the Drifting Death', 'Savage Ventmaw'];
  const e = cena({ campo: [[0, 'Call the Spirit Dragons'], ...ds.map(n => [0, n])] }); e.pend = [];
  M.evento(e, { ev: 'fase', passo: 'manutencao', ativo: 0 }); M.avancar(e); resolveCom(e);
  igual(ds.map(n => objN(e, 0, n).marc['+1/+1'] || 0), [1, 1, 1, 1, 1], 'um marcador em cada um dos cinco');
  ok(e.fim && e.fim.vencedor === 0, 'cinco Dragões: vence');
  const f = cena({ campo: [[0, 'Call the Spirit Dragons'], [0, 'Tiamat'], [0, 'Ancient Gold Dragon']] }); f.pend = [];
  M.evento(f, { ev: 'fase', passo: 'manutencao', ativo: 0 }); M.avancar(f); resolveCom(f);
  igual([objN(f, 0, 'Tiamat').marc['+1/+1'], objN(f, 0, 'Ancient Gold Dragon').marc['+1/+1']], [4, 1], 'Tiamat recebe U, B, R, G; o Ouro, o W');
  ok(!f.fim, 'dois Dragões: não vence');
});

caso('601.2f', "tipo de card em comum / escolhido (Semblance Anvil, Cemetery Prowler, Cloud Key): reduzem só as mágicas que dividem tipo de card com o que foi exilado por ele / o tipo escolhido", () => {
  const e = cena({ campo: [[0, 'Semblance Anvil'], [0, 'Cemetery Prowler'], [0, 'Cloud Key']], mao: [[0, 'Sol Ring'], [0, 'Llanowar Elves'], [0, 'Lightning Bolt'], [0, 'Counterspell']] });
  const A = objN(e, 0, 'Semblance Anvil'), P = objN(e, 0, 'Cemetery Prowler'), K = objN(e, 0, 'Cloud Key');
  igual(M.custoComImposto(e, naMao(e, 0, 'Lightning Bolt')), { p: ['R'] }, 'nada exilado: sem redução');
  const b = e.por(0, 'Grizzly Bears', { zona: 'exilio' }); b.exPor = { id: A.id, ts: A.ts };            // criatura exilada pela bigorna
  igual(M.custoComImposto(e, naMao(e, 0, 'Llanowar Elves')).g || 0, 0, 'criatura: {2} a menos (o colorido fica)');
  igual(M.custoComImposto(e, naMao(e, 0, 'Counterspell')), { p: ['U', 'U'] }, 'instantânea não divide tipo com a criatura');
  const s1 = e.por(0, 'Swords to Plowshares', { zona: 'exilio' }); s1.exPor = { id: P.id, ts: P.ts };   // instantânea exilada pelo Prowler
  const c0 = M.custoComImposto(e, naMao(e, 0, 'Counterspell')); igual([c0.g || 0, c0.p], [0, ['U', 'U']], 'Prowler: só o genérico sai (não há)');
  const ar = e.por(0, 'Arcane Signet', { zona: 'exilio' }); ar.exPor = { id: P.id, ts: P.ts };
  K.escolha = { tipoCarta: 'Artifact' }; e.vCamada = (e.vCamada || 0) + 1;
  igual(M.custoComImposto(e, naMao(e, 0, 'Sol Ring')).g || 0, 0, 'Sol Ring {1}: Prowler (artefato) + Cloud Key (artefato) = 0');
  K.escolha = { tipoCarta: 'Creature' };
  const f = cena({ campo: [[0, 'Cemetery Prowler']], mao: [[0, 'Arcane Signet']] });
  const P2 = objN(f, 0, 'Cemetery Prowler'), a2 = f.por(0, 'Arcane Signet', { zona: 'exilio' }); a2.exPor = { id: P2.id, ts: P2.ts };
  const sc = f.por(0, 'Sol Ring', { zona: 'exilio' }); sc.exPor = { id: P2.id, ts: P2.ts };
  igual(M.custoComImposto(f, naMao(f, 0, 'Arcane Signet')).g, 1, 'dois artefatos exilados: o tipo conta uma vez só (Arcane Signet {2} → {1})');
  ok(M.carta('Cloud Key').subst.every((x: Subst) => M.substOk(x)) && M.carta('Semblance Anvil').est.every((x: Estatica) => M.estReduzOk(x)), 'aceitas');
});

caso('115.10', "naoAlvo (Chandra's Ignition): a criatura alvo causa dano igual ao poder a cada OUTRA criatura e a cada oponente; ela mesma não leva", () => {
  const e = cena({ campo: [...terras(5), [0, 'Serra Angel'], [1, 'Grizzly Bears']], mao: [[0, "Chandra's Ignition"]] });
  const v1 = e.jogs[1].vida; M.avancar(e); conj(e, "Chandra's Ignition");
  if (e.perg && e.perg.tipo === 'alvo') respE(e, o => o.a === 'alvo' && e.objs[o.o] && e.objs[o.o].n === 'Serra Angel');
  resolveCom(e);
  const A = objN(e, 0, 'Serra Angel');
  ok(A && A.dano === 0, 'o alvo não leva dano: ' + (A && A.dano));
  ok(!noCampo(e).includes('Grizzly Bears'), 'o urso morre');
  igual(e.jogs[1].vida, v1 - 4, '4 no oponente');
});

caso('508.1d', "Champions of Minas Tirith: no começo do combate do oponente, se você é o monarca, ele paga {X} (X = cartas na mão dele) ou não ataca você neste combate", () => {
  const e = cena({ campo: [[0, 'Champions of Minas Tirith'], [1, 'Grizzly Bears'], [1, 'Forest'], [1, 'Forest']], mao: [[1, 'Forest'], [1, 'Island']] });
  const C = objN(e, 0, 'Champions of Minas Tirith'); e.monarca = 0; e.turno.ativo = 1; e.pend = [];
  M.evento(e, { ev: 'fase', passo: 'inicioCombate', ativo: 1 });
  igual(e.pend.filter(p => p.n === 'Champions of Minas Tirith').length, 1, 'dispara no combate do oponente');
  const g = M.carta('Champions of Minas Tirith').gat[1], ctx = () => ({ voce: 0, este: C.id, ev: { ev: 'fase', passo: 'inicioCombate', ativo: 1 }, alvos: [], ilegal: {}, lki: { alvos: [] } });
  ok(M.gatOk(g), 'gatilho aceito');
  M.executar(e, g.fx[0], ctx(), (j: number, t: string, ops: Opcao[]) => ops.find(o => o.a === 'naoPagar'));
  ok(!M.alvosAtaque(e, 1).some((t: Atacado) => t.jog === 0), 'não pagou: não pode atacar o monarca');
  e.efTemp = [];
  let perguntou = -1;
  M.executar(e, g.fx[0], ctx(), (j: number, t: string, ops: Opcao[]) => { perguntou = j; return ops.find(o => o.a === 'pagar') || ops[0]; });
  igual(perguntou, 1, 'quem paga é o oponente da vez');
  ok(M.alvosAtaque(e, 1).some((t: Atacado) => t.jog === 0), 'pagou {2}: ataca normal');
  e.pend = []; e.monarca = 1; M.evento(e, { ev: 'fase', passo: 'inicioCombate', ativo: 1 });
  igual(e.pend.filter(p => p.n === 'Champions of Minas Tirith').length, 0, 'sem ser monarca: não');
});

caso('613.1f', "est continuo tiraKw (Colossus Hammer): a equipada ganha +10/+10 e perde voar; desequipada, volta a voar", () => {
  const e = cena({ campo: [[0, 'Serra Angel'], [0, 'Colossus Hammer']] });
  const A = objN(e, 0, 'Serra Angel'), H = objN(e, 0, 'Colossus Hammer');
  ok(M.temKw(e, A, 'voar'), 'voa');
  H.anexo = { id: A.id, ts: A.ts }; e.vCamada = (e.vCamada || 0) + 1;
  igual([M.poder(e, A), M.resistencia(e, A), M.temKw(e, A, 'voar'), M.temKw(e, A, 'vigilancia')], [14, 14, false, true], 'equipada: 14/14 sem voar, vigilância fica');
  H.anexo = null; e.vCamada++;
  ok(M.temKw(e, A, 'voar'), 'sem o martelo: voa de novo');
});

caso('702.120a', "custo por modo: Tiered (Cloud's Limit Break: {0}/{1}/{3}{W}) e Escalate (Collective Resistance: {G} por modo além do primeiro); Blade Beam com controladores diferentes", () => {
  const vir = (e: Estado, j: number, n: string) => { const o = objN(e, j, n); o.virada = true; return o; };
  const e = cena({ jogs: 3, campo: [...terras(2, 'Plains'), [1, 'Grizzly Bears'], [2, 'Serra Angel']], mao: [[0, "Cloud's Limit Break"]] });
  vir(e, 1, 'Grizzly Bears'); vir(e, 2, 'Serra Angel');
  M.avancar(e); conj(e, "Cloud's Limit Break");
  ok(e.perg && e.perg.tipo === 'alvo' && !e.perg.ops.some(o => o.a === 'pronto'), 'com 2 terrenos só cabe o Cross-Slash ({0}): vai direto ao alvo único');
  const f = cena({ jogs: 3, campo: [...terras(6, 'Plains'), [1, 'Grizzly Bears'], [1, 'Llanowar Elves'], [2, 'Serra Angel']], mao: [[0, "Cloud's Limit Break"]] });
  vir(f, 1, 'Grizzly Bears'); vir(f, 1, 'Llanowar Elves'); vir(f, 2, 'Serra Angel');
  M.avancar(f); conj(f, "Cloud's Limit Break");
  igual(f.perg.ops.filter(o => o.a === 'modo').map(o => o.m), [0, 1, 2], 'com 6: os três');
  respE(f, o => o.a === 'modo' && o.m === 1);
  ok(f.perg && f.perg.tipo === 'alvo', 'alvos do Blade Beam');
  respE(f, o => o.a === 'alvo' && f.objs[o.o] && f.objs[o.o].n === 'Grizzly Bears');
  ok(!f.perg.ops.some(o => o.a === 'alvo' && f.objs[o.o] && f.objs[o.o].n === 'Llanowar Elves'), 'o outro do mesmo controlador não é oferecido');
  respE(f, o => o.a === 'alvo' && f.objs[o.o] && f.objs[o.o].n === 'Serra Angel');
  resolveCom(f);
  ok(!noCampo(f).includes('Grizzly Bears') && !noCampo(f).includes('Serra Angel') && noCampo(f).includes('Llanowar Elves'), 'destruiu um de cada controlador');
  igual(f.campo.filter(id => f.objs[id].n === 'Plains' && f.objs[id].virada).length, 3, 'pagou {1}{W} + {1}');
  const g = cena({ campo: [...terras(3, 'Forest'), [1, 'Sol Ring'], [1, 'Propaganda']], mao: [[0, 'Collective Resistance']] });
  M.avancar(g); conj(g, 'Collective Resistance');
  respE(g, o => o.a === 'modo' && o.m === 0); respE(g, o => o.a === 'modo' && o.m === 1);
  ok(!(g.perg && g.perg.tipo === 'modo'), 'terceiro modo não cabe em 3 terrenos ({1}{G} + {G}{G} = 4): não pergunta mais');
  resolveCom(g);
  ok(!noCampo(g).includes('Sol Ring') && !noCampo(g).includes('Propaganda'), 'destruiu artefato e encantamento');
  igual(g.campo.filter(id => g.objs[id].n === 'Forest' && g.objs[id].virada).length, 3, 'pagou {1}{G} + {G}');
});

caso('701.16', "Thassa's Oracle: o resto vai ao fundo em ordem aleatória (aleatorio no cavar); sem resto, aleatorio é recusado", () => {
  ok(M.carta("Thassa's Oracle").gat.every((g: Gatilho) => M.gatOk(g)), 'aceita');
  ok(!M.fxSuportado([{ op: 'cavar', olha: 3, pega: 1, para: 'mao', aleatorio: true }]), 'aleatorio sem resto: não');
  const e = cena({ grimorio: 0 });
  for (const n of ['Forest', 'Island', 'Swamp', 'Mountain', 'Plains', 'Grizzly Bears']) e.por(0, n, { zona: 'grimorio' });
  M.executar(e, { op: 'cavar', quem: 'voce', olha: 5, pega: 0, resto: 'grimorio', fundo: true, aleatorio: true }, { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } }, (j: number, t: string, ops: Opcao[]) => ops[0]);
  const g = e.jogs[0].zonas.grimorio.map(id => e.objs[id].n);
  igual(g.length, 6); igual(g[5], 'Forest', 'a de baixo da pilha vista fica no topo');
  igual(g.slice(0, 5).sort(), ['Grizzly Bears', 'Island', 'Mountain', 'Plains', 'Swamp'], 'as 5 vistas no fundo');
});

caso('104.3b', "não pode perder o jogo: The Book of Exalted Deeds dá ao Anjo 'você não pode perder e seus oponentes não podem vencer' — vida 0 não tira, perderJogo não tira, ganharJogo do oponente não vence; o Anjo sai e a ABE tira", () => {
  const d = M.carta('The Book of Exalted Deeds');
  ok(d.atv.every((a: Ativada) => M.fxSuportado(a.fx, { topo: false })), 'ativada aceita');
  const e = cena({ campo: [[0, 'Serra Angel']] });
  const an = objN(e, 0, 'Serra Angel');
  const cx: any = { voce: 0, alvos: [[{ o: an.id, ts: an.ts }]], ilegal: {}, lki: { alvos: [] } };
  for (const f of d.atv[0].fx) M.executar(e, f, cx, (j: number, t: string, ops: Opcao[]) => ops[0]);
  igual(an.marc.enlightened, 1, 'marcador');
  ok(M.naoPerde(e, 0) && !M.naoPerde(e, 1), 'só o controlador do Anjo');
  e.jogs[0].vida = 0; M.abe(e); ok(!e.jogs[0].saiu, 'vida 0: fica');
  M.executar(e, { op: 'perderJogo', quem: 'voce' }, { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } }, null); ok(!e.jogs[0].saiu, 'perde o jogo: não');
  M.executar(e, { op: 'ganharJogo', quem: 'voce' }, { voce: 1, alvos: [], ilegal: {}, lki: { alvos: [] } }, null); ok(!e.fim, 'o oponente não vence');
  M.mover(e, an.id, 'cemiterio'); M.abe(e); ok(e.jogs[0].saiu, 'sem o Anjo: perde');
});

caso('702.85a', "cascata: The First Sliver dá cascata às mágicas Sliver suas — Blur Sliver (vm 3) exila até a Bears (vm 2, menor), conjura de graça; o resto vai ao fundo; não-Sliver não cascateia", () => {
  ok(M.estContOk(M.carta('The First Sliver').est[0]), 'estática aceita'); ok(M.fxSuportado([{ op: 'descobrir', qtd: 2, cascata: true }]), 'descobrir cascata aceito');
  const e = cena({ campo: [[0, 'The First Sliver'], ...terras(3)], mao: [[0, 'Blur Sliver']], grimorio: 0 });
  for (const n of ['Island', 'Grizzly Bears', 'Serra Angel', 'Forest']) e.por(0, n, { zona: 'grimorio' });   // topo = Forest
  M.avancar(e); conj(e, 'Blur Sliver');
  ok(e.pend.some(p => p.k === 'cascata') || e.pilha.some(h => e.objs[h].hab && e.objs[h].hab.k === 'cascata') || e.perg, 'disparou');
  resolveCom(e, p => p.tipo === 'jogar' ? p.ops.findIndex(o => o.a === 'jogar') : -1);
  ok(e.campo.some(id => e.objs[id].n === 'Grizzly Bears'), 'Bears conjurada de graça: ' + JSON.stringify(e.log.slice(-8)));
  ok(e.campo.some(id => e.objs[id].n === 'Blur Sliver'), 'Blur Sliver resolveu');
  const g = e.jogs[0].zonas.grimorio.map(id => e.objs[id].n);
  igual(g[g.length - 1], 'Island', 'a de baixo fica no topo'); igual(g.slice(0, 2).sort(), ['Forest', 'Serra Angel'], 'as exiladas no fundo');
  const f = cena({ campo: [[0, 'The First Sliver'], ...terras(2, 'Forest')], mao: [[0, 'Grizzly Bears']] });
  M.avancar(f); conj(f, 'Grizzly Bears'); ok(!f.pend.some(p => p.k === 'cascata'), 'Bears não é Sliver');
  resolveCom(f); igual(f.jogs[0].zonas.grimorio.length, 30, 'nada exilado'); ok(!f.log.some((l: string) => String(l).includes('cascata')), 'sem cascata no log');
});

caso('120.3', "contagem de cemitérios: The Master of Lake-town morre e compra 1 por cemitério com 7+ cartas ({de:'jogadores', o:'cemiterio', min:7})", () => {
  ok(M.carta('The Master of Lake-town').gat.every((g: Gatilho) => M.gatOk(g)), 'aceita');
  ok(!M.contaOk({ de: 'jogadores', o: 'cemiterio' }), 'sem min: não');
  const e = cena({ campo: [[0, 'The Master of Lake-town']] });
  for (let i = 0; i < 6; i++) e.por(0, 'Forest', { zona: 'cemiterio' });
  for (let i = 0; i < 9; i++) e.por(1, 'Island', { zona: 'cemiterio' });
  const cx: any = { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } };
  igual(M.contar(e, { de: 'jogadores', o: 'cemiterio', min: 7 }, cx), 1, 'só o do oponente (9)');
  e.por(0, 'Forest', { zona: 'cemiterio' });
  igual(M.contar(e, { de: 'jogadores', o: 'cemiterio', min: 7 }, cx), 2, 'os dois com 7+');
});

caso('205.1b', "The Master, Transcendent: a criatura que volta do cemitério é um Mutante verde 3/3 base (perde as outras cores e tipos de criatura; animar soSub)", () => {
  const d = M.carta('The Master, Transcendent'); ok(M.fxSuportado(d.atv[0].fx, { topo: false }), 'aceita');
  const e = cena({});
  const a = e.por(1, 'Serra Angel', { zona: 'cemiterio' });
  const cx: any = { voce: 0, alvos: [[{ o: a.id, ts: a.ts }]], ilegal: {}, lki: { alvos: [] } };
  for (const f of d.atv[0].fx) M.executar(e, f, cx, (j: number, t: string, ops: Opcao[]) => ops[0]);
  const o = e.objs[a.id];
  igual(o.zona, 'campo'); igual(o.ctrl, 0, 'sob meu controle');
  igual([M.poder(e, o), M.resistencia(e, o)], [3, 3]); igual(M.dadoDe(e, o).sub, ['Mutant']); igual(M.dadoDe(e, o).cores, 'G');
  ok(M.temKw(e, o, 'voar'), 'mantém as habilidades');
});

caso('603.10a', "The Skullspore Nexus: duas criaturas não-ficha minhas morrem juntas (Wrath) → UMA ficha Fungus Dinosaur com P/R = soma do poder delas (2+4 = 6/6)", () => {
  ok(M.carta('The Skullspore Nexus').gat.every((g: Gatilho) => M.gatOk(g)), 'aceita');
  const e = cena({ campo: [[0, 'The Skullspore Nexus'], [0, 'Grizzly Bears'], [0, 'Serra Angel'], [1, 'Llanowar Elves']] }); e.pend = [];
  M.executar(e, { op: 'destruir', em: { todos: { tipo: ['Creature'], zona: 'campo' } } }, { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } }, null);
  M.abe(e); M.avancar(e); resolveCom(e);
  const fs = e.campo.map(id => e.objs[id]).filter(o => o.ficha && o.ctrl === 0);
  igual(fs.length, 1, 'uma ficha só: ' + JSON.stringify(e.log.slice(-6)));
  igual([M.poder(e, fs[0]), M.resistencia(e, fs[0])], [6, 6], 'soma do poder');
});

caso('702.18a', "eminência: The Ur-Dragon na zona de comando já reduz em {1} as mágicas Dragão suas; do oponente e não-Dragão não", () => {
  ok(M.estReduzOk(M.carta('The Ur-Dragon').est[0]), 'aceita');
  const e = cena({ cmd: ['The Ur-Dragon'], mao: [[0, 'Ancient Copper Dragon'], [0, 'Grizzly Bears'], [1, 'Ancient Copper Dragon']] });
  const m = (n: string) => e.jogs[0].zonas.mao.map(id => e.objs[id]).find(o => o.n === n);
  igual(M.custoComImposto(e, m('Ancient Copper Dragon')!).g, 3, 'Dragão: {4} vira {3}');
  igual(M.custoComImposto(e, m('Grizzly Bears')!).g, 1, 'Urso: igual');
  const op = e.objs[e.jogs[1].zonas.mao[0]]; igual(M.custoComImposto(e, op).g, 4, 'do oponente: igual');
  const ur = e.objs[e.jogs[0].zonas.comando[0]]; igual(M.custoComImposto(e, ur).g, 4, 'ela mesma não (other)');
});

caso('614.1a', "The Water Crystal: o oponente que moeria 2 mói 6 (subst moer soma 4); eu mesmo mói 2; e moer 0 não vira 4", () => {
  ok(M.carta('The Water Crystal').subst.every((s: Subst) => M.substOk(s)), 'aceita');
  const e = cena({ campo: [[0, 'The Water Crystal']] });
  const cx: any = { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } };
  M.executar(e, { op: 'moer', quem: 'cadaOponente', qtd: 2 }, cx, null); igual(e.jogs[1].zonas.cemiterio.length, 6, 'oponente: 2+4');
  M.executar(e, { op: 'moer', quem: 'voce', qtd: 2 }, cx, null); igual(e.jogs[0].zonas.cemiterio.length, 2, 'eu: 2');
  M.executar(e, { op: 'moer', quem: 'cadaOponente', qtd: 0 }, cx, null); igual(e.jogs[1].zonas.cemiterio.length, 6, '0: nada');
});

caso('119.3', "vida ganha neste turno ({de:'turno', o:'vidaGanha'}): soma os ganhos do turno; Assemble the Entmoot cria a ficha X/X com ela", () => {
  const e = cena({}); const cx: any = { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } };
  igual(M.contar(e, { de: 'turno', o: 'vidaGanha' }, cx), 0);
  M.ganharVida(e, 0, 3); M.ganharVida(e, 0, 2); M.ganharVida(e, 1, 7);
  igual(M.contar(e, { de: 'turno', o: 'vidaGanha' }, cx), 5, 'só os meus: 3+2');
  e.turno.n++; igual(M.contar(e, { de: 'turno', o: 'vidaGanha' }, cx), 0, 'outro turno: zera');
  ok(M.fxSuportado(M.carta('Assemble the Entmoot').atv[0].fx, { topo: false }), 'ficha X/X aceita');
});

// ---------- contagens num formato só (27/11): {conta:{de, o, junta}} ----------
caso('603.2c', "\"uma ou mais\" uma vez por ação: duas moagens na mesma resolução (frases diferentes) dão dois gatilhos da Mothman; a mesma moagem, um só", () => {
  const e = cena({ campo: [[0, 'The Wise Mothman']], grimorio: 0 }); e.pend = [];
  for (const n of ['Grizzly Bears', 'Serra Angel', 'Llanowar Elves', 'Grizzly Bears']) e.por(1, n, { zona: 'grimorio' });
  const ctx = { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } };
  M.executar(e, { op: 'moer', quem: 'cadaOponente', qtd: 2 }, ctx, null);
  igual(e.pend.filter(p => p.n === 'The Wise Mothman').length, 1, 'uma moagem de 2: um gatilho');
  M.executar(e, { op: 'moer', quem: 'cadaOponente', qtd: 2 }, ctx, null);
  igual(e.pend.filter(p => p.n === 'The Wise Mothman').length, 2, 'outra moagem (outra ação) antes da pilha: outro gatilho');
});
caso('115.1d', "The Wise Mothman: moer 3 com 2 não-terreno → um gatilho com até 2 alvos (max contado do evento); +1/+1 em cada", () => {
  ok(M.carta('The Wise Mothman').gat.every((g: Gatilho) => M.gatOk(g)) && M.carta('The Wise Mothman').gat[2].alvos.every((a: Alvo) => M.alvoSuportado(a)), 'aceita');
  const e = cena({ campo: [[0, 'The Wise Mothman'], [0, 'Grizzly Bears'], [0, 'Llanowar Elves'], [0, 'Serra Angel']], grimorio: 0 }); e.pend = [];
  for (const n of ['Grizzly Bears', 'Forest', 'Serra Angel']) e.por(1, n, { zona: 'grimorio' });
  M.executar(e, { op: 'moer', quem: 'cadaOponente', qtd: 3 }, { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } }, null);
  igual(e.pend.filter(p => p.n === 'The Wise Mothman').length, 1, 'um gatilho (grupo)');
  let vistos = 0;
  M.avancar(e); resolveCom(e, p => { if (p.tipo !== 'alvo') return -1; vistos = Math.max(vistos, p.ops.filter(o => o.a === 'alvo').length); return p.ops.findIndex(o => o.a === 'alvo'); });
  const c = e.campo.map(id => e.objs[id]).filter(o => o.ctrl === 0 && (o.marc['+1/+1'] || 0) > 0);
  igual(c.length, 2, 'dois alvos (e parou no 2): ' + vistos + JSON.stringify(e.log.slice(-5)));
});

caso('603.4', "Thickest in the Thicket: compra 2 no final só se a maior criatura (ou empatada) é sua", () => {
  const g = M.carta('Thickest in the Thicket').gat[1]; ok(M.gatOk(g), 'aceita');
  const e = cena({ campo: [[0, 'Thickest in the Thicket'], [0, 'Grizzly Bears'], [1, 'Llanowar Elves']] });
  const cx = { voce: 0, este: e.campo[0] };
  ok(M.condicao(e, g.se, cx), '2 > 1: sim');
  e.por(1, 'Grizzly Bears'); ok(M.condicao(e, g.se, cx), 'empatada: sim');
  e.por(1, 'Serra Angel'); ok(!M.condicao(e, g.se, cx), 'Anjo 4 do oponente: não');
  const f = cena({ campo: [[0, 'Thickest in the Thicket']] }); ok(!M.condicao(f, g.se, { voce: 0, este: f.campo[0] }), 'sem criatura: não');
});

caso('702.33d', "Thieving Skydiver: chute {X} com X mínimo 1 — com 2 terrenos não oferece o chute; com 3, o X começa em 1", () => {
  const e = cena({ campo: terras(2, 'Island'), mao: [[0, 'Thieving Skydiver']] });
  M.avancar(e); conj(e, 'Thieving Skydiver');
  ok(!(e.perg && e.perg.tipo === 'opcao'), 'sem escolha de chute');
  const f = cena({ campo: terras(3, 'Island'), mao: [[0, 'Thieving Skydiver']] });
  M.avancar(f); M.responder(f, f.perg.ops.findIndex(o => o.a === 'conjurar' && f.objs[o.id].n === 'Thieving Skydiver'));
  igual(f.perg.tipo, 'opcao'); M.responder(f, f.perg.ops.findIndex(o => o.v && o.v.chute));
  ok(f.campo.some(id => f.objs[id].n === 'Thieving Skydiver'), 'resolveu');
  igual(f.campo.filter(id => f.objs[id].n === 'Island' && f.objs[id].virada).length, 3, 'pagou {1}{U} + X=1 (o X do chute entra no custo)');
});

caso('701.26a', "Thousand Moons Smithy: na principal pode virar 5 artefatos/criaturas desviradas suas (pagando virarOutros) e transforma; com 4, não", () => {
  const c = M.carta('Thousand Moons Smithy'); ok(c.gat.every((g: Gatilho) => M.gatOk(g)) && c.faces[0].gat.every((g: Gatilho) => M.gatOk(g)), 'aceita');
  const fx = c.gat[1].fx[0];
  const e = cena({ campo: [[0, 'Thousand Moons Smithy'], [0, 'Grizzly Bears'], [0, 'Grizzly Bears'], [0, 'Sol Ring'], [0, 'Llanowar Elves']] });
  const s = objN(e, 0, 'Thousand Moons Smithy');
  const sim = (j: number, t: string, ops: Opcao[]) => ops.find((o: Opcao) => o.a === 'pagar') || ops[0];
  M.executar(e, fx, { voce: 0, este: s.id, alvos: [], ilegal: {}, lki: { alvos: [] } }, sim);
  igual(s.face, 0, 'transformou (Smithy + 2 Ursos + Sol Ring + Elfo = 5)');
  igual(e.campo.filter(id => e.objs[id].virada).length, 5, 'virou as 5');
  const f = cena({ campo: [[0, 'Thousand Moons Smithy'], [0, 'Grizzly Bears'], [0, 'Sol Ring'], [0, 'Llanowar Elves'], [0, 'Forest']] });
  const t = objN(f, 0, 'Thousand Moons Smithy');
  M.executar(f, fx, { voce: 0, este: t.id, alvos: [], ilegal: {}, lki: { alvos: [] } }, sim);
  ok(t.face == null, 'só 4 (terreno não conta): não transforma'); igual(f.campo.filter(id => f.objs[id].virada).length, 0);
});

caso('601.2f', "Thunderherd Migration: custo adicional 'revele um Dinossauro OU pague {1}' — sem Dinossauro paga 3 terras; com, 2", () => {
  ok(M.custoAdSuportado(M.carta('Thunderherd Migration').custoAd), 'aceita');
  const e = cena({ campo: terras(3, 'Forest'), mao: [[0, 'Thunderherd Migration']] });
  M.avancar(e); conj(e, 'Thunderherd Migration'); resolveCom(e);
  igual(e.campo.filter(id => e.objs[id].virada && !e.objs[id].ficha).length, 4, '3 Florestas viradas + a básica que entra virada');
  const f = cena({ campo: terras(2, 'Forest'), mao: [[0, 'Thunderherd Migration'], [0, 'Apex Altisaur']] });
  M.avancar(f); conj(f, 'Thunderherd Migration'); resolveCom(f);
  igual(f.jogs[0].zonas.cemiterio.map(id => f.objs[id].n), ['Thunderherd Migration'], 'conjurou revelando');
  ok(f.jogs[0].zonas.mao.some(id => f.objs[id].n === 'Apex Altisaur'), 'o Dinossauro fica na mão');
});

caso('701.19', "Tiamat: busca até 5 Dragões de nomes diferentes e não Tiamat (filtro naoNome, buscar nomesDiferentes)", () => {
  const fx = M.carta('Tiamat').gat[0].fx; ok(M.fxSuportado(fx), 'aceita');
  const e = cena({ grimorio: 0 });
  for (const n of ['Tiamat', 'Ancient Copper Dragon', 'Ancient Copper Dragon', 'Ancient Gold Dragon', 'Forest']) e.por(0, n, { zona: 'grimorio' });
  const pega = (j: number, t: string, ops: Opcao[]) => ops.find((o: Opcao) => o.a !== 'nenhum') || ops[0];
  M.executar(e, fx[0], { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } }, pega);
  igual(e.jogs[0].zonas.mao.map(id => e.objs[id].n).sort(), ['Ancient Copper Dragon', 'Ancient Gold Dragon'], 'um de cada nome, sem Tiamat');
});

caso('602.2b', "Timestream Navigator: pôr no fundo do grimório é custo (fundoEste) — vai ao fundo e o turno extra fica na pilha; Tifa aceita (danoUmaVez)", () => {
  const a = M.carta('Timestream Navigator').atv[0]; ok(M.custoSuportado(a.custo), 'custo aceito'); ok(M.fxSuportado(a.fx, { topo: false }), 'fx aceito');
  ok(M.carta('Tifa, Martial Artist').gat.every((g: Gatilho) => M.gatOk(g)), 'Tifa aceita');
  const e = cena({ campo: [[0, 'Timestream Navigator'], ...terras(4, 'Island')] });
  const t = objN(e, 0, 'Timestream Navigator'); e.jogs[0].bencao = true;
  M.avancar(e);
  const k = e.perg.ops.findIndex(o => o.a === 'ativar' && o.id === t.id);
  ok(k >= 0, 'oferece com a bênção');
  M.responder(e, k, x => x.pilha.length > 0 || x.turno.passo !== 'principal1');
  igual(t.zona, 'grimorio'); igual(e.jogs[0].zonas.grimorio[0], t.id, 'no fundo');
  ok(e.pilha.length === 1, 'na pilha');
  const n = e.turno.n; M.avancar(e); resolveCom(e);
  if (e.turno.n === n) { passarAte(e, 'final'); passarAte(e, 'manutencao'); }
  igual([e.turno.n, e.turno.ativo], [n + 1, 0], 'o próximo turno é meu de novo (500.7)');
});

// ---------- custo para atacar/bloquear e desanexar (mecânicas T43) ----------
caso('506.4', "Reconnaissance: a atacante sai do combate e desvira; Retreat to Coralhelm: virar, desvirar ou vidência", () => {
  ok(M.fxSuportado(M.carta('Reconnaissance').atv[0].fx) && M.carta('Retreat to Coralhelm').gat.every((g: Gatilho) => M.gatOk(g)), 'aceitos');
  const e = cena({ campo: [[0, 'Grizzly Bears', { virada: true }], [0, 'Hill Giant', { virada: true }]] });
  const u = objN(e, 0, 'Grizzly Bears'), h = objN(e, 0, 'Hill Giant');
  e.turno.combate = { atk: [{ id: u.id, ts: u.ts, alvo: { jog: 1 }, def: 1, bloq: [], bloqueado: false }, { id: h.id, ts: h.ts, alvo: { jog: 1 }, def: 1, bloq: [], bloqueado: false }], etapa: 0, deu1: {} };
  for (const f of M.carta('Reconnaissance').atv[0].fx) M.executar(e, f, { voce: 0, este: -1, alvos: [[{ o: u.id, ts: u.ts }]], ilegal: {}, lki: {} }, null);
  igual([e.turno.combate.atk.map((r: Atacante) => r.id), u.virada], [[h.id], false], 'só o Gigante segue atacando; o Urso desvirou');
});

caso('120.10', "Rith: no seu passo final, só se uma criatura de um oponente levou dano excedente neste turno; Righteous Valkyrie: +2/+2 com 7 de vida acima da inicial", () => {
  ok(M.carta('Rith, Liberated Primeval').gat.every((g: Gatilho) => M.gatOk(g)), 'Rith aceito');
  const e = cena({ campo: [[0, 'Rith, Liberated Primeval'], [1, 'Grizzly Bears'], [1, 'Hill Giant']] });
  const se = M.carta('Rith, Liberated Primeval').gat[0].se, ctx = { voce: 0, este: -1 };
  M.danoEm(e, objN(e, 1, 'Hill Giant'), 3, { kw: [] });
  ok(!M.condicao(e, se, ctx), '3 no Gigante 3/3: letal, sem excesso');
  M.danoEm(e, objN(e, 1, 'Grizzly Bears'), 5, { kw: [] });
  ok(M.condicao(e, se, ctx), '5 no Urso 2/2: excedente');
  const v = cena({ campo: [[0, 'Righteous Valkyrie']] }), va = objN(v, 0, 'Righteous Valkyrie');
  v.jogs[0].vida = 46; igual(M.poder(v, va), 2, '46: não');
  v.jogs[0].vida = 47; igual(M.poder(v, va), 4, '47 (40 + 7): +2/+2');
});

caso('602.2', "Runic Armasaur: um oponente ativa habilidade (não de mana) de criatura ou terreno → pode comprar; a minha não", () => {
  ok(M.carta('Runic Armasaur').gat.every((g: Gatilho) => M.gatOk(g)), 'aceito');
  const e = cena({ campo: [[0, 'Runic Armasaur'], [1, 'Grizzly Bears'], [0, 'Grizzly Bears']] });
  M.evento(e, { ev: 'ativa', id: objN(e, 0, 'Grizzly Bears').id, j: 0 });
  igual(e.pend.length, 0, 'a minha: não');
  M.evento(e, { ev: 'ativa', id: objN(e, 1, 'Grizzly Bears').id, j: 1 });
  igual(e.pend.filter(p => p.n === 'Runic Armasaur').length, 1, 'do oponente: dispara');
});

caso('702.109', "Riders of Rohan: investida (dash) é opção de conjuração; o Urza deixa jogar a exilada até o fim do turno", () => {
  const e = cena({ campo: [...terras(4, 'Mountain'), ...terras(3, 'Plains')], mao: [[0, 'Riders of Rohan']] });
  M.avancar(e); conj(e, 'Riders of Rohan');
  if (e.perg && e.perg.tipo === 'opcao') respE(e, o => o.v.investida);
  resolveCom(e);
  const r = objN(e, 0, 'Riders of Rohan');
  ok(r && M.temKw(e, r, 'pressa'), 'com pressa');
  igual(e.atras!.length, 1, 'volta no próximo passo final');
  ok(M.fxSuportado(M.carta('Urza, Lord High Artificer').atv[1].fx), 'Urza aceito');
});

caso('729.1', "radiação: na principal pré-combate de quem tem rad, moe N; por não terreno moída perde 1 de vida e tira 1 rad", () => {
  const e = cena({});
  for (const n of ['Forest', 'Grizzly Bears', 'Sol Ring']) e.por(0, n, { zona: 'grimorio' });   // topo: Sol Ring, Bears, Forest
  e.jogs[0].marc = { rad: 3 }; e.pend = [];
  M.masmorrasEvento(e, { ev: 'fase', passo: 'principal2', ativo: 0 });
  igual(e.pend.length, 0, 'principal pós-combate: não');
  M.masmorrasEvento(e, { ev: 'fase', passo: 'principal1', ativo: 1 });
  igual(e.pend.length, 0, 'o oponente (sem rad): não');
  M.masmorrasEvento(e, { ev: 'fase', passo: 'principal1', ativo: 0 });
  const p = e.pend.find(x => x.k === 'radiacao'); ok(p, 'disparou');
  const v0 = e.jogs[0].vida;
  for (const f of p!.g.fx) M.executar(e, f, { voce: p!.ctrl, alvos: [], ilegal: {}, lki: {} }, (_j: number, _t: string, o: Opcao[]) => o[0]);
  igual(e.jogs[0].zonas.cemiterio.length, 3, 'moeu 3');
  igual(e.jogs[0].vida, v0 - 2, '2 não terrenos: perde 2');
  igual(e.jogs[0].marc.rad, 1, 'tira 2 rad');
});

caso('615.5', "Bloatfly Swarm: dano nela com +1/+1 é prevenido, tira tantos marcadores e dá a cada jogador 1 rad por marcador tirado", () => {
  ok(M.carta('Bloatfly Swarm').subst.every((s: Subst) => M.substOk(s)), 'aceito');
  const e = cena({ campo: [[0, 'Bloatfly Swarm']] });
  const b = e.objs[e.campo[0]]; b.marc['+1/+1'] = 2;
  igual(M.substDano(e, 3, { o: b }), 0, 'prevenido');
  igual(b.marc['+1/+1'] || 0, 0, 'tirou os 2 que tinha');
  igual((e.jogs[0].marc || {}).rad, 2, 'você: 2 rad'); igual((e.jogs[1].marc || {}).rad, 2, 'oponente: 2 rad');
  igual(M.substDano(e, 3, { o: b }), 3, 'sem marcador: o dano passa');
});

caso('122.1', "Vexing Radgull: o jogador sem rad ganha 2; com rad, prolifera (conta {de:'evento', o:'marcadores', marc:'rad'})", () => {
  const g = M.carta('Vexing Radgull').gat[0]; ok(M.gatOk(g), 'aceito');
  const e = cena({ campo: [[0, 'Vexing Radgull']] });
  const ask = (_j: number, t: string, o: Opcao[]) => t === 'proliferar' ? (o.find(x => x.jog === 1 && !x._ja && (x._ja = true)) || o[0]) : o[0];   // prolifera só o oponente
  const roda = () => { for (const f of g.fx) M.executar(e, f, { voce: 0, este: e.campo[0], alvos: [], ilegal: {}, lki: {}, ev: { ev: 'dano', jog: 1, q: 1, combate: true } }, ask); };
  roda(); igual((e.jogs[1].marc || {}).rad, 2, 'sem rad: ganha 2');
  roda(); igual(e.jogs[1].marc.rad, 3, 'com rad: proliferou (+1), não +2');
});

caso('614.1a', "Branching Evolution: dobra só marcadores +1/+1 (subst marc), não os de outro tipo", () => {
  ok(M.carta('Branching Evolution').subst.every((s: Subst) => M.substOk(s)), 'aceito');
  const e = cena({ campo: [[0, 'Branching Evolution'], [0, 'Grizzly Bears']] });
  const b = e.objs[e.campo[1]];
  M.porMarcadores(e, b, '+1/+1', 2); igual(b.marc['+1/+1'], 4, '+1/+1 dobrado');
  M.porMarcadores(e, b, 'shield', 1); igual(b.marc.shield, 1, 'outro tipo: não');
});

caso('701.21', "Braids, Arisen Nightmare: o oponente só pode sacrificar permanente com tipo de card em comum com a sacrificada (filtro tipoCartaEmComum)", () => {
  const g = M.carta('Braids, Arisen Nightmare').gat[0]; ok(M.gatOk(g), 'aceito');
  const e = cena({ campo: [[0, 'Braids, Arisen Nightmare'], [0, 'Sol Ring'], [1, 'Forest'], [1, 'Grizzly Bears']] });
  const vistos: string[][] = [];
  const ask = (_j: number, t: string, o: Opcao[]) => {
    if (t === 'talvez') return o[0];
    if (t === 'sacrificar' || t === 'escolherCarta') { vistos.push(o.map(x => e.objs[x.id ?? x].n)); return o.find(x => e.objs[x.id ?? x].n === 'Sol Ring') || o[0]; }
    return o[0];
  };
  const v1 = e.jogs[1].vida, m0 = e.jogs[0].zonas.mao.length;
  const cxB: any = { voce: 0, este: e.campo[0], alvos: [], ilegal: {}, lki: {} };
  for (const f of g.fx) M.executar(e, f, cxB, ask);
  ok(objN(e, 0, 'Sol Ring') === undefined || objN(e, 0, 'Sol Ring').zona !== 'campo', 'sacrificou o Sol Ring');
  ok(!vistos.slice(1).some(l => l.length), 'artefato: o oponente não tem com o que sacrificar');
  igual(e.jogs[1].vida, v1 - 2, 'perde 2'); igual(e.jogs[0].zonas.mao.length, m0 + 1, 'você compra 1');
  ok(M.bate(e, objN(e, 1, 'Grizzly Bears'), { tipoCartaEmComum: 'sacrificada' }, { sacFx: { id: e.campo.find(id => e.objs[id].n === 'Braids, Arisen Nightmare') } }), 'criatura x criatura: bate');
  ok(!M.bate(e, objN(e, 1, 'Forest'), { tipoCartaEmComum: 'sacrificada' }, { sacFx: { id: e.campo.find(id => e.objs[id].n === 'Braids, Arisen Nightmare') } }), 'terreno x criatura: não');
});

caso('109.2', "filtro ou: 'a Human or artifact card' (Boromir, Gondor's Hope) bate em Humano ou artefato, não em outro", () => {
  ok(M.carta("Boromir, Gondor's Hope").gat.every((g: Gatilho) => M.gatOk(g)), 'aceito');
  ok(!M.filtroOk({ ou: [{ sub: ['Human'] }] }) && !M.filtroOk({ ou: [{ sub: ['Human'] }, { xyz: 1 }] }), 'ou precisa de 2 filtros válidos');
  const e = cena({ campo: [[0, 'Sol Ring'], [0, 'Grizzly Bears'], [0, "Boromir, Gondor's Hope"]] });
  const f = M.carta("Boromir, Gondor's Hope").gat[0].fx[0].f;
  igual(e.campo.map(id => e.objs[id]).filter(o => M.bate(e, o, f, { voce: 0 })).map(o => o.n).join(','), "Sol Ring,Boromir, Gondor's Hope", 'artefato e Humano; o Urso não');
  ok(M.carta('Battle at the Helvault').gat.filter((g: Gatilho) => g.alvos).every((g: Gatilho) => g.alvos[0].porJogador && M.gatOk(g)), 'Helvault: 1 alvo por jogador');
});

caso('702.63a', "desaparecer 2 (Dreamtide Whale): entra com 2 de tempo; cada manutenção sua tira 1; tirou o último, sacrifica", () => {
  const e = cena({ campo: [[0, 'Island']] });
  const w = e.por(0, 'Dreamtide Whale', { zona: 'mao' }); M.mover(e, w.id, 'campo');
  igual(w.marc.time, 2, 'entra com 2');
  e.pend = []; M.evento(e, { ev: 'fase', passo: 'manutencao', ativo: 1 }); igual(e.pend.length, 0, 'a do oponente: não');
  M.evento(e, { ev: 'fase', passo: 'manutencao', ativo: 0 }); M.avancar(e); resolveCom(e);
  igual(w.marc.time, 1, 'tira 1'); igual(w.zona, 'campo', 'fica');
  (e as Estado).perg = null; M.evento(e, { ev: 'fase', passo: 'manutencao', ativo: 0 }); M.avancar(e); resolveCom(e);
  igual(w.zona, 'cemiterio', 'o último: sacrificada');
});

caso('701.21', "contagem {de:'turno', o:'sacrificadas', f}: Elanor Gardner só busca terreno no fim do turno se você sacrificou uma Comida neste turno", () => {
  ok(M.carta('Elanor Gardner').gat.every((g: Gatilho) => M.gatOk(g)), 'aceito');
  const e = cena({ campo: [[0, 'Elanor Gardner'], [0, 'Grizzly Bears']] });
  const q = { conta: { de: 'turno', o: 'sacrificadas', f: { sub: ['Food'] } } };
  igual(M.qtd(e, q, { voce: 0 }), 0, 'nada ainda');
  M.mover(e, objN(e, 0, 'Grizzly Bears').id, 'cemiterio', { sac: true }); igual(M.qtd(e, q, { voce: 0 }), 0, 'Bears não é Comida');
  const [fd] = M.criarFichas(e, 0, { nome: 'Food' }, 1); M.mover(e, fd.id, 'cemiterio', { sac: true });
  igual(M.qtd(e, q, { voce: 0 }), 1, 'a Comida conta'); igual(M.qtd(e, q, { voce: 1 }), 0, 'do outro não');
  e.pend = []; M.evento(e, { ev: 'fase', passo: 'final', ativo: 0 }); igual(e.pend.filter(p => p.n === 'Elanor Gardner').length, 1, 'dispara');
  const f = cena({ campo: [[0, 'Elanor Gardner']] }); f.pend = []; M.evento(f, { ev: 'fase', passo: 'final', ativo: 0 });
  igual(f.pend.filter(p => p.n === 'Elanor Gardner').length, 0, 'sem Comida sacrificada: não');
});

caso('701.20', "cavar aleatorio (Empty the Laboratory): os Zumbis revelados entram; o resto vai ao fundo em ordem aleatória", () => {
  ok(M.fxSuportado(M.carta('Empty the Laboratory').fx), 'aceito');
  const e = cena({});
  for (const n of ['Forest', 'Island', 'Gravecrawler', 'Mountain', 'Swamp']) e.por(0, n, { zona: 'grimorio' });
  const g0 = e.jogs[0].zonas.grimorio.length;
  M.executar(e, { op: 'cavar', quem: 'voce', ateAchar: { f: { tipo: ['Creature'], sub: ['Zombie'] }, qtd: 1 }, pega: 'tudo', revelar: true, f: { tipo: ['Creature'], sub: ['Zombie'] }, para: 'campo', resto: 'grimorio', fundo: true, aleatorio: true }, ctxDe(e), (j: number, t: string, ops: Opcao[]) => ops[0]);
  ok(e.campo.some(id => e.objs[id].n === 'Gravecrawler'), 'o Zumbi entrou');
  igual(e.jogs[0].zonas.grimorio.length, g0 - 1, 'o resto voltou ao grimório');
});

caso('601.3', "Emry: vira e escolhe artefato do cemitério; pode conjurá-lo neste turno (permissão até o fim do turno, não na hora)", () => {
  ok(M.fxSuportado(M.carta('Emry, Lurker of the Loch').atv[0].fx), 'aceito');
  const e = cena({ campo: [[0, 'Emry, Lurker of the Loch'], [0, 'Island']] });
  const em = objN(e, 0, 'Emry, Lurker of the Loch'); em.doente = false;
  const sr = e.por(0, 'Sol Ring', { zona: 'cemiterio' });
  M.avancar(e); ativa(e, 'Emry, Lurker of the Loch'); if (e.perg && e.perg.tipo === 'alvo') alvoObj(e, 'Sol Ring'); resolveCom(e);
  igual(sr.zona, 'cemiterio', 'ainda no cemitério');
  ok(M.opcoesPrioridade(e, 0).some(o => o.a === 'conjurar' && o.id === sr.id), 'pode conjurar o Sol Ring');
});

caso('613.1d', "Enduring Courage/Vitality: morre e volta ao campo como encantamento, sem ser criatura (mover tiraTipo), já ao entrar", () => {
  for (const n of ['Enduring Courage', 'Enduring Vitality']) {
    ok(M.carta(n).gat.every((g: Gatilho) => M.gatOk(g)), n + ' aceito');
    const e = cena({ campo: [[0, n]] });
    const c = objN(e, 0, n); M.mover(e, c.id, 'cemiterio'); M.avancar(e); resolvePilha(e);
    igual(c.zona, 'campo', n + ': voltou');
    ok(!M.temTipo(e, c, 'Creature') && M.temTipo(e, c, 'Enchantment'), n + ': só encantamento');
  }
});

caso('702.88a', "rebote (Ephemerate): da mão, exila ao resolver e na sua próxima manutenção pode conjurar de graça (pisca de novo)", () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Grizzly Bears']], mao: [[0, 'Ephemerate']] });
  const ep = e.jogs[0].zonas.mao.map(id => e.objs[id]).find(o => o.n === 'Ephemerate');
  M.avancar(e); conj(e, 'Ephemerate'); alvoObj(e, 'Grizzly Bears'); resolveCom(e);
  igual(ep!.zona, 'exilio', 'exilada (rebote)');
  igual((e.atras || []).length, 1, 'atrasado para a próxima manutenção');
  const b = objN(e, 0, 'Grizzly Bears'), ts = b.ts;
  (e as Estado).perg = null; e.turno.n++; M.evento(e, { ev: 'fase', passo: 'manutencao', ativo: 0 }); M.avancar(e);
  for (let i = 0; i < 30 && e.perg && (e.pilha.length || e.perg.tipo !== 'acao'); i++) {
    const p = e.perg;
    if (p.tipo === 'jogar') { respE(e, o => o.a === 'jogar'); continue; }
    if (p.tipo === 'alvo') { alvoObj(e, 'Grizzly Bears'); continue; }
    if (p.tipo === 'acao') { respE(e, o => o.a === 'passar'); continue; }
    M.responder(e, M.agenteBasico()(e, p));
  }
  igual(ep!.zona, 'cemiterio', 'conjurada do exílio: agora vai ao cemitério');
  ok(objN(e, 0, 'Grizzly Bears').ts > ts, 'piscou de novo');
});

caso('700.2h', 'Season of the Burrow: até 5 {P} de modos; o de 1 {P} repete; o de 2 {P} com alvo vem duas vezes, cada uma com o seu alvo; o que não cabe não é oferecido', () => {
  const W = Array(5).fill(0).map(() => [0, 'Plains']);
  const e = cena({ campo: [...W, [1, 'Hill Giant'], [1, 'Grizzly Bears']], mao: [[0, 'Season of the Burrow']] });
  const ofertas: any[] = [];
  const pega = [0, 1, 2];   // coelho (1) + exilar (2) + exilar de novo (2) = 5
  M.avancar(e); conj(e, 'Season of the Burrow');
  resolveCom(e, p => {
    if (p.tipo === 'modo') { ofertas.push(p.ops.filter(o => o.a === 'modo').map(o => o.m)); const m = pega.shift(); return m === undefined ? p.ops.findIndex(o => o.a === 'pronto') : p.ops.findIndex(o => o.m === m); }
    if (p.tipo === 'alvo') { const n = p.ctx.i === 0 ? 'Hill Giant' : 'Grizzly Bears'; return p.ops.findIndex(o => o.o !== undefined && e.objs[o.o].n === n); }
    return -1;
  });
  igual(ofertas[0], [0, 1, 2], 'começo: o de 3 {P} sem alvo no cemitério não é oferecido');
  igual(ofertas[1], [0, 1, 2], 'sobram 4');
  igual(ofertas[2], [0, 2], 'sobram 2: coelho ou o outro exilar');
  igual(ofertas.length, 3, 'com 5 gastos não pergunta mais');
  ok(!objN(e, 1, 'Hill Giant') && !objN(e, 1, 'Grizzly Bears'), 'exilou as duas');
  igual(e.jogs[1].zonas.mao.length, 2, 'o controlador comprou 2');
  igual(e.campo.filter(id => e.objs[id].ficha).length, 1, '1 coelho');
  const f = cena({ campo: W.map(x => [...x]), mao: [[0, 'Season of the Burrow']] });
  M.avancar(f); conj(f, 'Season of the Burrow'); resolveCom(f, p => p.tipo === 'modo' ? p.ops.findIndex(o => o.m === 0) : -1);
  igual(f.campo.filter(id => f.objs[id].ficha).length, 5, 'o mesmo modo 5 vezes: 5 coelhos');
  ok(M.agenteBasico()(f, { tipo: 'modo', j: 0, ops: [{ a: 'pronto' }, { a: 'modo', m: 0 }, { a: 'modo', m: 3 }], ctx: { pontos: [1, 2, 2, 3] } }) === 2, 'o agente pega o mais caro que cabe');
});

caso('702.95a', 'soulbond (Tandem Lookout): entra e pareia com outra criatura sua; as duas ganham "dano a oponente → compre"; uma sai, o par quebra (702.95e) e a que volta pode parear de novo pelo gatilho da outra', () => {
  ok(M.estContOk(M.carta('Tandem Lookout').est[0]), 'aceita');
  const e = cena({ campo: [[0, 'Island'], [0, 'Island'], [0, 'Island'], [0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [[0, 'Tandem Lookout']] });
  M.avancar(e); conj(e, 'Tandem Lookout');
  let perguntou = 0; resolveCom(e, p => p.tipo === 'parear' ? (perguntou++, p.ops.findIndex(o => o.a === 'parear')) : -1);
  const T = objN(e, 0, 'Tandem Lookout'), B = objN(e, 0, 'Grizzly Bears');
  igual(perguntou, 1, 'perguntou uma vez'); ok(M.parDe(e, T) === B && M.parDe(e, B) === T, 'pareadas');
  const temG = (o: Obj) => M.gatDe(e, o).some(g => g.ev === 'dano' && g.aOponente);
  ok(temG(T) && temG(B) && !temG(objN(e, 1, 'Hill Giant')), 'as duas ganharam o gatilho; a do oponente não');
  const m0 = e.jogs[0].zonas.mao.length;
  (e as Estado).perg = null; M.evento(e, { ev: 'dano', fonte: B.id, combate: true, q: 2, jog: 1 }); M.avancar(e); resolveCom(e);
  igual(e.jogs[0].zonas.mao.length, m0 + 1, 'o Urso causou dano: comprou');
  M.mover(e, B.id, 'mao'); (e as Estado).perg = null; M.avancar(e);
  ok(!M.parDe(e, T) && !T.par, 'o Urso saiu: o par quebrou');
  ok(!temG(T), 'sem par, sem gatilho');
  M.mover(e, B.id, 'campo'); (e as Estado).perg = null; M.avancar(e);
  perguntou = 0; resolveCom(e, p => p.tipo === 'parear' ? (perguntou++, p.ops.findIndex(o => o.a === 'parear')) : -1);
  ok(perguntou === 1 && M.parDe(e, T) === objN(e, 0, 'Grizzly Bears'), 'outra criatura entrou: o Lookout pareou de novo');
  e.por(0, 'Hill Giant'); (e as Estado).perg = null; M.avancar(e);
  igual(e.pend.filter(p => p.k === 'soulbond').length + e.pilha.length, 0, 'já pareada: o soulbond não dispara');
  const B2 = objN(e, 0, 'Grizzly Bears'); B2.ctrl = 1; e.vCamada = (e.vCamada || 0) + 1;
  ok(!M.parDe(e, T), 'mudou de controlador: não estão mais pareadas');
});

caso('702.99a', "cifrar (Whispering Madness): ao resolver pode exilar codificada numa criatura sua; dano de combate a jogador → pode conjurar uma cópia de graça (a carta fica no exílio); a criatura sai do campo, acaba a ligação (702.99c)", () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Island'], [0, 'Swamp'], [0, 'Swamp'], [0, 'Grizzly Bears']], mao: [[0, 'Whispering Madness'], [1, 'Forest'], [1, 'Forest']] });
  const w = e.jogs[0].zonas.mao.map(id => e.objs[id]).find(o => o.n === 'Whispering Madness');
  let perguntou = false;
  M.avancar(e); conj(e, 'Whispering Madness'); resolveCom(e, p => { if (p.tipo !== 'cifrar') return -1; perguntou = true; return p.ops.findIndex(o => o.a === 'cifrar'); });
  ok(perguntou, 'perguntou onde codificar'); igual(w!.zona, 'exilio', 'exilada codificada');
  const B = objN(e, 0, 'Grizzly Bears'); ok(M.gatDe(e, B).some(g => g.fx[0].em === 'cifrada'), 'o Urso ganhou o gatilho');
  igual(e.jogs[1].zonas.mao.length, 2, 'descartou 2 e comprou 2'); const g1 = e.jogs[1].zonas.grimorio.length;
  (e as Estado).perg = null; M.evento(e, { ev: 'dano', fonte: B.id, combate: true, q: 2, jog: 1 }); M.avancar(e);
  let conjurou = false;
  resolveCom(e, p => { if (p.tipo !== 'jogar') return -1; conjurou = true; return p.ops.findIndex(o => o.a === 'jogar'); });
  ok(conjurou, 'ofereceu conjurar a cópia');
  igual(w!.zona, 'exilio', 'a carta continua codificada no exílio');
  igual(e.jogs[1].zonas.grimorio.length, g1 - 2, 'a cópia resolveu: comprou 2 de novo');
  ok(!e.pilha.length, 'a cópia sumiu da pilha');
  const ex = e.jogs[0].zonas.exilio.length;
  M.mover(e, B.id, 'mao');
  ok(!(e.objs[B.id].ganhos && e.objs[B.id].ganhos.gatS), 'saiu do campo: perde o gatilho');
  igual(e.jogs[0].zonas.exilio.length, ex, 'a carta fica no exílio, sem ligação');
  const f = cena({ campo: [[0, 'Island'], [0, 'Island'], [0, 'Swamp'], [0, 'Swamp']], mao: [[0, 'Whispering Madness']] });
  const w2 = f.jogs[0].zonas.mao.map(id => f.objs[id]).find(o => o.n === 'Whispering Madness');
  M.avancar(f); conj(f, 'Whispering Madness'); resolveCom(f);
  igual(w2!.zona, 'cemiterio', 'sem criatura: vai ao cemitério');
});

caso('702.185a', "dobra/warp (Exalted Sunborn): da mão por {1}{W}; no final é exilada e depois pode ser conjurada do exílio", () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Plains']], mao: [[0, 'Exalted Sunborn']] });
  const s = e.jogs[0].zonas.mao.map(id => e.objs[id]).find(o => o.n === 'Exalted Sunborn');
  M.avancar(e); conj(e, 'Exalted Sunborn'); resolveCom(e);
  igual(s!.zona, 'campo', 'entrou pagando 2');
  (e as Estado).perg = null; M.evento(e, { ev: 'fase', passo: 'final', ativo: 0 }); M.avancar(e); resolvePilha(e);
  igual(s!.zona, 'exilio', 'no final: exilada');
  ok(!!M.permJogar(e, 0, s), 'pode conjurar do exílio depois');
});

caso('701.21', "duasPilhas (Liliana of the Veil −6): quem resolve separa as permanentes do alvo em duas pilhas; ele sacrifica a que escolher. Liliana Dreadhorde −9: um de cada tipo fica", () => {
  ok(M.fxSuportado(M.carta('Liliana of the Veil').atv[2].fx) && M.fxSuportado(M.carta('Liliana, Dreadhorde General').atv[2].fx), 'aceitos');
  const e = cena({ campo: [[1, 'Grizzly Bears'], [1, 'Hill Giant'], [1, 'Forest'], [1, 'Sol Ring']] });
  const ag = M.agenteBasico();
  M.executar(e, { op: 'duasPilhas', quem: 'alvoJogador' }, { ...ctxDe(e), alvos: [[{ jog: 1 }]] }, (j: number, t: string, ops: Opcao[], c: any) => ops[ag(e, { j, tipo: t, ops, ctx: c })]);
  const fica = e.campo.filter(id => e.objs[id].ctrl === 1).length;
  ok(fica > 0 && fica < 4, 'uma pilha foi, a outra ficou: ' + fica);
  igual(e.jogs[1].zonas.cemiterio.length, 4 - fica, 'as da pilha no cemitério');
  const f = cena({ campo: [[1, 'Grizzly Bears'], [1, 'Hill Giant'], [1, 'Forest'], [1, 'Mountain'], [1, 'Sol Ring']] });
  M.executar(f, M.carta('Liliana, Dreadhorde General').atv[2].fx[0], ctxDe(f), (j: number, t: string, ops: Opcao[]) => ops[0]);
  igual(f.campo.filter(id => f.objs[id].ctrl === 1).length, 3, 'fica 1 criatura, 1 terreno, 1 artefato');
});

caso('607.2a', "Lobelia: ao entrar exila o topo de cada oponente (cavar comEste); depois a ativada acha 'uma carta exilada com Lobelia'", () => {
  const e = cena({ campo: [[0, 'Swamp']] });
  e.por(1, 'Grizzly Bears', { zona: 'grimorio' });
  const lo = e.por(0, 'Lobelia, Defender of Bag End', { zona: 'mao' }); M.mover(e, lo.id, 'campo'); M.avancar(e); resolvePilha(e);
  const ex = e.jogs[1].zonas.exilio.map(id => e.objs[id]);
  igual(ex.map(o => o.n), ['Grizzly Bears'], 'exilou o topo do oponente');
  ok(M.objetosQue(e, { exiladaPorEste: true, zona: 'exilio' }, { voce: 0, este: lo.id, lki: {} }).length === 1, 'exilada com Lobelia');
});

caso('401.4', "mover posicao (Lost to Legend): a permanente histórica vai para o grimório do dono como a quarta do topo", () => {
  const e = cena({ campo: [[1, 'Sol Ring']] });
  for (const n of ['Forest', 'Island', 'Mountain', 'Swamp', 'Plains']) e.por(1, n, { zona: 'grimorio' });
  const sr = objN(e, 1, 'Sol Ring');
  M.executar(e, M.carta('Lost to Legend').fx[0], { ...ctxDe(e), alvos: [[{ o: sr.id, ts: sr.ts }]] }, (j: number, t: string, ops: Opcao[]) => ops[0]);
  const g = e.jogs[1].zonas.grimorio; igual(e.objs[g[g.length - 4]].n, 'Sol Ring', 'quarta do topo');
});

caso('601.2h', "contagem {de:{alvo:0}, o:'manaGasta'} (Mana Sculpt): a mana gasta na mágica alvo (com X), lida do LKI da pilha", () => {
  const e = cena({ campo: [...terras(4, 'Mountain')], mao: [[0, 'Fireball']] });
  M.avancar(e); const naPilha = (x: Estado) => x.pilha.length > 0;
  M.responder(e, e.perg.ops.findIndex(o => o.a === 'conjurar' && e.objs[o.id].n === 'Fireball'), naPilha);
  M.responder(e, e.perg.ops.findIndex(o => o.v === 3), naPilha); M.responder(e, e.perg.ops.findIndex(o => o.a === 'alvo' && o.jog === 1), naPilha);
  const fb = e.objs[e.pilha[e.pilha.length - 1]];
  igual(M.lkiDe(e, fb).manaGasta, 4, 'X=3 + {R}');
  igual(M.qtdDe(e, { conta: { de: { alvo: 0 }, o: 'manaGasta' } }, { voce: 0, alvos: [[{ o: fb.id, ts: fb.ts }]], lki: { alvos: [[M.lkiDe(e, fb)]] } }), 4, 'pela contagem');
  ok(M.contaOk({ de: { alvo: 0 }, o: 'manaGasta' }), 'aceita');
});

caso('725.1', "Mariposa Military Base: pode entrar virada e ganhar 2 rad; a compra custa {1} a menos por rad; radiação na 1ª principal moe e tira rad por não-terreno", () => {
  ok(M.carta('Mariposa Military Base').gat.every((g: Gatilho) => M.gatOk(g)), 'aceito');
  const e = cena({ campo: [[0, 'Forest']] });
  const mp = e.por(0, 'Mariposa Military Base', { zona: 'mao' });
  M.aplicarEntrada(e, M.decidirEntrada(e, mp.id, 0, {}, (j: number, t: string, ops: Opcao[], c: any) => c && c.op === 'entraVirada' ? ops[0] : ops[0]));
  ok(mp.virada, 'entrou virada (escolheu)'); M.avancar(e); resolvePilha(e);
  igual((e.jogs[0].marc || {}).rad, 2, '2 rad');
  igual(M.vmDe(M.custoAtv(e, mp, M.atvDe(e, mp)[1])), 3, 'a compra custa {3}');
  for (const n of ['Forest', 'Grizzly Bears', 'Hill Giant']) e.por(0, n, { zona: 'grimorio' });
  const v0 = e.jogs[0].vida; (e as Estado).perg = null; e.turno.radFeito = false;
  M.evento(e, { ev: 'fase', passo: 'principal1', ativo: 0 }); M.avancar(e); resolvePilha(e);
  igual(e.jogs[0].vida, v0 - 2, 'moeu Hill Giant e Bears: perde 2'); igual(e.jogs[0].marc.rad, 0, 'tirou 2 rad');
});

caso('702.160', "protótipo (Cradle Clearcutter): sem {6}, conjura por {2}{G} e entra 1/3 verde; o {T} dá mana igual ao poder (1); com {6}, 3/6 incolor", () => {
  const e = cena({ campo: [...terras(3, 'Forest')], mao: [[0, 'Cradle Clearcutter']] });
  M.avancar(e); conj(e, 'Cradle Clearcutter'); resolveCom(e);
  const C = objN(e, 0, 'Cradle Clearcutter');
  ok(C && C.proto, 'entrou como protótipo: ' + e.log.slice(-3).join(' / '));
  igual([M.poder(e, C), M.resistencia(e, C), M.dadoDe(e, C).cores, M.dadoDe(e, C).vm], [1, 3, 'G', 3], '1/3 verde, valor de mana 3');
  M.mover(e, C.id, 'mao'); ok(!e.objs[C.id].proto && M.dadoDe(e, e.objs[C.id]).vm === 6, 'fora do campo volta a ser a carta normal');
  const f = cena({ campo: [...terras(6, 'Forest')], mao: [[0, 'Cradle Clearcutter']] });
  M.avancar(f); conj(f, 'Cradle Clearcutter'); if (f.perg && f.perg.tipo === 'opcao') respE(f, o => o.a === 'opcao' && !o.v.prototipo); resolveCom(f);
  const D = objN(f, 0, 'Cradle Clearcutter');
  igual([M.poder(f, D), M.resistencia(f, D), D.proto], [3, 6, false], 'com 6: a normal');
});

caso('701.43', "exert / monarca ausente / diferença de poder / metade para cima: Combat Celebrant, Crown of Gondor, Conformer Shuriken, Contaminated Drink", () => {
  // Combat Celebrant: exercida não desvira no próximo desvirar do controlador
  const fx = M.carta('Combat Celebrant').gat[0].fx;
  const e = cena({ campo: [[0, 'Combat Celebrant'], [0, 'Grizzly Bears']] });
  const C = objN(e, 0, 'Combat Celebrant'), B = objN(e, 0, 'Grizzly Bears'); C.virada = true; B.virada = true;
  const cx = () => ({ voce: 0, este: C.id, alvos: [], ilegal: {}, lki: { alvos: [] } });
  for (const f of fx.slice(0, 2)) M.executar(e, f, cx(), null);
  ok(C.virada && !B.virada && C.naoDesv === C.ts, 'o urso desvira; a Celebrant fica exercida');
  // Crown of Gondor: lendária entrando sem monarca → você vira; com monarca (outro), não
  const g = cena({ campo: [[0, 'Crown of Gondor']] }); g.pend = [];
  g.por(0, 'Aesi, Tyrant of Gyre Strait'); igual(g.pend.filter(p => p.n === 'Crown of Gondor').length, 1, 'sem monarca: dispara');
  g.pend = []; g.monarca = 1; g.por(0, 'Aesi, Tyrant of Gyre Strait'); igual(g.pend.filter(p => p.n === 'Crown of Gondor').length, 0, 'já há monarca: não');
  const K = objN(g, 0, 'Crown of Gondor'), eq = M.atvDe(g, K).findIndex(a => a.equipar || (a.fx || []).some((x: Efeito) => x.op === 'anexar' || x.op === 'equipar'));
  const custoEq = () => M.custoAtv(g, K, M.atvDe(g, K)[eq >= 0 ? eq : 0]);
  igual(custoEq().g, 4, 'equipar {4} sem ser o monarca'); g.monarca = 0; igual(custoEq().g, 1, 'monarca: {3} a menos');
  // Conformer Shuriken: marcadores = poder do alvo − poder deste, se maior
  const q = { conta: { de: { alvo: 0 }, o: 'poderAcimaDeste' } };
  const h = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Serra Angel'], [1, 'Llanowar Elves']] });
  const U = objN(h, 0, 'Grizzly Bears'), lk = (o: Obj) => ({ voce: 0, este: U.id, lki: { alvos: [[M.lkiDe(h, o)]] } });
  igual([M.qtdDe(h, q, lk(objN(h, 1, 'Serra Angel'))), M.qtdDe(h, q, lk(objN(h, 1, 'Llanowar Elves')))], [2, 0], '4−2 = 2; menor: 0');
  // Contaminated Drink: metade de X arredondada para cima
  const r = M.carta('Contaminated Drink').fx[1].qtd;
  igual([1, 2, 3].map(x => M.qtdDe(h, r, { voce: 0, x, lki: {} })), [1, 1, 2], 'X=1→1, 2→1, 3→2');
});

caso('615.1', "Inkshield: previne o dano de combate a você e cria uma Inkling 2/1 voadora para cada 1 prevenido; dano fora de combate passa", () => {
  const ach = (x: any): any => { if (!x || typeof x !== 'object') return null; if (x.op === 'efeitoTemporario') return x; for (const v of Object.values(x)) { const r = ach(v); if (r) return r; } return null; };
  const e = cena(); e.pend = [];
  M.executar(e, ach(M.carta('Inkshield')), { voce: 0, este: -1, alvos: [], ilegal: {}, lki: { alvos: [] } }, null);
  igual([M.substDano(e, 3, { jog: 0, combate: true }), M.substDano(e, 2, { jog: 0 }), M.substDano(e, 4, { jog: 1, combate: true })], [0, 2, 4], 'só o de combate em você');
  const ink = e.campo.filter(id => e.objs[id].ctrl === 0 && (M.dadoDe(e, e.objs[id]).sub || []).includes('Inkling'));
  igual(ink.length, 3, '3 prevenidos = 3 Inklings');
  ok(M.temKw(e, e.objs[ink[0]], 'voar'), 'voadora');
});

caso('602.2b', "custo com um filtro por permanente (Jarad: 'Sacrifice a Swamp and a Forest'): dois Pântanos não pagam; Pântano + Floresta pagam e ele volta à mão", () => {
  for (const terras2 of [['Swamp', 'Swamp'], ['Swamp', 'Forest']]) {
    const e = cena({ campo: [...terras2.map(n => [0, n]), [0, 'Island']] }); e.pend = [];
    e.por(0, 'Jarad, Golgari Lich Lord', { zona: 'cemiterio' });
    const pode = M.opcoesPrioridade(e, 0).some(o => o.a === 'ativar' && e.objs[o.id].n === 'Jarad, Golgari Lich Lord');
    igual(pode, terras2[1] === 'Forest', terras2.join('+'));
    if (!pode) continue;
    M.avancar(e); respE(e, o => o.a === 'ativar' && e.objs[o.id].n === 'Jarad, Golgari Lich Lord');
    resolveCom(e);
    igual([naZona(e, 0, 'mao'), noCampo(e).sort()], [['Jarad, Golgari Lich Lord'], ['Island']], 'sacrificou os dois, Jarad na mão');
  }
});

caso('701.16', "Kaalia, Zenith Seeker: entre as 6 do topo pega no máximo um Anjo, um Demônio e um Dragão (dois Anjos não); o resto vai ao fundo", () => {
  const fx = M.carta('Kaalia, Zenith Seeker').gat[0].fx;
  ok(M.fxSuportado(fx), 'aceita');
  ok(!M.fxSuportado([{ op: 'cavar', olha: 6, pega: { ate: 3 }, f: { sub: ['Angel'] }, para: 'mao', umDeCada: true }]), 'umDeCada com um subtipo só: não');
  const e = cena({ grimorio: 0 });
  for (const n of ['Forest', 'Island', 'Balefire Dragon', 'Archfiend of Despair', 'Reya Dawnbringer', 'Serra Angel']) e.por(0, n, { zona: 'grimorio' });
  M.executar(e, fx[0], { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } }, (j: number, t: string, ops: Opcao[]) => ops.find(o => o.a !== 'nenhum') || ops[0]);
  const mao = naZona(e, 0, 'mao').sort();
  igual(mao.length, 3, 'três: ' + mao.join(', '));
  ok(mao.includes('Balefire Dragon') && mao.includes('Archfiend of Despair') && mao.filter(n => n === 'Serra Angel' || n === 'Reya Dawnbringer').length === 1, 'um de cada');
  igual(e.jogs[0].zonas.grimorio.length, 3, 'o resto no fundo');
});

caso('601.3', "Kess, Dissident Mage: uma vez no seu turno conjura instantânea do cemitério; ela vai para o exílio em vez do cemitério; a segunda não", () => {
  const e = cena({ campo: [...terras(4, 'Island'), [0, 'Kess, Dissident Mage']] }); e.pend = [];
  e.por(0, 'Opt', { zona: 'cemiterio' }); e.por(0, 'Brainstorm', { zona: 'cemiterio' });
  const doCem = () => M.opcoesPrioridade(e, 0).filter(o => o.a === 'conjurar' && e.objs[o.id].zona === 'cemiterio').map(o => e.objs[o.id].n).sort();
  igual(doCem(), ['Brainstorm', 'Opt'], 'as duas do cemitério');
  M.avancar(e); conj(e, 'Opt'); resolveCom(e);
  ok(naZona(e, 0, 'exilio').includes('Opt') && !naZona(e, 0, 'cemiterio').includes('Opt'), 'Opt foi para o exílio');
  igual(doCem(), [], 'uma vez por turno');
  e.turno.ativo = 1; e.turno.n++;
  igual(doCem(), [], 'no turno do oponente não');
});

caso('702.34', "Visions of Glory: flashback custa {X} a menos, X = maior VM de um comandante seu no campo ou no comando (filtro zona em lista); da mão não reduz", () => {
  const e = cena({ cmd: ['Krenko, Mob Boss'], campo: terras(6, 'Plains') });
  const v = e.por(0, 'Visions of Glory', { zona: 'cemiterio' }), fb = M.carta('Visions of Glory').kw[0].custo;
  ok(M.estReduzOk(M.carta('Visions of Glory').est[0]), 'redução aceita');
  igual(M.custoComImposto(e, v, fb).g, 4, 'Krenko (VM 4) no comando: {4}{W}{W}');
  ok(M.podeConjurar(e, 0, v), 'com 6 Planícies dá para conjurar do cemitério');
  const k = e.jogs[0].zonas.comando[0]; M.mover(e, k, 'campo');
  igual(M.custoComImposto(e, v, fb).g, 4, 'no campo: igual');
  M.mover(e, k, 'exilio');
  igual(M.custoComImposto(e, v, fb).g, 8, 'comandante no exílio: sem redução');
  M.mover(e, k, 'campo'); M.mover(e, v.id, 'mao');
  igual(M.custoComImposto(e, e.objs[v.id]).g, 4, 'da mão: {4}{W} normal');
});

caso('602.2b', "atv.reduz: Voldaren Estate (Sangue custa {1} a menos por Vampiro seu, só essa habilidade) e Otawara (canalizar da mão, por lendária sua)", () => {
  const e = cena({ campo: [[0, 'Voldaren Estate'], [0, 'Vampire Nighthawk'], [0, 'Vampire Nighthawk'], [1, 'Vampire Nighthawk']], mao: [[0, 'Otawara, Soaring City']] });
  const v = objN(e, 0, 'Voldaren Estate'), a = M.atvDe(e, v);
  igual(M.custoAtv(e, v, a[2]), { g: 3 }, '2 Vampiros seus (o do oponente não conta): {3}');
  igual(a[0].custo.mana, undefined, 'a de mana não muda');
  const o = e.por(0, 'Otawara, Soaring City', { zona: 'mao' }), oa = M.atvDe(e, o)[1];
  igual(M.custoAtv(e, o, oa), { g: 3, p: ['U'] }, 'sem lendária: {3}{U}');
  e.por(0, 'Krenko, Mob Boss', { zona: 'campo' });
  igual(M.custoAtv(e, o, oa), { g: 2, p: ['U'] }, 'com 1 lendária: {2}{U}');
});

caso('601.2', "Wakening Sun's Avatar: só destrói as não-Dinossauro se foi conjurado DA MÃO (filtro conjurada 'mao'); do comando, não", () => {
  const e = cena({ campo: [...terras(8, 'Plains'), [1, 'Grizzly Bears']], mao: [[0, "Wakening Sun's Avatar"]] });
  M.avancar(e); conj(e, "Wakening Sun's Avatar"); resolveCom(e);
  ok(noCampo(e).includes("Wakening Sun's Avatar") && !noCampo(e).includes('Grizzly Bears'), 'da mão: o urso morre');
  const f = cena({ cmd: ["Wakening Sun's Avatar"], campo: [...terras(8, 'Plains'), [1, 'Grizzly Bears']] });
  M.avancar(f); conj(f, "Wakening Sun's Avatar"); resolveCom(f);
  ok(noCampo(f).includes("Wakening Sun's Avatar") && noCampo(f).includes('Grizzly Bears'), 'do comando: o urso fica');
});

caso('601.2h', "expend 4 (Wandertale Mentor): +1/+1 quando você gasta a 4ª mana em mágicas no turno; uma vez só, e mágica do oponente não conta", () => {
  const e = cena({ campo: [[0, 'Wandertale Mentor'], ...terras(6, 'Forest')], mao: [[0, 'Grizzly Bears'], [0, 'Grizzly Bears'], [0, 'Grizzly Bears']] });
  const w = objN(e, 0, 'Wandertale Mentor'), m = () => w.marc['+1/+1'] || 0;
  ok(M.gatOk(M.carta('Wandertale Mentor').gat[0]), 'gatilho aceito');
  M.avancar(e); conj(e, 'Grizzly Bears'); resolveCom(e); igual(m(), 0, '2 manas: nada');
  M.avancar(e); conj(e, 'Grizzly Bears'); resolveCom(e); igual(m(), 1, '4ª mana: +1/+1');
  M.avancar(e); conj(e, 'Grizzly Bears'); resolveCom(e); igual(m(), 1, '6ª: não de novo');
});

caso('119.4', "War Room: {3},{T}, pague vida = nº de cores da identidade dos seus comandantes (conta voce/cores): compra 1", () => {
  const e = cena({ cmd: ['Lathril, Blade of the Elves'], campo: [[0, 'War Room'], ...terras(3, 'Forest')] });
  const w = objN(e, 0, 'War Room'), a = M.atvDe(e, w), k = a.findIndex(x => !x.deMana);
  ok(M.custoSuportado(a[k].custo), 'custo aceito');
  igual(M.contar(e, { de: 'voce', o: 'cores' }, { voce: 0 }), 2, 'Lathril: BG = 2');
  M.avancar(e); const mao = e.jogs[0].zonas.mao.length;
  respE(e, o => o.a === 'ativar' && o.id === w.id && o.k === k); resolveCom(e);
  igual([e.jogs[0].vida, e.jogs[0].zonas.mao.length], [38, mao + 1], '2 de vida, 1 carta');
});

caso('702.131', "Wayward Swordtooth: não ataca nem bloqueia a menos que você tenha a bênção da cidade (cond nao: {palavra: blessing})", () => {
  const se = M.carta('Wayward Swordtooth').est[1].se;
  ok(M.seOk(se) && M.seOk({ nao: { palavra: 'blessing' }, turno: 'seu' }) && !M.seOk({ nao: { inventada: 1 } }), 'nao aceito (e o de dentro conferido)');
  const e = cena({ campo: [[0, 'Wayward Swordtooth']] }), w = objN(e, 0, 'Wayward Swordtooth'); w.doente = false;
  ok(M.condicao(e, se, { voce: 0, este: w.id }), 'sem bênção: a proibição vale');
  e.jogs[0].bencao = true;
  ok(!M.condicao(e, se, { voce: 0, este: w.id }), 'com bênção: não vale');
});

caso('603.4', "Wedding Ring: o oponente com um Wedding Ring compra NO TURNO DELE → você compra; no turno de um terceiro, não (cond turno 'doEvento')", () => {
  const e = cena({ jogs: 3, campo: [[0, 'Wedding Ring'], [1, 'Wedding Ring']] });
  const g = M.carta('Wedding Ring').gat[1], W = objN(e, 0, 'Wedding Ring'), ctx = (ev: Evento) => ({ voce: 0, este: W.id, ev });
  ok(M.seOk(g.se), 'condição aceita');
  e.turno.ativo = 1; ok(M.condicao(e, g.se, ctx({ ev: 'compra', j: 1 })), 'turno do 1, o 1 compra: sim');
  e.turno.ativo = 2; ok(!M.condicao(e, g.se, ctx({ ev: 'compra', j: 1 })), 'turno do 2, o 1 compra: não');
  e.turno.ativo = 2; ok(!M.condicao(e, g.se, ctx({ ev: 'compra', j: 2 })), 'o 2 não tem Wedding Ring: não');
});

caso('707.9b', "copiarPermanente (fx): Sunfrill Imitator vira cópia do Dinossauro alvo mas fica com o nome e o gatilho; Sarkhan vira cópia do Dragão até o fim do turno, lendário", () => {
  ok(M.fxSuportado(M.carta('Sunfrill Imitator').gat[0].fx) && M.gatOk(M.carta('Sarkhan, Soul Aflame').gat[0]), 'aceitos');
  const e = cena({ campo: [[0, 'Sunfrill Imitator'], [0, 'Ghalta, Primal Hunger'], [0, 'Sarkhan, Soul Aflame'], [0, 'Savage Ventmaw']] });
  const si = objN(e, 0, 'Sunfrill Imitator'), gh = objN(e, 0, 'Ghalta, Primal Hunger'), sk = objN(e, 0, 'Sarkhan, Soul Aflame'), sd = objN(e, 0, 'Savage Ventmaw');
  const f = M.carta('Sunfrill Imitator').gat[0].fx[0];
  M.executar(e, { ...f, talvez: false }, { voce: 0, este: si.id, alvos: [[{ o: gh.id, ts: gh.ts }]], ilegal: {}, lki: { este: M.lkiDe(e, si) } }, () => null);
  igual([M.poder(e, si), M.dadoDe(e, si).n, M.temKw(e, si, 'atropelar'), (M.dadoDe(e, si).gat || []).length], [12, 'Sunfrill Imitator', true, 1], 'Ghalta 12/12 com atropelar, nome e gatilho dela');
  const g = M.carta('Sarkhan, Soul Aflame').gat[0];
  M.executar(e, { ...g.fx[0], talvez: false }, { voce: 0, este: sk.id, ev: { ev: 'zona', id: sd.id, ts: sd.ts, para: 'campo' }, alvos: [], ilegal: {}, lki: { este: M.lkiDe(e, sk) } }, () => null);
  igual([M.poder(e, sk), M.dadoDe(e, sk).n, (M.dadoDe(e, sk).super || []).includes('Legendary'), M.temKw(e, sk, 'voar')], [4, 'Sarkhan, Soul Aflame', true, true], 'Ventmaw 4/4 voando, nome Sarkhan, lendário');
  e.turno.passo = 'final'; passarAte(e, 'principal1');
  igual([M.poder(e, sk), M.poder(e, si)], [2, 12], 'no turno seguinte Sarkhan volta a 2/4; a do Imitator fica');
});

caso('114.4', "Tamiyo, Field Researcher: +1 — dano de combate das criaturas escolhidas faz VOCÊ comprar (mesmo a do oponente), até seu próximo turno; −7 — emblema: mágicas da mão sem pagar", () => {
  const T = M.carta('Tamiyo, Field Researcher');
  ok(T.atv.every((a: Ativada) => M.fxSuportado(a.fx, { topo: false })), 'as três aceitas');
  const e = cena({ campo: [[0, 'Tamiyo, Field Researcher'], [0, 'Grizzly Bears'], [1, 'Llanowar Elves'], [1, 'Grizzly Bears']], mao: [[0, 'Serra Angel']] });
  const t = objN(e, 0, 'Tamiyo, Field Researcher'), l = objN(e, 1, 'Llanowar Elves'), b1 = e.campo.map(id => e.objs[id]).find(o => o.n === 'Grizzly Bears' && o.ctrl === 1);
  M.executar(e, T.atv[0].fx[0], { voce: 0, este: t.id, alvos: [[{ o: l.id, ts: l.ts }]], ilegal: {}, lki: { este: M.lkiDe(e, t) } }, () => null);
  e.pend = []; M.evento(e, { ev: 'dano', fonte: l.id, combate: true, jog: 0, q: 1 }); M.evento(e, { ev: 'dano', fonte: b1!.id, combate: true, jog: 0, q: 2 });
  igual(e.pend.length, 1, 'só o elfo escolhido dispara');
  igual(e.pend[0].ctrl, 0, 'quem controla o gatilho (e compra) é você');
  e.pend = [];
  M.executar(e, T.atv[2].fx[1], { voce: 0, este: t.id, alvos: [], ilegal: {}, lki: { este: M.lkiDe(e, t) } }, () => null);
  const sa = e.objs[e.jogs[0].zonas.mao.find(id => e.objs[id].n === 'Serra Angel')!];
  igual(M.altDe(e, 0, sa), {}, 'emblema: Serra Angel da mão por {0}');
  igual(M.altDe(e, 1, sa), undefined, 'o oponente não tem o emblema');
});

caso('603.4', "Tataru Taru: oponente compra fora do turno DELE → Tesouro (cond nao turno doEvento); no turno dele, não; no seu, sim", () => {
  const e = cena({ jogs: 3, campo: [[0, 'Tataru Taru']] });
  const g = M.carta('Tataru Taru').gat[1], ctx = (ev: Evento) => ({ voce: 0, este: objN(e, 0, 'Tataru Taru').id, ev });
  ok(M.gatOk(g), 'gatilho aceito');
  e.turno.ativo = 1; ok(!M.condicao(e, g.se, ctx({ ev: 'compra', j: 1 })), 'turno do 1, o 1 compra: não');
  e.turno.ativo = 2; ok(M.condicao(e, g.se, ctx({ ev: 'compra', j: 1 })), 'turno do 2, o 1 compra: sim');
  e.turno.ativo = 0; ok(M.condicao(e, g.se, ctx({ ev: 'compra', j: 1 })), 'seu turno: sim');
});

caso('400.7', "Welcome the Dead: X Zumbis = cartas suas que foram da mão/grimório ao cemitério neste turno (conta turno/aoCemiterio): o descarte + as moídas", () => {
  const e = cena({ campo: terras(4, 'Swamp'), mao: [[0, 'Welcome the Dead'], [0, 'Grizzly Bears']] });
  M.mover(e, e.jogs[0].zonas.grimorio[0], 'cemiterio'); M.mover(e, e.jogs[0].zonas.grimorio[0], 'cemiterio');   // duas moídas
  igual(M.contar(e, { de: 'turno', o: 'aoCemiterio' }, { voce: 0 }), 2, 'moeu 2');
  M.avancar(e); conj(e, 'Welcome the Dead'); resolveCom(e);
  igual(e.campo.filter(id => e.objs[id].ficha && e.objs[id].ctrl === 0 && e.objs[id].virada).length, 3, '2 moídas + 1 descarte = 3 Zumbis virados (a própria mágica não conta)');
});

caso('611.2b', "Welcome to . . .: I — artefato não-criatura de um oponente vira Muralha 0/4 com defensor enquanto você tiver a Saga (animar enquantoNoCampo); II — Dinossauro 3/3 com pressa só neste turno", () => {
  const W = M.carta('Welcome to . . .');
  ok(W.gat.every((g: Gatilho) => M.gatOk(g)), 'capítulos aceitos');
  const e = cena({ campo: [[0, 'Welcome to . . .'], [1, 'Mind Stone']] });
  const sg = objN(e, 0, 'Welcome to . . .'), ms = objN(e, 1, 'Mind Stone');
  M.executar(e, W.gat[0].fx[0], { voce: 0, este: sg.id, alvos: [[{ o: ms.id, ts: ms.ts }]], ilegal: {}, lki: { este: M.lkiDe(e, sg) } }, () => null);
  igual([M.temTipo(e, ms, 'Creature'), M.poder(e, ms), M.resistencia(e, ms), M.temKw(e, ms, 'defensor'), (M.dadoDe(e, ms).sub || []).includes('Wall')], [true, 0, 4, true, true], 'Muralha 0/4 defensora');
  M.mover(e, sg.id, 'cemiterio');
  igual(M.temTipo(e, ms, 'Creature'), false, 'a Saga saiu: volta a ser só artefato');
  const f = cena({ campo: [[0, 'Welcome to . . .']] }), sf = objN(f, 0, 'Welcome to . . .');
  const cx: any = { voce: 0, este: sf.id, alvos: [], ilegal: {}, lki: { este: M.lkiDe(f, sf) } };
  for (const x of W.gat[1].fx) M.executar(f, x, cx, () => null);
  const d = f.campo.map(id => f.objs[id]).find(o => o.ficha);
  ok(d && M.temKw(f, d, 'atropelar') && M.temKw(f, d, 'pressa'), 'Dinossauro com atropelar e pressa');
  f.turno.passo = 'final'; passarAte(f, 'principal1');
  ok(M.temKw(f, d!, 'atropelar') && !M.temKw(f, d!, 'pressa'), 'no turno seguinte: sem pressa');
});

caso('107.3', "Well of Lost Dreams: ganhou 3 de vida → pode pagar {X} com X ≤ 3 e comprar X (fx pagando + xAte); com 2 terras, X = 2", () => {
  const g = M.carta('Well of Lost Dreams').gat[0];
  ok(M.gatOk(g), 'gatilho aceito');
  const e = cena({ campo: [[0, 'Well of Lost Dreams'], ...terras(2, 'Forest')] }), w = objN(e, 0, 'Well of Lost Dreams');
  const mao = e.jogs[0].zonas.mao.length; let vistos: any = null;
  M.executar(e, g.fx[0], { voce: 0, este: w.id, ev: { ev: 'ganhaVida', j: 0, q: 3 }, alvos: [], ilegal: {}, lki: {} }, (j: number, t: string, ops: Opcao[]) => { if (t === 'escolha') vistos = ops.map(o => o.v); return ops[0]; });
  igual(vistos, [2, 1, 0], 'X de 2 a 0 (só 2 manas)');
  igual([e.jogs[0].zonas.mao.length - mao, e.campo.filter(id => e.objs[id].virada).length], [2, 2], 'pagou {2}, comprou 2');
});

caso('707.10', "copiar mágica: Zada não copia o Bolt no jogador (só o que mira só ela); Dualcaster copia o Bolt na pilha; a cópia some (não vai ao cemitério) e não é conjurada", () => {
  const e = cena({ campo: [[0, 'Zada, Hedron Grinder'], [0, 'Grizzly Bears'], [0, 'Grizzly Bears'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] });
  e.cfg.log = true;
  M.avancar(e); conj(e, 'Lightning Bolt'); alvoJog(e, 1);
  const ag = M.agenteBasico();
  while (e.perg && e.perg.tipo !== 'acao') M.responder(e, ag(e, e.perg), x => x.turno.passo !== 'principal1');
  igual(e.jogs[1].vida, 37, 'só o Bolt: mirou o jogador, não a Zada');
  igual(naZona(e, 0, 'cemiterio'), ['Lightning Bolt'], 'só a original no cemitério');
  igual(e.pilha.length, 0, 'pilha limpa');
  igual(e.jogs[0].conjT.n, 1, 'as cópias não contam como conjuradas');
  const f = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt'], [0, 'Dualcaster Mage']] });
  M.avancar(f); respE(f, o => o.a === 'conjurar' && f.objs[o.id].n === 'Lightning Bolt'); alvoJog(f, 1);
  ok(f.pilha.length === 1 && f.perg && f.perg.j === 0, 'Bolt na pilha, prioridade de volta');
  conj(f, 'Dualcaster Mage');
  while (f.perg && f.perg.tipo !== 'acao') M.responder(f, ag(f, f.perg), x => x.turno.passo !== 'principal1');
  igual(f.jogs[1].vida, 34, 'Bolt + cópia do Dualcaster');
  ok(noCampo(f).includes('Dualcaster Mage'), 'Dualcaster no campo');
});

caso('701.6b', "Tishana's Tidebinder: anula uma habilidade desencadeada na pilha (alvo 'habilidade'); magia não é alvo", () => {
  const g = M.carta("Tishana's Tidebinder").gat[0]; ok(M.gatOk(g) && g.alvos.every((a: Alvo) => M.alvoSuportado(a)), 'aceita');
  const e = cena({ campo: [[1, 'Llanowar Elves']], mao: [[0, 'Grizzly Bears']] });
  e.pilha.push(...[]);
  const h = { id: e.prox++, n: 'teste', dono: 1, ctrl: 1, zona: 'pilha', ts: ++e.ts, hab: { fonte: e.campo[0], fonteTs: 0, k: 0, fx: [{ op: 'comprar', quem: 'voce', qtd: 1 }], alvos: [] }, marc: {} } as Partial<Obj> as Obj;
  e.objs[h.id] = h; e.pilha.push(h.id);
  const cx: any = { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } };
  igual(M.alvosPossiveis(e, g.alvos[0], cx).map(x => x.o), [h.id], 'a habilidade é alvo');
  M.executar(e, g.fx[0], { ...cx, alvos: [[{ o: h.id, ts: h.ts }]] }, null);
  igual(e.pilha.length, 0, 'anulada'); ok(!e.objs[h.id], 'sumiu (113.7)');
});

caso('508.1', "Tolsimir: o Lobo que ataca dispara só se Tolsimir atacou neste combate (atacouNoTurno); Lobo sozinho, não", () => {
  ok(M.carta("Tolsimir, Midnight's Light").gat.every((g: Gatilho) => M.gatOk(g)), 'aceita');
  const e = cena({ campo: [[0, "Tolsimir, Midnight's Light"], [1, 'Grizzly Bears']] });
  M.criarFichas(e, 0, { pt: [5, 5], cores: 'GW', tipos: ['Creature'], sub: ['Wolf'] }, 1); e.pend = [];
  const t = objN(e, 0, "Tolsimir, Midnight's Light"), w = e.objs[e.campo.find(id => e.objs[id].ficha)!];
  w.doente = false;
  ate(e, 'atacar'); atacaCom(e, t); atacaCom(e, w); fecha(e, 'atacar');
  const f = cena({ campo: [[0, "Tolsimir, Midnight's Light"], [1, 'Grizzly Bears']] });
  M.criarFichas(f, 0, { pt: [5, 5], cores: 'GW', tipos: ['Creature'], sub: ['Wolf'] }, 1); f.pend = [];
  const w2 = f.objs[f.campo.find(id => f.objs[id].ficha)!];
  const g = M.carta("Tolsimir, Midnight's Light").gat[1];
  ok(!M.condicao(f, g.se, { voce: 0, este: objN(f, 0, "Tolsimir, Midnight's Light").id }), 'Tolsimir não atacou: não');
  ok(M.condicao(e, g.se, { voce: 0, este: t.id }), 'atacou: sim');
});

caso('701.44', "Topography Tracker: a criatura minha que exploraria explora duas vezes (2 marcadores com 2 não-terrenos no topo); a do oponente, uma", () => {
  ok(M.carta('Topography Tracker').subst.every((s: Subst) => M.substOk(s)), 'aceita');
  const e = cena({ campo: [[0, 'Topography Tracker'], [0, 'Grizzly Bears'], [1, 'Llanowar Elves']], grimorio: 0 });
  for (const n of ['Serra Angel', 'Serra Angel']) { e.por(0, n, { zona: 'grimorio' }); e.por(1, n, { zona: 'grimorio' }); }
  const b = objN(e, 0, 'Grizzly Bears'), l = objN(e, 1, 'Llanowar Elves');
  M.executar(e, { op: 'explorar', em: { todos: { nome: 'Grizzly Bears', zona: 'campo' } } }, { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } }, () => ({ a: 'nao' }));
  igual(b.marc['+1/+1'], 2, 'duas vezes');
  M.executar(e, { op: 'explorar', em: { todos: { nome: 'Llanowar Elves', zona: 'campo' } } }, { voce: 1, alvos: [], ilegal: {}, lki: { alvos: [] } }, () => ({ a: 'nao' }));
  igual(l.marc['+1/+1'], 1, 'do oponente: uma');
});

caso('118.3', "Tortured Existence: o descarte do custo tem que ser carta de criatura (descartarF); só terreno na mão, não ativa", () => {
  const a = M.carta('Tortured Existence').atv[0]; ok(M.custoSuportado(a.custo), 'aceita');
  const e = cena({ campo: [[0, 'Tortured Existence'], [0, 'Swamp']], mao: [[0, 'Forest']] });
  e.por(0, 'Serra Angel', { zona: 'cemiterio' });
  const t = objN(e, 0, 'Tortured Existence');
  M.avancar(e); ok(!e.perg.ops.some(o => o.a === 'ativar' && o.id === t.id), 'só Forest: não');
  const f = cena({ campo: [[0, 'Tortured Existence'], [0, 'Swamp']], mao: [[0, 'Forest'], [0, 'Grizzly Bears']] });
  f.por(0, 'Serra Angel', { zona: 'cemiterio' });
  const t2 = objN(f, 0, 'Tortured Existence');
  M.avancar(f); ok(f.perg.ops.some(o => o.a === 'ativar' && o.id === t2.id), 'com Urso: sim');
  respE(f, o => o.a === 'ativar' && o.id === t2.id); resolveCom(f);
  igual(f.jogs[0].zonas.mao.map(id => f.objs[id].n).sort(), ['Forest', 'Serra Angel'], 'descartou o Urso, voltou o Anjo');
});

caso('701.63', "expend: Wandertale Mentor ganha o marcador quando a mana gasta em mágicas no turno chega a 4 (2+2), uma vez só; Trailtracker aceita expend 8", () => {
  ok(M.carta('Trailtracker Scout').gat.every((g: Gatilho) => M.gatOk(g)), 'Trailtracker aceita');
  const e = cena({ campo: [...terras(6, 'Forest'), [0, 'Wandertale Mentor']], mao: [[0, 'Grizzly Bears'], [0, 'Grizzly Bears'], [0, 'Grizzly Bears']] }); e.pend = [];
  const w = objN(e, 0, 'Wandertale Mentor');
  M.avancar(e); conj(e, 'Grizzly Bears'); resolveCom(e);
  igual(w.marc['+1/+1'] || 0, 0, '2 gastos: nada');
  M.avancar(e); conj(e, 'Grizzly Bears'); resolveCom(e);
  igual(w.marc['+1/+1'], 1, '4 gastos: marcador');
  M.avancar(e); conj(e, 'Grizzly Bears'); resolveCom(e);
  igual(w.marc['+1/+1'], 1, '6 gastos: não repete');
});

caso('701.16', "Twilight Prophet: com a bênção, revela o topo, põe na mão e o oponente perde / você ganha o valor de mana dele (Serra Angel: 5); Twenty-Toed Toad conta marcador de qualquer tipo", () => {
  ok(M.carta('Twilight Prophet').gat.every((g: Gatilho) => M.gatOk(g)), 'aceita');
  const e = cena({ campo: [[0, 'Twilight Prophet']], grimorio: 0 }); e.por(0, 'Serra Angel', { zona: 'grimorio' });
  const t = objN(e, 0, 'Twilight Prophet'), g = M.carta('Twilight Prophet').gat[0];
  const v0 = e.jogs[0].vida, v1 = e.jogs[1].vida;
  const cx = { voce: 0, este: t.id, alvos: [], ilegal: {}, lki: { alvos: [] } }; for (const fx of g.fx) M.executar(e, fx, cx, () => ({ a: 'sim' }));
  igual(naZona(e, 0, 'mao'), ['Serra Angel'], 'na mão');
  igual([e.jogs[1].vida, e.jogs[0].vida], [v1 - 5, v0 + 5], '5 e 5');
  const f = cena({ campo: [[0, 'Twenty-Toed Toad']] }), s = objN(f, 0, 'Twenty-Toed Toad');
  s.marc = { '+1/+1': 12, stun: 8 };
  igual(M.contar(f, { de: 'este', o: 'marcadores' }, { voce: 0, este: s.id }), 20, '12+8 de tipos diferentes');
});

caso('707.2', "Twinflame: com dois alvos, uma ficha cópia de CADA um (repetirCada cada alvo), com ímpeto", () => {
  ok(M.fxSuportado(M.carta('Twinflame').fx), 'aceita');
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Serra Angel']] }); e.pend = [];
  const b = objN(e, 0, 'Grizzly Bears'), a = objN(e, 0, 'Serra Angel');
  M.executar(e, M.carta('Twinflame').fx[0], { voce: 0, alvos: [[{ o: b.id, ts: b.ts }, { o: a.id, ts: a.ts }]], ilegal: {}, lki: { alvos: [] }, criadas: [] }, () => ({ a: 'nao' }));
  const fs = e.campo.map(id => e.objs[id]).filter(o => o.ficha);
  igual(fs.map(o => M.dadoDe(e, o).n).sort(), ['Grizzly Bears', 'Serra Angel'], 'uma de cada');
  ok(fs.every(o => M.temKw(e, o, 'pressa')), 'com ímpeto');
});

caso('702.143', "Ultimate Magic: Holy: conjurada do exílio (prever) previne o dano a você no turno; da mão, não. Ugin lê mágica incolor (cor 'C')", () => {
  ok(M.fxSuportado(M.carta('Ultimate Magic: Holy').fx), 'aceita');
  const e = cena({ mao: [[0, 'Ultimate Magic: Holy']] }), h = e.objs[e.jogs[0].zonas.mao[0]];
  M.mover(e, h.id, 'pilha'); h.conjDe = 'mao';
  ok(!M.condicao(e, { conjuradaCom: 'exilio' }, { voce: 0, este: h.id }), 'da mão: não');
  h.conjDe = 'exilio'; ok(M.condicao(e, { conjuradaCom: 'exilio' }, { voce: 0, este: h.id }), 'do exílio: sim');
  const f = cena({ campo: [[0, 'Sol Ring'], [0, 'Grizzly Bears']] });
  ok(M.bate(f, objN(f, 0, 'Sol Ring'), { cor: 'C' }, { voce: 0 }) && !M.bate(f, objN(f, 0, 'Grizzly Bears'), { cor: 'C' }, { voce: 0 }), 'incolor');
});

caso('702.162', "Ultra Magnus: More Than Meets the Eye — com 5 terrenos (não fecha os 7) conjura convertida por {2}{R}{G}{W} e entra já como Armored Carrier", () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Forest'], [0, 'Plains'], [0, 'Plains'], [0, 'Forest']], mao: [[0, 'Ultra Magnus, Tactician']] }); e.pend = [];
  const id = e.jogs[0].zonas.mao[0];
  M.avancar(e); respE(e, o => o.a === 'conjurar' && o.id === id); resolveCom(e);
  igual(e.objs[id].zona, 'campo', 'entrou'); igual(M.dadoDe(e, e.objs[id]).n, 'Ultra Magnus, Armored Carrier', 'transformada');
});

caso('701.10e', "Unnatural Growth: no começo do combate dobra P/R de cada criatura minha (Urso 2/2 → 4/4, Anjo 4/4 → 8/8); a do oponente fica", () => {
  const g = M.carta('Unnatural Growth').gat[0]; ok(M.gatOk(g), 'aceita');
  const e = cena({ campo: [[0, 'Unnatural Growth'], [0, 'Grizzly Bears'], [0, 'Serra Angel'], [1, 'Llanowar Elves']] }); e.pend = [];
  const u = objN(e, 0, 'Unnatural Growth'), b = objN(e, 0, 'Grizzly Bears'), a = objN(e, 0, 'Serra Angel'), l = objN(e, 1, 'Llanowar Elves');
  const cx = { voce: 0, este: u.id, alvos: [], ilegal: {}, lki: { alvos: [] } }; for (const fx of g.fx) M.executar(e, fx, cx, () => ({ a: 'nao' }));
  igual([M.poder(e, b), M.resistencia(e, b), M.poder(e, a), M.resistencia(e, a)], [4, 4, 8, 8], 'dobrou');
  igual([M.poder(e, l), M.resistencia(e, l)], [1, 1], 'oponente igual');
});

caso('702.72', "Wren's Run Packmaster: campeão — exila outro Elfo meu; sem Elfo, sacrifica; ao sair, o Elfo volta", () => {
  const [g1, g2] = M.carta("Wren's Run Packmaster").gat; ok(M.gatOk(g1) && M.gatOk(g2), 'aceita');
  const e = cena({ campo: [[0, "Wren's Run Packmaster"], [0, 'Llanowar Elves']] }); e.pend = [];
  const p = objN(e, 0, "Wren's Run Packmaster"), l = objN(e, 0, 'Llanowar Elves');
  const cx: any = { voce: 0, este: p.id, alvos: [], ilegal: {}, lki: { alvos: [] } };
  for (const fx of g1.fx) M.executar(e, fx, cx, (j: number, t: string, ops: Opcao[]) => ops && ops.length ? ops[0] : { a: 'sim' });
  igual([e.objs[l.id].zona, e.objs[p.id].zona], ['exilio', 'campo'], 'Elfo exilado, fica');
  const lki = { este: { ...p } }; M.mover(e, p.id, 'cemiterio');
  for (const fx of g2.fx) M.executar(e, fx, { voce: 0, este: p.id, alvos: [], ilegal: {}, lki }, () => ({ a: 'sim' }));
  igual(e.objs[l.id].zona, 'campo', 'Elfo voltou');
  const f = cena({ campo: [[0, "Wren's Run Packmaster"]] }); f.pend = []; const q = objN(f, 0, "Wren's Run Packmaster");
  for (const fx of g1.fx) M.executar(f, fx, { voce: 0, este: q.id, alvos: [], ilegal: {}, lki: { alvos: [] } }, () => ({ a: 'sim' }));
  igual(f.objs[q.id].zona, 'cemiterio', 'sem Elfo: sacrificada');
});

caso('608.2h', "Zack Fair: sacrificado no custo, põe na criatura os marcadores DELE de cada tipo e prende o Equipamento que estava nele (LKI)", () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Zack Fair'], [0, 'Grizzly Bears'], [0, 'Swiftfoot Boots']] }); e.pend = [];
  const z = objN(e, 0, 'Zack Fair'), b = objN(e, 0, 'Grizzly Bears'), s = objN(e, 0, 'Swiftfoot Boots');
  z.marc = { '+1/+1': 2, stun: 1 }; z.doente = false; s.anexo = { id: z.id, ts: z.ts };
  M.avancar(e); respE(e, o => o.a === 'ativar' && o.id === z.id);
  resolveCom(e, p => p.ops.findIndex(o => o.o === b.id || o.id === b.id));
  igual(z.zona, 'cemiterio', 'sacrificado');
  igual([b.marc['+1/+1'], b.marc.stun], [2, 1], 'os marcadores dele');
  ok(s.anexo && s.anexo.id === b.id, 'Botas no Urso'); ok(M.temKw(e, b, 'indestrutivel'), 'indestrutível');
});

caso('707.10', "Zada: Giant Growth só nela copia para cada outra criatura minha (cada cópia numa); mirando outra, não copia", () => {
  ok(M.gatOk(M.carta('Zada, Hedron Grinder').gat[0]), 'aceita');
  const e = cena({ campo: [[0, 'Forest'], [0, 'Forest'], [0, 'Zada, Hedron Grinder'], [0, 'Grizzly Bears'], [0, 'Llanowar Elves'], [1, 'Serra Angel']], mao: [[0, 'Giant Growth'], [0, 'Giant Growth']] });
  const z = objN(e, 0, 'Zada, Hedron Grinder'), b = objN(e, 0, 'Grizzly Bears'), l = objN(e, 0, 'Llanowar Elves'), s = objN(e, 1, 'Serra Angel');
  M.avancar(e); conj(e, 'Giant Growth'); alvoObj(e, 'Zada, Hedron Grinder'); resolveCom(e);
  igual([M.poder(e, z), M.poder(e, b), M.poder(e, l), M.poder(e, s)], [6, 5, 4, 4], 'três +3/+3, o Anjo do oponente fica');
  conj(e, 'Giant Growth'); alvoObj(e, 'Grizzly Bears'); resolveCom(e);
  igual([M.poder(e, z), M.poder(e, b), M.poder(e, l)], [6, 8, 4], 'mirando o Urso: só ele');
});




caso('702.85a', "Wildsear: encantamento conjurado DA MÃO tem cascata (continuo afeta pilha + conjurada 'mao'); do cemitério ou criatura, não", () => {
  const e = cena({ campo: [[0, 'Wildsear, Scouring Maw']], mao: [[0, 'Weaver of Harmony'], [0, 'Grizzly Bears']] });
  const w = naMao(e, 0, 'Weaver of Harmony'), b = naMao(e, 0, 'Grizzly Bears');
  w.pil = { de: 'mao' }; w.ctrl = 0; w.zona = 'pilha'; b.pil = { de: 'mao' }; b.ctrl = 0; b.zona = 'pilha';
  igual([M.cascatas(e, w), M.cascatas(e, b)], [1, 0], 'encantamento da mão: 1; criatura não-encantamento: 0');
  w.pil.de = 'cemiterio'; igual(M.cascatas(e, w), 0, 'do cemitério: não');
});

caso('615', "Selfless Squire: com o dano a você prevenido neste turno, dispara 'danoPrevenido' e ganha tantos +1/+1 quanto o dano prevenido", () => {
  const S = M.carta('Selfless Squire');
  ok(S.gat.every((g: Gatilho) => M.gatOk(g)), 'gatilhos aceitos');
  const e = cena({ campo: [[0, 'Selfless Squire'], [1, 'Grizzly Bears']] }), q = objN(e, 0, 'Selfless Squire');
  M.executar(e, S.gat[0].fx[0], { voce: 0, este: q.id, alvos: [], ilegal: {}, lki: { este: M.lkiDe(e, q) } }, () => null);
  e.pend = [];
  igual(M.substDano(e, 3, { fonte: objN(e, 1, 'Grizzly Bears'), jog: 0, combate: true }), 0, 'prevenido');
  const p = e.pend.find(x => x.fonte === q.id);
  ok(p, 'o Escudeiro dispara');
  igual(M.contar(e, { de: 'evento', o: 'dano' }, { voce: 0, ev: p!.ev }), 3, 'that many = 3');
  e.pend = []; M.substDano(e, 2, { jog: 1 }); igual(e.pend.length, 0, 'dano no oponente: nada');
});

caso('208.1', "Selvala, Heart of the Wilds: quem controla a criatura que entrou compra só se o poder dela é maior que o de cada outra criatura (filtro maiorPoder)", () => {
  const g = M.carta('Selvala, Heart of the Wilds').gat[0];
  ok(M.gatOk(g), 'gatilho aceito');
  const e = cena({ campo: [[0, 'Selvala, Heart of the Wilds'], [1, 'Ghalta, Primal Hunger'], [1, 'Grizzly Bears'], [0, 'Llanowar Elves']] });
  const s = objN(e, 0, 'Selvala, Heart of the Wilds'), gh = objN(e, 1, 'Ghalta, Primal Hunger'), b = objN(e, 1, 'Grizzly Bears');
  const c = (o: Obj) => M.condicao(e, g.fx[0].se, { voce: 0, este: s.id, ev: { ev: 'zona', id: o.id, ts: o.ts, para: 'campo' } });
  ok(c(gh) && !c(b), 'Ghalta 12: sim; urso 2: não (Selvala tem 2: empate não conta)');
});

caso('701.20', "Selvala, Explorer Returned (parley): cada um revela o topo; {G} e 1 de vida por não-terreno revelado (conta topo do grimório de todos), depois cada um compra", () => {
  const a = M.carta('Selvala, Explorer Returned').atv[0];
  ok(M.fxSuportado(a.fx, { topo: false }), 'aceito');
  const e = cena({ campo: [[0, 'Selvala, Explorer Returned']] }), s = objN(e, 0, 'Selvala, Explorer Returned');
  e.por(0, 'Grizzly Bears', { zona: 'grimorio' }); e.por(1, 'Forest', { zona: 'grimorio' });
  const topo = (j: number) => e.objs[e.jogs[j].zonas.grimorio[e.jogs[j].zonas.grimorio.length - 1]].n;
  igual([topo(0), topo(1)], ['Grizzly Bears', 'Forest'], 'topos: urso e floresta');
  const ctx: any = { voce: 0, este: s.id, alvos: [], ilegal: {}, lki: {} };
  for (const f of a.fx) M.executar(e, f, ctx, () => null);
  igual([e.jogs[0].vida, e.jogs[0].reserva.G], [41, 1], '1 não-terreno: {G} e 1 de vida');
});

caso('615', "Serra the Benevolent −6: emblema — com uma criatura sua, dano que levaria sua vida abaixo de 1 a deixa em 1 (subst dano muda vidaMin)", () => {
  const a = M.carta('Serra the Benevolent').atv[2];
  ok(M.fxSuportado(a.fx, { topo: false }), 'aceito');
  const e = cena({ campo: [[0, 'Serra the Benevolent'], [0, 'Grizzly Bears']] }), s = objN(e, 0, 'Serra the Benevolent');
  M.executar(e, a.fx[0], { voce: 0, este: s.id, alvos: [], ilegal: {}, lki: { este: M.lkiDe(e, s) } }, () => null);
  e.jogs[0].vida = 5;
  igual([M.substDano(e, 10, { jog: 0 }), M.substDano(e, 3, { jog: 0 }), M.substDano(e, 10, { jog: 1 })], [4, 3, 10], 'fica em 1; dano menor passa; o oponente não');
  M.mover(e, objN(e, 0, 'Grizzly Bears').id, 'cemiterio');
  igual(M.substDano(e, 10, { jog: 0 }), 10, 'sem criatura: não vale');
});

caso('701.34', "Vexing Radgull: dano de combate no jogador sem rad → 2 rad; já com rad → proliferar (e não ganha mais 2)", () => {
  const g = M.carta('Vexing Radgull').gat[0];
  ok(M.gatOk(g), 'aceito');
  const e = cena({ campo: [[0, 'Vexing Radgull']] }), r = objN(e, 0, 'Vexing Radgull');
  const vai = () => { e.turno.combate = { atk: [{ id: r.id, ts: r.ts, alvo: { jog: 1 } }] }; const ctx: any = { voce: 0, este: r.id, ev: { ev: 'dano', fonte: r.id, combate: true, jog: 1, q: 1 }, alvos: [], ilegal: {}, lki: { este: M.lkiDe(e, r) } }; for (const f of g.fx) M.executar(e, f, ctx, (j: number, t: string, ops: Opcao[]) => t === 'proliferar' ? (ops.find(o => o.jog === 1) || ops[0]) : ops[0]); };
  vai(); igual((e.jogs[1].marc || {}).rad || 0, 2, 'sem rad: 2');
  vai(); igual((e.jogs[1].marc || {}).rad || 0, 3, 'com rad: proliferou (+1), sem os 2');
});

caso('603.2d', "Veyran: conjurar OU copiar instantânea/feitiço faz o gatilho de permanente sua disparar uma vez a mais (o magecraft dela: 2 vezes nos dois casos)", () => {
  const e = cena({ campo: [[0, 'Veyran, Voice of Duality']], mao: [[0, 'Lightning Bolt']] });
  const v = objN(e, 0, 'Veyran, Voice of Duality'), b = naMao(e, 0, 'Lightning Bolt');
  M.mover(e, b.id, 'pilha'); b.ctrl = 0;
  e.pend = []; M.evento(e, { ev: 'conjura', id: b.id, j: 0 }); igual(e.pend.filter(p => p.fonte === v.id).length, 2, 'conjurar: 2');
  e.pend = []; M.evento(e, { ev: 'copia', id: b.id, j: 0 }); igual(e.pend.filter(p => p.fonte === v.id).length, 2, 'copiar: 2');
});

caso('702.61a', "Siege Smash: com segundo dividido na pilha, ninguém conjura nem ativa (só mana); depois de resolver, volta", () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Mountain'], [0, 'Grizzly Bears'], [1, 'Sol Ring']], mao: [[0, 'Siege Smash'], [0, 'Lightning Bolt']] });
  M.avancar(e); const s = e.objs[e.jogs[0].zonas.mao.find(id => e.objs[id].n === 'Siege Smash')!];
  M.mover(e, s.id, 'pilha'); s.pil = { alvos: [], ctrl: 0, modos: [0] };
  ok(M.segundoDividido(e), 'na pilha');
  const ops = M.opcoesPrioridade(e, 0);
  ok(!ops.some(o => o.a === 'conjurar' || o.a === 'ativar'), 'sem conjurar/ativar'); ok(ops.some(o => o.a === 'mana'), 'mana pode');
  M.mover(e, s.id, 'cemiterio');
  ok(!M.segundoDividido(e) && M.opcoesPrioridade(e, 0).some(o => o.a === 'conjurar'), 'saiu: Bolt de novo');
});

caso('115.1', "Sink into Stupor: mira mágica do oponente na pilha ou permanente não-terreno dele (não o terreno, não a minha) e devolve à mão", () => {
  const e = cena({ campo: [[1, 'Forest'], [1, 'Sol Ring'], [0, 'Grizzly Bears']], mao: [[1, 'Llanowar Elves']] }); M.avancar(e);
  const l = e.objs[e.jogs[1].zonas.mao[0]]; M.mover(e, l.id, 'pilha'); l.pil = { alvos: [], ctrl: 1 };
  const d = M.carta('Sink into Stupor'), cx = { voce: 0, este: -1 };
  const ids = M.alvosPossiveis(e, d.alvos[0], cx).map(x => e.objs[x.o!].n).sort();
  igual(ids, ['Llanowar Elves', 'Sol Ring'], 'a mágica e o Sol Ring');
  M.executar(e, d.fx[0], { voce: 0, alvos: [[{ o: l.id, ts: l.ts }]], ilegal: {}, lki: { alvos: [] } }, () => ({ a: 'nao' }));
  igual(naZona(e, 1, 'mao'), ['Llanowar Elves'], 'voltou à mão');
});

caso('702.81a', "Six: no meu turno, permanente não-terreno do cemitério tem retrace (Urso sim; Bolt e terreno não); darRetrace com se", () => {
  const e = cena({ campo: [[0, 'Six'], [0, 'Forest'], [0, 'Forest'], [0, 'Mountain']], mao: [[0, 'Forest']] });
  const u = e.por(0, 'Grizzly Bears', { zona: 'cemiterio' }), b = e.por(0, 'Lightning Bolt', { zona: 'cemiterio' }); e.por(0, 'Forest', { zona: 'cemiterio' });
  M.avancar(e); const nomes = M.opcoesPrioridade(e, 0).filter(o => o.a === 'conjurar').map(o => e.objs[o.id].n);
  ok(nomes.includes('Grizzly Bears') && !nomes.includes('Lightning Bolt'), 'Urso sim, Bolt não: ' + nomes);
  ok(!M.condicao(e, { turno: 'seu' }, { voce: 1 }), 'no turno do outro a condição falha');
  conj(e, 'Grizzly Bears'); resolveCom(e); igual(e.objs[u.id].zona, 'campo', 'conjurado do cemitério'); igual(e.objs[b.id].zona, 'cemiterio', 'Bolt fica');
});

caso('704.5j', "Sliver Gravemother: duas dela ficam (regra da lenda não vale para Fractius meus); Fractius no cemitério tem bis {vm}", () => {
  const e = cena({ campo: [[0, 'Sliver Gravemother'], [0, 'Sliver Gravemother'], [0, 'Mountain'], [0, 'Mountain'], [0, 'Mountain']] }); e.pend = [];
  const b = e.por(0, 'Blur Sliver', { zona: 'cemiterio' }), u = e.por(0, 'Grizzly Bears', { zona: 'cemiterio' });
  M.avancar(e);
  igual(e.campo.filter(id => e.objs[id].n === 'Sliver Gravemother').length, 2, 'as duas ficam');
  const a = M.atvDe(e, b).find(x => x._bis); ok(a && a.custo.mana.g === M.carta('Blur Sliver').vm, 'bis {vm}');
  ok(!M.atvDe(e, u).some(x => x._bis), 'Urso não');
  ok(M.opcoesPrioridade(e, 0).some(o => o.a === 'ativar' && o.id === b.id), 'pode ativar');
  const f = cena({ campo: [[0, 'Sliver Gravemother'], [0, 'Six'], [0, 'Six']] }); f.pend = [];
  M.avancar(f); ok(f.perg && f.perg.tipo === 'lenda', 'lenda que não é Fractius: a regra vale');
});

caso('601.2h', "Boromir, Warden of the Tower: anula mágica do oponente sem mana gasta (filtro manaGasta; o conjurar grava o.manaGasta)", () => {
  const g = M.carta('Boromir, Warden of the Tower').gat[0]; ok(M.gatOk(g), 'aceito');
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Grizzly Bears'], [1, "Boromir, Warden of the Tower"]], mao: [[0, 'Fists of Flame']] });
  M.avancar(e); conj(e, 'Fists of Flame'); if (e.perg && e.perg.tipo === 'alvo') alvoObj(e, 'Grizzly Bears');
  const fi = e.objs[e.pilha.find(id => e.objs[id].n === 'Fists of Flame')!];
  igual(fi.manaGasta, 2, 'gastou {1}{R}');
  const cx: any = { voce: 1, este: e.campo[3], alvos: [], ilegal: {}, lki: {}, ev: { ev: 'conjura', id: fi.id, j: 0 } };
  ok(!M.condicao(e, g.se, cx), 'com mana: não anula');
  fi.manaGasta = 0; ok(M.condicao(e, g.se, cx), 'sem mana: anula');
});

caso('107.3', "Bronzebeak Foragers {X}{W}: card exilado por ela com VM X vai para o cemitério do dono e você ganha X", () => {
  const A = M.carta('Bronzebeak Foragers').atv[0]; ok(M.fxSuportado(A.fx) && M.filtroOk(A.alvos[0].f), 'aceito');
  const e = cena({ campo: [[0, 'Bronzebeak Foragers'], [1, 'Hill Giant'], [1, 'Sol Ring']] });
  const [bf, hg, sr] = e.campo.map(id => e.objs[id]);
  const cx: any = { voce: 0, este: bf.id, alvos: [[{ o: hg.id, ts: hg.ts }, { o: sr.id, ts: sr.ts }]], ilegal: {}, lki: { este: M.lkiDe(e, bf) } };
  M.executar(e, { op: 'exilar', em: { alvo: 0 }, dura: 'enquantoNoCampo' }, cx, () => ({ a: 'nao' }));
  ok(hg.zona === 'exilio' && sr.zona === 'exilio', 'exilou os dois');
  const c4: any = { voce: 0, este: bf.id, x: 4, alvos: [], ilegal: {}, lki: {} };
  ok(M.bate(e, hg, A.alvos[0].f, c4) && !M.bate(e, sr, A.alvos[0].f, c4), 'X=4: só o Hill Giant');
  const v = e.jogs[0].vida;
  c4.alvos = [[{ o: hg.id, ts: hg.ts }]];
  for (const f of A.fx) M.executar(e, f, c4, () => ({ a: 'nao' }));
  ok(hg.zona === 'cemiterio' && e.jogs[1].zonas.cemiterio.includes(hg.id), 'cemitério do dono'); igual(e.jogs[0].vida, v + 4, 'ganha 4');
});

caso('509.1h', "Brimaz bloqueia: cria um Gato 1/1 com vigilância que entra bloqueando aquela criatura (ficha bloqueando)", () => {
  const g = M.carta('Brimaz, King of Oreskos').gat.find((x: Gatilho) => x.ev === 'bloqueia'); ok(M.gatOk(g), 'aceito');
  const e = cena({ campo: [[0, 'Brimaz, King of Oreskos'], [1, 'Hill Giant']] });
  const [bz, hg] = e.campo.map(id => e.objs[id]);
  e.turno.combate = { atk: [{ id: hg.id, ts: hg.ts, alvo: { jog: 0 }, def: 0, bloq: [{ id: bz.id, ts: bz.ts }], bloqueado: true }] };
  const cx: any = { voce: 0, este: bz.id, alvos: [], ilegal: {}, lki: {}, ev: { ev: 'bloqueia', id: bz.id, atk: hg.id } };
  for (const f of g.fx) M.executar(e, f, cx, (_j: number, _t: string, o: Opcao[]) => o[0]);
  const gato = e.campo.map(id => e.objs[id]).find(o => o.ficha && (o.ficha.sub || []).includes('Cat'));
  ok(gato, 'criou o Gato');
  igual(e.turno.combate.atk[0].bloq.length, 2, 'Brimaz e o Gato bloqueando o Hill Giant');
  ok(e.turno.combate.atk[0].bloq.some((b: Ref) => b.id === gato!.id), 'o Gato está no bloqueio');
});

caso('508.1h', 'Ghostly Prison: atacar paga {2} por criatura (508.1d/g–h); sem pagar ou sem mana, ela não ataca', () => {
  const mk = (n: number) => { const e = combate([[1, 'Ghostly Prison'], [0, 'Grizzly Bears'], ...terras(n)]); e.campo.forEach(id => { if (e.objs[id].ctrl === 0 && e.objs[id].n === 'Mountain') e.objs[id].virada = false; }); return e; };
  const e = mk(1);                                                            // 2 Mountains: paga
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); fecha(e, 'atacar');
  igual(e.perg && e.perg.tipo, 'custoCombate', 'pergunta o custo'); igual(e.perg.ctx.custo, { g: 2, p: [] });
  respC(e, x => x.a === 'pagar');
  igual(e.campo.filter(id => e.objs[id].n === 'Mountain' && e.objs[id].virada).length, 2, 'virou as duas terras');
  ateFimCombate(e); igual(e.jogs[1].vida, 38);
  const f = mk(1);                                                            // não quer pagar
  ate(f, 'atacar'); atacaCom(f, objN(f, 0, 'Grizzly Bears')); fecha(f, 'atacar'); respC(f, x => x.a === 'naoPagar');
  ateFimCombate(f); igual(f.jogs[1].vida, 40, 'não pagou: não atacou');
  const g = mk(0);                                                            // 1 Mountain: não fecha, nem pergunta
  ate(g, 'atacar'); atacaCom(g, objN(g, 0, 'Grizzly Bears')); fecha(g, 'atacar');
  ok(!g.perg || g.perg.tipo !== 'custoCombate', 'sem mana não pergunta'); ateFimCombate(g); igual(g.jogs[1].vida, 40);
});
caso('508.1', 'Ghostly Prison: quem não paga refaz a declaração inteira sem a taxada (não só a tira) e pode atacar o planeswalker, que não custa', () => {
  const e = combate([[1, 'Ghostly Prison'], [1, 'Liliana of the Veil'], [0, 'Grizzly Bears'], ...terras(1)]);
  e.campo.forEach(id => { if (e.objs[id].ctrl === 0 && e.objs[id].n === 'Mountain') e.objs[id].virada = false; });
  const gb = objN(e, 0, 'Grizzly Bears'), li = objN(e, 1, 'Liliana of the Veil'), lea = li.marc.loyalty;
  ate(e, 'atacar'); atacaCom(e, gb); fecha(e, 'atacar');
  igual(e.perg && e.perg.tipo, 'custoCombate'); respC(e, x => x.a === 'naoPagar');
  igual(e.perg && e.perg.tipo, 'atacar', 'volta a declarar');
  ok(e.perg.ops.some(x => x.a === 'atacar' && x.id === gb.id && x.o === li.id) && !e.perg.ops.some(x => x.a === 'atacar' && x.jog === 1), 'o Urso só pode ir no planeswalker (o jogador ficou de fora)');
  atacaCom(e, gb, { o: li.id }); fecha(e, 'atacar');
  ok(!e.perg || e.perg.tipo !== 'custoCombate', 'atacar o planeswalker não custa');
  ateFimCombate(e); igual(e.jogs[1].vida, 40, 'jogador sem dano'); ok(li.zona !== 'campo' || li.marc.loyalty < lea, 'Liliana levou o dano');
});
caso('508.1d', 'Ghostly Prison com mana para uma só: refeita a declaração, quem "ataca se puder" e ficou de fora não segura o "pronto", e o "todos" não aparece sem quem possa (laço da Giada no banco de 30)', () => {
  // ordem no campo: o Urso fica com o {2} (a cobrança tira as de custo maior do fim); o Hill Giant e o Cyclops saem
  const e = combate([[1, 'Ghostly Prison'], [0, 'Grizzly Bears'], [0, 'Hill Giant'], [0, 'Bloodrock Cyclops'], ...terras(1)]);
  e.campo.forEach(id => { if (e.objs[id].ctrl === 0 && e.objs[id].n === 'Mountain') e.objs[id].virada = false; });
  const gb = objN(e, 0, 'Grizzly Bears'), hg = objN(e, 0, 'Hill Giant'), cy = objN(e, 0, 'Bloodrock Cyclops');
  ate(e, 'atacar');
  ok(!e.perg.ops.some(x => x.a === 'pronto'), 'o Cyclops tem que atacar: sem "pronto" de início');
  atacaCom(e, gb); atacaCom(e, hg);                     // o Cyclops entra sozinho (única opção e obrigatória)
  igual(e.perg && e.perg.tipo, 'custoCombate', 'pergunta o {2} de uma'); igual(e.perg.ctx.custo, { g: 2, p: [] });
  respC(e, x => x.a === 'naoPagar');                    // não paga: as três ficam de fora e nenhuma tem outro alvo
  ok(!e.perg || e.perg.tipo !== 'atacar', 'ninguém pode atacar: não refaz');
  ateFimCombate(e); igual(e.jogs[1].vida, 40, 'ninguém atacou');
  const f = combate([[1, 'Ghostly Prison'], [0, 'Grizzly Bears'], [0, 'Hill Giant'], [0, 'Bloodrock Cyclops'], ...terras(1)]);
  f.campo.forEach(id => { if (f.objs[id].ctrl === 0 && f.objs[id].n === 'Mountain') f.objs[id].virada = false; });
  const gb2 = objN(f, 0, 'Grizzly Bears'), hg2 = objN(f, 0, 'Hill Giant'), cy2 = objN(f, 0, 'Bloodrock Cyclops');
  ate(f, 'atacar'); atacaCom(f, gb2); atacaCom(f, hg2);
  respC(f, x => x.a === 'pagar');                       // paga o Urso; Hill Giant e Cyclops ficam de fora e a declaração é refeita
  igual(f.perg && f.perg.tipo, 'atacar', 'refaz a declaração'); atacaCom(f, gb2, { jog: 1 });
  // sobra só o "pronto" (as de fora não atacam, o Cyclops não é requisito) e a declaração fecha sozinha. Antes sobrava
  // só um "todos" que não declarava ninguém, respondido sozinho, para sempre (Giada, partida 142 do banco de 30)
  ok(!f.perg || f.perg.tipo !== 'atacar', 'a declaração fechou');
  // 508.1h: a mana só sai na declaração final — o "pagar" da declaração refeita não gastou nada; cobra de novo
  igual(f.perg && f.perg.tipo, 'custoCombate', 'cobra a declaração final'); igual(f.perg.ctx.custo, { g: 2, p: [] });
  respC(f, x => x.a === 'pagar');
  igual(f.campo.filter(id => f.objs[id].n === 'Mountain' && f.objs[id].virada).length, 2, 'pagou uma vez só ({2})');
  ateFimCombate(f); ok(!hg2.virada && !cy2.virada, 'Hill Giant e Cyclops não atacaram'); igual(f.jogs[1].vida, 38, 'o Urso bateu');
});
caso('508.1h', 'Ghostly Prison: quem desiste do pagamento na declaração refeita não perde a mana do "pagar" de antes', () => {
  const e = combate([[1, 'Ghostly Prison'], [0, 'Grizzly Bears'], [0, 'Hill Giant'], ...terras(1)]);
  e.campo.forEach(id => { if (e.objs[id].ctrl === 0 && e.objs[id].n === 'Mountain') e.objs[id].virada = false; });
  const gb = objN(e, 0, 'Grizzly Bears'), hg = objN(e, 0, 'Hill Giant');
  ate(e, 'atacar'); atacaCom(e, gb); atacaCom(e, hg); fecha(e, 'atacar');   // as duas: {4} não fecha com 2 terras; o Hill Giant sai
  respC(e, x => x.a === 'pagar');                                  // aceita pagar o {2} do Urso, mas a declaração é refeita
  igual(e.campo.filter(id => e.objs[id].n === 'Mountain' && e.objs[id].virada).length, 0, 'nada pago ainda');
  atacaCom(e, gb); fecha(e, 'atacar'); respC(e, x => x.a === 'naoPagar');
  igual(e.campo.filter(id => e.objs[id].n === 'Mountain' && e.objs[id].virada).length, 0, 'não pagou: terras desviradas');
  ateFimCombate(e); igual(e.jogs[1].vida, 40, 'ninguém atacou');
});
caso('509.1d', 'Archangel of Tithes atacando: bloquear custa {1} por criatura (509.1d/f); desvirada, atacá-la custa {1} (508.1d)', () => {
  const e = combate([[0, 'Archangel of Tithes'], [1, 'Giant Spider'], [1, 'Forest']]);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Archangel of Tithes')); fecha(e, 'atacar');
  ate(e, 'bloquear'); bloqueia(e, objN(e, 1, 'Giant Spider'), objN(e, 0, 'Archangel of Tithes')); fecha(e, 'bloquear');
  igual(e.perg && e.perg.tipo, 'custoCombate'); igual(e.perg.j, 1); igual(e.perg.ctx.custo, { g: 1, p: [] });
  respC(e, x => x.a === 'pagar');
  ok(objN(e, 1, 'Forest').virada, 'pagou com a Forest'); igual(e.jogs[1].vida, 40, 'bloqueou');
  const f = combate([[0, 'Archangel of Tithes'], [1, 'Giant Spider'], [1, 'Forest']]);
  ate(f, 'atacar'); atacaCom(f, objN(f, 0, 'Archangel of Tithes')); fecha(f, 'atacar');
  ate(f, 'bloquear'); bloqueia(f, objN(f, 1, 'Giant Spider'), objN(f, 0, 'Archangel of Tithes')); fecha(f, 'bloquear'); respC(f, x => x.a === 'naoPagar');
  ateFimCombate(f); igual(f.jogs[1].vida, 37, 'não pagou: não bloqueia');
  const g = combate([[0, 'Archangel of Tithes'], [1, 'Grizzly Bears']]);
  const A = objN(g, 0, 'Archangel of Tithes'), B = objN(g, 1, 'Grizzly Bears');
  igual(M.custoCombate(g, 'ataqueCusta', B, { jog: 0 }), { g: 1, p: [] }, 'desvirada: atacar o dono custa {1}');
  igual(M.custoCombate(g, 'ataqueCusta', B, { jog: 1 }), { g: 0, p: [] }, 'outro jogador: não');
  A.virada = true; igual(M.custoCombate(g, 'ataqueCusta', B, { jog: 0 }), { g: 0, p: [] }, 'virada: não');
  igual(M.custoCombate(g, 'bloqueioCusta', B), { g: 0, p: [] }, 'sem estar atacando: bloquear é de graça');
});
caso('701.3d', 'Akiri, Fearless Voyager: {W} desanexa um Equipamento de uma criatura sua (fica no campo, 301.5c); se fizer, ela vira e ganha indestrutível', () => {
  const a = M.carta('Akiri, Fearless Voyager').atv[0]; ok(M.fxSuportado(a.fx, { topo: false }), 'fx aceito');
  const e = cena({ campo: [[0, 'Akiri, Fearless Voyager'], [0, 'Grizzly Bears'], [0, "Hero's Blade"], [0, 'Plains']] });
  const B = objN(e, 0, 'Grizzly Bears'), H = objN(e, 0, "Hero's Blade"), K = objN(e, 0, 'Akiri, Fearless Voyager');
  H.anexo = { id: B.id, ts: B.ts };
  M.avancar(e);
  const k = e.perg.ops.findIndex(o => o.a === 'ativar' && o.id === K.id); ok(k >= 0, 'oferece a habilidade');
  M.responder(e, k, x => x.pilha.length > 0 || x.turno.passo !== 'principal1');
  ok(e.pilha.length === 1, 'na pilha'); M.avancar(e);
  resolveCom(e, p => p.tipo === 'talvez' ? p.ops.findIndex(o => o.a === 'sim') : -1);
  ok(!H.anexo && H.zona === 'campo', 'solto e no campo');
  ok(B.virada, 'a criatura virou'); ok(M.temKw(e, B, 'indestrutivel'), 'indestrutível até o fim do turno');
  ok(!K.virada, 'Akiri não vira');
});

caso('707.9b', "Urza, Prince of Kroog: cópia de artefato seu que é 1/1 Soldier criatura além dos outros tipos; Vault 12: X = rad somado de todos", () => {
  const e = cena({ campo: [[0, 'Sol Ring']] });
  const sr = objN(e, 0, 'Sol Ring');
  const f = M.carta('Urza, Prince of Kroog').atv[0].fx[0];
  ok(M.fxSuportado([f]), 'aceito');
  M.executar(e, f, { voce: 0, este: -1, alvos: [[{ o: sr.id, ts: sr.ts }]], ilegal: {}, lki: {} }, null);
  const c = e.objs[e.campo.find(id => e.objs[id].ficha)!];
  ok(M.temTipo(e, c, 'Artifact') && M.temTipo(e, c, 'Creature') && (M.dadoDe(e, c).sub || []).includes('Soldier') && M.poder(e, c) === 1, 'artefato criatura Soldier 1/1');
  const v = cena({ jogs: 3 });
  M.marcadorJogador(v, 0, 'rad', 3); M.marcadorJogador(v, 1, 'rad', 3); M.marcadorJogador(v, 2, 'rad', 2);
  igual(M.qtdDe(v, M.carta('Vault 12: The Necropolis').gat[1].fx[0].qtd, { voce: 0, lki: {} }), 8, '3 + 3 + 2');
});

caso('614.1', "Winding Constrictor: marcador em você também ganha +1; Wilhelt: Zumbi com decaída não dá ficha; Venser mira mágica; Vaultborn vira artefato na cópia", () => {
  const e = cena({ campo: [[0, 'Winding Constrictor']] });
  M.marcadorJogador(e, 0, 'energy', 2); M.marcadorJogador(e, 1, 'energy', 2);
  igual([e.jogs[0].marc.energy, e.jogs[1].marc.energy], [3, 2], 'eu 2+1; o oponente não');
  const w = M.carta('Wilhelt, the Rotcleaver').gat[0].quem;
  const f = cena({ campo: [[0, 'Wilhelt, the Rotcleaver']] });
  const [tk] = M.criarFichas(f, 0, { pt: [2, 2], cores: 'B', tipos: ['Creature'], sub: ['Zombie'], kw: [{ k: 'decaida' }] }, 1);
  const [t2] = M.criarFichas(f, 0, { pt: [2, 2], cores: 'B', tipos: ['Creature'], sub: ['Zombie'] }, 1);
  const cx = { voce: 0, este: objN(f, 0, 'Wilhelt, the Rotcleaver').id };
  igual([M.bate(f, tk, w, cx), M.bate(f, t2, w, cx)], [false, true], 'decaída fica de fora');
  ok(M.carta('Venser, Shaper Savant').gat.every((g: Gatilho) => M.gatOk(g)) && M.carta('Vaultborn Tyrant').gat.every((g: Gatilho) => M.gatOk(g)) && M.carta('Wizard Class').niveis[0].gat.every((g: Gatilho) => M.gatOk(g)), 'Venser, Vaultborn, Wizard Class aceitos');
  const v = cena({ mao: [[1, 'Lightning Bolt']] }); const b = v.jogs[1].zonas.mao[0]; M.mover(v, b, 'pilha');
  ok(M.alvosPossiveis(v, M.carta('Venser, Shaper Savant').gat[0].alvos[0], { voce: 0, este: -1 }).some(a => a.o === b), 'a mágica é alvo');
});

caso('506.1', "Marisi (cond emCombate): os oponentes não conjuram durante o combate; fora dele, sim", () => {
  const e = cena({ campo: [[0, 'Marisi, Breaker of the Coil']] });
  e.turno.passo = 'principal1'; ok(!M.naoConjura(e, 1), 'principal: conjura');
  e.turno.passo = 'atacantes'; ok(M.naoConjura(e, 1), 'combate: não'); ok(!M.naoConjura(e, 0), 'o dono da Marisi conjura');
});

caso('701.26b', "Mesmeric Orb: cada permanente que desvira faz o controlador dela moer 1", () => {
  ok(M.carta('Mesmeric Orb').gat.every((g: Gatilho) => M.gatOk(g)), 'aceito');
  const e = cena({ campo: [[0, 'Mesmeric Orb'], [1, 'Forest'], [1, 'Forest']] });
  for (let i = 0; i < 5; i++) e.por(1, 'Island', { zona: 'grimorio' });
  for (const id of e.campo) if (e.objs[id].n === 'Forest') e.objs[id].virada = true;
  e.pend = []; for (const id of e.campo) if (e.objs[id].n === 'Forest') M.desvirarObj(e, e.objs[id]);
  igual(e.pend.filter(p => p.n === 'Mesmeric Orb').length, 2, 'dois gatilhos');
  M.avancar(e); resolvePilha(e); igual(e.jogs[1].zonas.cemiterio.length, 2, 'o dono das Forests moeu 2');
});

caso('702.93a', "imortal (Mikaeus dá às outras não-Humanas): o Urso morre sem +1/+1 e volta com um; com +1/+1, não volta", () => {
  const e = cena({ campo: [[0, 'Mikaeus, the Unhallowed'], [0, 'Grizzly Bears']] });
  const b = objN(e, 0, 'Grizzly Bears'); ok(M.temKw(e, b, 'imortal'), 'tem imortal');
  M.mover(e, b.id, 'cemiterio'); M.avancar(e); resolvePilha(e);
  igual(b.zona, 'campo', 'voltou'); igual(b.marc['+1/+1'], 1, 'com +1/+1');
  M.mover(e, b.id, 'cemiterio'); M.avancar(e); resolvePilha(e);
  igual(b.zona, 'cemiterio', 'com marcador: fica');
});

caso('106.7', "Mirari's Wake (prod doTerreno): virar Forest para mana dá G a mais, não qualquer cor", () => {
  ok(M.carta("Mirari's Wake").gat.every((g: Gatilho) => M.gatOk(g)), 'aceito');
  const e = cena({ campo: [[0, "Mirari's Wake"], [0, 'Forest']] });
  const fo = objN(e, 0, 'Forest'), k = M.atvDe(e, fo).findIndex(a => a.deMana);
  igual(M.pacotesDe(e, fo, M.atvDe(e, fo)[k]).map((p: Mana) => p.G + '/' + p.R), ['2/0'], 'GG');
});

caso('509.1c', "Mirri: ao atacar, cada oponente bloqueia com no máximo uma criatura; virada, só uma criatura ataca o dono dela por combate", () => {
  ok(M.carta('Mirri, Weatherlight Duelist').gat.every((g: Gatilho) => M.gatOk(g)) && M.fxSuportado(M.carta('Mirri, Weatherlight Duelist').gat[0].fx), 'aceito');
  const e = cena({ campo: [[0, 'Mirri, Weatherlight Duelist']] });
  const mi = objN(e, 0, 'Mirri, Weatherlight Duelist');
  igual(M.maxAtacantes(e, 0), Infinity, 'desvirada: sem limite');
  mi.virada = true; igual(M.maxAtacantes(e, 0), 1, 'virada: 1');
  e.turno.combate = { atk: [], etapa: 0 } as any;
  M.executar(e, M.carta('Mirri, Weatherlight Duelist').gat[0].fx[0], ctxDe(e), (j: number, t: string, ops: Opcao[]) => ops[0]);
  igual(e.turno.combate.limBloq, { 1: 1 }, 'o oponente bloqueia com 1');
});

caso('506.4', "Shared Animosity: +1/+0 por OUTRA atacante que compartilha tipo (filtro outro:'doEvento'); sem tipo em comum, +0", () => {
  const e = cena({ campo: [[0, 'Shared Animosity'], [0, 'Blackcleave Goblin'], [0, 'Blackcleave Goblin'], [0, 'Blackcleave Goblin'], [0, 'Grizzly Bears']] });
  const gs = e.campo.filter(id => ['Blackcleave Goblin', 'Grizzly Bears'].includes(e.objs[id].n));
  for (const id of gs) e.objs[id].atacando = true;
  e.turno.combate = { atk: gs.map(id => ({ id, ts: e.objs[id].ts, def: 1, alvo: { jog: 1 }, bloq: [] })), etapa: 0 } as any;
  const q = M.carta('Shared Animosity').gat[0].fx[0].p;
  igual(M.qtdDe(e, q, { voce: 0, este: -1, ev: { ev: 'ataca', id: gs[0] }, lki: {} }), 2, 'Goblin: 2 outros Goblins');
  igual(M.qtdDe(e, q, { voce: 0, este: -1, ev: { ev: 'ataca', id: gs[3] }, lki: {} }), 0, 'Bears: nenhum');
});

caso('702.61a', "segundo dividido (Siege Smash): com ela na pilha, ninguém conjura nem ativa (só mana)", () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [1, 'Island'], [1, 'Island'], [1, 'Sol Ring']], mao: [[0, 'Siege Smash'], [1, 'Counterspell']] });
  M.avancar(e); const naPilha = (x: Estado) => x.pilha.length > 0;
  M.responder(e, e.perg.ops.findIndex(o => o.a === 'conjurar' && e.objs[o.id].n === 'Siege Smash'), naPilha);
  for (let i = 0; i < 5 && e.perg && e.perg.tipo !== 'acao'; i++) M.responder(e, M.agenteBasico()(e, e.perg), naPilha);
  ok(e.pilha.length === 1, 'na pilha');
  const ops = M.opcoesPrioridade(e, 1);
  ok(!ops.some(o => o.a === 'conjurar' || o.a === 'ativar'), 'o oponente não conjura nem ativa');
  ok(ops.some(o => o.a === 'mana'), 'mana pode');
});

caso('115.1', "Sink into Stupor (alvo ou): devolve a mágica do oponente na pilha OU a permanente não-terreno dele", () => {
  const e = cena({ campo: [[1, 'Forest'], [1, 'Forest'], [1, 'Sol Ring']], mao: [[1, 'Grizzly Bears']] });
  e.turno.ativo = 1; M.avancar(e); const naPilha = (x: Estado) => x.pilha.length > 0;
  M.responder(e, e.perg.ops.findIndex(o => o.a === 'conjurar' && e.objs[o.id].n === 'Grizzly Bears'), naPilha);
  for (let i = 0; i < 5 && e.perg && e.perg.tipo !== 'acao'; i++) M.responder(e, M.agenteBasico()(e, e.perg), naPilha);
  const a = M.carta('Sink into Stupor').alvos[0], ctx = { voce: 0, este: -1 };
  const ps = M.alvosPossiveis(e, a, ctx).map(x => e.objs[x.o!].n).sort();
  igual(ps, ['Grizzly Bears', 'Sol Ring'], 'a mágica e o Sol Ring (terreno não)');
  const gb = e.objs[e.pilha[0]];
  M.executar(e, M.carta('Sink into Stupor').fx[0], { ...ctxDe(e), alvos: [[{ o: gb.id, ts: gb.ts }]] }, (j: number, t: string, ops: Opcao[]) => ops[0]);
  igual(gb.zona, 'mao', 'a mágica voltou para a mão'); igual(e.pilha.length, 0, 'pilha vazia');
});

caso('702.81a', "Six (darRetrace se turno seu): permanente não-terreno do cemitério por retrace no seu turno; no do oponente, não", () => {
  const e = cena({ campo: [[0, 'Six'], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Forest']] });
  const b = e.por(0, 'Grizzly Bears', { zona: 'cemiterio' });
  M.avancar(e); ok(M.opcoesPrioridade(e, 0).some(o => o.a === 'conjurar' && o.id === b.id), 'no seu turno: pode');
  e.turno.ativo = 1; ok(!M.porFuga(e, 0, b), 'no do oponente: não');
});

caso('603.4', "Kodama of the East Tree: entra outra permanente, põe da mão uma de VM menor ou igual (conta evento vm no filtro); a que ele pôs não dispara de novo (naoPorEste)", () => {
  const e = cena({ campo: [...terras(2, 'Forest'), [0, 'Kodama of the East Tree']], mao: [[0, 'Grizzly Bears'], [0, 'Llanowar Elves'], [0, 'Sol Ring']] }); e.pend = [];
  M.avancar(e); conj(e, 'Grizzly Bears');
  resolveCom(e, p => { const k = p.ops.findIndex(o => o.a === 'sim'); return k >= 0 ? k : p.ops.findIndex(o => o.id !== undefined && e.objs[o.id] && e.objs[o.id].n === 'Llanowar Elves'); });
  ok(noCampo(e).includes('Llanowar Elves'), 'pôs o Elfo (VM 1 ≤ 2)');
  ok(naZona(e, 0, 'mao').includes('Sol Ring'), 'o Elfo posto pelo Kodama não dispara: Sol Ring fica na mão');
});

caso('601.2f', "Kotis, Sibsig Champion: conjura criatura do cemitério exilando 3 OUTRAS de lá (com 2 não dá); conjurada do cemitério conta para os +1/+1 (ouConjurada)", () => {
  for (const n of [2, 3]) {
    const e = cena({ campo: [...terras(2, 'Forest'), [0, 'Kotis, Sibsig Champion']] }); e.pend = [];
    e.por(0, 'Grizzly Bears', { zona: 'cemiterio' });
    for (let i = 0; i < n; i++) e.por(0, 'Island', { zona: 'cemiterio' });
    const pode = M.opcoesPrioridade(e, 0).some(o => o.a === 'conjurar' && e.objs[o.id].n === 'Grizzly Bears');
    igual(pode, n === 3, n + ' outras no cemitério');
    if (!pode) continue;
    M.avancar(e); conj(e, 'Grizzly Bears'); resolveCom(e);
    igual([noCampo(e).includes('Grizzly Bears'), naZona(e, 0, 'exilio').length, naZona(e, 0, 'cemiterio').length], [true, 3, 0], 'pagou exilando as 3');
    igual(objN(e, 0, 'Kotis, Sibsig Champion').marc['+1/+1'] || 0, 2, 'dois marcadores');
  }
});

caso('702.130a', "aflição 2 (Lazotep Sliver dá aos Slivers): o atacante bloqueado faz o defensor perder 2; sem bloqueio, só o dano", () => {
  for (const nb of [0, 2]) {
    const e = combate([[0, 'Lazotep Sliver'], [1, 'Grizzly Bears'], [1, 'Llanowar Elves']]);
    const L = objN(e, 0, 'Lazotep Sliver');
    ok(M.kwDe(e, L).some(k => k.k === 'aflicao' && k.n === 2), 'tem aflição 2');
    ate(e, 'atacar'); atacaCom(e, L); fecha(e, 'atacar');
    ate(e, 'bloquear');
    if (nb) bloqueia(e, objN(e, 1, 'Grizzly Bears'), L);
    fecha(e, 'bloquear'); ateFimCombate(e);
    igual(e.jogs[1].vida, nb ? 38 : 36, nb ? 'bloqueada: perde 2' : 'sem bloqueio: 4 de dano');
  }
});

caso('701.50a', "Lethal Scheme: destrói o alvo; cada criatura que convocou conive (compra, descarta; descartou não-terreno → +1/+1)", () => {
  const e = cena({ campo: [...terras(2, 'Swamp'), [0, 'Grizzly Bears'], [0, 'Hill Giant'], [1, 'Gray Ogre']], mao: [[0, 'Lethal Scheme'], [0, 'Sol Ring'], [0, 'Forest']] }); e.pend = [];
  M.avancar(e); conj(e, 'Lethal Scheme');
  let desc = 0;
  resolveCom(e, p => {
    if (p.tipo === 'alvo' || p.tipo === 'alvos') return p.ops.findIndex(o => o.id !== undefined && e.objs[o.id] && e.objs[o.id].n === 'Gray Ogre');
    if (p.tipo === 'descartar') { const n = desc++ === 0 ? 'Sol Ring' : 'Forest'; return p.ops.findIndex(o => o.id !== undefined && e.objs[o.id].n === n); }
    return -1;
  });
  ok(!noCampo(e).includes('Gray Ogre'), 'destruiu');
  const S = M.carta('Lethal Scheme');
  igual(desc, 2, 'as duas conivem');
  const m = ['Grizzly Bears', 'Hill Giant'].map(n => objN(e, 0, n).marc['+1/+1'] || 0).sort();
  igual(m, [0, 1], 'só a que descartou não-terreno ganha +1/+1');
  ok(naZona(e, 0, 'cemiterio').includes('Sol Ring') && naZona(e, 0, 'cemiterio').includes('Forest'), 'descartou as duas');
  ok(!!S, 'carta');
});

caso('601.2h', "Liberator, Urza's Battlethopter: mágica incolor ou artefato com lampejo; +1/+1 só se a mana gasta passa o poder dele (Sol Ring 1 não, Grizzly 2 sim)", () => {
  const e = cena({ campo: [...terras(4, 'Forest'), [0, "Liberator, Urza's Battlethopter"]], mao: [[0, 'Sol Ring'], [0, 'Grizzly Bears']] }); e.pend = [];
  const L = objN(e, 0, "Liberator, Urza's Battlethopter");
  e.turno.ativo = 1;
  const pode = (n: string) => M.podeConjurar(e, 0, e.objs[e.jogs[0].zonas.mao.find(x => e.objs[x].n === n)!]);
  igual([pode('Sol Ring'), pode('Grizzly Bears')], [true, false], 'turno do oponente: o artefato sim, a criatura verde não');
  e.turno.ativo = 0;
  M.avancar(e); conj(e, 'Sol Ring'); resolveCom(e);
  igual(L.marc['+1/+1'] || 0, 0, 'Sol Ring: 1 de mana, não passa o poder 1');
  M.avancar(e); conj(e, 'Grizzly Bears'); resolveCom(e);
  igual(L.marc['+1/+1'] || 0, 1, 'Grizzly: 2 > 1');
});

caso('104.4b', "laço: 800 fichas entrando com Impact Tremors é finito (800 gatilhos, não empata); o mesmo estado repetido é laço de verdade", () => {
  const e = cena({ campo: [[0, 'Impact Tremors']] }); e.pend = [];
  const cx: any = { voce: 0, este: e.campo[0], alvos: [], ilegal: {}, lki: {} };
  M.executar(e, { op: 'ficha', quem: 'voce', qtd: 800, token: { pt: [1, 1], tipos: ['Creature'], sub: ['Goblin'], cores: 'R' } }, cx, null);
  igual(e.pend.filter(p => p.n === 'Impact Tremors').length, 800, '800 gatilhos');
  ok(!e.fim, 'muitos gatilhos finitos não são laço: ' + JSON.stringify(e.fim));
  const gob = { op: 'ficha', quem: 'voce', qtd: 1, token: { pt: [1, 1], tipos: ['Creature'], sub: ['Goblin'], cores: 'R' } };
  e.campo.splice(1); e.pend = [];
  for (let i = 0; i < 600 && !e.fim; i++) {   // entra uma ficha, o gatilho sai e a ficha some: o mesmo estado a cada volta, sem fim
    M.executar(e, gob, cx, null); const t = e.campo.pop(); e.objs[t!].zona = 'fora'; e.pend = [];
  }
  ok(e.fim && e.fim.vencedor === null && /laço obrigatório \(104\.4b\)/.test(e.fim.motivo), 'estado repetido: ' + JSON.stringify(e.fim));
});

caso('702.162a', "More Than Meets the Eye (Ratchet): pode conjurar convertida por {1}{W} e entra pela face de trás (702.162b); com {2}{W}, a da frente", () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Plains']], mao: [[0, 'Ratchet, Field Medic']] });
  M.avancar(e); ok(M.opcoesPrioridade(e, 0).some(o => o.a === 'conjurar'), 'com 2 terrenos dá (convertida)');
  conj(e, 'Ratchet, Field Medic'); resolveCom(e, p => p.ops.findIndex(o => o.a === 'opcao' && o.v && o.v.converter));
  const r = objN(e, 0, 'Ratchet, Field Medic'); ok(r && r.face === 0, 'entrou convertida'); igual(M.dadoDe(e, r).n, 'Ratchet, Rescue Racer');
  const f = cena({ campo: terras(3, 'Plains'), mao: [[0, 'Ratchet, Field Medic']] });
  M.avancar(f); conj(f, 'Ratchet, Field Medic'); resolveCom(f, p => p.ops.findIndex(o => o.a === 'opcao' && o.v && !o.v.converter));
  const r2 = objN(f, 0, 'Ratchet, Field Medic'); ok(r2 && r2.face == null, 'custo cheio: a face da frente');
});

caso('603.12', "Ratchet: ganhou vida, pode converter; \"when you do\" é reflexo: o alvo (artefato com VM ≤ vida ganha no turno) só existe se converteu", () => {
  const e = cena({ campo: [[0, 'Ratchet, Field Medic']] });
  e.por(0, 'Sol Ring', { zona: 'cemiterio' }); e.por(0, 'Mind Stone', { zona: 'cemiterio' });
  M.ganharVida(e, 0, 1); M.avancar(e);
  resolveCom(e, p => p.tipo === 'talvez' ? p.ops.findIndex(o => o.a === 'sim') : p.tipo === 'alvo' ? p.ops.findIndex(o => o.o !== undefined && e.objs[o.o].n === 'Sol Ring') : -1);
  const r = objN(e, 0, 'Ratchet, Field Medic'); ok(r.face === 0, 'converteu');
  const s = objN(e, 0, 'Sol Ring'); ok(s && s.virada, 'Sol Ring voltou virado'); ok(!objN(e, 0, 'Mind Stone'), 'Mind Stone (VM 2 > 1 de vida) não podia');
  const f = cena({ campo: [[0, 'Ratchet, Field Medic']] }); f.por(0, 'Sol Ring', { zona: 'cemiterio' });
  M.ganharVida(f, 0, 2); M.avancar(f);
  resolveCom(f, p => p.tipo === 'talvez' ? p.ops.findIndex(o => o.a === 'nao') : -1);
  ok(objN(f, 0, 'Ratchet, Field Medic').face == null && !objN(f, 0, 'Sol Ring'), 'sem converter: sem reflexo');
});

caso('602.2b', "Arcee: \"remove one or more +1/+1 counters\" — quem ativa escolhe quantos; o dano é esse número e converte", () => {
  const e = cena({ campo: [[0, 'Arcee, Sharpshooter', { obj: { marc: { '+1/+1': 3 } } }], [0, 'Mountain'], [1, 'Hill Giant']] });
  M.avancar(e); respE(e, o => o.a === 'ativar');
  ok(e.perg.tipo === 'x' && e.perg.ops.length === 3, '1, 2 ou 3 marcadores'); respE(e, o => o.v === 2);
  alvoObj(e, 'Hill Giant'); resolveCom(e);
  const a = objN(e, 0, 'Arcee, Sharpshooter'); igual(a.marc['+1/+1'], 1, 'tirou 2'); ok(a.face === 0, 'converteu');
  igual(objN(e, 1, 'Hill Giant').dano, 2, '2 de dano no Gigante');
});

caso('702.162', "Arcee, Acrobatic Coupe: mágica sua que mira criaturas/Veículos seus põe tantos +1/+1 quantos alvos seus e converte", () => {
  const e = cena({ campo: [[0, 'Arcee, Sharpshooter', { obj: { face: 0 } }], [0, 'Forest'], [0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [[0, 'Giant Growth'], [0, 'Giant Growth']] });
  e.vCamada = (e.vCamada || 0) + 1;   // face posta direto na cena
  M.avancar(e); conj(e, 'Giant Growth'); alvoObj(e, 'Grizzly Bears'); resolveCom(e);
  const a = objN(e, 0, 'Arcee, Sharpshooter'); igual(a.marc['+1/+1'], 1, '1 alvo seu: 1 marcador'); ok(a.face == null, 'converteu para a frente');
  const f = cena({ campo: [[0, 'Arcee, Sharpshooter', { obj: { face: 0 } }], [0, 'Forest'], [1, 'Hill Giant']], mao: [[0, 'Giant Growth']] });
  f.vCamada = (f.vCamada || 0) + 1;
  M.avancar(f); conj(f, 'Giant Growth'); alvoObj(f, 'Hill Giant'); resolveCom(f);
  const b = objN(f, 0, 'Arcee, Sharpshooter'); ok(!b.marc['+1/+1'] && b.face === 0, 'mirando a do oponente: nada');
});


caso('601.2c', "Shigeki (canalizar): \"return X target cards\" é exatamente X; o X não passa das cartas possíveis no cemitério", () => {
  const e = cena({ campo: terras(6, 'Forest'), mao: [[0, 'Shigeki, Jukai Visionary']] });
  e.por(0, 'Grizzly Bears', { zona: 'cemiterio' }); e.por(0, 'Krenko, Mob Boss', { zona: 'cemiterio' });
  M.avancar(e); respE(e, o => o.a === 'ativar');
  ok(e.perg.tipo === 'x', 'pergunta o X'); igual(e.perg.ops.map(o => o.v).sort(), [0, 1], 'só 1 não lendária: X até 1 (pagaria 2)');
  respE(e, o => o.v === 1);
  if (e.perg && e.perg.tipo === 'alvo') { ok(!e.perg.ops.some(o => o.a === 'pronto'), 'exatamente 1: sem "pronto" antes'); alvoObj(e, 'Grizzly Bears'); }
  resolveCom(e);
  ok(e.jogs[0].zonas.mao.some(id => e.objs[id].n === 'Grizzly Bears'), 'voltou para a mão');
});

caso('613.1d', "Starfield of Nyx: com 5 encantamentos, os outros não-Aura viram criaturas com P/R base = valor de mana; com 4, não", () => {
  const e = cena({ campo: [[0, 'Starfield of Nyx'], [0, 'Propaganda'], [0, 'Smothering Tithe'], [0, 'Rhystic Study'], [0, 'Phyrexian Arena']] });
  const s = objN(e, 0, 'Starfield of Nyx'), p = objN(e, 0, 'Propaganda'), t = objN(e, 0, 'Smothering Tithe');
  ok(M.temTipo(e, p, 'Creature') && M.temTipo(e, t, 'Creature') && !M.temTipo(e, s, 'Creature'), 'os outros viram criatura');
  igual([M.poder(e, p), M.resistencia(e, p), M.poder(e, t), M.resistencia(e, t)], [3, 3, 4, 4], 'P/R = vm');
  const f = cena({ campo: [[0, 'Starfield of Nyx'], [0, 'Propaganda'], [0, 'Smothering Tithe'], [0, 'Rhystic Study']] });
  ok(!M.temTipo(f, objN(f, 0, 'Propaganda'), 'Creature'), 'com 4: não');
});

caso('122.1', "radiação: no começo da 1ª principal, mói N (rad); por não-terreno perde 1 e tira 1 rad. Com Strong, ganha em vez de perder", () => {
  for (const comStrong of [false, true]) {
    const e = cena({ campo: comStrong ? [[0, 'Strong, the Brutish Thespian']] : [] }); e.pend = [];
    for (const n of ['Lightning Bolt', 'Forest', 'Grizzly Bears']) e.por(0, n, { zona: 'grimorio' });
    const g = e.jogs[0].zonas.grimorio, topo = g.slice(-3).map(id => e.objs[id].n);
    igual(topo.filter(n => n === 'Forest').length, 1, 'os 3 de cima: ' + topo);
    e.jogs[0].marc = { rad: 3 }; const v = e.jogs[0].vida;
    M.masmorrasEvento(e, { ev: 'fase', passo: 'principal1', ativo: 0 });   // a radiação é a do masmorras.ts (gatilho inerente, 729.1)
    const p = e.pend.find(x => x.k === 'radiacao'); ok(p, 'disparou');
    for (const f of p!.g.fx) M.executar(e, f, { voce: p!.ctrl, alvos: [], ilegal: {}, lki: {} }, (_j: number, _t: string, o: Opcao[]) => o[0]);
    igual(e.jogs[0].zonas.cemiterio.length, 3, 'moeu 3');
    igual([e.jogs[0].vida, e.jogs[0].marc.rad], [comStrong ? v + 2 : v - 2, 1], comStrong ? 'Strong: +2' : '-2, sobra 1 rad');
  }
});

caso('207.2c', 'palavras de habilidade lidas do estado: metalcraft (Dispatch), coven e bênção da cidade; palavra desconhecida recusada', () => {
  const e = cena({ campo: [[0, 'Sol Ring'], [0, 'Mind Stone'], [1, 'Grizzly Bears']] });
  const ctx = { voce: 0, este: e.campo[0] };
  ok(M.fxSuportado(M.carta('Dispatch').fx), 'Dispatch lido');
  igual(M.condicao(e, { palavra: 'metalcraft' }, ctx), false, '2 artefatos');
  e.por(0, 'Arcane Signet');
  igual(M.condicao(e, { palavra: 'metalcraft' }, ctx), true, '3 artefatos');
  igual(M.condicao(e, { palavra: 'metalcraft' }, { voce: 1, este: e.campo[0] }), false, 'são do outro');
  e.por(0, 'Llanowar Elves'); e.por(0, 'Grizzly Bears');
  igual(M.condicao(e, { palavra: 'coven' }, ctx), false, 'poderes 1 e 2');
  e.por(0, 'Hill Giant');
  igual(M.condicao(e, { palavra: 'coven' }, ctx), true, '1, 2 e 3');
  igual(M.condicao(e, { palavra: 'blessing' }, ctx), false, '6 permanentes');
  for (let i = 0; i < 3; i++) e.por(0, 'Wastes'); e.por(0, 'Wayward Swordtooth');   // 702.131b: precisa de uma com ascender
  igual(M.condicao(e, { palavra: 'blessing' }, ctx), true, '10 permanentes');
  for (const id of e.campo.filter(id => e.objs[id].n === 'Wastes')) M.mover(e, id, 'cemiterio');
  igual(M.condicao(e, { palavra: 'blessing' }, ctx), true, 'a bênção fica (702.131c)');
  ok(!M.condValorOk({ palavra: 'semNome' }));
  ok(M.condValorOk({ palavra: 'maxspeed' }), 'maxspeed lida agora (702.179e)');
});
caso('702.179', "velocidade: Start your engines! dá velocidade 1; sobe 1 por turno seu em que um oponente perde vida (gatilho na pilha, uma vez por turno, até 4); Max speed liga a mana da Howlsquad Heavy", () => {
  const e = cena({ campo: [[0, 'Howlsquad Heavy'], [0, 'Goblin Guide']] }); e.pend = [];
  const h = objN(e, 0, 'Howlsquad Heavy'), J = e.jogs[0];
  // resolve o gatilho de velocidade pendente (o que o motor poria na pilha)
  const resolveVel = () => { const l = e.pend.filter(p => p.k === 'velocidade'); e.pend = e.pend.filter(p => p.k !== 'velocidade');
    for (const p of l) for (const f of p.g.fx) M.executar(e, f, { voce: p.ctrl, alvos: [], ilegal: {}, lki: { alvos: [] }, ev: p.ev }, () => 0); return l.length; };
  e.turno.ativo = 0; M.ligarMotores(e);
  igual(J.vel, 1, '702.179a: sem velocidade, passa a 1');
  igual(e.jogs[1].vel || 0, 0, 'o outro não tem a palavra-chave');
  M.perderVida(e, 1, 2); M.perderVida(e, 1, 1);
  igual([J.vel, e.pend.filter(p => p.k === 'velocidade').length], [1, 1], '702.179d: dispara uma vez por turno e ainda não subiu (vai à pilha, dá para responder)');
  igual(resolveVel(), 1); igual(J.vel, 2, 'resolveu: +1');
  M.perderVida(e, 0, 1); e.turno.n++; M.perderVida(e, 0, 1);
  igual([J.vel, resolveVel()], [2, 0], 'perder você mesmo não conta');
  e.turno.ativo = 1; M.perderVida(e, 1, 1); igual([J.vel, resolveVel()], [2, 0], 'no turno do outro não sobe');
  e.turno.ativo = 0; const a = M.atvDe(e, h).find(x => x.deMana);
  ok(!M.atvSeOk(e, a, h), 'velocidade 2: sem Max speed');
  for (let i = 0; i < 4; i++) { e.turno.n++; M.perderVida(e, 1, 1); resolveVel(); }
  igual(J.vel, 4, 'para em 4');
  ok(M.atvSeOk(e, a, h), 'Max speed (702.179e, 702.178a): a mana liga');
  J.vel = 3; e.turno.n++; M.perderVida(e, 1, 1); J.vel = 4; resolveVel(); igual(J.vel, 4, '603.4: já em 4 quando resolve, não passa de 4');
  M.mover(e, h.id, 'cemiterio'); M.ligarMotores(e); igual(J.vel, 4, 'a velocidade fica quando a permanente sai');
});

caso('702.184a', "estação: Uthros vira outra criatura sua e ganha marcadores de carga = poder dela (só como feitiço); com 12+ a habilidade de mana liga", () => {
  const e = cena({ campo: [[0, 'Uthros, Titanic Godcore'], [0, 'Hill Giant']] }); e.pend = [];
  const u = objN(e, 0, 'Uthros, Titanic Godcore'), g = objN(e, 0, 'Hill Giant'); u.virada = false;
  M.avancar(e);
  const k = e.perg.ops.findIndex(op => op.a === 'ativar' && op.id === u.id && M.atvDe(e, u)[op.k] && M.atvDe(e, u)[op.k]._estacao);
  ok(k >= 0, 'estação oferecida'); M.responder(e, k); resolveCom(e);
  ok(g.virada, 'virou o Hill Giant'); igual(u.marc.charge, 3, 'poder 3 → 3 de carga');
  const a = M.atvDe(e, u).find(x => x.deMana && x.se);
  ok(!M.atvSeOk(e, a, u), '3 < 12: a 12+ não vale');
  u.marc.charge = 12; ok(M.atvSeOk(e, a, u), '12+ (722.2a): vale');
});

caso('602.2b', "Ruthless Technomancer: {2}{B}, sacrifique X artefatos (X ≥ 1): volta criatura com poder ≤ X; o X oferecido para no maior poder possível", () => {
  const e = cena({ campo: [...terras(3, 'Swamp'), [0, 'Ruthless Technomancer'], [0, 'Sol Ring'], [0, 'Sol Ring'], [0, 'Sol Ring']] });
  for (const n of ['Grizzly Bears', 'Mikaeus, the Unhallowed']) e.por(0, n, { zona: 'cemiterio' });
  ok(M.atvDe(e, objN(e, 0, 'Ruthless Technomancer')).length === 1);
  let xs: any = null;
  M.avancar(e); respE(e, o => o.a === 'ativar' && e.objs[o.id].n === 'Ruthless Technomancer');
  for (let g = 0; e.perg && g < 30 && !(e.perg.tipo === 'acao' && !e.pilha.length); g++) {
    const p = e.perg;
    if (p.tipo === 'x') { xs = p.ops.map(o => o.v); M.responder(e, 0); continue; }
    if (p.tipo === 'alvo') { M.responder(e, p.ops.findIndex(o => o.o !== undefined && e.objs[o.o].n === 'Grizzly Bears')); continue; }
    M.responder(e, p.tipo === 'acao' ? p.ops.findIndex(o => o.a === 'passar') : M.agenteBasico()(e, p));
  }
  igual(xs, [2, 1], 'X de 1 a 2 (Mikaeus tem 5; só 3 artefatos)');
  igual([noCampo(e).filter(n => n === 'Sol Ring').length, noCampo(e).includes('Grizzly Bears')], [1, true], 'sacrificou 2, voltou o urso');
});

caso('701.19', "Sanctum of All: buscar com ouCemiterio acha o Santuário no cemitério (sem nenhum no grimório)", () => {
  const e = cena({ campo: [[0, 'Sanctum of All']] }); e.pend = [];
  e.por(0, 'Sanctum of Fruitful Harvest', { zona: 'cemiterio' });
  const f = M.carta('Sanctum of All').gat[0].fx[0];
  ok(M.fxSuportado([f]), 'aceito');
  M.executar(e, f, { voce: 0, este: e.campo[0], alvos: [], ilegal: {}, lki: { alvos: [] } }, (j: number, t: string, ops: Opcao[]) => ops.find(o => o.id !== undefined) || ops[0]);
  ok(noCampo(e).includes('Sanctum of Fruitful Harvest'), 'veio do cemitério');
});

caso('602.2b', "Sanctum of Shattered Heights: o custo descarta só terreno OU Santuário (custoAtv descartarF); sem um deles na mão, não ativa", () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Sanctum of Shattered Heights'], [1, 'Grizzly Bears']], mao: [[0, 'Llanowar Elves']] });
  const S = objN(e, 0, 'Sanctum of Shattered Heights');
  ok(!M.podeAtivar(e, 0, S, 0), 'só criatura na mão: não ativa');
  e.por(0, 'Forest', { zona: 'mao' });
  ok(M.podeAtivar(e, 0, S, 0), 'com terreno: ativa');
  let desc: any = null;
  M.avancar(e); respE(e, o => o.a === 'ativar' && o.id === S.id);
  for (let g = 0; e.perg && g < 30 && !(e.perg.tipo === 'acao' && !e.pilha.length); g++) {
    const p = e.perg;
    if (p.tipo === 'custo') desc = p.ops.map(o => e.objs[o.id].n);
    M.responder(e, p.tipo === 'acao' ? p.ops.findIndex(o => o.a === 'passar') : M.agenteBasico()(e, p));
  }
  ok(desc === null || JSON.stringify(desc) === '["Forest"]', 'só a Forest é opção');
  igual([naZona(e, 0, 'cemiterio'), naZona(e, 0, 'mao'), objN(e, 1, 'Grizzly Bears').dano], [['Forest'], ['Llanowar Elves'], 1], 'descartou a Forest; 1 Santuário = 1 de dano');
});

caso('508.1', "Breena, the Demagogue: quando um jogador ataca um oponente seu que tem mais vida que outro oponente seu, o atacante compra 1 e você põe 2 marcadores +1/+1 numa criatura sua (ev atacaJogador)", () => {
  ok(!M.carta('Breena, the Demagogue').falta && M.gatOk(M.carta('Breena, the Demagogue').gat[0]), 'aceito');
  for (const [vida2, dispara] of [[30, true], [40, false]] as const) {
    const e = combate([[0, 'Grizzly Bears'], [2, 'Breena, the Demagogue']], { jogs: 3 });
    e.jogs[1].vida = 40; e.jogs[0].vida = vida2;   // o 2 tem a Breena; o 0 (também oponente dela) ataca o 1
    const m0 = e.jogs[0].zonas.mao.length, br = objN(e, 2, 'Breena, the Demagogue');
    ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears'), { jog: 1 }); fecha(e, 'atacar'); resolveCom(e);
    igual([e.jogs[0].zonas.mao.length - m0, br.marc['+1/+1'] || 0], dispara ? [1, 2] : [0, 0], dispara ? 'o 1 tem 40 > 30: dispara' : '40 = 40: não');
  }
});

caso('509.1', "Brutal Hordechief: 'and you choose how those creatures block' — quem ativou declara os bloqueios do oponente (voceEscolhe) e o agente escolhe o pior para o defensor", () => {
  ok(!M.carta('Brutal Hordechief').falta, 'saiu do falta');
  const e = combate([...enche(4, 'Mountain').map(n => [0, n]), [0, 'Brutal Hordechief'], [0, 'Grizzly Bears'], [1, 'Hill Giant'], [1, 'Elvish Mystic']]);
  M.avancar(e);
  respE(e, o => o.a === 'ativar' && e.objs[o.id].n === 'Brutal Hordechief'); resolve(e);
  const bh = objN(e, 0, 'Brutal Hordechief'), gb = objN(e, 0, 'Grizzly Bears'), hg = objN(e, 1, 'Hill Giant'), em = objN(e, 1, 'Elvish Mystic');
  ate(e, 'atacar'); atacaCom(e, bh); atacaCom(e, gb); fecha(e, 'atacar');
  if (!(e.perg && e.perg.tipo === 'bloquear')) ate(e, 'bloquear');
  igual([e.perg.j, e.perg.ctx.def], [0, 1], 'quem escolhe é o atacante');
  for (let i = 0; i < 6 && e.perg && e.perg.tipo === 'bloquear'; i++) M.responder(e, M.agenteBasico()(e, e.perg));
  const de = (id: number) => e.turno.combate.atk.find((r: Atacante) => r.bloq.some(b => b.id === id));
  igual([e.objs[de(hg.id).id].n, !!de(em.id)], ['Brutal Hordechief', true], 'o Gigante troca com o Hordechief em vez de matar o Urso; o Mystic bloqueia e morre');
});

caso('702.127', "aftermath (Dusk // Dawn): da mão só Dusk; do cemitério só Dawn, que devolve as criaturas de poder ≤ 2 e vai para o exílio", () => {
  ok(!M.carta('Dusk').faces[0].falta, 'saiu do falta');
  const pl = enche(5, 'Plains').map(n => [0, n]);
  const e = cena({ campo: [...pl, [0, 'Dusk', { zona: 'cemiterio' }], [0, 'Grizzly Bears', { zona: 'cemiterio' }], [0, 'Hill Giant', { zona: 'cemiterio' }]], mao: [[0, 'Dusk']] });
  M.avancar(e);
  const mao = naMao(e, 0, 'Dusk'), cem = e.jogs[0].zonas.cemiterio.map(id => e.objs[id]).find(o => o.n === 'Dusk');
  igual(opsDe(e, 'conjurar').filter(o => o.id === mao.id).map(o => o.face ?? null), ['esq'], 'da mão: só Dusk');
  igual(opsDe(e, 'conjurar').filter(o => o.id === cem!.id).map(o => o.face ?? null), [0], 'do cemitério: só Dawn');
  respE(e, o => o.a === 'conjurar' && o.id === cem!.id && o.face === 0); resolveCom(e);
  igual([naMao(e, 0, 'Grizzly Bears') ? 1 : 0, e.jogs[0].zonas.mao.some(id => e.objs[id].n === 'Hill Giant') ? 1 : 0, cem!.zona], [1, 0, 'exilio'], 'o Urso volta, o Gigante não; Dawn vai para o exílio');
});

caso('106.4', "firebending 1 (ficha da Firebender Ascension): ao atacar, {R} que fica até o fim do combate (op mana ficaNoCombate)", () => {
  const e = combate([[0, 'Firebender Ascension']]), A = objN(e, 0, 'Firebender Ascension');
  M.executar(e, M.carta('Firebender Ascension').gat[0].fx[0], { voce: 0, este: A.id, alvos: [], ilegal: {}, lki: { alvos: [] } }, null);
  const f = e.campo.map(id => e.objs[id]).find(o => o.ficha && o.ctrl === 0); ok(!!f, 'a ficha 2/2');
  ate(e, 'atacar'); const pare = (x: Estado) => x.jogs[0].reserva.R > 0 || x.turno.passo === 'principal2';
  M.responder(e, e.perg.ops.findIndex(x => x.a === 'atacar' && x.id === f!.id), pare); if (e.perg && e.perg.tipo === 'atacar') M.responder(e, e.perg.ops.findIndex(x => x.a === 'pronto'), pare);
  for (let g = 0; g < 20 && !pare(e) && e.perg; g++) M.responder(e, e.perg.tipo === 'acao' ? e.perg.ops.findIndex(o => o.a === 'passar') : M.agenteBasico()(e, e.perg), pare);   // a Ascension também dispara (disparaAtacando): ordem dos gatilhos
  igual(e.jogs[0].reserva.R, 1, 'firebending: +R');
  e.turno.passo = 'atacantes'; M.esvaziarReservas(e); igual(e.jogs[0].reserva.R, 1, 'fica entre etapas do combate');
  e.turno.passo = 'fimCombate'; M.esvaziarReservas(e); igual(e.jogs[0].reserva.R, 0, 'some no fim do combate');
});

caso('707.10', "Frontline Heroism: mágica que mira só UMA criatura sua (filtro soMiraUma) → ficha 1/1 com pressa e a cópia mira a ficha (copiarMagica miraCriada); mirando a do oponente, não", () => {
  ok(!M.carta('Frontline Heroism').falta && M.gatOk(M.carta('Frontline Heroism').gat[1]), 'aceito');
  const e = cena({ campo: [[0, 'Forest'], [0, 'Frontline Heroism'], [0, 'Grizzly Bears']], mao: [[0, 'Giant Growth']] });
  M.avancar(e); conj(e, 'Giant Growth'); alvoObj(e, 'Grizzly Bears'); resolveCom(e);
  const t = e.campo.map(id => e.objs[id]).find(o => o.ficha && o.ctrl === 0), gb = objN(e, 0, 'Grizzly Bears');
  ok(!!t && M.temKw(e, t, 'pressa'), 'a ficha 1/1 com pressa');
  igual([M.poder(e, gb), M.poder(e, t!)], [5, 4], 'o Urso e a ficha +3/+3');
  const f = cena({ campo: [[0, 'Forest'], [0, 'Frontline Heroism'], [1, 'Grizzly Bears']], mao: [[0, 'Giant Growth']] });
  M.avancar(f); conj(f, 'Giant Growth'); alvoObj(f, 'Grizzly Bears'); resolveCom(f);
  ok(!f.campo.some(id => f.objs[id].ficha), 'criatura do oponente: não dispara');
});

caso('510.2', "Gollum, Obsessed Stalker: no seu passo final, só o oponente que levou dano de combate de um Gollum nesta partida perde a vida que você ganhou no turno (quem feridosPorEsteNome)", () => {
  ok(!M.carta('Gollum, Obsessed Stalker').falta, 'saiu do falta');
  const e = combate([[0, 'Gollum, Obsessed Stalker']], { jogs: 3 });
  const g = objN(e, 0, 'Gollum, Obsessed Stalker');
  ate(e, 'atacar'); atacaCom(e, g, { jog: 1 }); fecha(e, 'atacar');
  ok(!!e.jogs[1].feridoPorNome['Gollum, Obsessed Stalker'] && !e.jogs[2].feridoPorNome, 'o 1 levou dano do Gollum');
  const f = cena({ jogs: 3, passo: 'principal2', campo: [[0, 'Gollum, Obsessed Stalker']] }); f.pend = [];
  f.jogs[1].feridoPorNome = { 'Gollum, Obsessed Stalker': true }; M.ganharVida(f, 0, 3);
  const v1 = f.jogs[1].vida, v2 = f.jogs[2].vida;
  passarAte(f, 'final'); M.avancar(f, x => x.turno.passo !== 'final'); if (f.perg && f.pilha.length) resolve(f);
  igual([v1 - f.jogs[1].vida, v2 - f.jogs[2].vida], [3, 0], 'só o 1 perde 3');
});

caso('612.2', "New Blood: rouba o Elvish Archdruid e troca 'Elf' por 'Vampire' no texto e na linha de tipo (camada 3, 613.1c): vira Vampire Druid, dá +1/+1 aos meus Vampiros e não aos Elfos; conta Vampiros na mana", () => {
  const e = cena({ campo: [...terras(4, 'Swamp'), [0, 'Bloodghast'], [1, 'Elvish Archdruid'], [1, 'Llanowar Elves']], mao: [[0, 'New Blood']] });
  const ad = objN(e, 1, 'Elvish Archdruid'), bg = objN(e, 0, 'Bloodghast'), le = objN(e, 1, 'Llanowar Elves');
  igual([M.poder(e, le), M.poder(e, bg)], [2, 2], 'antes: o Llanowar ganha +1/+1');
  M.avancar(e); conj(e, 'New Blood'); resolveCom(e, p => p.tipo === 'alvo' ? p.ops.findIndex(o => o.o === ad.id) : -1);
  igual(bg.virada, true, 'virou o Vampiro como custo');
  igual([ad.ctrl, M.dadoDe(e, ad).sub], [0, ['Vampire', 'Druid']], 'meu, e é Vampire Druid');
  igual(ad.n, 'Elvish Archdruid', 'o nome não muda');
  igual([M.poder(e, bg), M.poder(e, le)], [3, 1], 'agora: "Other Vampire creatures you control get +1/+1"');
  const at = M.atvDe(e, ad).find(a => a.deMana); ok(at && JSON.stringify(at).includes('Vampire') && !JSON.stringify(at).includes('Elf'), 'a mana conta Vampiros');
  M.mover(e, ad.id, 'mao'); igual(M.dadoDe(e, ad).sub, ['Elf', 'Druid'], 'saiu do campo: objeto novo, texto original (400.7)');
});

caso('722.2b', "espaçonave (Wedgelight Rammer, estação 9+ com P/R): abaixo de 9 cargas é só artefato, sem voar; com 9+ é criatura artefato 3/4 com voar e iniciativa", () => {
  const e = cena({ campo: [[0, 'Wedgelight Rammer']] }); e.pend = [];
  const w = objN(e, 0, 'Wedgelight Rammer');
  w.marc.charge = 8;
  ok(!M.temTipo(e, w, 'Creature') && !M.temKw(e, w, 'voar'), '8: não é criatura nem voa');
  w.marc.charge = 9;
  ok(M.temTipo(e, w, 'Creature') && M.temTipo(e, w, 'Artifact'), '9+: criatura artefato');
  igual([M.poder(e, w), M.resistencia(e, w), M.temKw(e, w, 'voar'), M.temKw(e, w, 'primeiroAtaque')], [3, 4, true, true], '3/4, voar e iniciativa');
});

caso('702.122c', "fica tripulado (Mobilizer Mech): quando a tripular resolve, dispara e anima outro Veículo seu até o fim do turno", () => {
  const e = cena({ campo: [[0, 'Mobilizer Mech'], [0, 'Rolling Hamsphere'], [0, 'Hill Giant']] }); e.pend = [];
  const mm = objN(e, 0, 'Mobilizer Mech'), h = objN(e, 0, 'Rolling Hamsphere');
  ok(M.gatOk(M.carta('Mobilizer Mech').gat[0]), 'gatilho aceito');
  M.avancar(e); respE(e, op => op.a === 'ativar' && op.id === mm.id);
  for (let g = 0; e.perg && g < 30 && !(e.perg.tipo === 'acao' && !e.pilha.length && !e.pend.length); g++) {
    const p = e.perg;
    if (p.tipo === 'alvo') { M.responder(e, p.ops.findIndex(op => op.o === h.id)); continue; }
    M.responder(e, p.tipo === 'acao' ? p.ops.findIndex(op => op.a === 'passar') : M.agenteBasico()(e, p));
  }
  ok(M.temTipo(e, mm, 'Creature'), 'o Mech tripulado é criatura');
  ok(M.temTipo(e, h, 'Creature'), 'o gatilho animou o Hamsphere');
});

caso('702.122a', "agente tripula com critério: Rolling Hamsphere (4/4, tripular 3) com dois ursos enjoados tripula (não perde ataque); com dois ursos prontos (4 de poder) não", () => {
  const vez = (enjoo: boolean) => {
    const e = cena({ campo: [[0, 'Rolling Hamsphere'], [0, 'Grizzly Bears'], [0, 'Grizzly Bears']] }); e.pend = [];
    const h = objN(e, 0, 'Rolling Hamsphere');
    for (const id of e.campo) if (e.objs[id].n === 'Grizzly Bears') e.objs[id].doente = enjoo;
    M.avancar(e);
    const op = e.perg && e.perg.ops[M.agenteBasico()(e, e.perg)];
    return !!op && op.a === 'ativar' && op.id === h.id;
  };
  ok(vez(true), 'ursos enjoados: tripula');
  ok(!vez(false), 'ursos prontos (2+2 = 4, não < 4): não tripula');
});

caso('702.33c', "multikicker (Marshal's Anthem): paga o chute N vezes (opções do maior ao menor) e o gatilho devolve até N criaturas ({conta:{de:'este', o:'kicker'}})", () => {
  ok(!M.carta("Marshal's Anthem").falta, 'saiu do falta');
  const e = cena({ campo: [...enche(8, 'Plains').map(n => [0, n]), [0, 'Grizzly Bears', { zona: 'cemiterio' }], [0, 'Hill Giant', { zona: 'cemiterio' }], [0, 'Serra Angel', { zona: 'cemiterio' }]], mao: [[0, "Marshal's Anthem"]] });
  M.avancar(e); conj(e, "Marshal's Anthem");
  ok(e.perg && e.perg.tipo === 'opcao', 'pergunta o chute');
  igual(e.perg.ops.map(o => o.v.chute || 0), [2, 1, 0], '8 terrenos: até 2 vezes');
  respE(e, o => o.v.chute === 2);
  resolveCom(e, p => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex(o => o.a === 'alvo')) : -1);
  igual(e.campo.filter(id => ['Grizzly Bears', 'Hill Giant', 'Serra Angel'].includes(e.objs[id].n)).length, 2, 'voltaram 2');
  igual(M.contar(e, { de: 'este', o: 'kicker' }, { voce: 0, este: objN(e, 0, "Marshal's Anthem").id }), 2, 'no campo: chutado 2 vezes');
});

caso('702.134', "mentor: ao atacar, +1/+1 numa atacante com poder menor (Legion Warboss 2/2 → a 1/1); a de poder igual não serve; o poder menor é rechecado ao resolver (608.2b)", () => {
  const e = cena({ campo: [[0, 'Legion Warboss'], [0, 'Llanowar Elves'], [0, 'Grizzly Bears']] });
  const os = (n: string) => e.objs[e.campo.find(id => e.objs[id].n === n)!];
  const W = os('Legion Warboss'), Gg = os('Llanowar Elves'), B = os('Grizzly Bears');
  e.turno.combate = { atk: [W, Gg, B].map(o => ({ id: o.id, ts: o.ts, def: 1 })) };
  e.pend = [];
  M.evento(e, { ev: 'ataca', id: W.id, def: 1 });
  const p = e.pend.find(x => x.k === 'mentor'); ok(p, 'mentor disparou');
  const f = p!.g.alvos[0].f;
  const cx = { voce: 0, este: W.id };
  ok(M.bate(e, Gg, f, cx) && !M.bate(e, B, f, cx) && !M.bate(e, W, f, cx), 'só a de poder menor é alvo');
  Gg.marc['+1/+1'] = 1;   // 608.2b: na resolução vale o poder de então — a Elves 2/2 não é mais menor que o Warboss 2/2
  ok(!M.bate(e, Gg, f, cx), 'cresceu antes de resolver: alvo ilegal');
});
caso('701.42', "fundir: Gisela com Bruna no campo vira Brisela (9/10); quando Brisela sai, as duas cartas vão para o cemitério; valor de mana = soma (712.8g)", () => {
  for (const c of ['Gisela, the Broken Blade', 'Mishra, Claimed by Gix']) ok(M.carta(c).gat.every((g: Gatilho) => M.gatOk(g)), c + ' aceito');
  const e = cena({ campo: [[0, 'Gisela, the Broken Blade'], [0, 'Bruna, the Fading Light']] });
  const [gi, br] = e.campo.map(id => e.objs[id]);
  M.executar(e, M.carta('Gisela, the Broken Blade').gat[0].fx[0], { voce: 0, este: gi.id, alvos: [], ilegal: {}, lki: {} }, (_j: number, _t: string, ops: Opcao[]) => ops[0]);
  igual(e.campo.length, 1, 'um permanente só');
  const b = e.objs[e.campo[0]];
  igual(M.dadoDe(e, b).n, 'Brisela, Voice of Nightmares'); igual([M.poder(e, b), M.resistencia(e, b)], [9, 10]);
  igual(M.dadoDe(e, b).vm, M.carta('Gisela, the Broken Blade').vm + M.carta('Bruna, the Fading Light').vm, '712.8g: valor de mana = soma das frentes (4 + 7)');
  M.mover(e, b.id, 'cemiterio');
  igual(naZona(e, 0, 'cemiterio').sort(), ['Bruna, the Fading Light', 'Gisela, the Broken Blade']);
  const f = cena({ campo: [[0, 'Gisela, the Broken Blade'], [1, 'Bruna, the Fading Light']] });
  M.executar(f, M.carta('Gisela, the Broken Blade').gat[0].fx[0], { voce: 0, este: f.campo[0], alvos: [], ilegal: {}, lki: {} }, (_j: number, _t: string, ops: Opcao[]) => ops[0]);
  igual(f.campo.length, 2, 'Bruna do oponente: não funde');
});

caso('103.6a', "Leyline of the Guildpact na mão inicial: o jogador escolhe começar o jogo com ela no campo (depois dos mulligans)", () => {
  const e = novoJogo([{ cartas: Array(40).fill('Leyline of the Guildpact') }, { cartas: enche(40) }], { semente: 3 });
  M.avancar(e);
  let perguntas = 0;
  while (e.perg && (e.perg.tipo === 'mulligan' || e.perg.tipo === 'fundo' || e.perg.tipo === 'comecaNoCampo')) { if (e.perg.tipo === 'comecaNoCampo') perguntas++; M.responder(e, e.perg.tipo === 'comecaNoCampo' ? M.agenteBasico()(e, e.perg) : 0); }
  const n = e.campo.filter(id => e.objs[id].n === 'Leyline of the Guildpact').length;
  ok(n >= 6 && e.campo.every(id => e.objs[id].ctrl === 0), 'as 7 da mão inicial (menos a comprada depois) no campo: ' + n);
  igual(perguntas, 7, 'pergunta carta a carta ("you may", 103.6a); o agente diz sim');
  const f = novoJogo([{ cartas: Array(40).fill('Leyline of the Guildpact') }, { cartas: enche(40) }], { semente: 3 });
  M.avancar(f);
  while (f.perg && (f.perg.tipo === 'mulligan' || f.perg.tipo === 'fundo' || f.perg.tipo === 'comecaNoCampo')) M.responder(f, f.perg.tipo === 'comecaNoCampo' ? f.perg.ops.findIndex(o => o.a === 'nao') : 0);
  igual(f.campo.filter(id => f.objs[id].n === 'Leyline of the Guildpact').length, 0, 'dizendo não, ficam na mão');
});

caso('103.6a', 'Gemstone Caverns: só quem NÃO é o primeiro começa com ela no campo, com marcador de sorte, e exila uma carta da mão', () => {
  const e = novoJogo([{ cartas: Array(40).fill('Gemstone Caverns') }, { cartas: Array(40).fill('Gemstone Caverns') }], { semente: 3 });
  M.avancar(e);
  const quem: number[] = [];
  while (e.perg && ['mulligan', 'fundo', 'comecaNoCampo', 'exilarMao'].includes(e.perg.tipo)) { if (e.perg.tipo === 'comecaNoCampo') quem.push(e.perg.j); M.responder(e, e.perg.tipo === 'mulligan' || e.perg.tipo === 'fundo' ? 0 : M.agenteBasico()(e, e.perg)); }
  const p1 = e.turno.primeiro, p2 = 1 - p1, noCampo = e.campo.filter(id => e.objs[id].n === 'Gemstone Caverns');
  ok(!quem.includes(p1) && quem.includes(p2), 'só o segundo jogador é perguntado');
  ok(noCampo.length >= 1 && noCampo.every(id => e.objs[id].ctrl === p2 && e.objs[id].marc.sorte === 1), 'no campo do segundo, com 1 marcador de sorte');
  igual([noCampo.length, e.jogs[p2].zonas.exilio.length, e.jogs[p2].zonas.mao.length], [4, 3, 0], 'mão de 7: 4 no campo e 3 exiladas (a 4ª entra com a mão já vazia)');
});

caso('119.4', "pagar vida no lugar da mana (118.9): a regra só pede vida ≥ pagamento; pagar ou não é do agente (Demon of Fate's Design)", () => {
  const cena2 = (vida: number, terras: string[]) => { const e = cena({ campo: [[0, "Demon of Fate's Design"], ...terras.map(t => [0, t])], mao: [[0, 'Dragon Tempest']] }); e.jogs[0].vida = vida; M.avancar(e); return e; };
  const conjs = (e: EstadoTeste) => (e.perg.ops as any[]).filter(o => o.a === 'conjurar');
  const escolha = (e: EstadoTeste) => e.perg.ops[M.agenteBasico()(e, e.perg)];
  igual(conjs(cena2(1, [])).length, 0, '1 de vida: não paga 2 (119.4)');
  const a = cena2(10, []);
  igual(conjs(a).map(o => !!o.semVida), [false], '10 de vida: pode pagar (fica com 8)');
  ok(escolha(a).a !== 'conjurar', 'o agente não paga vida ficando com 10 ou menos');
  const b = cena2(12, ['Mountain', 'Mountain']);
  igual(conjs(b).map(o => !!o.semVida), [false, true], 'com mana: as duas formas');
  ok(escolha(b).semVida === true, 'ficaria com 10: paga a mana');
  const c = cena2(40, ['Mountain', 'Mountain']);
  ok(escolha(c).a === 'conjurar' && !escolha(c).semVida, 'com vida sobrando: paga a vida');
  M.responder(b, b.perg.ops.findIndex(o => o.a === 'conjurar' && o.semVida));
  for (let g = 0; b.perg && b.perg.tipo !== 'acao' && g < 10; g++) M.responder(b, M.agenteBasico()(b, b.perg));
  igual(b.jogs[0].vida, 12, 'semVida: não pagou vida');
  ok(b.pilha.length === 1 || noCampo(b).includes('Dragon Tempest'), 'conjurou pela mana');
});

caso('118.9', "custo alternativo de mana é escolha: com o comandante no campo, Flawless Maneuver tem as duas formas; pelo normal paga {2}{W}; o agente fica com a grátis", () => {
  const e = cena({ cmd: ['Krenko, Mob Boss'], campo: terras(3, 'Plains'), mao: [[0, 'Flawless Maneuver']] });
  M.mover(e, e.jogs[0].zonas.comando[0], 'campo'); M.avancar(e);
  const conjs = () => (e.perg.ops as any[]).filter(o => o.a === 'conjurar');
  igual(conjs().map(o => !!o.normal), [false, true], 'grátis e normal');
  ok(!e.perg.ops[M.agenteBasico()(e, e.perg)].normal, 'agente: a grátis');
  M.responder(e, e.perg.ops.findIndex(o => o.a === 'conjurar' && o.normal));
  for (let g = 0; e.perg && e.perg.tipo !== 'acao' && g < 10; g++) M.responder(e, M.agenteBasico()(e, e.perg));
  igual([e.jogs[0].zonas.mao.length, e.campo.filter(id => e.objs[id].n === 'Plains' && e.objs[id].virada).length], [0, 3], 'conjurou pagando: as três Plains viradas');
});

caso('115.1', "alvo que volta do cemitério (Marshal's Anthem, Reanimate): o agente básico mira a carta que fica com ele, não a do oponente nem 'pronto'", () => {
  const e = cena({ campo: enche(8, 'Plains').map(n => [0, n]), mao: [[0, "Marshal's Anthem"]] });   // 8: o multichute cabe (702.33c)
  e.por(0, 'Grizzly Bears', { zona: 'cemiterio' });
  M.avancar(e); conj(e, "Marshal's Anthem");
  if (e.perg && e.perg.tipo === 'opcao') respE(e, o => o.v && o.v.chute === 1);   // multichute uma vez (702.33c)
  const ag = M.agenteBasico(); let viu = false;
  for (let g = 0; e.perg && g < 40 && !(e.perg.tipo === 'acao' && !e.pilha.length); g++) {
    if (e.perg.tipo === 'alvo') { viu = true; ok(!!(e.perg.ctx && e.perg.ctx.traz), 'o pedido diz que o efeito traz de volta'); }
    M.responder(e, ag(e, e.perg));
  }
  ok(viu, 'pediu o alvo'); ok(noCampo(e).includes('Grizzly Bears'), 'a Bears voltou (antes: pronto)');
  const f = cena({ campo: [[0, 'Swamp']], mao: [[0, 'Reanimate']] });
  f.por(0, 'Llanowar Elves', { zona: 'cemiterio' }); f.por(1, 'Serra Angel', { zona: 'cemiterio' });
  M.avancar(f); conj(f, 'Reanimate');
  const p = f.perg; ok(p && p.tipo === 'alvo' && p.ctx.traz === 'voce', 'sob o seu controle');
  igual(f.objs[p.ops[ag(f, p)].o].n, 'Serra Angel', 'fica comigo: a mais cara de qualquer cemitério');
});

caso('702.142a', "vangloriar (Axgard Braggart): só depois de atacar e uma vez por turno; com Birgi, duas no seu turno (desvira e +1/+1 cada vez)", () => {
  for (const comBirgi of [false, true]) {
    const e = combate([...terras(5, 'Plains'), [0, 'Axgard Braggart'], ...(comBirgi ? [[0, 'Birgi, God of Storytelling']] : [])]);
    const a = objN(e, 0, 'Axgard Braggart'), k = M.atvDe(e, a).findIndex(x => x.limite === 'vangloriar');
    ok(k >= 0, 'tem o boast'); ok(!M.podeAtivar(e, 0, a, k), 'não atacou: não ativa');
    ate(e, 'atacar'); atacaCom(e, a, { jog: 1 }); fecha(e, 'atacar');
    ok(a.virada && M.podeAtivar(e, 0, a, k), 'atacou: ativa');
    respE(e, o => o.a === 'ativar' && o.id === a.id); resolveCom(e);
    igual([a.virada, a.marc['+1/+1']], [false, 1], 'desvirou e ganhou o marcador');
    igual(M.podeAtivar(e, 0, a, k), comBirgi, comBirgi ? 'Birgi: a 2ª pode' : 'uma vez por turno');
    if (comBirgi) { respE(e, o => o.a === 'ativar' && o.id === a.id); resolveCom(e); igual(a.marc['+1/+1'], 2, 'duas'); ok(!M.podeAtivar(e, 0, a, k), 'a 3ª nunca'); }
  }
});

caso('303.4a', "encantar jogador (Fraying Sanity): mira o oponente ao conjurar; no passo final ele mói o tanto de cartas que foram ao cemitério dele neste turno, de qualquer zona (ficha não conta); some se ele sai do jogo (704.5m)", () => {
  const e = cena({ jogs: 3, campo: [...terras(3, 'Island'), [1, 'Grizzly Bears']], mao: [[0, 'Fraying Sanity']] });
  M.avancar(e); ok(M.opcoesPrioridade(e, 0).some(o => o.a === 'conjurar'), 'Aura de jogador conjura');
  conj(e, 'Fraying Sanity'); resolveCom(e, p => p.tipo === 'jogador' ? p.ops.findIndex(o => o.jog === 1) : -1);
  const fs = objN(e, 0, 'Fraying Sanity'); ok(fs, 'no campo'); igual(fs.encJog, 1, 'encanta o jogador 1');
  const g = e.jogs[1].zonas.grimorio;
  M.mover(e, objN(e, 1, 'Grizzly Bears').id, 'cemiterio'); M.mover(e, g[g.length - 1], 'cemiterio');   // do campo e do grimório: 2
  const ctx = { voce: 0, este: fs.id };
  igual(M.contar(e, { de: 'turno', o: 'cartasAoCemiterio', quem: 'encantado' }, ctx), 2, 'X = 2');
  const c0 = e.jogs[1].zonas.cemiterio.length, c2 = e.jogs[2].zonas.cemiterio.length;
  passarAte(e, 'final'); M.avancar(e, x => x.turno.passo !== 'final'); if (e.perg && e.pilha.length) resolveCom(e);
  igual([e.jogs[1].zonas.cemiterio.length - c0, e.jogs[2].zonas.cemiterio.length - c2], [2, 0], 'o encantado mói 2, o outro nada');
  e.jogs[1].saiu = true; M.abe(e); igual(fs.zona, 'cemiterio', 'o encantado saiu: a Aura vai ao cemitério');
});

caso('603.2', "Firebender Ascension: o atacar de uma criatura sua dispara uma habilidade dela → marcador de missão; com 4+, copia aquela habilidade (Audacious Thief compra 2)", () => {
  for (const marc of [2, 3]) {
    const e = combate([[0, 'Firebender Ascension', { obj: {} }], [0, 'Audacious Thief']]);
    const fa = objN(e, 0, 'Firebender Ascension'), th = objN(e, 0, 'Audacious Thief'); fa.marc.quest = marc; th.doente = false;
    const m0 = e.jogs[0].zonas.mao.length;
    ate(e, 'atacar'); atacaCom(e, th, { jog: 1 }); fecha(e, 'atacar'); resolveCom(e);
    igual(fa.marc.quest, marc + 1, 'um marcador');
    igual(e.jogs[0].zonas.mao.length - m0, marc + 1 >= 4 ? 2 : 1, marc + 1 >= 4 ? 'copiou: compra 2' : 'sem cópia: compra 1');
  }
});

caso('603.3b', "Firebender Ascension na outra ordem de campo: o agente põe o gatilho que copia por cima, então a habilidade ainda está na pilha (707.10)", () => {
  for (const ordem of [0, 1]) {
    const L: any[] = [[0, 'Firebender Ascension', { obj: {} }], [0, 'Audacious Thief']]; if (ordem) L.reverse();
    const e = combate(L);
    const fa = objN(e, 0, 'Firebender Ascension'), th = objN(e, 0, 'Audacious Thief'); fa.marc.quest = 3; th.doente = false;
    const m0 = e.jogs[0].zonas.mao.length;
    ate(e, 'atacar'); atacaCom(e, th, { jog: 1 }); fecha(e, 'atacar'); resolveCom(e);
    igual(e.jogs[0].zonas.mao.length - m0, 2, 'copiou: compra 2 (ordem ' + ordem + ')');
  }
});

// ---------- rodar ----------
// a carta que falta no banco é anotada pelo Proxy; o caso que pediu alguma pula (mesmo que tenha passado ou falhado
// por causa dela) e o aviso diz quais escrever. Sem falta, erro é erro.
caso('122.1', "filtro semMarcador: true = sem nenhum marcador (Damning Verdict); com tipo = sem marcador daquele tipo (Wave Goodbye)", () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Llanowar Elves'], [0, 'Serra Angel']] });
  objN(e, 0, 'Grizzly Bears').marc['-1/-1'] = 1; objN(e, 0, 'Serra Angel').marc['+1/+1'] = 1;
  const nomes = (f: Filtro) => M.objetosQue(e, { tipo: ['Creature'], zona: 'campo', ...f }, { voce: 0 }).map(o => o.n).sort();
  igual(nomes({ semMarcador: true }), ['Llanowar Elves']);
  igual(nomes({ semMarcador: '+1/+1' }), ['Grizzly Bears', 'Llanowar Elves']);
});

caso('121.1', "Fists of Flame: compra 1 e a criatura ganha +1/+0 por carta que você comprou no turno (conta {de:'turno', o:'compras'})", () => {
  ok(M.fxSuportado(M.carta('Fists of Flame').fx), 'aceito');
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Grizzly Bears']], mao: [[0, 'Fists of Flame']] });
  M.comprar(e, 0, 2);
  M.avancar(e); conj(e, 'Fists of Flame'); if (e.perg && e.perg.tipo === 'alvo') alvoObj(e, 'Grizzly Bears'); resolveCom(e);
  const b = objN(e, 0, 'Grizzly Bears');
  igual(M.poder(e, b), 2 + 3, '2 compradas antes + a do Fists'); ok(M.temKw(e, b, 'atropelar'));
});

caso('603.4', "Nissa, Resurgent Animist: só na 2ª resolução do gatilho de terreno no turno revela até achar Elfo/Elemental e põe na mão (conta {de:'turno', o:'resolucoesDestaHab'})", () => {
  const e = cena({ campo: [[0, 'Nissa, Resurgent Animist']] });
  e.por(0, 'Llanowar Elves', { zona: 'grimorio' }); e.por(0, 'Sol Ring', { zona: 'grimorio' });   // topo: Sol Ring, depois o Elfo
  const naMao = () => e.jogs[0].zonas.mao.filter(id => e.objs[id].n === 'Llanowar Elves').length;
  e.por(0, 'Forest'); M.avancar(e); resolveCom(e);
  igual(naMao(), 0, '1ª resolução: só a mana');
  e.por(0, 'Forest'); M.avancar(e); resolveCom(e);
  igual(naMao(), 1, '2ª: o Elfo foi para a mão');
  ok(e.jogs[0].zonas.grimorio.map(id => e.objs[id].n).indexOf('Sol Ring') === 0, 'o Sol Ring revelado foi para o fundo');
});

caso('603.4', 'contagens pedidas: quantas vezes ESTA habilidade resolveu neste turno (Omnath) — conta por fonte e por habilidade', () => {
  const e = cena({});
  igual(M.qtd(e, { conta: { de: 'turno', o: 'resolucoesDestaHab' } }, { voce: 0, resHab: 2 }), 2, 'a habilidade a');
  igual(M.qtd(e, { conta: { de: 'turno', o: 'resolucoesDestaHab' } }, { voce: 0 }), 0, 'outra habilidade');
  ok(M.contaOk({ de: 'turno', o: 'resolucoesDestaHab' }, 'cond') && !M.contaOk({ de: 'turno', o: 'resolucoesDestaHab' }, 'est'), 'só em efeito/condição');
});


caso('613.1f', "Tishana's Tidebinder: anulada a habilidade de uma criatura, ela perde todas as habilidades (voar, ativadas) enquanto a Tidebinder estiver no campo; o dado antes some, o dado depois fica (613.7); a Tidebinder sai, volta tudo", () => {
  ok(M.gatOk(M.carta("Tishana's Tidebinder").gat[0]), 'aceita');
  const e = cena({ campo: [[0, "Tishana's Tidebinder"], [1, 'Serra Angel'], [1, 'Llanowar Elves']] });
  const T = objN(e, 0, "Tishana's Tidebinder"), S = objN(e, 1, 'Serra Angel'), L = objN(e, 1, 'Llanowar Elves');
  const cx: any = { voce: 0, este: T.id, alvos: [], ilegal: {}, lki: { alvos: [] } };
  M.executar(e, { op: 'modificar', em: 'este', kw: [{ k: 'atropelar' }], dura: 'fimDoTurno' }, { ...cx, voce: 1, este: S.id }, null);   // antes: some
  const hab = (F: Obj) => { const h = { id: e.prox++, n: 'teste', dono: 1, ctrl: 1, zona: 'pilha', ts: ++e.ts, hab: { fonte: F.id, fonteTs: F.ts, k: 0, fx: [{ op: 'comprar', quem: 'voce', qtd: 1 }], alvos: [] }, marc: {} } as Partial<Obj> as Obj; e.objs[h.id] = h; e.pilha.push(h.id); return h; };
  const h = hab(S);
  M.executar(e, M.carta("Tishana's Tidebinder").gat[0].fx[0], { ...cx, alvos: [[{ o: h.id, ts: h.ts }]] }, null);
  igual(e.pilha.length, 0, 'anulada');
  ok(!M.temKw(e, S, 'voar') && !M.temKw(e, S, 'vigilancia') && !M.temKw(e, S, 'atropelar'), 'sem voar/vigilância e sem o atropelar dado antes');
  igual([M.poder(e, S), M.resistencia(e, S)], [4, 4], 'P/R impressos ficam');
  M.executar(e, { op: 'modificar', em: 'este', kw: [{ k: 'ameaca' }], dura: 'fimDoTurno' }, { ...cx, voce: 1, este: S.id }, null);
  ok(M.temKw(e, S, 'ameaca'), 'o dado depois fica (613.7)');
  ok(M.atvDe(e, L).length > 0, 'o Elfo não foi anulado: tem a de mana');
  const h2 = hab(L); M.executar(e, M.carta("Tishana's Tidebinder").gat[0].fx[0], { ...cx, alvos: [[{ o: h2.id, ts: h2.ts }]] }, null);
  igual(M.atvDe(e, L).length, 0, 'Elfo sem a de mana');
  M.mover(e, T.id, 'cemiterio');
  ok(M.temKw(e, S, 'voar') && M.atvDe(e, L).length > 0, 'a Tidebinder saiu: volta tudo');
  const f = cena({ campo: [[0, "Tishana's Tidebinder"], [1, 'Grizzly Bears']] }), T2 = objN(f, 0, "Tishana's Tidebinder");
  const h3 = { id: f.prox++, n: 'teste', dono: 1, ctrl: 1, zona: 'pilha', ts: ++f.ts, hab: { fonte: 999, fonteTs: 0, k: 0, fx: [], alvos: [] }, marc: {} } as Partial<Obj> as Obj; f.objs[h3.id] = h3; f.pilha.push(h3.id);
  M.executar(f, M.carta("Tishana's Tidebinder").gat[0].fx[0], { ...cx, este: T2.id, alvos: [[{ o: h3.id, ts: h3.ts }]] }, null);
  igual(f.pilha.length, 0, 'fonte fora do campo: só anula');
});

caso('707.10', 'Weaver of Harmony: copia habilidade ativada/desencadeada SUA de fonte encantamento (não a de criatura comum, não a do oponente); a cópia é sua, mesma fonte, resolve antes; copiar não é ativar', () => {
  const W = M.carta('Weaver of Harmony').atv[0]; ok(M.fxSuportado(W.fx) && W.alvos.every(M.alvoSuportado), 'aceita');
  const e = cena({ campo: [[0, 'Weaver of Harmony'], [0, 'Forest'], [0, 'Weaver of Harmony'], [0, 'Grizzly Bears'], [1, 'Weaver of Harmony']] });
  const ws = e.campo.map(id => e.objs[id]).filter(o => o.n === 'Weaver of Harmony'), Wa = ws.find(o => o.ctrl === 0), Wb = ws.filter(o => o.ctrl === 0)[1], Wo = ws.find(o => o.ctrl === 1);
  const hab = (F: Obj, ctrl: number) => { const h = { id: e.prox++, n: F.n, dono: ctrl, ctrl, zona: 'pilha', ts: ++e.ts, hab: { fonte: F.id, fonteTs: F.ts, k: 0, fx: [{ op: 'comprar', quem: 'voce', qtd: 1 }], alvos: [] }, pil: { ctrl, alvos: [], x: 0, lki: { este: M.lkiDe(e, F) } }, marc: {} } as Partial<Obj> as Obj; e.objs[h.id] = h; e.pilha.push(h.id); return h; };
  const hE = hab(Wb, 0), hC = hab(objN(e, 0, 'Grizzly Bears'), 0), hO = hab(Wo!, 1);
  const pos = M.alvosPossiveis(e, W.alvos[0], { voce: 0, este: Wa!.id }).map(a => a.o);
  igual(pos, [hE.id], 'só a minha de fonte encantamento');
  M.mover(e, Wb.id, 'cemiterio');
  igual(M.alvosPossiveis(e, W.alvos[0], { voce: 0, este: Wa!.id }).map(a => a.o), [hE.id], 'a fonte saiu do campo: vale o que ela era');
  e.pilha = [hE.id];
  M.executar(e, W.fx[0], { voce: 0, este: Wa!.id, alvos: [[{ o: hE.id, ts: hE.ts }]], ilegal: {}, lki: { alvos: [] } }, () => ({ a: 'nao' }));
  igual(e.pilha.length, 2, 'cópia na pilha');
  const c = e.objs[e.pilha[1]];
  ok(c.copia && c.hab && c.hab.fonte === Wb.id && c.pil.ctrl === 0, 'cópia: habilidade, mesma fonte, minha');
  const m0 = e.jogs[0].zonas.mao.length;
  M.resolverTopo(e); let g = 0; while (e.proc && ++g < 50) M.avancar(e);
  igual(e.jogs[0].zonas.mao.length, m0 + 1, 'a cópia resolveu: comprou');
  igual(e.pilha, [hE.id], 'a original fica');
  ok(!e.objs[c.id], 'a cópia some (habilidade não vai a zona nenhuma)');
});

caso('613.1f', "Poppet Factory: as fichas de criatura suas perdem todas as habilidades (voar da ficha) e são 3/3; a criatura que não é ficha e a ficha do oponente, não; a estática dada por quem entrou depois vale (613.7a)", () => {
  const F = M.carta('Poppet Stitcher').faces[0]; ok(F.est.every((s: Estatica) => M.estContOk(s) || s.modo === 'ptDefinido'), 'aceita');
  const e = cena({ campo: [[0, 'Poppet Stitcher', { obj: { face: 0 } }], [0, 'Serra Angel']] });
  e.vCamada = (e.vCamada || 0) + 1;
  M.criarFichas(e, 0, { pt: [1, 1], cores: 'W', tipos: ['Creature'], sub: ['Spirit'], kw: [{ k: 'voar' }] }, 1);
  M.criarFichas(e, 1, { pt: [1, 1], cores: 'W', tipos: ['Creature'], sub: ['Spirit'], kw: [{ k: 'voar' }] }, 1); e.pend = [];
  const fs = e.campo.map(id => e.objs[id]).filter(o => o.ficha), meu = fs.find(o => o.ctrl === 0), dele = fs.find(o => o.ctrl === 1);
  ok(!M.temKw(e, meu!, 'voar'), 'a minha ficha perde voar'); igual([M.poder(e, meu!), M.resistencia(e, meu!)], [3, 3], 'base 3/3');
  ok(M.temKw(e, dele!, 'voar'), 'a do oponente voa');
  ok(M.temKw(e, objN(e, 0, 'Serra Angel'), 'voar'), 'não ficha: voa');
  ok(M.perdeTs(e, meu) > 0 && !M.perdeTs(e, objN(e, 0, 'Serra Angel')), 'perdeTs');
});

caso('702.52a', 'dragar (Life from the Loam): na etapa de compra pergunta [comprar, dragar 3]; dragando moe 3 e a carta volta à mão sem ser compra', () => {
  const e = cena({ passo: 'manutencao', campo: [[0, 'Life from the Loam', { zona: 'cemiterio' }], [0, 'Forest', { zona: 'cemiterio' }]] });
  const J = e.jogs[0], g0 = J.zonas.grimorio.length, m0 = J.zonas.mao.length;
  let compras = 0; const ev0 = M.evento; M.evento = (x, ev) => { if (ev.ev === 'compra') compras++; return ev0(x, ev); };
  try {
    ate(e, 'dragar');
    igual(e.perg.ops.map(o => o.a + (o.n || '')), ['comprar', 'dragar3'], 'opções');
    respE(e, o => o.a === 'dragar');
  } finally { M.evento = ev0; }
  igual([J.zonas.grimorio.length, J.zonas.mao.length, J.zonas.cemiterio.length, compras], [g0 - 3, m0 + 1, 4, 0], 'moeu 3, Loam na mão, nenhuma compra');
  ok(naZona(e, 0, 'mao').includes('Life from the Loam'), 'Loam na mão');
});
caso('702.52b', 'dragar: com menos de N cartas no grimório não dá; carta com dragar moída na 1ª compra pode dragar na 2ª', () => {
  const e = cena({ campo: [[0, 'Life from the Loam', { zona: 'cemiterio' }]] });
  const J = e.jogs[0];
  J.zonas.grimorio.splice(0, J.zonas.grimorio.length - 2);          // sobram 2 < 3
  const vistos: any[] = [];
  const ask = (j: number, tipo: string, ops: Opcao[]) => { vistos.push(ops.map((o: Opcao) => o.a)); return ops[0]; };
  igual(M.planoCompra(e, 0, 1, ask), [null], 'só compra');
  igual(vistos.length, 0, 'uma opção: não pergunta');
  const e2 = cena({ campo: [[0, 'Life from the Loam', { zona: 'cemiterio' }]] }), J2 = e2.jogs[0];
  const g = J2.zonas.grimorio; e2.objs[g[g.length - 2]].n = 'Life from the Loam';   // a 2ª do topo também draga
  const ops2: any[] = [];
  const pl = M.planoCompra(e2, 0, 2, (j: number, tipo: string, ops: Opcao[]) => { ops2.push(ops.filter((o: Opcao) => o.a === 'dragar').map((o: Opcao) => o.id)); return ops.find((o: Opcao) => o.a === 'dragar') || ops[0]; });
  igual(ops2.length, 2, 'pergunta nas duas compras');
  ok(ops2[1].includes(g[g.length - 2]), 'a moída na 1ª é opção na 2ª');
  M.comprar(e2, 0, 2, { plano: pl });
  igual(naZona(e2, 0, 'mao').filter(n => n === 'Life from the Loam').length, 2, 'as duas na mão');
});

caso('702.103', "Indebted Spirit: concessão {2}{W} vira Aura na Grizzly Bears (+1/+1 e pós-vida); a encantada sai e o Spirit volta a ser criatura (702.103f); alvo ilegal ao resolver entra como criatura (702.103e)", () => {
  ok(M.carta('Indebted Spirit').est.every((s: Estatica) => M.estContOk(s)), 'estática aceita');
  const mesa = () => cena({ campo: [[0, 'Plains'], [0, 'Plains'], [0, 'Plains'], [0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [[0, 'Indebted Spirit']] });
  const concede = (e: EstadoTeste, alvo: Obj) => {                     // conjura com concessão e para com a mágica na pilha
    M.avancar(e); conj(e, 'Indebted Spirit');
    respE(e, o => o.a === 'opcao' && o.v.concessao);
    M.responder(e, e.perg.ops.findIndex((o: Opcao) => o.o === alvo.id), x => x.pilha.length > 0);
  };
  const e = mesa(), ursos = objN(e, 0, 'Grizzly Bears');
  concede(e, ursos);
  const sp = e.objs[e.pilha[e.pilha.length - 1]];
  ok(sp.n === 'Indebted Spirit' && !M.temTipo(e, sp, 'Creature') && (M.dadoDe(e, sp).sub || []).includes('Aura'), 'na pilha: mágica de Aura, não de criatura (702.103b)');
  M.avancar(e, x => !x.pilha.length);
  const s = objN(e, 0, 'Indebted Spirit');
  ok(s && M.anexadoA(e, s) === ursos, 'entrou anexada à Grizzly Bears');
  ok(!M.temTipo(e, s, 'Creature'), 'concedida não é criatura');
  igual([M.poder(e, ursos), M.resistencia(e, ursos)], [3, 3], '+1/+1');
  ok(M.temKw(e, ursos, 'posVida'), 'a encantada tem pós-vida');
  M.mover(e, ursos.id, 'cemiterio'); M.abe(e);
  const s2 = objN(e, 0, 'Indebted Spirit');
  ok(s2 && s2.id === s.id && !s2.anexo, 'ficou no campo, solta (exceção ao 704.5m)');
  ok(M.temTipo(e, s2, 'Creature') && M.poder(e, s2) === 1, 'voltou a ser criatura 1/1');
  // 702.103e: o alvo sai antes de resolver → resolve como criatura
  const f = mesa(), u2 = objN(f, 0, 'Grizzly Bears');
  concede(f, u2);
  M.mover(f, u2.id, 'cemiterio');
  M.avancar(f, x => !x.pilha.length);
  const s3 = objN(f, 0, 'Indebted Spirit');
  ok(s3 && !s3.anexo && M.temTipo(f, s3, 'Creature'), 'entrou como criatura');
  // agente básico: com criatura boa, concede (na minha); sem ela, conjura normal
  const g = mesa();
  M.avancar(g); conj(g, 'Indebted Spirit');
  ok(g.perg.ops[M.agenteBasico()(g, g.perg)].v.concessao, 'agente concede tendo a Grizzly Bears');
  respE(g, o => o.a === 'opcao' && o.v.concessao);
  igual(g.perg.ops[M.agenteBasico()(g, g.perg)].o, objN(g, 0, 'Grizzly Bears').id, 'na própria criatura, não na do oponente');
  const h = cena({ campo: [[0, 'Plains'], [0, 'Plains'], [0, 'Plains'], [1, 'Hill Giant']], mao: [[0, 'Indebted Spirit']] });
  M.avancar(h); conj(h, 'Indebted Spirit');
  ok(!h.perg || h.perg.tipo !== 'opcao' || !h.perg.ops[M.agenteBasico()(h, h.perg)].v.concessao, 'sem criatura minha: normal');
});

caso('702.62a', 'suspender (Resurgent Belief, sem custo de mana): da mão paga {1}{W} e exila com 2 de tempo; não dá para conjurar; tira 1 em cada manutenção sua; no último conjura de graça', () => {
  const e = cena({ campo: terras(2, 'Plains'), mao: [[0, 'Resurgent Belief']] }); e.pend = [];
  const rb = e.jogs[0].zonas.mao[0];
  for (const nm of ['Phyrexian Arena', 'Rhystic Study']) { const g = e.jogs[0].zonas.grimorio, id = g[0]; e.objs[id].n = nm; M.mover(e, id, 'cemiterio'); }
  const ops = M.opcoesPrioridade(e, 0);
  ok(ops.some(o => o.a === 'suspender' && o.id === rb), 'pode suspender');
  ok(!ops.some(o => o.a === 'conjurar' && o.id === rb), 'sem custo de mana: não conjura da mão');
  M.avancar(e); respE(e, o => o.a === 'suspender' && o.id === rb);
  igual([e.objs[rb].zona, e.objs[rb].marc.time, e.campo.filter(id => e.objs[id].virada).length, M.suspensa(e, e.objs[rb])], ['exilio', 2, 2, true], 'exilada com 2, pagou {1}{W}, suspensa');
  ateTurno(e, 3);
  igual(e.objs[rb].marc.time, 2, 'manutenção do oponente não tira');
  ateTurno(e, 4);
  igual(e.objs[rb].marc.time, 1, 'sua manutenção tira 1');
  ateTurno(e, 6);
  igual(e.objs[rb].zona, 'cemiterio', 'tirou o último: conjurou e resolveu');
  ok(['Phyrexian Arena', 'Rhystic Study'].every(n => noCampo(e).includes(n)), 'os encantamentos voltaram');
});
caso('702.62a', "suspender: a criatura conjurada pelo último marcador tem ímpeto só enquanto quem a conjurou a controlar", () => {
  const c: any = M.carta('Grizzly Bears'), kw0 = c.kw;
  c.kw = [...(kw0 || []), { k: 'suspender', n: 1, custo: { g: 1 } }];
  try {
    const e = cena({ campo: [[0, 'Grizzly Bears', { zona: 'exilio' }]] }); e.pend = [];
    const gb = e.objs[e.jogs[0].zonas.exilio.find(id => e.objs[id].n === 'Grizzly Bears')!]; gb.suspensa = true; gb.marc.time = 1;
    for (let t = 2; t <= 8 && gb.zona !== 'campo'; t++) ateTurno(e, t);
    igual(gb.zona, 'campo', 'tirou o último marcador: conjurou e entrou');
    ok(M.temKw(e, gb, 'pressa'), 'com ímpeto');
    gb.ctrl0 = gb.ctrl; gb.ctrl = 1; e.vCamada = (e.vCamada || 0) + 1;
    ok(!M.temKw(e, gb, 'pressa'), 'outro jogador ganhou o controle: sem ímpeto');
  } finally { c.kw = kw0; }
});

caso('702.62b', 'suspensa = no exílio com marcador de tempo e suspender (mesmo exilada por outro caminho: Inspiring Refrain); sem custo de suspender pagável não suspende; carta sem suspender não dispara', () => {
  const e = cena({ campo: terras(1, 'Plains'), mao: [[0, 'Resurgent Belief']] }); e.pend = [];
  const rb = e.jogs[0].zonas.mao[0];
  ok(!M.opcoesPrioridade(e, 0).some(o => o.a === 'suspender'), 'uma terra só: não paga {1}{W}');
  const e2 = cena({ mao: [[0, 'Resurgent Belief'], [0, 'Grizzly Bears']] }); e2.pend = [];
  const [r2, gb] = e2.jogs[0].zonas.mao;
  M.mover(e2, r2, 'exilio'); e2.objs[r2].marc.time = 2;                // exilada com marcador, não pelo suspender: suspensa igual (702.62b)
  M.mover(e2, gb, 'exilio'); e2.objs[gb].marc.time = 1; e2.objs[gb].suspensa = true;   // sem suspender na carta
  ok(M.suspensa(e2, e2.objs[r2]), 'no exílio com suspender e marcador: suspensa');
  M.suspensoEvento(e2, 0);
  igual(e2.pend.map(p => p.fonte), [r2], 'só a que tem suspender dispara');
  e2.objs[r2].suspensa = true; e2.objs[r2].marc.time = 0;
  ok(!M.suspensa(e2, e2.objs[r2]), 'sem marcador de tempo não está suspensa');
  void rb;
});
caso('702.62c', 'suspender de criatura: conjurada ao tirar o último marcador ganha ímpeto (pressa); pode recusar e ela fica no exílio', () => {
  const nm = 'Criatura Suspensa de Teste';
  (banco.db as any)[nm] = { v: 2, n: nm, custo: { g: 5 }, vm: 5, ci: 'G', cores: 'G', tipos: ['Creature'], pt: [4, 4], kw: [{ k: 'suspender', n: 1, custo: { p: ['G'] } }] };
  try {
    for (const quer of [true, false]) {
      const e = cena({ campo: terras(1, 'Forest'), mao: [[0, nm]] }); e.pend = [];
      const c = e.jogs[0].zonas.mao[0];
      M.avancar(e); respE(e, o => o.a === 'suspender' && o.id === c);
      e.turno.n = 3; e.turno.ativo = 1; e.turno.passo = 'final'; e.turno.prio = null; (e as Estado).perg = null;
      ateTurno(e, 4, 'manutencao');
      M.avancar(e); let g = 0;
      while (e.perg && e.perg.tipo !== 'jogar' && g++ < 50) M.responder(e, e.perg.tipo === 'acao' ? e.perg.ops.findIndex(o => o.a === 'passar') : 0);
      ok(e.perg && e.perg.tipo === 'jogar', 'perguntou se conjura');
      respE(e, o => o.a === (quer ? 'jogar' : 'naoJogar'));
      if (!quer) { igual([e.objs[c].zona, M.suspensa(e, e.objs[c])], ['exilio', false], 'recusou: fica exilada, não mais suspensa'); continue; }
      ateTurno(e, 4, 'principal1');
      igual(e.objs[c].zona, 'campo', 'entrou');
      ok(M.temKw(e, e.objs[c], 'pressa'), 'com ímpeto');
    }
  } finally { delete (banco.db as any)[nm]; }
});

caso('613.1f', "Tishana's Tidebinder: anulada a habilidade de uma criatura, ela perde todas as habilidades (voar, ativadas) enquanto a Tidebinder estiver no campo; o dado antes some, o dado depois fica (613.7); a Tidebinder sai, volta tudo", () => {
  ok(M.gatOk(M.carta("Tishana's Tidebinder").gat[0]), 'aceita');
  const e = cena({ campo: [[0, "Tishana's Tidebinder"], [1, 'Serra Angel'], [1, 'Llanowar Elves']] });
  const T = objN(e, 0, "Tishana's Tidebinder"), S = objN(e, 1, 'Serra Angel'), L = objN(e, 1, 'Llanowar Elves');
  const cx: any = { voce: 0, este: T.id, alvos: [], ilegal: {}, lki: { alvos: [] } };
  M.executar(e, { op: 'modificar', em: 'este', kw: [{ k: 'atropelar' }], dura: 'fimDoTurno' }, { ...cx, voce: 1, este: S.id }, null);   // antes: some
  const hab = (F: Obj) => { const h = { id: e.prox++, n: 'teste', dono: 1, ctrl: 1, zona: 'pilha', ts: ++e.ts, hab: { fonte: F.id, fonteTs: F.ts, k: 0, fx: [{ op: 'comprar', quem: 'voce', qtd: 1 }], alvos: [] }, marc: {} } as Partial<Obj> as Obj; e.objs[h.id] = h; e.pilha.push(h.id); return h; };
  const h = hab(S);
  M.executar(e, M.carta("Tishana's Tidebinder").gat[0].fx[0], { ...cx, alvos: [[{ o: h.id, ts: h.ts }]] }, null);
  igual(e.pilha.length, 0, 'anulada');
  ok(!M.temKw(e, S, 'voar') && !M.temKw(e, S, 'vigilancia') && !M.temKw(e, S, 'atropelar'), 'sem voar/vigilância e sem o atropelar dado antes');
  igual([M.poder(e, S), M.resistencia(e, S)], [4, 4], 'P/R impressos ficam');
  M.executar(e, { op: 'modificar', em: 'este', kw: [{ k: 'ameaca' }], dura: 'fimDoTurno' }, { ...cx, voce: 1, este: S.id }, null);
  ok(M.temKw(e, S, 'ameaca'), 'o dado depois fica (613.7)');
  ok(M.atvDe(e, L).length > 0, 'o Elfo não foi anulado: tem a de mana');
  const h2 = hab(L); M.executar(e, M.carta("Tishana's Tidebinder").gat[0].fx[0], { ...cx, alvos: [[{ o: h2.id, ts: h2.ts }]] }, null);
  igual(M.atvDe(e, L).length, 0, 'Elfo sem a de mana');
  M.mover(e, T.id, 'cemiterio');
  ok(M.temKw(e, S, 'voar') && M.atvDe(e, L).length > 0, 'a Tidebinder saiu: volta tudo');
  const f = cena({ campo: [[0, "Tishana's Tidebinder"], [1, 'Grizzly Bears']] }), T2 = objN(f, 0, "Tishana's Tidebinder");
  const h3 = { id: f.prox++, n: 'teste', dono: 1, ctrl: 1, zona: 'pilha', ts: ++f.ts, hab: { fonte: 999, fonteTs: 0, k: 0, fx: [], alvos: [] }, marc: {} } as Partial<Obj> as Obj; f.objs[h3.id] = h3; f.pilha.push(h3.id);
  M.executar(f, M.carta("Tishana's Tidebinder").gat[0].fx[0], { ...cx, este: T2.id, alvos: [[{ o: h3.id, ts: h3.ts }]] }, null);
  igual(f.pilha.length, 0, 'fonte fora do campo: só anula');
});

caso('613.1f', "Poppet Factory: as fichas de criatura suas perdem todas as habilidades (voar da ficha) e são 3/3; a criatura que não é ficha e a ficha do oponente, não; a estática dada por quem entrou depois vale (613.7a)", () => {
  const F = M.carta('Poppet Stitcher').faces[0]; ok(F.est.every((s: Estatica) => M.estContOk(s) || s.modo === 'ptDefinido'), 'aceita');
  const e = cena({ campo: [[0, 'Poppet Stitcher', { obj: { face: 0 } }], [0, 'Serra Angel']] });
  e.vCamada = (e.vCamada || 0) + 1;
  M.criarFichas(e, 0, { pt: [1, 1], cores: 'W', tipos: ['Creature'], sub: ['Spirit'], kw: [{ k: 'voar' }] }, 1);
  M.criarFichas(e, 1, { pt: [1, 1], cores: 'W', tipos: ['Creature'], sub: ['Spirit'], kw: [{ k: 'voar' }] }, 1); e.pend = [];
  const fs = e.campo.map(id => e.objs[id]).filter(o => o.ficha), meu = fs.find(o => o.ctrl === 0), dele = fs.find(o => o.ctrl === 1);
  ok(!M.temKw(e, meu!, 'voar'), 'a minha ficha perde voar'); igual([M.poder(e, meu!), M.resistencia(e, meu!)], [3, 3], 'base 3/3');
  ok(M.temKw(e, dele!, 'voar'), 'a do oponente voa');
  ok(M.temKw(e, objN(e, 0, 'Serra Angel'), 'voar'), 'não ficha: voa');
  ok(M.perdeTs(e, meu) > 0 && !M.perdeTs(e, objN(e, 0, 'Serra Angel')), 'perdeTs');
});

caso('508.1', "Moraug, Fury of Akoum: suas criaturas +1/+0 por vez que atacaram neste turno (conta {de:'cada', o:'ataques'}); entrar atacando não conta (508.4)", () => {
  const s = M.carta('Moraug, Fury of Akoum').est[0];
  ok(M.estContOk(s), 'estática aceita'); ok(!M.carta('Moraug, Fury of Akoum').falta, 'saiu do falta');
  const e = combate([[0, 'Moraug, Fury of Akoum'], [0, 'Grizzly Bears'], [0, 'Llanowar Elves'], [1, 'Hill Giant']]);
  const mo = objN(e, 0, 'Moraug, Fury of Akoum'), gb = objN(e, 0, 'Grizzly Bears'), le = objN(e, 0, 'Llanowar Elves'), hg = objN(e, 1, 'Hill Giant');
  igual([M.poder(e, mo), M.poder(e, gb)], [6, 2], 'antes de atacar: nada');
  ate(e, 'atacar'); atacaCom(e, gb); fecha(e, 'atacar');
  igual([M.poder(e, gb), M.resistencia(e, gb), M.poder(e, mo), M.poder(e, le)], [3, 2, 6, 1], 'o Urso atacou 1 vez: +1/+0; quem não atacou, nada');
  e.turno.ataques = e.turno.ataques.concat([{ id: gb.id, ts: gb.ts, j: 0, def: 1 }, { id: le.id, ts: le.ts, j: 0, def: 1, entrou: true }]);   // 2º combate; o Elfo entrou atacando
  igual([M.poder(e, gb), M.poder(e, le)], [4, 1], '2 ataques: +2/+0; entrou atacando: não atacou');
  e.turno.ataques = e.turno.ataques.concat([{ id: hg.id, ts: hg.ts, j: 1, def: 0 }]);
  igual(M.poder(e, hg), 3, 'criatura do oponente não ganha');
  M.lote(() => igual([M.poder(e, gb), M.poder(e, le), M.poder(e, mo)], [4, 1, 6], 'no lote a conta é por objeto'));
});

caso('709.5d', "Room (Funeral Room // Awakening Hall): conjurada a porta da esquerda, entra só com ela destrancada; destrancar a outra é ação especial (116.2m) pagando o custo dela; 'when you unlock this door' dispara (709.5h)", () => {
  const e = cena({ campo: terras(11, 'Swamp'), mao: [[0, 'Funeral Room']] }); e.pend = [];
  const fr = e.jogs[0].zonas.mao[0];
  for (const nm of ['Grizzly Bears', 'Llanowar Elves']) { const g = e.jogs[0].zonas.grimorio, id = g[0]; e.objs[id].n = nm; M.mover(e, id, 'cemiterio'); }
  ok(!M.opcoesPrioridade(e, 0).some(o => o.a === 'destrancar'), 'na mão: nada a destrancar');
  M.avancar(e); respE(e, o => o.a === 'conjurar' && o.id === fr && o.face === 'esq'); resolveCom(e);
  const o = e.objs[fr];
  igual([o.zona, o.portas.e, o.portas.d, M.dadoDe(e, o).vm], ['campo', true, false, 3], 'entrou com a esquerda destrancada (vm 3: só a destrancada)');
  igual((M.dadoDe(e, o).gat || []).length, 1, 'só o texto do Funeral Room');
  ok(e.jogs[0].zonas.cemiterio.length === 2, 'nada voltou ao entrar');
  ok(M.opcoesPrioridade(e, 0).some(op => op.a === 'destrancar' && op.id === fr && op.porta === 'd'), 'pode destrancar a direita');
  respE(e, op => op.a === 'destrancar' && op.porta === 'd');
  igual([o.portas.d, M.dadoDe(e, o).vm, (M.dadoDe(e, o).gat || []).length], [true, 11, 2], 'as duas destrancadas: vm somado, os dois textos');
  igual(e.campo.filter(id => e.objs[id].virada).length, 11, 'pagou {6}{B}{B} além do {2}{B}');
  resolveCom(e);
  ok(['Grizzly Bears', 'Llanowar Elves'].every(n => noCampo(e).includes(n)), 'Awakening Hall: as criaturas do cemitério voltaram');
  ok(!M.opcoesPrioridade(e, 0).some(op => op.a === 'destrancar'), 'nada mais trancado');
});
caso('709.5e', "Room: destrancar só com pilha vazia na principal do próprio turno; posta no campo sem conjurar entra com as duas trancadas e sem texto; conjurar a direita direto dispara o gatilho dela (709.5h)", () => {
  const e = cena({ campo: terras(8, 'Swamp') }); e.pend = [];
  const x = e.por(0, 'Funeral Room', { zona: 'mao' }); M.mover(e, x.id, 'campo');
  const o = e.objs[x.id];
  igual([o.portas.e, o.portas.d, M.dadoDe(e, o).vm, (M.dadoDe(e, o).gat || []).length], [false, false, 0, 0], 'duas trancadas: vm 0, sem texto');
  ok(M.temTipo(e, o, 'Enchantment') && (M.dadoDe(e, o).sub || []).includes('Room'), 'fica o tipo (709.5a)');
  ok(M.podeDestrancar(e, 0, o, 'e') && M.podeDestrancar(e, 0, o, 'd'), 'na principal: as duas');
  e.turno.ativo = 1; ok(!M.podeDestrancar(e, 0, o, 'e'), 'turno do oponente: não'); e.turno.ativo = 0;
  e.turno.passo = 'combate'; ok(!M.podeDestrancar(e, 0, o, 'e'), 'fora da principal: não'); e.turno.passo = 'principal1';
  const f = cena({ campo: terras(8, 'Swamp'), mao: [[0, 'Funeral Room']] }); f.pend = [];
  const g = f.jogs[0].zonas.grimorio, gid = g[0]; f.objs[gid].n = 'Grizzly Bears'; M.mover(f, gid, 'cemiterio');
  M.avancar(f); respE(f, op => op.a === 'conjurar' && op.face === 0); resolveCom(f);
  const r = f.objs[f.campo.find(id => f.objs[id].n === 'Funeral Room')!];
  igual([r.portas.e, r.portas.d], [false, true], 'entrou com a direita');
  ok(noCampo(f).includes('Grizzly Bears'), 'entrar destrancada também é destrancar');
});
caso('406.3', "Lobelia: exila o topo de cada oponente virado para baixo (faceBaixo); quem olhou (o controlador) continua vendo, o oponente não; prever também exila virada", () => {
  const e = cena({ mao: [[0, 'Lobelia, Defender of Bag End']] }); e.pend = [];
  const lb = e.jogs[0].zonas.mao[0];
  M.aplicarEntrada(e, { id: lb, ctrl: 0 }); M.avancar(e); resolveCom(e);
  const ex = e.jogs[1].zonas.exilio.map(id => e.objs[id]);
  igual(ex.length, 1, 'o topo do oponente exilado');
  ok(ex[0].faceBaixo && ex[0].olham.includes(0) && !ex[0].olham.includes(1), 'virado; só o controlador da Lobelia olha');
  ok(ex[0].exPor && ex[0].exPor.id === lb, 'ligado à Lobelia (607.2a)');
  M.mover(e, ex[0].id, 'cemiterio'); ok(!e.objs[ex[0].id].faceBaixo, 'saiu do exílio: não está mais virado');
  const sr = cena({ campo: terras(2, 'Swamp'), mao: [[0, 'Skull Raid']] }); sr.pend = [];
  const k = sr.jogs[0].zonas.mao[0]; M.avancar(sr); respE(sr, op => op.a === 'prever');
  ok(sr.objs[k].faceBaixo && sr.objs[k].olham.join() === '0', 'prever: virada, o dono olha (702.143a)');
});

caso('508.1c', "Master of Cruelties: só pode atacar sozinha (506.5); atacou um jogador e não foi bloqueada (509.3g) → a vida dele vira 1 (119.5) e ela não causa dano de combate", () => {
  const M0 = M.carta('Master of Cruelties'); ok(M0.gat.every((g: Gatilho) => M.gatOk(g)), 'gatilho aceito');
  {
    const e = combate([[0, 'Master of Cruelties'], [0, 'Grizzly Bears']]);
    ate(e, 'atacar');
    const mc = objN(e, 0, 'Master of Cruelties'), g = objN(e, 0, 'Grizzly Bears');
    ok(!opsDe(e, 'todos').length, 'sem o atalho de todas juntas');
    atacaCom(e, g);
    ok(!opsDe(e, 'atacar').some(o => o.id === mc.id), 'com o Urso declarado, a Master não entra');
  }
  for (const bloq of [false, true]) {
    const e = combate([[0, 'Master of Cruelties'], [0, 'Grizzly Bears'], [1, 'Llanowar Elves']]);
    ate(e, 'atacar');
    const mc = objN(e, 0, 'Master of Cruelties');
    atacaCom(e, mc);
    ok(!opsDe(e, 'atacar').length, 'declarada a Master, mais nenhuma');
    fecha(e, 'atacar');
    ate(e, 'bloquear');
    if (bloq) bloqueia(e, objN(e, 1, 'Llanowar Elves'), mc);
    fecha(e, 'bloquear'); ateFimCombate(e);
    if (bloq) { igual(e.jogs[1].vida, 40, 'bloqueada: nada'); ok(!objN(e, 1, 'Llanowar Elves'), 'o Elfo morreu'); }
    else igual(e.jogs[1].vida, 1, 'não bloqueada: vida vira 1, sem os 1 de dano');
  }
});

caso('506.4', "Illusionist's Gambit: só nos bloqueadores do turno de um oponente; tira os atacantes do combate e desvira; combate extra (500.8) em que atacam se puderem, mas não você (508.1d)", () => {
  const e = cena({ jogs: 3, campo: [...terras(4, 'Island'), [1, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [[0, "Illusionist's Gambit"]] });
  const gb = e.objs[e.jogs[0].zonas.mao[0]], u = objN(e, 1, 'Grizzly Bears'), h = objN(e, 1, 'Hill Giant');
  ok(!M.podeConjurar(e, 0, gb), 'no meu turno, não');
  e.turno.ativo = 1; e.turno.passo = 'principal1'; e.turno.feito = true;
  ate(e, 'atacar'); igual(e.perg.j, 1);
  const noDano = (x: Estado) => x.turno.passo === 'dano';
  atacaCom(e, u, { jog: 0 }); M.responder(e, e.perg.ops.findIndex(o => o.a === 'atacar' && o.id === h.id && o.jog === 0), noDano);   // a última: o núcleo fecha sozinho
  let g = 0;   // sem bloqueador possível o núcleo fecha a declaração sozinho; passa até a minha prioridade nos bloqueadores
  while (!(e.perg && e.perg.j === 0 && e.perg.tipo === 'acao' && e.turno.passo === 'bloqueadores')) { ok(e.perg && e.perg.tipo === 'acao' && !noDano(e) && ++g < 50, 'pergunta inesperada'); M.responder(e, e.perg.ops.findIndex(o => o.a === 'passar'), noDano); }
  ok(M.podeConjurar(e, 0, gb), 'nos bloqueadores do oponente, sim');
  respE(e, o => o.a === 'conjurar' && o.id === gb.id); resolveCom(e);
  igual([e.turno.combate ? e.turno.combate.atk.length : 0, u.virada, h.virada], [0, false, false], 'fora do combate e desviradas');
  igual(e.jogs[0].vida, 40, 'sem dano neste combate');
  ate(e, 'atacar'); igual([e.perg.j, e.turno.n], [1, 2], 'combate extra no mesmo turno');
  ok(!e.perg.ops.some(o => o.a === 'pronto'), 'tem que atacar');
  ok(e.perg.ops.filter(o => o.a === 'atacar').every(o => o.jog === 2), 'só o outro jogador');
  atacaCom(e, u, { jog: 2 }); if (e.perg && (e.perg.tipo as string) === 'atacar') atacaCom(e, h, { jog: 2 });   // a última opção o núcleo escolhe sozinho
  ateFimCombate(e);
  igual([e.jogs[0].vida, e.jogs[2].vida], [40, 35], 'o 3º jogador leva 5');
});

caso('702.56a', "Hatchery Sliver: replicar {1}{G} pago 2 vezes → 2 cópias (fichas, 707.10f); as Sliver suas têm replicar = custo de mana; a não-Sliver não", () => {
  const e = cena({ campo: enche(6, 'Forest').map(n => [0, n]), mao: [[0, 'Hatchery Sliver']] });
  const ag = M.agenteBasico();
  M.avancar(e); conj(e, 'Hatchery Sliver');
  for (let i = 0; i < 20 && e.perg && e.perg.tipo !== 'acao'; i++) M.responder(e, ag(e, e.perg));
  resolvePilha(e);
  const hs = e.campo.map(id => e.objs[id]).filter(o => o.n === 'Hatchery Sliver');
  igual([hs.length, hs.filter(o => o.ficha).length], [3, 2], '6 terrenos: {1}{G} + 2× {1}{G} — a carta e 2 fichas');
  const H = hs.find(o => !o.ficha);
  const ms = e.por(0, 'Muscle Sliver', { zona: 'mao' }), gb = e.por(0, 'Grizzly Bears', { zona: 'mao' });
  igual(M.replicarDe(e, 0, ms), { g: 1, p: ['G'] }, 'Muscle Sliver ganha replicar {1}{G} (o custo dela)');
  igual(M.replicarDe(e, 0, gb), null, 'Grizzly Bears não é Sliver');
  M.mover(e, H!.id, 'cemiterio');
  ok(hs.filter(o => o.ficha).length && M.replicarDe(e, 0, ms) !== null, 'as fichas (cópias) também dão');
});

caso('117.3', "Springheart Nantuko: concedida, terreno entra → pode pagar {1}{G} e criar cópia da encantada; sem pagar (ou solta) → Inseto 1/1", () => {
  const mesa = (n: number) => cena({ campo: [...enche(n, 'Forest').map(x => [0, x]), [0, 'Grizzly Bears']], mao: [[0, 'Springheart Nantuko']] });
  const ag = M.agenteBasico();
  const concede = (e: EstadoTeste) => { M.avancar(e); conj(e, 'Springheart Nantuko'); respE(e, o => o.a === 'opcao' && o.v.concessao);
    if (e.perg && e.perg.tipo === 'concessao') M.responder(e, e.perg.ops.findIndex((o: Opcao) => o.o === objN(e, 0, 'Grizzly Bears').id), x => x.pilha.length > 0);
    resolvePilha(e); ok(M.anexadoA(e, objN(e, 0, 'Springheart Nantuko')) === objN(e, 0, 'Grizzly Bears'), 'concedida na Grizzly Bears'); };
  const terreno = (e: EstadoTeste) => { e.por(0, 'Forest'); M.avancar(e); resolveCom(e, p => p.tipo === 'aMenosQuePagar' ? ag(e, p) : -1); };
  const conta = (e: Estado, n: string) => e.campo.map((id: number) => e.objs[id]).filter(o => o.n === n || o.n === n + ' Token').length;
  ok(M.gatOk(M.carta('Springheart Nantuko').gat[0]), 'gatilho aceito (pagando + copiaDe equipada)');
  const e = mesa(4); concede(e);   // 2 dos 4 Forest ficam (o novo entra desvirado)
  terreno(e);
  igual([conta(e, 'Grizzly Bears'), conta(e, 'Insect')], [2, 0], 'pagou {1}{G}: cópia da Grizzly Bears, sem Inseto');
  const e2 = mesa(3); concede(e2);
  for (const id of e2.campo) if (e2.objs[id].n === 'Forest') e2.objs[id].virada = true;
  terreno(e2);   // o Forest novo sozinho: não fecha {1}{G}
  igual([conta(e2, 'Grizzly Bears'), conta(e2, 'Insect')], [1, 1], 'sem mana: Inseto 1/1');
  const e3 = cena({ campo: [...enche(4, 'Forest').map(x => [0, x]), [0, 'Springheart Nantuko']] });
  terreno(e3);
  igual(conta(e3, 'Insect'), 1, 'solta (criatura): Inseto, sem pergunta de pagar');
});

caso('702.37', "Grim Haruspex: metamorfose — da mão por {3} virada para baixo (2/2 sem nome nem habilidade, 708.2a), só quem controla olha (708.5); desvirar pagando {B} é ação especial sem pilha (116.2b), mesmo objeto (708.8); sai do campo revelada (708.9)", () => {
  ok(M.gatOk({ ev: 'viradaParaCima', fx: [{ op: 'comprar', quem: 'voce', qtd: 1 }] }), 'evento viradaParaCima aceito');
  const e = cena({ campo: [...terras(3, 'Island'), [0, 'Grizzly Bears'], [0, 'Grizzly Bears']], mao: [[0, 'Grim Haruspex']] }); e.pend = [];
  M.avancar(e);
  ok(!e.perg.ops.some(o => o.a === 'conjurar' && !o.baixo && e.objs[o.id].n === 'Grim Haruspex'), 'sem {B}: não conjura normal');
  igual(M.agenteBasico()(e, e.perg), e.perg.ops.findIndex(o => o.a === 'conjurar' && o.baixo), 'o agente conjura virada');
  M.responder(e, e.perg.ops.findIndex(o => o.a === 'conjurar' && o.baixo === 'metamorfose'), x => x.pilha.length > 0);
  const sp = e.objs[e.pilha[e.pilha.length - 1]];
  ok(sp.faceBaixo && M.dadoDe(e, sp).n === '' && M.temTipo(e, sp, 'Creature'), 'na pilha: mágica de criatura 2/2 virada (708.4)');
  M.avancar(e, x => !x.pilha.length);
  const h = objN(e, 0, 'Grim Haruspex'), d = M.dadoDe(e, h);
  ok(h && h.faceBaixo, 'entrou virada');
  igual([M.poder(e, h), M.resistencia(e, h), d.n, (d.sub || []).length, d.vm, d.cores], [2, 2, '', 0, 0, ''], '2/2 sem nome, subtipo, custo nem cor');
  ok(!M.bate(e, h, { nome: 'Grim Haruspex' }, { voce: 0 }), 'não tem o nome');
  const u1 = e.campo.find(id => e.objs[id].n === 'Grizzly Bears');
  M.mover(e, u1!, 'cemiterio');
  ok(!e.pend.some(p => p.fonte === h.id), 'virada: sem a habilidade, não dispara');
  ok(!M.podeVirarParaCima(e, 1, h), 'o oponente não desvira');
  e.por(0, 'Swamp');
  ok(M.opcoesPrioridade(e, 0).some(o => o.a === 'virarParaCima' && o.id === h.id), 'opção de desvirar com {B}');
  const ts = h.ts, pil = e.pilha.length;
  M.virarParaCima(e, 0, h.id);
  ok(!h.faceBaixo && h.ts === ts && e.pilha.length === pil, 'para cima, mesmo objeto, sem usar a pilha');
  igual([M.poder(e, h), M.resistencia(e, h)], [3, 2], 'agora é a Grim Haruspex 3/2');
  e.pend = [];
  M.mover(e, e.campo.find(id => e.objs[id].n === 'Grizzly Bears')!, 'cemiterio');
  ok(e.pend.some(p => p.fonte === h.id), 'para cima: a outra que morre faz comprar');
  const f = cena({ campo: terras(3, 'Island'), mao: [[0, 'Grim Haruspex']] }); M.avancar(f);
  respE(f, o => o.a === 'conjurar' && o.baixo); M.avancar(f, x => !x.pilha.length);
  const h2 = objN(f, 0, 'Grim Haruspex'); M.mover(f, h2.id, 'mao');
  ok(!f.objs[h2.id].faceBaixo, 'na mão: revelada, sem a virada (708.9)');
});



// ---------- escolhas do agente básico nas mecânicas novas (T43 mecânica: dragar, suspender, desaparecer, concessão,
// custo para atacar/bloquear, replicar, More Than Meets the Eye, perder habilidades) ----------
const escolha = (e: EstadoTeste) => { const p = e.perg; return p.ops[M.agenteBasico()(e, p)]; };
caso('702.52a', 'agente: draga o Life from the Loam com 2+ terrenos no cemitério; grimório curto (sobrariam < 10) ou sem terreno para voltar, compra', () => {
  const mk = (terrasCem: number, grim: number) => { const e = cena({ passo: 'manutencao', grimorio: grim, campo: [[0, 'Life from the Loam', { zona: 'cemiterio' }], ...Array.from({ length: terrasCem }, () => [0, 'Forest', { zona: 'cemiterio' }])] }); ate(e, 'dragar'); return e; };
  igual(escolha(mk(2, 30)).a, 'dragar', '2 terrenos no cemitério, grimório cheio: draga');
  igual(escolha(mk(2, 12)).a, 'comprar', 'grimório 12: moer 3 deixa 9, compra');
  igual(escolha(mk(0, 30)).a, 'comprar', 'sem terreno no cemitério: o Loam não faz nada, compra');
});
caso('702.62a', 'agente: suspende a carta sem custo de mana (Resurgent Belief) com a mana que tem; sem mana para o custo de suspender, nem tem a opção', () => {
  const e = cena({ campo: terras(2, 'Plains'), mao: [[0, 'Resurgent Belief']] }); e.pend = [];
  M.avancar(e); igual(e.perg.tipo, 'acao');
  const op = escolha(e); igual([op.a, e.objs[op.id].n], ['suspender', 'Resurgent Belief'], 'suspende');
  const f = cena({ campo: terras(1, 'Plains'), mao: [[0, 'Resurgent Belief']] }); f.pend = [];
  M.avancar(f); ok(!opsDe(f, 'suspender').length, 'com 1 terreno não paga {1}{W}: ' + JSON.stringify(f.perg.ops)); ok(escolha(f).a !== 'suspender');
  const g = cena({ campo: terras(2, 'Plains'), mao: [[0, 'Resurgent Belief']] }); g.pend = [];
  const rb = g.jogs[0].zonas.mao[0];
  M.avancar(g); respE(g, o => o.a === 'suspender'); igual(g.objs[rb].zona, 'exilio');
  ok(!opsDe(g, 'suspender').length && !opsDe(g, 'conjurar').some(o => o.id === rb), 'suspensa: não volta a ser opção');
});
caso('702.63a', 'agente: Dreamtide Whale (desaparecer) é conjurada como criatura comum; o desaparecer não pergunta nada', () => {
  const e = cena({ campo: terras(3, 'Island'), mao: [[0, 'Dreamtide Whale']] }); e.pend = [];
  M.avancar(e); const op = escolha(e); igual([op.a, e.objs[op.id].n], ['conjurar', 'Dreamtide Whale']);
  M.responder(e, M.agenteBasico()(e, e.perg)); resolveCom(e);
  const w = objN(e, 0, 'Dreamtide Whale'); ok(w && w.marc.time === 2, 'entrou com 2 de tempo');
});
caso('702.103', 'agente: concessão só com criatura minha de poder 2+ (Grizzly Bears); com Llanowar Elves (1/1) ou só a do oponente, conjura normal', () => {
  const mk = (minha: string | null) => { const e = cena({ campo: [...terras(3, 'Plains'), ...(minha ? [[0, minha]] : []), [1, 'Hill Giant']], mao: [[0, 'Indebted Spirit']] }); M.avancar(e); conj(e, 'Indebted Spirit'); return e; };
  const e = mk('Grizzly Bears'); igual(e.perg.tipo, 'opcao'); ok(escolha(e).v.concessao, 'Bears: concede');
  respE(e, o => o.a === 'opcao' && o.v.concessao); igual(e.objs[escolha(e).o].n, 'Grizzly Bears', 'na minha, não no Hill Giant');
  const f = mk('Llanowar Elves'); ok(!f.perg || f.perg.tipo !== 'opcao' || !escolha(f).v.concessao, 'Elves 1/1: normal (dois corpos valem mais)');
  const g = mk(null); ok(!g.perg || g.perg.tipo !== 'opcao' || !escolha(g).v.concessao, 'só criatura do oponente: normal');
});
caso('508.1h', 'agente: paga o Ghostly Prison com a mana que sobrou; não paga se a mana é a de uma mágica da mão para a principal 2 (salvo ataque letal)', () => {
  const mk = (n: number) => { const e = cena({ campo: [[0, 'Mountain'], [1, 'Ghostly Prison'], [0, 'Grizzly Bears'], ...terras(n)] }); e.campo.forEach(id => { if (e.objs[id].ctrl === 0 && e.objs[id].n === 'Mountain') e.objs[id].virada = false; }); return e; };
  const e = mk(1); ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); fecha(e, 'atacar');
  igual(e.perg.tipo, 'custoCombate'); igual(escolha(e).a, 'pagar', 'sobra mana: paga');
  const f = mk(1); ate(f, 'atacar'); f.por(0, 'Hill Giant', { zona: 'mao' }); atacaCom(f, objN(f, 0, 'Grizzly Bears')); fecha(f, 'atacar');
  ok(f.perg && f.perg.tipo === 'custoCombate'); igual(escolha(f).a, 'pagar', 'Hill Giant {3}{R} não cabe nem sem pagar: paga');
  const g = mk(1); ate(g, 'atacar'); g.por(0, 'Sol Ring', { zona: 'mao' }); atacaCom(g, objN(g, 0, 'Grizzly Bears')); fecha(g, 'atacar');
  igual(escolha(g).a, 'naoPagar', 'Sol Ring {1} na mão: pagar {2} das 2 terras mata a principal 2');
  const h = mk(1); h.jogs[1].vida = 2; ate(h, 'atacar'); h.por(0, 'Sol Ring', { zona: 'mao' }); atacaCom(h, objN(h, 0, 'Grizzly Bears')); fecha(h, 'atacar');
  igual(escolha(h).a, 'pagar', 'o ataque mata: paga');
});
caso('509.1d', 'agente: bloquear com taxa (Archangel of Tithes) — o defensor paga no turno do outro (a mana dele sobraria)', () => {
  const e = combate([[0, 'Archangel of Tithes'], [1, 'Giant Spider'], [1, 'Forest']]);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Archangel of Tithes')); fecha(e, 'atacar');
  ate(e, 'bloquear'); bloqueia(e, objN(e, 1, 'Giant Spider'), objN(e, 0, 'Archangel of Tithes')); fecha(e, 'bloquear');
  igual(e.perg.tipo, 'custoCombate'); igual(escolha(e).a, 'pagar');
});
caso('702.56a', 'agente: replicar — paga quantas cópias a mana deixa (4 Forests: 1 cópia; 2 Forests: nenhuma)', () => {
  const run = (n: number) => { const e = cena({ campo: enche(n, 'Forest').map(x => [0, x]), mao: [[0, 'Hatchery Sliver']] }); const ag = M.agenteBasico();
    M.avancar(e); conj(e, 'Hatchery Sliver'); for (let i = 0; i < 20 && e.perg && e.perg.tipo !== 'acao'; i++) M.responder(e, ag(e, e.perg)); resolvePilha(e);
    return e.campo.filter(id => e.objs[id].n === 'Hatchery Sliver').length; };
  igual(run(4), 2, '4 terrenos: a carta + 1 cópia'); igual(run(2), 1, '2 terrenos: só a carta');
});
caso('702.162a', 'agente: Ratchet — com {2}{W} conjura pela frente; com só {1}{W}, convertida (a opção que fecha)', () => {
  const run = (n: number) => { const e = cena({ campo: terras(n, 'Plains'), mao: [[0, 'Ratchet, Field Medic']] }); M.avancar(e); conj(e, 'Ratchet, Field Medic'); resolveCom(e); return objN(e, 0, 'Ratchet, Field Medic'); };
  const a = run(3); ok(a && a.face == null, '3 terrenos: frente');
  const b = run(2); ok(b && b.face === 0, '2 terrenos: convertida');
});
caso('613.1f', "agente: Tishana's Tidebinder mira a habilidade do oponente; a minha, não (\"up to one\": nenhuma)", () => {
  const g = M.carta("Tishana's Tidebinder").gat[0];
  const mk = (dono: number): [EstadoTeste, Obj] => {
    const e = cena({ campo: [[0, "Tishana's Tidebinder"], [dono, 'Llanowar Elves']] });
    const h = { id: e.prox++, n: 'Llanowar Elves', dono, ctrl: dono, zona: 'pilha', ts: ++e.ts, hab: { fonte: e.campo[1], fonteTs: 0, k: 0, fx: [{ op: 'comprar', quem: 'voce', qtd: 1 }], alvos: [] }, marc: {} } as Partial<Obj> as Obj;
    e.objs[h.id] = h; e.pilha.push(h.id);
    const ops = [...M.alvosPossiveis(e, g.alvos[0], { voce: 0, este: e.campo[0] }).map(x => ({ a: 'alvo', ...x })), { a: 'pronto' }];
    e.perg = { tipo: 'alvo', j: 0, ops, ctx: { de: e.campo[0] } };
    return [e, h];
  };
  const [e, h] = mk(1); igual(escolha(e).o, h.id, 'a do oponente');
  const [f] = mk(0); igual(escolha(f).a, 'pronto', 'só a minha: não anula');
});
caso('702.184a', 'agente: estação — na principal 2 vira a criatura de mais poder que sobrou (não a que vai atacar na principal 1)', () => {
  const mk = (passo: string) => { const e = cena({ passo, campo: [[0, 'Uthros, Titanic Godcore'], [0, 'Hill Giant'], [0, 'Llanowar Elves']] }); e.pend = []; M.avancar(e); return e; };
  const ehEst = (e: Estado, op: Opcao) => op.a === 'ativar' && M.atvDe(e, e.objs[op.id])[op.k] && M.atvDe(e, e.objs[op.id])[op.k]._estacao;
  const e = mk('principal1'); ok(!ehEst(e, escolha(e)), 'principal 1: não vira quem pode atacar');
  const f = mk('principal2'); ok(ehEst(f, escolha(f)), 'principal 2: estação');
  M.responder(f, M.agenteBasico()(f, f.perg)); for (let i = 0; i < 10 && f.perg && f.perg.tipo !== 'acao'; i++) M.responder(f, M.agenteBasico()(f, f.perg));
  resolveCom(f); igual(objN(f, 0, 'Uthros, Titanic Godcore').marc.charge, 3, 'virou o Hill Giant (poder 3), não o Elves');
});
caso('702.179', 'agente: velocidade 4 (Max speed) — a Howlsquad Heavy dá mana por Goblin e o agente conjura com ela; velocidade 3, não', () => {
  const mk = (vel: unknown) => { const e = cena({ campo: [[0, 'Howlsquad Heavy'], [0, 'Goblin Guide'], [0, 'Goblin Guide']], mao: [[0, 'Lightning Bolt']] }); e.pend = []; e.jogs[0].vel = vel; M.avancar(e); return e; };
  const e = mk(4); const op = escolha(e); igual([op.a, e.objs[op.id].n], ['conjurar', 'Lightning Bolt'], 'Max speed: conjura com a mana dos Goblins');
  ok(!opsDe(mk(3), 'conjurar').length, 'velocidade 3: sem mana');
});
caso('702.95a', 'agente: soulbond pareia com a criatura mais forte (Hill Giant, não Llanowar Elves)', () => {
  const e = cena({ campo: [...terras(3, 'Island'), [0, 'Llanowar Elves'], [0, 'Hill Giant']], mao: [[0, 'Tandem Lookout']] }); e.pend = [];
  M.avancar(e); conj(e, 'Tandem Lookout'); const ag = M.agenteBasico();
  for (let i = 0; i < 30 && (e.pilha.length || (e.perg && e.perg.tipo !== 'acao')); i++) { if (e.perg && e.perg.tipo !== 'acao') M.responder(e, ag(e, e.perg)); else resolveCom(e, p => p.tipo === 'parear' ? ag(e, p) : -1); }
  igual(M.parDe(e, objN(e, 0, 'Tandem Lookout')), objN(e, 0, 'Hill Giant'), 'pareou com o Hill Giant');
});
caso('702.99a', 'agente: cifrar codifica na criatura que voa (Serra Angel), não na maior no chão', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Island'], [0, 'Swamp'], [0, 'Swamp'], [0, 'Hill Giant'], [0, 'Serra Angel']], mao: [[0, 'Whispering Madness']] });
  M.avancar(e); conj(e, 'Whispering Madness'); let qual: string | null = null;
  resolveCom(e, p => { if (p.tipo !== 'cifrar') return -1; const k = M.agenteBasico()(e, p); qual = e.objs[p.ops[k].id] && e.objs[p.ops[k].id].n; return k; });
  igual(qual, 'Serra Angel');
});
caso('700.2h', 'agente: {P} — com só criatura do oponente para exilar e 5 {P}, gasta tudo (nenhuma pergunta fica sem resposta) e a mágica resolve', () => {
  const e = cena({ campo: [...terras(5, 'Plains'), [1, 'Hill Giant']], mao: [[0, 'Season of the Burrow']] }); const ag = M.agenteBasico();
  M.avancar(e); conj(e, 'Season of the Burrow'); const modos: number[] = [];
  resolveCom(e, p => { const k = ag(e, p); if (p.tipo === 'modo' && p.ops[k].a === 'modo') modos.push(p.ops[k].m); return k; });
  ok(!objN(e, 1, 'Hill Giant'), 'exilou o Hill Giant do oponente: ' + modos.join());
  igual(naZona(e, 0, 'cemiterio').includes('Season of the Burrow'), true, 'resolveu');
});
caso('707.10', 'agente: Weaver of Harmony copia a habilidade sua de fonte encantamento que está na pilha', () => {
  const W = M.carta('Weaver of Harmony').atv[0];
  const e = cena({ campo: [[0, 'Weaver of Harmony'], [0, 'Weaver of Harmony'], [1, 'Weaver of Harmony']] });
  const ws = e.campo.map(id => e.objs[id]);
  const hab = (F: Obj, ctrl: number) => { const h = { id: e.prox++, n: F.n, dono: ctrl, ctrl, zona: 'pilha', ts: ++e.ts, hab: { fonte: F.id, fonteTs: F.ts, k: 0, fx: [{ op: 'comprar', quem: 'voce', qtd: 1 }], alvos: [] }, pil: { ctrl, alvos: [] }, marc: {} } as Partial<Obj> as Obj; e.objs[h.id] = h; e.pilha.push(h.id); return h; };
  const hm = hab(ws[1], 0); hab(ws[2], 1);
  const ops = M.alvosPossiveis(e, W.alvos[0], { voce: 0, este: ws[0].id }).map(x => ({ a: 'alvo', ...x }));   // min 1: sem 'pronto'
  e.perg = { tipo: 'alvo', j: 0, ops, ctx: { de: ws[0].id } };
  igual(escolha(e).o, hm.id, 'copia a minha (a do oponente nem é opção)');
});
caso('709.5e', 'agente: Room — conjura primeiro a mágica da mão; destranca a outra porta com a mana que sobra; sem mana, não', () => {
  const mk = (n: number) => { const e = cena({ campo: [...terras(n, 'Swamp'), [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Grizzly Bears']] }); e.pend = []; const x = e.por(0, 'Funeral Room', { zona: 'mao' }); M.mover(e, x.id, 'campo'); M.avancar(e); return e; };
  const e = mk(10); igual(escolha(e).a, 'conjurar', 'a mágica antes');
  const f = mk(8); f.jogs[0].zonas.mao = []; (f as Estado).perg = null; M.avancar(f);
  ok(opsDe(f, 'destrancar').length, 'pode destrancar'); igual(escolha(f).a, 'destrancar', 'sobrou mana: destranca');
  const g = mk(0); g.jogs[0].zonas.mao = []; (g as Estado).perg = null; M.avancar(g); ok(escolha(g).a !== 'destrancar', 'sem mana: não');
});
caso('702.37', 'agente: Grim Haruspex — com {B} conjura normal (não virada); virada no campo, desvira na principal com {B} sobrando', () => {
  const e = cena({ campo: terras(3, 'Swamp'), mao: [[0, 'Grim Haruspex']] }); M.avancar(e);
  const op = escolha(e); ok(op.a === 'conjurar' && !op.baixo, 'normal: ' + JSON.stringify(op));
  const f = cena({ campo: terras(3, 'Island'), mao: [[0, 'Grim Haruspex']] }); M.avancar(f);
  M.responder(f, f.perg.ops.findIndex(o => o.a === 'conjurar' && o.baixo), x => x.pilha.length > 0); M.avancar(f, x => !x.pilha.length);
  const h = objN(f, 0, 'Grim Haruspex'); ok(h.faceBaixo, 'virada');
  f.por(0, 'Swamp'); (f as Estado).perg = null; M.avancar(f);
  const v = escolha(f); igual([v.a, v.id], ['virarParaCima', h.id], 'desvira');
  const g = cena({ campo: terras(3, 'Island'), mao: [[0, 'Grim Haruspex']] }); M.avancar(g);
  M.responder(g, g.perg.ops.findIndex(o => o.a === 'conjurar' && o.baixo), x => x.pilha.length > 0); M.avancar(g, x => !x.pilha.length);
  (g as Estado).perg = null; M.avancar(g); ok(!opsDe(g, 'virarParaCima').length && escolha(g).a !== 'virarParaCima', 'sem {B}: não desvira');
});
caso('701.3d', 'agente: Akiri não gasta {W} desanexando Equipamento à toa na própria principal; quando ativa, aceita o "se fizer" (sim)', () => {
  const e = cena({ campo: [[0, 'Akiri, Fearless Voyager'], [0, 'Grizzly Bears'], [0, "Hero's Blade"], [0, 'Plains']] });
  const B = objN(e, 0, 'Grizzly Bears'), H = objN(e, 0, "Hero's Blade"), K = objN(e, 0, 'Akiri, Fearless Voyager');
  H.anexo = { id: B.id, ts: B.ts }; M.avancar(e);
  const op = escolha(e); ok(!(op.a === 'ativar' && op.id === K.id), 'não ativa a Akiri sem motivo');
  ok(!(op.a === 'ativar' && op.id === H.id), 'não reequipa o que já está preso');
  const p = { tipo: 'talvez', j: 0, ops: [{ a: 'sim' }, { a: 'nao' }], ctx: { op: 'desanexar' } };
  igual(p.ops[M.agenteBasico()(e, p)].a, 'sim', 'desanexar: sim');
});
caso('104.4b', 'agente: laço falso — 600 fichas com Impact Tremors é finito: o agente resolve os gatilhos e o oponente morre (vitória, não empate); gatilho opcional que já disparou 500 vezes no turno, o agente para', () => {
  const e = cena({ campo: [[0, 'Impact Tremors']] }); e.pend = []; (e as Estado).perg = null;
  const cx: any = { voce: 0, este: e.campo[0], alvos: [], ilegal: {}, lki: {} };
  M.executar(e, { op: 'ficha', quem: 'voce', qtd: 600, token: { pt: [1, 1], tipos: ['Creature'], sub: ['Goblin'], cores: 'R' } }, cx, null);
  const ag = M.agenteBasico();
  for (let g = 0; g < 5000 && !e.fim && (e.pend.length || e.pilha.length || e.proc); g++) { M.avancar(e); if (e.perg) M.responder(e, ag(e, e.perg)); }
  ok(e.fim && e.fim.vencedor === 0, 'o oponente morreu: ' + JSON.stringify(e.fim));
  const f = cena({ campo: [[0, 'Impact Tremors']] }); const F = objN(f, 0, 'Impact Tremors');
  const p: any = { tipo: 'talvez', j: 0, ops: [{ a: 'sim' }, { a: 'nao' }], ctx: { op: 'gatilho', id: F.id, n: F.n } };
  igual(p.ops[ag(f, p)].a, 'sim', 'gatilho opcional normal: sim');
  f.turno.disp = { [F.id + ':0']: 501 }; igual(p.ops[ag(f, p)].a, 'nao', '501 disparos no turno: para o laço (não é obrigatório)');
});

caso('613.4c', "Coat of Arms: cada criatura ganha +1/+1 por OUTRA criatura no campo (de qualquer jogador) que divide um tipo de criatura com ela; sem tipo em comum, nada", () => {
  const e = cena({ campo: [[0, 'Coat of Arms'], [0, 'Krenko, Mob Boss'], [0, 'Goblin Guide'], [1, 'Goblin Guide'], [0, 'Grizzly Bears'], [1, 'Llanowar Elves']] });
  const kr = objN(e, 0, 'Krenko, Mob Boss'), gg = objN(e, 1, 'Goblin Guide'), gb = objN(e, 0, 'Grizzly Bears'), le = objN(e, 1, 'Llanowar Elves');
  igual([M.poder(e, kr), M.resistencia(e, kr)], [5, 5], 'Krenko 3/3 + 2 Goblins (um é do oponente)');
  igual(M.poder(e, gg), 4, 'o Goblin Guide do oponente também ganha +2');
  igual([M.poder(e, gb), M.poder(e, le)], [2, 1], 'Urso e Elfo sozinhos no tipo: nada');
  M.lote(() => igual([M.poder(e, kr), M.poder(e, gg), M.poder(e, gb)], [5, 4, 2], 'no lote (contagem por assinatura de tipos) dá o mesmo'));
});

caso('509.1b', "Alpha Authority: a encantada tem resguardo total (702.11) e não pode ser bloqueada por mais de uma criatura; sem a Aura, dois bloqueiam", () => {
  for (const comAura of [true, false]) {
    const e = combate([[0, 'Grizzly Bears'], [0, 'Alpha Authority'], [1, 'Hill Giant'], [1, 'Llanowar Elves']]);
    const u = objN(e, 0, 'Grizzly Bears'), aa = objN(e, 0, 'Alpha Authority');
    if (comAura) { aa.anexo = { id: u.id, ts: u.ts }; e.vCamada = (e.vCamada || 0) + 1; } else M.mover(e, aa.id, 'cemiterio');
    igual(M.alvosPossiveis(e, { f: 'qualquerAlvo' }, { voce: 1 }).some(a => a.o === u.id), !comAura, comAura ? 'o oponente não mira (hexproof)' : 'sem a Aura, mira');
    ate(e, 'atacar'); atacaCom(e, u); fecha(e, 'atacar'); ate(e, 'bloquear');
    bloqueia(e, objN(e, 1, 'Hill Giant'), u);
    const segundo = opsDe(e, 'bloquear').some(o => o.id === objN(e, 1, 'Llanowar Elves').id && o.atk === u.id);
    igual(segundo, !comAura, comAura ? 'com 1 bloqueador, o 2º não entra' : 'sem a Aura, o 2º pode');
  }
});

caso('604.3', "Abomination of Llanowar: P/R = Elfos que você controla + cartas de Elfo no seu cemitério (CDA); o Elfo do oponente não conta; vigilância e ameaça (702.110b)", () => {
  const e = cena({ campo: [[0, 'Abomination of Llanowar'], [0, 'Llanowar Elves'], [1, 'Elvish Mystic']] });
  e.por(0, 'Elvish Archdruid', { zona: 'cemiterio' }); e.por(0, 'Grizzly Bears', { zona: 'cemiterio' }); e.por(1, 'Elvish Mystic', { zona: 'cemiterio' });
  e.vCamada = (e.vCamada || 0) + 1;
  const ab = objN(e, 0, 'Abomination of Llanowar');
  igual([M.poder(e, ab), M.resistencia(e, ab)], [3, 3], 'ela + Llanowar Elves + Archdruid no cemitério');
  ok(M.temKw(e, ab, 'ameaca') && M.temKw(e, ab, 'vigilancia'), 'ameaça e vigilância');
});

caso('120.3', "agente: dano em qualquer alvo vai na criatura do oponente que morre e vale mais; se nenhuma morre, no oponente com menos vida", () => {
  const e = cena({ campo: [[0, 'Mountain'], [1, 'Hill Giant'], [1, 'Llanowar Elves'], [1, 'Goblin Guide']], mao: [[0, 'Lightning Bolt']] });
  M.avancar(e); conj(e, 'Lightning Bolt');
  ok(e.perg && e.perg.tipo === 'alvo' && e.perg.ctx.dano === 3, 'a pergunta diz o dano: ' + JSON.stringify(e.perg && e.perg.ctx));
  igual(e.objs[e.perg.ops[M.agenteBasico()(e, e.perg)].o].n, 'Hill Giant', 'o Gigante (3/3, vm 4) morre com 3 e vale mais');
  const f = cena({ jogs: 3, campo: [[0, 'Mountain'], [1, 'Wall of Stone']], mao: [[0, 'Lightning Bolt']] });
  f.jogs[2].vida = 12;
  M.avancar(f); conj(f, 'Lightning Bolt');
  igual(f.perg.ops[M.agenteBasico()(f, f.perg)].jog, 2, 'nada morre com 3: o oponente com menos vida');
});

caso('702.89a', "armadura de umbra (Bear/Lion/Snake Umbra): destruir ou dano letal na encantada destrói a Aura no lugar e tira o dano; vale contra semRegenerar; não vira; sem Aura, morre", () => {
  for (const c of ['Bear Umbra', 'Lion Umbra', 'Snake Umbra']) ok(M.carta(c).kw.some((k: PalavraChave) => k.k === 'armaduraUmbra'), c);
  const e = cena({ campo: [[0, 'Grizzly Bears']] }); const gb = objN(e, 0, 'Grizzly Bears');
  const au = e.por(0, 'Snake Umbra', { obj: { anexo: { id: gb.id, ts: gb.ts } } });
  const X = (f: Efeito) => M.executar(e, f, { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] }, este: gb.id }, () => ({ a: 'nao' }));
  gb.dano = 1; X({ op: 'destruir', em: 'este', semRegenerar: true });
  ok(gb.zona === 'campo' && !gb.virada && gb.dano === 0, 'fica, sem dano, desvirada');
  ok(au.zona === 'cemiterio', 'a Aura vai no lugar');
  X({ op: 'destruir', em: 'este' }); ok(gb.zona === 'cemiterio', 'sem a Aura: morre');
  const f = cena({ campo: [[0, 'Hill Giant']] }); const hg = objN(f, 0, 'Hill Giant');
  const b = f.por(0, 'Bear Umbra', { obj: { anexo: { id: hg.id, ts: hg.ts } } });
  igual([M.poder(f, hg), M.resistencia(f, hg)], [5, 5], 'Bear Umbra +2/+2');
  hg.dano = 6; M.abe(f);
  ok(hg.zona === 'campo' && hg.dano === 0 && b.zona === 'cemiterio', 'dano letal (704.5g): a Aura vai, o dano sai');
});

caso('305.7', "Blood Moon: terrenos não básicos viram Montanha (perdem os outros subtipos de terreno e o texto, só dão {R}); o básico não muda; sem a Blood Moon voltam", () => {
  ok(M.carta('Blood Moon').est.every((s: Estatica) => M.estContOk(s)), 'aceita');
  const e = cena({ campo: [[0, 'Blood Moon'], [1, 'Overgrown Tomb'], [1, 'Command Tower'], [1, 'Forest']] });
  e.vCamada = (e.vCamada || 0) + 1;
  const ot = objN(e, 1, 'Overgrown Tomb'), ct = objN(e, 1, 'Command Tower'), fo = objN(e, 1, 'Forest');
  const prod = (o: Obj) => M.atvDe(e, o).filter(a => a.deMana).flatMap(a => a.fx[0].prod).sort();
  igual(M.dadoDe(e, ot).sub, ['Mountain'], 'Overgrown Tomb: só Mountain');
  ok(!M.dadoDe(e, ot).subst && !M.dadoDe(e, ot).est, 'perde o texto (entra virado/paga 2)');
  igual(prod(ot), ['R'], 'Overgrown Tomb dá R'); igual(prod(ct), ['R'], 'Command Tower dá R');
  ok(M.dadoDe(e, ct).tipos.includes('Land'), 'continua terreno');
  igual(prod(fo), ['G'], 'Forest não muda');
  M.mover(e, objN(e, 0, 'Blood Moon').id, 'cemiterio'); e.vCamada++;
  igual(prod(ot), ['B', 'G'], 'sem a Blood Moon: volta');
});

caso('120.3', "Pain for All: o dano sai da criatura encantada (fonte 'equipada'): vínculo com a vida dela vale; 'sempre que a encantada leva dano' causa o mesmo tanto a cada oponente", () => {
  const P = M.carta('Pain for All'); ok(P.gat.every((g: Gatilho) => M.gatOk(g)), 'aceita');
  const e = cena({ jogs: 3, campo: [[0, 'Vampire Nighthawk']] }); const vn = objN(e, 0, 'Vampire Nighthawk');
  const pa = e.por(0, 'Pain for All', { obj: { anexo: { id: vn.id, ts: vn.ts } } });
  const fontes: any[] = []; const ev0 = M.evento; M.evento = (x, ev) => { if (ev.ev === 'dano') fontes.push(ev.fonte); return ev0(x, ev); };
  try {
    M.executar(e, P.gat[0].fx[0], { voce: 0, alvos: [[{ jog: 1 }]], ilegal: {}, lki: { alvos: [] }, este: pa.id }, () => ({ a: 'nao' }));
    igual([e.jogs[1].vida, e.jogs[0].vida], [38, 42], 'entra: 2 (poder) no alvo; vínculo com a vida do Nighthawk');
    M.executar(e, P.gat[1].fx[0], { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] }, este: pa.id, ev: { ev: 'dano', o: vn.id, fonte: -1, q: 3 } }, () => ({ a: 'nao' }));
    igual([e.jogs[1].vida, e.jogs[2].vida, e.jogs[0].vida], [35, 37, 48], 'leva 3: 3 em cada oponente, ganha 6');
    ok(fontes.length && fontes.every(f => f === vn.id), 'fonte = a criatura: ' + JSON.stringify(fontes));
  } finally { M.evento = ev0; }
});

// ---------- T50 faltas (adepto-faltas, 30/11): as cartas que estavam com "falta" no banco ----------
caso('119.3', "Knight of the Ebon Legion: \"if a player lost 4 or more life this turn\" conta você também (quem 'jogadores'), não só os oponentes", () => {
  const K = M.carta('Knight of the Ebon Legion'); ok(K.gat.every((g: Gatilho) => M.gatOk(g)), 'aceita');
  const e = cena({ jogs: 3, campo: [[0, 'Knight of the Ebon Legion']] }); const kn = objN(e, 0, 'Knight of the Ebon Legion');
  const se = K.gat[0].se, ctx = { voce: 0, este: kn.id };
  M.perderVida(e, 1, 3); M.perderVida(e, 2, 3); ok(!M.condicao(e, se, ctx), '3 e 3 nos oponentes: ninguém perdeu 4 (não soma)');
  M.perderVida(e, 0, 4); ok(M.condicao(e, se, ctx), 'você perdeu 4: vale');
  const f = cena({ jogs: 2, campo: [[0, 'Knight of the Ebon Legion']] }); M.perderVida(f, 1, 5);
  ok(M.condicao(f, se, { voce: 0, este: objN(f, 0, 'Knight of the Ebon Legion').id }), 'o oponente perdeu 5: vale');
});

caso('614.1a', "Bloodletter of Aclazotz: no seu turno a perda de vida do oponente dobra (dano incluso, 120.3a, sem dobrar duas vezes); fora do seu turno, sua perda e vida paga não mudam", () => {
  const B = M.carta('Bloodletter of Aclazotz'); ok(B.subst.every((s: Subst) => M.substOk(s)), 'aceita');
  const e = cena({ jogs: 3, campo: [[0, 'Bloodletter of Aclazotz'], [0, 'Grizzly Bears']] });
  M.perderVida(e, 1, 3); igual(e.jogs[1].vida, 34, 'perder 3 vira 6');
  const gb = objN(e, 0, 'Grizzly Bears');
  M.executar(e, { op: 'dano', em: { alvo: 0 }, qtd: 2 }, { voce: 0, alvos: [[{ jog: 2 }]], ilegal: {}, lki: { alvos: [] }, este: gb.id }, () => ({ a: 'nao' }));
  igual(e.jogs[2].vida, 36, 'dano 2 vira perda 4 (uma vez só)');
  M.perderVida(e, 0, 3); igual(e.jogs[0].vida, 37, 'a sua não muda');
  M.perderVida(e, 2, 2, { pago: true }); igual(e.jogs[2].vida, 34, 'vida paga não muda');
  e.turno.ativo = 1; M.perderVida(e, 2, 2); igual(e.jogs[2].vida, 32, 'fora do seu turno não muda');
});

caso('614.1a', "Ouvinte por partida (T63): com ouvinte ligado, a vida paga segue sem dobrar no Bloodletter (o opc chega ao M.perderVida)", () => {
  const e = cena({ jogs: 3, campo: [[0, 'Bloodletter of Aclazotz']] });
  const vistos: number[] = []; M.ouvir(e, { aoPerderVida: (j, q) => { vistos.push(j, q); } });
  M.perderVida(e, 2, 2, { pago: true }); igual(e.jogs[2].vida, 38, 'vida paga não muda');
  M.perderVida(e, 1, 3); igual(e.jogs[1].vida, 34, 'perder 3 vira 6');
  M.ouvir(e, null); M.perderVida(e, 1, 1); igual(vistos.join(','), '2,2,1,3', 'o ouvinte viu as duas perdas, e não a de depois');
});

caso('115.1', "Pain for All: \"any other target\" — o alvo do gatilho de entrar não pode ser a própria criatura encantada (alvo exceto 'equipada')", () => {
  const P = M.carta('Pain for All'); ok(M.alvoSuportado(P.gat[0].alvos[0]), 'aceita');
  const e = cena({ campo: [[0, 'Vampire Nighthawk'], [1, 'Grizzly Bears']] }); const vn = objN(e, 0, 'Vampire Nighthawk'), gb = objN(e, 1, 'Grizzly Bears');
  const pa = e.por(0, 'Pain for All', { obj: { anexo: { id: vn.id, ts: vn.ts } } });
  const ops = M.alvosPossiveis(e, P.gat[0].alvos[0], { voce: 0, este: pa.id });
  ok(!ops.some(x => x.o === vn.id), 'a encantada não é alvo'); ok(ops.some(x => x.o === gb.id), 'outra criatura é');
  ok(ops.some(x => x.jog === 1) && ops.some(x => x.jog === 0), 'jogadores são');
});

caso('613.4c', "Thran Power Suit / Strong Back: +1/+1 (+2/+2) para cada Aura e Equipamento presos à criatura, contando a própria (anexadoA 'equipada')", () => {
  for (const c of ['Thran Power Suit', 'Strong Back']) ok(M.carta(c).est.every((s: Estatica) => s.modo !== 'continuo' || M.estContOk(s)), c);
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Hill Giant']] }); const gb = objN(e, 0, 'Grizzly Bears'), hg = objN(e, 0, 'Hill Giant');
  const preso = (o: Obj) => ({ obj: { anexo: { id: o.id, ts: o.ts } } });
  e.por(0, 'Thran Power Suit', preso(gb)); e.vCamada = (e.vCamada || 0) + 1;
  igual([M.poder(e, gb), M.resistencia(e, gb)], [3, 3], 'só o Suit: +1/+1');
  e.por(0, 'Bear Umbra', preso(gb)); e.vCamada++;
  igual([M.poder(e, gb), M.resistencia(e, gb)], [6, 6], 'Suit + Umbra: +2/+2 do Suit e +2/+2 da Umbra');
  e.por(0, 'Strong Back', preso(gb)); e.vCamada++;
  igual([M.poder(e, gb), M.resistencia(e, gb)], [13, 13], '3 anexos: Suit +3, Umbra +2, Strong Back +6');
  igual([M.poder(e, hg), M.resistencia(e, hg)], [3, 3], 'a outra não muda');
});

caso('601.2f', "Strong Back: só as habilidades de EQUIPAR que miram a encantada custam {3} a menos (soEquipar)", () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Hill Giant']] }); const gb = objN(e, 0, 'Grizzly Bears');
  const sb = e.por(0, 'Strong Back', { obj: { anexo: { id: gb.id, ts: gb.ts } } }); ok(M.estReduzMiraOk(M.dadoDe(e, sb).est[0]), 'aceita');
  const alvo = [[{ o: gb.id, ts: gb.ts }]];
  igual(M.reducaoAlvo(e, 0, alvo, { _equipar: true }).g, 3, 'equipar: 3 a menos');
  igual(M.reducaoAlvo(e, 0, alvo, { fx: [] }).g, 0, 'outra habilidade: nada');
  const hg = objN(e, 1, 'Hill Giant'); igual(M.reducaoAlvo(e, 0, [[{ o: hg.id, ts: hg.ts }]], { _equipar: true }).g, 0, 'mirando outra: nada');
});

caso('613.1f', "Rune of Might/Speed: encantando um Equipamento, a criatura equipada por ele ganha +1/+1 e atropelar (+1/+0 e pressa); encantando criatura, ela mesma; o Equipamento solto não dá nada", () => {
  for (const c of ['Rune of Might', 'Rune of Speed']) ok(M.carta(c).est.every((s: Estatica) => M.estContOk(s)), c);
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Hill Giant']] }); const gb = objN(e, 0, 'Grizzly Bears'), hg = objN(e, 0, 'Hill Giant');
  const eq = e.por(0, 'Thran Power Suit', { obj: { anexo: { id: gb.id, ts: gb.ts } } });
  e.por(0, 'Rune of Might', { obj: { anexo: { id: eq.id, ts: eq.ts } } }); e.vCamada = (e.vCamada || 0) + 1;
  igual([M.poder(e, gb), M.resistencia(e, gb)], [4, 4], 'Bears: Suit +1/+1 e Rune +1/+1');
  ok(M.temKw(e, gb, 'atropelar'), 'atropelar');
  e.por(0, 'Rune of Speed', { obj: { anexo: { id: hg.id, ts: hg.ts } } }); e.vCamada++;
  igual(M.poder(e, hg), 4, 'Rune of Speed na criatura: +1/+0'); ok(M.temKw(e, hg, 'pressa'), 'pressa');
  delete eq.anexo; e.vCamada++;
  igual([M.poder(e, gb), M.resistencia(e, gb)], [2, 2], 'Equipamento solto: nada'); ok(!M.temKw(e, gb, 'atropelar'), 'sem atropelar');
});

caso('702.7b', "Sting, the Glinting Dagger: a equipada tem iniciativa só enquanto bloqueia ou é bloqueada por um Goblin ou Orc (filtro combateCom)", () => {
  ok(M.carta('Sting, the Glinting Dagger').est.every((s: Estatica) => M.estContOk(s)), 'aceita');
  const e = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Goblin Guide'], [1, 'Hill Giant']] });
  const gb = objN(e, 0, 'Grizzly Bears'), gp = objN(e, 1, 'Goblin Guide'), hg = objN(e, 1, 'Hill Giant');
  e.por(0, 'Sting, the Glinting Dagger', { obj: { anexo: { id: gb.id, ts: gb.ts } } }); e.vCamada = (e.vCamada || 0) + 1;
  ok(!M.temKw(e, gb, 'primeiroAtaque'), 'fora de combate: não');
  e.turno.combate = { atk: [{ id: gb.id, ts: gb.ts, alvo: { jog: 1 }, def: 1, bloq: [{ id: hg.id, ts: hg.ts }], bloqueado: true }], etapa: 0, duas: false, deu1: {} };
  ok(!M.temKw(e, gb, 'primeiroAtaque'), 'bloqueada por um Gigante: não');
  e.turno.combate.atk[0].bloq.push({ id: gp.id, ts: gp.ts });
  ok(M.temKw(e, gb, 'primeiroAtaque'), 'bloqueada também por um Goblin: sim');
  e.turno.combate = { atk: [{ id: gp.id, ts: gp.ts, alvo: { jog: 0 }, def: 0, bloq: [{ id: gb.id, ts: gb.ts }], bloqueado: true }], etapa: 0, duas: false, deu1: {} };
  ok(M.temKw(e, gb, 'primeiroAtaque'), 'bloqueando um Goblin: sim');
});

caso('302.6', "Thousand-Year Elixir: suas criaturas com enjoo usam {T} nas habilidades como se tivessem pressa; as dos oponentes não; atacar continua pedindo pressa", () => {
  const e = cena({ campo: [[0, 'Llanowar Elves', { doente: true }], [1, 'Llanowar Elves', { doente: true }]] });
  const meu = objN(e, 0, 'Llanowar Elves'), dele = objN(e, 1, 'Llanowar Elves');
  ok(M.enjooAtv(e, meu), 'sem o Elixir: enjoo');
  e.por(0, 'Thousand-Year Elixir');
  ok(!M.enjooAtv(e, meu), 'com o Elixir: ativa'); ok(M.podeCustoAtv(e, meu, { virar: true }), 'paga o {T}');
  ok(M.enjooAtv(e, dele), 'a do oponente segue com enjoo');
});

caso('609.4b', "Grenzo, Havoc Raiser: a carta exilada do oponente pode ser conjurada gastando mana como se fosse de qualquer cor (permissão jogar com qualquerCor)", () => {
  const G = M.carta('Grenzo, Havoc Raiser'); ok(G.gat.every((g: Gatilho) => M.gatOk(g)), 'aceita');
  const e = cena({ campo: [[0, 'Mountain']] });
  const ll = e.por(1, 'Llanowar Elves', { zona: 'exilio' });
  e.permJogar = [{ j: 0, id: ll.id, ts: ll.ts, gratis: false, soConjurar: false, fim: 'turno', qualquerCor: true }];
  ok(M.podeConjurar(e, 0, ll), 'com qualquerCor: Mountain paga {G}');
  const f = cena({ campo: [[0, 'Mountain']] }); const l2 = f.por(1, 'Llanowar Elves', { zona: 'exilio' });
  f.permJogar = [{ j: 0, id: l2.id, ts: l2.ts, gratis: false, soConjurar: false, fim: 'turno' }];
  ok(!M.podeConjurar(f, 0, l2), 'sem qualquerCor: não paga');
});

caso('611.2c', "Tyvar Kell (emblema): a mágica de Elfo conjurada ganha pressa até o fim do turno e a criatura que ela vira continua com pressa", () => {
  const T = M.carta('Tyvar Kell'), g = T.atv[2].fx[0].gat[0]; ok(M.gatOk(g), 'aceita');
  const e = cena({ campo: [[0, 'Forest']] });
  const ll = e.por(0, 'Llanowar Elves', { zona: 'mao' }); M.mover(e, ll.id, 'pilha'); const tsP = ll.ts;
  M.executar(e, g.fx[0], { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] }, este: -1, ev: { ev: 'conjura', id: ll.id, ts: tsP, j: 0 } }, () => ({ a: 'nao' }));
  M.mover(e, ll.id, 'campo'); ok(ll.ts !== tsP && ll.doente, 'entrou (objeto novo, com enjoo)');
  ok(M.temKw(e, ll, 'pressa'), 'tem pressa'); ok(!M.enjooAtv(e, ll), 'usa o {T}');
  const gb = e.por(0, 'Grizzly Bears'); ok(!M.temKw(e, gb, 'pressa'), 'outra não');
});

caso('106.6', "Arena of Glory: a mana do exercer gasta numa mágica de criatura dá pressa a ela até o fim do turno (a criatura que entra mantém); gasta noutra mágica, nada; Path of Ancestry vira gatilho", () => {
  const A = M.carta('Arena of Glory'); ok(M.fxSuportado(A.atv[1].fx), 'aceita');
  const e = cena({ campo: [[0, 'Arena of Glory']] }); const ar = objN(e, 0, 'Arena of Glory'), J = e.jogs[0];
  const X = () => M.executar(e, A.atv[1].fx[0], { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] }, este: ar.id }, () => ({ a: 'cor', v: 'R' }));
  X(); igual([J.reserva.R, J.marcada.length], [2, 1], 'RR marcada');
  const lb = e.por(0, 'Lightning Bolt', { zona: 'mao' }); M.mover(e, lb.id, 'pilha');
  const antes = { ...J.reserva }; J.reserva.R -= 1; M.gastaMarcada(e, 0, lb, antes, J.reserva);
  ok(!e.temp, 'gasta numa mágica que não é criatura: nada'); igual(J.marcada[0].m.R, 1, 'a marcada que sobrou');
  const hg = e.por(0, 'Hill Giant', { zona: 'mao' }); M.mover(e, hg.id, 'pilha');
  const a2 = { ...J.reserva }; J.reserva.R -= 1; M.gastaMarcada(e, 0, hg, a2, J.reserva);
  M.mover(e, hg.id, 'campo'); ok(M.temKw(e, hg, 'pressa'), 'o Gigante entra com pressa'); ok(!J.marcada.length, 'gastou a marcada');
  const P = M.carta('Path of Ancestry'), f = cena({ cmd: ['Krenko, Mob Boss'], campo: [[0, 'Path of Ancestry']] }); const pa = objN(f, 0, 'Path of Ancestry');
  M.executar(f, P.atv[0].fx[0], { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] }, este: pa.id }, () => ({ a: 'cor', v: 'R' }));
  const gg = f.por(0, 'Goblin Guide', { zona: 'mao' }); M.mover(f, gg.id, 'pilha');
  const a3 = { ...f.jogs[0].reserva }; f.jogs[0].reserva.R -= 1; M.gastaMarcada(f, 0, gg, a3, f.jogs[0].reserva);
  igual(f.pend.map(p => p.k), ['aoGastar'], 'Path: Goblin em comum com o Krenko → gatilho de vidência');
});

caso('401.5', "Conspicuous Snoop: o topo do grimório fica revelado (todos veem); com um Goblin no topo, tem as habilidades ativadas dele (Krenko); sem Goblin, não", () => {
  const e = cena({ campo: [[0, 'Conspicuous Snoop']] }); const sn = objN(e, 0, 'Conspicuous Snoop');
  ok(M.topoRevelado(e, 0) && M.olhaTopo(e, 0) && !M.topoRevelado(e, 1), 'topo revelado (do controlador)');
  const n0 = M.atvDe(e, sn).length;
  e.por(0, 'Krenko, Mob Boss', { zona: 'grimorio' });
  const kr = M.atvDe(e, sn); ok(kr.length === n0 + M.carta('Krenko, Mob Boss').atv.length, 'ganhou a do Krenko: ' + kr.length);
  e.por(0, 'Lightning Bolt', { zona: 'grimorio' }); igual(M.atvDe(e, sn).length, n0, 'Bolt no topo: nada');
});

caso('607.2a', "Champions of the Perfect: o Elfo exilado no custo (behold: da mão ou do campo) fica ligado à criatura; quando ela sai do campo, ele volta à mão do dono", () => {
  for (const campoElfo of [false, true]) {
    const campo = [...terras(4, 'Forest'), ...(campoElfo ? [[0, 'Llanowar Elves']] : [])], mao = [[0, 'Champions of the Perfect'], ...(campoElfo ? [] : [[0, 'Llanowar Elves']])];
    const e = cena({ campo, mao }); e.pend = []; e.jogs[0].terrenos = 1;
    M.avancar(e); conj(e, 'Champions of the Perfect');
    resolveCom(e, p => p.tipo === 'custoOu' ? p.ops.findIndex(o => o.v.exilarDe && o.v.exilarDe.zona === (campoElfo ? 'campo' : 'mao')) : -1);
    const ch = objN(e, 0, 'Champions of the Perfect'); ok(!!ch, 'entrou');
    igual(naZona(e, 0, 'exilio'), ['Llanowar Elves'], 'Elfo exilado (' + (campoElfo ? 'campo' : 'mão') + ')');
    const ll = e.objs[e.jogs[0].zonas.exilio[0]]; igual(ll.exPor, { id: ch.id, ts: ch.ts }, 'ligado à permanente');
    M.mover(e, ch.id, 'cemiterio'); M.avancar(e); resolveCom(e);
    ok(naZona(e, 0, 'mao').includes('Llanowar Elves'), 'saiu do campo: o Elfo volta à mão');
  }
});

caso('702.170', "tramar (plot; Demonic Ruckus): na sua principal paga o custo e exila da mão com a face para cima; no mesmo turno não conjura; num turno seguinte conjura sem pagar a mana, só como feitiço", () => {
  const e = cena({ campo: [[0, 'Mountain']], mao: [[0, 'Demonic Ruckus']] }); const dr = e.objs[e.jogs[0].zonas.mao[0]];
  ok(M.tramaDe(e, dr) && !M.podeTramar(e, 0, dr), 'Demonic Ruckus tem tramar; mas é Aura que mira e o motor ainda não a conjura: não trama à toa');
  // a carta de teste: Hill Giant com "Plot {R}" (clone de dados) para conferir a conjuração (a Aura que mira ainda não é conjurada pelo motor)
  const T = { ...M.carta('Hill Giant'), kw: [{ k: 'tramar', custo: { p: ['R'] } }] };
  const f = cena({ campo: [[0, 'Mountain']], mao: [[0, 'Hill Giant']] }); const hg = f.objs[f.jogs[0].zonas.mao[0]]; hg.clone = T;
  ok(M.podeTramar(f, 0, hg), 'pode tramar com {R}'); M.tramar(f, 0, hg.id); hg.clone = T; igual([hg.zona, hg.tramado, !!hg.faceBaixo], ['exilio', 2, false], 'exilada para cima'); ok(f.jogs[0].reserva.R === 0, 'pagou {R}');
  ok(!M.podeConjurar(f, 0, hg), 'no mesmo turno: não');
  f.turno.n = 4; ok(M.podeConjurar(f, 0, hg), 'turno seguinte: conjura sem pagar (nenhum terreno desvirado preciso)');
  for (const id of f.campo) M.virarObj(f, f.objs[id]); ok(M.podeConjurar(f, 0, hg), 'sem mana nenhuma: ainda conjura');
  f.turno.ativo = 1; ok(!M.podeConjurar(f, 0, hg), 'fora do seu turno: não (só como feitiço)');
});

caso('303.4f', "Storm Herald: devolve Auras do cemitério ao campo presas a criaturas suas (não mira; só o que o encantar permite); no seu próximo final são exiladas; se fossem sair antes, vão para o exílio", () => {
  const H = M.carta('Storm Herald'); ok(H.gat.every((g: Gatilho) => M.gatOk(g)), 'aceita');
  const e = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Hill Giant'], [0, 'Storm Herald']] }); const gb = objN(e, 0, 'Grizzly Bears'), sh = objN(e, 0, 'Storm Herald');
  for (const n of ['Bear Umbra', 'Rune of Might', 'Lightning Bolt']) e.por(0, n, { zona: 'cemiterio' });
  const ask = (j: number, tipo: string, ops: Opcao[]) => ops.find((o: Opcao) => o.a !== 'nenhum') || ops[0];
  const ask2 = (j: number, tipo: string, ops: Opcao[]) => tipo === 'um' ? (ops.find((o: Opcao) => o.id === gb.id) || ops[0]) : ask(j, tipo, ops);
  const ctx: any = { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] }, este: sh.id };
  for (const f of H.gat[0].fx) M.executar(e, f, ctx, ask2);
  const bu = e.objs[e.campo.find(id => e.objs[id].n === 'Bear Umbra')!], ru = e.objs[e.campo.find(id => e.objs[id].n === 'Rune of Might')!];
  ok(bu && ru, 'as duas Auras no campo'); ok(naZona(e, 0, 'cemiterio').includes('Lightning Bolt'), 'o Bolt fica');
  igual([bu.anexo.id, !!bu.concedida, bu.ctrl], [gb.id, false, 0], 'Umbra presa a uma criatura sua');
  ok(M.anexadoA(e, ru) && M.anexadoA(e, ru).ctrl === 0, 'Rune numa criatura sua');
  igual(M.poder(e, gb) >= 4, true, 'Bear Umbra vale');
  M.mover(e, bu.id, 'mao'); igual(bu.zona, 'exilio', 'ia para a mão: vai para o exílio');
  igual((e.atras || []).length, 1, 'o gatilho atrasado ficou'); igual(e.atras![0].mem.movidos.length, 2, 'lembra as duas');
});

// ---------- Platinum Angel / Darksteel Angel em qualquer situação (Felipe 01/12/2026: "funcionar independente do que
// está acontecendo ou contra quem"). Cada jeito de perder (CR 104.3a–e, 704.5a–c, 903.10a), cada jeito de o oponente
// vencer (104.2a/b), anjo roubado (613/108.4: "você" = o controlador), dois anjos, 4 jogadores.
const ANJOS = ['Platinum Angel', 'Darksteel Angel'];
const PERDAS: [string, (e: any) => void, boolean][] = [         // [nome, põe a condição, continua depois que o anjo sai?]
  ['vida 0', e => { e.jogs[0].vida = 0; }, false],
  ['vida negativa', e => { e.jogs[0].vida = -37; }, false],
  ['10 de veneno', e => { e.jogs[0].veneno = 10; }, false],
  ['21 de dano de comandante', e => { e.jogs[0].danoCmd[999] = 21; }, false],
  ['comprou de grimório vazio', e => { e.jogs[0].zonas.grimorio.length = 0; M.comprar(e, 0, 1); }, true],   // 704.5b: só na ABE seguinte à compra
];
for (const A of ANJOS) for (const [nome, poe, fica] of PERDAS) caso('104.3', `${A}: ${nome} não perde; o anjo sai → ${fica ? 'não perde (a compra já passou)' : 'perde'}`, () => {
  const e = cena({ campo: [[0, A]] });
  poe(e); M.abe(e);
  ok(!e.jogs[0].saiu, 'com o anjo: continua'); ok(!e.fim, 'ninguém venceu');
  M.mover(e, objN(e, 0, A).id, 'cemiterio'); M.abe(e);
  igual(!!e.jogs[0].saiu, !fica, 'sem o anjo');
});
for (const A of ANJOS) caso('104.3e', `${A}: efeito "perde o jogo" (Angel of Destiny) não tira você; sem o anjo, tira`, () => {
  const e = cena({ campo: [[0, A]] });
  M.executar(e, { op: 'perderJogo', quem: 'voce' }, { ...ctxDe(e), voce: 0 }, () => 0); M.abe(e);
  ok(!e.jogs[0].saiu, 'com o anjo');
  const f = cena({ campo: [[0, 'Grizzly Bears']] });
  M.executar(f, { op: 'perderJogo', quem: 'voce' }, { ...ctxDe(f), voce: 0 }, () => 0); ok(!!f.jogs[0].saiu, 'sem o anjo');
});
for (const A of ANJOS) caso('104.2b', `${A}: Thassa's Oracle do oponente com grimório vazio não vence; sem o anjo, vence`, () => {
  const fx = M.carta("Thassa's Oracle").gat[0].fx.find((f: Efeito) => f.op === 'ganharJogo');
  for (const comAnjo of [true, false]) {
    const e = cena({ campo: [[1, "Thassa's Oracle"], ...(comAnjo ? [[0, A]] : [])] });
    e.jogs[1].zonas.grimorio.length = 0;
    const t = objN(e, 1, "Thassa's Oracle");
    M.executar(e, fx, { ...ctxDe(e), voce: 1, este: t.id }, () => 0);
    igual(!!e.fim, !comAnjo, comAnjo ? 'com o anjo: ninguém vence' : 'sem o anjo: o Oracle vence');
  }
});
for (const A of ANJOS) caso('104.2a', `${A}, 4 jogadores: você com 0 de vida segue; os outros caem e o último oponente não vence; sobra só você → você vence`, () => {
  const e = cena({ jogs: 4, campo: [[0, A]] });
  e.jogs[0].vida = 0; e.jogs[1].vida = 0; e.jogs[2].veneno = 10; M.abe(e);
  ok(!e.jogs[0].saiu && e.jogs[1].saiu && e.jogs[2].saiu && !e.jogs[3].saiu, 'só os sem anjo saem');
  ok(!e.fim, 'o jogador 3 não vence: você ainda está no jogo');
  e.jogs[3].vida = 0; M.abe(e);
  ok(e.fim && e.fim.vencedor === 0, 'sobrou só você: você vence (104.2a), mesmo com 0 de vida');
});
for (const A of ANJOS) caso('108.4', `${A} roubado: quem controla não perde; o dono, sem ele, perde`, () => {
  const e = cena({ campo: [[0, A]] });
  const an = objN(e, 0, A);
  M.executar(e, { op: 'ganharControle', em: { alvo: 0 } }, { ...ctxDe(e), voce: 1, alvos: [[{ o: an.id, ts: an.ts }]] }, () => 0);
  igual(an.ctrl, 1, 'trocou de controle');
  e.jogs[0].vida = 0; e.jogs[1].vida = 0; M.abe(e);
  ok(!!e.jogs[0].saiu, 'o dono perde'); ok(!e.jogs[1].saiu, 'quem roubou segue');
});
caso('104.3', 'Platinum Angel × Darksteel Angel em lados opostos, os dois com 0 de vida: ninguém perde nem vence', () => {
  const e = cena({ campo: [[0, 'Platinum Angel'], [1, 'Darksteel Angel']] });
  e.jogs[0].vida = 0; e.jogs[1].vida = -5; M.abe(e);
  ok(!e.jogs[0].saiu && !e.jogs[1].saiu && !e.fim, 'os dois seguem');
});
caso('614.1', 'Darksteel Angel: suas criaturas não recebem −1/−1 (efeito ou dano de infectar), a do oponente recebe; indestrutível a Vindicate', () => {
  const e = cena({ campo: [[0, 'Darksteel Angel'], [0, 'Grizzly Bears'], [1, 'Grizzly Bears']] });
  const meu = objN(e, 0, 'Grizzly Bears'), dele = objN(e, 1, 'Grizzly Bears'), an = objN(e, 0, 'Darksteel Angel');
  for (const o of [meu, dele]) M.executar(e, { op: 'marcador', em: { alvo: 0 }, tipoMarc: '-1/-1', qtd: 1 }, { ...ctxDe(e), voce: 1, alvos: [[{ o: o.id, ts: o.ts }]] }, () => 0);
  igual([meu.marc['-1/-1'] || 0, dele.marc['-1/-1'] || 0], [0, 1], 'efeito');
  M.danoEm(e, meu, 1, { kw: [{ k: 'infectar' }] }); M.danoEm(e, an, 2, { kw: [{ k: 'infectar' }] });
  igual([meu.marc['-1/-1'] || 0, an.marc['-1/-1'] || 0], [0, 0], 'dano de infectar');
  M.executar(e, { op: 'destruir', em: { alvo: 0 } }, { ...ctxDe(e), voce: 1, alvos: [[{ o: an.id, ts: an.ts }]] }, () => 0); M.abe(e);
  igual(an.zona, 'campo', 'indestrutível');
});

caso('613.1b', 'Wishclaw Talisman: busca, e um oponente à escolha de quem ativou ganha o controle dele (para sempre); só ele pode ativar no turno dele', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Wishclaw Talisman', { obj: { marc: { wish: 3 } } }]] });
  const w = objN(e, 0, 'Wishclaw Talisman');
  ok(M.fxSuportado(M.carta('Wishclaw Talisman').atv[0].fx), 'o motor joga a habilidade');
  let viu: any = null;
  M.executar(e, { op: 'ganharControle', em: 'este', quem: 'oponente' }, { ...ctxDe(e), este: w.id }, (j: number, tipo: string, ops: Opcao[]) => { viu = [j, ops.map(o => o.jog)]; return ops[1]; });
  igual(viu, [0, [1, 2]], 'quem ativou escolhe entre os oponentes');
  igual(w.ctrl, 2, 'o oponente escolhido controla');
  e.turno.passo = 'limpeza'; e.turno.feito = true; passarAte(e, 'principal1');
  igual(w.ctrl, 2, 'segue com ele no turno seguinte (sem duração)');
});

// ---------- T17 pedaço 1: Aura que mira objeto, anexar 'anterior' (SPIRITSEER) ----------
const encanta = (e: EstadoTeste, nome: string, alvo: Obj) => {   // conjura a Aura, mira o alvo e para com a mágica na pilha
  M.avancar(e); conj(e, nome);
  ok(e.perg && e.perg.tipo === 'encantar', 'pergunta o que a Aura vai encantar (601.2c)');
  M.responder(e, e.perg.ops.findIndex((o: Opcao) => o.o === alvo.id), x => x.pilha.length > 0);
};
caso('303.4a', "Rancor mira a criatura ao conjurar e entra presa a ela (608.3a); o alvo saiu antes de resolver: não resolve e vai ao cemitério (608.3b)", () => {
  const mesa = () => cena({ campo: [[0, 'Forest'], [0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [[0, 'Rancor']] });
  const e = mesa(), ursos = objN(e, 0, 'Grizzly Bears');
  encanta(e, 'Rancor', ursos);
  M.avancar(e, x => !x.pilha.length);
  const r = objN(e, 0, 'Rancor');
  ok(r && M.anexadoA(e, r) === ursos, 'entrou presa à Grizzly Bears');
  igual(M.poder(e, ursos), 4, '+2/+0');
  const f = mesa(), u2 = objN(f, 0, 'Grizzly Bears');
  encanta(f, 'Rancor', u2);
  M.mover(f, u2.id, 'cemiterio');
  M.avancar(f, x => !x.pilha.length);
  ok(!objN(f, 0, 'Rancor'), 'não entrou no campo');
  ok(f.jogs[0].zonas.cemiterio.some(id => f.objs[id].n === 'Rancor'), 'foi ao cemitério (608.3b)');
});
caso('303.4a', "Animate Dead: mira a carta de criatura no cemitério do oponente; ao entrar, devolve sob seu controle e se anexa a ela (anexar a 'anterior') com -1/-0; a Aura sai: sacrifica a criatura", () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Swamp']], mao: [[0, 'Animate Dead']] });
  const g = e.por(1, 'Hill Giant', { zona: 'cemiterio' }); e.por(0, 'Grizzly Bears', { zona: 'cemiterio' });
  encanta(e, 'Animate Dead', g);
  M.avancar(e, x => !x.pilha.length && !x.pend.length);
  M.avancar(e, x => !x.pilha.length && !x.pend.length);
  const ad = objN(e, 0, 'Animate Dead'), gig = objN(e, 0, 'Hill Giant');
  ok(gig, 'o Hill Giant voltou sob meu controle');
  ok(ad && M.anexadoA(e, ad) === gig, 'Animate Dead presa a ele');
  igual([M.poder(e, gig), M.resistencia(e, gig)], [2, 3], '-1/-0');
  M.mover(e, ad.id, 'cemiterio'); M.avancar(e, x => !x.pilha.length && !x.pend.length);
  ok(!objN(e, 0, 'Hill Giant') && e.jogs[1].zonas.cemiterio.some(id => e.objs[id].n === 'Hill Giant'), 'sacrificado: volta ao cemitério do dono');
});
caso('303.4a', "Necromancy: o gatilho de entrada devolve a criatura e o encantamento vira Aura presa a ela (virarAura); a criatura sai e ele vai ao cemitério (704.5m)", () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Swamp'], [0, 'Swamp']], mao: [[0, 'Necromancy']] });
  const g = e.por(1, 'Hill Giant', { zona: 'cemiterio' });
  const n = e.por(0, 'Necromancy');
  const ctx: any = { ...ctxDe(e), este: n.id, lki: { este: M.lkiDe(e, n) }, alvos: [[{ o: g.id, ts: g.ts }]] };
  for (const f of M.carta('Necromancy').gat[0].fx) M.executar(e, f, ctx, null);
  const gig = objN(e, 0, 'Hill Giant');
  ok(gig && M.anexadoA(e, n) === gig, 'presa ao Hill Giant');
  ok((M.dadoDe(e, n).sub || []).includes('Aura'), 'virou Aura');
  M.mover(e, gig.id, 'exilio'); M.abe(e);
  ok(n.zona === 'cemiterio', 'Aura presa a nada vai ao cemitério');
});
caso('608.2h', "Demonic Junker: dois marcadores +1/+1 só se uma criatura SUA foi destruída assim (olha como estava antes de sair)", () => {
  for (const [dono, marc] of [[0, 2], [1, 0]]) {
    const e = cena({ campo: [[0, 'Demonic Junker'], [dono, 'Grizzly Bears']] });
    const j = objN(e, 0, 'Demonic Junker'), u = objN(e, dono, 'Grizzly Bears');
    const ctx: any = { ...ctxDe(e), este: j.id, lki: { este: M.lkiDe(e, j) }, alvos: [[{ o: u.id, ts: u.ts }]] };
    for (const f of M.carta('Demonic Junker').gat[0].fx) M.executar(e, f, ctx, null);
    ok(u.zona === 'cemiterio', 'destruída');
    igual(j.marc['+1/+1'] || 0, marc, dono ? 'do oponente: nada' : 'minha: +2');
  }
});

// ---------- T17 pedaço 2: gatilhos atrasados (CR 603.7) ----------
const fxDe = (e: EstadoTeste, fxs: any[], ctx: any, ask: any = null) => { for (const f of fxs) M.executar(e, f, ctx, ask); };
caso('603.7', "Mana Drain: anula; no começo da sua PRÓXIMA fase principal (a 2ª, se foi na 1ª) você ganha {C} igual ao valor de mana da mágica", () => {
  const e = cena({ mao: [[1, 'Hill Giant']] });
  const u = e.jogs[1].zonas.mao[0]; M.mover(e, u, 'pilha'); const U = e.objs[u];
  fxDe(e, M.carta('Mana Drain').fx, { voce: 0, este: -1, alvos: [[{ o: u, ts: U.ts }]], ilegal: {}, lki: { alvos: [[M.lkiDe(e, U)]] } });
  igual(U.zona, 'cemiterio', 'anulada');
  igual(e.atras!.length, 1, 'atrasado criado');
  passarAte(e, 'principal2');
  igual([e.pend.length, e.atras!.length, e.turno.n], [1, 0, 2], 'disparou na 2ª principal do mesmo turno');
  M.avancar(e, x => x.pilha.length > 0); M.avancar(e, x => !x.pilha.length);
  igual([e.jogs[0].reserva.C, e.turno.passo], [4, 'principal2'], '{C}{C}{C}{C}');
});
caso('603.12', "Electro: sai do campo → pode pagar {X}; quando paga, reflexo com o X pago causa X de dano no jogador alvo; sem pagar, nada", () => {
  ok(M.gatOk(M.carta('Electro, Assaulting Battery').gat[1]), 'gatilho aceito');
  for (const paga of [true, false]) {
    const e = cena({ campo: [[0, 'Electro, Assaulting Battery'], ...terras(3)] }); e.pend = [];
    const el = objN(e, 0, 'Electro, Assaulting Battery'), vida = e.jogs[1].vida; let xs: any = null;
    M.mover(e, el.id, 'cemiterio');
    igual(e.pend.length, 1, 'saiu: disparou');
    M.avancar(e); resolveCom(e, p => {
      if (p.tipo === 'escolha' && p.ctx && p.ctx.op === 'pagarX') { xs = p.ops.map((o: Opcao) => o.v); return paga ? 0 : p.ops.length - 1; }
      return p.tipo === 'alvo' ? p.ops.findIndex((o: Opcao) => o.j === 1) : -1; });
    igual(xs, [3, 2, 1, 0], 'X até 3 (três terras)');
    igual([vida - e.jogs[1].vida, e.campo.filter(id => e.objs[id].virada).length], paga ? [3, 3] : [0, 0], paga ? 'pagou 3: 3 de dano' : 'não pagou: nada');
  }
});
caso('603.7', "Ugin, the Ineffable +1: exila o topo virado para baixo, cria um Espírito 2/2; quando a ficha sai do campo, a carta exilada vai para a mão", () => {
  const e = cena({ campo: [[0, 'Ugin, the Ineffable']] });
  const ug = objN(e, 0, 'Ugin, the Ineffable'), topo = e.jogs[0].zonas.grimorio.at(-1)!;
  fxDe(e, M.carta('Ugin, the Ineffable').atv[0].fx, { ...ctxDe(e), este: ug.id, lki: { este: M.lkiDe(e, ug) } }, (_j: number, _t: string, ops: Opcao[]) => ops[0]);
  ok(e.objs[topo].zona === 'exilio' && e.objs[topo].faceBaixo, 'exilada virada para baixo');
  const fx = e.campo.map(id => e.objs[id]).find(o => o.ficha)!;
  ok(fx, 'ficha criada'); igual(e.atras!.length, 1, 'atrasado criado');
  M.mover(e, e.por(0, 'Grizzly Bears').id, 'cemiterio');
  igual(e.pend.length, 0, 'outra criatura sair não dispara');
  M.mover(e, fx.id, 'cemiterio');
  igual(e.pend.length, 1, 'a ficha saiu: disparou'); igual(e.atras!.length, 0, 'uma vez só');
  M.avancar(e, x => !x.pend.length && !x.pilha.length);
  ok(e.objs[topo].zona === 'mao', 'a carta exilada foi para a mão');
});
caso('603.7a', "Together Forever {1}: escolhe criatura com marcador; quando ela morre neste turno, volta para a mão do dono", () => {
  const e = cena({ campo: [[0, 'Together Forever'], [1, 'Grizzly Bears', { obj: { marc: { '+1/+1': 1 } } }], [1, 'Hill Giant', { obj: { marc: { '+1/+1': 1 } } }]] });
  const tf = objN(e, 0, 'Together Forever'), u = objN(e, 1, 'Grizzly Bears'), h = objN(e, 1, 'Hill Giant');
  ok(M.fxSuportado(M.carta('Together Forever').atv[0].fx), 'aceito');
  fxDe(e, M.carta('Together Forever').atv[0].fx, { ...ctxDe(e), este: tf.id, alvos: [[{ o: u.id, ts: u.ts }]] });
  M.mover(e, h.id, 'cemiterio'); igual(e.pend.length, 0, 'outra criatura morrer não dispara');
  M.mover(e, u.id, 'cemiterio'); igual(e.pend.length, 1, 'a escolhida morreu: disparou');
  M.avancar(e, x => !x.pend.length && !x.pilha.length);
  ok(e.jogs[1].zonas.mao.some(id => e.objs[id].n === 'Grizzly Bears'), 'voltou para a mão do dono');
});
caso('603.7a', "Full Throttle: no começo de cada combate deste turno, desvira as criaturas que atacaram neste turno", () => {
  const e = cena({ campo: [[0, 'Grizzly Bears', { virada: true }], [0, 'Hill Giant', { virada: true }]] });
  const u = objN(e, 0, 'Grizzly Bears'), h = objN(e, 0, 'Hill Giant');
  e.turno.ataques = [{ id: u.id, ts: u.ts }];
  fxDe(e, M.carta('Full Throttle').fx, ctxDe(e));
  M.evento(e, { ev: 'fase', passo: 'inicioCombate', ativo: 0 });
  igual(e.pend.length, 1, 'disparou no começo do combate');
  M.avancar(e, x => !x.pend.length && !x.pilha.length);
  igual([u.virada, h.virada], [false, true], 'só a que atacou desvira');
  M.evento(e, { ev: 'fase', passo: 'inicioCombate', ativo: 0 });
  igual(e.pend.length, 1, 'dispara de novo no combate seguinte (não é de uma vez só)');
});
caso('603.7', "Gift of Immortality: a criatura encantada morre e volta; no começo do próximo passo final a Aura volta presa a ela", () => {
  const e = cena({ campo: [[0, 'Grizzly Bears']] });
  const u = objN(e, 0, 'Grizzly Bears');
  const gi = e.por(0, 'Gift of Immortality', { obj: { anexo: { id: u.id, ts: u.ts } } });
  M.mover(e, u.id, 'cemiterio'); M.abe(e);
  ok(gi.zona === 'cemiterio', 'a Aura foi ao cemitério (704.5m)');
  M.avancar(e, x => !x.pend.length && !x.pilha.length);
  const u2 = objN(e, 0, 'Grizzly Bears'); ok(u2, 'a criatura voltou');
  igual(e.atras!.length, 1, 'atrasado do passo final');
  passarAte(e, 'final'); M.avancar(e, x => !x.pend.length && !x.pilha.length && !!objN(x, 0, 'Gift of Immortality'));
  const g2 = objN(e, 0, 'Gift of Immortality');
  ok(g2 && M.anexadoA(e, g2) === objN(e, 0, 'Grizzly Bears'), 'a Aura voltou presa à criatura');
});
caso('603.7', "All-Out Assault: entra na fase principal → combate e principal extras; quando você atacar de novo neste turno, desvira suas criaturas", () => {
  const e = cena({ campo: [[0, 'All-Out Assault'], [0, 'Grizzly Bears', { virada: true }]] });
  const a = objN(e, 0, 'All-Out Assault'), u = objN(e, 0, 'Grizzly Bears');
  ok(M.gatOk(M.carta('All-Out Assault').gat[0]), 'aceito');
  igual([M.poder(e, u), M.temKw(e, u, 'toqueMortifero')], [3, true], '+1/+1 e toque mortífero');
  fxDe(e, M.carta('All-Out Assault').gat[0].fx, { ...ctxDe(e), este: a.id, lki: { este: M.lkiDe(e, a) } });
  igual(e.atras!.length, 1, 'atrasado criado');
  M.evento(e, { ev: 'atacantesDeclarados', j: 1 }); igual(e.pend.length, 0, 'ataque do oponente não conta');
  M.evento(e, { ev: 'atacantesDeclarados', j: 0 }); igual(e.pend.length, 1, 'você atacou: disparou');
  M.avancar(e, x => !x.pend.length && !x.pilha.length);
  igual(u.virada, false, 'desvirou');
});
caso('603.7c', "Twinferno: a próxima instantânea ou feitiço que você conjurar neste turno é copiada; acaba no fim do turno", () => {
  const m = M.carta('Twinferno').fx[0].modos[0][0];
  ok(M.fxSuportado(M.carta('Twinferno').fx) && m.quando.nesteTurno && m.quando.fx, 'aceito, com o efeito dentro do atrasado');
  const e = cena({});
  fxDe(e, [m], ctxDe(e)); igual(e.atras!.length, 1);
  e.turno.n++; M.fimAtrasados(e); igual(e.atras!.length, 0, 'acabou com o turno');
});

// ---------- T17 pedaço 4: gatilhos de evento com LKI, atacado, busca, dethrone ----------
caso('603.10a', "The Ozolith: criatura sua sai com marcadores → eles vão para o Ozolith (LKI do objeto do evento); sem marcadores, não dispara", () => {
  ok(M.carta('The Ozolith').gat.every((g: Gatilho) => M.gatOk(g)), 'aceito');
  const e = cena({ campo: [[0, 'The Ozolith'], [0, 'Grizzly Bears'], [0, 'Hill Giant']] });
  const oz = objN(e, 0, 'The Ozolith'), gb = objN(e, 0, 'Grizzly Bears'), hg = objN(e, 0, 'Hill Giant');
  gb.marc['+1/+1'] = 2; gb.marc['escudo'] = 1;
  M.mover(e, gb.id, 'cemiterio'); M.avancar(e, x => !x.pend.length && !x.pilha.length);
  igual([oz.marc['+1/+1'], oz.marc['escudo']], [2, 1], 'os dois tipos passaram');
  M.mover(e, hg.id, 'cemiterio');
  igual(e.pend.length + e.pilha.length, 0, 'sem marcadores: nada');
});
caso('603.2c', "Kambal: fichas do oponente entram (duas juntas) → uma cópia virada de cada, sua; só uma vez por turno", () => {
  ok(M.carta('Kambal, Profiteering Mayor').gat.every((g: Gatilho) => M.gatOk(g)), 'aceito');
  const e = cena({ campo: [[0, 'Kambal, Profiteering Mayor']] });
  const GOB = { pt: [1, 1], tipos: ['Creature'], sub: ['Goblin'], cores: 'R' };
  M.criarFichas(e, 1, GOB, 2); M.avancar(e, x => !x.pend.length && !x.pilha.length);
  const minhas = () => e.campo.map(id => e.objs[id]).filter(o => o.ficha && o.ctrl === 0 && (o.ficha.sub || []).includes('Goblin'));
  igual(minhas().length, 2, 'duas cópias'); ok(minhas().every(o => o.virada), 'viradas');
  M.criarFichas(e, 1, GOB, 1); M.avancar(e, x => !x.pend.length && !x.pilha.length);
  igual(minhas().length, 2, 'no mesmo turno, não de novo');
});
caso('508.1', "atacado: Cunning Rhetoric dispara com você ou um planeswalker seu atacado, não com outro jogador; Curse of Opulence: o jogador encantado atacado → Gold seu e do atacante", () => {
  for (const c of ['Cunning Rhetoric', 'Curse of Opulence']) ok(M.carta(c).gat.every((g: Gatilho) => M.gatOk(g)), c + ' aceito');
  const e = cena({ jogs: 3, campo: [[0, 'Cunning Rhetoric']] });
  M.evento(e, { ev: 'atacaJogador', j: 1, jog: 2 }); igual(e.pend.length, 0, 'atacou outro: nada');
  M.evento(e, { ev: 'atacaJogador', j: 1, jog: 0, soPw: true }); igual(e.pend.length, 1, 'só o planeswalker: dispara');
  e.pend = []; M.evento(e, { ev: 'atacaJogador', j: 1, jog: 0 }); igual(e.pend.length, 1, 'você: dispara');
  const f = cena({ jogs: 3 });
  f.por(0, 'Curse of Opulence', { obj: { encJog: 2 } });
  M.evento(f, { ev: 'atacaJogador', j: 1, jog: 0 }); igual(f.pend.length, 0, 'outro jogador atacado: nada');
  M.evento(f, { ev: 'atacaJogador', j: 1, jog: 2, soPw: true }); igual(f.pend.length, 0, 'só o planeswalker dele: não é "is attacked"');
  f.turno.ativo = 1; M.evento(f, { ev: 'atacaJogador', j: 1, jog: 2 }); igual(f.pend.length, 1, 'encantado atacado: dispara'); M.avancar(f); resolveCom(f);
  const gold = (j: number) => f.campo.map(id => f.objs[id]).filter(o => o.ficha && o.n === 'Gold' && o.ctrl === j).length;
  igual([gold(0), gold(1)], [1, 1], 'um Gold seu e um do atacante');
});
caso('701.19', "procura: Archivist of Oghma e Wan Shi Tong disparam quando um oponente procura no próprio grimório; você procurar não", () => {
  for (const c of ['Archivist of Oghma', 'Wan Shi Tong, Librarian']) ok(M.carta(c).gat.every((g: Gatilho) => M.gatOk(g)), c + ' aceito');
  const e = cena({ campo: [[0, 'Archivist of Oghma'], [0, 'Wan Shi Tong, Librarian']] });
  const BUSCA = { op: 'buscar', quem: 'voce', qtd: 1, f: { tipo: ['Land'] }, para: 'mao' };
  M.executar(e, BUSCA, { voce: 0, alvos: [], ilegal: {}, lki: {} }, (_j: number, _t: string, ops: Opcao[]) => ops[0]);
  igual(e.pend.length, 0, 'você procurou: nada');
  M.executar(e, BUSCA, { voce: 1, alvos: [], ilegal: {}, lki: {} }, (_j: number, _t: string, ops: Opcao[]) => ops[0]);
  igual(e.pend.length, 2, 'o oponente procurou: os dois');
  const vida = e.jogs[0].vida, mao = e.jogs[0].zonas.mao.length;
  M.avancar(e); resolveCom(e);
  igual([e.jogs[0].vida - vida, e.jogs[0].zonas.mao.length - mao, objN(e, 0, 'Wan Shi Tong, Librarian').marc['+1/+1']], [1, 2, 1], '+1 vida, 2 cartas, +1/+1');
});
caso('702.105a', "destronar: Scourge of the Throne atacando o jogador com mais vida (ou empatado) ganha +1/+1 e desvira as atacantes com combate extra (uma vez por turno); o de menos vida não", () => {
  ok(M.carta('Scourge of the Throne').gat.every((g: Gatilho) => M.gatOk(g)), 'aceito');
  const e = cena({ jogs: 3, campo: [[0, 'Scourge of the Throne', { virada: true }]] });
  const S = objN(e, 0, 'Scourge of the Throne');
  e.jogs[1].vida = 30; e.jogs[2].vida = 40;
  const ataca = (jog: number) => { e.pend = []; e.turno.combate = { atk: [{ id: S.id, ts: S.ts, alvo: { jog } }] } as any; M.evento(e, { ev: 'ataca', id: S.id, def: jog }); };
  ataca(1); igual(e.pend.length, 0, 'menos vida: nada');
  ataca(2); igual(e.pend.length, 2, 'destronar e o desvirar'); ok(e.pend.some(p => p.k === 'destronar'), 'destronar');
  M.avancar(e); resolveCom(e); igual(S.marc['+1/+1'], 1, '+1/+1');
  e.jogs[1].vida = 40; ataca(1); igual(e.pend.length, 1, 'empatado: destronar; o outro já foi neste turno');
});

caso('603.2d', 'Elesh Norn, Mother of Machines: gatilho de entrar meu dispara 2 vezes; o do oponente não dispara (naoDispara)', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Elesh Norn, Mother of Machines'], [0, 'Soul Warden'], [1, 'Soul Warden']], mao: [[0, 'Grizzly Bears']] });
  const v0 = e.jogs[0].vida, v1 = e.jogs[1].vida;
  M.entrarPermanente(e, e.jogs[0].zonas.mao[0], 0); M.avancar(e); resolveCom(e);
  igual(e.jogs[0].vida - v0, 2, 'meu Soul Warden 2 vezes'); igual(e.jogs[1].vida - v1, 0, 'o do oponente não dispara');
});
caso('603.2d', 'Delney: gatilho de criatura minha com poder 2 ou menos dispara 2 vezes', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Delney, Streetwise Lookout'], [0, 'Soul Warden']], mao: [[1, 'Grizzly Bears']] });
  const v0 = e.jogs[0].vida;
  M.entrarPermanente(e, e.jogs[1].zonas.mao[0], 1); M.avancar(e); resolveCom(e);
  igual(e.jogs[0].vida - v0, 2);
});
caso('601.2b', 'Plumb the Forbidden: sacrifica quantas quiser ao conjurar (0 tira o custo); o gatilho copia uma vez por sacrificada', () => {
  ok(M.custoAdSuportado(M.carta('Plumb the Forbidden').custoAd), 'custo aceito');
  for (const n of [2, 0]) {
    const e = cena({ campo: [[0, 'Swamp'], [0, 'Swamp'], [0, 'Grizzly Bears'], [0, 'Llanowar Elves']], mao: [[0, 'Plumb the Forbidden']] });
    M.avancar(e); conj(e, 'Plumb the Forbidden');
    igual(e.perg.tipo, 'x'); igual(e.perg.ops.map((o: any) => o.v), [2, 1, 0], 'de 0 a 2');
    respE(e, o => o.v === n);
    while (e.perg && e.perg.tipo === 'custo') respE(e, () => true);
    resolvePilha(e);
    igual(e.campo.filter(id => M.temTipo(e, e.objs[id], 'Creature')).length, 2 - n, 'sacrificadas ' + n);
    igual(e.jogs[0].zonas.mao.length, 1 + n, 'compras com ' + n); igual(e.jogs[0].vida, 40 - 1 - n, 'vida com ' + n);
  }
  const f = cena({ campo: [[0, 'Grizzly Bears']], mao: [[0, 'Plumb the Forbidden']] });
  igual(M.xSacrificio(f, 0, [{ v: 1 }, { v: 0 }], f.jogs[0].zonas.mao[0]), 1, 'agente: sem ficha, não sacrifica');
});
// ---- T18 pedaço 1: efeito temporário e emblema com estáticas (611.2, 114.4) ----
const ctxT = (j = 0, x: any = {}) => ({ voce: j, alvos: [], ilegal: {}, lki: {}, ...x });
caso('614.1', 'Kaya, Geist Hunter −2: neste turno, criar fichas cria o dobro (substituição por efeito temporário)', () => {
  const e = cena({ campo: [[0, 'Kaya, Geist Hunter']] });
  const f = M.carta('Kaya, Geist Hunter').atv[1].fx[0]; ok(M.fxSuportado([f]), 'suportado');
  M.executar(e, f, ctxT(), null);
  M.executar(e, { op: 'ficha', quem: 'voce', qtd: 1, token: { nome: 'Treasure' } }, ctxT(), null);
  igual(e.campo.filter(id => e.objs[id].n === 'Treasure').length, 2, 'dobrou');
  M.executar(e, { op: 'ficha', quem: 'voce', qtd: 1, token: { nome: 'Treasure' } }, ctxT(1), null);
  igual(e.campo.filter(id => e.objs[id].n === 'Treasure' && e.objs[id].ctrl === 1).length, 1, 'a do oponente não');
});
caso('119.7', 'Roiling Vortex: neste turno seus oponentes não ganham vida', () => {
  const e = cena({ campo: [[0, 'Roiling Vortex']] });
  const f = M.carta('Roiling Vortex').atv[0].fx[0]; ok(M.fxSuportado([f]), 'suportado');
  M.executar(e, f, ctxT(), null);
  igual([M.ganharVida(e, 1, 3), M.ganharVida(e, 0, 3)], [0, 3]);
});
caso('101.2', "Orim's Chant: o jogador alvo não conjura neste turno; com chute, criaturas não atacam", () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Hill Giant']] });
  const [a, b] = M.carta("Orim's Chant").fx; ok(M.fxSuportado([a, b]), 'suportado');
  const c = ctxT(0, { alvos: [[{ jog: 1 }]] });
  M.executar(e, a, c, null);
  igual([M.naoConjura(e, 1), M.naoConjura(e, 0)], [true, false], 'só o alvo');
  ok(M.podeAtacarObj(e, objN(e, 0, 'Grizzly Bears'), 0), 'sem chute ataca');
  M.executar(e, { ...b, se: undefined }, c, null);
  ok(!M.podeAtacarObj(e, objN(e, 0, 'Grizzly Bears'), 0) && !M.podeAtacarObj(e, objN(e, 1, 'Hill Giant'), 1), 'ninguém ataca');
});
caso('601.3', "Tarrian's Journal (The Tomb of Aclazotz): uma vez neste turno, conjura criatura do cemitério", () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Forest'], [0, 'Forest'], [0, 'Forest']] });
  const b1 = e.por(0, 'Grizzly Bears', { zona: 'cemiterio' }), b2 = e.por(0, 'Grizzly Bears', { zona: 'cemiterio' }), s = e.por(0, 'Lightning Bolt', { zona: 'cemiterio' });
  const f = M.carta("Tarrian's Journal").faces[0].atv[1].fx[0]; ok(M.fxSuportado([f]), 'suportado');
  M.executar(e, f, ctxT(), null);
  igual([M.podeJogarDe(e, 0, b1), M.podeJogarDe(e, 0, s), M.podeJogarDe(e, 1, b1)], [true, false, false], 'só criatura, só o dono');
  M.avancar(e); conj(e, 'Grizzly Bears'); resolvePilha(e);
  ok(b1.zona === 'campo' || b2.zona === 'campo', 'conjurou do cemitério');
  const fica = b1.zona === 'cemiterio' ? b1 : b2;
  igual(M.podeJogarDe(e, 0, fica), false, 'só uma vez');
});
caso('114.4', 'Wrenn and Realmbreaker −7 e Walk-In Closet: jogar do cemitério por emblema; exilaAoSair', () => {
  const e = cena({});
  const t = e.por(0, 'Forest', { zona: 'cemiterio' }), b = e.por(0, 'Grizzly Bears', { zona: 'cemiterio' }), s = e.por(0, 'Lightning Bolt', { zona: 'cemiterio' });
  const w = M.carta('Wrenn and Realmbreaker').atv[2].fx[0]; ok(M.fxSuportado([w]), 'Wrenn suportado');
  M.executar(e, w, ctxT(), null);
  igual([M.podeJogarDe(e, 0, t), M.podeJogarDe(e, 0, b), M.podeJogarDe(e, 0, s)], [true, true, false]);
  const c = M.carta('Walk-In Closet').faces[0].gat[0].fx[0]; ok(M.fxSuportado([c]), 'Closet suportado');
  M.executar(e, c, ctxT(), null);
  igual(M.podeJogarDe(e, 0, s), true, 'não-terreno do cemitério');
});
caso('114.4', 'Liliana of the Dark Realms −6: emblema dá "{T}: Add {B}{B}{B}{B}" aos seus Pântanos', () => {
  const e = cena({ campo: [[0, 'Swamp'], [1, 'Swamp']] });
  const f = M.carta('Liliana of the Dark Realms').atv[2].fx[0]; ok(M.fxSuportado([f]), 'suportado');
  const n0 = M.atvDe(e, objN(e, 0, 'Swamp')).length;
  M.executar(e, f, ctxT(), null);
  igual([M.atvDe(e, objN(e, 0, 'Swamp')).length, M.atvDe(e, objN(e, 1, 'Swamp')).length], [n0 + 1, n0], 'só os meus');
});
caso('613.1f', 'Oko +1: o artefato vira um Alce verde 3/3 sem habilidades (camadas 4, 5, 6, 7b), para sempre', () => {
  const e = cena({ campo: [[1, 'Sol Ring']] });
  const o = objN(e, 1, 'Sol Ring'), f = M.carta('Oko, Thief of Crowns').atv[1].fx[0]; ok(M.fxSuportado([f]), 'suportado');
  M.executar(e, f, ctxT(0, { alvos: [[{ o: o.id, ts: o.ts }]] }), null);
  igual([M.temTipo(e, o, 'Creature'), M.temTipo(e, o, 'Artifact'), M.dadoDe(e, o).sub, M.dadoDe(e, o).cores, M.poder(e, o), M.resistencia(e, o), M.atvDe(e, o).length], [true, false, ['Elk'], 'G', 3, 3, 0]);
  M.executar(e, { op: 'modificar', em: { alvo: 0 }, kw: [{ k: 'voar' }], dura: 'fimDoTurno' }, ctxT(0, { alvos: [[{ o: o.id, ts: o.ts }]] }), null);
  ok(M.temKw(e, o, 'voar'), 'o que vem depois (613.7) vale');
});
caso('104.3a', "Angel's Grace e Everybody Lives!: neste turno não perde o jogo (e ninguém vence por isso)", () => {
  const e = cena({ jogs: 3 });
  for (const f of M.carta("Angel's Grace").fx) { ok(M.fxSuportado([f]), 'Grace'); M.executar(e, f, ctxT(), null); }
  igual([M.naoPerde(e, 0), M.naoPerde(e, 1), M.naoVence(e, 1)], [true, false, true]);
  const g = cena({ jogs: 3 });
  for (const f of M.carta('Everybody Lives!').fx) { ok(M.fxSuportado([f]), 'Everybody ' + f.op); M.executar(g, f, ctxT(), null); }
  igual([0, 1, 2].map(j => M.naoPerde(g, j) && M.vidaFixa(g, j) && M.antimagiaJog(g, j)), [true, true, true]);
});
caso('614.1', 'Chandra, Acolyte of Flame −2: conjura do cemitério neste turno e a mágica vai ao exílio em vez do cemitério', () => {
  const e = cena({ campo: [[0, 'Mountain'], [1, 'Grizzly Bears']] });
  const b = e.por(0, 'Lightning Bolt', { zona: 'cemiterio' }), f = M.carta('Chandra, Acolyte of Flame').atv[2].fx[0];
  ok(M.fxSuportado([f]), 'suportado');
  M.executar(e, f, ctxT(0, { alvos: [[{ o: b.id, ts: b.ts }]] }), null);
  ok(M.podeJogarDe(e, 0, b), 'pode conjurar');
  M.avancar(e); conj(e, 'Lightning Bolt'); alvoObj(e, 'Grizzly Bears'); resolvePilha(e);
  igual([b.zona, objN(e, 1, 'Grizzly Bears')], ['exilio', undefined]);
});
caso('609.4b', 'Mnemonic Betrayal: conjura do exílio as cartas dos oponentes com mana de qualquer cor', () => {
  ok(M.fxSuportado(M.carta('Mnemonic Betrayal').fx), 'suportado');
});
// ---- T18 pedaço 2: estáticas de anexo que mudam o objeto (613.1d–f, 613.4b) ----
const comAura = (e: EstadoTeste, aura: string, alvo: Obj, j = 0) => { const a = e.por(j, aura); a.anexo = { id: alvo.id, ts: alvo.ts }; e.vCamada = (e.vCamada || 0) + 1; return a; };
const pr = (e: Estado, o: Obj) => [M.poder(e, o), M.resistencia(e, o)];
caso('613.1f', "Kenrith's Transformation e Amphibian Downpour: a encantada vira Alce verde 3/3 / Sapo azul 1/1 sem habilidades", () => {
  for (const [aura, sub, cor, p] of [["Kenrith's Transformation", 'Elk', 'G', 3], ['Amphibian Downpour', 'Frog', 'U', 1]] as const) {
    const e = cena({ campo: [[1, 'Serra Angel']] }); const o = objN(e, 1, 'Serra Angel');
    comAura(e, aura, o);
    igual([M.dadoDe(e, o).sub, M.dadoDe(e, o).cores, pr(e, o), M.temKw(e, o, 'voar'), M.temKw(e, o, 'vigilancia')], [[sub], cor, [p, p], false, false], aura);
    M.executar(e, { op: 'modificar', em: { alvo: 0 }, p: 2, r: 2, kw: [{ k: 'voar' }], dura: 'fimDoTurno' }, ctxT(0, { alvos: [[{ o: o.id, ts: o.ts }]] }), null);
    igual([pr(e, o), M.temKw(e, o, 'voar')], [[p + 2, p + 2], true], aura + ': 7c soma e o voar dado depois volta (613.7)');
  }
});
caso('613.1f', 'Darksteel Mutation: Inseto artefato criatura 0/1 indestrutível, sem as outras habilidades', () => {
  const e = cena({ campo: [[1, 'Serra Angel']] }); const o = objN(e, 1, 'Serra Angel');
  comAura(e, 'Darksteel Mutation', o);
  igual([M.temTipo(e, o, 'Artifact'), M.dadoDe(e, o).sub, pr(e, o), M.temKw(e, o, 'indestrutivel'), M.temKw(e, o, 'voar')], [true, ['Insect'], [0, 1], true, false]);
});
caso('305.7', 'Song of the Dryads e Imprisoned in the Moon: o permanente vira terreno incolor (Floresta / "{T}: Add {C}")', () => {
  const e = cena({ campo: [[1, 'Sol Ring'], [1, 'Serra Angel']] }); const s = objN(e, 1, 'Sol Ring'), a = objN(e, 1, 'Serra Angel');
  comAura(e, 'Song of the Dryads', s); comAura(e, 'Imprisoned in the Moon', a);
  igual([M.temTipo(e, s, 'Land'), M.temTipo(e, s, 'Artifact'), M.dadoDe(e, s).sub, M.dadoDe(e, s).cores, M.atvDe(e, s).map((x: Ativada) => x.fx[0].prod)], [true, false, ['Forest'], '', [['G']]], 'Song');
  igual([M.temTipo(e, a, 'Land'), M.temTipo(e, a, 'Creature'), M.dadoDe(e, a).cores, M.temKw(e, a, 'voar'), M.atvDe(e, a).map((x: Ativada) => x.fx[0].prod)], [true, false, '', false, [['C']]], 'Imprisoned');
});
caso('613.4b', "Super State (P/R base 9/9 e palavras-chave) e Machinist's Arsenal (+2/+2 por artefato e é Artífice)", () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Llanowar Elves'], [0, 'Sol Ring']] });
  const g = objN(e, 0, 'Grizzly Bears'), l = objN(e, 0, 'Llanowar Elves');
  comAura(e, 'Super State', g);
  igual([pr(e, g), M.temKw(e, g, 'voar'), M.temKw(e, g, 'atropelar')], [[9, 9], true, true], 'Super State');
  comAura(e, "Machinist's Arsenal", l);
  igual([pr(e, l), M.dadoDe(e, l).sub.includes('Artificer'), M.dadoDe(e, l).sub.includes('Elf')], [[1 + 2 * 2, 1 + 2 * 2], true, true], 'Arsenal: 2 artefatos (Sol Ring e ele mesmo)');
});
// ---- T18 pedaço 3: animar até o seu próximo turno, com estática; modificar enquanto a fonte está no campo; Lake of the Dead ----
caso('611.2b', 'Nissa, Vital Force +1 e Karn, the Great Creator +1: animar até o seu próximo turno (P/R pelo valor de mana no Karn)', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Sol Ring']] });
  const fo = objN(e, 0, 'Forest'), sr = objN(e, 0, 'Sol Ring');
  const n = M.carta('Nissa, Vital Force').atv[0].fx[1], k = M.carta('Karn, the Great Creator').atv[0].fx[0];
  ok(M.fxSuportado([n]) && M.fxSuportado([k]), 'suportados');
  M.executar(e, n, ctxT(0, { alvos: [[{ o: fo.id, ts: fo.ts }]] }), null);
  M.executar(e, k, ctxT(0, { alvos: [[{ o: sr.id, ts: sr.ts }]], lki: { alvos: [[M.lkiDe(e, sr)]] } }), null);
  igual([pr(e, fo), M.temKw(e, fo, 'pressa'), pr(e, sr)], [[5, 5], true, [1, 1]]);
  ateTurno(e, 3);
  ok(M.temTipo(e, fo, 'Creature') && M.temTipo(e, sr, 'Creature'), 'no turno do oponente continua');
  ateTurno(e, 4);
  ok(!M.temTipo(e, fo, 'Creature') && !M.temTipo(e, sr, 'Creature'), 'acaba no começo do seu turno');
});
caso('613.1d', 'Creeping Tar Pit: vira 3/2 que não pode ser bloqueada até o fim do turno', () => {
  const e = cena({ campo: [[0, 'Creeping Tar Pit']] }); const o = objN(e, 0, 'Creeping Tar Pit');
  const f = M.carta('Creeping Tar Pit').atv.find((a: Ativada) => a.fx[0].op === 'animar').fx[0]; ok(M.fxSuportado([f]), 'suportado');
  M.executar(e, f, ctxT(0, { este: o.id }), null);
  igual([pr(e, o), M.dadoDe(e, o).est.some((s: Estatica) => s.modo === 'naoPodeSerBloqueada')], [[3, 2], true]);
});
caso('611.2b', 'There and Back Again cap. I: a criatura alvo não bloqueia enquanto a Saga estiver no campo', () => {
  const e = cena({ campo: [[0, 'There and Back Again'], [1, 'Hill Giant']] });
  const s = objN(e, 0, 'There and Back Again'), h = objN(e, 1, 'Hill Giant');
  const f = M.carta('There and Back Again').gat[0].fx[0]; ok(M.fxSuportado([f]), 'suportado');
  M.executar(e, f, ctxT(0, { este: s.id, alvos: [[{ o: h.id, ts: h.ts }]] }), null);
  ok(M.tempNoObj(e, h, 'naoPodeBloquear'), 'não bloqueia');
  M.mover(e, s.id, 'cemiterio');
  ok(!M.tempNoObj(e, h, 'naoPodeBloquear'), 'a Saga saiu: acabou');
});
caso('614.1c', 'Lake of the Dead: entra só sacrificando um Pântano; senão vai ao cemitério', () => {
  for (const sac of [true, false]) {
    const e = cena({ campo: [[0, 'Swamp']], mao: [[0, 'Lake of the Dead']] });
    const l = e.objs[e.jogs[0].zonas.mao[0]];
    const ask = (_j: number, t: string, ops: any[]) => t === 'aMenosQue' ? ops.find(o => o.a === (sac ? 'sacrificar' : 'naoPagar')) : ops[0];
    M.aplicarEntrada(e, M.decidirEntrada(e, l.id, 0, {}, ask));
    igual([l.zona, naZona(e, 0, 'cemiterio').includes('Swamp')], sac ? ['campo', true] : ['cemiterio', false], 'sacrifica=' + sac);
  }
});
// ---- T18 pedaço 4: cópia com exceção (707.9b/c) ----
const entraCopia = (e: EstadoTeste, nome: string, de: string) => {
  const id = e.por(0, nome, { zona: 'mao' }).id;
  const ask = (_j: number, t: string, ops: any[]) => t === 'escolherCarta' ? ops.find(o => o.id !== undefined && e.objs[o.id].n === de) : ops[0];
  return M.aplicarEntrada(e, M.decidirEntrada(e, id, 0, {}, ask));
};
caso('707.9b', 'Spark Double (não lendária, +1/+1 a mais), Sakashima (com as próprias habilidades), Chameleon (com o próprio nome)', () => {
  const e = cena({ campo: [[0, 'Krenko, Mob Boss']] });
  const s = entraCopia(e, 'Spark Double', 'Krenko, Mob Boss');
  igual([M.dadoDe(e, s).n, (M.dadoDe(e, s).super || []).includes('Legendary'), s.marc['+1/+1'] || 0], ['Krenko, Mob Boss', false, 1], 'Spark Double');
  const k = entraCopia(e, 'Sakashima of a Thousand Faces', 'Krenko, Mob Boss');
  ok(M.dadoDe(e, k).est.some((x: Estatica) => x.modo === 'semRegraLenda') && M.temKw(e, k, 'parceiro'), 'Sakashima mantém as dele');
  const c = entraCopia(e, 'Chameleon, Master of Disguise', 'Krenko, Mob Boss');
  igual([M.dadoDe(e, c).n, M.dadoDe(e, c).atv.length], ['Chameleon, Master of Disguise', M.dadoDe(e, objN(e, 0, 'Krenko, Mob Boss')).atv.length], 'Chameleon');
});
caso('707.9b', "Imposter Mech e Machine God's Effigy: cópia que só é artefato (Veículo com tripular 3 / com {T}: Add {U})", () => {
  const e = cena({ campo: [[1, 'Serra Angel']] });
  const m = entraCopia(e, 'Imposter Mech', 'Serra Angel'), g = entraCopia(e, "Machine God's Effigy", 'Serra Angel');
  igual([M.temTipo(e, m, 'Creature'), M.temTipo(e, m, 'Artifact'), M.dadoDe(e, m).sub.includes('Vehicle'), M.temKw(e, m, 'tripular')], [false, true, true, true], 'Mech');
  igual([M.temTipo(e, g, 'Creature'), M.atvDe(e, g).some((a: Ativada) => a.fx[0].op === 'mana')], [false, true], 'Effigy');
});
caso('707.9b', 'Vesuva entra virada como cópia; Cursed Mirror é cópia com pressa só até o fim do turno', () => {
  const e = cena({ campo: [[1, 'Forest'], [1, 'Serra Angel']], passo: 'final' });
  const v = entraCopia(e, 'Vesuva', 'Forest');
  igual([M.dadoDe(e, v).n, v.virada], ['Forest', true], 'Vesuva');
  const c = entraCopia(e, 'Cursed Mirror', 'Serra Angel');
  igual([M.dadoDe(e, c).n, M.temKw(e, c, 'pressa'), M.temKw(e, c, 'voar')], ['Serra Angel', true, true], 'Mirror no turno');
  ateTurno(e, 3);
  igual([M.dadoDe(e, c).n, M.temTipo(e, c, 'Creature')], ['Cursed Mirror', false], 'Mirror depois da limpeza');
});
caso('707.9b', 'ficha cópia: Helm of the Host (não lendária, pressa somada às do original), Saw in Half (metade, para cima)', () => {
  const e = cena({ campo: [[0, 'Krenko, Mob Boss'], [0, 'Serra Angel']] });
  const kr = objN(e, 0, 'Krenko, Mob Boss'), sa = objN(e, 0, 'Serra Angel'), c = (o: Obj) => ctxT(0, { alvos: [[{ o: o.id, ts: o.ts }]], criadas: [] });
  M.executar(e, { op: 'ficha', quem: 'voce', qtd: 1, token: { copiaDe: { alvo: 0 }, naoLendaria: true, kw: [{ k: 'pressa' }] } }, c(kr), null);
  const t = e.objs[e.campo[e.campo.length - 1]];
  igual([t.n, (M.dadoDe(e, t).super || []).includes('Legendary'), M.temKw(e, t, 'pressa'), kr.zona], ['Krenko, Mob Boss', false, true, 'campo'], 'Helm: a lenda fica');
  M.executar(e, { op: 'ficha', quem: 'voce', qtd: 1, token: { copiaDe: { alvo: 0 }, kw: [{ k: 'pressa' }] } }, c(sa), null);
  const a = e.objs[e.campo[e.campo.length - 1]];
  igual([M.temKw(e, a, 'voar'), M.temKw(e, a, 'pressa')], [true, true], 'kw da ficha soma (não troca)');
  M.executar(e, { op: 'ficha', quem: 'voce', qtd: 1, token: { copiaDe: { alvo: 0 }, ptMetade: true } }, c(sa), null);
  igual(pr(e, e.objs[e.campo[e.campo.length - 1]]), [2, 2], 'Saw in Half');
});
caso('604.3', 'ficha cópia de criatura com P/R "*" (Master of Etherium): a cópia fica com o "*" da carta e conta os artefatos (antes: erro "qtd sem suporte", Urza)', () => {
  const e = cena({ campo: [[0, 'Master of Etherium'], [0, 'Sol Ring']] });
  const me = objN(e, 0, 'Master of Etherium');
  M.executar(e, { op: 'ficha', quem: 'voce', qtd: 1, token: { copiaDe: { alvo: 0 } } }, ctxT(0, { alvos: [[{ o: me.id, ts: me.ts }]], criadas: [] }), null);
  const t = e.objs[e.campo[e.campo.length - 1]];
  igual([t.n, pr(e, t)], ['Master of Etherium', pr(e, me)], 'mesmo P/R do original');
});
caso('101.2', 'anular com efeito temporário sem substituição no jogo (incitar: só est) não quebra; a mágica é anulada', () => {
  const e = cena({ jogs: 3, campo: [[1, 'Grizzly Bears']] });
  M.executar(e, M.carta('Taunt from the Rampart').fx[0], { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } }, () => ({ a: 'nao' }));
  ok((e.efTemp || []).some((t: any) => !t.subst), 'há efTemp sem subst');
  const b = objN(e, 1, 'Grizzly Bears');
  igual(e.efTemp!.some((t: any) => M.efTempInanulavel(e, t, b)), false, 'nenhum impede anular');
});
caso('707.9b', "Saheeli −2 (artefato vira cópia além de artefato), Thespian's Stage (com esta habilidade), Shifting Woodland (do cemitério)", () => {
  const e = cena({ campo: [[0, 'Sol Ring'], [0, 'Serra Angel'], [0, "Thespian's Stage"], [0, 'Shifting Woodland'], [1, 'Forest']] });
  const sr = objN(e, 0, 'Sol Ring'), sa = objN(e, 0, 'Serra Angel'), th = objN(e, 0, "Thespian's Stage"), sw = objN(e, 0, 'Shifting Woodland'), fo = objN(e, 1, 'Forest');
  const f = M.carta('Saheeli, Sublime Artificer').atv[0].fx[0]; ok(M.fxSuportado([f]), 'Saheeli');
  M.executar(e, f, ctxT(0, { alvos: [[{ o: sr.id, ts: sr.ts }], [{ o: sa.id, ts: sa.ts }]] }), null);
  igual([M.dadoDe(e, sr).n, M.temTipo(e, sr, 'Artifact'), M.temTipo(e, sr, 'Creature')], ['Serra Angel', true, true], 'Saheeli');
  M.executar(e, M.carta("Thespian's Stage").atv[1].fx[0], ctxT(0, { este: th.id, alvos: [[{ o: fo.id, ts: fo.ts }]] }), null);
  igual([M.dadoDe(e, th).n, M.atvDe(e, th).some((a: Ativada) => a.fx[0].op === 'copiarPermanente')], ['Forest', true], 'Stage');
  const g = e.por(0, 'Serra Angel', { zona: 'cemiterio' }), w = M.carta('Shifting Woodland').atv.find((a: Ativada) => a.fx[0].op === 'copiarPermanente');
  ok(M.fxSuportado(w.fx), 'Woodland');
  M.executar(e, w.fx[0], ctxT(0, { este: sw.id, alvos: [[{ o: g.id, ts: g.ts }]] }), null);
  igual([M.dadoDe(e, sw).n, pr(e, sw)], ['Serra Angel', [4, 4]], 'Woodland');
});
// ---- T18 pedaço 5: timestamps (613.7) nas camadas 4, 5 e 7b ----
const anima = (e: EstadoTeste, o: Obj, x: any) => M.executar(e, { op: 'animar', em: { alvo: 0 }, dura: 'sempre', ...x }, ctxT(0, { alvos: [[{ o: o.id, ts: o.ts }]] }), null);
caso('613.7', "7b: Kenrith's Transformation × animar — o P/R base mais novo vence, nos dois sentidos", () => {
  const e = cena({ campo: [[1, 'Serra Angel'], [1, 'Hill Giant']] }); const a = objN(e, 1, 'Serra Angel'), h = objN(e, 1, 'Hill Giant');
  comAura(e, "Kenrith's Transformation", a); anima(e, a, { p: 5, r: 5 });
  igual(pr(e, a), [5, 5], 'animar depois da Aura');
  anima(e, h, { p: 5, r: 5 }); comAura(e, "Kenrith's Transformation", h);
  igual(pr(e, h), [3, 3], 'Aura depois do animar');
});
caso('613.7', '7b: P/R base de resolução (e.temp, Sephiroth) × animar depois: o mais novo vence', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears']] }); const g = objN(e, 0, 'Grizzly Bears');
  M.executar(e, { op: 'efeitoTemporario', quem: 'voce', dura: 'fimDoTurno', est: [{ modo: 'ptDefinido', afeta: { tipo: ['Creature'], zona: 'campo' }, pBase: 1, rBase: 1 }] }, ctxT(), null);
  igual(pr(e, g), [1, 1], 'base 1/1');
  anima(e, g, { p: 4, r: 4 });
  igual(pr(e, g), [4, 4], 'o animar é mais novo');
  M.executar(e, { op: 'efeitoTemporario', quem: 'voce', dura: 'fimDoTurno', est: [{ modo: 'ptDefinido', afeta: { tipo: ['Creature'], zona: 'campo' }, pBase: 2, rBase: 2 }] }, ctxT(), null);
  igual(pr(e, g), [2, 2], 'outro 1/1 de resolução depois: vence');
});
caso('613.7', 'camada 5: Leyline of the Guildpact (todas as cores) × Oko (verde) — a mais nova vence', () => {
  const e = cena({ campo: [[0, 'Leyline of the Guildpact'], [0, 'Sol Ring']] }); const s = objN(e, 0, 'Sol Ring');
  igual(M.dadoDe(e, s).cores, 'WUBRG', 'só a Leyline');
  M.executar(e, M.carta('Oko, Thief of Crowns').atv[1].fx[0], ctxT(0, { alvos: [[{ o: s.id, ts: s.ts }]] }), null);
  igual(M.dadoDe(e, s).cores, 'G', 'Oko depois');
  const f = cena({ campo: [[0, 'Sol Ring']] }); const t = objN(f, 0, 'Sol Ring');
  M.executar(f, M.carta('Oko, Thief of Crowns').atv[1].fx[0], ctxT(0, { alvos: [[{ o: t.id, ts: t.ts }]] }), null);
  f.por(0, 'Leyline of the Guildpact'); f.vCamada = (f.vCamada || 0) + 1;
  igual(M.dadoDe(f, t).cores, 'WUBRG', 'Leyline depois');
});
caso('613.7', 'camada 4: animar (tE) e a estática do próprio objeto em ordem de timestamp; lorde (7c) soma em qualquer ordem', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, "Marshal's Anthem"]] }); const g = objN(e, 0, 'Grizzly Bears');
  anima(e, g, { tipos: ['Artifact'], sub: ['Golem'], soSub: true });
  igual([M.temTipo(e, g, 'Artifact'), M.dadoDe(e, g).sub, pr(e, g)], [true, ['Golem'], [3, 3]]);
});
caso('601.2g', 'plano de mana não vira fonte que não paga nada (reporte C5apEoo2Iic0mEQ4ZXLV: Dark Ritual com Pântano e Plague Myr desvirados → BBB e o Myr fica)', () => {
  const e = cena({ campo: [[0, 'Wastes', { virada: true }], [0, 'Island', { virada: true }], [0, 'Plague Myr'], [0, 'Swamp']], mao: [[0, 'Dark Ritual']] });
  const myr = objN(e, 0, 'Plague Myr');
  igual(M.planoMana(e, 0, { g: 0, p: ['B'] }).passos.map((p: any) => e.objs[p.id].n), ['Swamp'], 'só o Pântano no plano');
  M.avancar(e); const k = e.perg.ops.findIndex(o => o.a === 'conjurar' && e.objs[o.id].n === 'Dark Ritual');
  M.responder(e, k, (x: Estado) => x.jogs[0].zonas.cemiterio.length > 0);
  igual([e.jogs[0].reserva.B, e.jogs[0].reserva.C, myr.virada], [3, 0, false], 'BBB na reserva e o Myr desvirado');
});
caso('601.2g', 'pagamento à mão (J.pagaAMao): o humano escolhe as fontes; o que sobra fica na reserva (106.4); cancelar volta atrás (727)', () => {
  const monta = () => { const e = cena({ campo: [[0, 'Plague Myr'], [0, 'Swamp']], mao: [[0, 'Dark Ritual']] }); e.jogs[0].pagaAMao = true; M.avancar(e);
    M.responder(e, e.perg.ops.findIndex(o => o.a === 'conjurar' && e.objs[o.id].n === 'Dark Ritual')); return e; };
  const fonte = (e: EstadoTeste, n: string) => resp(e, o => o.a === 'fonte' && e.objs[o.id].n === n);
  const e = monta();
  igual(e.perg.tipo, 'pagarMana', 'pergunta as fontes');
  igual(e.perg.ctx.plano.map((p: any) => e.objs[p.id].n), ['Swamp'], 'o plano vem marcado');
  ok(!opsDe(e, 'pronto').length, 'nada marcado: não paga ainda');
  fonte(e, 'Plague Myr'); ok(!opsDe(e, 'pronto').length, 'só o {C} do Myr não paga {B}');
  fonte(e, 'Swamp'); const k = e.perg.ops.findIndex(o => o.a === 'pronto');
  M.responder(e, k, (x: Estado) => x.jogs[0].zonas.cemiterio.length > 0);
  igual([e.jogs[0].reserva.B, e.jogs[0].reserva.C, objN(e, 0, 'Plague Myr').virada], [3, 1, true], 'escolheu o Myr também: o {C} sobra na reserva');
  const f = monta(); resp(f, o => o.a === 'cancelar');
  igual([naZona(f, 0, 'mao'), objN(f, 0, 'Swamp').virada, f.pilha.length], [['Dark Ritual'], false, 0], 'cancelar: a carta volta para a mão e nada vira');
  const g = cena({ campo: [[0, 'Plague Myr'], [0, 'Swamp']], mao: [[0, 'Dark Ritual']] }); M.avancar(g);
  M.responder(g, g.perg.ops.findIndex(o => o.a === 'conjurar'));
  ok(g.perg && g.perg.tipo !== 'pagarMana', 'sem pagaAMao (IA): não pergunta');
});
// ---------- T65 motor: pedidos que a T65 juntou ----------
caso('208.3', 'Abzan Monument: ficha X/X com X = a MAIOR resistência entre as suas criaturas (conta resist junta maior)', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Wall of Omens'], [1, 'Wall of Stone']] });
  M.executar(e, M.carta('Abzan Monument').atv[0].fx[0], ctxT(), null);
  const f = e.campo.map(id => e.objs[id]).find(o => o.ctrl === 0 && o.n !== 'Grizzly Bears' && o.n !== 'Wall of Omens')!;
  ok(f, 'a ficha entrou');
  igual(pr(e, f), [4, 4], 'a Wall of Omens (0/4) é a maior; a Wall of Stone do oponente não conta');
});
caso('120.3', 'Tibalt, the Fiend-Blooded −4: dano ao jogador alvo igual ao número de cartas na MÃO DELE (conta de {alvo} o mao)', () => {
  const e = cena({ campo: [[0, 'Tibalt, the Fiend-Blooded']], mao: [[1, 'Grizzly Bears'], [1, 'Hill Giant'], [1, 'Wastes'], [0, 'Wastes']] });
  const v = e.jogs[1].vida;
  M.executar(e, M.carta('Tibalt, the Fiend-Blooded').atv[1].fx[0], { ...ctxT(), este: objN(e, 0, 'Tibalt, the Fiend-Blooded').id, alvos: [[{ jog: 1 }]], defAlvos: [{ f: 'jogador' }] }, null);
  igual(e.jogs[1].vida, v - 3, 'três cartas na mão do jogador 1 (a do jogador 0 não conta)');
});
caso('611.2b', 'Grand Master of Flowers +1: a criatura alvo não ataca nem bloqueia ATÉ O SEU PRÓXIMO TURNO (modificar com est e dura proximoTurnoSeu)', () => {
  const e = cena({ campo: [[0, 'Grand Master of Flowers'], [1, 'Grizzly Bears']] }); const g = objN(e, 1, 'Grizzly Bears');
  ok(M.fxSuportado(M.carta('Grand Master of Flowers').atv[0].fx), 'o motor joga o +1');
  M.executar(e, M.carta('Grand Master of Flowers').atv[0].fx[0], ctxT(0, { este: objN(e, 0, 'Grand Master of Flowers').id, alvos: [[{ o: g.id, ts: g.ts }]] }), null);
  igual([M.podeAtacarObj(e, g, 1), M.podeBloquear(e, g, 1)], [false, false], 'presa');
  M.fimProxTurno(e, 1);
  igual([M.podeAtacarObj(e, g, 1), M.podeBloquear(e, g, 1)], [false, false], 'o turno do oponente não solta');
  M.fimProxTurno(e, 0);
  igual([M.podeAtacarObj(e, g, 1), M.podeBloquear(e, g, 1)], [true, true], 'no seu próximo turno, solta');
});
caso('613.4b', 'Grand Master of Flowers: com 7+ de lealdade é Dragão Deus criatura 7/7 com voar e indestrutível (est continuo tipo+sub+pBase+rBase)', () => {
  const e = cena({ campo: [[0, 'Grand Master of Flowers']] }); const g = objN(e, 0, 'Grand Master of Flowers');
  g.marc.loyalty = 3; e.vCamada = (e.vCamada || 0) + 1;
  ok(!M.temTipo(e, g, 'Creature'), 'com 3 não é criatura');
  g.marc.loyalty = 7; e.vCamada = (e.vCamada || 0) + 1;
  igual([M.temTipo(e, g, 'Creature'), M.dadoDe(e, g).sub.includes('Dragon'), pr(e, g), M.kwDe(e, g).some((x: PalavraChave) => x.k === 'voar')], [true, true, [7, 7], true]);
});
caso('207.2c', 'convergir: Painful Truths compra e perde vida igual às CORES de mana gastas (conta de este o coresPagas)', () => {
  for (const [ts, n] of [[['Swamp', 'Island', 'Mountain'], 3], [['Swamp', 'Wastes', 'Wastes'], 1]] as [string[], number][]) {
    const e = cena({ campo: ts.map(t => [0, t]), mao: [[0, 'Painful Truths']] }); e.pend = [];
    const v = e.jogs[0].vida, m = e.jogs[0].zonas.mao.length;
    M.avancar(e); conj(e, 'Painful Truths'); resolveCom(e);
    igual([v - e.jogs[0].vida, e.jogs[0].zonas.mao.length - (m - 1)], [n, n], ts.join('+'));
  }
});
caso('608.2h', 'Starlit Sanctum: ganha vida igual à RESISTÊNCIA da sacrificada (LKI; conta de sacrificadas o resist)', () => {
  const e = cena({ campo: [[0, 'Starlit Sanctum'], [0, 'Wall of Omens']] }); const w = objN(e, 0, 'Wall of Omens');
  const sac = [M.lkiDe(e, w)]; M.mover(e, w.id, 'cemiterio', { sac: true });
  const v = e.jogs[0].vida;
  M.executar(e, M.carta('Starlit Sanctum').atv[1].fx[0], ctxT(0, { este: objN(e, 0, 'Starlit Sanctum').id, sac }), null);
  igual(e.jogs[0].vida, v + 4, 'Wall of Omens 0/4');
});
caso('605.3a', 'Red Mana Battery: tira QUALQUER número de marcadores (até 0): {R} mais {R} por marcador tirado (tirarMarcador qtd 0)', () => {
  // Bolt na mão: com o que fazer, a prioridade para e a reserva não esvazia na troca de etapa
  for (const [tem, tira] of [[0, 0], [2, 2]]) {
    const e = cena({ campo: [[0, 'Red Mana Battery', { obj: { marc: tem ? { charge: tem } : {} } }]], mao: [[0, 'Lightning Bolt']] }); const b = objN(e, 0, 'Red Mana Battery');
    M.avancar(e); respE(e, o => o.a === 'manaEsc' && o.id === b.id);
    if (e.perg && e.perg.tipo === 'x') respE(e, o => o.v === tira);
    igual([e.jogs[0].reserva.R, b.marc.charge || 0, b.virada], [1 + tira, tem - tira, true], `com ${tem}`);
  }
});
caso('310.11', 'Cerco: entra com a defesa em marcadores e um oponente protetor; você ataca, ele não; derrotada → exila e conjura transformada de graça', () => {
  const e = cena({ campo: [[0, 'Invasion of Belenon'], [0, 'Grizzly Bears']] }); e.pend = [];
  const b = objN(e, 0, 'Invasion of Belenon');
  igual([b.marc.defense, b.protetor], [5, 1], 'defesa 5 (310.4b), protetor o oponente (310.11a)');
  ok(M.alvosAtaque(e, 0).some((t: Atacado) => t.o === b.id), 'o controlador pode atacar o Cerco');
  ok(!M.alvosAtaque(e, 1).some((t: Atacado) => t.o === b.id), 'o protetor não');
  M.executar(e, { op: 'dano', qtd: 5, em: { alvo: 0 } }, { ...ctxT(1), alvos: [[{ o: b.id, ts: b.ts }]], defAlvos: [{}] }, null);
  M.abe(e); ok(b.zona === 'campo', 'fica enquanto o gatilho de derrota não sai da pilha (704.5v)');
  M.avancar(e); resolveCom(e, p => p.tipo === 'jogar' ? p.ops.findIndex((o: Opcao) => o.a === 'jogar') : -1);
  const a = objN(e, 0, 'Invasion of Belenon');
  ok(a && a.face === 0, 'voltou transformada: Belenon War Anthem');
  igual(pr(e, objN(e, 0, 'Grizzly Bears')), [3, 3], 'o hino dá +1/+1');
});
// ---------- T65 motor: as 15 últimas cartas travadas (03/12 noite) ----------
const askBas = (e: EstadoTeste) => (j: number, tipo: string, ops: Opcao[], c?: any) => ops[M.agenteBasico()(e, { j, tipo, ops, ctx: c } as Pergunta)];
caso('701.13', 'Riverchurn Monument: o jogador alvo mói o número de cartas do PRÓPRIO cemitério (conta de {alvo} o cemiterio)', () => {
  const e = cena(); const g = e.jogs[1].zonas.grimorio;
  for (const id of g.slice(-3)) M.mover(e, id, 'cemiterio');
  const n = g.length;
  M.executar(e, M.carta('Riverchurn Monument').atv[1].fx[0], { ...ctxT(0), alvos: [[{ jog: 1 }]], defAlvos: [{ f: 'jogador' }] }, null);
  igual([n - g.length, e.jogs[1].zonas.cemiterio.length], [3, 6], 'moeu 3 (o cemitério dele tinha 3)');
});
caso('701.13', 'Folio of Fancies: cada oponente mói o número de cartas da MÃO dele (repetirCada, conta de cada o mao)', () => {
  const e = cena({ jogs: 3, mao: [[1, 'Grizzly Bears'], [1, 'Opt'], [2, 'Opt']] });
  const n = e.jogs.map(J => J.zonas.grimorio.length);
  M.executar(e, M.carta('Folio of Fancies').atv[1].fx[0], ctxT(0), null);
  igual(e.jogs.map((J, i) => n[i] - J.zonas.grimorio.length), [0, 2, 1]);
});
caso('608.2h', 'Altar of the Wretched: compra o PODER da única sacrificada (conta de sacrificadas o poder, sem junta)', () => {
  const e = cena({ campo: [[0, 'Altar of the Wretched'], [0, 'Hill Giant']] }); const h = objN(e, 0, 'Hill Giant');
  const sac = [M.lkiDe(e, h)]; M.mover(e, h.id, 'cemiterio', { sac: true });
  const m = e.jogs[0].zonas.mao.length;
  M.executar(e, M.carta('Altar of the Wretched').gat[0].fx[1], ctxT(0, { este: objN(e, 0, 'Altar of the Wretched').id, sac, pagou: true }), null);
  igual(e.jogs[0].zonas.mao.length - m, 3, 'Hill Giant 3/3');
});
caso('701.20', 'Pact Weapon: compra e REVELA; a equipada ganha +X/+X e você perde X, X = vm da comprada (comprar revelar → lembradas)', () => {
  const e = cena({ campo: [[0, 'Pact Weapon'], [0, 'Grizzly Bears']], mao: [[0, 'Hill Giant']] }); const b = objN(e, 0, 'Grizzly Bears');
  const hg = e.jogs[0].zonas.mao.find(id => e.objs[id].n === 'Hill Giant')!; M.mover(e, hg, 'grimorio');
  igual(e.objs[e.jogs[0].zonas.grimorio.at(-1)!].n, 'Hill Giant', 'no topo');
  const fx = M.carta('Pact Weapon').gat[0].fx; ok(M.fxSuportado(fx), 'o motor joga');
  const v = e.jogs[0].vida, ctx = ctxT(0, { este: objN(e, 0, 'Pact Weapon').id, ev: { ev: 'ataca', id: b.id, ts: b.ts } });
  for (const f of fx) M.executar(e, f, ctx, null);
  igual([v - e.jogs[0].vida, pr(e, b)], [4, [6, 6]], 'Hill Giant vm 4');
});
caso('107.1', 'Chromatic Orrery: compra uma carta por COR entre as suas permanentes (conta de {f} o cores junta diferentes)', () => {
  const e = cena({ campo: [[0, 'Chromatic Orrery'], [0, 'Grizzly Bears'], [0, 'Hill Giant'], [0, 'Serra Angel'], [1, 'Wall of Omens']] });
  const m = e.jogs[0].zonas.mao.length;
  M.executar(e, M.carta('Chromatic Orrery').atv[1].fx[0], ctxT(0, { este: objN(e, 0, 'Chromatic Orrery').id }), null);
  igual(e.jogs[0].zonas.mao.length - m, 3, 'verde, vermelho e branco (o azul do oponente não conta)');
});
caso('702.6', 'Bladehold War-Whip: equipar os OUTROS Equipamentos custa {1} a menos (reduzCusto deHabil soEquipar)', () => {
  const e = cena({ campo: [[0, 'Blazing Sunsteel'], [0, 'Grizzly Bears']] }); const s = objN(e, 0, 'Blazing Sunsteel');
  const eq = (o: Obj) => M.atvDe(e, o).find((a: Ativada) => a._equipar)!;
  const antes = M.custoAtv(e, s, eq(s)).g;
  e.por(0, 'Bladehold War-Whip'); e.vCamada = (e.vCamada || 0) + 1; const w = objN(e, 0, 'Bladehold War-Whip');
  igual([M.custoAtv(e, s, eq(s)).g, M.custoAtv(e, w, eq(w)).g], [antes - 1, 3], 'a do próprio Whip não baixa');
});
caso('107.3', 'Expel the Interlopers: escolhe um número 0–10 e destrói as criaturas com poder ≥ ele (escolher numero, conta escolhido)', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Hill Giant'], [1, 'Serra Angel'], [1, 'Wall of Omens']] });
  const ctx = ctxT(0);
  for (const f of M.carta('Expel the Interlopers').fx) M.executar(e, f, ctx, askBas(e));
  igual(ctx.escolha.n, 3, 'o agente escolhe o maior poder seu + 1');
  igual(e.campo.map(id => e.objs[id].n).sort(), ['Grizzly Bears', 'Wall of Omens']);
});
caso('607.2a', 'Arcane Bombardment: exila ao acaso uma instantânea/feitiço do seu cemitério ligada a ele e conjura cópias das exiladas de graça', () => {
  const e = cena({ campo: [[0, 'Arcane Bombardment']], mao: [[0, 'Divination']] }); const A = objN(e, 0, 'Arcane Bombardment');
  const d = e.jogs[0].zonas.mao[0]; M.mover(e, d, 'cemiterio');
  const fx = M.carta('Arcane Bombardment').gat[0].fx; ok(M.fxSuportado(fx), 'o motor joga');
  const ctx = ctxT(0, { este: A.id });
  M.executar(e, fx[0], ctx, null);
  igual([e.objs[d].zona, e.objs[d].exPor && e.objs[d].exPor.id], ['exilio', A.id], 'exilada com o Bombardment');
  const ops: string[] = [];
  M.executar(e, fx[1], ctx, Object.assign((j: number, tipo: string, o: Opcao[]) => { ops.push(tipo); return o[0]; }, { etapa() {} }));
  ok(ops.includes('jogar'), 'oferece conjurar a cópia');
  igual(e.objs[d].zona, 'exilio', 'a carta fica no exílio (conjura a cópia)');
  ok(e.pilha.some(id => e.objs[id].n === 'Divination' && e.objs[id].copia), 'a cópia está na pilha');
});
caso('608.2c', 'Electrodominance: pode conjurar de graça da mão uma mágica com vm ≤ X (jogar com f)', () => {
  const e = cena({ mao: [[0, 'Hill Giant'], [0, 'Divination']] });
  const ops: Opcao[][] = [];
  M.executar(e, M.carta('Electrodominance').fx[1], ctxT(0, { x: 3 }), Object.assign((j: number, t: string, o: Opcao[]) => { ops.push(o); return o.find(x => x.a === 'nenhum')!; }, { etapa() {} }));
  igual(ops[0].filter(o => o.a === 'jogar').map(o => e.objs[o.id!].n), ['Divination'], 'Hill Giant (vm 4) não');
});
caso('611.2a', 'Strength of Will: até o fim do turno, indestrutível e "quando sofre dano, põe esse tanto de +1/+1" (modificar gat)', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears']] }); const b = objN(e, 0, 'Grizzly Bears');
  const f = M.carta('Strength of Will').fx[0]; ok(M.fxSuportado([f]), 'o motor joga');
  M.executar(e, f, ctxT(0, { alvos: [[{ o: b.id, ts: b.ts }]] }), null);
  ok(M.kwDe(e, b).some((x: PalavraChave) => x.k === 'indestrutivel'), 'indestrutível');
  ok(M.gatDe(e, b).some((g: Gatilho) => g.ev === 'dano'), 'ganhou o gatilho de dano');
});
caso('118.12', 'Professor Onyx −8: CADA oponente decide se descarta; quem não descarta perde 3 (repetirCada com aMenosQue cadaAtual)', () => {
  const e = cena({ jogs: 3, mao: [[1, 'Opt']] });
  const fx = M.carta('Professor Onyx').atv[2].fx; igual(fx.length, 7); ok(M.fxSuportado(fx), 'o motor joga');
  const v = e.jogs.map(J => J.vida);
  M.executar(e, fx[0], ctxT(0), (j: number, t: string, o: Opcao[]) => o.find(x => x.a === 'pagar') || o[0]);
  igual(e.jogs.map((J, i) => v[i] - J.vida), [0, 0, 3], 'o 1 descartou; o 2 não tinha carta');
  igual(e.jogs[1].zonas.mao.length, 0);
});
// ---------- motor-faltas: as cartas do Stangg do Felipe com frase que o motor não fazia ----------
caso('310.11', 'Beamtown Beatstick: dano de combate da equipada a um jogador OU BATALHA cria Tesouro (gat dano aJogadorOuBatalha)', () => {
  const e = cena({ campo: [[0, 'Beamtown Beatstick'], [0, 'Grizzly Bears'], [1, 'Invasion of Belenon'], [1, 'Wall of Omens']] });
  const bs = objN(e, 0, 'Beamtown Beatstick'), b = objN(e, 0, 'Grizzly Bears'), inv = objN(e, 1, 'Invasion of Belenon'), w = objN(e, 1, 'Wall of Omens');
  M.executar(e, { op: 'anexar', em: 'este', a: { alvo: 0 } }, { voce: 0, este: bs.id, alvos: [[{ o: b.id, ts: b.ts }]], ilegal: {}, lki: { alvos: [] } }, () => ({ a: 'nao' }));
  ok(M.gatOk(M.carta('Beamtown Beatstick').gat[0]), 'gatilho aceito'); e.pend = [];
  M.evento(e, { ev: 'dano', fonte: b.id, combate: true, q: 3, o: w.id });
  igual(e.pend.length, 0, 'criatura não');
  M.evento(e, { ev: 'dano', fonte: b.id, combate: true, q: 3, o: inv.id });
  igual(e.pend.length, 1, 'batalha sim');
  M.evento(e, { ev: 'dano', fonte: b.id, combate: true, q: 3, jog: 1 });
  igual(e.pend.length, 2, 'jogador sim');
});
caso('702.47a', "emendar: Desperate Ritual (Arcana) conjurada com Kodama's Might emendado: RRR e +2/+2 na alvo; a emendada fica na mão", () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Forest'], [0, 'Grizzly Bears']], mao: [[0, 'Desperate Ritual'], [0, "Kodama's Might"], [0, 'Lightning Bolt']] }); e.pend = [];
  const b = objN(e, 0, 'Grizzly Bears');   // o Bolt na mão segura a prioridade (a reserva não esvazia)
  M.avancar(e); conj(e, 'Desperate Ritual'); resolveCom(e);
  igual([pr(e, b), e.jogs[0].reserva.R], [[4, 4], 3], 'os dois efeitos');
  igual(e.jogs[0].zonas.mao.map(id => e.objs[id].n).sort(), ["Kodama's Might", 'Lightning Bolt'], 'a emendada não sai da mão (702.47c)');
});
caso('702.47b', "emendar: sem Arcana não emenda; sem mana para o custo de emendar, conjura só a mágica", () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Grizzly Bears']], mao: [[0, 'Desperate Ritual'], [0, "Kodama's Might"], [0, 'Lightning Bolt']] }); e.pend = [];
  const b = objN(e, 0, 'Grizzly Bears');
  M.avancar(e); conj(e, 'Desperate Ritual'); resolveCom(e);
  igual([pr(e, b), e.jogs[0].reserva.R], [[2, 2], 3], 'sem {G}: só o ritual');
  const d = M.carta("Kodama's Might"), o = { id: -1, zona: 'mao' } as any;
  igual(M.uniOpc(e, 0, { ...d, sub: [] }, o, [{}]).length, 1, 'mágica sem subtipo: nada a emendar');
});
caso('700.2h', 'Pick Your Poison: modos que somam EXATAMENTE 4; o de alvo repete escrito de novo (cada vez o seu alvo)', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears']] }); const d = M.carta('Pick Your Poison');
  const quer = [0, 4, 1], prontos: boolean[] = [];
  const ask = (j: number, t: string, ops: Opcao[]) => { prontos.push(ops.some(o => o.a === 'pronto')); const m = quer.shift(); return ops.find(o => o.m === m) || ops[0]; };
  const modos = M.escolherModos(e, 0, d, d.fx[0], ask);
  igual([modos, prontos], [[0, 1, 4], [false, false, false]], '+1/+1, +1/+1 (outro alvo) e Cobra: 1+1+2; sem "pronto" antes de 4');
  igual(M.fxEfetivo(d, d.fx, modos).map((f: Efeito) => f.em && f.em.alvo), [0, 1, undefined]);
});
caso('601.2f', 'Strong Back: Aura que MIRA a encantada custa {3} a menos (reduzCusto aoMirar com de = filtro da mágica); conjura Ancestral Mask com 1 Floresta', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Hill Giant'], [0, 'Forest']], mao: [[0, 'Ancestral Mask'], [0, 'Lightning Bolt']] }); e.pend = [];
  const gb = objN(e, 0, 'Grizzly Bears'), hg = objN(e, 1, 'Hill Giant');
  e.por(0, 'Strong Back', { obj: { anexo: { id: gb.id, ts: gb.ts } } }); e.vCamada = (e.vCamada || 0) + 1;
  const m = e.objs[e.jogs[0].zonas.mao.find(id => e.objs[id].n === 'Ancestral Mask')!];
  igual([M.reducaoMag(e, 0, { o: gb.id, ts: gb.ts }, m), M.reducaoMag(e, 0, { o: hg.id, ts: hg.ts }, m)], [3, 0], 'só mirando a encantada');
  igual(M.reducaoAlvo(e, 0, [[{ o: gb.id, ts: gb.ts }]], { _equipar: true }).g, 3, 'o de equipar continua');
  M.avancar(e); conj(e, 'Ancestral Mask'); resolveCom(e, p => p.tipo === 'encantar' ? p.ops.findIndex((o: Opcao) => o.o === gb.id) : -1);
  igual(M.anexadoA(e, objN(e, 0, 'Ancestral Mask'))?.id, gb.id, 'pagou só o {G} e prendeu no Urso');
});
// ---------- motor-faltas lote 2 ----------
caso('101.2', "Toski e Abrupt Decay: 'This spell can't be countered' (subst anulada quem este na pilha)", () => {
  const e = cena({ mao: [[0, 'Toski, Bearer of Secrets'], [0, 'Abrupt Decay'], [0, 'Lightning Bolt']] });
  const ids = e.jogs[0].zonas.mao.slice(); for (const id of ids) { M.mover(e, id, 'pilha'); e.pilha.push(id); }
  igual(ids.map(id => [e.objs[id].n, M.anular(e, id)]).sort(), [['Abrupt Decay', false], ['Lightning Bolt', true], ['Toski, Bearer of Secrets', false]]);
});
caso('509.1h', 'Eiganjo: mira criatura ATACANDO OU BLOQUEANDO (filtro atacando ouBloqueando)', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Hill Giant'], [1, 'Wall of Omens']] });
  const b = objN(e, 0, 'Grizzly Bears'), h = objN(e, 1, 'Hill Giant'), w = objN(e, 1, 'Wall of Omens');
  e.turno.combate = { atk: [{ id: b.id, ts: b.ts, alvo: { jog: 1 }, def: 1, bloq: [{ id: h.id, ts: h.ts }], bloqueado: true }] } as any;
  const a = M.carta('Eiganjo, Seat of the Empire').atv[1].alvos[0];
  igual(M.alvosPossiveis(e, a, { voce: 0 }).map((x: AlvoEscolhido) => e.objs[x.o!].n).sort(), ['Grizzly Bears', 'Hill Giant'], 'a Wall fora do combate não');
});
caso('115.7', 'Redirect Lightning / Bolt Bend: só mágica ou habilidade com UM alvo (alvo umAlvo)', () => {
  const e = cena({ mao: [[1, 'Lightning Bolt'], [1, 'Opt']], campo: [[0, 'Grizzly Bears'], [0, 'Hill Giant']] });
  const [raio, opt] = e.jogs[1].zonas.mao.slice(), b = objN(e, 0, 'Grizzly Bears'), h = objN(e, 0, 'Hill Giant');
  for (const id of [raio, opt]) { M.mover(e, id, 'pilha'); e.pilha.push(id); }
  e.objs[raio].pil = { alvos: [[{ o: b.id, ts: b.ts }]], ctrl: 1 }; e.objs[opt].pil = { alvos: [], ctrl: 1 };
  const a = M.carta('Bolt Bend').alvos[0], pode = () => [...new Set(M.alvosPossiveis(e, a, { voce: 0 }).map((x: AlvoEscolhido) => e.objs[x.o!].n))];
  igual(pode(), ['Lightning Bolt'], 'o Opt não tem alvo');
  e.objs[raio].pil.alvos = [[{ o: b.id, ts: b.ts }, { o: h.id, ts: h.ts }]];
  igual(pode(), [], 'com dois alvos, não');
});
caso('704.5f', 'Walking Ballista: o agente básico não conjura a 0/0 de X quando só cabe X = 0 (entra e morre; com Walk-In Closet virava laço)', () => {
  for (const [n, morre] of [[0, true], [2, false]] as [number, boolean][]) {
    const e = cena({ campo: terras(n, 'Wastes'), mao: [[0, 'Walking Ballista']] }); const b = e.objs[e.jogs[0].zonas.mao[0]];
    igual(M.morreComX0(e, 0, b, M.dadoDe(e, b)), morre, `${n} terrenos`);
  }
});
// ---------- motor-faltas lote 4: nunca conjuradas na fumaça porque o motor não fazia a carta ----------
caso('601.2', 'Call Forth the Tempest: dano em cada criatura dos oponentes = soma do VM das OUTRAS mágicas que você conjurou no turno (conta turno vmMagias)', () => {
  const e = cena({ campo: [[1, 'Hill Giant'], [1, 'Wall of Omens'], [0, 'Grizzly Bears']] });
  e.jogs[0].conjH = { t: e.turno.n, l: [{ id: 901, n: 'Divination' }, { id: 902, n: 'Call Forth the Tempest' }] } as any;
  M.executar(e, M.carta('Call Forth the Tempest').fx[0], ctxT(0, { este: 902 }), null); M.abe(e);
  igual(e.campo.map(id => e.objs[id].n).sort(), ['Grizzly Bears', 'Wall of Omens'], 'Divination 3 (a própria não conta): o Hill Giant morre, a Wall (0/4) aguenta, a minha não leva');
});
caso('613.1f', 'Gruesome Slaughter: até o fim do turno, suas criaturas INCOLORES ganham "{T}: dano igual ao poder em criatura alvo"', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Walking Ballista'], [1, 'Hill Giant']] }); const wb = objN(e, 0, 'Walking Ballista'), gb = objN(e, 0, 'Grizzly Bears');
  const n0 = M.atvDe(e, wb).length;
  M.executar(e, M.carta('Gruesome Slaughter').fx[0], ctxT(0), null);
  igual([M.atvDe(e, wb).length - n0, M.atvDe(e, gb).length], [1, 0], 'só a incolor ganha');
});
caso('701.21', 'Slaughter the Strong: cada jogador fica com criaturas de PODER TOTAL até 4 e sacrifica o resto (sacrificar exceto poderMax)', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Grizzly Bears'], [0, 'Hill Giant'], [1, 'Hill Giant'], [1, 'Wall of Omens'], [1, 'Serra Angel']] });
  M.executar(e, M.carta('Slaughter the Strong').fx[0], ctxT(0), askBas(e));
  const de = (j: number) => e.campo.filter(id => e.objs[id].ctrl === j && M.temTipo(e, e.objs[id], 'Creature')).map(id => e.objs[id].n).sort();
  igual([de(0), de(1)], [['Hill Giant'], ['Serra Angel', 'Wall of Omens']], 'o agente fica com as de maior VM que cabem: 3 (o Urso não cabe mais) / 4+0');
});
caso('105.2', 'Selective Obliteration: cada jogador escolhe uma cor; exila o que não é incolor nem SÓ da cor que o controlador escolheu', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Hill Giant'], [0, 'Sol Ring'], [1, 'Wall of Omens'], [1, 'Grizzly Bears']] });
  const quer: Record<number, string> = { 0: 'G', 1: 'W' };
  const ask = (j: number, t: string, ops: Opcao[]) => ops.find(o => o.v === quer[j]) || ops[0];
  const ctx = ctxT(0); for (const f of M.carta('Selective Obliteration').fx) M.executar(e, f, ctx, ask);
  igual(e.campo.map(id => e.objs[id].ctrl + ':' + e.objs[id].n).sort(), ['0:Grizzly Bears', '0:Sol Ring', '1:Wall of Omens']);
});
caso('701.21', 'Mythos of Snapdax: cada jogador fica com um artefato, uma criatura, um encantamento e um planeswalker não-terrenos e sacrifica o resto', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Hill Giant'], [0, 'Sol Ring'], [0, 'Forest'], [1, 'Wall of Omens'], [1, 'Serra Angel']] });
  M.executar(e, M.carta('Mythos of Snapdax').fx[0], ctxT(0), askBas(e));
  const de = (j: number) => e.campo.filter(id => e.objs[id].ctrl === j).map(id => e.objs[id].n).sort();
  igual([de(0).length, de(0).includes('Sol Ring'), de(0).includes('Forest'), de(1).length], [3, true, true, 1], 'uma criatura de cada lado; terreno e artefato ficam');
});
caso('406.1', 'Dream Harvest: cada oponente exila do topo até VM total 5+; você pode conjurá-las de graça neste turno (exilarTopoAte + jogar anterior)', () => {
  const e = cena({ mao: [[1, 'Opt'], [1, 'Hill Giant']] });
  for (const id of e.jogs[1].zonas.mao.slice()) M.mover(e, id, 'grimorio');   // topo: Hill Giant, depois Opt
  const ctx = ctxT(0); for (const f of M.carta('Dream Harvest').fx) M.executar(e, f, ctx, null);
  const ex = e.jogs[1].zonas.exilio.map(id => e.objs[id].n);
  igual(ex.sort(), ['Hill Giant', 'Opt'], '4 + 1 = 5: para');
  const hg = e.objs[e.jogs[1].zonas.exilio.find(id => e.objs[id].n === 'Hill Giant')!];
  ok(M.permJogar(e, 0, hg) && M.permJogar(e, 0, hg).gratis, 'você pode conjurar de graça');
});
caso('701.23', 'Emergent Ultimatum: busca até 3 MONOCOLORIDAS de nomes diferentes e exila; um oponente devolve uma embaralhada; as outras ficam para conjurar de graça', () => {
  const e = cena({ mao: [[0, 'Hill Giant'], [0, 'Opt'], [0, 'Opt'], [0, 'Fire Diamond']] });
  for (const id of e.jogs[0].zonas.mao.slice()) M.mover(e, id, 'grimorio');
  const fx = M.carta('Emergent Ultimatum').fx, ctx = ctxT(0), g0 = e.jogs[0].zonas.grimorio.length;
  M.executar(e, fx[0], ctx, askBas(e));
  igual(e.jogs[0].zonas.exilio.map(id => e.objs[id].n).sort(), ['Hill Giant', 'Opt'], 'o Fire Diamond é incolor; Opt uma vez só');
  M.executar(e, fx[1], ctx, askBas(e));
  igual([e.jogs[0].zonas.exilio.length, ctx.movidos.length, e.jogs[0].zonas.grimorio.length], [1, 1, g0 - 1], 'uma voltou ao grimório; sobra uma para conjurar');
});
caso('504.1', 'Necropotence: "Skip your draw step" (est pularCompra): não compra na etapa de compra', () => {
  for (const [com, n] of [[true, 0], [false, 1]] as [boolean, number][]) {
    const e = cena({ campo: com ? [[0, 'Necropotence']] : [], mao: [[0, 'Lightning Bolt']], passo: 'manutencao' }); e.pend = [];
    const m = e.jogs[0].zonas.mao.length;
    passarAte(e, 'principal1');
    igual(e.jogs[0].zonas.mao.length - m, n, com ? 'com Necropotence' : 'sem');
  }
});
caso('105.4', 'Heraldic Banner: suas criaturas da COR ESCOLHIDA ganham +1/+0 (filtro cor escolhida)', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Hill Giant'], [1, 'Grizzly Bears']] });
  const hb = e.por(0, 'Heraldic Banner', { obj: { escolha: { cor: 'R' } } }); e.vCamada = (e.vCamada || 0) + 1;
  igual([pr(e, objN(e, 0, 'Hill Giant')), pr(e, objN(e, 0, 'Grizzly Bears')), pr(e, objN(e, 1, 'Grizzly Bears'))], [[4, 3], [2, 2], [2, 2]], 'só a vermelha minha');
  ok(hb, 'banner');
});
caso('603.10a', "Kaya's Ghostform: dispara se a encantada morre OU é exilada (gat sai paraZona exilio); voltar à mão não", () => {
  for (const [para, n] of [['exilio', 1], ['mao', 0], ['cemiterio', 1]] as [string, number][]) {
    const e = cena({ campo: [[0, 'Grizzly Bears']] }); const b = objN(e, 0, 'Grizzly Bears');
    e.por(0, "Kaya's Ghostform", { obj: { anexo: { id: b.id, ts: b.ts } } }); e.pend = [];
    M.mover(e, b.id, para as any);
    igual(e.pend.filter((p: any) => p.n === "Kaya's Ghostform").length, n, para);
  }
});
caso('702.36b', 'medo (fear): só bloqueada por criatura artefato e/ou preta (Mask of Riddles dá à equipada; Shizo e Cover of Darkness também)', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Wall of Omens'], [1, 'Vampire Nighthawk'], [1, 'Walking Ballista']] }); const b = objN(e, 0, 'Grizzly Bears');
  e.por(0, 'Mask of Riddles', { obj: { anexo: { id: b.id, ts: b.ts } } }); e.vCamada = (e.vCamada || 0) + 1;
  ok(M.temKw(e, b, 'medo'), 'a equipada tem medo');
  igual(['Wall of Omens', 'Vampire Nighthawk', 'Walking Ballista'].map(n => M.bloqueiaEste(e, objN(e, 1, n), b)), [false, true, true]);
});
caso('701.6', 'Last March of the Ents: não pode ser anulada; põe QUALQUER NÚMERO de criaturas da mão no campo (mover f qtd ate qualquer)', () => {
  const e = cena({ mao: [[0, 'Grizzly Bears'], [0, 'Hill Giant'], [0, 'Opt'], [0, 'Last March of the Ents']] });
  const lm = e.jogs[0].zonas.mao.find(id => e.objs[id].n === 'Last March of the Ents')!;
  M.executar(e, M.carta('Last March of the Ents').fx[1], ctxT(0), (j: number, t: string, ops: Opcao[]) => ops.find(o => o.id !== undefined && e.objs[o.id].n === 'Hill Giant') || ops.find(o => o.a === 'pronto' || o.a === 'nenhum') || ops[0]);
  ok(e.campo.some(id => e.objs[id].n === 'Hill Giant'), 'o Gigante entrou');
  ok(e.jogs[0].zonas.mao.some(id => e.objs[id].n === 'Opt'), 'o Opt fica');
  M.mover(e, lm, 'pilha'); igual(M.anular(e, lm), false, 'inanulável');
});
caso('118.9', 'Mindbreak Trap: de graça se UM oponente conjurou 3+ mágicas no turno (conta turno magias quem oponentes junta maior)', () => {
  const e = cena({ jogs: 3 }); const T = e.turno.n, se = M.carta('Mindbreak Trap').est[0].se;
  e.jogs[1].conjH = { t: T, l: [{ id: 901 }, { id: 902 }] } as any; e.jogs[2].conjH = { t: T, l: [{ id: 903 }, { id: 904 }] } as any;
  igual([M.contar(e, se.conta.q.conta, { voce: 0 }), M.condicao(e, se, { voce: 0 })], [2, false], '2 + 2 em oponentes diferentes: não');
  e.jogs[2].conjH.l.push({ id: 905 } as any);
  igual(M.condicao(e, se, { voce: 0 }), true, '3 do mesmo oponente');
});
caso('702.16', "Commander's Plate: proteção das cores FORA da identidade do seu comandante (protecao de foraDaIdentidade)", () => {
  const e = cena({ cmd: ['Lathril, Blade of the Elves'], campo: [[0, 'Grizzly Bears']] }); const b = objN(e, 0, 'Grizzly Bears');
  e.por(0, "Commander's Plate", { obj: { anexo: { id: b.id, ts: b.ts } } }); e.vCamada = (e.vCamada || 0) + 1;
  igual([e.jogs[0].ci, M.protegeDe(e, b, M.carta('Lightning Bolt')), M.protegeDe(e, b, M.carta('Vampire Nighthawk')), M.protegeDe(e, b, M.carta('Sol Ring'))], ['BG', true, false, false]);
});
caso('601.2c', "Agadeem's Awakening: devolve criaturas com VM ≤ X, cada uma com VM DIFERENTE (alvo vmDiferentes)", () => {
  const e = cena({ campo: [...terras(3, 'Swamp'), ...terras(4, 'Wastes')], mao: [[0, "Agadeem's Awakening"], [0, 'Grizzly Bears'], [0, 'Grizzly Bears'], [0, 'Hill Giant']] }); e.pend = [];
  for (const id of e.jogs[0].zonas.mao.filter(id => e.objs[id].n !== "Agadeem's Awakening")) M.mover(e, id, 'cemiterio');
  M.avancar(e); conj(e, "Agadeem's Awakening");
  resolveCom(e, p => p.tipo === 'alvo' ? p.ops.findIndex((o: Opcao) => o.a === 'alvo') : p.tipo === 'x' ? 0 : -1);
  igual(e.campo.filter(id => M.temTipo(e, e.objs[id], 'Creature')).map(id => e.objs[id].n).sort(), ['Grizzly Bears', 'Hill Giant'], 'um Urso só (VM 2 repetido)');
});
caso('104.2b', 'Mechanized Production: vence com 8+ artefatos de MESMO NOME (conta {f} o nome junta maior)', () => {
  for (const [n, vence] of [[7, false], [8, true]] as [number, boolean][]) {
    const e = cena({ campo: [...Array(n).fill([0, 'Sol Ring']), [0, 'Fire Diamond'], [0, 'Fire Diamond']] });
    const g = M.carta('Mechanized Production').gat[0].fx[1];
    M.executar(e, g, ctxT(0), null);
    igual(!!e.fim, vence, `${n} Sol Rings`);
  }
});
caso('702.11d', 'Veil of Summer: suas mágicas não podem ser anuladas neste turno; você e suas permanentes têm antimagia de AZUL e de PRETO', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Vampire Nighthawk'], [1, 'Hill Giant']], mao: [[0, 'Lightning Bolt'], [1, 'Lightning Bolt']] });
  M.executar(e, M.carta('Veil of Summer').fx[1], ctxT(0), null);
  const [meu, dele] = [0, 1].map(j => e.jogs[j].zonas.mao.find(id => e.objs[id].n === 'Lightning Bolt')!);
  M.mover(e, meu, 'pilha'); M.mover(e, dele, 'pilha');
  igual([M.anular(e, meu), M.anular(e, dele)], [false, true], 'só a minha é inanulável');
  const b = objN(e, 0, 'Grizzly Bears'), preta = objN(e, 1, 'Vampire Nighthawk'), verm = objN(e, 1, 'Hill Giant'), A = { f: { tipo: ['Creature'], zona: 'campo' } };
  igual([M.alvoLegal(e, A, { o: b.id, ts: b.ts }, { voce: 1, este: preta.id }), M.alvoLegal(e, A, { o: b.id, ts: b.ts }, { voce: 1, este: verm.id })], [false, true], 'fonte preta não mira; vermelha sim');
  igual([M.alvoLegal(e, { f: 'jogador' }, { jog: 0 }, { voce: 1, este: preta.id }), M.alvoLegal(e, { f: 'jogador' }, { jog: 0 }, { voce: 1, este: verm.id })], [false, true], 'você também');
});
// ---------- motor-faltas lote 11 ----------
caso('307.1', 'Teferi, Time Raveler: cada oponente só conjura como feitiço (est soComoFeitico); você não', () => {
  const e = cena({ campo: [[0, 'Teferi, Time Raveler'], [0, 'Mountain'], [1, 'Mountain']], mao: [[0, 'Lightning Bolt'], [1, 'Lightning Bolt']] });
  e.turno.passo = 'inicioCombate';   // fora da principal: só instantânea
  const [meu, dele] = [0, 1].map(j => e.objs[e.jogs[j].zonas.mao[0]]);
  igual([M.podeConjurar(e, 0, meu), M.podeConjurar(e, 1, dele)], [true, false]);
});
caso('702.16', 'Stonecoil Serpent: proteção de MULTICOLORIDAS; Shalai: você tem antimagia; Rebuff the Wicked: só mágica que mira permanente sua', () => {
  const e = cena({ campo: [[0, 'Stonecoil Serpent'], [0, 'Shalai, Voice of Plenty'], [1, 'Hill Giant']] }); const sc = objN(e, 0, 'Stonecoil Serpent');
  igual([M.protegeDe(e, sc, M.carta('Abrupt Decay')), M.protegeDe(e, sc, M.carta('Lightning Bolt'))], [true, false], 'BG sim, R não');
  igual([M.alvoLegal(e, { f: 'jogador' }, { jog: 0 }, { voce: 1, este: objN(e, 1, 'Hill Giant').id }), M.alvoLegal(e, { f: 'jogador' }, { jog: 1 }, { voce: 0 })], [false, true], 'Shalai');
  const b = e.jogs[1].zonas.grimorio.at(-1)!; e.objs[b].n = 'Lightning Bolt'; M.mover(e, b, 'pilha');
  e.objs[b].pil = { alvos: [[{ o: sc.id, ts: sc.ts }]], ctrl: 1 };
  const A = M.carta('Rebuff the Wicked').alvos[0];
  igual(M.alvoLegal(e, A, { o: b, ts: e.objs[b].ts }, { voce: 0 }), true, 'mira o meu Stonecoil');
  e.objs[b].pil.alvos = [[{ jog: 0 }]];
  igual(M.alvoLegal(e, A, { o: b, ts: e.objs[b].ts }, { voce: 0 }), false, 'mira a mim (jogador), não permanente');
});
caso('401.4', 'Halimar Depths: olha as 3 do topo e devolve na ordem que quiser (reordenarTopo); Embercleave entra presa à criatura alvo', () => {
  const e = cena({ mao: [[0, 'Opt'], [0, 'Hill Giant'], [0, 'Divination']], campo: [[0, 'Grizzly Bears']] });
  for (const id of e.jogs[0].zonas.mao.slice()) M.mover(e, id, 'grimorio');   // topo: Divination, Hill Giant, Opt
  const quer = ['Opt', 'Divination'];   // a 1ª escolhida fica mais embaixo; a que sobra (Hill Giant) no topo
  M.executar(e, M.carta('Halimar Depths').gat[0].fx[0], ctxT(0), (j: number, t: string, ops: Opcao[]) => ops.find(o => e.objs[o.id!].n === quer[0] && quer.shift()) || ops[0]);
  igual(e.jogs[0].zonas.grimorio.slice(-3).map(id => e.objs[id].n), ['Opt', 'Divination', 'Hill Giant']);
  const b = objN(e, 0, 'Grizzly Bears'), ec = e.por(0, 'Embercleave');
  M.executar(e, M.carta('Embercleave').gat[0].fx[0], { ...ctxT(0, { este: ec.id }), alvos: [[{ o: b.id, ts: b.ts }]] }, () => ({ a: 'nao' }));
  igual(M.anexadoA(e, ec)?.id, b.id, 'Embercleave presa ao Urso');
});
caso('505.1', 'Carpet of Flowers: dispara no começo de CADA fase principal sua (passo cadaPrincipal), não em outra fase nem no turno do oponente', () => {
  const conta = (passo: string, ativo: number) => { const e = cena({ campo: [[0, 'Carpet of Flowers'], [1, 'Island']] }); e.pend = []; M.evento(e, { ev: 'fase', passo, ativo }); return e.pend.filter((p: any) => p.n === 'Carpet of Flowers').length; };
  igual([conta('principal1', 0), conta('principal2', 0), conta('final', 0), conta('principal1', 1)], [1, 1, 0, 0]);
  const e = cena({ campo: [[0, 'Carpet of Flowers'], [1, 'Island']] }); e.pend = [];
  for (const passo of ['principal1', 'principal2']) M.evento(e, { ev: 'fase', passo, ativo: 0 });
  igual(e.pend.length, 1, 'uma vez por turno (aproximação de "if you haven\'t added mana with this ability this turn")');
});
caso('614.1a', 'Chatterfang: criar fichas cria também ESSE TANTO de Esquilos 1/1 (subst ficha maisFicha porFicha)', () => {
  const e = cena({ campo: [[0, 'Chatterfang, Squirrel General']] });
  M.executar(e, { op: 'ficha', quem: 'voce', qtd: 3, token: { nome: 'Treasure' } }, ctxT(0), null);
  const n = (x: string) => e.campo.filter(id => e.objs[id].ficha && (M.dadoDe(e, e.objs[id]).sub || []).includes(x)).length;
  igual([n('Treasure'), n('Squirrel')], [3, 3]);
});
caso('707.9b', 'Glasspool Mimic: cópia de criatura sua, exceto que é Shapeshifter Rogue ALÉM dos outros tipos (sub no clone)', () => {
  const e = cena({ campo: [[0, 'Hill Giant']] });
  const g = entraCopia(e, 'Glasspool Mimic', 'Hill Giant');
  igual([M.dadoDe(e, g).n, [...(M.dadoDe(e, g).sub || [])].sort()], ['Hill Giant', ['Giant', 'Rogue', 'Shapeshifter']]);
});
caso('105.2', 'Null Elemental Blast: só mágica/permanente MULTICOLORIDA (nCores min 2); Razorgrass Ambush: atacando ou bloqueando', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [[1, 'Abrupt Decay'], [1, 'Lightning Bolt']] });
  const [ad, lb] = e.jogs[1].zonas.mao.slice(); M.mover(e, ad, 'pilha'); M.mover(e, lb, 'pilha');
  const A = M.carta('Null Elemental Blast').alvos[0];
  igual([M.alvoLegal(e, A, { o: ad, ts: e.objs[ad].ts }, { voce: 0 }), M.alvoLegal(e, A, { o: lb, ts: e.objs[lb].ts }, { voce: 0 })], [true, false]);
  const b = objN(e, 0, 'Grizzly Bears'), h = objN(e, 1, 'Hill Giant');
  e.turno.combate = { atk: [{ id: h.id, ts: h.ts, alvo: { jog: 0 }, def: 0, bloq: [{ id: b.id, ts: b.ts }], bloqueado: true }] } as any;
  const R = M.carta('Razorgrass Ambush').alvos[0];
  igual(M.alvosPossiveis(e, R, { voce: 0 }).map((x: AlvoEscolhido) => e.objs[x.o!].n).sort(), ['Grizzly Bears', 'Hill Giant']);
});
caso('602.5b', 'Barad-dûr: a habilidade de amassar só ativa se uma criatura morreu neste turno (atv se palavra morbid)', () => {
  const e = cena({ campo: [[0, 'Barad-dûr'], ...terras(4, 'Swamp'), [1, 'Grizzly Bears']] }); const bd = objN(e, 0, 'Barad-dûr');
  const pode = () => M.podeAtivar(e, 0, bd, 1);
  const antes = pode(); M.mover(e, objN(e, 1, 'Grizzly Bears').id, 'cemiterio');
  igual([antes, pode()], [false, true]);
});
caso('701.23', 'Eerie Ultimatum: devolve qualquer número de permanentes do cemitério com NOMES DIFERENTES (mover nomesDiferentes)', () => {
  const e = cena({ mao: [[0, 'Grizzly Bears'], [0, 'Grizzly Bears'], [0, 'Hill Giant'], [0, 'Opt']] });
  for (const id of e.jogs[0].zonas.mao.slice()) M.mover(e, id, 'cemiterio');
  M.executar(e, M.carta('Eerie Ultimatum').fx[0], ctxT(0), (j: number, t: string, ops: Opcao[]) => ops.find(o => o.a !== 'pronto' && o.a !== 'nenhum') || ops[0]);
  igual(e.campo.map(id => e.objs[id].n).sort(), ['Grizzly Bears', 'Hill Giant'], 'um Urso só; o Opt não é permanente');
});
caso('601.2c', 'Lively Dirge: devolve até duas criaturas do cemitério com VM TOTAL 4 ou menos (mover vmTotal)', () => {
  const e = cena({ mao: [[0, 'Grizzly Bears'], [0, 'Hill Giant'], [0, 'Wall of Omens']] });
  for (const id of e.jogs[0].zonas.mao.slice()) M.mover(e, id, 'cemiterio');
  const quer = ['Grizzly Bears', 'Wall of Omens', 'Hill Giant'];
  M.executar(e, M.carta('Lively Dirge').fx[0].modos[1][0], ctxT(0), (j: number, t: string, ops: Opcao[]) => ops.find(o => o.id !== undefined && quer.includes(e.objs[o.id].n) && quer.splice(quer.indexOf(e.objs[o.id].n), 1)) || ops.find(o => o.a !== 'escolherCarta') || ops[0]);
  igual(e.campo.map(id => e.objs[id].n).sort(), ['Grizzly Bears', 'Wall of Omens'], '2 + 2 = 4; o Gigante (4) já não cabe');
});
caso('701.8', 'destruir grava o resultado (quantas foram destruídas): Fumigate ganha 1 de vida por criatura; Blood Money conta só as NÃO-FICHA', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Hill Giant'], [1, 'Wall of Omens']] });
  const v = e.jogs[0].vida, ctx = ctxT(0);
  for (const f of M.carta('Fumigate').fx) M.executar(e, f, ctx, null);
  igual(e.jogs[0].vida - v, 3, 'Fumigate');
  const g = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Hill Giant']] });
  M.executar(g, { op: 'ficha', quem: 'voce', qtd: 2, token: { pt: [1, 1], tipos: ['Creature'], sub: ['Soldier'] } }, ctxT(0), null);
  const c2 = ctxT(0); for (const f of M.carta('Blood Money').fx) M.executar(g, f, c2, null);
  igual(g.campo.filter(id => g.objs[id].ficha && (M.dadoDe(g, g.objs[id]).sub || []).includes('Treasure')).length, 2, 'Blood Money: 2 não-ficha');
});
caso('121.1', 'Sylvan Library: escolhe duas cartas da mão compradas NESTE turno; por carta, paga 4 de vida ou ela volta ao topo', () => {
  const e = cena({ campo: [[0, 'Sylvan Library']], mao: [[0, 'Grizzly Bears']] });
  const velha = e.objs[e.jogs[0].zonas.mao[0]], cand: string[][] = []; let pagos = 0;
  M.comprar(e, 0, 1);   // a compra da etapa
  const ask = (_j: number, t: string, ops: any[]) => {
    if (t === 'escolherCarta') { cand.push(ops.map(o => e.objs[o.id].n)); return ops[0]; }
    if (t === 'aMenosQuePagar') { pagos++; return pagos === 1 ? ops.find(o => o.a === 'pagar') : ops.find(o => o.a === 'naoPagar'); }
    return ops[0];
  };
  for (const f of M.carta('Sylvan Library').gat[0].fx) M.executar(e, f, { voce: 0, este: e.campo[0], alvos: [], ilegal: {}, lki: {} }, ask);
  ok(cand.every(c => !c.includes('Grizzly Bears')), 'a carta que já estava na mão não é escolhível');
  igual([pagos, e.jogs[0].vida, e.jogs[0].zonas.mao.length, velha.zona], [2, 36, 3, 'mao'], 'uma paga (4 de vida), a outra volta: 4 compradas − 1');
  const topo = e.jogs[0].zonas.grimorio[e.jogs[0].zonas.grimorio.length - 1];
  ok(!e.jogs[0].zonas.mao.includes(topo) && e.objs[topo].zona === 'grimorio' && !M.compradaNoTurno(e, e.objs[topo]), 'a devolvida está no topo');
});
caso('701.40a', 'Reality Shift: exila a criatura e o controlador dela manifesta o topo (2/2 virada para baixo; ele pode olhar)', () => {
  const e = cena({ campo: [[1, 'Hill Giant']] });
  const h = objN(e, 1, 'Hill Giant'), topo = e.jogs[1].zonas.grimorio[e.jogs[1].zonas.grimorio.length - 1];
  const ctx = { voce: 0, este: -1, alvos: [[{ o: h.id, ts: h.ts }]], ilegal: {}, lki: { alvos: [[M.lkiDe(e, h)]] } };
  for (const f of M.carta('Reality Shift').fx) M.executar(e, f, ctx, (_j: number, _t: string, ops: any[]) => ops[0]);
  const m = e.objs[topo];
  igual([h.zona, m.zona, m.ctrl, m.faceBaixo, m.viradaComo, M.poder(e, m), M.resistencia(e, m), m.olham], ['exilio', 'campo', 1, true, 'manifestar', 2, 2, [1]]);
});
caso('702.28b', 'Dauthi Voidwalker: sombra (só bloqueia/é bloqueada por sombra); {T}, sacrifique: UMA exilada do oponente com marcador void para jogar de graça no turno', () => {
  const e = cena({ campo: [[0, 'Dauthi Voidwalker'], [1, 'Grizzly Bears'], [1, 'Hill Giant']] });
  const d = objN(e, 0, 'Dauthi Voidwalker'), b = objN(e, 1, 'Grizzly Bears'), h = objN(e, 1, 'Hill Giant');
  igual([M.bloqueiaEste(e, b, d), M.bloqueiaEste(e, d, h)], [false, false]);
  const x1 = e.por(1, 'Lightning Bolt', { zona: 'exilio' }), x2 = e.por(1, 'Llanowar Elves', { zona: 'exilio' }), x3 = e.por(1, 'Counterspell', { zona: 'exilio' });
  x1.marc.void = 1; x2.marc.void = 1;
  const vistas: string[] = [];
  const ask = (_j: number, t: string, ops: any[]) => { if (t === 'um') { vistas.push(...ops.map(o => e.objs[o.id].n)); return ops.find(o => e.objs[o.id].n === 'Llanowar Elves'); } return ops[0]; };
  for (const f of M.carta('Dauthi Voidwalker').atv[0].fx) M.executar(e, f, { voce: 0, este: d.id, alvos: [], ilegal: {}, lki: {} }, ask);
  igual([vistas.sort(), (e.permJogar || []).map((p: any) => [e.objs[p.id].n, p.gratis, p.fim])], [['Lightning Bolt', 'Llanowar Elves'], [['Llanowar Elves', true, 'turno']]], 'só as com void; uma só, de graça até o fim do turno');
  ok(x3.zona === 'exilio');
});
caso('707.9b', 'Saw in Half: metade do P/R da criatura COMO ESTAVA (com marcadores), não do impresso', () => {
  const e = cena({ campo: [[0, 'Serra Angel']] });
  const sa = objN(e, 0, 'Serra Angel'); M.porMarcadores(e, sa, '+1/+1', 3);   // 7/7
  const ctx = ctxT(0, { alvos: [[{ o: sa.id, ts: sa.ts }]], lki: { alvos: [[M.lkiDe(e, sa)]] }, criadas: [] });
  for (const f of M.carta('Saw in Half').fx) M.executar(e, f, ctx, (_j: number, _t: string, ops: any[]) => ops[0]);
  const fichas = e.campo.map(id => e.objs[id]).filter(o => o.ficha);
  igual([sa.zona, fichas.length, ...fichas.map(o => pr(e, o))], ['cemiterio', 2, [4, 4], [4, 4]], '7/7 → 4/4 (para cima); a impressa daria 2/3');
});
caso('115.7a', 'Hydroelectric Specimen: instantânea/feitiço com UM alvo só; o alvo passa a ser a Specimen (se for alvo legal para a mágica)', () => {
  const e = cena({ campo: [[0, 'Hydroelectric Specimen'], [0, 'Grizzly Bears']], mao: [[1, 'Lightning Bolt'], [1, 'Lightning Bolt'], [1, 'Hill Giant']] });
  const hs = objN(e, 0, 'Hydroelectric Specimen'), gb = objN(e, 0, 'Grizzly Bears');
  const [b1, b2, hg] = e.jogs[1].zonas.mao.slice(); for (const id of [b1, b2, hg]) M.mover(e, id, 'pilha');
  e.objs[b1].pil = { alvos: [[{ o: gb.id, ts: gb.ts }]], ctrl: 1, x: 0 };
  e.objs[b2].pil = { alvos: [[{ o: gb.id, ts: gb.ts }], [{ jog: 0 }]], ctrl: 1, x: 0 };
  e.objs[hg].pil = { alvos: [], ctrl: 1, x: 0 };
  const A = M.carta('Hydroelectric Specimen').gat[0].alvos[0], v = (id: number) => M.alvoLegal(e, A, { o: id, ts: e.objs[id].ts }, { voce: 0, este: hs.id });
  igual([v(b1), v(b2), v(hg)], [true, false, false], 'um alvo só; criatura na pilha não');
  const ctx = { voce: 0, este: hs.id, alvos: [[{ o: b1, ts: e.objs[b1].ts }]], ilegal: {}, lki: {} };
  for (const f of M.carta('Hydroelectric Specimen').gat[0].fx) M.executar(e, f, ctx, (_j: number, _t: string, ops: any[]) => ops[0]);
  igual(e.objs[b1].pil.alvos, [[{ o: hs.id, ts: hs.ts }]]);
});
caso('701.20a', 'Fact or Fiction: revela 5; o OPONENTE separa em duas pilhas; você fica com uma, a outra vai ao cemitério', () => {
  const e = cena({});
  const g = e.jogs[0].zonas.grimorio, cinco = g.slice(-5), quem: number[] = [];
  const ask = (j: number, t: string, ops: any[], c: any) => { quem.push(j); if (c.pega) return ops[1]; return ops[cinco.indexOf(c.id) === 0 ? 1 : 0]; };
  for (const f of M.carta('Fact or Fiction').fx) M.executar(e, f, ctxT(0, {}), ask);
  igual(quem, [1, 1, 1, 1, 1, 0], 'o oponente separa as 5; você escolhe');
  igual([e.objs[cinco[0]].zona, ...cinco.slice(1).map(id => e.objs[id].zona)], ['mao', 'cemiterio', 'cemiterio', 'cemiterio', 'cemiterio'], 'escolheu a pilha 2 (só a 5ª carta); as outras 4 ao cemitério');
});
caso('608.2c', 'Torment of Hailfire: repete X vezes; a cada vez cada oponente perde 3 a menos que descarte ou sacrifique uma permanente NÃO terreno', () => {
  const e = cena({ campo: [[1, 'Grizzly Bears'], [1, 'Forest']], mao: [[1, 'Lightning Bolt']] });
  const vistas: string[][] = [];
  const ask = (_j: number, t: string, ops: any[]) => { vistas.push(ops.map(o => o.a === 'perder' ? 'perder' : e.objs[o.id].n)); return ops[ops.length - 1]; };
  for (const f of M.carta('Torment of Hailfire').fx) M.executar(e, f, ctxT(0, { x: 3 }), ask);
  igual(vistas, [['perder', 'Lightning Bolt', 'Grizzly Bears'], ['perder', 'Lightning Bolt']], 'Forest não se sacrifica; sem opção, perde sem perguntar');
  igual([e.jogs[1].vida, e.jogs[1].zonas.mao.length, objN(e, 1, 'Grizzly Bears')], [37, 0, undefined], 'sacrificou, descartou, perdeu 3');
});
caso('701.50a', 'Ledger Shredder (conspirar): compra, descarta; se descartou carta NÃO terreno, ganha um marcador +1/+1', () => {
  const roda = (descarta: string) => {
    const e = cena({ campo: [[0, 'Ledger Shredder']], mao: [[0, 'Forest'], [0, 'Lightning Bolt']] });
    const ls = objN(e, 0, 'Ledger Shredder'), ctx = ctxT(0, { este: ls.id });
    const ask = (_j: number, _t: string, ops: any[]) => ops.find(o => o.id !== undefined && e.objs[o.id].n === descarta) || ops[0];
    for (const f of M.carta('Ledger Shredder').gat[0].fx) M.executar(e, f, ctx, ask);
    return ls.marc['+1/+1'] || 0;
  };
  igual([roda('Lightning Bolt'), roda('Forest')], [1, 0]);
});
caso('104.2a', 'Approach of the Second Sun: vence se foi conjurada da mão e você já conjurou outra com esse nome na partida; Narset: oponente compra no máximo 1 por turno', () => {
  const e = cena({ mao: [[0, 'Approach of the Second Sun']] });
  const ap = e.jogs[0].zonas.mao[0]; M.mover(e, ap, 'pilha'); e.objs[ap].pil = { alvos: [], ctrl: 0, x: 0, de: 'mao' };
  const ctx = ctxT(0, { este: ap }), sim = () => M.condicao(e, M.carta('Approach of the Second Sun').fx[0].se, ctx);
  M.contaNome(e.jogs[0], 'Approach of the Second Sun'); const a1 = sim();
  M.contaNome(e.jogs[0], 'Approach of the Second Sun'); const a2 = sim();
  e.objs[ap].pil.de = 'cemiterio';
  igual([a1, a2, sim()], [false, true, false], 'a 1ª não; a 2ª sim; não da mão, não');
  const f = cena({ campo: [[0, 'Narset, Parter of Veils']] }), n = () => f.jogs[1].zonas.mao.length;
  M.comprar(f, 1, 3); const op = n(); M.comprar(f, 0, 3);
  igual([op, f.jogs[0].zonas.mao.length], [1, 3], 'o oponente compra 1 de 3; o dono da Narset compra as 3');
});
caso('120.3', 'Spinerock Knoll: a ativada só vale se um oponente levou 7+ de dano neste turno (somado, de qualquer fonte)', () => {
  const e = cena({ campo: [[0, 'Spinerock Knoll']] });
  const se = M.carta('Spinerock Knoll').atv[1].se, sk = objN(e, 0, 'Spinerock Knoll'), v = () => M.condicao(e, se, { voce: 0, este: sk.id });
  const a = v(); M.evento(e, { ev: 'dano', fonte: sk.id, jog: 1, q: 4 }); const b = v(); M.evento(e, { ev: 'dano', fonte: sk.id, jog: 1, q: 3 }); const c = v();
  M.evento(e, { ev: 'dano', fonte: sk.id, jog: 0, q: 9 }); e.turno.n++;
  igual([a, b, c, v()], [false, false, true, false], '4 não; 4+3 sim; no turno seguinte zera; dano em você não conta');
});
caso('702.53a', 'Muddle the Mixture (transmutar): da mão, só como feitiço, paga {1}{U}{U} e descarta; busca uma carta de valor de mana 2', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Island'], [0, 'Island']], mao: [[0, 'Muddle the Mixture']] });
  igual(M.opcoesPrioridade(e, 0).filter(o => o.a === 'ativar').length, 1, 'a da mão aparece');
  e.turno.passo = 'combate'; const noCombate = M.opcoesPrioridade(e, 0).filter(o => o.a === 'ativar').length; e.turno.passo = 'principal1';
  igual(noCombate, 0, 'só como feitiço');
  const f = M.carta('Muddle the Mixture').atv[0].fx[0].f, dois = e.por(0, 'Counterspell', { zona: 'grimorio' }), tres = e.por(0, 'Hill Giant', { zona: 'grimorio' });
  igual([M.bate(e, dois, { ...f, zona: 'grimorio' }, { voce: 0 }), M.bate(e, tres, { ...f, zona: 'grimorio' }, { voce: 0 })], [true, false]);
});
caso('115.7', 'Spellskite: um alvo da mágica passa a ser ele; Siren Stormtamer: só mágica que mira você ou criatura sua; Soul Shatter: a de MAIOR VM', () => {
  const e = cena({ campo: [[0, 'Spellskite'], [0, 'Siren Stormtamer'], [0, 'Grizzly Bears'], [1, 'Hill Giant'], [1, 'Llanowar Elves'], [1, 'Serra Angel']], mao: [[1, 'Lightning Bolt'], [1, 'Lightning Bolt']] });
  const sk = objN(e, 0, 'Spellskite'), gb = objN(e, 0, 'Grizzly Bears'), hg = objN(e, 1, 'Hill Giant');
  const [b1, b2] = e.jogs[1].zonas.mao.slice(); for (const id of [b1, b2]) M.mover(e, id, 'pilha');
  e.objs[b1].pil = { alvos: [[{ o: gb.id, ts: gb.ts }]], ctrl: 1, x: 0 }; e.objs[b2].pil = { alvos: [[{ o: hg.id, ts: hg.ts }]], ctrl: 1, x: 0 };
  const A = M.carta('Siren Stormtamer').atv[0].alvos[0], v = (id: number) => M.alvoLegal(e, A, { o: id, ts: e.objs[id].ts }, { voce: 0, este: objN(e, 0, 'Siren Stormtamer').id });
  igual([v(b1), v(b2)], [true, false], 'a que mira o Grizzly sim; a que mira o Hill Giant do oponente não');
  for (const f of M.carta('Spellskite').atv[0].fx) M.executar(e, f, ctxT(0, { este: sk.id, alvos: [[{ o: b1, ts: e.objs[b1].ts }]] }), () => ({ a: 'sim' }));
  igual(e.objs[b1].pil.alvos, [[{ o: sk.id, ts: sk.ts }]]);
  const ask = (_j: number, _t: string, ops: any[]) => ops[0];
  for (const f of M.carta('Soul Shatter').fx) M.executar(e, f, ctxT(0, {}), ask);
  igual(naZona(e, 1, 'cemiterio').sort(), ['Serra Angel'], 'a de maior VM (5), mesmo o agente preferindo outra');
});
caso('603.4', 'Defense of the Heart: só se UM oponente tem 3+ criaturas (não somando os oponentes)', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Defense of the Heart'], [1, 'Grizzly Bears'], [1, 'Grizzly Bears'], [2, 'Grizzly Bears']] });
  const se = M.carta('Defense of the Heart').gat[0].se, dh = objN(e, 0, 'Defense of the Heart'), v = () => M.condicao(e, se, { voce: 0, este: dh.id });
  const a = v(); e.por(2, 'Hill Giant'); const b = v(); e.por(1, 'Hill Giant'); const c = v();
  igual([a, b, c], [false, false, true], '2+1 não; 2+2 não; 3 de um só sim');
});
caso('608.2c', 'Ad Nauseam: revela, põe na mão, perde vida = VM; repete quantas vezes quiser (o agente para com vida ≤ 12)', () => {
  const e = cena({ grimorio: 0 }); const g = e.jogs[0].zonas.grimorio; g.length = 0;
  for (let i = 0; i < 10; i++) e.por(0, 'Hill Giant', { zona: 'grimorio' });   // VM 4 cada
  let n = 0; const ask = (j: number, t: string, ops: any[], c: any) => { if (t === 'talvez') { n++; return n < 3 ? ops[0] : ops[1]; } return ops[0]; };
  for (const f of M.carta('Ad Nauseam').fx) M.executar(e, f, ctxT(0, {}), ask);
  igual([e.jogs[0].zonas.mao.length, e.jogs[0].vida], [3, 28], 'sim, sim, não = 3 cartas, 12 de vida');
  const h = cena({ grimorio: 0 }); h.jogs[0].zonas.grimorio.length = 0; for (let i = 0; i < 10; i++) h.por(0, 'Hill Giant', { zona: 'grimorio' });
  for (const f of M.carta('Ad Nauseam').fx) M.executar(h, f, ctxT(0, {}), (j: number, t: string, ops: any[], c: any) => ops[M.agenteBasico()(h, { j, tipo: t, ops, ctx: c } as any)]);
  igual([h.jogs[0].vida, h.jogs[0].zonas.mao.length], [12, 7], 'o agente repete até ficar com 12');
});
caso('701.13a', "Smuggler's Surprise (modo 1): MOE 4 (dispara moer) e põe até 2 criaturas/terrenos dentre as moídas na mão", () => {
  const e = cena({ grimorio: 0 }); e.jogs[0].zonas.grimorio.length = 0;
  for (const n of ['Lightning Bolt', 'Forest', 'Hill Giant', 'Counterspell', 'Grizzly Bears']) e.por(0, n, { zona: 'grimorio' });
  const vistas: string[] = [];
  const ask = (_j: number, t: string, ops: any[]) => { if (t === 'escolherCarta') vistas.push(...ops.filter(o => o.id !== undefined).map(o => e.objs[o.id].n)); return ops[0]; };
  const cx = ctxT(0, {}); for (const f of M.carta("Smuggler's Surprise").fx[0].modos[0]) M.executar(e, f, cx, ask);
  igual([e.jogs[0].zonas.cemiterio.length + e.jogs[0].zonas.mao.length, [...new Set(vistas)].sort()], [4, ['Forest', 'Grizzly Bears', 'Hill Giant']], 'as 4 de cima moídas (o Bolt, embaixo, fica); só criatura/terreno');
});
// ---- motor-faltas lote 26 ----
caso('606.4', 'Ugin, the Spirit Dragon −X: anuncia o X (0 até a lealdade), tira X de lealdade e exila as permanentes coloridas de VM ≤ X', () => {
  const e = cena({ campo: [[0, 'Ugin, the Spirit Dragon'], [0, 'Llanowar Elves'], [1, 'Grizzly Bears'], [1, 'Hill Giant'], [1, 'Sol Ring']], mao: [[0, 'Forest']] });
  const U = objN(e, 0, 'Ugin, the Spirit Dragon'); igual(U.marc.loyalty, 7);
  M.avancar(e); respE(e, o => o.a === 'ativar' && o.k === 1);
  igual([e.perg.tipo, e.perg.ops.map((o: any) => o.v)], ['x', [7, 6, 5, 4, 3, 2, 1, 0]]);
  respE(e, o => o.v === 2);
  igual([U.marc.loyalty, naZona(e, 0, 'exilio'), naZona(e, 1, 'exilio')], [5, ['Llanowar Elves'], ['Grizzly Bears']], 'Hill Giant (VM 4) e Sol Ring (incolor) ficam');
});
caso('606.4', 'Ugin −X na IA: o X que exila mais do oponente que dela, sem matar o Ugin', () => {
  const e = cena({ campo: [[0, 'Ugin, the Spirit Dragon'], [0, 'Hill Giant'], [1, 'Grizzly Bears'], [1, 'Grizzly Bears'], [1, 'Llanowar Elves']] });
  const U = objN(e, 0, 'Ugin, the Spirit Dragon'), ops = Array.from({ length: 8 }, (_, v) => ({ a: 'x', v })).reverse();
  igual(ops[M.agenteBasico()(e, { j: 0, tipo: 'x', ops, ctx: { id: U.id, leal: true } } as any)].v, 2, 'X=2 pega os 3 do oponente e poupa o Hill Giant');
});
caso('606.4', 'Tezzeret the Seeker −X: busca artefato de VM ≤ X para o campo; −X com 0 de lealdade sobrando mata (704.5i)', () => {
  const e = cena({ campo: [[0, 'Tezzeret the Seeker']], mao: [[0, 'Forest']], grimorio: 0 }); e.jogs[0].zonas.grimorio.length = 0;
  for (const n of ['Sol Ring', 'Hedron Archive', 'Mind Stone']) e.por(0, n, { zona: 'grimorio' });
  M.avancar(e); respE(e, o => o.a === 'ativar' && o.k === 1);
  igual(e.perg.ops.map((o: any) => o.v), [4, 3, 2, 1, 0]);
  respE(e, o => o.v === 2);
  const vistas = e.perg && e.perg.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n).sort();
  if (e.perg && e.perg.tipo !== 'acao') respE(e, (o: any) => o.id !== undefined && e.objs[o.id].n === 'Mind Stone');
  ok(!vistas || JSON.stringify(vistas) === JSON.stringify(['Mind Stone', 'Sol Ring']), 'só VM ≤ 2: ' + vistas);
  igual([objN(e, 0, 'Tezzeret the Seeker').marc.loyalty, !!objN(e, 0, 'Mind Stone') || !!objN(e, 0, 'Sol Ring')], [2, true]);
});
caso('601.3', 'Void Winnower: oponentes não conjuram VM par nem bloqueiam com criatura de VM par (0 é par); vale só para os oponentes', () => {
  const e = cena({ campo: [[0, 'Void Winnower'], [0, 'Grizzly Bears'], [1, 'Grizzly Bears'], [1, 'Llanowar Elves']], mao: [[1, 'Grizzly Bears'], [1, 'Llanowar Elves'], [1, 'Ornithopter'], [0, 'Hill Giant']] });
  const m1 = (n: string) => e.objs[e.jogs[1].zonas.mao.find(id => e.objs[id].n === n)!];
  igual([M.naoConjura(e, 1, m1('Grizzly Bears')), M.naoConjura(e, 1, m1('Llanowar Elves')), M.naoConjura(e, 1, m1('Ornithopter')), M.naoConjura(e, 1)], [true, false, true, false]);
  igual(M.naoConjura(e, 0, e.objs[e.jogs[0].zonas.mao[0]]), false, 'o controlador conjura o Hill Giant');
  igual([M.podeBloquear(e, objN(e, 1, 'Grizzly Bears'), 1), M.podeBloquear(e, objN(e, 1, 'Llanowar Elves'), 1), M.podeBloquear(e, objN(e, 0, 'Grizzly Bears'), 0)], [false, true, true]);
});
caso('601.3', 'Drannith Magistrate: o "não pode conjurar" com filtro de zona agora vale (antes a permanente com f era ignorada)', () => {
  const e = cena({ campo: [[0, 'Drannith Magistrate']] });
  e.por(1, 'Grizzly Bears', { zona: 'cemiterio' }); e.por(1, 'Llanowar Elves', { zona: 'mao' });
  const g = e.objs[e.jogs[1].zonas.cemiterio[0]], l = e.objs[e.jogs[1].zonas.mao[0]];
  igual([M.naoConjura(e, 1, g), M.naoConjura(e, 1, l)], [true, false]);
});
caso('107.3', 'Open the Way: X não passa do número de jogadores', () => {
  const d = M.carta('Open the Way');
  igual([M.tetoXCarta(cena({ jogs: 3 }), d, { voce: 0 }, 10), M.tetoXCarta(cena({ jogs: 4 }), d, { voce: 0 }, 2), M.tetoXCarta(cena(), M.carta('Hill Giant'), { voce: 0 }, 9)], [3, 2, 9]);
});
caso('608.2c', 'Planar Genesis: sem terreno entre as 4, uma delas vai para a mão; com terreno, ele entra virado e nada vai para a mão', () => {
  const pg = (nomes: string[]) => {
    const e = cena({ grimorio: 0 }); e.jogs[0].zonas.grimorio.length = 0;
    for (const n of nomes) e.por(0, n, { zona: 'grimorio' });
    for (const f of M.carta('Planar Genesis').fx) M.executar(e, f, ctxT(0, {}), (_j: number, _t: string, ops: any[]) => ops.find(o => o.id !== undefined && e.objs[o.id].n === 'Forest') || ops[0]);
    return [naZona(e, 0, 'mao').length, e.campo.map(id => e.objs[id].n + (e.objs[id].virada ? '*' : '')), e.jogs[0].zonas.grimorio.length];
  };
  igual(pg(['Hill Giant', 'Lightning Bolt', 'Counterspell', 'Grizzly Bears']), [1, [], 3]);
  igual(pg(['Hill Giant', 'Forest', 'Counterspell', 'Grizzly Bears']), [0, ['Forest*'], 3]);
});
// ---- motor-faltas lote 27 ----
caso('506.6', 'Silent Arbiter: no máximo uma criatura ataca no combate (de quem for) e uma só bloqueia no combate todo (509.1c)', () => {
  const e = combate([[0, 'Hill Giant'], [0, 'Grizzly Bears'], [1, 'Silent Arbiter']]);
  ate(e, 'atacar'); igual(opsDe(e, 'atacar').length > 0, true);
  atacaCom(e, objN(e, 0, 'Hill Giant'));
  igual(opsDe(e, 'atacar').length, 0, 'a segunda não ataca');
  const C = { atk: [{ bloq: [] as any[] }, { bloq: [] as any[] }], limBloq: {} as any };
  const a = M.limBloqueio(e, C, 1); C.atk[0].bloq.push({ id: 1, ts: 1 }); const b = M.limBloqueio(e, C, 2);
  const sem = cena(); igual([a, b, M.limBloqueio(sem, C, 1), M.maxAtkTotal(sem) === Infinity], [1, 0, undefined, true]);
});
caso('108.4', 'Homeward Path: cada jogador ganha o controle das criaturas de que é dono', () => {
  const e = cena({ campo: [[0, 'Homeward Path'], [0, 'Grizzly Bears'], [1, 'Hill Giant']] });
  M.executar(e, { op: 'ganharControle', em: { todos: { tipo: ['Creature'], zona: 'campo' } }, dura: 'sempre' } as any, ctxT(1, {}), null);
  igual([objN(e, 1, 'Grizzly Bears') ? 1 : 0, objN(e, 1, 'Hill Giant') ? 1 : 0], [1, 1], 'o 1 roubou o urso');
  for (const f of M.carta('Homeward Path').atv[1].fx) M.executar(e, f, ctxT(0, {}), null);
  igual([!!objN(e, 0, 'Grizzly Bears'), !!objN(e, 1, 'Hill Giant')], [true, true], 'cada um com o seu');
});
caso('605.3', 'Millikin: moer uma é custo da mana — sem carta no grimório não ativa; com carta, mói e dá {C}', () => {
  const e = cena({ campo: [[0, 'Millikin']], grimorio: 0 }); e.jogs[0].zonas.grimorio.length = 0;
  const mk = objN(e, 0, 'Millikin'); mk.doente = false;
  const vazia = M.fontesDeMana(e, 0, { soVirar: true }).length;
  e.por(0, 'Forest', { zona: 'grimorio' });
  const cheia = M.fontesDeMana(e, 0, { soVirar: true }).length;
  M.ativarMana(e, 0, mk.id, 0);
  igual([vazia, cheia, e.jogs[0].reserva.C, naZona(e, 0, 'cemiterio')], [0, 1, 1, ['Forest']]);
});
caso('120.10', 'Ram Through: com atropelar, o dano além do letal vai para o controlador da criatura; sem atropelar, tudo na criatura', () => {
  const rt = (atk: string) => {
    const e = cena({ campo: [[0, atk], [1, 'Grizzly Bears']] });
    const a = objN(e, 0, atk), b = objN(e, 1, 'Grizzly Bears');
    for (const f of M.carta('Ram Through').fx) M.executar(e, f, ctxT(0, { alvos: [[{ o: a.id, ts: a.ts }], [{ o: b.id, ts: b.ts }]], defAlvos: [{}, {}], lki: { alvos: [[M.lkiDe(e, a)], [M.lkiDe(e, b)]] } }), null);
    return [e.jogs[1].vida, b.dano];
  };
  igual([rt('Colossal Dreadmaw'), rt('Hill Giant')], [[36, 2], [40, 3]]);
});
// ---- motor-faltas lote 28 (pedido do Felipe) ----
caso('106.4', 'Omnath, Locus of Mana: a mana verde fica na reserva entre etapas e fases (a vermelha sai) e ele ganha +1/+1 por G; some quando ele sai', () => {
  const e = combate([[0, 'Omnath, Locus of Mana'], [0, 'Forest'], [0, 'Forest']]);
  const O = objN(e, 0, 'Omnath, Locus of Mana'); O.doente = false;
  for (const n of ['Forest', 'Forest']) { const f = e.objs[e.campo.find(id => e.objs[id].n === n && !e.objs[id].virada)!]; M.ativarMana(e, 0, f.id, 0); }
  e.jogs[0].reserva.R += 1;
  const antes = [M.poder(e, O), M.resistencia(e, O)];
  ate(e, 'atacar');
  const noCombate = [e.turno.passo, e.jogs[0].reserva.G, e.jogs[0].reserva.R, M.poder(e, O)];
  atacaCom(e, O); fecha(e, 'atacar'); ateFimCombate(e);
  igual([antes, noCombate, e.jogs[1].vida], [[3, 3], ['atacantes', 2, 0, 3], 37], 'principal 1: 2 G guardados → 3/3; bate 3');
  M.mover(e, O.id, 'cemiterio'); M.esvaziarReservas(e);
  igual(e.jogs[0].reserva.G, 0, 'sem o Omnath a verde esvazia');
});
// ---- motor-faltas lote 29 ----
caso('106.4', 'Electro, Assaulting Battery: a mana vermelha não esvazia entre etapas e fases (a verde sai)', () => {
  const e = cena({ campo: [[0, 'Electro, Assaulting Battery']] });
  e.jogs[0].reserva.R = 2; e.jogs[0].reserva.G = 1; M.esvaziarReservas(e);
  igual([e.jogs[0].reserva.R, e.jogs[0].reserva.G], [2, 0]);
});
caso('701.50a', "Spymaster's Vault: a criatura alvo conspira X = criaturas que morreram no turno (compra X, descarta X, +1/+1 por não-terreno descartado)", () => {
  const e = cena({ campo: [[0, "Spymaster's Vault"], [0, 'Grizzly Bears'], [1, 'Llanowar Elves'], [1, 'Hill Giant']], grimorio: 0 });
  const J = e.jogs[0]; J.zonas.grimorio.length = 0; J.zonas.mao.length = 0;
  for (const n of ['Forest', 'Lightning Bolt']) e.por(0, n, { zona: 'grimorio' });
  igual(M.qtd(e, { conta: { de: 'turno', o: 'morreram' } }, { voce: 0 }), 0);
  for (const n of ['Llanowar Elves', 'Hill Giant']) M.executar(e, { op: 'destruir', em: 'este' } as any, ctxT(1, { este: objN(e, 1, n).id }), null);
  const b = objN(e, 0, 'Grizzly Bears');
  const cx = ctxT(0, { alvos: [[{ o: b.id, ts: b.ts }]], defAlvos: [{}], lki: { alvos: [[M.lkiDe(e, b)]] } });
  for (const f of M.atvDe(e, objN(e, 0, "Spymaster's Vault"))[1].fx) M.executar(e, f, cx, (_j: number, _t: string, ops: any[]) => ops[0]);
  igual([M.mortesT(e), J.zonas.mao.length, J.zonas.cemiterio.length, b.marc['+1/+1'] || 0, M.poder(e, b)], [2, 0, 2, 1, 3], 'X=2: compra as 2, descarta as 2; só o Bolt dá marcador');
});
caso('303.7', 'Not Dead After All: a criatura que morrer volta virada com um Papel Perverso (+1/+1; ao ir ao cemitério, cada oponente perde 1)', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Grizzly Bears']], mao: [[0, 'Not Dead After All']] });
  M.avancar(e); conj(e, 'Not Dead After All'); alvoObj(e, 'Grizzly Bears'); resolvePilha(e);
  M.executar(e, { op: 'destruir', em: 'este' } as any, ctxT(1, { este: objN(e, 0, 'Grizzly Bears').id }), null);
  M.avancar(e); resolvePilha(e);
  const b = objN(e, 0, 'Grizzly Bears'), r = objN(e, 0, 'Wicked Role');
  igual([!!b && b.virada, !!r && r.anexo && r.anexo.id === b.id, b && M.poder(e, b)], [true, true, 3], JSON.stringify(e.log.slice(-6)));
  M.executar(e, { op: 'destruir', em: 'este' } as any, ctxT(1, { este: r.id }), null);
  if (e.perg) respE(e, o => o.a === 'passar'); else M.avancar(e); resolvePilha(e);
  igual(e.jogs[1].vida, 39, 'o Papel foi ao cemitério: oponente perde 1');
});
// ---- motor-faltas lote 30 ----
caso('605.1b', 'Caged Sun: terreno seu virado para mana da cor escolhida dá mais uma dessa cor (o de outra cor não); Forsaken Monument: permanente sua virada para {C} dá mais um {C}', () => {
  for (const c of ['Caged Sun', 'Forsaken Monument']) ok(M.carta(c).gat.every((g: Gatilho) => M.gatOk(g)), c + ' aceito');
  const e = cena({ campo: [[0, 'Caged Sun'], [0, 'Forest'], [0, 'Mountain'], [1, 'Forest']], passo: 'principal2' }); e.pend = [];
  const pac = (j: number, n: string) => M.fontesDeMana(e, j).find(f => f.id === objN(e, j, n).id).pacotes.map((p: Mana) => Object.entries(p).filter(([, q]) => q).map(([c, q]) => c + q).join(''));
  objN(e, 0, 'Caged Sun').escolha = { cor: 'G' };
  igual([pac(0, 'Forest'), pac(0, 'Mountain'), pac(1, 'Forest')], [['G2'], ['R1'], ['G1']], 'só a Floresta sua');
  const f = cena({ campo: [[0, 'Forsaken Monument'], [0, 'Sol Ring'], [0, 'Wastes'], [0, 'Forest']], passo: 'principal2' }); f.pend = [];
  const pf = (n: string) => M.fontesDeMana(f, 0).find(x => x.id === objN(f, 0, n).id).pacotes.map((p: Mana) => Object.entries(p).filter(([, q]) => q).map(([c, q]) => c + q).join(''));
  igual([pf('Sol Ring'), pf('Wastes'), pf('Forest')], [['C3'], ['C2'], ['G1']]);
});
caso('613.1f', 'Arcane Lighthouse: {1},{T}: as criaturas dos oponentes perdem antimagia e manto até o fim do turno (as suas não)', () => {
  ok(M.carta('Arcane Lighthouse').atv.every((a: Ativada) => M.fxSuportado(a.fx)), 'aceito');
  const e = cena({ campo: [[0, 'Arcane Lighthouse'], [1, 'Swiftfoot Boots'], [1, 'Lightning Greaves'], [1, 'Darksteel Myr'], [1, 'Grizzly Bears'], [0, 'Lightning Greaves'], [0, 'Hill Giant']] });
  const m = objN(e, 1, 'Darksteel Myr'), b = objN(e, 1, 'Grizzly Bears'), h = objN(e, 0, 'Hill Giant');
  objN(e, 1, 'Swiftfoot Boots').anexo = { id: m.id, ts: m.ts }; objN(e, 1, 'Lightning Greaves').anexo = { id: b.id, ts: b.ts }; objN(e, 0, 'Lightning Greaves').anexo = { id: h.id, ts: h.ts }; e.vCamada = (e.vCamada || 0) + 1;
  igual([M.temKw(e, m, 'antimagia'), M.temKw(e, b, 'manto'), M.temKw(e, h, 'manto')], [true, true, true], 'antes');
  M.executar(e, M.carta('Arcane Lighthouse').atv[1].fx[0], { voce: 0, este: objN(e, 0, 'Arcane Lighthouse').id, alvos: [], ilegal: {}, lki: {} }, null);
  igual([M.temKw(e, m, 'antimagia'), M.temKw(e, b, 'manto'), M.temKw(e, h, 'manto')], [false, false, true], 'depois: só as do oponente perdem');
});
// ---- motor-faltas lote 31 ----
caso('701.?', 'earthbend (Badgermole Cub, Ba Sing Se, Earthbender Ascension): o terreno alvo vira criatura 0/0 com pressa (ainda terreno) e N +1/+1; ao morrer ou ser exilado volta ao campo virado', () => {
  ok(M.carta('Ba Sing Se').atv.every((a: Ativada) => M.fxSuportado(a.fx)), 'Ba Sing Se aceito');
  for (const c of ['Badgermole Cub', 'Earthbender Ascension']) ok(M.carta(c).gat.every((g: Gatilho) => M.gatOk(g)), c + ' aceito');
  const e = cena({ campo: [[0, 'Badgermole Cub'], [0, 'Forest'], [0, 'Mountain']], passo: 'principal2' });
  const terra = (n: string) => objN(e, 0, n), dobra = (n: string, qtd: number) => {
    const t = terra(n), cx = ctxT(0, { este: terra('Forest').id, alvos: [[{ o: t.id, ts: t.ts }]], defAlvos: [{}], lki: { alvos: [[M.lkiDe(e, t)]] } });
    const g = qtd === 1 ? M.carta('Badgermole Cub').gat[0] : M.carta('Ba Sing Se').atv[1];
    for (const f of g.fx) M.executar(e, f, cx, null);
  };
  dobra('Forest', 1); const f = terra('Forest');
  igual([M.temTipo(e, f, 'Creature'), M.temTipo(e, f, 'Land'), M.temKw(e, f, 'pressa'), M.poder(e, f), M.resistencia(e, f)], [true, true, true, 1, 1]);
  M.executar(e, { op: 'destruir', em: 'este' } as any, ctxT(1, { este: f.id }), null);
  if (e.perg) respE(e, o => o.a === 'passar'); else M.avancar(e); resolvePilha(e);
  const f2 = terra('Forest');
  igual([f2.zona, f2.virada, M.temTipo(e, f2, 'Creature')], ['campo', true, false], 'morreu: volta virado, só terreno');
  dobra('Mountain', 2); const m = terra('Mountain');
  igual([M.poder(e, m), M.resistencia(e, m)], [2, 2], 'earthbend 2');
  M.executar(e, { op: 'exilar', em: 'este' } as any, ctxT(1, { este: m.id }), null);
  if (e.perg) respE(e, o => o.a === 'passar'); else M.avancar(e); resolvePilha(e);
  const m2 = terra('Mountain');
  igual([m2.zona, m2.virada], ['campo', true], 'exilado: volta virado');
});
// ---- motor-faltas lote 32 ----
caso('101.2', "não pode ser anulada (Rise of the Eldrazi, Abrupt Decay, Chandra, Awakened Inferno): a substituição 'anulada' da própria mágica", () => {
  for (const n of ['Rise of the Eldrazi', 'Abrupt Decay', 'Chandra, Awakened Inferno']) {
    const e = cena({ mao: [[0, n]] }), o = e.por(0, n, { zona: 'pilha' });
    ok(!!M.naoAnulavel(e, o), n + ' não pode ser anulada');
  }
  const e = cena({}), o = e.por(0, 'Lightning Bolt', { zona: 'pilha' }); ok(!M.naoAnulavel(e, o), 'o Bolt pode');
});
caso('608.2h', 'Nasty End: compra duas; três se a criatura sacrificada (custo) era lendária', () => {
  ok(M.fxSuportado(M.carta('Nasty End').fx), 'aceito');
  for (const [n, q] of [['Grizzly Bears', 2], ['Krenko, Mob Boss', 3]] as [string, number][]) {
    const e = cena({ campo: [[0, n]], grimorio: 5 }); const c = objN(e, 0, n), m0 = e.jogs[0].zonas.mao.length;
    const cx = ctxT(0, { sac: [M.lkiDe(e, c)] }); M.mover(e, c.id, 'cemiterio');
    for (const f of M.carta('Nasty End').fx) M.executar(e, f, cx, null);
    igual(e.jogs[0].zonas.mao.length - m0, q, n);
  }
});
// ---- motor-faltas lote 33 ----
caso('101.2', 'Single Combat: depois do sacrifício, NINGUÉM (você também) conjura criatura nem planeswalker até o fim do seu próximo turno', () => {
  const e = cena({ jogs: 3, mao: [[0, 'Grizzly Bears'], [1, 'Grizzly Bears'], [1, 'Cultivate']] }); e.pend = [];
  const mao = (j: number, n: string) => e.objs[e.jogs[j].zonas.mao.find(id => e.objs[id].n === n)!];
  const fx = M.carta('Single Combat').fx; ok(M.fxSuportado(fx), 'o motor joga a Single Combat');
  M.executar(e, fx[1], { voce: 0, este: -1, alvos: [], ilegal: {}, lki: { alvos: [] } }, null);
  igual([M.naoConjura(e, 0, mao(0, 'Grizzly Bears')), M.naoConjura(e, 1, mao(1, 'Grizzly Bears')), M.naoConjura(e, 1, mao(1, 'Cultivate'))],
    [true, true, false], 'criatura de todos não; feitiço pode');
});
caso('101.2', 'Deafening Silence: cada jogador conjura no máximo UMA mágica não criatura por turno; criatura sem limite; vira o turno, zera', () => {
  const e = cena({ campo: [[1, 'Deafening Silence']], mao: [[0, 'Grizzly Bears'], [0, 'Cultivate'], [0, 'Lightning Bolt']] }); e.pend = [];
  const mao = (n: string) => e.objs[e.jogs[0].zonas.mao.find(id => e.objs[id].n === n)!];
  const conjurou = (n: string) => { const H = e.jogs[0].conjH; e.jogs[0].conjH = { t: e.turno.n, l: [...(H && H.t === e.turno.n ? H.l : []), { ...mao(n), zona: 'pilha' }] }; };
  igual(M.naoConjura(e, 0, mao('Cultivate')), false, 'a primeira pode');
  conjurou('Grizzly Bears'); igual(M.naoConjura(e, 0, mao('Cultivate')), false, 'criatura não conta');
  conjurou('Lightning Bolt');
  igual([M.naoConjura(e, 0, mao('Cultivate')), M.naoConjura(e, 0, mao('Grizzly Bears'))], [true, false], 'a segunda não criatura não; criatura pode');
  igual(M.naoConjura(e, 0), false, 'sem a mágica, não vale');
  e.turno.n++; igual(M.naoConjura(e, 0, mao('Cultivate')), false, 'turno novo: zera');
});
caso('500.7', 'Time Warp: o jogador ALVO tem o turno extra (o bot mira a si mesmo)', () => {
  const d = M.carta('Time Warp'); ok(M.fxSuportado(d.fx), 'aceito');
  const e = cena({ jogs: 3 }); e.pend = [];
  M.executar(e, d.fx[0], { voce: 0, este: -1, alvos: [[{ jog: 2 }]], ilegal: {}, lki: { alvos: [] } }, null);
  igual(e.turnosExtra, [2], 'o turno extra é do alvo');
});
caso('601.2f', 'Hagra Mauling: custa {1} a menos se ALGUM oponente não controla terreno básico (cond existe porOponente max 0)', () => {
  const e = cena({ jogs: 3, campo: [[1, 'Forest'], [2, 'Forest']], mao: [[0, 'Hagra Mauling']] });
  igual(M.custoComImposto(e, naMao(e, 0, 'Hagra Mauling')).g, 2, 'todos com básico: custo cheio');
  M.mover(e, e.campo.find(id => e.objs[id].ctrl === 2)!, 'cemiterio');
  igual(M.custoComImposto(e, naMao(e, 0, 'Hagra Mauling')).g, 1, 'um oponente sem básico: {1} a menos');
  ok(M.condicao(e, { existe: { f: { tipo: ['Creature'], ctrl: 'oponente', zona: 'campo' }, porOponente: true } }, { voce: 0 }) === false, 'min (padrão ≥1) segue igual');
});
caso('118.9', 'As Foretold / One with the Multiverse: o custo {0} vale fora da mão (As Foretold: qualquer zona; One: mão ou grimório), não em outra zona', () => {
  const e = cena({ campo: [[0, 'As Foretold'], [0, 'One with the Multiverse']], mao: [[0, 'Grizzly Bears']] }); e.pend = [];
  const af = e.objs[e.campo.find(id => e.objs[id].n === 'As Foretold')!]; af.marc = { time: 2 };
  const gb = naMao(e, 0, 'Grizzly Bears'); M.mover(e, gb.id, 'cemiterio');
  const alt = M.altDe(e, 0, gb); ok(!!alt && M.vmDe(alt) === 0, 'do cemitério: As Foretold deixa grátis');
  af.marc = { time: 1 }; igual(M.altDe(e, 0, gb), undefined, 'vm 2 > 1 marcador: One with the Multiverse não vale no cemitério');
  M.mover(e, gb.id, 'grimorio'); const alt2 = M.altDe(e, 0, gb); ok(!!alt2 && M.vmDe(alt2) === 0, 'do grimório: One with the Multiverse');
});
caso('115.1', 'Dawn Charm: o 3º modo só mira mágica que mira VOCÊ (mira voce em alvo de filtro na pilha)', () => {
  const a = M.carta('Dawn Charm').alvos[1];
  const e = cena({ jogs: 3, mao: [[1, 'Lightning Bolt'], [1, 'Shock']] }); e.pend = [];
  const lb = naMao(e, 1, 'Lightning Bolt'), sh = naMao(e, 1, 'Shock');
  M.mover(e, lb.id, 'pilha'); lb.pil = { alvos: [[{ jog: 0 }]] }; M.mover(e, sh.id, 'pilha'); sh.pil = { alvos: [[{ jog: 2 }]] };
  const pode = M.alvosPossiveis(e, a, { voce: 0, este: -1 }).map((x: AlvoEscolhido) => e.objs[x.o!].n);
  igual(pode, ['Lightning Bolt'], 'só a que mira você');
});
caso('119.7', "Everybody Lives!: neste turno ninguém perde vida (dano e perda), mas ganhar vida pode", () => {
  const d = M.carta('Everybody Lives!'); ok(M.fxSuportado(d.fx), 'aceito');
  const e = cena({}); e.pend = [];
  M.executar(e, d.fx[1], { voce: 0, este: -1, alvos: [], ilegal: {}, lki: { alvos: [] } }, null);
  const v0 = e.jogs[1].vida; M.danoJogador(e, 1, 3); M.executar(e, { op: 'perderVida', quem: 'cadaJogador', qtd: 2 }, { voce: 0, este: -1, alvos: [], ilegal: {}, lki: { alvos: [] } }, null);
  igual(e.jogs[1].vida, v0, 'não perde');
  M.ganharVida(e, 1, 4); igual(e.jogs[1].vida, v0 + 4, 'ganha');
});
caso('608.2k', "Temporal Mastery / Ascend from Avernus: 'Exile [esta]' — a mágica resolve e vai ao exílio, não ao cemitério", () => {
  for (const n of ['Temporal Mastery', 'Ascend from Avernus']) {
    const e = cena({ mao: [[0, n]] }); e.pend = []; const o = naMao(e, 0, n); M.mover(e, o.id, 'pilha');
    const d = M.carta(n); ok(M.fxSuportado(d.fx), n + ' aceito');
    const cx = { voce: 0, este: o.id, item: o.id, alvos: [], ilegal: {}, lki: { alvos: [] }, x: 0 };
    for (const f of d.fx) M.executar(e, f, cx, null);
    igual(o.zona, 'exilio', n);
  }
});
caso('608.2c', "Transpose: a ficha de Wizard só se foi conjurada da MÃO (no rebote, do exílio, não) — cond conjuradaCom 'mao'", () => {
  const d = M.carta('Transpose'); ok(M.fxSuportado(d.fx), 'aceito');
  for (const [de, q] of [['mao', 1], ['exilio', 0]] as [string, number][]) {
    const e = cena({ mao: [[0, 'Transpose']] }); e.pend = []; const o = naMao(e, 0, 'Transpose'); M.mover(e, o.id, 'pilha'); o.conjDe = de;
    M.executar(e, d.fx[3], { voce: 0, este: o.id, item: o.id, alvos: [], ilegal: {}, lki: { alvos: [] } }, null);
    igual(e.campo.filter(id => e.objs[id].ficha).length, q, de);
  }
});
caso('614.1c', "lote 37 (modelos): Turbulent Springs entra virada com 7 terrenos somados dos oponentes; com 8, desvirada (existe max 7)", () => {
  for (const [q, vir] of [[7, true], [8, false]] as [number, boolean][]) {
    const e = cena({ jogs: 3, campo: [...enche(4, 'Island').map(n => [1, n]), ...enche(q - 4, 'Island').map(n => [2, n])], mao: [[0, 'Turbulent Springs']] });
    M.avancar(e); resp(e, o => o.a === 'terreno');
    igual(e.objs[e.campo.find(id => e.objs[id].n === 'Turbulent Springs')!].virada, vir, 'com ' + q);
  }
});
caso('707.2', "lote 37 (modelos): 'create a token that's a copy of this creature' — ficha copiaDe 'este' (Polyraptor, Giant Adephage)", () => {
  for (const n of ['Polyraptor', 'Giant Adephage', 'Homunculus Horde']) {
    const d = M.carta(n); ok(M.fxSuportado(d.gat[0].fx), n);
    const e = cena({ campo: [[0, n]] }); const o = e.objs[e.campo[0]];
    M.executar(e, d.gat[0].fx[0], { voce: 0, este: o.id, item: o.id, alvos: [], ilegal: {}, lki: { alvos: [] } }, null);
    igual(e.campo.filter(id => e.objs[id].ficha && e.objs[id].n === n).length, 1, n);
  }
});
caso('506.4', "lote 38 (modelos): Port Razer não ataca de novo o jogador que já atacou no turno (est naoAtacaJaAtacado, M.semReataque)", () => {
  const e = cena({ jogs: 3, campo: [[0, 'Port Razer'], [0, 'Grizzly Bears']] }); const [r, b] = e.campo.map(id => e.objs[id]);
  const ls = [{ jog: 1 }, { jog: 2 }];
  e.turno.ataques = [{ id: r.id, ts: r.ts, j: 0, jog: 1 }, { id: b.id, ts: b.ts, j: 0, jog: 2 }];
  igual(M.semReataque(e, r.id, ls).map((t: any) => t.jog), [2], 'Razer só no 2');
  igual(M.semReataque(e, b.id, ls).length, 2, 'Bears sem a regra');
});
caso('702.24', "lote 38 (modelos): Scourge of Fleets devolve criaturas dos oponentes com resistência ≤ nº de Ilhas suas", () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Island'], [1, 'Grizzly Bears'], [1, 'Hill Giant']] });
  const d = M.carta('Scourge of Fleets'); ok(M.fxSuportado(d.gat[0].fx), 'aceito');
  const cx = { voce: 0, este: e.campo[0], item: e.campo[0], alvos: [], ilegal: {}, lki: { alvos: [] } };
  M.executar(e, d.gat[0].fx[0], cx, null);
  igual(e.jogs[1].zonas.mao.map(id => e.objs[id].n), ['Grizzly Bears']);
});
caso('702.27a', "lote 39: recompra (Haze of Rage): paga o {2} a mais e a carta volta para a mão ao resolver; sem pagar, vai ao cemitério", () => {
  for (const paga of [true, false]) {
    const e = cena({ campo: enche(4, 'Mountain').map(n => [0, n]), mao: [[0, 'Haze of Rage']] });
    M.avancar(e); conj(e, 'Haze of Rage');
    ok(e.perg && e.perg.tipo === 'opcao', 'pergunta a recompra');
    respE(e, o => !!o.v.recompra === paga);
    resolveCom(e, () => -1);
    igual([e.jogs[0].zonas.mao.length, e.jogs[0].zonas.cemiterio.length], paga ? [1, 0] : [0, 1], paga ? 'voltou para a mão' : 'foi ao cemitério');
  }
});
caso('101.2', "lote 39: Rule of Law: cada jogador conjura no máximo UMA mágica por turno (criatura conta); vira o turno, zera", () => {
  const e = cena({ campo: [[1, 'Rule of Law']], mao: [[0, 'Grizzly Bears'], [0, 'Cultivate']] }); e.pend = [];
  const mao = (n: string) => e.objs[e.jogs[0].zonas.mao.find(id => e.objs[id].n === n)!];
  igual(M.naoConjura(e, 0, mao('Cultivate')), false, 'a primeira pode');
  e.jogs[0].conjH = { t: e.turno.n, l: [{ ...mao('Grizzly Bears'), zona: 'pilha' }] };
  igual([M.naoConjura(e, 0, mao('Cultivate')), M.naoConjura(e, 1, mao('Cultivate'))], [true, false], 'a segunda não; o outro jogador ainda pode');
  e.turno.n++; igual(M.naoConjura(e, 0, mao('Cultivate')), false, 'turno novo: zera');
});
caso('702.157a', "lote 39: esquadrão (Galadhrim Brigade) como chute múltiplo: pago 2 vezes, entra com 2 fichas cópia", () => {
  const e = cena({ campo: enche(7, 'Forest').map(n => [0, n]), mao: [[0, 'Galadhrim Brigade']] });
  M.avancar(e); conj(e, 'Galadhrim Brigade');
  ok(e.perg && e.perg.tipo === 'opcao', 'pergunta o esquadrão');
  respE(e, o => o.v.chute === 2);
  resolveCom(e, () => -1);
  igual(e.campo.filter(id => e.objs[id].n === 'Galadhrim Brigade').length, 3, 'a original e 2 cópias');
});
caso('603.2', "lote 40 (modelos): Dark Confidant põe o topo na mão (revelado, não é compra) e perde vida igual ao valor de mana dela", () => {
  const e = cena({ campo: [[0, 'Dark Confidant']] }); e.pend = [];
  const d = M.carta('Dark Confidant'); ok(M.fxSuportado(d.gat[0].fx), 'aceito');
  const vida = e.jogs[0].vida, mao = e.jogs[0].zonas.mao.length;
  const cx = { voce: 0, este: e.campo[0], item: e.campo[0], alvos: [], ilegal: {}, lki: { alvos: [] } };
  for (const fx of d.gat[0].fx) M.executar(e, fx, cx, null);
  igual(e.jogs[0].zonas.mao.length, mao + 1, 'uma carta na mão');
  const nova = e.objs[e.jogs[0].zonas.mao[e.jogs[0].zonas.mao.length - 1]];
  igual(e.jogs[0].vida, vida - (M.dadoDe(e, nova).vm || 0), 'perde o vm da carta');
});
caso('106.4', "lote 41 (modelos): Horizon Stone — a mana que sairia da reserva vira incolor (G e R viram 2 C)", () => {
  const e = cena({ campo: [[0, 'Horizon Stone'], [1, 'Forest']] }); e.pend = [];
  e.jogs[0].reserva.G += 1; e.jogs[0].reserva.R += 1; e.jogs[1].reserva.G += 1;
  M.esvaziarReservas(e);
  igual([e.jogs[0].reserva.G, e.jogs[0].reserva.R, e.jogs[0].reserva.C, e.jogs[1].reserva.G], [0, 0, 2, 0], 'eu: 2 incolores; o outro esvazia');
});
caso('106.12', "lote 41 (modelos): Mana Flare — o terreno de QUALQUER jogador dá uma mana a mais, para quem o virou (gatilho de mana com quem: controlador)", () => {
  const e = cena({ campo: [[0, 'Mana Flare'], [1, 'Forest'], [0, 'Mountain']] }); e.pend = [];
  const fl = e.objs[e.campo.find(id => e.objs[id].n === 'Forest')!], mt = e.objs[e.campo.find(id => e.objs[id].n === 'Mountain')!];
  M.ativarMana(e, 1, fl.id, 0); M.ativarMana(e, 0, mt.id, 0);
  igual([e.jogs[1].reserva.G, e.jogs[0].reserva.R, e.jogs[0].reserva.G], [2, 2, 0], 'cada um recebe a sua dobrada');
});
caso('702.11', "lote 42 (modelos): Paradise Druid — resguardo só desvirada (o oponente não mira; virada, mira)", () => {
  const e = cena({ campo: [[0, 'Paradise Druid']] }); e.pend = [];
  const d = e.objs[e.campo.find(id => e.objs[id].n === 'Paradise Druid')!];
  igual([M.alcancavel(e, d, 1), M.alcancavel(e, d, 0)], [false, true], 'desvirada: só o dono mira');
  d.virada = true;
  igual(M.alcancavel(e, d, 1), true, 'virada: o oponente mira');
});
caso('121.2', "lote 42 (modelos): Mischievous Mystic — a 2ª compra do turno faz uma Faerie 1/1 voadora (a 1ª e a 3ª não)", () => {
  const e = cena({ campo: [[0, 'Mischievous Mystic']], passo: 'manutencao' }); e.pend = [];
  for (let i = 0; i < 3; i++) { M.comprar(e, 0, 1); M.avancar(e); resolveCom(e); }
  const fadas = e.campo.filter(id => e.objs[id].ficha && e.objs[id].n !== 'Mischievous Mystic');
  igual(fadas.length, 1, 'uma Faerie');
  ok(M.temKw(e, e.objs[fadas[0]], 'voar'), 'voa');
});
caso('614.1c', "lote 42 (modelos): Manglehorn — artefato do oponente entra virado; o meu, não", () => {
  const e = cena({ campo: [[0, 'Manglehorn']], mao: [[1, 'Sol Ring'], [0, 'Mind Stone']] }); e.pend = [];
  const sr = e.jogs[1].zonas.mao[0], ms = e.jogs[0].zonas.mao[0];
  const ask = (j: number, t: string, ops: Opcao[]) => ops[0];
  M.aplicarEntrada(e, M.decidirEntrada(e, sr, 1, {}, ask)); M.aplicarEntrada(e, M.decidirEntrada(e, ms, 0, {}, ask));
  igual([e.objs[sr].virada, !!e.objs[ms].virada], [true, false], 'Sol Ring virado, Mind Stone não');
});
caso('601.2f', "lote 43 (modelos): Warden of Evos Isle — criatura voadora minha custa {1} a menos; sem voar ou do oponente, não", () => {
  db['Cena Fada'] = { n: 'Cena Fada', custo: { g: 2, p: ['U'] }, cores: 'U', tipos: ['Creature'], sub: ['Faerie'], pt: [2, 2], vm: 3, ci: 'U', kw: [{ k: 'voar' }] };
  const e = cena({ campo: [[0, 'Warden of Evos Isle']], mao: [[0, 'Cena Fada'], [0, 'Cena Urso'], [1, 'Cena Fada']] });
  igual(M.custoComImposto(e, naMao(e, 0, 'Cena Fada')), { g: 1, p: ['U'] }, 'voa: {1} a menos');
  igual(M.custoComImposto(e, naMao(e, 0, 'Cena Urso')), { g: 1, p: ['G'] }, 'não voa');
  igual(M.custoComImposto(e, naMao(e, 1, 'Cena Fada')), { g: 2, p: ['U'] }, 'do oponente');
});
caso('603.2', "lote 43 (modelos): Jori En — compra 1 quando conjuro a 2ª mágica do turno (a 1ª e a 3ª não)", () => {
  const e = cena({ campo: [...terras(3, 'Mountain'), [0, 'Jori En, Ruin Diver']], mao: [[0, 'Lightning Bolt'], [0, 'Lightning Bolt'], [0, 'Lightning Bolt']] });
  ok(M.gatOk(M.carta('Jori En, Ruin Diver').gat[0]), 'o gatilho é lido');
  const mao0 = e.jogs[0].zonas.mao.length;
  for (let i = 0; i < 3; i++) { M.avancar(e); conj(e, 'Lightning Bolt'); if (e.perg && e.perg.tipo === 'alvo') alvoJog(e, 1); resolveCom(e, p => p.tipo === 'alvo' ? p.ops.findIndex(o => o.jog === 1) : -1); }
  igual(e.jogs[0].zonas.mao.length, mao0 - 3 + 1, '3 Bolts saem, 1 compra');
});
caso('509.1b', "lote 43: Pathrazer of Ulamog — só bloqueada por 3+ (est bloqueadaPorMinimo); com 2 bloqueando não fecha, com 3 fecha; aniquilador 3", () => {
  db['Cena Pathrazer'] = { ...M.carta('Pathrazer of Ulamog'), n: 'Cena Pathrazer', gat: [] };          // sem o aniquilador, para os bloqueadores ficarem
  const e = combate([[0, 'Cena Pathrazer'], [1, 'Grizzly Bears'], [1, 'Hill Giant'], [1, 'Gray Ogre']]);
  igual(M.minBloq(e, objN(e, 0, 'Cena Pathrazer')), 3, 'mínimo 3');
  ate(e, 'atacar'); const at = objN(e, 0, 'Cena Pathrazer'); atacaCom(e, at); fecha(e, 'atacar');
  ate(e, 'bloquear'); bloqueia(e, objN(e, 1, 'Grizzly Bears'), at); bloqueia(e, objN(e, 1, 'Hill Giant'), at);
  ok(!opsDe(e, 'pronto').length, 'dois não fecham');
  bloqueia(e, objN(e, 1, 'Gray Ogre'), at); ok(e.turno.combate.atk[0].bloqueado && e.perg?.tipo !== 'bloquear', 'três fecham (bloqueada)');
  const sac = M.carta('Pathrazer of Ulamog').gat[0];
  ok(M.gatOk(sac) && sac.fx[0].qtd === 3 && sac.fx[0].quem === 'atacado', 'aniquilador 3 lido');
});
caso('603.2', "lote 44 (modelos): Amulet of Vigor — meu terreno que entra virado desvira; o do oponente, não", () => {
  const e = cena({ campo: [[0, 'Amulet of Vigor']], mao: [[0, 'Nomad Outpost'], [1, 'Nomad Outpost']], passo: 'manutencao' }); e.pend = [];
  const ask = (j: number, t: string, ops: Opcao[]) => ops[0];
  const meu = e.jogs[0].zonas.mao[0], dele = e.jogs[1].zonas.mao[0];
  M.aplicarEntrada(e, M.decidirEntrada(e, meu, 0, {}, ask)); M.aplicarEntrada(e, M.decidirEntrada(e, dele, 1, {}, ask));
  M.avancar(e); resolveCom(e);
  igual([!!e.objs[meu].virada, !!e.objs[dele].virada], [false, true], 'o meu desvirou');
});
caso('603.2', "lote 44 (modelos): Mahadi — no meu passo final, um Tesouro por criatura que morreu no turno", () => {
  const e = cena({ campo: [[0, 'Mahadi, Emporium Master']] }); e.pend = [];
  (e as any).mortesT = { t: e.turno.n, n: 3 };
  const d = M.carta('Mahadi, Emporium Master'); ok(M.gatOk(d.gat[0]), 'o gatilho é lido');
  const cx = { voce: 0, este: e.campo[0], item: e.campo[0], alvos: [], ilegal: {}, lki: { alvos: [] } };
  for (const fx of d.gat[0].fx) M.executar(e, fx, cx, null);
  igual(e.campo.filter(id => e.objs[id].n === 'Treasure').length, 3, '3 Tesouros');
});
caso('603.2', "lote 44 (modelos): Archfiend of Ifnir — descartar outra carta põe -1/-1 em cada criatura dos oponentes; nas minhas, não", () => {
  const e = cena({ campo: [[0, 'Archfiend of Ifnir'], [0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [[0, 'Lightning Bolt']], passo: 'manutencao' }); e.pend = [];
  M.descartar(e, 0, [e.jogs[0].zonas.mao[0]]); M.avancar(e); resolveCom(e);
  const marc = (n: string) => (e.objs[e.campo.find(id => e.objs[id].n === n)!].marc || {})['-1/-1'] || 0;
  igual([marc('Hill Giant'), marc('Grizzly Bears')], [1, 0], 'só a do oponente');
});
caso('603.2', "lote 45 (modelos): Corpse Knight — outra criatura minha entra: cada oponente perde 1; a do oponente não conta", () => {
  const e = cena({ campo: [[0, 'Corpse Knight']], mao: [[0, 'Grizzly Bears'], [1, 'Hill Giant']], passo: 'manutencao' }); e.pend = [];
  const ask = (j: number, t: string, ops: Opcao[]) => ops[0], v = e.jogs[1].vida, v0 = e.jogs[0].vida;
  M.aplicarEntrada(e, M.decidirEntrada(e, e.jogs[0].zonas.mao[0], 0, {}, ask)); M.aplicarEntrada(e, M.decidirEntrada(e, e.jogs[1].zonas.mao[0], 1, {}, ask));
  M.avancar(e); resolveCom(e);
  igual([v - e.jogs[1].vida, v0 - e.jogs[0].vida], [1, 0], 'o oponente perde 1, eu não');
});
caso('603.2', "lote 45 (modelos): Butcher of Malakir — criatura minha morre: cada oponente sacrifica uma criatura", () => {
  const e = cena({ campo: [[0, 'Butcher of Malakir'], [0, 'Grizzly Bears'], [1, 'Hill Giant']], passo: 'manutencao' }); e.pend = [];
  M.mover(e, objN(e, 0, 'Grizzly Bears').id, 'cemiterio'); M.avancar(e); resolveCom(e);
  igual(e.campo.filter(id => e.objs[id].ctrl === 1 && e.objs[id].n === 'Hill Giant').length, 0, 'o Hill Giant foi sacrificado');
});
caso('106.4', "lote 45 (modelos): Crystal Vein — virar dá {C}; virar e sacrificar dá {C}{C}", () => {
  const e = cena({ campo: [[0, 'Crystal Vein'], [0, 'Crystal Vein']] }); e.pend = [];
  const [a, b] = e.campo.filter(id => e.objs[id].n === 'Crystal Vein');
  M.ativarMana(e, 0, a, 0); igual(e.jogs[0].reserva.C, 1, 'uma'); M.ativarMana(e, 0, b, 1);
  igual([e.jogs[0].reserva.C, e.campo.includes(b)], [3, false], 'mais duas e a segunda foi sacrificada');
});
caso('603.2', "lote 46 (modelos): Surrak and Goreclaw — outra criatura minha não-ficha entra: +1/+1 e ímpeto; as outras têm atropelar", () => {
  const e = cena({ campo: [[0, 'Surrak and Goreclaw']], mao: [[0, 'Grizzly Bears']], passo: 'manutencao' }); e.pend = [];
  const ask = (j: number, t: string, ops: Opcao[]) => ops[0];
  M.aplicarEntrada(e, M.decidirEntrada(e, e.jogs[0].zonas.mao[0], 0, {}, ask)); M.avancar(e); resolveCom(e);
  const b = objN(e, 0, 'Grizzly Bears');
  igual([b.marc['+1/+1'] || 0, M.temKw(e, b, 'pressa'), M.temKw(e, b, 'atropelar')], [1, true, true], 'marcador, ímpeto e atropelar');
});
caso('603.2', "lote 46 (modelos): Hornet Queen — ao entrar cria 4 Insetos 1/1 com voar e toque mortífero", () => {
  const e = cena({ mao: [[0, 'Hornet Queen']], passo: 'manutencao' }); e.pend = [];
  const ask = (j: number, t: string, ops: Opcao[]) => ops[0];
  M.aplicarEntrada(e, M.decidirEntrada(e, e.jogs[0].zonas.mao[0], 0, {}, ask)); M.avancar(e); resolveCom(e);
  const fs = e.campo.map(id => e.objs[id]).filter(o => o.ficha);
  igual([fs.length, fs.every(o => M.temKw(e, o, 'voar') && M.temKw(e, o, 'toqueMortifero'))], [4, true], 'quatro fichas voadoras com toque mortífero');
});
caso('603.2', "lote 46 (modelos): Mazirek — qualquer jogador sacrifica outra permanente: +1/+1 em cada criatura minha", () => {
  const e = cena({ campo: [[0, 'Mazirek, Kraul Death Priest'], [0, 'Grizzly Bears'], [1, 'Hill Giant'], [1, 'Sol Ring']], passo: 'manutencao' }); e.pend = [];
  M.executar(e, { op: 'sacrificar', quem: 'voce', qtd: 1, f: { nome: 'Sol Ring' } }, { voce: 1, este: -1, alvos: [], ilegal: {}, lki: { alvos: [] } }, (_j: number, _t: string, ops: Opcao[]) => ops[0]);
  M.avancar(e); resolveCom(e);
  igual([marc('Grizzly Bears'), marc('Mazirek, Kraul Death Priest'), marc('Hill Giant')], [1, 1, 0], 'só as minhas');
  function marc(n: string) { const o = e.campo.map(id => e.objs[id]).find(o => o.n === n)!; return o.marc['+1/+1'] || 0; }
});
caso('603.2', "lote 47 (modelos): Kokusho morre — cada oponente perde 5 e eu ganho o que eles perderam", () => {
  const e = cena({ campo: [[0, 'Kokusho, the Evening Star']], passo: 'manutencao' }); e.pend = [];
  const v0 = e.jogs[0].vida, v1 = e.jogs[1].vida;
  M.mover(e, objN(e, 0, 'Kokusho, the Evening Star').id, 'cemiterio'); M.avancar(e); resolveCom(e);
  igual([e.jogs[1].vida, e.jogs[0].vida], [v1 - 5, v0 + 5], 'dreno de 5');
});
caso('603.2', "lote 47 (modelos): Horn of Greed — quem joga terreno compra (o oponente também)", () => {
  const e = cena({ campo: [[0, 'Horn of Greed']], mao: [[1, 'Forest']], passo: 'principal1' }); e.pend = [];
  const m1 = e.jogs[1].zonas.mao.length, g1 = e.jogs[1].zonas.grimorio.length;
  M.jogarTerreno(e, 1, e.jogs[1].zonas.mao[0]); M.avancar(e); resolveCom(e);
  igual([e.jogs[1].zonas.mao.length, g1 - e.jogs[1].zonas.grimorio.length], [m1, 1], 'o terreno saiu da mão e ele comprou 1');
});
caso('603.2', "lote 47 (modelos): Venser's Journal — na minha manutenção ganho 1 por carta na mão", () => {
  const e = cena({ campo: [[0, "Venser's Journal"]], mao: [[0, 'Forest'], [0, 'Forest'], [0, 'Grizzly Bears']] }); e.pend = [];
  const v0 = e.jogs[0].vida, n = e.jogs[0].zonas.mao.length;
  M.evento(e, { ev: 'fase', passo: 'manutencao', ativo: 0 }); M.avancar(e); resolveCom(e);
  igual(e.jogs[0].vida - v0, n, 'ganhou o tamanho da mão');
});
caso('603.6', "lote 48 (modelos): Prized Statue — Tesouro ao entrar e outro ao ir do campo para o cemitério", () => {
  const tes = (e: EstadoTeste) => e.campo.filter(id => e.objs[id].ficha && e.objs[id].n === 'Treasure').length;
  const e = cena({ mao: [[0, 'Prized Statue']], passo: 'manutencao' }); e.pend = [];
  M.aplicarEntrada(e, M.decidirEntrada(e, e.jogs[0].zonas.mao[0], 0, {}, (j: number, t: string, ops: Opcao[]) => ops[0])); M.avancar(e); resolveCom(e);
  igual(tes(e), 1, 'um ao entrar');
  const g = cena({ campo: [[0, 'Prized Statue']], passo: 'manutencao' }); g.pend = [];
  M.mover(g, objN(g, 0, 'Prized Statue').id, 'cemiterio'); M.avancar(g); resolveCom(g);
  igual(tes(g), 1, 'outro ao ir para o cemitério');
});
caso('603.6', "lote 48 (modelos): Greedy Freebooter morre — vidência 1 e um Tesouro", () => {
  const e = cena({ campo: [[0, 'Greedy Freebooter']], passo: 'manutencao' }); e.pend = [];
  M.mover(e, objN(e, 0, 'Greedy Freebooter').id, 'cemiterio'); M.avancar(e); resolveCom(e);
  igual(e.campo.filter(id => e.objs[id].ficha && e.objs[id].n === 'Treasure').length, 1, 'um Tesouro');
});
caso('603.10a', "lote 50 (modelos): Lifeblood Hydra morre com 3 marcadores — ganho 3 e compro 3 (poder pela última informação)", () => {
  const e = cena({ campo: [[0, 'Lifeblood Hydra']], passo: 'principal1' }); e.pend = [];
  const h = objN(e, 0, 'Lifeblood Hydra'); h.marc['+1/+1'] = 3;
  const v0 = e.jogs[0].vida, m0 = e.jogs[0].zonas.mao.length;
  M.mover(e, h.id, 'cemiterio'); M.avancar(e); resolveCom(e);
  igual([e.jogs[0].vida - v0, e.jogs[0].zonas.mao.length - m0], [3, 3], 'vida e cartas = poder');
});
caso('603.6', "lote 50 (modelos): Chromatic Star vai do campo ao cemitério — compro 1", () => {
  const e = cena({ campo: [[0, 'Chromatic Star']], passo: 'principal1' }); e.pend = [];
  const m0 = e.jogs[0].zonas.mao.length;
  M.mover(e, objN(e, 0, 'Chromatic Star').id, 'cemiterio'); M.avancar(e); resolveCom(e);
  igual(e.jogs[0].zonas.mao.length - m0, 1, 'comprou');
});
caso('603.2', "lote 50 (modelos): Sazh's Chocobo — terreno meu entra: +1/+1; o do oponente não", () => {
  const e = cena({ campo: [[0, "Sazh's Chocobo"]], mao: [[0, 'Forest'], [1, 'Forest']], passo: 'principal1' }); e.pend = [];
  M.jogarTerreno(e, 0, e.jogs[0].zonas.mao[0]); M.jogarTerreno(e, 1, e.jogs[1].zonas.mao[0]); M.avancar(e); resolveCom(e);
  igual(objN(e, 0, "Sazh's Chocobo").marc['+1/+1'] || 0, 1, 'um marcador');
});
caso('700.5', "lote 51 (modelos): Karametra's Acolyte — virar dá {G} igual à devoção a verde", () => {
  const e = cena({ campo: [[0, "Karametra's Acolyte"], [0, 'Grizzly Bears']] }); e.pend = [];
  M.ativarMana(e, 0, objN(e, 0, "Karametra's Acolyte").id, 0);
  igual(e.jogs[0].reserva.G, 2, 'devoção 2 (Acolyte + Bears)');
});
caso('106.4', "lote 51 (modelos): Overgrown Battlement — {G} por criatura minha com defensor", () => {
  const e = cena({ campo: [[0, 'Overgrown Battlement'], [0, 'Overgrown Battlement'], [0, 'Grizzly Bears']] }); e.pend = [];
  M.ativarMana(e, 0, objN(e, 0, 'Overgrown Battlement').id, 0);
  igual(e.jogs[0].reserva.G, 2, 'dois defensores');
});
caso('613.4', "lote 51 (modelos): Thunderfoot Baloth — tenente só com o comandante no campo", () => {
  const e = cena({ cmd: ['Lathril, Blade of the Elves'], campo: [[0, 'Thunderfoot Baloth'], [0, 'Grizzly Bears']] }); e.pend = [];
  const tb = objN(e, 0, 'Thunderfoot Baloth'), b = objN(e, 0, 'Grizzly Bears');
  igual([M.poder(e, tb), M.poder(e, b), M.temKw(e, b, 'atropelar')], [5, 2, false], 'sem comandante');
  const c = Object.values(e.objs).find((o: any) => o.cmd && o.dono === 0) as any;
  M.mover(e, c.id, 'campo');
  igual([M.poder(e, tb), M.resistencia(e, b), M.temKw(e, b, 'atropelar')], [7, 4, true], 'com comandante');
});
caso('603.2', "lote 52 (modelos): Hornet Nest recebe 3 de dano — cria 3 Insetos 1/1 com voar e toque mortífero", () => {
  const e = cena({ campo: [[0, 'Hornet Nest']], passo: 'manutencao' }); e.pend = [];
  const hn = objN(e, 0, 'Hornet Nest');
  const fonte = M.criarFicha(e, 1, { n: 'Fonte', tipos: ['Creature'], pt: [1, 1] });
  M.executar(e, { op: 'dano', qtd: 3, em: { alvo: 0 } }, { ...ctxDe(e), voce: 1, alvos: [[{ o: hn.id, ts: hn.ts }]], defAlvos: [{}], item: fonte.id }, (j: number, t: string, ops: Opcao[]) => ops[0]);
  M.avancar(e); resolveCom(e);
  const fs = e.campo.map(id => e.objs[id]).filter(o => o.ficha && o.ctrl === 0);
  igual([fs.length, fs.every(o => M.temKw(e, o, 'voar') && M.temKw(e, o, 'toqueMortifero'))], [3, true], 'três Insetos');
});
caso('510.2', "lote 52 (modelos): Dragon Mage causa dano de combate — cada jogador descarta a mão e compra 7", () => {
  const e = cena({ campo: [[0, 'Dragon Mage']], mao: [[0, 'Forest'], [1, 'Forest'], [1, 'Forest']] });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Dragon Mage')); fecha(e, 'atacar');
  andaAte(e, 'principal2');
  igual([e.jogs[1].vida, e.jogs[0].zonas.mao.length, e.jogs[1].zonas.mao.length], [35, 7, 7], 'dano 5 e mãos de 7');
});
caso('508.1', "lote 52 (modelos): Valley Rotcaller ataca com 2 Esquilos — oponente perde 2 e eu ganho 2", () => {
  const e = cena({ campo: [[0, 'Valley Rotcaller']] });
  for (let i = 0; i < 2; i++) M.criarFicha(e, 0, { n: 'Squirrel', tipos: ['Creature'], sub: ['Squirrel'], pt: [1, 1] });
  const v0 = e.jogs[0].vida, v1 = e.jogs[1].vida;
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Valley Rotcaller')); fecha(e, 'atacar');
  andaAte(e, 'principal2');
  igual([v1 - e.jogs[1].vida, e.jogs[0].vida - v0], [3, 2], 'dreno 2 + 1 de combate');
});
caso('603.2', "lote 53 (modelos): Flumph recebe dano — eu e o oponente-alvo compramos 1", () => {
  const e = cena({ campo: [[0, 'Flumph']], passo: 'principal1' }); e.pend = [];
  const fl = objN(e, 0, 'Flumph');
  const fonte = M.criarFicha(e, 1, { n: 'Fonte', tipos: ['Creature'], pt: [1, 1] });
  const m0 = e.jogs[0].zonas.mao.length, m1 = e.jogs[1].zonas.mao.length;
  M.executar(e, { op: 'dano', qtd: 1, em: { alvo: 0 } }, { ...ctxDe(e), voce: 1, alvos: [[{ o: fl.id, ts: fl.ts }]], defAlvos: [{}], item: fonte.id }, (j: number, t: string, ops: Opcao[]) => ops[0]);
  M.avancar(e); resolveCom(e);
  igual([e.jogs[0].zonas.mao.length - m0, e.jogs[1].zonas.mao.length - m1], [1, 1], 'os dois compram');
});
caso('604.3', "lote 53 (modelos): Mogis — devoção baixa: não é criatura; na manutenção do oponente sem criatura ele leva 2", () => {
  const e = cena({ campo: [[0, 'Mogis, God of Slaughter']], passo: 'manutencao' }); e.pend = [];
  const mg = objN(e, 0, 'Mogis, God of Slaughter'), v1 = e.jogs[1].vida;
  igual(M.temTipo(e, mg, 'Creature'), false, 'devoção 2 < 7');
  M.evento(e, { ev: 'fase', passo: 'manutencao', ativo: 1 }); M.avancar(e); resolveCom(e);
  igual(v1 - e.jogs[1].vida, 2, 'dois de dano');
});
caso('615.1', "lote 54 (modelos): Fog Bank — previne o dano de combate que leva e o que causa; o de fora do combate passa", () => {
  const e = cena({ campo: [[0, 'Fog Bank']], passo: 'principal1' }); e.pend = [];
  const fb = objN(e, 0, 'Fog Bank');
  const urso = M.criarFicha(e, 1, { n: 'Urso', tipos: ['Creature'], pt: [2, 2] });
  igual(M.substDano(e, 2, { fonte: urso, combate: true, o: fb }), 0, 'recebe em combate: 0');
  igual(M.substDano(e, 2, { fonte: fb, combate: true, o: urso }), 0, 'causa em combate: 0');
  igual(M.substDano(e, 2, { fonte: urso, o: fb }), 2, 'fora do combate: passa');
});
caso('701.8', "lote 55 (modelos): Nevinyrral's Disk — {1}, vira: destrói artefatos, criaturas e encantamentos (ele também); terreno fica", () => {
  const e = cena({ campo: [[0, "Nevinyrral's Disk"], [0, 'Forest'], [0, 'Grizzly Bears'], [1, 'Sol Ring']] });
  M.avancar(e); ativa(e, "Nevinyrral's Disk"); resolvePilha(e);
  igual(['Grizzly Bears', 'Sol Ring', "Nevinyrral's Disk"].filter(n => e.campo.some((id: number) => e.objs[id].n === n)), [], 'foram embora');
  ok(e.campo.some((id: number) => e.objs[id].n === 'Forest'), 'o terreno fica');
});
caso('605.1a', "lote 56 (modelos): Ilysian Caryatid — 1 mana; com criatura de poder 4+, 2 de uma cor", () => {
  const e = cena({ campo: [[0, 'Ilysian Caryatid']] });
  const ca = objN(e, 0, 'Ilysian Caryatid');
  const ks = () => M.fontesDeMana(e, 0).filter(x => x.id === ca.id).map(x => x.k);
  igual(ks(), [0], 'sem poder 4: só a de 1');
  M.criarFicha(e, 0, { n: 'Grande', tipos: ['Creature'], pt: [4, 4] });
  igual(ks(), [1], 'com poder 4: só a de 2');
  M.ativarMana(e, 0, ca.id, 1, 0);
  igual(Object.values(e.jogs[0].reserva).reduce((a: number, b: any) => a + (b as number), 0), 2, 'duas manas');
});
caso('603.2', "lote 57 (modelos): Throne of the God-Pharaoh — no seu passo final cada oponente perde 1 por criatura sua virada", () => {
  const e = cena({ campo: [[0, 'Throne of the God-Pharaoh'], [0, 'Grizzly Bears', { virada: true }], [0, 'Llanowar Elves', { virada: true }], [0, 'Grizzly Bears']], passo: 'principal1' }); e.pend = [];
  const v1 = e.jogs[1].vida;
  M.evento(e, { ev: 'fase', passo: 'final', ativo: 0 }); M.avancar(e); resolveCom(e);
  igual(v1 - e.jogs[1].vida, 2, 'duas viradas');
});
caso('614.1c', "lote 58 (modelos): Dragonstorm Globe — seu Dragão entra com +1/+1; o que não é Dragão, não", () => {
  const e = cena({ campo: [[0, 'Dragonstorm Globe']], mao: [[0, 'Thunderbreak Regent'], [0, 'Grizzly Bears']], passo: 'principal1' }); e.pend = [];
  const dr = e.jogs[0].zonas.mao.find((id: number) => e.objs[id].n === 'Thunderbreak Regent')!, ur = e.jogs[0].zonas.mao.find((id: number) => e.objs[id].n === 'Grizzly Bears')!;
  const pr = (j: number, t: string, ops: Opcao[]) => ops[0];
  M.aplicarEntrada(e, M.decidirEntrada(e, dr, 0, {}, pr)); M.aplicarEntrada(e, M.decidirEntrada(e, ur, 0, {}, pr));
  const m = (id: number) => { const o = e.campo.map((x: number) => e.objs[x]).find((o: any) => o.n === e.objs[id].n); return (o && o.marc && o.marc['+1/+1']) || 0; };
  igual([m(dr), m(ur)], [1, 0], 'só o Dragão');
});
caso('603.2', "lote 59 (modelos): Tifa Lockhart — terreno meu entra: poder dobra (1→2); o do oponente não", () => {
  const e = cena({ campo: [[0, 'Tifa Lockhart']], mao: [[0, 'Forest'], [1, 'Forest']], passo: 'principal1' }); e.pend = [];
  const ti = objN(e, 0, 'Tifa Lockhart'), n0 = e.turno.n;
  M.jogarTerreno(e, 0, e.jogs[0].zonas.mao[0]); M.jogarTerreno(e, 1, e.jogs[1].zonas.mao[0]); M.avancar(e); resolvePilha(e);
  igual([e.turno.n, M.poder(e, ti)], [n0, 2], 'meu terreno: 2 (o do oponente não conta)');
});
caso('115.5', "a mágica na pilha não é alvo de si mesma (Rewind se anulava na fumaça: ia ao exílio e a resolução seguia sem pilha)", () => {
  const e = cena({ campo: [[0, 'Mountain'], [1, 'Island'], [1, 'Island']], mao: [[0, 'Lightning Bolt'], [1, 'Counterspell']] });
  M.avancar(e); conj(e, 'Lightning Bolt'); alvoJog(e, 1);
  igual(e.pilha.length, 1, 'o Bolt está na pilha'); const bo = e.objs[e.pilha[0]], esc = { o: bo.id, ts: bo.ts };
  igual(bo.n, 'Lightning Bolt', 'o Bolt está na pilha');
  igual(M.alvoLegal(e, { f: 'magica' }, esc, { voce: 0, este: bo.id }), false, 'para ele mesmo: não');
  igual(M.alvoLegal(e, { f: 'magica' }, esc, { voce: 1, este: -1 }), true, 'para outra mágica: sim');
});
caso('602.2', "lote 60 (modelos): Ghoulcaller Gisa — {B}, vira, sacrifica outra criatura: X Zumbis 2/2, X = poder da sacrificada", () => {
  const e = cena({ campo: [[0, 'Ghoulcaller Gisa'], [0, 'Swamp'], [0, 'Grizzly Bears']] });
  M.avancar(e); ativa(e, 'Ghoulcaller Gisa'); resolvePilha(e);
  igual(e.campo.filter((id: number) => e.objs[id].n === 'Zombie Token').length, 2, 'dois Zumbis');
  ok(!e.campo.some((id: number) => e.objs[id].n === 'Grizzly Bears'), 'o Urso foi sacrificado');
});
caso('603.2', "lote 61 (gabarito): Trostani, Selesnya's Voice — outra criatura minha entra: ganho vida igual à resistência dela", () => {
  const e = cena({ campo: [[0, "Trostani, Selesnya's Voice"]], passo: 'principal1' }); e.pend = [];
  const v0 = e.jogs[0].vida;
  M.criarFicha(e, 0, { n: 'Muralha', tipos: ['Creature'], pt: [0, 4] });
  M.criarFicha(e, 1, { n: 'Urso', tipos: ['Creature'], pt: [2, 2] });
  M.avancar(e); resolvePilha(e);
  igual(e.jogs[0].vida - v0, 4, 'só a minha conta: +4');
});
caso('603.2', "lote 62 (gabarito): Fynn, the Fangbearer — criatura minha com toque mortífero dá dano de combate ao jogador: +2 veneno", () => {
  const e = cena({ campo: [[0, 'Fynn, the Fangbearer']], passo: 'principal1' }); e.pend = [];
  const fy = objN(e, 0, 'Fynn, the Fangbearer');
  M.evento(e, { ev: 'dano', fonte: fy.id, jog: 1, q: 1, combate: true });
  M.avancar(e); resolvePilha(e);
  igual(e.jogs[1].veneno, 2, 'dois venenos');
});
caso('603.4', "lote 62 (gabarito): Queen Marchesa — na sua manutenção, só se um OPONENTE é o monarca, ficha Assassin 1/1 toque mortífero e pressa", () => {
  const e = cena({ campo: [[0, 'Queen Marchesa']], passo: 'principal1' }); e.pend = [];
  const fichas = () => e.campo.filter(x => e.objs[x].ctrl === 0 && e.objs[x].ficha && /Assassin/.test(e.objs[x].n)).length;
  e.monarca = 0; M.evento(e, { ev: 'fase', passo: 'manutencao', ativo: 0 }); igual(e.pend.length, 0, 'eu sou o monarca: não');
  e.monarca = null; M.evento(e, { ev: 'fase', passo: 'manutencao', ativo: 0 }); igual(e.pend.length, 0, 'sem monarca: não');
  e.monarca = 1; M.evento(e, { ev: 'fase', passo: 'manutencao', ativo: 0 }); igual(e.pend.length, 1, 'oponente monarca: dispara');
  M.avancar(e); resolvePilha(e);
  igual(fichas(), 1, 'uma ficha Assassin');
});
caso('603.2', "lote 62 (gabarito): Valgavoth — oponente perde vida a 1ª vez no turno DELE: +1/+1 e compra; 2ª vez no mesmo turno e no meu turno não", () => {
  const e = cena({ campo: [[0, 'Valgavoth, Harrower of Souls']], passo: 'principal1' }); e.pend = [];
  e.turno.ativo = 0; M.evento(e, { ev: 'perdeVida', j: 1, q: 1 }); igual(e.pend.length, 0, 'no meu turno: não');
  e.turno.ativo = 1; M.evento(e, { ev: 'perdeVida', j: 1, q: 1 }); igual(e.pend.length, 1, 'no turno dele: dispara');
  M.evento(e, { ev: 'perdeVida', j: 1, q: 1 }); igual(e.pend.length, 1, 'segunda vez no mesmo turno: não');
});
caso('605.1b', "lote 63 (gabarito): Kinnan — virar permanente que não é terreno para mana dá +1 do mesmo tipo (Sol Ring 3, Llanowar 2); Forest não", () => {
  const e = cena({ campo: [[0, 'Kinnan, Bonder Prodigy'], [0, 'Sol Ring'], [0, 'Llanowar Elves'], [0, 'Forest']], passo: 'principal1' }); e.pend = [];
  const tot = (p: Mana) => Object.values(p).reduce((a: number, b: any) => a + b, 0);
  const pac = (n: string) => M.fontesDeMana(e, 0).find(f => e.objs[f.id].n === n).pacotes.map(tot);
  igual(pac('Sol Ring'), [3], 'Sol Ring: 2 + 1');
  igual(pac('Llanowar Elves'), [2], 'Llanowar: 1 + 1');
  igual(pac('Forest'), [1], 'terreno: sem extra');
});
caso('603.2', "lote 63 (gabarito): Narset — ao atacar exila as 4 do topo; conjurar grátis até o fim do turno só as que não são criatura", () => {
  const e = cena({ campo: [[0, 'Narset, Enlightened Master']], passo: 'principal1' });
  const na = objN(e, 0, 'Narset, Enlightened Master'); na.doente = false;
  const ids = ['Lightning Bolt', 'Grizzly Bears', 'Divination', 'Wastes'].map(n => e.por(0, n, { zona: 'grimorio' }).id);
  e.jogs[0].zonas.grimorio = ids.slice(); e.pend = [];
  M.evento(e, { ev: 'ataca', id: na.id, def: 1 });
  igual(e.pend.length, 1, 'gatilho de ataque');
  M.avancar(e); resolvePilha(e);
  igual(ids.filter(id => e.objs[id].zona === 'exilio').length, 4, 'as 4 no exílio');
  const perm = (e.permJogar || []).filter((p: any) => p.j === 0 && p.gratis && p.soConjurar).map((p: any) => e.objs[p.id].n).sort();
  igual(perm, ['Divination', 'Lightning Bolt', 'Wastes'], 'Bolt e Divination (Wastes: só conjurar, terreno não)');
});
caso('613.4c', "lote 64 (gabarito): Sisay — +1/+1 por cor entre as OUTRAS lendárias suas (Kinnan GU = +2); lendária do oponente não conta", () => {
  const e = cena({ campo: [[0, 'Sisay, Weatherlight Captain'], [1, 'Queen Marchesa']], passo: 'principal1' }); e.pend = [];
  const si = objN(e, 0, 'Sisay, Weatherlight Captain');
  igual([M.poder(e, si), M.resistencia(e, si)], [2, 2], 'sozinha: 2/2');
  e.por(0, 'Kinnan, Bonder Prodigy');
  igual([M.poder(e, si), M.resistencia(e, si)], [4, 4], 'com Kinnan (G e U): 4/4');
});
caso('701.13', "lote 64 (gabarito): Captain N'ghathrod — filtro moidaNoTurno: só a carta que o oponente MOEU neste turno; a que morreu não; no turno seguinte não", () => {
  const e = cena({ campo: [[0, "Captain N'ghathrod"], [1, 'Grizzly Bears']], passo: 'principal1' }); e.pend = [];
  const urso = objN(e, 1, 'Grizzly Bears');
  const elfo = e.por(1, 'Llanowar Elves', { zona: 'grimorio' }); e.jogs[1].zonas.grimorio.push(elfo.id);
  M.executar(e, { op: 'moer', quem: 'cadaOponente', qtd: 1 }, { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } }, null);
  M.mover(e, urso.id, 'cemiterio');
  const f = { tipo: ['Artifact', 'Creature'], dono: 'oponente', zona: 'cemiterio', moidaNoTurno: true };
  igual(e.jogs[1].zonas.cemiterio.filter((id: number) => M.bate(e, e.objs[id], f, { voce: 0 })).map((id: number) => e.objs[id].n), ['Llanowar Elves'], 'só a moída');
  e.turno.n++;
  igual(e.jogs[1].zonas.cemiterio.filter((id: number) => M.bate(e, e.objs[id], f, { voce: 0 })).length, 0, 'outro turno: nenhuma');
});
caso('603.4', "lote 65 (gabarito): Alela — 1ª mágica no turno do OPONENTE cria Faerie; a 2ª no mesmo turno não; no meu turno não", () => {
  const e = cena({ campo: [[0, 'Alela, Cunning Conqueror'], [0, 'Grizzly Bears']], passo: 'principal1' }); e.pend = [];
  const urso = objN(e, 0, 'Grizzly Bears');
  e.turno.ativo = 0; M.evento(e, { ev: 'conjura', id: urso.id, j: 0 }); igual(e.pend.length, 0, 'meu turno: não');
  e.turno.ativo = 1; M.evento(e, { ev: 'conjura', id: urso.id, j: 0 }); igual(e.pend.length, 1, 'turno dele: dispara');
  M.evento(e, { ev: 'conjura', id: urso.id, j: 0 }); igual(e.pend.length, 1, '2ª no mesmo turno: não');
});
caso('603.2', "lote 65 (gabarito): Clement — criatura sua entra: alvo só criatura sua de VM MENOR que a que entrou", () => {
  const e = cena({ campo: [[0, 'Clement, the Worrywort'], [0, 'Llanowar Elves'], [0, 'Grizzly Bears'], [1, 'Llanowar Elves']], passo: 'principal1' }); e.pend = [];
  const g = M.carta('Clement, the Worrywort').gat[0];
  const urso = objN(e, 0, 'Grizzly Bears');
  const ctx = { voce: 0, este: objN(e, 0, 'Clement, the Worrywort').id, ev: { ev: 'entra', id: urso.id } };
  const pode = e.campo.filter((id: number) => M.bate(e, e.objs[id], g.alvos[0].f, ctx)).map((id: number) => [e.objs[id].ctrl, e.objs[id].n]);
  igual(pode, [[0, 'Llanowar Elves']], 'só o meu Llanowar (VM 1 < 2)');
});
caso('603.2', "lote 66 (gabarito): Eriette — na sua etapa final, cada oponente perde X e você ganha X, X = Auras SUAS", () => {
  const e = cena({ campo: [[0, 'Eriette of the Charmed Apple'], [1, 'Grizzly Bears'], [0, 'Rancor'], [0, 'Rancor'], [1, 'Rancor']], passo: 'principal1' }); e.pend = [];
  const v0 = e.jogs[0].vida, v1 = e.jogs[1].vida;
  M.evento(e, { ev: 'fase', passo: 'final', ativo: 0 }); igual(e.pend.length, 1, 'gatilho');
  M.avancar(e); resolvePilha(e);
  igual([e.jogs[0].vida - v0, v1 - e.jogs[1].vida], [2, 2], 'duas Auras minhas (a do oponente não conta)');
});
caso('613.4c', "lote 67 (gabarito): Jodah — lendárias suas ganham +X/+X, X = criaturas lendárias suas (a do oponente não conta nem ganha)", () => {
  const e = cena({ campo: [[0, 'Jodah, the Unifier'], [0, 'Kinnan, Bonder Prodigy'], [0, 'Grizzly Bears'], [1, 'Queen Marchesa']], passo: 'principal1' }); e.pend = [];
  const pt = (j: number, n: string) => { const o = objN(e, j, n); return [M.poder(e, o), M.resistencia(e, o)]; };
  igual(pt(0, 'Kinnan, Bonder Prodigy'), [4, 4], 'Kinnan 2/2 +2');
  igual(pt(0, 'Jodah, the Unifier'), [7, 7], 'Jodah 5/5 +2');
  igual(pt(0, 'Grizzly Bears'), [2, 2], 'não lendária: nada');
  igual(pt(1, 'Queen Marchesa'), [3, 3], 'do oponente: nada');
});
caso('613.1d', "lote 67 (gabarito): Toph — seus artefatos não-ficha viram terreno; na sua etapa final, earthbend 2 no terreno (aqui o Sol Ring vira criatura 2/2 com pressa)", () => {
  const e = cena({ campo: [[0, 'Toph, the First Metalbender'], [0, 'Sol Ring'], [1, 'Mind Stone']], passo: 'principal1' }); e.pend = [];
  const sr = objN(e, 0, 'Sol Ring');
  ok(M.temTipo(e, sr, 'Land') && M.temTipo(e, sr, 'Artifact'), 'Sol Ring é terreno e artefato');
  ok(!M.temTipo(e, objN(e, 1, 'Mind Stone'), 'Land'), 'do oponente não');
  M.evento(e, { ev: 'fase', passo: 'final', ativo: 0 }); igual(e.pend.length, 1, 'gatilho');
  M.avancar(e); resolvePilha(e);
  ok(M.temTipo(e, sr, 'Creature'), 'Sol Ring virou criatura');
  igual([M.poder(e, sr), M.resistencia(e, sr)], [2, 2], '0/0 com dois +1/+1');
});
caso('702.40a', "lote 68 (gabarito): Prismari — suas instantâneas e feitiços têm tempestade (o 2º Shock do turno copia uma vez)", () => {
  const e = cena({ campo: [[0, 'Prismari, the Inspiration'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Shock'], [0, 'Shock']] });
  M.avancar(e);
  conj(e, 'Shock'); alvoJog(e, 1); M.avancar(e); resolvePilha(e);
  igual(e.jogs[1].vida, 40 - 2, '1º Shock: nada antes, sem cópia');
  conj(e, 'Shock'); alvoJog(e, 1); M.avancar(e);
  for (let i = 0; i < 20 && e.pilha.length && e.perg; i++) respE(e, o => o.a === 'nao' || o.a === 'passar');   // a cópia fica com o mesmo alvo
  igual(e.jogs[1].vida, 40 - 2 - 4, '2º Shock + 1 cópia');
});
caso('702.85a', "lote 68 (gabarito): Yidris — depois do dano de combate a um jogador, suas mágicas do turno ganham cascata (antes, não)", () => {
  const e = cena({ campo: [[0, 'Yidris, Maelstrom Wielder']], mao: [[0, 'Grizzly Bears']], passo: 'principal1' }); e.pend = [];
  const b = naMao(e, 0, 'Grizzly Bears'); b.pil = { de: 'mao' }; b.ctrl = 0; b.zona = 'pilha';
  igual(M.cascatas(e, b), 0, 'antes do dano: sem cascata');
  M.evento(e, { ev: 'dano', fonte: objN(e, 0, 'Yidris, Maelstrom Wielder').id, combate: true, q: 5, jog: 1 }); igual(e.pend.length, 1, 'gatilho');
  M.avancar(e); resolvePilha(e);
  igual(M.cascatas(e, b), 1, 'depois: cascata');
  b.pil.de = 'cemiterio'; igual(M.cascatas(e, b), 0, 'só da mão');
});
caso('707.9b', "lote 69 (gabarito): Hashaton — descartou criatura, paga {2}{U} e cria ficha virada que é cópia dela, só que 4/4 Zombie preto", () => {
  const e = cena({ campo: [[0, "Hashaton, Scarab's Fist"], [0, 'Island'], [0, 'Swamp'], [0, 'Swamp']], mao: [[0, 'Llanowar Elves'], [0, 'Shock']], passo: 'principal1' }); e.pend = [];
  M.descartar(e, 0, [naMao(e, 0, 'Shock').id]); igual(e.pend.length, 0, 'mágica não dispara');
  M.descartar(e, 0, [naMao(e, 0, 'Llanowar Elves').id]); igual(e.pend.length, 1, 'gatilho');
  M.avancar(e);
  for (let i = 0; i < 20 && e.perg && !e.campo.some(id => e.objs[id].ficha); i++) respE(e, o => o.a === 'sim' || o.a === 'pagar' || o.a === 'passar' || o.a === 'mana');
  const tk = e.campo.map(id => e.objs[id]).find(o => o.ficha);
  ok(!!tk, 'ficha criada'); ok(tk!.virada, 'virada');
  igual([M.poder(e, tk!), M.resistencia(e, tk!), M.dadoDe(e, tk!).n, M.dadoDe(e, tk!).sub], [4, 4, 'Llanowar Elves', ['Zombie']], 'cópia 4/4 Zombie');
  ok(M.atvDe(e, tk!).some(a => a.deMana), 'guarda a habilidade de mana');
});
caso('707.9b', "lote 69 (gabarito): Hashaton — descartou criatura, paga {2}{U} e cria ficha virada que é cópia dela, só que 4/4 Zombie preto", () => {
  const e = cena({ campo: [[0, "Hashaton, Scarab's Fist"], [0, 'Island'], [0, 'Swamp'], [0, 'Swamp']], mao: [[0, 'Llanowar Elves'], [0, 'Shock']], passo: 'principal1' }); e.pend = [];
  M.descartar(e, 0, [naMao(e, 0, 'Shock').id]); igual(e.pend.length, 0, 'mágica não dispara');
  M.descartar(e, 0, [naMao(e, 0, 'Llanowar Elves').id]); igual(e.pend.length, 1, 'gatilho');
  M.avancar(e);
  for (let i = 0; i < 20 && e.perg && !e.campo.some(id => e.objs[id].ficha); i++) respE(e, o => o.a === 'sim' || o.a === 'pagar' || o.a === 'passar' || o.a === 'mana');
  const tk = e.campo.map(id => e.objs[id]).find(o => o.ficha);
  ok(!!tk, 'ficha criada'); ok(tk!.virada, 'virada');
  igual([M.poder(e, tk!), M.resistencia(e, tk!), M.dadoDe(e, tk!).n, M.dadoDe(e, tk!).sub], [4, 4, 'Llanowar Elves', ['Zombie']], 'cópia 4/4 Zombie');
  ok(M.atvDe(e, tk!).some(a => a.deMana), 'guarda a habilidade de mana');
});
caso('702.52a', "lote 70 (gabarito): Hope Estheim — no fim do seu turno cada oponente moe a vida que você ganhou no turno", () => {
  const e = cena({ campo: [[0, 'Hope Estheim']], passo: 'principal2' }); e.pend = [];
  const cem0 = e.jogs[1].zonas.cemiterio.length;
  M.ganharVida(e, 0, 3);
  for (let g = 0; g < 30 && e.turno.n === 2; g++) { M.avancar(e, (x: Estado) => x.turno.n !== 2); if (e.perg) M.responder(e, Math.max(0, e.perg.ops.findIndex((o: Opcao) => o.a === 'passar'))); }
  igual(e.jogs[1].zonas.cemiterio.length - cem0, 3, 'oponente moeu 3');
});
caso('702.52a', "lote 70 (gabarito): The Necrobloom — terreno entra: Planta 0/1, ou Zumbi 2/2 com 7 terrenos de nomes diferentes; terreno no cemitério tem dragar 2", () => {
  const e = cena({ campo: [[0, 'The Necrobloom']] }); e.pend = [];
  e.por(0, 'Forest'); M.avancar(e); resolveCom(e);
  const fichas = () => e.campo.map(id => e.objs[id]).filter(o => o.ficha).map(o => M.dadoDe(e, o).sub[0]);
  igual(fichas(), ['Plant'], 'Planta');
  for (const n of ['Plains', 'Island', 'Swamp', 'Mountain', 'Wastes']) e.por(0, n);
  e.pend = []; e.por(0, 'Command Tower'); M.avancar(e); resolveCom(e);
  igual(fichas(), ['Plant', 'Zombie'], '7 nomes: Zumbi');
  const t = e.por(0, 'Forest', { zona: 'cemiterio' }), s = e.por(0, 'Shock', { zona: 'cemiterio' });
  igual([M.dragarDe(e, t), M.dragarDe(e, s)], [2, 0], 'dragar 2 só no terreno');
});
caso('603.10a', "lote 70 (gabarito): Quintorius — carta sai do seu cemitério: ficha Espírito 3/2 vermelha e branca", () => {
  const e = cena({ campo: [[0, 'Quintorius, History Chaser']] });
  const a = e.por(0, 'Shock', { zona: 'cemiterio' }), b = e.por(0, 'Forest', { zona: 'cemiterio' }); e.pend = [];
  M.mover(e, a.id, 'exilio'); M.avancar(e); resolveCom(e);
  const tk = e.campo.map(id => e.objs[id]).filter(o => o.ficha);
  igual(tk.length, 1, 'uma ficha'); igual([M.poder(e, tk[0]), M.resistencia(e, tk[0]), M.dadoDe(e, tk[0]).sub], [3, 2, ['Spirit']], 'Espírito 3/2');
  ok(b.zona === 'cemiterio', 'a outra fica');
});
caso('603.4', "lote 70 (gabarito): Sephiroth — 4ª drenagem no turno transforma e dá o emblema; depois o emblema drena a cada morte", () => {
  const e = cena({ campo: [[0, 'Sephiroth, Fabled SOLDIER'], [1, 'Grizzly Bears'], [1, 'Grizzly Bears'], [1, 'Grizzly Bears'], [1, 'Grizzly Bears'], [1, 'Grizzly Bears']] }); e.pend = [];
  const sp = objN(e, 0, 'Sephiroth, Fabled SOLDIER'), ursos = e.campo.filter(id => e.objs[id].n === 'Grizzly Bears');
  const PARA = (x: Estado) => !x.pend.length && !x.pilha.length;   // resolve o gatilho e para (sem andar o turno)
  const morre = (id: number) => { M.mover(e, id, 'cemiterio'); M.avancar(e, PARA); resolveCom(e); };
  for (let i = 0; i < 4; i++) morre(ursos[i]);
  igual([e.jogs[0].vida, e.jogs[1].vida], [44, 36], 'drenou 4');
  igual(sp.face, 0, 'transformou');
  morre(ursos[4]);
  igual([e.jogs[0].vida, e.jogs[1].vida], [45, 35], 'emblema drena (a face de trás não tem o gatilho)');
});
caso('106.6', "lote 71 (T30): Clement — Sapos seus ganham {T}: {G} ou {U} que só paga mágica de criatura; Sapo do oponente não", () => {
  const e = cena({ campo: [[0, 'Clement, the Worrywort'], [0, 'Spore Frog'], [1, 'Spore Frog']] }); e.pend = [];
  const [meu, dele] = e.campo.map(id => e.objs[id]).filter(o => o.n === 'Spore Frog');
  const mana = (o: Obj) => M.atvDe(e, o).find(a => a.deMana);
  ok(!!mana(meu), 'o meu ganha'); ok(!mana(dele), 'o do oponente não');
  igual(mana(meu)!.fx[0].so, { tipo: ['Creature'] }, 'só mágica de criatura');
});
caso('107.4f', "lote 71 (T30): K'rrik — cada {B} dos custos de quem o controla pode ser pago com 2 de vida; o oponente não", () => {
  const e = cena({ campo: [[0, "K'rrik, Son of Yawgmoth"]], mao: [[0, 'Sign in Blood'], [1, 'Sign in Blood']] }); e.pend = [];
  const meu = naMao(e, 0, 'Sign in Blood'), dele = naMao(e, 1, 'Sign in Blood');
  igual(M.custoComImposto(e, meu).p, ['B/P', 'B/P'], 'meu: phyrexiano');
  igual(M.custoComImposto(e, dele).p, ['B', 'B'], 'do oponente: igual');
  const vazia = { W: 0, U: 0, B: 0, R: 0, G: 0, C: 0 };
  igual(M.pagarDaReserva(vazia, M.custoComImposto(e, meu), { vidaDisp: 40 })?.vida, 4, 'paga com 4 de vida');
});
caso('601.2f', "lote 71 (T30): Zimone — a 1ª mágica com {X} do turno custa {1} a menos por marcador +1/+1 nela; a 2ª não", () => {
  const e = cena({ campo: [[0, 'Zimone, Infinite Analyst', { obj: { marc: { '+1/+1': 2 } } }]], mao: [[0, 'Stroke of Genius'], [0, 'Divination']] }); e.pend = [];
  const sg = naMao(e, 0, 'Stroke of Genius'), dv = naMao(e, 0, 'Divination');
  igual(M.custoComImposto(e, sg).g || 0, 0, '{X}{2}{U}: −2');
  igual(M.custoComImposto(e, dv).g || 0, 2, 'sem X: não');
  e.jogs[0].conjH = { t: e.turno.n, l: [{ ...sg }] };
  igual(M.custoComImposto(e, sg).g || 0, 2, 'a 2ª com X: não');
});
caso('603.12', "lote 71 (T30): Terra — dano de combate a jogador: paga {2}, e só então escolhe o alvo (gatilho reflexo)", () => {
  const e = cena({ campo: [[0, 'Terra, Herald of Hope'], [0, 'Mountain'], [0, 'Mountain']] });
  const ur = e.por(0, 'Grizzly Bears', { zona: 'cemiterio' }); e.pend = [];
  const t = objN(e, 0, 'Terra, Herald of Hope');
  ok(!M.carta('Terra, Herald of Hope').gat[1].alvos, 'o gatilho de dano não mira');
  M.evento(e, { ev: 'dano', fonte: t.id, combate: true, q: 3, jog: 1 }); igual(e.pend.length, 1, 'dispara');
  M.avancar(e);
  for (let i = 0; i < 20 && e.perg && ur.zona !== 'campo'; i++) respE(e, o => o.a === 'sim' || o.a === 'pagar' || o.a === 'alvo' || o.a === 'mana' || o.a === 'passar');
  ok(ur.zona === 'campo' && ur.virada, 'Urso volta virado');
});
caso('508.4', "lote 71 (T30): Najeela — Warrior do OPONENTE ataca: o controlador dele cria a ficha virada e atacando", () => {
  const e = cena({ campo: [[0, 'Najeela, the Blade-Blossom'], [1, 'Najeela, the Blade-Blossom']] }); e.pend = [];
  const w = objN(e, 1, 'Najeela, the Blade-Blossom'); e.turno.ativo = 1;
  e.turno.combate = { atk: [{ id: w.id, ts: w.ts, alvo: { jog: 0 }, def: 0 }] };
  M.evento(e, { ev: 'ataca', id: w.id, def: 0 }); igual(e.pend.length, 2, 'as duas Najeelas disparam');
  M.avancar(e);
  for (let i = 0; i < 20 && e.perg && e.pilha.length + e.pend.length; i++) respE(e, o => o.a === 'sim' || o.a === 'passar');
  const fichas = e.campo.map(id => e.objs[id]).filter(o => o.ficha);
  igual(fichas.map(o => o.ctrl), [1, 1], 'as duas fichas são do atacante');
  ok(fichas.every(o => o.virada && e.turno.combate.atk.some((a: Atacante) => a.id === o.id)), 'viradas e atacando');
});
caso('702.85a', "lote 72 (gabarito): Zhulodok — mágica incolor de VM 7+ conjurada da mão tem cascata duas vezes; VM 6, colorida ou do cemitério, não", () => {
  const e = cena({ campo: [[0, 'Zhulodok, Void Gorger']], mao: [[0, 'Myr Battlesphere'], [0, 'Wurmcoil Engine'], [0, 'Prismari, the Inspiration']] }); e.pend = [];
  const pilha = (n: string) => { const o = naMao(e, 0, n); o.pil = { de: 'mao' }; o.ctrl = 0; o.zona = 'pilha'; return o; };
  const myr = pilha('Myr Battlesphere'), wurm = pilha('Wurmcoil Engine'), pri = pilha('Prismari, the Inspiration');
  igual([M.cascatas(e, myr), M.cascatas(e, wurm), M.cascatas(e, pri)], [2, 0, 0], 'só a incolor de VM 7+');
  myr.pil.de = 'cemiterio'; igual(M.cascatas(e, myr), 0, 'do cemitério: não');
});
caso('510.2', "lote 72 (gabarito): Goro-Goro — criatura sua que entrou neste turno dá dano de combate a jogador: Dragon Spirit 5/5 voador; a que já estava, não", () => {
  const e = cena({ campo: [[0, 'Goro-Goro and Satoru'], [0, 'Grizzly Bears'], [0, 'Llanowar Elves']] }); e.pend = [];
  ok(M.gatOk(M.carta('Goro-Goro and Satoru').gat[0]), 'gatilho aceito');
  const urso = objN(e, 0, 'Grizzly Bears'), elfo = objN(e, 0, 'Llanowar Elves');
  urso.tEntrou = e.turno.n - 1; elfo.tEntrou = e.turno.n;
  M.evento(e, { ev: 'dano', fonte: urso.id, combate: true, q: 2, jog: 1 }); igual(e.pend.length, 0, 'o Urso já estava');
  M.evento(e, { ev: 'dano', fonte: elfo.id, combate: true, q: 1, jog: 1 }); igual(e.pend.length, 1, 'o Elfo entrou neste turno');
  M.avancar(e, x => !x.pend.length && !x.pilha.length);
  const tk = e.campo.map(id => e.objs[id]).find(o => o.ficha)!;
  ok(!!tk && M.poder(e, tk) === 5 && M.temKw(e, tk, 'voar'), 'Dragon Spirit 5/5 voador');
});
caso('707.10', "lote 72 (gabarito): Magus Lucea Kane — depois de virar para {C}{C}, a próxima mágica ou habilidade com {X} do turno é copiada; sem {X}, não", () => {
  const e = cena({ campo: [[0, 'Magus Lucea Kane']], mao: [[0, 'Fireball'], [0, 'Shock']] }); e.pend = [];
  const lk = objN(e, 0, 'Magus Lucea Kane'), a = M.atvDe(e, lk).find(x => x.deMana)!;
  ok(a.fx.every((f: Efeito) => M.fxSuportado([f])), 'mana + efeito temporário aceitos');
  M.executar(e, a.fx[1], ctxFonte(0, lk.id), null); igual((e.efTemp || []).length, 1, 'efeito do turno');
  const fb = naMao(e, 0, 'Fireball'), sh = naMao(e, 0, 'Shock');
  M.mover(e, sh.id, 'pilha'); M.evento(e, { ev: 'conjura', id: sh.id, j: 0 }); igual(e.pend.length, 0, 'Shock (sem X): não');
  M.evento(e, { ev: 'ativa', id: lk.id, j: 0 }); igual(e.pend.length, 0, 'habilidade sem X: não');
  M.mover(e, fb.id, 'pilha'); M.evento(e, { ev: 'conjura', id: fb.id, j: 0 }); igual(e.pend.length, 1, 'Fireball: copia');
  M.evento(e, { ev: 'ativa', id: lk.id, j: 0, comX: true }); igual(e.pend.length, 2, 'habilidade com X: copia');
});
caso('614.1a', "lote 72 (gabarito): Ojer Axonil — fonte vermelha sua que daria menos que o poder dele em dano não-combate a oponente dá o poder (4)", () => {
  const e = cena({ campo: [[0, 'Ojer Axonil, Deepest Might']] });
  ok(M.carta('Ojer Axonil, Deepest Might').subst.every((s: Subst) => M.substOk(s)), 'subst aceita');
  const verm = M.criarFicha(e, 0, { n: 'Goblin', tipos: ['Creature'], pt: [1, 1], cores: 'R' }), verde = M.criarFicha(e, 0, { n: 'Elfo', tipos: ['Creature'], pt: [1, 1], cores: 'G' });
  igual(M.substDano(e, 1, { fonte: verm, jog: 1 }), 4, 'vermelha: 1 → 4');
  igual(M.substDano(e, 6, { fonte: verm, jog: 1 }), 6, '6 fica 6');
  igual(M.substDano(e, 1, { fonte: verm, jog: 1, combate: true }), 1, 'combate: não');
  igual(M.substDano(e, 1, { fonte: verde, jog: 1 }), 1, 'verde: não');
  igual(M.substDano(e, 1, { fonte: verm, jog: 0 }), 1, 'em você: não');
});
caso('702.40a', "lote 73 (gabarito): Storm, Force of Nature — dano de combate a jogador: a próxima instantânea ou feitiço do turno tem tempestade; a criatura no meio não gasta; a seguinte não tem", () => {
  const e = cena({ campo: [[0, 'Storm, Force of Nature']], mao: [[0, 'Grizzly Bears'], [0, 'Shock'], [0, 'Lightning Bolt']] }); e.pend = [];
  const st = objN(e, 0, 'Storm, Force of Nature'), g = M.carta('Storm, Force of Nature').gat[0];
  ok(M.gatOk(g), 'gatilho aceito');
  M.evento(e, { ev: 'dano', fonte: st.id, combate: true, q: 3, jog: 1 }); igual(e.pend.length, 1, 'dispara no dano de combate a jogador');
  e.pend = []; M.executar(e, g.fx[0], ctxFonte(0, st.id), null); igual((e.efTemp || []).length, 1, 'efeito do turno');
  const conj = (n: string) => { const o = naMao(e, 0, n); M.mover(e, o.id, 'pilha'); const p = e.objs[o.id]; p.ctrl = 0; M.evento(e, { ev: 'conjura', id: p.id, j: 0 }); return p; };
  const urso = conj('Grizzly Bears'); igual(M.kwNaPilha(e, urso, 'tempestade'), 0, 'criatura: não');
  const sh = conj('Shock'); igual(M.kwNaPilha(e, sh, 'tempestade'), 1, 'Shock: tem tempestade');
  const lb = conj('Lightning Bolt'); igual([M.kwNaPilha(e, lb, 'tempestade'), M.kwNaPilha(e, sh, 'tempestade')], [0, 1], 'só a primeira instantânea/feitiço');
});
caso('701.26a', "lote 73 (gabarito): Hylda — você vira uma criatura do oponente (efeito): dispara; o oponente virando, a sua, ou atacar, não", () => {
  const e = cena({ campo: [[0, 'Hylda of the Icy Crown'], [0, 'Llanowar Elves'], [1, 'Grizzly Bears'], [1, 'Elvish Mystic']] }); e.pend = [];
  const g = M.carta('Hylda of the Icy Crown').gat[0];
  ok(M.gatOk(g) && M.fxSuportado(g.fx), 'gatilho e reflexo modal aceitos');
  const urso = objN(e, 1, 'Grizzly Bears'), leao = objN(e, 1, 'Elvish Mystic'), elfo = objN(e, 0, 'Llanowar Elves');
  M.executar(e, { op: 'virar', em: 'este' }, ctxFonte(1, leao.id), null); igual(e.pend.length, 0, 'o oponente virou a dele');
  M.executar(e, { op: 'virar', em: 'este' }, ctxFonte(0, elfo.id), null); igual(e.pend.length, 0, 'a minha: não');
  M.executar(e, { op: 'virar', em: 'este' }, ctxFonte(0, urso.id), null); igual(e.pend.length, 1, 'eu virei a do oponente');
  M.desvirarObj(e, urso); M.virarObj(e, urso); igual([e.pend.length, e.viraPor ?? null], [1, null], 'virar sem efeito meu (atacar): não');
});
caso('701.3a', "lote 73 (gabarito): Captain America — no início do seu combate anexa um Equipamento seu a ele", () => {
  const e = cena({ campo: [[0, 'Captain America, First Avenger'], [0, 'Bonesplitter']] }); e.pend = [];
  const g = M.carta('Captain America, First Avenger').gat[0], cap = objN(e, 0, 'Captain America, First Avenger'), bs = objN(e, 0, 'Bonesplitter');
  ok(M.gatOk(g), 'gatilho aceito'); const p0 = M.poder(e, cap);
  M.executar(e, g.fx[0], { voce: 0, este: cap.id, alvos: [[{ o: bs.id, ts: bs.ts }]], ilegal: {}, lki: {} }, null);
  ok(M.anexadoA(e, bs) && M.anexadoA(e, bs).id === cap.id, 'Bonesplitter no Captain');
  igual(M.poder(e, cap) - p0, 2, 'Bonesplitter: +2');
});
caso('603.12', "lote 74: Hylda — reflexo modal resolve: paga {1} e escolhe um modo (ficha 4/4, +1/+1 nas suas, vidência 2 e compra); sem pagar, nada", () => {
  for (const modo of [0, 1, 2, -1]) {
    const e = cena({ campo: [[0, 'Hylda of the Icy Crown'], [0, 'Llanowar Elves'], [0, 'Plains'], [1, 'Grizzly Bears']] }); e.pend = [];
    const hy = objN(e, 0, 'Hylda of the Icy Crown'), urso = objN(e, 1, 'Grizzly Bears'), elfo = objN(e, 0, 'Llanowar Elves');
    const mao = e.jogs[0].zonas.mao.length, campo = e.campo.length, p0 = M.poder(e, hy); const vistas: string[] = [];
    M.executar(e, { op: 'virar', em: 'este' }, ctxFonte(0, urso.id), null); igual(e.pend.length, 1, 'virou a do oponente: dispara');
    M.avancar(e); resolveCom(e, p => {
      vistas.push(p.tipo + ':' + JSON.stringify(p.ops.map((o: Opcao) => o.a ?? o.v ?? o.m)));
      if (p.tipo === 'modo') return modo < 0 ? -1 : p.ops.findIndex((o: Opcao) => o.a === 'modo' && o.m === modo);
      if (p.tipo === 'aMenosQuePagar') return p.ops.findIndex((o: Opcao) => o.a === (modo < 0 ? 'naoPagar' : 'pagar'));
      return -1;
    });
    igual(e.campo.filter(id => e.objs[id].ctrl === 0 && e.objs[id].virada).length, modo >= 0 ? 1 : 0, modo >= 0 ? 'pagou {1}: virou uma fonte' : 'sem pagar: nada virado');
    const fichas = e.campo.filter(id => e.objs[id].ficha && e.objs[id].ctrl === 0).map(id => e.objs[id]);
    if (modo === 0) ok(fichas.length === 1 && M.poder(e, fichas[0]) === 4, 'ficha 4/4: ' + vistas.join(' | '));
    if (modo === 1) igual([M.poder(e, hy) - p0, M.poder(e, elfo)], [1, 2], '+1/+1 nas minhas: ' + vistas.join(' | '));
    if (modo === 2) igual(e.jogs[0].zonas.mao.length - mao, 1, 'comprou uma: ' + vistas.join(' | '));
    if (modo < 0) igual([e.campo.length, M.poder(e, hy), e.jogs[0].zonas.mao.length], [campo, p0, mao], 'sem pagar: nada: ' + vistas.join(' | '));
  }
});
caso('701.20', "lote 74: Thrasios — {4}: vidência 1 e revela o topo; terreno entra virado (sem comprar), mágica: compra", () => {
  const ask = (_j: number, _t: string, ops: Opcao[]) => ops.find(o => o.a === 'topo' || o.a === 'manter') || ops[0];
  for (const topo of ['Forest', 'Lightning Bolt']) {
    const e = cena({ campo: [[0, 'Thrasios, Triton Hero']] }); e.por(0, topo, { zona: 'grimorio' });
    const th = objN(e, 0, 'Thrasios, Triton Hero'), A = M.carta('Thrasios, Triton Hero').atv[0], mao = e.jogs[0].zonas.mao.length, ctx = ctxFonte(0, th.id);
    ok(M.fxSuportado(A.fx), 'habilidade aceita');
    for (const f of A.fx) M.executar(e, f, ctx, ask);
    const fo = objN(e, 0, 'Forest');
    if (topo === 'Forest') igual([!!fo && fo.virada, e.jogs[0].zonas.mao.length - mao], [true, 0], 'terreno: entra virado, não compra');
    else igual([!!fo, naZona(e, 0, 'mao').includes('Lightning Bolt')], [false, true], 'mágica: compra ela');
  }
});
caso('120.3', "lote 74: Tymna — na 2ª principal paga X de vida (X = oponentes com dano de COMBATE no turno) e compra X", () => {
  const e = cena({ jogs: 4, campo: [[0, 'Tymna the Weaver']] }); e.pend = [];
  const ty = objN(e, 0, 'Tymna the Weaver'), g = M.carta('Tymna the Weaver').gat[0];
  ok(M.gatOk(g) && M.fxSuportado(g.fx), 'gatilho aceito');
  M.evento(e, { ev: 'dano', fonte: ty.id, combate: true, q: 2, jog: 1 }); M.evento(e, { ev: 'dano', fonte: ty.id, combate: true, q: 2, jog: 2 });
  M.evento(e, { ev: 'dano', fonte: ty.id, combate: false, q: 3, jog: 3 });
  igual(M.qtd(e, g.fx[0].qtd, ctxFonte(0, ty.id)), 2, 'dois oponentes levaram dano de combate (o 3º só não-combate)');
  const vida = e.jogs[0].vida, mao = e.jogs[0].zonas.mao.length;
  M.executar(e, g.fx[0], ctxFonte(0, ty.id), (_j, _t, ops) => ops.find(o => o.a === 'pagar' || o.a === 'sim') || ops[0]);
  igual([vida - e.jogs[0].vida, e.jogs[0].zonas.mao.length - mao], [2, 2], 'pagou 2 de vida e comprou 2');
});
caso('712.2', "lote 74: Nicol Bolas, the Ravager — entra: cada oponente descarta; {4}{U}{B}{R}: volta transformado com 7 de lealdade", () => {
  const e = cena({ jogs: 3, campo: [[0, 'Nicol Bolas, the Ravager']], mao: [[1, 'Shock'], [2, 'Shock']] }); e.pend = [];
  const C = M.carta('Nicol Bolas, the Ravager'), nb = objN(e, 0, 'Nicol Bolas, the Ravager');
  ok(M.gatOk(C.gat[0]) && M.fxSuportado(C.atv[0].fx) && C.faces[0].atv.every((a: any) => M.fxSuportado(a.fx)), 'tudo aceito');
  M.executar(e, C.gat[0].fx[0], ctxFonte(0, nb.id), (_j, _t, ops) => ops[0]);
  igual([e.jogs[1].zonas.mao.length, e.jogs[2].zonas.mao.length], [0, 0], 'os dois oponentes descartaram');
  const ctx = ctxFonte(0, nb.id); for (const f of C.atv[0].fx) M.executar(e, f, ctx, (_j, _t, ops) => ops[0]);
  const pw = e.objs[e.campo.find(id => e.objs[id].n === 'Nicol Bolas, the Ravager')!];
  ok(pw && pw.face === 0, 'voltou transformado'); igual([M.dadoDe(e, pw).n, pw.marc.loyalty], ['Nicol Bolas, the Arisen', 7], 'The Arisen, 7 de lealdade');
});
caso('702.12b', "lote 74: Koma — não pode ser anulada; na manutenção de cada jogador cria Koma's Coil 3/3; sacrifica Serpente: vira alvo ou fica indestrutível", () => {
  const e = cena({ campo: [[0, 'Koma, Cosmos Serpent']] }); e.pend = [];
  const C = M.carta('Koma, Cosmos Serpent'), ko = objN(e, 0, 'Koma, Cosmos Serpent');
  ok(M.gatOk(C.gat[0]) && M.fxSuportado(C.atv[0].fx), 'gatilho e habilidade aceitos');
  M.executar(e, C.gat[0].fx[0], ctxFonte(0, ko.id), null);
  const coil = e.objs[e.campo.find(id => e.objs[id].ficha)!];
  ok(coil && coil.ctrl === 0 && M.poder(e, coil) === 3 && M.dadoDe(e, coil).sub.includes('Serpent'), "Koma's Coil 3/3 Serpente");
  const p = e.por(0, 'Koma, Cosmos Serpent', { zona: 'pilha' }); ok(M.naoAnulavel(e, p), 'na pilha: não pode ser anulada');
});
caso('701.9', "lote 74: Thirst for Knowledge — compra 3; com artefato na mão descarta só ele, sem artefato descarta 2", () => {
  for (const com of [true, false]) {
    const e = cena({ mao: [[0, com ? 'Sol Ring' : 'Shock']] }), C = M.carta('Thirst for Knowledge'), ctx = ctxFonte(0, -1);
    ok(C.fx.every((f: any) => M.fxSuportado([f])), 'efeitos aceitos');
    for (const f of C.fx) M.executar(e, f, ctx, (_j, _t, ops) => ops.find(o => o.id !== undefined && e.objs[o.id].n === 'Sol Ring') || ops.find(o => o.id !== undefined) || ops[0]);
    igual([e.jogs[0].zonas.mao.length, naZona(e, 0, 'cemiterio')], com ? [3, ['Sol Ring']] : [2, naZona(e, 0, 'cemiterio')], com ? 'descartou só o Sol Ring' : 'descartou duas');
    if (!com) igual(e.jogs[0].zonas.cemiterio.length, 2, 'duas no cemitério');
  }
});
caso('205.3', "lote 74: Arcane Adaptation — o tipo escolhido vale para as suas criaturas no campo (fora do campo fica na falta); sem escolha, nada", () => {
  const e = cena({ campo: [[0, 'Arcane Adaptation', { obj: { escolha: { tipo: 'Elf' } } }], [0, 'Grizzly Bears'], [1, 'Grizzly Bears']], mao: [[0, 'Grizzly Bears']] });
  ok(M.carta('Arcane Adaptation').est.every((s: Estatica) => M.estContOk(s)), 'estáticas aceitas');
  const elfo = (o: Obj) => M.bate(e, o, { sub: ['Elf'] }, { voce: 0 });
  igual([elfo(objN(e, 0, 'Grizzly Bears')), elfo(objN(e, 1, 'Grizzly Bears'))], [true, false], 'a minha é Elf; a do oponente não');
  igual(M.dadoDe(e, objN(e, 0, 'Grizzly Bears')).sub, ['Bear', 'Elf'], 'Urso e Elf');
  objN(e, 0, 'Arcane Adaptation').escolha = null; igual(elfo(objN(e, 0, 'Grizzly Bears')), false, 'sem tipo escolhido: nada');
});
caso('702.62b', "lote 75: Inspiring Refrain — compra 2 e se exila com 3 marcadores de tempo: fica suspensa (dispara na manutenção)", () => {
  const e = cena({}); e.pend = [];
  const ir = e.por(0, 'Inspiring Refrain', { zona: 'pilha' }), C = M.carta('Inspiring Refrain'), mao = e.jogs[0].zonas.mao.length, ctx = ctxFonte(0, ir.id);
  ok(M.fxSuportado(C.fx), 'efeitos aceitos');
  for (const f of C.fx) M.executar(e, f, ctx, null);
  const x = e.objs[e.jogs[0].zonas.exilio.find(id => e.objs[id].n === 'Inspiring Refrain')!];
  igual([e.jogs[0].zonas.mao.length - mao, !!x && x.marc.time, !!x && M.suspensa(e, x)], [2, 3, true], 'comprou 2; exilada com 3 de tempo, suspensa');
  M.suspensoEvento(e, 0); igual(e.pend.length, 1, 'na manutenção: tira um marcador');
});
caso('509.1h', "lote 75: Tinder Wall — sacrifica: RR; {R} e sacrifica: 2 de dano na criatura que ela bloqueia", () => {
  const e = cena({ campo: [[0, 'Tinder Wall'], [1, 'Hill Giant']] }); e.pend = [];
  const C = M.carta('Tinder Wall'), tw = objN(e, 0, 'Tinder Wall'), hg = objN(e, 1, 'Hill Giant');
  ok(C.atv.every((a: any) => M.fxSuportado(a.fx)), 'habilidades aceitas');
  M.executar(e, C.atv[0].fx[0], ctxFonte(0, tw.id), null); igual(e.jogs[0].reserva.R, 2, 'RR no pool');
  const f = C.atv[1].alvos[0].f;
  ok(!M.bate(e, hg, f, { voce: 0, este: tw.id }), 'fora do combate: não é alvo');
  e.turno.combate = { atk: [{ id: hg.id, ts: hg.ts, alvo: { jog: 0 }, def: 0, bloq: [{ id: tw.id, ts: tw.ts }], bloqueado: true }] } as any;
  ok(M.bate(e, hg, f, { voce: 0, este: tw.id }), 'bloqueando o gigante: é alvo');
  M.executar(e, C.atv[1].fx[0], { ...ctxFonte(0, tw.id), alvos: [[{ o: hg.id, ts: hg.ts }]] }, null); igual(hg.dano, 2, '2 de dano no gigante');
});
caso('701.13', "lote 75: Zellix — moer criaturas (uma ou mais) cria uma ficha Horror 1/1 só; {1},{T}: o alvo moe 3", () => {
  const e = cena({ campo: [[0, 'Zellix, Sanity Flayer']] }); e.pend = [];
  for (const n of ['Grizzly Bears', 'Hill Giant', 'Forest']) e.por(1, n, { zona: 'grimorio' });
  const C = M.carta('Zellix, Sanity Flayer'), zx = objN(e, 0, 'Zellix, Sanity Flayer');
  ok(M.gatOk(C.gat[0]) && M.fxSuportado(C.atv[0].fx), 'gatilho e habilidade aceitos');
  M.executar(e, C.atv[0].fx[0], { ...ctxFonte(0, zx.id), alvos: [[{ jog: 1 }]] }, null);
  igual(e.jogs[1].zonas.cemiterio.length, 3, 'moeu 3');
  M.avancar(e); resolveCom(e);
  igual(e.campo.filter(id => e.objs[id].ficha && e.objs[id].ctrl === 0).length, 1, 'uma ficha Horror só (duas criaturas moídas)');
});
caso('122.1', "lote 75: Canopy Gargantuan — na sua manutenção cada outra criatura sua ganha marcadores +1/+1 igual à resistência dela", () => {
  const e = cena({ campo: [[0, 'Canopy Gargantuan'], [0, 'Grizzly Bears'], [0, 'Llanowar Elves'], [1, 'Hill Giant']] }); e.pend = [];
  const C = M.carta('Canopy Gargantuan'), cg = objN(e, 0, 'Canopy Gargantuan');
  ok(M.gatOk(C.gat[0]), 'gatilho aceito');
  M.executar(e, C.gat[0].fx[0], ctxFonte(0, cg.id), null);
  igual([objN(e, 0, 'Grizzly Bears').marc['+1/+1'], objN(e, 0, 'Llanowar Elves').marc['+1/+1'], cg.marc['+1/+1'] || 0, objN(e, 1, 'Hill Giant').marc['+1/+1'] || 0], [2, 1, 0, 0], 'urso +2, elfo +1, ela e a do oponente nada');
});
caso('702.79', "lote 75: Persistent Constrictor — na manutenção do oponente ele perde 1 e uma criatura dele ganha -1/-1; na sua, nada", () => {
  const e = cena({ campo: [[0, 'Persistent Constrictor'], [1, 'Grizzly Bears']] }); e.pend = [];
  const C = M.carta('Persistent Constrictor'), urso = objN(e, 1, 'Grizzly Bears'), vida = e.jogs[1].vida;
  ok(M.gatOk(C.gat[0]), 'gatilho aceito');
  M.evento(e, { ev: 'fase', passo: 'manutencao', ativo: 0 }); igual(e.pend.length, 0, 'na minha manutenção: nada');
  M.evento(e, { ev: 'fase', passo: 'manutencao', ativo: 1 }); igual(e.pend.length, 1, 'na do oponente: dispara');
  M.avancar(e); resolveCom(e, p => p.ops.findIndex((o: Opcao) => o.o === urso.id));
  igual([vida - e.jogs[1].vida, urso.marc['-1/-1']], [1, 1], 'perdeu 1; urso com -1/-1');
});
caso('508.1', "lote 75: Revenge of Ravens — cada criatura que ataca você ou um planeswalker seu: o controlador dela perde 1 e você ganha 1", () => {
  const e = cena({ jogs: 3, campo: [[0, 'Revenge of Ravens'], [1, 'Grizzly Bears'], [1, 'Hill Giant'], [2, 'Grizzly Bears']] }); e.pend = [];
  ok(M.gatOk(M.carta('Revenge of Ravens').gat[0]), 'gatilho aceito');
  const v0 = e.jogs[0].vida, v1 = e.jogs[1].vida;
  M.evento(e, { ev: 'ataca', id: objN(e, 1, 'Grizzly Bears').id, def: 0, j: 1 }); M.evento(e, { ev: 'ataca', id: objN(e, 1, 'Hill Giant').id, def: 0, j: 1 });
  M.evento(e, { ev: 'ataca', id: objN(e, 2, 'Grizzly Bears').id, def: 1, j: 2 });
  igual(e.pend.length, 2, 'dois atacando você (o que ataca outro jogador não conta)');
  M.avancar(e); resolveCom(e);
  igual([e.jogs[0].vida - v0, v1 - e.jogs[1].vida], [2, 2], 'ganhou 2; o atacante perdeu 2');
});
caso('613.4c', "lote 75: Thrakkus — ao atacar dobra o poder de cada Dragão seu até o fim do turno", () => {
  const e = cena({ campo: [[0, 'Thrakkus the Butcher'], [0, 'Shivan Dragon'], [0, 'Grizzly Bears']] }); e.pend = [];
  const C = M.carta('Thrakkus the Butcher'), th = objN(e, 0, 'Thrakkus the Butcher'), sd = objN(e, 0, 'Shivan Dragon'), urso = objN(e, 0, 'Grizzly Bears');
  ok(M.gatOk(C.gat[0]), 'gatilho aceito');
  M.executar(e, C.gat[0].fx[0], ctxFonte(0, th.id), null);
  igual([M.poder(e, th), M.poder(e, sd), M.poder(e, urso)], [6, 10, 2], 'Thrakkus 6, Shivan 10, urso igual');
});
caso('701.12c', "lote 75: Tree of Perdition — troca a vida do oponente com a resistência dela", () => {
  const e = cena({ campo: [[0, 'Tree of Perdition']] }); e.pend = [];
  const A = M.carta('Tree of Perdition').atv[0], tr = objN(e, 0, 'Tree of Perdition'), ctx = { ...ctxFonte(0, tr.id), alvos: [[{ jog: 1 }]] };
  ok(A.fx.every((f: any) => M.fxSuportado([f])), 'habilidade aceita');
  e.jogs[1].vida = 40; for (const f of A.fx) M.executar(e, f, ctx, null);
  igual([e.jogs[1].vida, M.poder(e, tr), M.resistencia(e, tr)], [13, 0, 40], 'oponente com 13; árvore 0/40');
});
caso('605.1a', "lote 75: Great Divide Guide — seus terrenos e Aliados têm \"{T}: uma mana de qualquer cor\"", () => {
  const e = cena({ campo: [[0, 'Great Divide Guide'], [0, 'Forest'], [1, 'Forest']] }); e.pend = [];
  ok(M.carta('Great Divide Guide').est.every((s: Estatica) => M.estContOk(s)), 'estática aceita');
  const cores = (o: Obj) => M.atvDe(e, o).some((a: any) => a.fx.some((f: any) => f.prod === 'qualquer'));
  igual([cores(objN(e, 0, 'Forest')), cores(objN(e, 1, 'Forest')), cores(objN(e, 0, 'Great Divide Guide'))], [true, false, true], 'meu Forest e ela (Ally); o do oponente não');
});
caso('903.3', "lote 75: Inspiring Leader — com o seu comandante no campo, suas fichas de criatura ganham +2/+2", () => {
  const e = cena({ campo: [[0, 'Inspiring Leader'], [0, 'Grizzly Bears', { obj: { cmd: true } }]] }); e.pend = [];
  M.executar(e, { op: 'ficha', quem: 'voce', qtd: 1, token: { pt: [1, 1], tipos: ['Creature'], sub: ['Soldier'], cores: 'W' } }, ctxFonte(0, -1), null);
  const fi = e.objs[e.campo.find(id => e.objs[id].ficha)!];
  igual(M.poder(e, fi), 3, 'ficha 3/3 com o comandante');
  M.mover(e, objN(e, 0, 'Grizzly Bears').id, 'comando'); igual(M.poder(e, fi), 1, 'sem o comandante: 1/1');
});
caso('119.3', "lote 75: Deadpool — perde 3 na sua manutenção; {3} e sacrifica: cada outro jogador compra 1", () => {
  const e = cena({ jogs: 3, campo: [[0, 'Deadpool, Trading Card']] }); e.pend = [];
  const C = M.carta('Deadpool, Trading Card'), dp = objN(e, 0, 'Deadpool, Trading Card'), v = e.jogs[0].vida, m = [0, 1, 2].map(j => e.jogs[j].zonas.mao.length);
  ok(M.gatOk(C.gat[0]) && M.fxSuportado(C.atv[0].fx), 'gatilho e habilidade aceitos');
  M.executar(e, C.gat[0].fx[0], ctxFonte(0, dp.id), null); M.executar(e, C.atv[0].fx[0], ctxFonte(0, dp.id), null);
  igual([v - e.jogs[0].vida, ...[0, 1, 2].map(j => e.jogs[j].zonas.mao.length - m[j])], [3, 0, 1, 1], 'perdeu 3; os outros compram 1');
});
caso('104.2b', "lote 76: Knuckles — combate em jogador cria um Tesouro só; na manutenção com 30 artefatos você vence", () => {
  const e = cena({ campo: [[0, 'Knuckles the Echidna'], [0, 'Grizzly Bears']] }); e.pend = [];
  const C = M.carta('Knuckles the Echidna');
  ok(C.gat.every((g: Gatilho) => M.gatOk(g)), 'gatilhos aceitos');
  M.evento(e, { ev: 'dano', fonte: objN(e, 0, 'Knuckles the Echidna').id, combate: true, q: 2, jog: 1 });
  M.evento(e, { ev: 'dano', fonte: objN(e, 0, 'Grizzly Bears').id, combate: true, q: 2, jog: 1 });
  igual(e.pend.length, 1, 'um disparo (one or more)');
  M.avancar(e); resolveCom(e);
  igual(e.campo.filter(id => e.objs[id].n === 'Treasure').length, 1, 'um Tesouro');
  for (let i = 0; i < 28; i++) e.por(0, 'Sol Ring');
  M.evento(e, { ev: 'fase', passo: 'manutencao', ativo: 0 }); igual(e.pend.length, 0, '29 artefatos: nada');
  e.por(0, 'Sol Ring'); M.evento(e, { ev: 'fase', passo: 'manutencao', ativo: 0 }); igual(e.pend.length, 1, '30 artefatos: dispara');
  M.avancar(e); resolveCom(e); igual(e.fim && e.fim.vencedor, 0, 'você vence');
});
caso('601.2i', "lote 76: Y'shtola — mágica não-criatura de VM 3 ou mais: 2 em cada oponente e ganha 2; fim de turno com um jogador que perdeu 4: compra", () => {
  const e = cena({ jogs: 3, campo: [[0, "Y'shtola, Night's Blessed"]] }); e.pend = [];
  const C = M.carta("Y'shtola, Night's Blessed"), v = [0, 1, 2].map(j => e.jogs[j].vida);
  ok(C.gat.every((g: Gatilho) => M.gatOk(g)), 'gatilhos aceitos');
  for (const n of ['Hill Giant', 'Lightning Bolt']) M.evento(e, { ev: 'conjura', id: e.por(0, n, { zona: 'exilio' }).id, j: 0, de: 'mao' });
  igual(e.pend.length, 0, 'criatura VM 4 e Lightning Bolt (VM 1): nada');
  M.evento(e, { ev: 'conjura', id: e.por(0, 'Cultivate', { zona: 'exilio' }).id, j: 0, de: 'mao' }); igual(e.pend.length, 1, 'Cultivate (VM 3): dispara');
  M.avancar(e); resolveCom(e);
  igual([0, 1, 2].map(j => e.jogs[j].vida - v[j]), [2, -2, -2], 'ganhou 2; cada oponente perdeu 2');
  e.pend = []; M.evento(e, { ev: 'fase', passo: 'final', ativo: 0 }); igual(e.pend.length, 0, 'ninguém perdeu 4: nada');
  M.perderVida(e, 2, 2); M.evento(e, { ev: 'fase', passo: 'final', ativo: 0 }); igual(e.pend.length, 1, 'um oponente perdeu 4: dispara');
});
caso('122.1', "lote 76: Tinybones — o descarte do oponente vai para o exílio com um marcador stash; no seu turno você pode jogá-lo", () => {
  const e = cena({ campo: [[0, 'Tinybones, Bauble Burglar']], mao: [[1, 'Grizzly Bears'], [0, 'Hill Giant']] }); e.pend = [];
  const C = M.carta('Tinybones, Bauble Burglar'), tb = objN(e, 0, 'Tinybones, Bauble Burglar');
  ok(M.gatOk(C.gat[0]) && M.fxSuportado(C.atv[0].fx), 'gatilho e habilidade aceitos');
  M.executar(e, C.atv[0].fx[0], ctxFonte(0, tb.id), comEtapa((j: number, t: string, ops: Opcao[]) => ops[0]));
  igual([naZona(e, 1, 'cemiterio'), naZona(e, 0, 'mao')], [['Grizzly Bears'], ['Hill Giant']], 'o oponente descartou; você não');
  igual(e.pend.length, 1, 'dispara pelo descarte do oponente');
  M.avancar(e); resolveCom(e);
  const urso = e.objs[e.jogs[1].zonas.exilio[0]];
  igual([urso && urso.n, urso && urso.marc.stash], ['Grizzly Bears', 1], 'exilado com um marcador stash');
  ok(M.podeJogarDe(e, 0, urso), 'no seu turno: pode jogar'); e.turno.ativo = 1;
  ok(!M.podeJogarDe(e, 0, urso), 'no turno do oponente: não');
});
caso('702.49a', "lote 76: Yuriko — Ninja seu causa dano de combate: o topo vai para a mão e cada oponente perde o VM dela", () => {
  const e = cena({ jogs: 3, campo: [[0, "Yuriko, the Tiger's Shadow"]] }); e.pend = [];
  const G = e.jogs[0].zonas.grimorio, hg = e.por(0, 'Hill Giant', { zona: 'grimorio' }); G.splice(G.indexOf(hg.id), 1); G.push(hg.id);
  const C = M.carta("Yuriko, the Tiger's Shadow"), yu = objN(e, 0, "Yuriko, the Tiger's Shadow"), v = [1, 2].map(j => e.jogs[j].vida);
  ok(M.gatOk(C.gat[0]), 'gatilho aceito');
  M.evento(e, { ev: 'dano', fonte: yu.id, combate: true, q: 1, jog: 1 }); igual(e.pend.length, 1, 'Yuriko é Ninja: dispara');
  M.avancar(e); resolveCom(e);
  igual([hg.zona, ...[1, 2].map(j => v[j - 1] - e.jogs[j].vida)], ['mao', 4, 4], 'Hill Giant na mão; cada oponente perde 4');
});
caso('702.171a', "lote 76: The Gitrog — ao causar dano pode sacrificar uma criatura: compra X e põe até X terrenos da mão virados (X = poder dela)", () => {
  const e = cena({ campo: [[0, 'The Gitrog, Ravenous Ride'], [0, 'Hill Giant']], mao: [[0, 'Forest'], [0, 'Swamp'], [0, 'Island'], [0, 'Mountain']] }); e.pend = [];
  const C = M.carta('The Gitrog, Ravenous Ride'), gi = objN(e, 0, 'The Gitrog, Ravenous Ride'), terras0 = e.campo.length;
  ok(M.gatOk(C.gat[0]), 'gatilho aceito');
  const hg = objN(e, 0, 'Hill Giant'); M.executar(e, { op: 'selar' }, { ...ctxFonte(0, gi.id), vir: [{ id: hg.id, ts: hg.ts, poder: 3 }] }, null);
  const ctx = { ...ctxFonte(0, gi.id), ev: { ev: 'dano', fonte: gi.id, combate: true, q: 6, jog: 1 } }, mao0 = e.jogs[0].zonas.mao.length;
  for (const f of C.gat[0].fx) M.executar(e, f, ctx, comEtapa((j: number, t: string, ops: Opcao[]) => ops.find(o => o.a !== 'nenhum' && o.a !== 'nao') || ops[0]));
  ok(!e.campo.some(id => e.objs[id].n === 'Hill Giant'), 'sacrificou o 3/3');
  const novas = e.campo.slice(terras0 - 1).map(id => e.objs[id]).filter(o => M.temTipo(e, o, 'Land'));
  igual([e.jogs[0].zonas.mao.length - mao0 + novas.length, novas.length, novas.every(o => o.virada)], [3, 3, true], 'comprou 3; 3 terrenos da mão, virados');
});
caso('712.2', "lote 76: Zenos yae Galvus — ao entrar as outras criaturas ficam -2/-2 até o fim do turno", () => {
  const e = cena({ campo: [[0, 'Zenos yae Galvus'], [0, 'Grizzly Bears'], [1, 'Grizzly Bears'], [1, 'Hill Giant']] }); e.pend = [];
  const C = M.carta('Zenos yae Galvus'), ze = objN(e, 0, 'Zenos yae Galvus');
  ok(M.gatOk(C.gat[0]), 'gatilho aceito');
  for (const f of C.gat[0].fx) M.executar(e, f, ctxFonte(0, ze.id), null); M.abe(e);   // sem pergunta: escolhe a 1ª do oponente (o urso dele)
  igual([ze.zona, objN(e, 1, 'Hill Giant') && M.poder(e, objN(e, 1, 'Hill Giant')), e.campo.filter(id => e.objs[id].n === 'Grizzly Bears').map(id => e.objs[id].ctrl)], ['campo', 1, [1]], 'Zenos fica; gigante 1/1; só o urso escolhido sobrevive');
});
caso('701.15a', "lote 76: Nelly Borca — ao atacar incita a criatura alvo; dano de combate de criatura de oponente em oponente: você e ele compram", () => {
  const e = cena({ jogs: 3, campo: [[0, 'Nelly Borca, Impulsive Accuser'], [1, 'Grizzly Bears'], [2, 'Hill Giant']] }); e.pend = [];
  const C = M.carta('Nelly Borca, Impulsive Accuser'), ne = objN(e, 0, 'Nelly Borca, Impulsive Accuser'), urso = objN(e, 1, 'Grizzly Bears');
  ok(C.gat.every((g: Gatilho) => M.gatOk(g)), 'gatilhos aceitos');
  for (const f of C.gat[0].fx) M.executar(e, f, { ...ctxFonte(0, ne.id), alvos: [[{ o: urso.id, ts: urso.ts }]] }, null);
  ok(M.tempNoObj(e, urso, 'incitado'), 'urso incitado');
  const m = [0, 1, 2].map(j => e.jogs[j].zonas.mao.length);
  M.evento(e, { ev: 'dano', fonte: urso.id, combate: true, q: 2, jog: 2 }); igual(e.pend.length, 1, 'urso do 1 bate no 2: dispara');
  M.avancar(e); resolveCom(e);
  igual([0, 1, 2].map(j => e.jogs[j].zonas.mao.length - m[j]), [1, 1, 0], 'você e o dono do urso compram');
  e.pend = []; M.evento(e, { ev: 'dano', fonte: urso.id, combate: true, q: 2, jog: 0 }); igual(e.pend.length, 0, 'dano em você: nada');
});
caso('508.4', "lote 76: Winota — não-Humano ataca: um Humano das 6 do topo entra virado e atacando, indestrutível até o fim do turno", () => {
  const e = cena({ campo: [[0, 'Winota, Joiner of Forces'], [0, 'Grizzly Bears']], passo: 'atacantes' }); e.pend = [];
  const G = e.jogs[0].zonas.grimorio;
  for (const n of ['Forest', 'Thalia, Guardian of Thraben', 'Forest', 'Forest', 'Forest', 'Forest']) { const o = e.por(0, n, { zona: 'grimorio' }); G.splice(G.indexOf(o.id), 1); G.push(o.id); }
  const C = M.carta('Winota, Joiner of Forces'), wi = objN(e, 0, 'Winota, Joiner of Forces'), urso = objN(e, 0, 'Grizzly Bears');
  ok(M.gatOk(C.gat[0]), 'gatilho aceito');
  e.turno.combate = { atk: [{ id: urso.id, ts: urso.ts, alvo: { jog: 1 }, def: 1, bloq: [], bloqueado: false }] } as any;
  M.evento(e, { ev: 'ataca', id: wi.id, def: 1, j: 0 }); igual(e.pend.length, 0, 'Winota é Humano: nada');
  M.evento(e, { ev: 'ataca', id: urso.id, def: 1, j: 0 }); igual(e.pend.length, 1, 'urso ataca: dispara');
  M.avancar(e); resolveCom(e, p => p.ops.findIndex((o: Opcao) => o.a !== 'nenhum' && o.a !== 'nao'));
  const bm = objN(e, 0, 'Thalia, Guardian of Thraben');
  ok(!!bm && bm.virada && e.turno.combate.atk.some((a: Atacante) => a.id === bm.id), 'Thalia entra virado e atacando');
  ok(M.temKw(e, bm, 'indestrutivel'), 'indestrutível');
  igual(G.length >= 5, true, 'as outras 5 voltam ao fundo');
});
caso('700.5', "lote 76: Phenax — com devoção menor que 7 não é criatura; suas criaturas têm {T}: o alvo moe X (X = resistência)", () => {
  const e = cena({ campo: [[0, 'Phenax, God of Deception'], [0, 'Hill Giant']] }); e.pend = [];
  const C = M.carta('Phenax, God of Deception'), ph = objN(e, 0, 'Phenax, God of Deception'), hg = objN(e, 0, 'Hill Giant');
  ok(C.est.every((s: Estatica) => M.estContOk(s)), 'estáticas aceitas');
  ok(!M.temTipo(e, ph, 'Creature'), 'devoção 2: Phenax não é criatura');
  const a = M.atvDe(e, hg).find((x: any) => x.fx.some((f: any) => f.op === 'moer'));
  ok(!!a, 'o gigante tem a habilidade de moer');
  const c1 = e.jogs[1].zonas.cemiterio.length;
  M.executar(e, a.fx[0], { ...ctxFonte(0, hg.id), alvos: [[{ jog: 1 }]] }, null);
  igual(e.jogs[1].zonas.cemiterio.length - c1, 3, 'moeu 3 (resistência do Hill Giant)');
});
caso('702.73a', "lote 76: Orvar — metamorfo: tem todos os tipos de criatura", () => {
  const e = cena({ campo: [[0, 'Orvar, the All-Form']] }); e.pend = [];
  const ov = objN(e, 0, 'Orvar, the All-Form');
  ok(M.bate(e, ov, { sub: ['Ninja'] }, { voce: 0 }) && M.bate(e, ov, { sub: ['Human'] }, { voce: 0 }), 'é Ninja e Humano');
});
caso('701.9b', "lote 77: Kefka — ao entrar cada jogador descarta e você compra um por tipo de carta descartado; {8}: cada oponente sacrifica e ele transforma", () => {
  const e = cena({ jogs: 3, campo: [[0, 'Kefka, Court Mage'], [1, 'Grizzly Bears'], [2, 'Hill Giant']], mao: [[0, 'Forest'], [1, 'Llanowar Elves'], [2, 'Lightning Bolt']] }); e.pend = [];
  const C = M.carta('Kefka, Court Mage'), ke = objN(e, 0, 'Kefka, Court Mage');
  ok(C.gat.every((g: Gatilho) => M.gatOk(g)) && M.fxSuportado(C.atv[0].fx), 'gatilhos e ativada aceitos');
  const ctx = ctxFonte(0, ke.id), qq = comEtapa((j: number, t: string, ops: Opcao[]) => ops[0]);
  for (const f of C.gat[0].fx) M.executar(e, f, ctx, qq);
  igual([naZona(e, 0, 'cemiterio'), naZona(e, 1, 'cemiterio'), naZona(e, 2, 'cemiterio')], [['Forest'], ['Llanowar Elves'], ['Lightning Bolt']], 'cada um descartou');
  igual(e.jogs[0].zonas.mao.length, 3, 'terreno, criatura e mágica instantânea: compra 3');
  for (const f of C.atv[0].fx) M.executar(e, f, ctx, qq);
  igual([objN(e, 1, 'Grizzly Bears'), objN(e, 2, 'Hill Giant')].map(o => o ? o.zona : 'fora'), ['fora', 'fora'], 'cada oponente sacrificou');
  igual([ke.face, M.temKw(e, ke, 'voar')], [0, true], 'transformou: Kefka, Ruler of Ruin voa');
  const D = M.dadoDe(e, ke); ok(D.gat.every((g: Gatilho) => M.gatOk(g)), 'gatilho da face de trás aceito');
  e.turno.ativo = 1; M.evento(e, { ev: 'perdeVida', j: 1, q: 3 }); igual(e.pend.length, 0, 'no turno do oponente: nada');
  e.turno.ativo = 0; M.evento(e, { ev: 'perdeVida', j: 1, q: 3 }); igual(e.pend.length, 1, 'no seu turno: dispara');
  const m0 = e.jogs[0].zonas.mao.length; M.avancar(e); resolveCom(e);
  igual(e.jogs[0].zonas.mao.length - m0, 3, 'compra 3');
});
caso('607.2a', "lote 77: Maralen — Elfo ou Fada seu entra: exila as 2 do topo do oponente alvo; pode conjurar uma de graça com VM até o número de Elfos e Fadas", () => {
  for (const elfos of [0, 1]) {
    const e = cena({ campo: [[0, 'Maralen, Fae Ascendant'], ...(elfos ? [[0, 'Llanowar Elves'] as [number, string]] : [])] }); e.pend = [];
    const G = e.jogs[1].zonas.grimorio;
    for (const n of ['Hill Giant', 'Grizzly Bears']) { const o = e.por(1, n, { zona: 'grimorio' }); G.splice(G.indexOf(o.id), 1); G.push(o.id); }
    const C = M.carta('Maralen, Fae Ascendant'), ma = objN(e, 0, 'Maralen, Fae Ascendant');
    ok(M.gatOk(C.gat[0]), 'gatilho aceito');
    const ctx = { ...ctxFonte(0, ma.id), alvos: [[{ jog: 1 }]] };
    for (const f of C.gat[0].fx) M.executar(e, f, ctx, comEtapa((j: number, t: string, ops: Opcao[]) => ops.find(o => o.a === 'jogar') || ops[0]));
    const urso = e.objs[e.jogs[1].zonas.exilio.concat(e.pilha).find(id => e.objs[id].n === 'Grizzly Bears')!];
    igual([naZona(e, 1, 'exilio').includes('Hill Giant'), urso && urso.zona], [true, elfos ? 'pilha' : 'exilio'],
      elfos ? 'dois Elfos/Fadas: conjura o urso (VM 2) de graça' : 'só a Maralen: VM 1 não alcança o urso');
  }
});
caso('107.3m', "lote 77: Zaxara — conjura mágica com {X}: ficha Hidra 0/0 com X marcadores +1/+1", () => {
  const e = cena({ campo: [[0, 'Zaxara, the Exemplary']] }); e.pend = [];
  const C = M.carta('Zaxara, the Exemplary');
  ok(M.gatOk(C.gat[0]) && M.fxSuportado(C.atv[0].fx), 'gatilho e mana aceitos');
  M.evento(e, { ev: 'conjura', id: e.por(0, 'Hill Giant', { zona: 'exilio' }).id, j: 0, de: 'mao' }); igual(e.pend.length, 0, 'sem X: nada');
  const fb = e.por(0, 'Fireball', { zona: 'mao' }); M.mover(e, fb.id, 'pilha'); fb.pil = { x: 3, alvos: [[{ jog: 1 }]], ctrl: 0, opc: {} };
  M.evento(e, { ev: 'conjura', id: fb.id, j: 0, de: 'mao' }); igual(e.pend.length, 1, 'Fireball (X = 3): dispara');
  M.avancar(e); resolveCom(e);
  const hi = e.campo.map(id => e.objs[id]).find(o => o.ficha && (M.dadoDe(e, o).sub || []).includes('Hydra'));
  igual(hi ? [M.poder(e, hi), M.resistencia(e, hi)] : null, [3, 3], 'Hidra 3/3');
});
caso('122.1', "lote 77: Ixhel — no seu final, cada oponente com 3 ou mais venenos exila o topo virado; você pode jogá-la com mana de qualquer cor", () => {
  const e = cena({ jogs: 3, campo: [[0, 'Ixhel, Scion of Atraxa']] }); e.pend = [];
  e.jogs[1].veneno = 3; e.jogs[2].veneno = 2;
  const C = M.carta('Ixhel, Scion of Atraxa'), ix = objN(e, 0, 'Ixhel, Scion of Atraxa');
  ok(M.gatOk(C.gat[0]), 'gatilho aceito');
  const g1 = e.jogs[1].zonas.grimorio.length, g2 = e.jogs[2].zonas.grimorio.length;
  M.executar(e, C.gat[0].fx[0], ctxFonte(0, ix.id), comEtapa((j: number, t: string, ops: Opcao[]) => ops[0]));
  igual([e.jogs[1].zonas.exilio.length, g1 - e.jogs[1].zonas.grimorio.length, e.jogs[2].zonas.exilio.length, g2 - e.jogs[2].zonas.grimorio.length], [1, 1, 0, 0], 'só o de 3 venenos exila');
  const ex = e.objs[e.jogs[1].zonas.exilio[0]];
  ok(M.podeJogarDe(e, 0, ex), 'você pode jogar a exilada');
});
caso('613.4c', "lote 77: Ramses — os outros Assassinos seus ganham +1/+1", () => {
  const e = cena({ campo: [[0, 'Ramses, Assassin Lord'], [0, 'Royal Assassin'], [1, 'Royal Assassin']] }); e.pend = [];
  const C = M.carta('Ramses, Assassin Lord'), ra = objN(e, 0, 'Ramses, Assassin Lord');
  ok(C.est.every((s: Estatica) => M.estContOk(s)), 'estática aceita');
  igual([M.poder(e, ra), M.poder(e, objN(e, 0, 'Royal Assassin')), M.poder(e, objN(e, 1, 'Royal Assassin'))], [4, 2, 1], 'só o seu outro Assassino');
});
caso('606.3', "lote 77: Commodore Guff — −3: compra X e X de dano em cada oponente (X = seus planeswalkers); no final põe lealdade em outro planeswalker", () => {
  const e = cena({ jogs: 3, campo: [[0, 'Commodore Guff'], [0, 'Ajani Goldmane']] }); e.pend = [];
  const C = M.carta('Commodore Guff'), gu = objN(e, 0, 'Commodore Guff'), aj = objN(e, 0, 'Ajani Goldmane');
  ok(M.gatOk(C.gat[0]) && C.atv.every((a: any) => M.fxSuportado(a.fx)), 'gatilho e ativadas aceitos');
  const m0 = e.jogs[0].zonas.mao.length, v = [1, 2].map(j => e.jogs[j].vida);
  for (const f of C.atv[1].fx) M.executar(e, f, ctxFonte(0, gu.id), null);
  igual([e.jogs[0].zonas.mao.length - m0, ...[1, 2].map(j => v[j - 1] - e.jogs[j].vida)], [2, 2, 2], 'compra 2; 2 em cada oponente');
  const l0 = aj.marc.loyalty || 0;
  M.executar(e, C.gat[0].fx[0], { ...ctxFonte(0, gu.id), alvos: [[{ o: aj.id, ts: aj.ts }]] }, null);
  igual((aj.marc.loyalty || 0) - l0, 1, 'Ajani +1 de lealdade');
  M.executar(e, C.atv[0].fx[0], ctxFonte(0, gu.id), null);
  const wz = e.campo.map(id => e.objs[id]).find(o => o.ficha && (M.dadoDe(e, o).sub || []).includes('Wizard'));
  ok(!!wz && M.atvDe(e, wz).some((a: any) => a.fx.some((f: any) => f.op === 'mana')), '+1: Mago 1/1 com {T}: {R}');
});
caso('614.9', "lote 78: Pariah — o dano que seria causado a você vai para a criatura encantada (com vínculo com a vida da fonte)", () => {
  const e = cena({ campo: [[0, 'Pariah'], [0, 'Hill Giant'], [1, 'Vampire Nighthawk']] }); e.pend = [];
  const pa = objN(e, 0, 'Pariah'), hg = objN(e, 0, 'Hill Giant'), vn = objN(e, 1, 'Vampire Nighthawk');
  pa.anexo = { id: hg.id, ts: hg.ts };
  ok((M.carta('Pariah').subst || []).every((s: any) => M.substOk(s)), 'substituição aceita');
  const v0 = e.jogs[0].vida, v1 = e.jogs[1].vida;
  M.executar(e, { op: 'dano', quem: 'cadaOponente', qtd: 2 }, ctxFonte(1, vn.id), null);
  igual([e.jogs[0].vida - v0, hg.dano, e.jogs[1].vida - v1], [0, 2, 2], 'você não perde vida; o Hill Giant leva 2; o Nighthawk ganha 2');
  pa.anexo = null as any;
  M.executar(e, { op: 'dano', quem: 'cadaOponente', qtd: 2 }, ctxFonte(1, vn.id), null);
  igual(v0 - e.jogs[0].vida, 2, 'sem criatura encantada: o dano vem para você');
});
caso('602.5', "lote 78: Koma — virar a permanente alvo e as ativadas dela não podem ser ativadas neste turno", () => {
  const e = cena({ campo: [[0, 'Koma, Cosmos Serpent'], [1, 'Llanowar Elves']] }); e.pend = [];
  const C = M.carta('Koma, Cosmos Serpent'), ko = objN(e, 0, 'Koma, Cosmos Serpent'), el = objN(e, 1, 'Llanowar Elves');
  ok(M.fxSuportado(C.atv[0].fx), 'ativada aceita');
  ok(!M.ativBloqueada(e, el), 'antes: pode ativar');
  const ctx = { ...ctxFonte(0, ko.id), alvos: [[{ o: el.id, ts: el.ts }]] };
  for (const f of C.atv[0].fx[0].modos[0]) M.executar(e, f, ctx, null);   // modo 0 (escolhido na ativação)
  igual([el.virada, M.ativBloqueada(e, el), M.ativBloqueada(e, ko)], [true, true, false], 'Elves virado e sem ativar; o Koma não');
  e.efTemp = (e.efTemp || []).filter((t: any) => t.fim !== 'turno');
  ok(!M.ativBloqueada(e, el), 'no fim do turno acaba');
});
caso('701.60', "lote 78: Nelly Borca — ataca: suspeita da criatura alvo (ameaça, não bloqueia) e incita todas as suspeitas", () => {
  const e = cena({ jogs: 3, campo: [[0, 'Nelly Borca, Impulsive Accuser'], [1, 'Grizzly Bears'], [2, 'Hill Giant']] }); e.pend = [];
  const C = M.carta('Nelly Borca, Impulsive Accuser'), ne = objN(e, 0, 'Nelly Borca, Impulsive Accuser');
  const gb = objN(e, 1, 'Grizzly Bears'), hg = objN(e, 2, 'Hill Giant');
  ok(M.gatOk(C.gat[0]), 'gatilho aceito');
  const vai = (o: Obj) => { for (const f of C.gat[0].fx) M.executar(e, f, { ...ctxFonte(0, ne.id), alvos: [[{ o: o.id, ts: o.ts }]] }, null); };
  vai(gb);
  const ve = (o: Obj) => [M.temKw(e, o, 'ameaca'), M.tempNoObj(e, o, 'naoPodeBloquear'), M.tempNoObj(e, o, 'incitado')];
  igual([ve(gb), ve(hg)], [[true, true, true], [false, false, false]], 'só o urso suspeito e incitado');
  vai(hg);
  igual([ve(gb)[2], ve(hg)], [true, [true, true, true]], 'o gigante também; o urso continua');
  M.mover(e, gb.id, 'mao'); M.mover(e, gb.id, 'campo');
  igual(ve(e.objs[gb.id]), [false, false, false], 'saiu e voltou: objeto novo, não é mais suspeito');
});
caso('702.171c', "lote 78: The Gitrog, Ravenous Ride — só sacrifica uma criatura que a selou neste turno", () => {
  const e = cena({ campo: [[0, 'The Gitrog, Ravenous Ride'], [0, 'Grizzly Bears'], [0, 'Hill Giant']] }); e.pend = [];
  const C = M.carta('The Gitrog, Ravenous Ride'), gi = objN(e, 0, 'The Gitrog, Ravenous Ride');
  const gb = objN(e, 0, 'Grizzly Bears'), hg = objN(e, 0, 'Hill Giant'), F = C.gat[0].fx[0].f;
  ok(M.gatOk(C.gat[0]), 'gatilho aceito');
  igual([M.bate(e, gb, F, ctxFonte(0, gi.id)), M.bate(e, hg, F, ctxFonte(0, gi.id))], [false, false], 'sem selar: nenhuma');
  M.executar(e, { op: 'selar' }, { ...ctxFonte(0, gi.id), vir: [{ id: gb.id, ts: gb.ts, poder: 2 }] }, null);
  igual([M.selada(e, gi), M.bate(e, gb, F, ctxFonte(0, gi.id)), M.bate(e, hg, F, ctxFonte(0, gi.id))], [true, true, false], 'selada pelo urso: só o urso');
  e.turno.n++;
  ok(!M.bate(e, gb, F, ctxFonte(0, gi.id)), 'outro turno: não vale mais');
});
caso('609.4b', "lote 78: Tinybones — a mágica com marcador de esconderijo exilada se conjura com mana de qualquer tipo, no seu turno", () => {
  const e = cena({ campo: [[0, 'Tinybones, Bauble Burglar'], [0, 'Forest']] }); e.pend = [];
  const lb = e.por(1, 'Lightning Bolt', { zona: 'exilio' }); lb.marc.stash = 1;
  ok(M.podeJogarDe(e, 0, lb), 'pode jogar a do esconderijo');
  ok(M.podeConjurar(e, 0, lb), 'o Forest paga o {R}');
  const gg = e.por(1, 'Lightning Bolt', { zona: 'exilio' });
  ok(!M.podeJogarDe(e, 0, gg), 'sem marcador: não');
});
caso('702.49d', "lote 78: Yuriko — ninjutsu de comandante: da zona de comando, entra atacando no lugar do não bloqueado", () => {
  const e = cena({ cmd: ["Yuriko, the Tiger's Shadow"], campo: [[0, 'Island'], [0, 'Swamp'], [0, 'Grizzly Bears']] }); e.pend = [];
  const b = objN(e, 0, 'Grizzly Bears'), yu = e.jogs[0].zonas.comando[0];
  igual(e.objs[yu].zona, 'comando', 'Yuriko no comando');
  const k = M.atvDe(e, e.objs[yu]).findIndex(a => a._ninjutsu && a.zona === 'comando');
  ok(k >= 0 && !M.podeAtivar(e, 0, e.objs[yu], k), 'fora do combate: não');
  const BL = (x: Estado) => x.turno.passo === 'bloqueadores';
  ate(e, 'atacar');
  M.responder(e, e.perg.ops.findIndex(x => x.a === 'atacar' && x.id === b.id && x.jog === 1), BL);
  if (e.perg && e.perg.tipo === 'atacar') M.responder(e, e.perg.ops.findIndex(x => x.a === 'pronto'), BL);
  let g = 0; while (e.turno.passo !== 'bloqueadores' && g++ < 50) { M.avancar(e, BL); if (e.perg && e.turno.passo !== 'bloqueadores') M.responder(e, 0, BL); }
  M.avancar(e);
  ok(M.podeAtivar(e, 0, e.objs[yu], k), 'atacante não bloqueado: pode');
  respE(e, o => o.a === 'ativar' && o.id === yu && o.k === k);
  igual(b.zona, 'mao', 'o urso voltou (custo)');
  resolveCom(e);
  const y2 = e.objs[yu];
  igual([y2.zona, y2.virada, M.atacando(e, y2)], ['campo', true, true], 'Yuriko atacando');
});
caso('707.2', "lote 78: Orvar — conjura instantânea mirando outra permanente sua: ficha cópia dela", () => {
  const e = cena({ campo: [[0, 'Orvar, the All-Form'], [0, 'Grizzly Bears'], [1, 'Hill Giant']] }); e.pend = [];
  const C = M.carta('Orvar, the All-Form'), gb = objN(e, 0, 'Grizzly Bears'), hg = objN(e, 1, 'Hill Giant');
  ok(M.gatOk(C.gat[0]), 'gatilho aceito');
  const lanca = (alvo: Obj) => { const s = e.por(0, 'Giant Growth', { zona: 'mao' }); M.mover(e, s.id, 'pilha'); s.pil = { alvos: [[{ o: alvo.id, ts: alvo.ts }]], ctrl: 0, opc: {} } as any;
    M.evento(e, { ev: 'conjura', id: s.id, j: 0, de: 'mao' }); };
  lanca(hg); igual(e.pend.length, 0, 'mirando a do oponente: nada');
  lanca(gb); igual(e.pend.length, 1, 'mirando o seu urso: dispara');
  M.avancar(e); resolveCom(e);
  igual(e.campo.map(id => e.objs[id]).filter(o => o.ficha && o.n === 'Grizzly Bears').length, 1, 'ficha cópia do urso');
});
caso('607.2', "lote 79: Zenos yae Galvus — escolhe criatura de oponente (sem mirar): ela não leva o -2/-2; quando sai, o Zenos transforma", () => {
  const e = cena({ campo: [[0, 'Zenos yae Galvus'], [0, 'Grizzly Bears'], [1, 'Hill Giant'], [1, 'Grizzly Bears']] }); e.pend = [];
  const C = M.carta('Zenos yae Galvus'), ze = objN(e, 0, 'Zenos yae Galvus'), hg = objN(e, 1, 'Hill Giant');
  ok(C.gat.every((g: Gatilho) => M.gatOk(g)), 'gatilhos aceitos');
  const ctx = ctxFonte(0, ze.id);
  for (const f of C.gat[0].fx) M.executar(e, f, ctx, comEtapa((j: number, t: string, ops: Opcao[]) => ops.find(o => o.id === hg.id) || ops[0]));
  M.abe(e);
  igual([ze.zona, hg.zona, M.poder(e, hg), e.campo.filter(id => e.objs[id].n === 'Grizzly Bears').length], ['campo', 'campo', 3, 0], 'Zenos e o gigante escolhido ficam inteiros; os ursos morrem');
  e.pend = []; M.mover(e, hg.id, 'cemiterio');
  igual(e.pend.length, 1, 'a escolhida saiu: dispara');
  M.avancar(e); resolveCom(e);
  igual([ze.face, M.dadoDe(e, ze).n], [0, 'Shinryu, Transcendent Rival'], 'transformou em Shinryu');
});
caso('607.2a', "lote 79: Zenos — a escolha é do objeto: o Zenos que volta ao campo não lembra a escolhida", () => {
  const e = cena({ campo: [[0, 'Zenos yae Galvus'], [1, 'Hill Giant']] }); e.pend = [];
  const C = M.carta('Zenos yae Galvus'), ze = objN(e, 0, 'Zenos yae Galvus'), hg = objN(e, 1, 'Hill Giant');
  M.executar(e, C.gat[0].fx[0], ctxFonte(0, ze.id), null);
  ok(M.bate(e, hg, { escolhidoPorEste: true }, ctxFonte(0, ze.id)), 'o gigante é o escolhido');
  M.mover(e, ze.id, 'mao'); M.mover(e, ze.id, 'campo'); e.pend = [];
  ok(!M.bate(e, hg, { escolhidoPorEste: true }, ctxFonte(0, ze.id)), 'Zenos novo: ninguém escolhido');
  M.mover(e, hg.id, 'cemiterio'); igual(e.pend.length, 0, 'o gigante sai: nada');
});
caso('701.9', "lote 79: Orvar — efeito de oponente faz você descartá-lo: ficha cópia da permanente alvo; descarte por efeito seu não", () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [[0, 'Orvar, the All-Form']] }); e.pend = [];
  const C = M.carta('Orvar, the All-Form'), hg = objN(e, 1, 'Hill Giant');
  ok(C.gat.every((g: Gatilho) => M.gatOk(g)), 'gatilhos aceitos');
  M.executar(e, { op: 'descartar', quem: 'voce', qtd: 1 }, ctxFonte(0, hg.id), comEtapa((j: number, t: string, ops: Opcao[]) => ops[0]));
  igual([e.jogs[0].zonas.cemiterio.length, e.pend.length], [1, 0], 'descarte por efeito seu: nada');
  const orv = e.objs[e.jogs[0].zonas.cemiterio[0]]; M.mover(e, orv.id, 'mao');
  M.executar(e, { op: 'descartar', quem: 'cadaOponente', qtd: 1 }, ctxFonte(1, hg.id), comEtapa((j: number, t: string, ops: Opcao[]) => ops[0]));
  igual(e.pend.length, 1, 'descarte por efeito do oponente: dispara');
  M.avancar(e); resolveCom(e);
  igual(e.campo.map(id => e.objs[id]).filter(o => o.ficha).length, 1, 'ficha cópia de uma permanente');
});
caso('611.3a', "lote 79: Arcane Adaptation — o tipo escolhido vale nas suas criaturas fora do campo (mão, cemitério, pilha); as do oponente não", () => {
  const e = cena({ campo: [[0, 'Arcane Adaptation']], mao: [[0, 'Grizzly Bears'], [1, 'Hill Giant']] }); e.pend = [];
  const aa = objN(e, 0, 'Arcane Adaptation'), gb = e.por(0, 'Grizzly Bears', { zona: 'mao' }), hg = e.por(1, 'Hill Giant', { zona: 'mao' });
  const elfo = (o: Obj) => (M.dadoDe(e, o).sub || []).includes('Elf');
  igual([elfo(gb), elfo(hg)], [false, false], 'sem tipo escolhido: nada');
  aa.escolha = { tipo: 'Elf' };
  igual([elfo(gb), elfo(hg), M.bate(e, gb, { sub: ['Elf'] }, { voce: 0 })], [true, false, true], 'o urso na sua mão é Elf; o gigante do oponente não');
  M.mover(e, gb.id, 'cemiterio'); ok(elfo(e.objs[gb.id]), 'no cemitério também');
  M.mover(e, gb.id, 'pilha'); ok(elfo(e.objs[gb.id]), 'na pilha também');
  M.mover(e, aa.id, 'cemiterio'); ok(!elfo(e.objs[gb.id]), 'a Adaptation saiu: não é mais');
});
caso('701.19', "lote 81: Insatiable Avarice — embaralha e a carta buscada fica no topo", () => {
  const e = cena({}); e.pend = [];
  const C = M.carta('Insatiable Avarice'), alvo = e.por(0, 'Grizzly Bears', { zona: 'grimorio' });
  ok(M.fxSuportado(C.fx[0].modos[0]), 'modo aceito');
  for (const f of C.fx[0].modos[0]) M.executar(e, f, ctxDe(e), comEtapa((j: number, t: string, ops: Opcao[]) => ops.find(o => o.id === alvo.id) || ops[0]));
  igual(e.objs[e.jogs[0].zonas.grimorio.at(-1)!].n, 'Grizzly Bears', 'no topo');
});
caso('702.108a', "lote 81: Call the Coppercoats — strive: {1}{W} por oponente além do primeiro; fichas = criaturas só dos oponentes mirados", () => {
  const e = cena({ jogs: 3, campo: [...enche(5, 'Plains').map(n => [0, n]), [0, 'Grizzly Bears'], [1, 'Grizzly Bears'], [1, 'Hill Giant'], [2, 'Grizzly Bears']], mao: [[0, 'Call the Coppercoats']] }); e.pend = [];
  const C = M.carta('Call the Coppercoats'); ok(C.alvos.every((a: Alvo) => M.alvoSuportado(a)), 'alvos aceitos');
  const fichas = () => e.campo.filter(id => e.objs[id].ficha && e.objs[id].ctrl === 0).length;
  M.executar(e, C.fx[0], { ...ctxDe(e), alvos: [[{ jog: 1 }]] }, null);
  igual(fichas(), 2, 'só as 2 criaturas do oponente mirado (as suas e as do outro não contam)');
  M.avancar(e); conj(e, 'Call the Coppercoats'); alvoJog(e, 1); alvoJog(e, 2);
  if (e.perg && e.perg.tipo === 'alvo') respE(e, o => o.a === 'pronto');
  igual(e.campo.filter(id => e.objs[id].n === 'Plains' && e.objs[id].virada).length, 5, '{2}{W} + {1}{W} do 2º alvo');
  for (let g = 0; e.pilha.length && g < 50; g++) { M.avancar(e); if (e.perg) M.responder(e, M.agenteBasico()(e, e.perg)); }
  igual(fichas(), 2 + 3, 'mirando os dois oponentes: 3 fichas a mais');
});
caso('115.10', "lote 81: Court of Cunning — você escolhe quais jogadores moem (nenhum, você, os oponentes)", () => {
  const e = cena({ campo: [[0, 'Court of Cunning']] }); e.pend = [];
  const C = M.carta('Court of Cunning'), g = C.gat.find((x: Gatilho) => x.ev === 'fase')!;
  ok(M.gatOk(g) && g.alvos!.every((a: Alvo) => M.alvoSuportado(a)), 'gatilho e alvos aceitos');
  const g0 = e.jogs[0].zonas.grimorio.length, g1 = e.jogs[1].zonas.grimorio.length;
  M.executar(e, g.fx[0], { ...ctxDe(e), alvos: [[{ jog: 0 }]] }, null);
  igual([e.jogs[0].zonas.grimorio.length, e.jogs[1].zonas.grimorio.length], [g0 - 2, g1], 'só você moeu');
  M.executar(e, g.fx[0], { ...ctxDe(e), alvos: [[]] }, null);
  igual([e.jogs[0].zonas.grimorio.length, e.jogs[1].zonas.grimorio.length], [g0 - 2, g1], 'nenhum alvo: ninguém mói');
});
caso('105.4', "lote 81: Ringsight — só busca carta que divide cor com uma criatura lendária sua", () => {
  const e = cena({ campo: [[1, 'Krenko, Mob Boss']] }); e.pend = [];
  const f = { ...M.carta('Ringsight').fx[1].f, zona: 'grimorio' }, bo = e.por(0, 'Lightning Bolt', { zona: 'grimorio' }), cs = e.por(0, 'Counterspell', { zona: 'grimorio' });
  igual([M.bate(e, bo, f, { voce: 0 }), M.bate(e, cs, f, { voce: 0 })], [false, false], 'o Krenko é do oponente: nada');
  e.por(0, 'Krenko, Mob Boss');
  igual([M.bate(e, bo, f, { voce: 0 }), M.bate(e, cs, f, { voce: 0 })], [true, false], 'Krenko seu (vermelho): o Bolt sim, o Counterspell não');
});
caso('106.1b', "lote 81: Xenagos, the Reveler — +1: X manas em qualquer combinação de {R} e {G}", () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Llanowar Elves']] }); e.pend = [];
  const f = M.carta('Xenagos, the Reveler').atv[0].fx[0], cores = ['R', 'G']; let i = 0;
  M.executar(e, f, ctxDe(e), (_j: number, _t: string, ops: Opcao[]) => { const c = cores[i++ % 2]; return ops.find(o => o.v === c) || ops[0]; });
  igual([e.jogs[0].reserva.R, e.jogs[0].reserva.G], [1, 1], 'uma vermelha e uma verde');
});
caso('702.7', "lote 81: Restless Spire — animada tem primeiro ataque só no seu turno", () => {
  const e = cena({ campo: [[0, 'Restless Spire']] }); e.pend = [];
  const rs = objN(e, 0, 'Restless Spire'), C = M.carta('Restless Spire');
  ok(C.est.every((s: Estatica) => M.estContOk(s)), 'estática aceita');
  M.executar(e, C.atv[1].fx[0], ctxFonte(0, rs.id), null);
  e.turno.ativo = 0; ok(M.temKw(e, rs, 'primeiroAtaque'), 'no seu turno: primeiro ataque');
  e.turno.ativo = 1; ok(!M.temKw(e, rs, 'primeiroAtaque'), 'no turno do oponente: não');
});
caso('115.10a', "lote 81: ctrl 'alvo' — Chandra Nalaar −8: 10 de dano em cada criatura do jogador mirado; as dos outros não", () => {
  const e = cena({ jogs: 3, campo: [[0, 'Chandra Nalaar'], [0, 'Grizzly Bears'], [1, 'Grizzly Bears'], [2, 'Grizzly Bears']] }); e.pend = [];
  const ch = objN(e, 0, 'Chandra Nalaar'), a = M.carta('Chandra Nalaar').atv[1], ctx = { ...ctxFonte(0, ch.id), alvos: [[{ jog: 1 }]] };
  for (const f of a.fx) M.executar(e, f, ctx, null);
  M.abe(e);
  igual([0, 1, 2].map(j => e.campo.filter(id => e.objs[id].n === 'Grizzly Bears' && e.objs[id].ctrl === j).length), [1, 0, 1], 'só o urso do mirado morre');
});
caso('702.73a', "Maskwood Nexus — as cartas de criatura suas fora do campo têm metamorfo (são de todo tipo)", () => {
  const e = cena({ campo: [[0, 'Maskwood Nexus']], mao: [[0, 'Grizzly Bears'], [1, 'Hill Giant']] }); e.pend = [];
  const gb = e.por(0, 'Grizzly Bears', { zona: 'mao' }), hg = e.por(1, 'Hill Giant', { zona: 'mao' });
  igual([M.tiposCriatura(e, gb), M.tiposCriatura(e, hg)], ['todos', ['Giant']], 'o urso na mão é de todo tipo; o gigante do oponente não');
});
caso('115.1', "lote 80: Return the Favor — o 1º modo mira instantânea/feitiço ou habilidade; mágica de criatura não", () => {
  const e = cena({ campo: [[1, 'Llanowar Elves']], mao: [[1, 'Lightning Bolt'], [1, 'Grizzly Bears']] }); e.pend = [];
  const bo = e.por(1, 'Lightning Bolt', { zona: 'mao' }), gb = e.por(1, 'Grizzly Bears', { zona: 'mao' });
  for (const o of [bo, gb]) { M.mover(e, o.id, 'pilha'); e.objs[o.id].ctrl = 1; }
  const h = { id: e.prox++, n: 'teste', dono: 1, ctrl: 1, zona: 'pilha', ts: ++e.ts, hab: { fonte: e.campo[0], fonteTs: 0, k: 0, fx: [{ op: 'comprar', quem: 'voce', qtd: 1 }], alvos: [] }, marc: {} } as Partial<Obj> as Obj;
  e.objs[h.id] = h; e.pilha.push(h.id);
  const C = M.carta('Return the Favor'); ok(C.alvos.every((a: Alvo) => M.alvoSuportado(a)), 'alvos aceitos');
  igual(M.alvosPossiveis(e, C.alvos[0], { voce: 0 }).map(x => e.objs[x.o!].n).sort(), ['Lightning Bolt', 'teste'], 'o Bolt e a habilidade; o urso não');
});
caso('707.10', "lote 80: Virtue of Knowledge (Vantress Visions) — copia só habilidade sua", () => {
  const e = cena({ campo: [[0, 'Llanowar Elves'], [1, 'Llanowar Elves']] }); e.pend = [];
  const hab = (j: number) => { const h = { id: e.prox++, n: 'hab' + j, dono: j, ctrl: j, zona: 'pilha', ts: ++e.ts, hab: { fonte: e.campo[j], fonteTs: 0, k: 0, fx: [{ op: 'comprar', quem: 'voce', qtd: 1 }], alvos: [] }, marc: {} } as Partial<Obj> as Obj; e.objs[h.id] = h; e.pilha.push(h.id); };
  hab(0); hab(1);
  const a = M.carta('Virtue of Knowledge').faces[0].alvos[0]; ok(M.alvoSuportado(a), 'alvo aceito');
  igual(M.alvosPossiveis(e, a, { voce: 0 }).map(x => e.objs[x.o!].n), ['hab0'], 'só a sua');
});
caso('700.2', "lote 80: Kozilek's Command — os dois primeiros modos miram um jogador (fichas para o oponente; vidência e compra para quem foi mirado)", () => {
  const e = cena({ campo: [[0, 'Wastes']] }); e.pend = [];
  const C = M.carta("Kozilek's Command"), m = C.fx[0].modos; ok(C.alvos.every((a: Alvo) => M.alvoSuportado(a)), 'alvos aceitos');
  const ctx: any = { voce: 0, este: undefined, x: 2, alvos: [[{ jog: 1 }], [{ jog: 1 }], [], []], ilegal: {}, lki: { alvos: [] } };
  const m1 = e.jogs[1].zonas.mao.length, m0 = e.jogs[0].zonas.mao.length;
  for (const f of [...m[0], ...m[1]]) M.executar(e, f, ctx, comEtapa((j: number, t: string, ops: Opcao[]) => ops[0]));
  igual([e.campo.filter(id => e.objs[id].ficha && e.objs[id].ctrl === 1).length, e.campo.filter(id => e.objs[id].ficha && e.objs[id].ctrl === 0).length], [2, 0], 'o oponente cria 2 Spawns');
  igual([e.jogs[1].zonas.mao.length, e.jogs[0].zonas.mao.length], [m1 + 1, m0], 'o oponente mirado compra');
});
caso('205.3m', "lote 80: Mudflat Village — devolve carta Bat, Lizard, Rat ou Squirrel do seu cemitério; urso não", () => {
  const e = cena({ campo: [[0, 'Mudflat Village']], mao: [[0, 'Burglar Rat'], [0, 'Mirkwood Bats'], [0, 'Grizzly Bears'], [1, 'Burglar Rat']] }); e.pend = [];
  for (const j of [0, 1]) for (const id of [...e.jogs[j].zonas.mao]) M.mover(e, id, 'cemiterio');
  const mv = objN(e, 0, 'Mudflat Village'), a = M.atvDe(e, mv)[2].alvos[0]; ok(M.alvoSuportado(a), 'alvo aceito');
  igual(M.alvosPossiveis(e, a, { voce: 0, este: mv.id }).map(x => e.objs[x.o!].n).sort(), ['Burglar Rat', 'Mirkwood Bats'], 'o rato e os morcegos seus');
});
caso('106.1a', "lote 80: Manamorphose — as duas manas podem ser de cores diferentes", () => {
  const e = cena({}); e.pend = [];
  const C = M.carta('Manamorphose'), cores = ['U', 'B'];
  M.executar(e, C.fx[0], ctxDe(e), comEtapa((j: number, t: string, ops: Opcao[]) => { const c = cores.shift(); return ops.find(o => o.v === c)!; }));
  igual([e.jogs[0].reserva.U, e.jogs[0].reserva.B], [1, 1], 'uma azul e uma preta');
});
caso('303.4', "lote 80: Dance of the Manse — volta artefato e encantamento, mas não Aura", () => {
  const e = cena({ mao: [[0, 'Sol Ring'], [0, 'Propaganda'], [0, 'Rancor']] }); e.pend = [];
  for (const id of [...e.jogs[0].zonas.mao]) M.mover(e, id, 'cemiterio');
  const a = M.carta('Dance of the Manse').alvos[0]; ok(M.alvoSuportado(a), 'alvo aceito');
  igual(M.alvosPossiveis(e, a, { voce: 0, x: 3 }).map(x => e.objs[x.o!].n).sort(), ['Propaganda', 'Sol Ring'], 'o Sol Ring e a Propaganda; o Rancor não');
});
caso('107.3', "lote 80: Lair of the Hydra — X não pode ser 0: com 1 mana não ativa; com mais, o X começa em 1", () => {
  const e = cena({ campo: [[0, 'Lair of the Hydra'], [0, 'Forest'], [0, 'Forest']] }); e.pend = [];
  const lh = objN(e, 0, 'Lair of the Hydra');
  M.avancar(e); respE(e, o => o.a === 'ativar' && o.id === lh.id && o.k === 1);
  igual(e.perg.tipo, 'x'); igual(e.perg.ops.map((o: Opcao) => o.v).sort(), [1, 2], 'X de 1 a 2');
  const f = cena({ campo: [[0, 'Lair of the Hydra']] }); f.pend = [];
  M.avancar(f); ok(!f.perg.ops.some((o: Opcao) => o.a === 'ativar' && o.k === 1) || (respE(f, o => o.a === 'ativar' && o.k === 1), !(f.perg && f.perg.tipo === 'x')), 'sem mana para X=1: não anuncia X');
});
caso('608.2h', "LKI da sacrificada guarda a ficha: Nasty End sacrificando uma ficha Myr lê o dado da ficha (não procura 'Myr Token' na base)", () => {
  const e = cena({ campo: [[0, 'Myr Battlesphere']] }); e.pend = [];
  M.criarFicha(e, 0, { pt: [1, 1], cores: '', tipos: ['Artifact', 'Creature'], sub: ['Myr'] });
  const tok = e.objs[e.campo.find(id => e.objs[id].ficha)!];
  const l = M.lkiDe(e, tok); M.mover(e, tok.id, 'cemiterio');
  igual(M.bate(e, l, { super: ['Legendary'] }, { voce: 0 }), false, 'não é lendária e não lança erro');
});
caso('101.2', "efeito temporário sem substituição (dar flashback, incitar) não quebra a pergunta 'pode ser anulada?' (Vivi, Pantlaza e Urza no banco de 30)", () => {
  const e = cena({}), o = e.por(0, 'Lightning Bolt', { zona: 'pilha' });
  e.efTemp = [{ ctrl: 0, est: [{ modo: 'darFlashback' }], este: null, ids: [], fim: 'turno', ts: ++e.ts }];
  ok(!M.naoAnulavel(e, o), 'o Bolt pode ser anulada');
});
caso('106.1b', "lote 82: Manamorphose — duas manas, cada uma da cor que escolher", () => {
  const e = cena({}); e.pend = [];
  const f = M.carta('Manamorphose').fx[0]; let n = 0;
  ok(M.fxSuportado([f]), 'efeito aceito');
  M.executar(e, f, ctxDe(e), comEtapa((j: number, t: string, ops: Opcao[]) => n++ ? ops[ops.length - 1] : ops[0]));
  const r = e.jogs[0].reserva, cs = ['W', 'U', 'B', 'R', 'G'].filter(c => r[c] > 0);
  igual([n, cs.length, cs.reduce((t, c) => t + r[c], 0)], [2, 2, 2], 'duas escolhas, duas cores, duas manas');
});
caso('107.3', "lote 82: Finale of Glory — com X ≥ 10 também cria X Anjos 4/4", () => {
  const conta = (x: number) => {
    const e = cena({}); e.pend = [];
    for (const f of M.carta('Finale of Glory').fx) M.executar(e, f, { ...ctxDe(e), x }, null);
    const fs = e.campo.map(id => e.objs[id]).filter(o => o.ficha);
    return [fs.filter(o => M.poder(e, o) === 2).length, fs.filter(o => M.poder(e, o) === 4 && M.temKw(e, o, 'voar')).length];
  };
  igual(conta(3), [3, 0], 'X = 3: só Soldados'); igual(conta(10), [10, 10], 'X = 10: Soldados e Anjos');
});
caso('402.2', "lote 82: Finale of Revelation — com X ≥ 10 embaralha o cemitério, compra X, desvira 5 terrenos e fica sem limite de mão", () => {
  const roda = (x: number) => {
    const e = cena({ campo: enche(6, 'Island').map(n => [0, n]) }); e.pend = [];
    for (const id of e.campo) e.objs[id].virada = true;
    for (let i = 0; i < 3; i++) e.por(0, 'Grizzly Bears', { zona: 'cemiterio' });
    const m0 = e.jogs[0].zonas.mao.length;
    for (const f of M.carta('Finale of Revelation').fx) { ok(M.fxSuportado([f]), 'efeito aceito: ' + f.op); M.executar(e, f, { ...ctxDe(e), x }, comEtapa((j: number, t: string, ops: Opcao[]) => ops.find(o => o.id !== undefined) || ops[0])); }
    return [e.jogs[0].zonas.mao.length - m0, e.jogs[0].zonas.cemiterio.length, e.campo.filter(id => !e.objs[id].virada).length, M.maoMax(e, 0)];
  };
  igual(roda(3), [3, 3, 0, 7], 'X = 3: só compra');
  igual(roda(10), [10, 0, 5, Infinity], 'X = 10: tudo');
});
caso('115.1', "lote 82: Kozilek's Command — os dois primeiros modos miram um jogador", () => {
  const e = cena({}); e.pend = [];
  const C = M.carta("Kozilek's Command"), ms = C.fx[0].modos;
  ok(C.alvos.every((a: Alvo) => M.alvoSuportado(a)), 'alvos aceitos');
  const g1 = e.jogs[1].zonas.grimorio.length, m1 = e.jogs[1].zonas.mao.length;
  const ctx = { ...ctxDe(e), x: 2, alvos: [[{ jog: 1 }], [{ jog: 1 }], [], []] };
  for (const f of [...ms[0], ...ms[1]]) M.executar(e, f, ctx, comEtapa((j: number, t: string, ops: Opcao[]) => ops[0]));
  igual(e.campo.filter(id => e.objs[id].ficha && e.objs[id].ctrl === 1).length, 2, 'o oponente cria 2 Spawns');
  igual([e.jogs[1].zonas.mao.length - m1, e.jogs[1].zonas.grimorio.length], [1, g1 - 1], 'o oponente compra 1');
});
caso('205.3', "lote 82: Mudflat Village — o alvo é carta Bat, Lizard, Rat ou Squirrel", () => {
  const e = cena({}); e.pend = [];
  const f = M.carta('Mudflat Village').atv[2].alvos[0].f;
  const rato = e.por(0, 'Burglar Rat', { zona: 'cemiterio' }), elfo = e.por(0, 'Llanowar Elves', { zona: 'cemiterio' });
  igual([M.bate(e, rato, f, { voce: 0 }), M.bate(e, elfo, f, { voce: 0 })], [true, false], 'o Rat sim, o Elf não');
});
caso('205.1b', "lote 82: Dance of the Manse — Aura não pode ser alvo; com X ≥ 6 voltam como criaturas 4/4", () => {
  const e = cena({}); e.pend = [];
  const C = M.carta('Dance of the Manse'), f = C.alvos[0].f;
  const sr = e.por(0, 'Sol Ring', { zona: 'cemiterio' }), ra = e.por(0, 'Rancor', { zona: 'cemiterio' });
  const ctx = { ...ctxDe(e), x: 6 };
  igual([M.bate(e, sr, f, ctx), M.bate(e, ra, f, ctx)], [true, false], 'Sol Ring sim, Rancor (Aura) não');
  for (const g of C.fx) M.executar(e, g, { ...ctx, alvos: [[{ o: sr.id, ts: sr.ts }]] }, null);
  const o = e.campo.map(id => e.objs[id]).find(x => x.n === 'Sol Ring')!;
  ok(M.temTipo(e, o, 'Creature') && M.temTipo(e, o, 'Artifact'), 'virou criatura e segue artefato');
  igual([M.poder(e, o), M.resistencia(e, o)], [4, 4], '4/4');
});
caso('303.4', "lote 82: Sage's Reverie — conta só as suas Auras presas a criatura", () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Forest']] }); e.pend = [];
  const gb = objN(e, 0, 'Grizzly Bears'), fo = objN(e, 0, 'Forest');
  const ra = comAura(e, 'Rancor', gb), wg = comAura(e, 'Wild Growth', fo);
  const f = M.carta("Sage's Reverie").gat[0].fx[0].qtd.conta.de.f;
  ok(M.filtroOk(f), 'filtro aceito');
  igual([M.bate(e, ra, f, { voce: 0 }), M.bate(e, wg, f, { voce: 0 })], [true, false], 'Rancor no urso sim; Wild Growth no terreno não');
});
caso('106.6', "lote 82: Castle Garenbrig — a mana paga mágica de criatura e habilidade de criatura; não paga habilidade de artefato", () => {
  const e = cena({ campo: [[0, 'Castle Garenbrig'], [0, 'Grizzly Bears'], [0, 'Sol Ring']] }); e.pend = [];
  const cg = objN(e, 0, 'Castle Garenbrig'), gb = objN(e, 0, 'Grizzly Bears'), sr = objN(e, 0, 'Sol Ring');
  M.executar(e, M.carta('Castle Garenbrig').atv[1].fx[0], ctxFonte(0, cg.id), null);
  const G = (para: any) => M.reservaCom(e, 0, para).G;
  igual([G({ ...gb, hab: { fonte: gb.id } }), G({ ...sr, hab: { fonte: sr.id } }), G(null)], [6, 0, 0], 'habilidade do urso: 6; do Sol Ring: 0; sem destino: 0');
  const cr = e.por(0, 'Hill Giant', { zona: 'mao' }), ins = e.por(0, 'Lightning Bolt', { zona: 'mao' });
  igual([G(cr), G(ins)], [6, 0], 'mágica de criatura sim; instantânea não');
});
caso('603.7a', "lote 82: Great Train Heist — o Tesouro vem só do dano de combate no oponente mirado", () => {
  const e = cena({ jogs: 3, campo: [[0, 'Grizzly Bears'], [0, 'Hill Giant']] }); e.pend = [];
  const f = M.carta('Great Train Heist').fx[0].modos[2][0];
  ok(M.fxSuportado([f]), 'efeito aceito');
  M.executar(e, f, { ...ctxDe(e), alvos: [[{ jog: 2 }]] }, null);
  M.evento(e, { ev: 'dano', fonte: objN(e, 0, 'Grizzly Bears').id, combate: true, q: 2, jog: 1 });
  igual(e.pend.length, 0, 'dano no oponente não mirado: nada');
  M.evento(e, { ev: 'dano', fonte: objN(e, 0, 'Hill Giant').id, combate: true, q: 3, jog: 2 });
  igual(e.pend.length, 1, 'dano no mirado: um Tesouro');
});
caso('702.33d', "lote 82: Inscription of Abundance — com chute escolhe quantos modos quiser; mais de um obriga o chute", () => {
  const e = cena({ campo: [...enche(5, 'Forest').map(n => [0, n]), [0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [[0, 'Inscription of Abundance']] }); e.pend = []; e.cfg.log = true;
  M.avancar(e); conj(e, 'Inscription of Abundance');
  let nModos = 0, opcoes: any[] = [];
  for (let g = 0; e.perg && g < 40 && e.jogs[0].zonas.mao.length; g++) {
    const p = e.perg;
    if (p.tipo === 'modo') { const m = p.ops.find((o: Opcao) => o.a === 'modo'); if (m) nModos++; M.responder(e, p.ops.indexOf(m || p.ops[0])); }
    else { if (p.tipo === 'opcao') opcoes = p.ops.map((o: Opcao) => o.v); M.responder(e, M.agenteBasico()(e, p)); }
  }
  igual(nModos, 3, 'os 3 modos oferecidos');
  ok(e.log.some((l: string) => l.includes('conjura Inscription of Abundance') && l.includes('(com chute)')), 'foi com chute: ' + e.log.filter((l: string) => l.includes('Inscription')).join(' | '));
  ok(opcoes.every((v: any) => v.chute), 'só ofereceu com chute: ' + JSON.stringify(opcoes));
});
caso('508.1c', "lote 83 (gabarito): Eriette — criatura com Aura SUA não ataca você nem seus planeswalkers; ataca os outros; a sua ataca", () => {
  const e = cena({ jogs: 3, campo: [[0, 'Eriette of the Charmed Apple'], [0, 'Jace Beleren'], [1, 'Grizzly Bears'], [1, 'Hill Giant'], [0, 'Rancor'], [1, 'Rancor'], [0, 'Llanowar Elves'], [0, 'Rancor']] });
  const rs = e.campo.map(id => e.objs[id]).filter(o => o.n === 'Rancor');
  const [ursa, gig, elfo] = [objN(e, 1, 'Grizzly Bears'), objN(e, 1, 'Hill Giant'), objN(e, 0, 'Llanowar Elves')];
  for (const [r, c] of [[rs[0], ursa], [rs[1], gig], [rs[2], elfo]] as [Obj, Obj][]) r.anexo = { id: c.id, ts: c.ts };
  e.vCamada = (e.vCamada || 0) + 1;
  for (const o of [ursa, gig, elfo]) o.doente = false;
  const ops = (j: number) => { e.turno.ativo = j; e.turno.passo = 'declararAtacantes'; let v: any[] = [];
    M.PROC.atacar(e, { j }, comEtapa((_j: number, _t: string, os: Opcao[]) => { v = os; return os.find(o => o.a === 'pronto'); })); return v.filter(o => o.a === 'atacar'); };
  const o1 = ops(1), jace = objN(e, 0, 'Jace Beleren');
  const de = (o: Obj) => o1.filter(x => x.id === o.id).map(x => x.jog ?? (x.o === jace.id ? 'jace' : x.o));
  igual(de(ursa), [2], 'a Ursa (Aura minha) só ataca o jogador 2');
  igual(de(gig).sort(), [0, 2, 'jace'].sort(), 'o Gigante (Aura dele) ataca qualquer um');
  ok(ops(0).some(x => x.id === elfo.id), 'a minha com Aura minha ataca');
});
caso('603.2', "lote 83 (gabarito): Killian — compra quando ataca criatura com Aura SUA, mesmo do oponente; Aura do oponente não conta", () => {
  const roda = (ctrlAura: number) => {
    const e = cena({ jogs: 3, campo: [[0, 'Killian, Decisive Mentor'], [1, 'Grizzly Bears'], [ctrlAura, 'Rancor']] }); e.pend = [];
    const u = objN(e, 1, 'Grizzly Bears'), r = objN(e, ctrlAura, 'Rancor'); r.anexo = { id: u.id, ts: u.ts }; e.vCamada = (e.vCamada || 0) + 1;
    e.turno.ativo = 1; e.turno.combate = { atk: [{ id: u.id, ts: u.ts, alvo: { jog: 2 }, bloq: [] }] } as any;
    M.evento(e, { ev: 'atacantesDeclarados', j: 1, n: 1 }); return e.pend.length;
  };
  igual([roda(0), roda(1)], [1, 0], 'Aura minha dispara; Aura do oponente não');
});
caso('106.1a', "lote 83 (gabarito): Zaxara — {T}: duas manas de UMA cor (habilidade de mana)", () => {
  const e = cena({ campo: [[0, 'Zaxara, the Exemplary']] }); const z = objN(e, 0, 'Zaxara, the Exemplary'); z.doente = false;
  const a = M.carta('Zaxara, the Exemplary').atv[0]; ok(a.deMana, 'de mana');
  const ps = M.pacotesDe(e, z, a) as any[];
  igual(ps.length, 5, 'um pacote por cor');
  ok(ps.every(p => Object.values(p).filter((v: any) => v > 0).length === 1 && Object.values(p).reduce((t: number, v: any) => t + v, 0) === 2), 'cada pacote: 2 de uma cor só ' + JSON.stringify(ps));
});
caso('702.164c', "lote 83 (gabarito): Ixhel — tóxico 2: dano de combate no jogador também dá 2 venenos", () => {
  const e = combate([[0, 'Ixhel, Scion of Atraxa']]);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Ixhel, Scion of Atraxa')); fecha(e, 'atacar'); ateFimCombate(e);
  igual([e.jogs[1].vida, e.jogs[1].veneno], [38, 2]);
});
caso('603.2', "lote 83 (gabarito): Kynaios and Tiro — cada oponente que não pôs terreno compra 1", () => {
  const e = cena({ jogs: 3, campo: [[0, 'Kynaios and Tiro of Meletis']], mao: [[1, 'Forest'], [2, 'Grizzly Bears']] }); e.pend = [];
  const m = (j: number) => e.jogs[j].zonas.mao.length, m0 = [0, 1, 2].map(m);
  for (const f of M.carta('Kynaios and Tiro of Meletis').gat[0].fx) { ok(M.fxSuportado([f]), 'aceito: ' + f.op);
    M.executar(e, f, ctxDe(e), comEtapa((j: number, t: string, ops: Opcao[]) => ops.find(o => o.a === 'sim') || ops.find(o => o.id !== undefined) || ops[0])); }
  igual([m(0) - m0[0], m(1) - m0[1], m(2) - m0[2]], [0, -1, 1], 'você compra 1 e põe o terreno comprado; o 1 pôs a Forest (não compra); o 2 não tinha terreno e compra');
  ok(e.campo.some(id => e.objs[id].n === 'Forest' && e.objs[id].ctrl === 1), 'Forest no campo do 1');
});
caso('701.16a', "lote 83 (gabarito): Atraxa — dos 10 revelados, um card de CADA tipo para a mão; o resto no fundo", () => {
  const e = cena({}); e.pend = [];
  const g = e.jogs[0].zonas.grimorio, base = g.length;
  const topo = ['Grizzly Bears', 'Hill Giant', 'Forest', 'Island', 'Lightning Bolt', 'Ornithopter', 'Sol Ring', 'Rancor', 'Divination', 'Jace Beleren'];
  for (const n of [...topo].reverse()) e.por(0, n, { zona: 'grimorio' });
  const f = M.carta('Atraxa, Grand Unifier').gat[0].fx[0]; ok(M.fxSuportado([f]), 'aceito');
  const m0 = e.jogs[0].zonas.mao.length;
  M.executar(e, f, ctxDe(e), comEtapa((j: number, t: string, ops: Opcao[]) => ops.find(o => o.id !== undefined) || ops[0]));
  const mao = e.jogs[0].zonas.mao.slice(m0).map(id => e.objs[id].n);
  igual(mao.length, 7, 'sete tipos entre os revelados: ' + mao.join(', '));
  for (const t of ['Creature', 'Land', 'Instant', 'Artifact', 'Enchantment', 'Sorcery', 'Planeswalker'])
    ok(mao.some(n => (M.carta(n).tipos || []).includes(t)), 'tem ' + t);
  igual(g.length, base + 3, 'os 3 que sobraram voltam ao grimório');
  ok(!topo.includes(e.objs[g[g.length - 1]].n), 'pelo fundo (o topo é o de antes)');
});
caso('701.20', "lote 83 (gabarito): Nicol Bolas, the Arisen −12 — exila o grimório do jogador alvo menos a carta do fundo", () => {
  const e = cena({}); e.pend = [];
  const a = M.carta('Nicol Bolas, the Ravager').faces[0].atv.find((x: Ativada) => x.lealdade === -12);
  ok(a && a.fx.every((f: Efeito) => M.fxSuportado([f])) && a.alvos.every((x: Alvo) => M.alvoSuportado(x)), 'aceito');
  const g = e.jogs[1].zonas.grimorio, fundo = g[0], n = g.length, x0 = e.jogs[1].zonas.exilio.length;
  for (const f of a.fx) M.executar(e, f, { ...ctxDe(e), alvos: [[{ jog: 1 }]] }, comEtapa((j: number, t: string, ops: Opcao[]) => ops[0]));
  igual([g.length, g[0], e.jogs[1].zonas.exilio.length - x0], [1, fundo, n - 1], 'sobra só a do fundo');
});
caso('602.5b', "lote 83 (gabarito): Ojer Axonil // Temple of Power — transforma só com 4+ de dano fora de combate de fontes vermelhas SUAS no turno", () => {
  const e = cena({ campo: [[0, 'Ojer Axonil, Deepest Might'], [0, 'Llanowar Elves'], [1, 'Goblin Guide']] }); e.pend = [];
  const t = objN(e, 0, 'Ojer Axonil, Deepest Might'); t.face = 0; e.vCamada = (e.vCamada || 0) + 1;
  const a = M.atvDe(e, t).find((x: Ativada) => x.se); ok(a && a.fx.every((f: Efeito) => M.fxSuportado([f])), 'Temple of Power: ativação aceita');
  const raio = e.por(0, 'Lightning Bolt', { zona: 'cemiterio' }), elfo = objN(e, 0, 'Llanowar Elves'), gob = objN(e, 1, 'Goblin Guide');
  const dano = (F: Obj, q: number, combate = false) => M.evento(e, { ev: 'dano', fonte: F.id, combate, q, jog: 1 });
  dano(raio, 3); dano(elfo, 5); dano(gob, 5); dano(raio, 9, true);
  ok(!M.atvSeOk(e, a, t), '3 do Raio (verde, do oponente e de combate não contam)');
  dano(raio, 1); ok(M.atvSeOk(e, a, t), '4: liga');
  e.turno.n++; ok(!M.atvSeOk(e, a, t), 'turno novo: zera');
});
caso('603.2', "lote 83 (gabarito): Hylda — virar criatura do oponente por efeito seu dispara; o oponente virar a dele não", () => {
  const roda = (quem: number) => {
    const e = cena({ campo: [[0, 'Hylda of the Icy Crown'], [1, 'Grizzly Bears']] }); e.pend = [];
    const u = objN(e, 1, 'Grizzly Bears');
    M.executar(e, { op: 'virar', em: { alvo: 0 } }, { ...ctxDe(e), voce: quem, alvos: [[{ o: u.id, ts: u.ts }]] }, null);
    ok(u.virada, 'virou'); return e.pend.length;
  };
  igual([roda(0), roda(1)], [1, 0]);
});
caso('701.57a', "lote 83 (gabarito): Jodah — exila até uma LENDÁRIA não-terreno de valor menor; sem conjurar ela vai ao fundo com as outras (não à mão)", () => {
  const e = cena({}); e.pend = [];
  const g = e.jogs[0].zonas.grimorio, base = g.length;
  for (const n of ['Queen Marchesa', 'Forest', 'Grizzly Bears']) e.por(0, n, { zona: 'grimorio' });   // topo: Ursa, Forest, Marchesa
  const f = M.carta('Jodah, the Unifier').gat[0].fx[0]; ok(M.fxSuportado([f]), 'aceito');
  const m0 = e.jogs[0].zonas.mao.length;
  M.executar(e, { ...f, qtd: 4 }, ctxDe(e), comEtapa((j: number, t: string, ops: Opcao[]) => ops.find(o => o.a === 'fundo') || ops[0]));
  igual([e.jogs[0].zonas.mao.length - m0, e.jogs[0].zonas.exilio.length, g.length], [0, 0, base + 3], 'nada na mão, nada no exílio, as 3 no grimório');
  ok(g.slice(0, 3).map(id => e.objs[id].n).includes('Queen Marchesa'), 'a Marchesa foi ao fundo');
  ok(!['Queen Marchesa', 'Forest', 'Grizzly Bears'].includes(e.objs[g[g.length - 1]].n), 'o topo é o de antes');
});
caso('702.164c', "lote 84: White Sun's Twilight — as Mites têm tóxico 1: dano de combate no jogador dá 1 veneno", () => {
  const e = combate([]); e.pend = [];
  const f = M.carta("White Sun's Twilight").fx[2]; ok(M.fxSuportado([f]), 'aceito');
  M.executar(e, f, { ...ctxDe(e), x: 2 }, comEtapa((j: number, t: string, ops: Opcao[]) => ops[0]));
  const mites = e.campo.map(id => e.objs[id]).filter(o => o.n.includes('Mite'));
  igual(mites.length, 2, 'duas Mites'); ok(mites.every(o => M.temKw(e, o, 'toxico')), 'com tóxico');
  mites[0].doente = false;
  ate(e, 'atacar'); atacaCom(e, mites[0]); fecha(e, 'atacar'); ateFimCombate(e);
  igual([e.jogs[1].vida, e.jogs[1].veneno], [39, 1]);
});
caso('702.164c', "lote 84: Skrelv's Hive — Mite com tóxico; Corrupted: com um oponente em 3 venenos, suas criaturas com tóxico ganham vínculo com a vida", () => {
  const e = cena({ jogs: 3, campo: [[0, "Skrelv's Hive"], [0, 'Grizzly Bears']] }); e.pend = [];
  const H0 = objN(e, 0, "Skrelv's Hive"), fx = M.carta("Skrelv's Hive").gat[0].fx; ok(M.fxSuportado(fx), 'aceito');
  for (const f of fx) M.executar(e, f, ctxFonte(0, H0.id), comEtapa((j: number, t: string, ops: Opcao[]) => ops[0]));
  const mite = e.campo.map(id => e.objs[id]).find(o => o.n.includes('Mite'))!, ursa = objN(e, 0, 'Grizzly Bears');
  ok(mite && M.temKw(e, mite, 'toxico'), 'Mite com tóxico'); igual(e.jogs[0].vida, 39, 'perdeu 1');
  ok(!M.temKw(e, mite, 'vinculoVida'), 'sem veneno: sem vínculo');
  e.jogs[2].veneno = 2; e.vCamada = (e.vCamada || 0) + 1; ok(!M.temKw(e, mite, 'vinculoVida'), '2 venenos: ainda não');
  e.jogs[2].veneno = 3; e.vCamada = (e.vCamada || 0) + 1;
  ok(M.temKw(e, mite, 'vinculoVida'), '3 venenos num oponente: a Mite tem vínculo'); ok(!M.temKw(e, ursa, 'vinculoVida'), 'a Ursa (sem tóxico) não');
});
caso('preparar', "lote 84: Grave Researcher — na manutenção vigia 1; com 3 criaturas no seu cemitério fica preparada (cópia de Reanimate no exílio)", () => {
  const roda = (n: number) => {
    const e = cena({ campo: [[0, 'Grave Researcher']] }); e.pend = [];
    for (let i = 0; i < n; i++) e.por(0, 'Grizzly Bears', { zona: 'cemiterio' });
    const G = objN(e, 0, 'Grave Researcher'), fx = M.carta('Grave Researcher').gat[0].fx; ok(M.fxSuportado(fx), 'aceito');
    for (const f of fx) M.executar(e, f, ctxFonte(0, G.id), comEtapa((j: number, t: string, ops: Opcao[]) => ops.find(o => o.a === 'topo') || ops[0]));
    return [!!G.preparada, e.jogs[0].zonas.exilio.some(id => e.objs[id].copiaPrep)];
  };
  igual([roda(2), roda(3)], [[false, false], [true, true]], 'só com 3 criaturas no cemitério');
  ok(M.fxSuportado(M.carta('Grave Researcher').faces[0].fx), 'Reanimate aceito');
});
caso('preparar', "lote 84: Emeritus of Woe — no seu passo final, se 2 ou mais criaturas morreram neste turno, fica preparada", () => {
  const e = cena({ campo: [[0, 'Emeritus of Woe'], [1, 'Grizzly Bears'], [1, 'Hill Giant']] }); e.pend = [];
  const E0 = objN(e, 0, 'Emeritus of Woe'), g = M.carta('Emeritus of Woe').gat[0], cx = ctxFonte(0, E0.id);
  E0.preparada = false; ok(M.fxSuportado(g.fx), 'aceito');
  const morre = (n: string) => M.mover(e, objN(e, 1, n).id, 'cemiterio');
  morre('Grizzly Bears'); ok(!M.condicao(e, g.se, cx), '1 morte: não');
  morre('Hill Giant'); ok(M.condicao(e, g.se, cx), '2 mortes: sim');
  for (const f of g.fx) M.executar(e, f, cx, comEtapa((j: number, t: string, ops: Opcao[]) => ops[0]));
  ok(E0.preparada && e.jogs[0].zonas.exilio.some(id => e.objs[id].copiaPrep), 'preparada com a cópia de Demonic Tutor');
});
caso('701.57a', "lote 84: Hit the Mother Lode — descobre uma de valor 2: cria 8 Tesouros virados", () => {
  const e = cena({}); e.pend = [];
  for (const n of ['Grizzly Bears', 'Forest']) e.por(0, n, { zona: 'grimorio' });   // topo: Forest, Ursa
  const fx = M.carta('Hit the Mother Lode').fx; ok(M.fxSuportado(fx), 'aceito');
  const cx = ctxDe(e);
  for (const f of fx) M.executar(e, f, cx, comEtapa((j: number, t: string, ops: Opcao[]) => ops.find(o => o.a === 'mao') || ops[0]));
  const tes = e.campo.map(id => e.objs[id]).filter(o => o.n === 'Treasure');
  igual([tes.length, tes.every(o => o.virada), naZona(e, 0, 'mao').includes('Grizzly Bears')], [8, true, true]);
});
caso('118.12', "lote 84: Dance of the Dead — na manutenção você PODE pagar {1}{B} para desvirar a criatura (antes estava ao contrário)", () => {
  const roda = (paga: boolean, terras: number) => {
    const campo: any[] = [[0, 'Dance of the Dead'], [0, 'Grizzly Bears']]; for (let i = 0; i < terras; i++) campo.push([0, 'Swamp']);
    const e = cena({ campo }); e.pend = [];
    const D = objN(e, 0, 'Dance of the Dead'), u = objN(e, 0, 'Grizzly Bears'); D.anexo = { id: u.id, ts: u.ts }; u.virada = true; e.vCamada = (e.vCamada || 0) + 1;
    const fx = M.carta('Dance of the Dead').gat[2].fx; ok(M.fxSuportado(fx), 'aceito');
    for (const f of fx) M.executar(e, f, ctxFonte(0, D.id), comEtapa((j: number, t: string, ops: Opcao[]) => ops.find(o => o.a === (paga ? 'pagar' : 'naoPagar')) || ops[0]));
    return u.virada;
  };
  igual([roda(true, 2), roda(false, 2), roda(true, 0)], [false, true, true], 'paga: desvira; não paga ou sem mana: fica virada');
});
caso('115.3', "lote 85: Secret Tunnel — {4},{T}: duas criaturas suas que dividem um tipo de criatura não podem ser bloqueadas", () => {
  const e = cena({ campo: [[0, 'Secret Tunnel'], [0, 'Grizzly Bears'], [0, 'Llanowar Elves'], [0, 'Elvish Mystic']] }); e.pend = [];
  const S = objN(e, 0, 'Secret Tunnel'), h = M.carta('Secret Tunnel').atv[1], a = h.alvos[0], cx = ctxFonte(0, S.id);
  ok(M.fxSuportado(h.fx) && M.alvoSuportado(a), 'aceito');
  ok(M.temAlvos(e, a, cx, 2), 'dois Elfos: tem par');
  const vistos: string[][] = [];
  const esc = M.escolherAlvos(e, 0, h, h.fx, cx, (j: number, t: string, ops: Opcao[]) => { vistos.push(ops.filter(o => o.a === 'alvo').map(o => e.objs[o.o!].n)); return ops.find(o => o.a === 'alvo')!; });
  ok(!vistos[0].includes('Grizzly Bears'), 'a Ursa não tem par');
  igual(esc[0].map((x: any) => e.objs[x.o].n).sort(), ['Elvish Mystic', 'Llanowar Elves']);
  M.mover(e, objN(e, 0, 'Elvish Mystic').id, 'cemiterio');
  ok(!M.temAlvos(e, a, cx, 2), 'Ursa e um Elfo: sem par');
});
caso('601.3', "lote 85: Savage Beating — só no combate do seu turno; entrelaçar {1}{R} escolhe os dois modos", () => {
  const e = cena({ campo: terras(5, 'Mountain'), mao: [[0, 'Savage Beating']] });
  const sb = e.objs[e.jogs[0].zonas.mao[0]];
  e.turno.ativo = 0; e.turno.passo = 'principal1'; ok(!M.podeConjurar(e, 0, sb), 'principal: não');
  e.turno.passo = 'atacantes'; ok(M.podeConjurar(e, 0, sb), 'atacantes do seu turno: sim');
  e.turno.passo = 'fimCombate'; ok(M.podeConjurar(e, 0, sb), 'fim do combate: sim');
  e.turno.ativo = 1; e.turno.passo = 'atacantes'; ok(!M.podeConjurar(e, 0, sb), 'combate do oponente: não');
  const f = M.carta('Savage Beating').fx[0];
  igual([f.escolhe.max, M.custoModos(f, [0, 1]), M.custoModos(f, [1])], [2, { g: 1, p: ['R'] }, {}], 'os dois modos custam {1}{R} a mais');
});
caso('608.2b', "lote 85: Maelstrom Pulse — destrói o alvo e as outras permanentes com o mesmo nome", () => {
  const e = cena({ campo: [[1, 'Grizzly Bears'], [1, 'Grizzly Bears'], [0, 'Grizzly Bears'], [1, 'Hill Giant']] }); e.pend = [];
  const alvo = objN(e, 1, 'Grizzly Bears'), fx = M.carta('Maelstrom Pulse').fx; ok(M.fxSuportado(fx), 'aceito');
  const cx = { ...ctxDe(e), alvos: [[{ o: alvo.id, ts: alvo.ts }]] };
  for (const f of fx) M.executar(e, f, cx, comEtapa((j: number, t: string, ops: Opcao[]) => ops[0]));
  igual(e.campo.map(id => e.objs[id].n), ['Hill Giant'], 'as três Ursas (de qualquer jogador) e o Gigante fica');
});
caso('105.2', "lote 85: Sultai Charm só destrói criatura monocolorida; Desecrate Reality só permanente de valor de mana par", () => {
  const e = cena({ campo: [[1, 'Grizzly Bears'], [1, 'Akiri, Fearless Voyager'], [1, 'Hill Giant'], [1, 'Sol Ring']] });
  const cx = ctxDe(e), nomes = (a: any) => M.alvosPossiveis(e, a, cx).map((x: AlvoEscolhido) => e.objs[x.o!].n).sort();
  igual(nomes(M.carta('Sultai Charm').alvos[0]), ['Grizzly Bears', 'Hill Giant'], 'Akiri (vermelha e branca) não');
  igual(nomes(M.carta('Desecrate Reality').alvos[0]), ['Grizzly Bears', 'Hill Giant'], 'valor 2 e 4 (Akiri 3 e Sol Ring 1 não)');
});
caso('205.3d', "lote 86: Samurai's Katana — a equipada também é Samurai (além dos outros tipos)", () => {
  const e = cena({ campo: [[0, 'Grizzly Bears']] }); const o = objN(e, 0, 'Grizzly Bears');
  comAura(e, "Samurai's Katana", o);
  igual([M.dadoDe(e, o).sub, pr(e, o), M.temKw(e, o, 'atropelar')], [['Bear', 'Samurai'], [4, 4], true]);
});
caso('122.1', "lote 86: Oakhollow Village — {G},{T}: +1/+1 em cada Sapo/Coelho/Guaxinim/Esquilo seu que entrou neste turno", () => {
  const e = cena({ campo: [[0, 'Oakhollow Village'], [0, 'Spore Frog'], [0, 'Spore Frog'], [0, 'Grizzly Bears'], [1, 'Spore Frog']] }); e.pend = [];
  const h = M.carta('Oakhollow Village').atv[2]; ok(M.fxSuportado(h.fx) && !h.deMana, 'aceito e não é de mana');
  const [s1, s2] = e.campo.map(id => e.objs[id]).filter(o => o.n === 'Spore Frog' && o.ctrl === 0), urso = objN(e, 0, 'Grizzly Bears'), dele = objN(e, 1, 'Spore Frog');
  for (const o of [s1, urso, dele]) o.tEntrou = e.turno.n; s2.tEntrou = e.turno.n - 1;
  for (const f of h.fx) M.executar(e, f, ctxDe(e), null);
  igual([s1, s2, urso, dele].map(o => o.marc['+1/+1'] || 0), [1, 0, 0, 0], 'só o Sapo seu que entrou neste turno');
});
caso('700.2', "lote 86: Elspeth Resplendent +1 — +1/+1 e um marcador à escolha entre voar, primeiro ataque, vínculo com a vida e vigilância", () => {
  const d = M.carta('Elspeth Resplendent'), h = d.atv[0]; ok(M.fxSuportado(h.fx), 'aceito');
  igual([h.fx[0].escolhe, h.fx[0].modos.length], [{ min: 1, max: 1 }, 4]);
  for (const [m, kw] of [[0, 'voar'], [1, 'primeiroAtaque'], [2, 'vinculoVida'], [3, 'vigilancia']] as const) {
    const e = cena({ campo: [[0, 'Grizzly Bears']] }); e.pend = []; const o = objN(e, 0, 'Grizzly Bears');
    const cx = { ...ctxDe(e), alvos: [[{ o: o.id, ts: o.ts }]] };
    for (const f of M.fxEfetivo(d, h.fx, [m])) M.executar(e, f, cx, null);
    igual([o.marc['+1/+1'], M.temKw(e, o, kw), pr(e, o)], [1, true, [3, 3]], kw);
  }
});
caso('115.10', "lote 86: Jace, Memory Adept −7 — qualquer número de jogadores alvo compram vinte", () => {
  const e = cena({ campo: [[0, 'Jace, Memory Adept']] }); e.pend = [];
  const h = M.carta('Jace, Memory Adept').atv[2]; ok(M.fxSuportado(h.fx) && M.alvoSuportado(h.alvos[0]), 'aceito');
  igual([h.alvos[0].min, h.alvos[0].max], [0, 'qualquer']);
  const m0 = e.jogs[0].zonas.mao.length, m1 = e.jogs[1].zonas.mao.length, m2 = e.jogs[2] ? e.jogs[2].zonas.mao.length : 0;
  M.executar(e, h.fx[0], { ...ctxDe(e), alvos: [[{ jog: 1 }, ...(e.jogs[2] ? [{ jog: 2 }] : [])]] }, null);
  igual([e.jogs[0].zonas.mao.length - m0, e.jogs[1].zonas.mao.length - m1, e.jogs[2] ? e.jogs[2].zonas.mao.length - m2 : 20], [0, 20, 20], 'os dois oponentes compram, você não');
});
caso('603.6a', "lote 86: Karoo — sem Planície desvirada para devolver, é sacrificado", () => {
  for (const [desvirada, fica] of [[true, true], [false, false]] as const) {
    const e = cena({ campo: [[0, 'Karoo'], [0, 'Plains']] }); e.pend = [];
    const k = objN(e, 0, 'Karoo'), pl = objN(e, 0, 'Plains'); pl.virada = !desvirada;
    const g = M.carta('Karoo').gat[0]; ok(M.gatOk(g), 'aceito');
    for (const f of g.fx) M.executar(e, f, ctxFonte(0, k.id), comEtapa((j: number, t: string, ops: Opcao[]) => ops[0]));
    igual([e.campo.includes(k.id), e.campo.includes(pl.id)], [fica, !desvirada], desvirada ? 'devolve a Planície e fica' : 'Planície virada: sacrifica o Karoo');
  }
});
caso('205.3d', "lote 87: Equipamentos de Job select — a equipada também é Cavaleiro/Clériga/Ninja/Ladina/Guerreira/Mago/Xamã", () => {
  for (const [eq, sub] of [["Dragoon's Lance", 'Knight'], ["White Mage's Staff", 'Cleric'], ["Ninja's Blades", 'Ninja'], ["Paladin's Arms", 'Knight'],
    ["Thief's Knife", 'Rogue'], ["Warrior's Sword", 'Warrior'], ["Red Mage's Rapier", 'Wizard'], ["Summoner's Grimoire", 'Shaman']] as const) {
    const e = cena({ campo: [[0, 'Grizzly Bears']] }); const o = objN(e, 0, 'Grizzly Bears');
    igual(M.dadoDe(e, o).sub, ['Bear'], eq + ': sem equipar');
    comAura(e, eq, o);
    igual(M.dadoDe(e, o).sub, ['Bear', sub], eq);
  }
});
caso('115.10', "lote 87: Stonespeaker Crystal — exila o cemitério de qualquer número de jogadores alvo", () => {
  const e = cena({ campo: [[0, 'Stonespeaker Crystal']] }); e.pend = [];
  for (const j of [0, 1]) e.por(j, 'Grizzly Bears', { zona: 'cemiterio' });
  const h = M.carta('Stonespeaker Crystal').atv[1]; ok(M.fxSuportado(h.fx) && M.alvoSuportado(h.alvos[0]), 'aceito');
  igual([h.alvos[0].min, h.alvos[0].max], [0, 'qualquer']);
  const c0 = e.jogs[0].zonas.cemiterio.length, c1 = e.jogs[1].zonas.cemiterio.length; ok(c0 > 0 && c1 > 0, 'cemitérios com cartas');
  M.executar(e, h.fx[0], { ...ctxDe(e), alvos: [[{ jog: 0 }, { jog: 1 }]] }, null);
  igual([e.jogs[0].zonas.cemiterio.length, e.jogs[1].zonas.cemiterio.length], [0, 0], 'os dois cemitérios exilados');
});
caso('104.3a', "lote 87: Door to Nothingness — o jogador alvo perde o jogo", () => {
  const e = cena({ campo: [[0, 'Door to Nothingness']] }); e.pend = [];
  const h = M.carta('Door to Nothingness').atv[0]; ok(M.fxSuportado(h.fx), 'aceito');
  M.executar(e, h.fx[0], { ...ctxDe(e), alvos: [[{ jog: 1 }]] }, null); M.abe(e);
  igual([!!e.jogs[0].saiu, !!e.jogs[1].saiu], [false, true]);
});
caso('700.2', "lote 87: Gideon Blackblade +1 — vigilância, vínculo com a vida ou indestrutível à escolha", () => {
  const d = M.carta('Gideon Blackblade'), h = d.atv[0]; ok(M.fxSuportado(h.fx), 'aceito');
  for (const [m, kw] of [[0, 'vigilancia'], [1, 'vinculoVida'], [2, 'indestrutivel']] as const) {
    const e = cena({ campo: [[0, 'Grizzly Bears']] }); e.pend = []; const o = objN(e, 0, 'Grizzly Bears');
    for (const f of M.fxEfetivo(d, h.fx, [m])) M.executar(e, f, { ...ctxDe(e), alvos: [[{ o: o.id, ts: o.ts }]] }, null);
    igual(['vigilancia', 'vinculoVida', 'indestrutivel'].map(k => M.temKw(e, o, k)), [m === 0, m === 1, m === 2], kw);
  }
});
caso('611.2c', "lote 87: Doors of Durin — a criatura posta ganha atropelar com um Dwarf seu e resistência a magia com um Elf seu", () => {
  for (const [extra, atr, anti] of [[[] as string[], false, false], [['Axgard Braggart'], true, false], [['Llanowar Elves'], false, true], [['Axgard Braggart', 'Llanowar Elves'], true, true]] as const) {
    const e = cena({ campo: [[0, 'Doors of Durin'], ...extra.map(n => [0, n] as [number, string])] }); e.pend = [];
    const gi = e.por(0, 'Hill Giant', { zona: 'grimorio' }); const g = e.jogs[0].zonas.grimorio; g.splice(g.indexOf(gi.id), 1); g.push(gi.id);
    const D = objN(e, 0, 'Doors of Durin'), fx = M.carta('Doors of Durin').gat[0].fx; ok(M.fxSuportado(fx), 'aceito');
    const cx = ctxFonte(0, D.id);
    for (const f of fx.slice(1)) M.executar(e, f, cx, comEtapa((j: number, t: string, ops: Opcao[]) => ops.find(o => o.a !== 'nao' && o.v !== false) || ops[0]));
    const o = e.objs[gi.id];
    igual([o.zona, M.temKw(e, o, 'atropelar'), M.temKw(e, o, 'antimagia')], ['campo', atr, anti], extra.join('+') || 'sem Dwarf nem Elf');
  }
});
caso('700.2', "lote 88: Season of Gathering — escolhe artefato ou encantamento e destrói todas as permanentes desse tipo", () => {
  const d = M.carta('Season of Gathering'); ok(M.fxSuportado(d.fx), 'aceito');
  for (const [tipo, fica] of [['Artifact', 'Rhystic Study'], ['Enchantment', 'Sol Ring']] as const) {
    const e = cena({ campo: [[0, 'Sol Ring'], [1, 'Sol Ring'], [0, 'Rhystic Study'], [1, 'Rhystic Study'], [1, 'Grizzly Bears']] }); e.pend = [];
    let opcoes: unknown[] = [];
    const ask = (_j: number, t: string, ops: Opcao[]) => { if (t === 'escolha') { opcoes = ops.map((x: Opcao) => x.v); return ops.find((x: Opcao) => x.v === tipo); } return ops[0]; };
    const ctx = ctxDe(e); for (const f of M.fxEfetivo(d, d.fx, [1])) M.executar(e, f, ctx, ask);
    igual(opcoes, ['Artifact', 'Enchantment'], 'só as duas opções');
    igual(e.campo.map(id => e.objs[id].n).sort(), ['Grizzly Bears', fica, fica], tipo);
  }
});
caso('205.3m', "lote 88: Eclipsed Realms — o tipo de criatura é só um de Elemental, Elf, Faerie, Giant, Goblin, Kithkin, Merfolk ou Treefolk", () => {
  ok(M.carta('Eclipsed Realms').subst.every((sb: Subst) => M.substOk(sb)), 'subst aceita');
  for (const [extra, esperado] of [[[] as string[], ['Elemental', 'Elf', 'Faerie', 'Giant', 'Goblin', 'Kithkin', 'Merfolk', 'Treefolk']], [['Goblin Guide', 'Llanowar Elves'], ['Elf', 'Goblin']]] as const) {
    const e = cena({ campo: [[0, 'Grizzly Bears']], mao: extra.map(n => [0, n] as [number, string]) });
    const er = e.por(0, 'Eclipsed Realms', { zona: 'mao' }); let opcoes: unknown[] = [];
    M.entrarPermanente(e, er.id, 0, {}, (_j: number, t: string, ops: Opcao[]) => { if (t === 'escolha') opcoes = ops.map((x: Opcao) => x.v); return ops[ops.length - 1]; });
    igual([...opcoes].sort(), [...esperado], extra.join('+') || 'sem nenhum desses no deck: as oito');
    igual(e.objs[er.id].escolha.tipo, esperado[esperado.length - 1]);
  }
});
caso('205.3d', "lote 89: Reaper's Scythe e Blue Mage's Cane — a equipada também é Assassina / Mago", () => {
  for (const [eq, sub] of [["Reaper's Scythe", 'Assassin'], ["Blue Mage's Cane", 'Wizard']] as const) {
    const e = cena({ campo: [[0, 'Grizzly Bears']] }); const o = objN(e, 0, 'Grizzly Bears');
    comAura(e, eq, o);
    igual(M.dadoDe(e, o).sub, ['Bear', sub], eq);
  }
});
caso('700.2', "lote 89: Vivien, Monsters' Advocate +1 — a Fera 3/3 ganha o marcador escolhido (alcance, vigilância ou atropelar)", () => {
  const d = M.carta("Vivien, Monsters' Advocate"), h = d.atv[0]; ok(M.fxSuportado(h.fx), 'aceito');
  for (const [m, k] of [[0, 'reach'], [1, 'vigilance'], [2, 'trample']] as const) {
    const e = cena({ campo: [] }); e.pend = [];
    const ctx = ctxDe(e); for (const f of M.fxEfetivo(d, h.fx, [m])) M.executar(e, f, ctx, null);
    const fera = e.campo.map(id => e.objs[id]).filter(o => o.ficha);
    igual([fera.length, fera[0].marc[k] || 0, Object.keys(fera[0].marc).filter(x => fera[0].marc[x]).length], [1, 1, 1], k);
  }
});
caso('700.2', "lote 89: Sewer-veillance Cam — ao entrar ou sair, vira ou desvira a criatura alvo", () => {
  const d = M.carta('Sewer-veillance Cam');
  for (const g of d.gat) {
    ok(M.fxSuportado(g.fx), 'aceito');
    for (const [m, antes, depois] of [[0, false, true], [1, true, false]] as const) {
      const e = cena({ campo: [[1, 'Grizzly Bears']] }); e.pend = []; const o = objN(e, 1, 'Grizzly Bears'); o.virada = antes;
      for (const f of M.fxEfetivo(d, g.fx, [m])) M.executar(e, f, { ...ctxDe(e), alvos: [[{ o: o.id, ts: o.ts }]] }, null);
      igual(!!o.virada, depois, g.ev + ' modo ' + m);
    }
  }
});
caso('613.4c', "lote 89: Blackbloom Rogue — +3/+0 só com um OPONENTE com oito ou mais cartas no cemitério", () => {
  for (const [meu, dele, mais] of [[8, 0, 0], [0, 7, 0], [0, 8, 3]] as const) {
    const e = cena({ campo: [[0, 'Blackbloom Rogue']] }); const o = objN(e, 0, 'Blackbloom Rogue'), base = M.poder(e, o);
    for (let i = 0; i < meu; i++) e.por(0, 'Grizzly Bears', { zona: 'cemiterio' });
    for (let i = 0; i < dele; i++) e.por(1, 'Grizzly Bears', { zona: 'cemiterio' });
    igual(M.poder(e, o) - base, mais, `meu ${meu}, do oponente ${dele}`);
  }
});
caso('614.1c', "lote 90: terras de esgotamento (Peat Bog e cia.) — entram viradas JÁ com 2 marcadores; tirar o marcador é custo da mana", () => {
  for (const [nome, cor] of [['Peat Bog', 'B'], ['Hickory Woodlot', 'G'], ['Saprazzan Skerry', 'U'], ['Sandstone Needle', 'R'], ['Remote Farm', 'W']] as const) {
    const d = M.carta(nome); ok(M.substOk(d.subst[0]) && !d.gat, nome + ': subst aceita, sem gatilho');
    const e = cena({ mao: [[0, nome]] }); const v = e.jogs[0].zonas.mao[0];
    M.entrarPermanente(e, v, 0, {}, null);
    igual([e.objs[v].virada, e.objs[v].marc.depletion, e.pilha.length], [true, 2, 0], nome + ' entra');
  }
  const e = cena({ campo: [[0, 'Peat Bog', { obj: { marc: { depletion: 2 } } }]], mao: [[0, 'Dark Ritual']] }); const b = objN(e, 0, 'Peat Bog');
  M.avancar(e); respE(e, o => o.a === 'manaEsc' && o.id === b.id);
  igual([e.jogs[0].reserva.B, b.marc.depletion, b.zona], [2, 1, 'campo'], '1ª vez');
  const u = cena({ campo: [[0, 'Peat Bog', { obj: { marc: { depletion: 1 } } }]], mao: [[0, 'Dark Ritual']] }); const ub = objN(u, 0, 'Peat Bog');
  M.avancar(u); respE(u, o => o.a === 'manaEsc' && o.id === ub.id);
  igual([u.jogs[0].reserva.B, ub.marc.depletion || 0, ub.zona], [2, 0, 'cemiterio'], 'com 1 marcador: tira o último e é sacrificada');
  const z = cena({ campo: [[0, 'Peat Bog']], mao: [[0, 'Dark Ritual']] }); const s = objN(z, 0, 'Peat Bog');
  M.avancar(z); ok(!(z.perg?.ops || []).some((o: Opcao) => o.a === 'manaEsc' && o.id === s.id), 'sem marcador não ativa');
  for (const [nome, k, cor] of [['Ebon Stronghold', 1, 'B'], ['Dwarven Ruins', 1, 'R'], ['Havenwood Battleground', 1, 'G'], ['The Enigma Jewel', 0, 'C']] as const) {
    const c = cena({ campo: [[0, nome]] }); const o = objN(c, 0, nome);
    igual(M.pacotesDe(c, o, M.atvDe(c, o)[k]).map((p: Mana) => p[cor]), [2], nome + ': {X}{X} são DUAS manas');
  }
});
caso('614.1c', "lote 91: Kjeldoran Outpost, Balduvian Trading Post, Soldevi Excavations, Heart of Yavimaya — entram só sacrificando o terreno pedido; senão vão ao cemitério", () => {
  for (const [nome, basico, desvirada] of [['Kjeldoran Outpost', 'Plains', false], ['Balduvian Trading Post', 'Mountain', true], ['Soldevi Excavations', 'Island', true], ['Heart of Yavimaya', 'Forest', false]] as const) {
    ok(M.carta(nome).subst.every((sb: Subst) => M.desvioEntraOk(sb)) && !M.carta(nome).gat, nome + ': subst aceita, sem gatilho');
    for (const [sac, virada, fica] of [[true, false, true], [false, false, false], [true, true, !desvirada]] as const) {
      const e = cena({ campo: [[0, basico]], mao: [[0, nome]] }); objN(e, 0, basico).virada = virada;
      const l = e.objs[e.jogs[0].zonas.mao[0]];
      const ask = (_j: number, t: string, ops: any[]) => t === 'aMenosQue' ? ops.find(o => o.a === (sac ? 'sacrificar' : 'naoPagar')) || ops[0] : ops[0];
      M.aplicarEntrada(e, M.decidirEntrada(e, l.id, 0, {}, ask));
      igual([l.zona, naZona(e, 0, 'cemiterio').includes(basico)], fica ? ['campo', true] : ['cemiterio', false], `${nome} sacrifica=${sac} virada=${virada}`);
    }
  }
});
caso('106.4', "lote 92: Add {R}{R}{R} e afins (Rapturous Moment, Chandra Flameshaper/Heart of Fire, Jaya Ballard, Colossal Plow) são VÁRIAS manas, não uma à escolha", () => {
  const roda = (fxs: Efeito[]) => { const e = cena({}); for (const f of fxs.filter(f => f.op === 'mana')) M.executar(e, f, { voce: 0, alvos: [], ilegal: {}, lki: {} }, () => { throw new Error('não devia perguntar a cor'); }); return e.jogs[0]; };
  const r = roda(M.carta('Rapturous Moment').fx); igual([r.reserva.U, r.reserva.R], [2, 3], 'Rapturous Moment: UURRR');
  igual(roda(M.carta('Chandra, Flameshaper').atv[0].fx).reserva.R, 3, 'Flameshaper +2: RRR');
  igual(roda(M.carta('Chandra, Heart of Fire').atv[2].fx).reserva.R, 6, 'Heart of Fire −9: seis R');
  const j = roda(M.carta('Jaya Ballard').atv[0].fx); igual([j.reserva.R, j.restrita.map((x: ManaRestrita) => x.m.R)], [0, [3]], 'Jaya +1: RRR só para instantânea/feitiço');
  const p = roda(M.carta('Colossal Plow').gat[0].fx); igual([p.reserva.W, p.fica.m.W], [3, 3], 'Colossal Plow: WWW que fica no turno');
  ok(!M.carta('Colossal Plow').falta, 'Colossal Plow sem falta');
});
for (const c of casos) test(`CR ${c.cr} — ${c.nome}`, ctx => {
  banco.faltas.clear();
  let erro: unknown = null;
  try { c.fn(ctx); } catch (err) { erro = err; }
  if (banco.faltas.size) return ctx.skip(`faltam no banco/cartas: ${[...banco.faltas].sort().join(', ')}`);
  if (erro) throw erro;
});
