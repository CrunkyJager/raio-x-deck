// src/motor/testes/prova/mesa-wraith21-22.test.ts — WRAITHSEER nuvem 21/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, reprovada, cena, M, ok, igual, noCampo, objN, conj, resolveTudo, andaAte, ate, atacaCom, fecha } from './ajuda';
const URSO = 'Grizzly Bears';
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const semBloqueio = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : sim(p);

// ── família "ataque a jogador" no atacantesDeclarados: aJogador confere o alvo de cada atacante (506.2) ──
const DS = "Dollmaker's Shop";
const fichasToy = (e: any) => noCampo(e, 0).filter(n => e.campo.some((id: number) => e.objs[id].n === n && (e.objs[id].sub || []).includes('Toy'))).length;
for (const pw of [false, true]) prova(DS, `não-Toy sua ataca ${pw ? 'um planeswalker: não cria (controle)' : 'um jogador: cria um Toy 1/1'}`, () => {
  const e = cena({ campo: [[0, DS], [0, URSO], ...(pw ? [[1, 'Jace Reawakened']] : [])] }); M.porPorta(e, objN(e, 0, DS), 'e', true); const u = objN(e, 0, URSO); u.doente = false;
  const antes = e.campo.length; ate(e, 'atacar'); atacaCom(e, u, pw ? { o: objN(e, 1, 'Jace Reawakened').id } : { jog: 1 }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio);
  igual(e.campo.length - antes, pw ? 0 : 1, 'fichas criadas');
});
prova(DS, 'regra: um atacante no planeswalker e outro no jogador: o gatilho "attack a player" dispara uma vez', () => {
  const e = cena({ campo: [[0, DS], [0, URSO], [0, 'Hill Giant'], [1, 'Jace Reawakened']] }); M.porPorta(e, objN(e, 0, DS), 'e', true);
  const u = objN(e, 0, URSO), h = objN(e, 0, 'Hill Giant'); u.doente = h.doente = false; const antes = e.campo.length;
  ate(e, 'atacar'); atacaCom(e, u, { o: objN(e, 1, 'Jace Reawakened').id }); atacaCom(e, h); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio);
  igual(e.campo.length - antes, 1, 'uma ficha');
});

// ── família "entra sem ser jogado": o evento zona do jogar terreno leva jogado (305.1); gatilho entra com naoJogado ──
const DG = 'Deep Gnome Terramancer', PE = 'Path to Exile';
const planicies = (e: any) => noCampo(e, 0).filter(n => n === 'Plains').length;
prova(DG, 'terreno do oponente entra por efeito (Path to Exile): pode buscar uma Plains para o campo', () => {
  const e = cena({ campo: [[0, DG], [0, 'Plains'], [1, URSO]], mao: [[0, PE]] }); e.por(0, 'Plains', { zona: 'grimorio' }); e.por(1, 'Plains', { zona: 'grimorio' });
  M.avancar(e); conj(e, PE); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === URSO) : p.tipo === 'talvez' ? 0 : -1);
  igual(noCampo(e, 1).length, 1, 'oponente buscou um básico'); igual(planicies(e), 2, 'eu busquei uma Plains');
});
prova(DG, 'controle: o oponente JOGA um terreno: não dispara', () => {
  const e = cena({ campo: [[0, DG]], mao: [[1, 'Plains']] }); e.por(0, 'Plains', { zona: 'grimorio' });
  andaAte(e, 'principal1', sim); for (let k = 0; k < 4 && e.turno.ativo !== 1; k++) { andaAte(e, 'final', sim); andaAte(e, 'principal1', sim); }
  igual(e.turno.ativo, 1, 'turno do oponente'); M.avancar(e); ok(e.perg && e.perg.ops.some((o: any) => o.a === 'terreno'), 'pode jogar');
  M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'terreno')); resolveTudo(e, sim);
  igual([noCampo(e, 1).includes('Plains'), planicies(e)], [true, 0]);
});

// ── família "mágica conjurada da zona X custa a mais/menos": reduzCusto/aumentaCusto com filtro passam a ler o de (601.2f) ──
const DA = 'Doc Aurlock, Grizzled Genius', AI = 'Aven Interrupter', DIV = 'Divination';
const custoEm = (e: any, j: number, zona: string) => { const o = e.por(j, DIV, { zona }); return M.custoComImposto(e, o).g || 0; };
prova(DA, 'mágica sua do cemitério ou do exílio custa {2} a menos; da mão não (controle)', () => {
  const e = cena({ campo: [[0, DA]] });
  igual([custoEm(e, 0, 'mao'), custoEm(e, 0, 'cemiterio'), custoEm(e, 0, 'exilio')], [2, 0, 0]);
});
prova(AI, 'mágica do oponente do cemitério ou do exílio custa {2} a mais; da mão, ou a minha, não', () => {
  const e = cena({ campo: [[0, AI]] });
  igual([custoEm(e, 1, 'mao'), custoEm(e, 1, 'cemiterio'), custoEm(e, 1, 'exilio'), custoEm(e, 0, 'exilio')], [2, 4, 4, 2]);
});

// ── família "anulada vai ao exílio suspensa": anular com para exilio + suspender N (marcadores de tempo; ganha suspender, 702.62) ──
const passa = (e: any) => e.perg.ops.findIndex((o: any) => o.a === 'passar');
const oponenteConjura = (e: any, nome: string) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < 2; i++) e.por(1, 'Forest'); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    const k = e.perg.j === 1 && e.perg.tipo === 'acao' ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    M.responder(e, k >= 0 ? k : passa(e), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome); if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
  for (let g = 0; e.perg && e.perg.j !== 0 && g < 10; g++) M.responder(e, passa(e), (x: any) => x.perg && x.perg.j === 0);
};
for (const [n, susp] of [['Delay', true], ['Counterspell', false]] as const) prova('Delay', `${susp ? '' : 'controle (Counterspell): '}anula a mágica ${susp ? 'e ela vai ao exílio com três marcadores de tempo, suspensa' : 'e ela vai ao cemitério'}`, () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Island']], mao: [[0, n]] }); oponenteConjura(e, URSO);
  conj(e, n); resolveTudo(e);
  const u = [...e.jogs[1].zonas.exilio, ...e.jogs[1].zonas.cemiterio].map((id: number) => e.objs[id]).find((o: any) => o.n === URSO);
  ok(u, 'saiu da pilha'); igual([u!.zona, (u!.marc as any).time || 0, !!M.suspensa(e, u!)], susp ? ['exilio', 3, true] : ['cemiterio', 0, false]);
});
prova('Delay', 'regra: a carta sem suspender ganha suspender: na manutenção do dono perde um marcador de tempo (702.62a)', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Island']], mao: [[0, 'Delay']] }); oponenteConjura(e, URSO); conj(e, 'Delay'); resolveTudo(e);
  const u = e.objs[e.jogs[1].zonas.exilio.find((id: number) => e.objs[id].n === URSO)!];
  for (let k = 0; k < 8 && !(e.turno.ativo === 1 && e.turno.passo === 'compra'); k++) andaAte(e, e.turno.passo === 'compra' ? 'principal1' : 'compra', sim);
  igual([e.turno.ativo, (u.marc as any).time], [1, 2], 'tirou um na manutenção do oponente');
});

// ── família "repete enquanto o dado deixa, e você pode": repetirTalvez enquanto + perguntaTambem; juntaCriadas (o atrasado exila todas) ──
const DL = 'Delina, Wild Mage';
const comDados = (e: any, vs: number[]) => { const a = M.aleat; let k = 0; M.aleat = (x: any) => k < vs.length ? (vs[k++] - 0.5) / 20 : a(x); return () => { M.aleat = a; }; };
for (const [vs, n] of [[[19, 16, 3], 3], [[7], 1], [[18], 1]] as const) prova(DL, `ataca, dados ${vs.join(',')}${vs.length === 1 && vs[0] >= 15 ? ' e não quer rolar de novo' : ''}: ${n} cópia(s) atacando; no fim do combate todas exiladas`, () => {
  const e = cena({ campo: [[0, DL], [0, URSO]] }); const d = objN(e, 0, DL); d.doente = false; const volta = comDados(e, [...vs]);
  try {
    const nao = vs.length === 1; const resp = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : p.tipo === 'talvez' ? (nao ? 1 : 0) : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === URSO) : -1;
    ate(e, 'atacar'); atacaCom(e, d); fecha(e, 'atacar'); andaAte(e, 'bloqueadores', resp);
    igual(e.campo.filter((id: number) => e.objs[id].n === URSO && e.objs[id].ficha).length, n, 'cópias criadas');
    andaAte(e, 'principal2', resp); igual(e.campo.filter((id: number) => e.objs[id].ficha).length, 0, 'exiladas no fim do combate');
  } finally { volta(); }
});

// ── reprovadas nesta rodada (peça nova grande demais para fazer com segurança no tempo; ver provas-falhas.md) ──
reprovada("Council's Judgment", 'cada jogador vota numa permanente não terreno que você não controla; exila a(s) mais votada(s), sem mirar',
  'falta op votar (701.38, ordem de turno, empate exila todas) e o voto da IA', () => {});
reprovada('Dark Depths', 'tirar o último marcador de gelo por qualquer meio: sacrifica e cria Marit Lage', 'falta gatilho de estado (603.8) no laço de ações de estado', () => {});
reprovada('Defiler of Vigor', 'pode pagar 2 de vida ao conjurar mágica verde de permanente: custa {G} a menos', 'falta custo adicional opcional que tira um símbolo colorido (601.2b/f)', () => {});
