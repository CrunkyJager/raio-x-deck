// src/motor/masmorras.ts — o deck de masmorras (Safana do Edigar): infectar e veneno (CR 702.90, 704.5c), masmorras e
// aventurar (CR 309, 701.49), iniciativa (CR 727; o pedido chamava de 725, que no cr.txt de hoje é "Ending Turns").
// Arquivo próprio para mexer o mínimo em estado.ts/efeitos.ts: os outros módulos chamam as funções daqui pelo M.
import { M, type AlvoEscolhido, type Cond, type Ctx, type Efeito, type Estado, type Evento, type Gatilho, type Obj, type PalavraChave,
  type Perguntar } from './nucleo';

// ---------- infectar (702.90) e marcadores no jogador (122.1) ----------
// Dano de fonte com infectar: em jogador vira veneno em vez de perda de vida (702.90b); em criatura vira marcadores
// −1/−1 em vez de dano marcado (702.90c, em M.danoEm). Vínculo com a vida continua (o dano foi causado). O veneno mora
// em J.veneno (proliferar e a ABE dos 10 venenos, 704.5c, já liam ali). Limite conhecido: infectar + toque mortífero
// numa criatura não destrói (a ABE olha o.mortal com dano marcado, e o infectar não marca dano).
M.temInfectar = (kw?: PalavraChave[]) => !!kw && kw.some((k: PalavraChave) => k.k === 'infectar');
M.danoEmMarcador = (kw?: PalavraChave[]) => M.temInfectar(kw) || !!kw?.some((k: PalavraChave) => k.k === 'definhar');   // wither (702.80a)
/** dano num jogador: infectar dá veneno (120.3b), senão perde vida (119.7); + tóxico (702.164c); ctrl = quem controla a fonte e dá o veneno */
M.danoJogador = (e: Estado, j: number, q: number, kw?: PalavraChave[], combate = false, ctrl?: number) => {
  const ag = e.agente; e.agente = ctrl ?? ag; if (M.temInfectar(kw)) M.marcadorJogador(e, j, 'poison', q); else if (!M.vidaFixa(e, j)) M.perderVida(e, j, q);
  const tox = combate ? (kw || []).reduce((t: number, k: PalavraChave) => t + (k.k === 'toxico' ? k.n || 1 : 0), 0) : 0; if (tox > 0) M.marcadorJogador(e, j, 'poison', tox); e.agente = ag;
};
// marcador num jogador (op marcador com quem e sem em): 'poison' (nome do vocabulário, decisão do coordenador 25/11;
// 'veneno' fica aceito até a normalização do banco) em J.veneno; os outros (rad, experience…) em J.marc, que por ora só guarda.
M.marcadorJogador = (e: Estado, j: number, tipo: string, q: number, tirar?: boolean) => {
  const J = e.jogs[j]; if (!J || J.saiu || !(q > 0)) return;
  if (!tirar && M.qtdMarcadorJogador) { q = M.qtdMarcadorJogador(e, j, tipo === 'veneno' ? 'poison' : tipo, q); if (!(q > 0)) return; }   // 614.1 (Winding Constrictor)
  if (tirar && tipo === 'energy') { const n = Math.min(q, (J.marc || {}).energy || 0), T = J.enT; J.enT = { t: e.turno.n, n: (T && T.t === e.turno.n ? T.n : 0) + n }; }   // "paid or lost {E} this turn" (Izzet Generatorium)
  if (tipo === 'poison' || tipo === 'veneno') { J.veneno = Math.max(0, (J.veneno || 0) + (tirar ? -q : q)); M.log(e, J.nome, tirar ? 'perde' : 'recebe', q, 'veneno'); }   // porta-ok: a porta dos marcadores de jogador
  else { const m = J.marc || (J.marc = {}); m[tipo] = Math.max(0, (m[tipo] || 0) + (tirar ? -q : q)); }
  if (!tirar && M.evento) M.evento(e, { ev: 'marcadorPosto', jog: j, t: tipo === 'veneno' ? 'poison' : tipo, n: q, j: e.agente ?? j });   // marcador em jogador (122.1): o gatilho sem 'quem' vê (All Will Be One)
};

// ---------- masmorras (CR 309) — escritas pelo motor a partir do Oracle (Scryfall, 25/11) ----------
// Masmorra não é carta do deck (309.2): fica fora do jogo até alguém aventurar. Cada sala é uma habilidade desencadeada
// "Quando você move seu marcador de aventura para esta sala, [efeito]" (309.4c): vai para a pilha como gatilho, com
// alvo escolhido ao pôr (603.3d: sem alvo legal, sai). vai = índices das salas seguintes (as setas); sem vai = a última.
// Efeitos no formato RX; o que o vocabulário não tem usa ops internas (prefixo _, que carta nenhuma pode usar):
//   _ateSeuTurno: P/R ou palavra-chave "até o seu próximo turno" (Fungi Cavern, Throne of the Dead Three);
//   _perdeAMenosQue: "cada jogador perde N a menos que descarte / sacrifique" (Veils of Fear, Sandfall Cell);
//   _comprarLembra: compra e lembra as compradas para o efeito seguinte (Mad Wizard's Lair).
//   _sacUmDeCada: "sacrifica um artefato, uma criatura e um terreno" (Oubliette), escolhidos juntos e sacrificados juntos.
// A Throne põe a criatura no campo já com os marcadores (614.1c: cavar com entraMarc).
const tok = (pt: number[], cores: string, sub: string[], kw?: PalavraChave[]) => ({ pt, cores, tipos: ['Creature'], sub, ...(kw ? { kw } : {}) });
const TESOURO = { op: 'ficha', quem: 'voce', qtd: 1, token: { nome: 'Treasure' } };
const ALVO_CRIATURA = [{ f: { tipo: ['Creature'], zona: 'campo' } }];
const vid = (n: number) => ({ op: 'videncia', quem: 'voce', qtd: n });
const MASMORRAS: Record<string, { undercity?: boolean; salas: { n: string; fx: any[]; alvos?: any[]; vai: number[] }[] }> = {
  'Lost Mine of Phandelver': { salas: [
    { n: 'Cave Entrance', fx: [vid(1)], vai: [1, 2] },
    { n: 'Goblin Lair', fx: [{ op: 'ficha', quem: 'voce', qtd: 1, token: tok([1, 1], 'R', ['Goblin']) }], vai: [3, 4] },
    { n: 'Mine Tunnels', fx: [TESOURO], vai: [4, 5] },
    { n: 'Storeroom', alvos: ALVO_CRIATURA, fx: [{ op: 'marcador', em: { alvo: 0 }, tipoMarc: '+1/+1', qtd: 1 }], vai: [6] },
    { n: 'Dark Pool', fx: [{ op: 'perderVida', quem: 'cadaOponente', qtd: 1 }, { op: 'ganharVida', quem: 'voce', qtd: 1 }], vai: [6] },
    { n: 'Fungi Cavern', alvos: ALVO_CRIATURA, fx: [{ op: '_ateSeuTurno', em: { alvo: 0 }, p: -4, r: 0 }], vai: [6] },
    { n: 'Temple of Dumathoin', fx: [{ op: 'comprar', quem: 'voce', qtd: 1 }], vai: [] },
  ] },
  'Dungeon of the Mad Mage': { salas: [
    { n: 'Yawning Portal', fx: [{ op: 'ganharVida', quem: 'voce', qtd: 1 }], vai: [1] },
    { n: 'Dungeon Level', fx: [vid(1)], vai: [2, 3] },
    { n: 'Goblin Bazaar', fx: [TESOURO], vai: [4] },
    { n: 'Twisted Caverns', alvos: ALVO_CRIATURA, fx: [{ op: 'efeitoTemporario', em: { alvo: 0 }, dura: 'proximoTurnoSeu', est: [{ modo: 'naoPodeAtacar' }] }], vai: [4] },
    { n: 'Lost Level', fx: [vid(2)], vai: [5, 6] },
    { n: 'Runestone Caverns', fx: [{ op: 'cavar', quem: 'voce', olha: 2, pega: 'tudo', para: 'exilio' }, { op: 'jogar', em: 'anterior', dura: 'sempre' }], vai: [7] },
    { n: "Muiral's Graveyard", fx: [{ op: 'ficha', quem: 'voce', qtd: 2, token: tok([1, 1], 'B', ['Skeleton']) }], vai: [7] },
    { n: 'Deep Mines', fx: [vid(3)], vai: [8] },
    { n: "Mad Wizard's Lair", fx: [{ op: '_comprarLembra', qtd: 3 }, { op: 'jogar', em: 'anterior', gratis: true, talvez: true, qtd: 1 }], vai: [] },
  ] },
  'Tomb of Annihilation': { salas: [
    { n: 'Trapped Entry', fx: [{ op: 'perderVida', quem: 'cadaJogador', qtd: 1 }], vai: [1, 3] },
    { n: 'Veils of Fear', fx: [{ op: '_perdeAMenosQue', qtd: 2, custo: 'descartar' }], vai: [2] },
    { n: 'Sandfall Cell', fx: [{ op: '_perdeAMenosQue', qtd: 2, custo: { sacrificar: { f: { tipo: ['Creature', 'Artifact', 'Land'] } } } }], vai: [4] },
    { n: 'Oubliette', fx: [{ op: 'descartar', quem: 'voce', qtd: 1 }, { op: '_sacUmDeCada', tipos: ['Artifact', 'Creature', 'Land'] }], vai: [4] },
    { n: 'Cradle of the Death God', fx: [{ op: 'ficha', quem: 'voce', qtd: 1, token: { nome: 'The Atropal', super: ['Legendary'], ...tok([4, 4], 'B', ['God', 'Horror'], [{ k: 'toqueMortifero' }]) } }], vai: [] },
  ] },
  // "You can't enter this dungeon unless you 'venture into Undercity'" (só pela iniciativa, 727.2 e 701.49d)
  'Undercity': { undercity: true, salas: [
    { n: 'Secret Entrance', fx: [{ op: 'buscar', quem: 'voce', qtd: 1, f: { tipo: ['Land'], super: ['Basic'] }, para: 'mao', revelar: true }, { op: 'embaralhar', quem: 'voce' }], vai: [1, 2] },
    { n: 'Forge', alvos: ALVO_CRIATURA, fx: [{ op: 'marcador', em: { alvo: 0 }, tipoMarc: '+1/+1', qtd: 2 }], vai: [3, 4] },
    { n: 'Lost Well', fx: [vid(2)], vai: [4, 5] },
    { n: 'Trap!', alvos: [{ f: 'jogador' }], fx: [{ op: 'perderVida', quem: { alvo: 0 }, qtd: 5 }], vai: [6] },
    { n: 'Arena', alvos: ALVO_CRIATURA, fx: [{ op: 'incitar', em: { alvo: 0 } }], vai: [6, 7] },   // "Goad target creature" (701.38)
    { n: 'Stash', fx: [TESOURO], vai: [7] },
    { n: 'Archives', fx: [{ op: 'comprar', quem: 'voce', qtd: 1 }], vai: [8] },
    { n: 'Catacombs', fx: [{ op: 'ficha', quem: 'voce', qtd: 1, token: tok([4, 1], 'B', ['Skeleton'], [{ k: 'ameaca' }]) }], vai: [8] },
    { n: 'Throne of the Dead Three', fx: [{ op: 'cavar', quem: 'voce', olha: 10, pega: 1, f: { tipo: ['Creature'] }, para: 'campo', revelar: true, resto: 'grimorio', entraMarc: { marcadores: { '+1/+1': 3 } } },
      { op: '_ateSeuTurno', em: 'anterior', kw: [{ k: 'antimagia' }] }, { op: 'embaralhar', quem: 'voce' }], vai: [] },
  ] },
};
M.MASMORRAS = MASMORRAS; const NOMES = Object.keys(MASMORRAS);
// o "dado" da masmorra como fonte dos gatilhos de sala (no gatilho, ficha = dado da fonte: fonteDado em efeitos.ts)
const DADO = new Map(NOMES.map(n => [n, { n, tipos: ['Dungeon'], cores: '', kw: [] as any[], vm: 0 }]));
// Estado: J.masm = {nome, sala, ts} (a masmorra de que ele é dono na zona de comando, 309.3: uma só), J.completas =
// nomes das completadas (309.7), e.iniciativa = quem tem (727.1). A masmorra não é objeto em e.objs (não é permanente,
// não pode ser conjurada nem sair do comando, 309.2c): a fonte dos gatilhos de sala é o id negativo -(j+1) com o ts da
// masmorra, e a ABE 704.5t olha a pilha e os pendentes por esse par (como a das sagas).
const fonteId = (j: number) => -(j + 1);
/** a masmorra de j como objeto de filtro (Dungeon Delver: afeta {tipo Dungeon, dono voce, zona comando}) */
M.masmorraObj = (e: Estado, j: number) => { const A = e.jogs[j].masm; return A ? { id: fonteId(j), n: A.nome, dono: j, ctrl: j, zona: 'comando', ts: A.ts, virada: false, dano: 0, marc: {}, doente: false, cmd: false, ficha: DADO.get(A.nome) } : null; };
const ultima = (nome: string, i: number) => !MASMORRAS[nome].salas[i].vai.length;

// dobraGatilho com evs ['sala'] (Dungeon Delver dado ao comandante, Hama Pashar): cada estática do campo que vale soma
// uma vez (603.2d). A fonte do gatilho de sala é a masmorra no comando: o extras() de gatilhos.ts põe a fonte no campo
// para olhar para trás (603.10a), então a sala conta aqui, com a masmorra na zona dela.
function extrasSala(e: Estado, j: number) {
  const F = M.masmorraObj(e, j); if (!F) return 0; let n = 0;
  for (const id of M.indiceCampo(e).est) {
    const S = e.objs[id];
    for (const s of M.dadoDe(e, S).est || []) {
      if (s.modo !== 'dobraGatilho' || !(s.evs || []).includes('sala') || !s.afeta || typeof s.afeta !== 'object') continue;
      const ctx = { voce: S.ctrl, este: S.id };
      try { if (!M.filtroOk(s.afeta) || !M.bate(e, F, s.afeta, ctx) || (s.se && !M.condicao(e, s.se, ctx))) continue; } catch (_) { continue; }
      n++;
    }
  }
  return n;
}
// move o marcador de j para a sala i da masmorra que ele tem (309.4a/309.5a): a habilidade da sala dispara
function entrarSala(e: Estado, j: number, i: number) {
  const A = e.jogs[j].masm, s = MASMORRAS[A.nome].salas[i];
  A.sala = i;
  M.log(e, e.jogs[j].nome, 'entra na sala', s.n, '(' + A.nome + ')');
  const g = { ev: 'sala', fx: s.fx, alvos: s.alvos || [] }, vezes = 1 + extrasSala(e, j);
  for (let v = 0; v < vezes; v++) e.pend.push({ fonte: fonteId(j), ts: A.ts, ctrl: j, k: 'sala:' + i, g, n: A.nome + ' — ' + s.n, face: null, ficha: DADO.get(A.nome), lki: null, ev: { ev: 'sala', j, nome: A.nome, sala: i } });
  M.evento(e, { ev: 'sala', j, nome: A.nome, sala: i });
}
// 309.7: completa ao tirar a masmorra do jogo (ABE 704.5t ou aventurar na última sala, 701.49c)
function completar(e: Estado, j: number) {
  const J = e.jogs[j], nome = J.masm.nome;
  J.masm = null; (J.completas || (J.completas = [])).push(nome);
  M.log(e, J.nome, 'completa a masmorra', nome);
  M.evento(e, { ev: 'completaMasmorra', j, nome });
}
// pôr uma masmorra no comando (309.2a, 309.4a) e entrar na primeira sala
function porMasmorra(e: Estado, j: number, nome: string) {
  e.jogs[j].masm = { nome, sala: 0, ts: ++e.ts };
  M.log(e, e.jogs[j].nome, 'aventura em', nome);
  entrarSala(e, j, 0);
}
// aventurar (701.49): sem masmorra, escolhe uma (701.49a; a Undercity só pela iniciativa, 701.49d) e entra na 1ª sala;
// com masmorra fora da última sala, escolhe a seta (701.49b; vale para a Undercity também: a regra olha a masmorra que
// você tem, não como entrou); na última sala, completa e começa outra (701.49c). Pergunta tudo antes de mexer.
M.aventurar = (e: Estado, j: number, ask: Perguntar, undercity = false) => {
  const J = e.jogs[j]; if (!J || J.saiu) return; const A = J.masm;
  const novaOps = () => undercity ? ['Undercity'] : NOMES.filter(n => !MASMORRAS[n].undercity);
  const escolheNova = () => ask!(j, 'masmorra', novaOps().map(nome => ({ a: 'masmorra', nome })), { undercity }).nome;
  if (A && !ultima(A.nome, A.sala)) {
    const vai = MASMORRAS[A.nome].salas[A.sala].vai;
    const i = ask!(j, 'sala', vai.map(k => ({ a: 'sala', i: k, n: MASMORRAS[A.nome].salas[k].n })), { nome: A.nome, desde: A.sala }).i;
    entrarSala(e, j, i); return;
  }
  const nome = escolheNova();
  if (A) completar(e, j);
  porMasmorra(e, j, nome);
};
// 704.5t: marcador na última sala e nenhuma habilidade de sala dela esperando ou na pilha → sai do jogo (completa).
// 727.4: quem tinha a iniciativa saiu do jogo → o ativo toma (ou o próximo na ordem).
M.abeMasmorras = (e: Estado) => {
  let mudou = false;
  for (const J of e.jogs) {
    const A = J.masm; if (!A || J.saiu || !ultima(A.nome, A.sala)) continue;
    const f = fonteId(J.i);
    if (e.pend.some(p => p.fonte === f && p.ts === A.ts) || e.pilha.some(h => { const x = e.objs[h].hab; return x && x.fonte === f && x.fonteTs === A.ts; })) continue;
    completar(e, J.i); mudou = true;
  }
  if (e.iniciativa != null && e.jogs[e.iniciativa].saiu && !e.fim) {
    let p = e.turno.ativo; const n = e.jogs.length;
    for (let k = 0; k < n && e.jogs[p].saiu; k++) p = (p + 1) % n;
    if (!e.jogs[p].saiu) { M.tomarIniciativa(e, p); mudou = true; } else e.iniciativa = null;
  }
  if (e.monarca != null && e.jogs[e.monarca].saiu && !e.fim) {                 // 724.4: o monarca saiu: o ativo vira (ou o próximo)
    let p = e.turno.ativo; const n = e.jogs.length;
    for (let k = 0; k < n && e.jogs[p].saiu; k++) p = (p + 1) % n;
    if (!e.jogs[p].saiu) { M.virarMonarca(e, p); mudou = true; } else e.monarca = null;
  }
  return mudou;
};

// ---------- iniciativa (CR 727) ----------
// Três habilidades inerentes, sem fonte, controladas por quem tinha a iniciativa quando dispararam (727.2): tomar →
// aventura na Undercity; manutenção de quem tem → aventura na Undercity; uma ou mais criaturas de um jogador causam
// dano de combate em quem tem → o controlador delas toma (uma vez por jogador em cada etapa de dano). Tomar de novo
// dispara de novo (727.5). Fonte dos pendentes: id negativo próprio (não é masmorra: a ABE 704.5t não espera por ela).
const INI = { n: 'Iniciativa', tipos: [] as any[], cores: '', kw: [] as any[], vm: 0 };
const G_AVENTURA = { ev: 'tomaIniciativa', fx: [{ op: 'aventurar', quem: 'voce', undercity: true }] };
const G_TOMA = { ev: 'dano', fx: [{ op: 'tomarIniciativa', quem: 'doEvento' }] };
const pendIni = (e: Estado, j: number, k: string, g: Gatilho, ev: Evento) =>
  e.pend.push({ fonte: -1000 - j, ts: 0, ctrl: j, k, g, n: 'Iniciativa', face: null, ficha: INI, lki: null, ev });
M.tomarIniciativa = (e: Estado, j: number) => {
  if (e.jogs[j].saiu) return;
  const de = e.iniciativa; e.iniciativa = j;                                     // 727.3: só um tem
  M.log(e, e.jogs[j].nome, 'toma a iniciativa');
  pendIni(e, j, 'iniciativa:toma', G_AVENTURA, { ev: 'tomaIniciativa', j });
  M.evento(e, { ev: 'tomaIniciativa', j, de });
};
// ---------- monarca (CR 724) ----------
// Duas habilidades inerentes, sem fonte, de quem é o monarca (724.2): no começo da etapa final dele, compra 1; uma ou
// mais criaturas de um jogador causam dano de combate no monarca: o controlador delas vira monarca. Só um (724.3).
const MON = { n: 'Monarca', tipos: [] as any[], cores: '', kw: [] as any[], vm: 0 };
const G_MON_COMPRA = { ev: 'fase', fx: [{ op: 'comprar', quem: 'voce', qtd: 1 }] };
const G_MON_TOMA = { ev: 'dano', fx: [{ op: 'virarMonarca', quem: 'doEvento' }] };
const pendMon = (e: Estado, j: number, k: string, g: Gatilho, ev: Evento) =>
  e.pend.push({ fonte: -2000 - j, ts: 0, ctrl: j, k, g, n: 'Monarca', face: null, ficha: MON, lki: null, ev });
// ---------- radiação (CR 729) ----------
// Habilidade inerente sem fonte, controlada pelo jogador ativo (729.1): no começo da principal pré-combate de quem tem rad.
const RAD = { n: 'Radiação', tipos: [] as any[], cores: '', kw: [] as any[], vm: 0 };
const G_RAD = { ev: 'fase', fx: [{ op: 'radiacao' }] };
const pendRad = (e: Estado, j: number) => e.pend.push({ fonte: -3000 - j, ts: 0, ctrl: j, k: 'radiacao', g: G_RAD, n: 'Radiação', face: null, ficha: RAD, lki: null, ev: { ev: 'fase', passo: 'principal1', j } });
M.virarMonarca = (e: Estado, j: number) => {
  if (e.jogs[j].saiu || e.monarca === j) return;
  const de = e.monarca; e.monarca = j;
  M.log(e, e.jogs[j].nome, 'vira o monarca');
  M.evento(e, { ev: 'viraMonarca', j, de });
};
// eventos (chamado no fim do M.evento, gatilhos.ts)
M.masmorrasEvento = (e: Estado, ev: Evento) => {
  M.cercoEvento(e, ev);   // derrota do Cerco (cerco.ts)
  if (ev.ev === 'fase') {
    if (ev.passo === 'principal1' && ((e.jogs[ev.ativo].marc || {}).rad || 0) > 0 && !e.jogs[ev.ativo].saiu && !(e.turno && e.turno.radFeito)) { if (e.turno) e.turno.radFeito = true; pendRad(e, ev.ativo); }   // CR 729.1: só a 1ª principal pré-combate do turno
    if (ev.passo === 'final' && e.monarca === ev.ativo && !e.jogs[ev.ativo].saiu) pendMon(e, ev.ativo, 'monarca:final', G_MON_COMPRA, { ev: 'fase', passo: 'final', j: ev.ativo });
    if (ev.passo === 'manutencao' && e.iniciativa === ev.ativo && !e.jogs[ev.ativo].saiu) pendIni(e, ev.ativo, 'iniciativa:manutencao', G_AVENTURA, { ev: 'fase', passo: 'manutencao', j: ev.ativo });
    if (ev.passo === 'desvirar' && e.temp && e.temp.some((t: { ate: number }) => t.ate === ev.ativo)) e.temp = e.temp.filter((t: { ate: number }) => t.ate !== ev.ativo);   // "até o seu próximo turno"
    return;
  }
  if (ev.ev === 'dano' && ev.combate && ev.jog !== undefined && ev.jog === e.monarca) {
    const F = e.objs[ev.fonte], c = F ? F.ctrl : undefined;
    if (c !== undefined && c !== ev.jog && !e.pend.some(p => p.k === 'monarca:dano' && p.ev.j === c)) pendMon(e, ev.jog, 'monarca:dano', G_MON_TOMA, { ev: 'monarcaDano', j: c });
  }
  if (ev.ev === 'dano' && ev.combate && ev.jog !== undefined && ev.jog === e.iniciativa) {
    const F = e.objs[ev.fonte], c = F ? F.ctrl : undefined;
    if (c === undefined || c === ev.jog || e.pend.some(p => p.k === 'iniciativa:dano' && p.ev.j === c)) return;
    pendIni(e, ev.jog, 'iniciativa:dano', G_TOMA, { ev: 'iniciativaDano', j: c });
    return;
  }
  // morbid ("se uma criatura morreu neste turno"): o turno da última morte
  if (ev.ev === 'zona' && ev.de === 'campo' && ev.para === 'cemiterio' && ev.snap && M.temTipo(e, ev.snap, 'Creature')) M.contaMorte(e);   // fx/extra.ts
  // descer (LCI, 701.?): carta de permanente (não ficha) posta no cemitério do dono, de qualquer zona: o turno da última
  if (ev.ev === 'zona' && ev.para === 'cemiterio') { const o = e.objs[ev.id]; if (o && !o.ficha && !o.copiaPrep && o.zona === 'cemiterio' && ['Creature', 'Artifact', 'Enchantment', 'Land', 'Planeswalker', 'Battle'].some(t => (M.dadoBase(e, o).tipos || []).includes(t))) e.jogs[o.dono].desceuT = e.turno.n; }
};
M.morbido = (e: Estado) => e.morreuT === e.turno.n;

// ---------- condições (temIniciativa, completouMasmorra) ----------
// completouMasmorra: true = completou alguma; false = nenhuma; {nome} = aquela; {nome, nao: true} = não aquela (Acererak)
M.condMasmorraOk = (se: Cond) => (se.monarca === undefined || typeof se.monarca === 'boolean') && (se.haMonarca === undefined || typeof se.haMonarca === 'boolean') && (se.temIniciativa === undefined || typeof se.temIniciativa === 'boolean') && (se.desceu === undefined || typeof se.desceu === 'boolean')
  && (se.completouMasmorra === undefined || typeof se.completouMasmorra === 'boolean'
    || (!!se.completouMasmorra && typeof se.completouMasmorra === 'object' && typeof se.completouMasmorra.nome === 'string'
      && Object.keys(se.completouMasmorra).every(k => k === 'nome' || k === 'nao')));
M.condMasmorra = (e: Estado, se: Cond, ctx: Ctx) => {
  if (se.temIniciativa !== undefined && (e.iniciativa === ctx.voce) !== se.temIniciativa) return false;
  if (se.monarca !== undefined && (e.monarca === ctx.voce) !== se.monarca) return false;          // se você é o monarca
  if (se.haMonarca !== undefined && (e.monarca !== undefined && e.monarca !== null && !(e.jogs[e.monarca] || {}).saiu) !== se.haMonarca) return false;   // "if there is no monarch" (Crown of Gondor)
  if (se.desceu !== undefined && (e.jogs[ctx.voce].desceuT === e.turno.n) !== se.desceu) return false;   // "if you descended this turn"
  const c = se.completouMasmorra;
  if (c !== undefined) {
    const l = e.jogs[ctx.voce].completas || [];
    const v = typeof c === 'boolean' ? l.length > 0 === c : l.includes(c.nome) !== !!c.nao;
    if (!v) return false;
  }
  return true;
};

// ---------- efeitos ----------
const H = M.EFEITOS;
const jogsDe = (e: Estado, f: Efeito, ctx: Ctx) => { const q = f.quem; const vivos = M.vivos(e); return q === undefined || q === 'voce' ? (vivos.includes(ctx.voce) ? [ctx.voce] : []) : q === 'doEvento' ? (ctx.ev && ctx.ev.j !== undefined && vivos.includes(ctx.ev.j) ? [ctx.ev.j] : []) : q === 'alvoJogador' ? (ctx.alvos || []).map((l: AlvoEscolhido[], i: number) => (l || []).filter((a: AlvoEscolhido, k: number) => a.jog !== undefined && !(ctx.ilegal || {})[i + ':' + k] && vivos.includes(a.jog!)).map((a: AlvoEscolhido) => a.jog!)).find((js: number[]) => js.length) || [] : q === 'cadaJogador' ? vivos : q === 'cadaOponente' ? vivos.filter(j => j !== ctx.voce) : []; };
// fx aventurar (701.49) e tomarIniciativa (727): quem = voce (o banco) ou doEvento (o gatilho inerente do dano)
H.aventurar = {
  campos: ['undercity'],
  ok: (f: Efeito) => (f.quem === undefined || f.quem === 'voce') && (f.undercity === undefined || f.undercity === true),
  fx(e: Estado, f: Efeito, ctx: Ctx, ask: Perguntar) { for (const j of jogsDe(e, f, ctx)) M.aventurar(e, j, ask, !!f.undercity); },
};
H.virarMonarca = {
  ok: (f: Efeito) => f.quem === undefined || f.quem === 'voce' || f.quem === 'alvoJogador',   // Éomer: "target player becomes the monarch"
  fx(e: Estado, f: Efeito, ctx: Ctx) { for (const j of jogsDe(e, f, ctx)) M.virarMonarca(e, j); },
};
H.tomarIniciativa = {
  ok: (f: Efeito) => f.quem === undefined || f.quem === 'voce',
  fx(e: Estado, f: Efeito, ctx: Ctx) { for (const j of jogsDe(e, f, ctx)) M.tomarIniciativa(e, j); },
};
// "até o seu próximo turno": e.temp com sempre (a limpeza não tira) e ate = quem fez; sai quando o turno dele começa
H._ateSeuTurno = {
  campos: ['p', 'r', 'kw'], ok: () => false,
  fx(e: Estado, f: Efeito, ctx: Ctx) {
    const os = M.objsDe(e, f, ctx).filter((o: Obj) => o.zona === 'campo'); if (!os.length) return;
    (e.temp || (e.temp = [])).push({ ids: os.map((o: Obj) => ({ id: o.id, ts: o.ts })), p: f.p || 0, r: f.r || 0, kw: f.kw || [], sempre: true, ate: ctx.voce, ts: ++e.ts });
  },
};
// cada jogador, na ordem do turno (101.4), escolhe pagar (descartar 1 / sacrificar 1 que bate) ou perder qtd; tudo
// escolhido antes, depois acontece junto
H._perdeAMenosQue = {
  campos: ['custo'], ok: () => false,
  fx(e: Estado, f: Efeito, ctx: Ctx, ask: Perguntar) {
    const q = typeof f.qtd === 'number' ? f.qtd : 1, n = e.jogs.length, plano: any[] = [];
    for (let k = 0; k < n; k++) {
      const j = (e.turno.ativo + k) % n, J = e.jogs[j]; if (J.saiu) continue;
      const ops: any[] = [{ a: 'perder', q }];
      if (f.custo === 'descartar') for (const id of J.zonas.mao) ops.push({ a: 'descartar', id });
      else for (const o of M.objetosQue(e, { ...f.custo.sacrificar.f, ctrl: 'voce', zona: 'campo' }, { voce: j })) ops.push({ a: 'sacrificar', id: o.id });
      plano.push([j, ask!(j, 'evitarPerda', ops, { q, custo: f.custo === 'descartar' ? 'descartar' : 'sacrificar' })]);
    }
    for (const [j, r] of plano) {
      if (r.a === 'descartar') M.descartar(e, j, [r.id]);
      else if (r.a === 'sacrificar') { if (e.objs[r.id] && e.objs[r.id].zona === 'campo') M.mover(e, r.id, 'cemiterio', { sac: true }); }
      else if (!M.vidaFixa(e, j)) { M.perderVida(e, j, q); M.log(e, e.jogs[j].nome, 'perde', q, 'de vida'); }
    }
  },
};
// "sacrifique um artefato, uma criatura e um terreno" (Oubliette): cada permanente paga um tipo só (a criatura artefato é
// um OU outro), escolhidas juntas e sacrificadas juntas (701.21a). Faz o máximo que dá (609.3): o escolherN com vagas só
// aceita conjunto que cabe nos tipos, e todo conjunto que não cresce mais tem o tamanho máximo (matroide transversal).
H._sacUmDeCada = {
  campos: ['tipos'], ok: () => false,
  fx(e: Estado, f: Efeito, ctx: Ctx, ask: Perguntar) {
    const j = ctx.voce, tipos: string[] = f.tipos;
    const cand = M.objetosQue(e, { tipo: tipos, ctrl: 'voce', zona: 'campo' }, { voce: j }).map(o => o.id);
    const vagas = (id: number) => tipos.filter(t => M.temTipo(e, e.objs[id], t));
    const esc = M.escolherN(ask, j, 'sacrificar', cand, tipos.length, { vagas, ctx: { op: '_sacUmDeCada', tipos } });   // ctx: Mesa explica
    ctx.resultado = esc.length;
    for (const id of esc) M.mover(e, id, 'cemiterio', { sac: true });
  },
};
H._comprarLembra = {
  ok: () => false,
  fx(e: Estado, f: Efeito, ctx: Ctx) {
    const J = e.jogs[ctx.voce], antes = new Set(J.zonas.mao);
    M.comprar(e, ctx.voce, typeof f.qtd === 'number' ? f.qtd : 1);
    const novas = J.zonas.mao.filter(id => !antes.has(id));
    ctx.movidos = novas.map(id => ({ id, ts: e.objs[id].ts }));
    if (novas.length) M.log(e, J.nome, 'revela', novas.map(id => e.objs[id].n).join(', '));
  },
};
