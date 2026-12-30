// src/motor/estado/lembrancas.ts — o que o motor guarda ou lê "como era": a foto do atacante (Ramses), o X da mágica na
// pilha (Mana Drain), a ordem do que volta ao grimório (Sensei's Divining Top), todos os marcadores de uma vez (The Ozolith)
// e o objeto da vez no repetirCada (Rakdos Charm). Saiu daqui para não passar do teto de tamanho (testes/tamanho.test.ts).
import { M, type Ctx, type Efeito, type Estado, type Estatica, type Obj, type PalavraChave } from '../nucleo';

// "attacked this turn by an Assassin you controlled" (Ramses): vale como o atacante era ao atacar, mesmo fora do campo,
// com outro controlador ou sem o tipo agora (decisão no Scryfall). combate.ts guarda a foto em e.turno.ataques.
M.fotoAtk = (e: Estado, id: number) => {
  const d = M.dadoDe(e, e.objs[id]);
  return { tipos: [...(d.tipos || [])], sub: [...(d.sub || [])], super: [...(d.super || [])], ficha: !!e.objs[id].ficha };
};
const SO_FOTO = ['tipo', 'sub', 'super', 'ctrl', 'ficha'];
const algum = (quer: string[] | undefined, tem: string[]) => !quer || quer.some(t => tem.includes(t));
const bateFoto = (r: any, f: any, voce: number) => algum(f.tipo, r.foto.tipos) && algum(f.sub, r.foto.sub) && algum(f.super, r.foto.super)
  && (!f.ctrl || (f.ctrl === 'voce' ? r.j === voce : f.ctrl === 'oponente' ? r.j !== voce : false)) && (f.ficha === undefined || !!r.foto.ficha === !!f.ficha);
/** o jogador j foi atacado neste turno por um atacante que bate em f? (filtro só de tipo/controlador: pela foto; o resto: vivo) */
M.foiAtacadoPor = (e: Estado, j: number | undefined, f: any, ctx: Ctx) => (e.turno.ataques || []).some((r: any) => !r.entrou && r.jog === j
  && (r.foto && Object.keys(f).every(k => SO_FOTO.includes(k)) ? bateFoto(r, f, ctx.voce) : e.objs[r.id]?.ts === r.ts && M.bate(e, e.objs[r.id], f, ctx)));

// "during any turn you attacked with a token" (Neyali): você declarou neste turno um atacante que bate em f (pela foto, 508.1)
M.atacouCom = (e: Estado, voce: number, f: any, ctx: Ctx) => (e.turno.ataques || []).some((r: any) => !r.entrou && r.j === voce
  && (r.foto && Object.keys(f).every(k => SO_FOTO.includes(k)) ? bateFoto(r, f, voce) : e.objs[r.id]?.ts === r.ts && M.bate(e, e.objs[r.id], f, ctx)));
M.ataqueCondOk = (e: Estado, se: any, ctx: Ctx) => (!se.atacadoPor || M.foiAtacadoPor(e, ctx.ev && ctx.ev.j, se.atacadoPor, ctx))
  && (!se.atacouCom || M.atacouCom(e, ctx.voce, se.atacouCom, ctx));   // Ramses; Neyali
// na pilha, o valor de mana conta o X escolhido (202.3e): Mana Drain, "spell with mana value N or less"
M.vmComX = (o: Obj, d: any) => o.zona === 'pilha' && o.pil && o.pil.x && d.custo && d.custo.x ? { ...d, vm: (d.vm || 0) + d.custo.x * o.pil.x } : d;

// cavar com resto ao grimório "in any order" (Sensei's Divining Top, Ponder): quem resolve escolhe; a 1ª escolhida fica em
// cima (no fundo, a 1ª fica mais perto do topo). "in a random order" é o aleatorio da carta (e sem quem perguntar, a ordem fica).
M.ordemResto = (f: any, ctx: Ctx, ask: any, resto: number[]): number[] => {
  if (f.resto !== 'grimorio' || f.aleatorio || !ask || resto.length < 2) return resto;
  const ord: number[] = [], falta = resto.slice();
  while (falta.length > 1) {
    const [id] = M.escolherN(ask, ctx.voce, f.fundo ? 'ordemFundo' : 'ordemTopo', falta, 1, { ctx: { op: 'cavar' } });
    if (id === undefined) break;
    ord.push(id); falta.splice(falta.indexOf(id), 1);
  }
  return [...ord, ...falta];
};

// "move all counters from it onto target creature" (The Ozolith, 122.6): cada tipo, todos, entre duas permanentes no campo
M.moverTodosMarc = (e: Estado, de: Obj, para: Obj) => {
  for (const [t, n] of Object.entries<any>({ ...de.marc })) if (n > 0) { de.marc[t] = 0; M.porMarcadores(e, para, t, n); }   // porta-ok
};

// repetirCada de objetos: o objeto da vez (fonte 'cadaAtual') e o controlador dele (quem 'controladorDoAtual'):
// "each creature deals 1 damage to its controller" (Rakdos Charm)
M.objDaVez = (e: Estado, ctx: Ctx) => { const c = ctx.cadaObj, o = c && e.objs[c.id]; return o && o.ts === c.ts ? o : null; };
// o controlador do objeto da vez; fora do campo, o de quando a lista saiu (LKI: Terastodon, Winds of Abandon)
M.ctrlDaVez = (e: Estado, ctx: Ctx) => {
  const o = M.objDaVez(e, ctx); return o && o.zona !== 'campo' && ctx.cadaObj.ctrl !== undefined ? ctx.cadaObj.ctrl : o?.ctrl;
};
// "another target player" (alvo exceto 'doEvento', The Lord of Pain): o jogador do evento (quem conjurou)
M.jogDoEvento = (ctx: Ctx) => ctx.ev ? ctx.ev.j ?? ctx.ev.ativo : undefined;
// alvo jogador com exceto: 'doEvento' (não quem fez o evento) ou 'encantado' (não o que esta Aura encanta: Curse of Surveillance)
M.jogExcluido = (e: Estado, a: any, jog: number, ctx: Ctx) => !!a.exceto && jog === (a.exceto === 'doEvento' ? M.jogDoEvento(ctx) : M.encantadoDe(e, ctx));
// controladorDoFerido: quem controlava o permanente que levou o dano (Repercussion; ev.octrl, fx/dano-turno.ts)
// controladorDoEvento: quem controla o objeto do evento ("that player" do atacante não bloqueado: Coveted Jewel; LKI se saiu)
M.jogDaVez = (e: Estado, quem: string, ctx: Ctx, vivos: number[]) => {
  if (quem.startsWith('num')) return M.jogsDoNumero(ctx, quem, vivos);   // numMaior/numNaoMenor: fx/numero.ts
  if (quem === 'escolhido') {   // o jogador escolhido ao entrar (Stuffy Doll)
    const F = e.objs[ctx.este!] || ctx.lki.este, j = F?.escolha?.jog; return j !== undefined && vivos.includes(j) ? [j] : []; }
  const j = quem === 'cadaAtual' ? ctx.cadaAtual : quem === 'controladorDoEvento' ? M.ctrlDoEvento(e, ctx)
    : quem === 'controladorDoFerido' ? ctx.ev?.octrl : M.ctrlDaVez(e, ctx);
  return j !== undefined && j !== null && vivos.includes(j) ? [j] : [];
};
// agente na escolha "choose a player" ao entrar (Stuffy Doll): o oponente com menos vida (nunca você)
// (a opção traz o jogador em v (Stuffy Doll) ou em jog (Faramir, escolherOponente): ler os dois)
M.oponenteFraco = (e: Estado, p: any) => { const v = (op: any) => op.v ?? op.jog; return p.ops.reduce((b: number, op: any, i: number) =>
  v(op) !== p.j && (v(p.ops[b]) === p.j || e.jogs[v(op)].vida < e.jogs[v(p.ops[b])].vida) ? i : b, 0); };
M.ctrlDoEvento = (e: Estado, ctx: Ctx) => {
  if (ctx.ev?.ev === 'dano') return ctx.ev.fctrl ?? e.objs[ctx.ev.fonte]?.ctrl;   // "that source's controller" (Phyrexian Obliterator)
  const ev = ctx.ev, o = ev && ev.id !== undefined ? e.objs[ev.id] : null;
  return !o ? undefined : o.ts === ev.ts || ev.ts === undefined ? o.ctrl : ev.snap?.ctrl ?? o.ctrl; };

// "equipped creature is all creature types" (Stalactite Dagger, 205.3m): o metamorfo vale já na camada 4, senão o Lord of Atlantis não o vê
const MORFO_EQ = new WeakMap<object, any>();
M.morfoEquip = (s: Estatica) => {
  if (s.modo !== 'continuo' || s.afeta !== 'equipada' || !(s.kw || []).some((k: PalavraChave) => k.k === 'metamorfo') || (s.se && !M.seOk(s.se))) return [];
  let r = MORFO_EQ.get(s); if (!r) MORFO_EQ.set(s, (r = { kw: [{ k: 'metamorfo' }], ...(s.se ? { se: s.se } : {}) })); return [r]; };

// "you may X. If you do, Y. Do this only if you haven't done it this turn" (limite seFez, Carpet of Flowers):
// true se esta habilidade já passou da pergunta neste turno (o gatilho sai sem perguntar); senão marca o turno.
M.jaFezNoTurno = (e: Estado, h: any) => { const T: any = e.turno, ch = h.fonte + ':' + h.fonteTs + ':' + h.gat; T.lim = T.lim || {};
  if (T.lim[ch]) return true; T.lim[ch] = true; return false; };

// "exchange his text box and another creature's" (Deadpool, Trading Card; 612.1, camada 3 = 613.1c): o texto de cada uma
// (habilidades e palavras-chave; nome, custo, tipos, P/R e cor ficam) vai para a outra, preso ao objeto (o.texto, mesmo ts)
const FORA_CAIXA = new Set(['v', 'n', 'id', 'oracleHash', 'custo', 'vm', 'ci', 'cores', 'tipos', 'super', 'sub', 'pt', 'leal',
  'rev', 'faces', 'forma', 'falta']);
M.trocaCaixaOk = (s: any) => !!s.emVez && s.emVez.length === 1 && s.emVez[0].op === 'trocarCaixa' && !!s.quem && s.quem.este && M.filtroOk(s.emVez[0].f || {});
const caixaDe = (d: any) => Object.fromEntries(Object.entries(d).filter(([k]) => !FORA_CAIXA.has(k)));
M.comCaixa = (d: any, c: any) => ({ ...Object.fromEntries(Object.entries(d).filter(([k]) => FORA_CAIXA.has(k))), ...c });
M.trocarCaixa = (e: Estado, A: Obj, B: Obj) => {
  const cA = caixaDe(M.dadoDe(e, A)), cB = caixaDe(M.dadoDe(e, B));
  (A.texto || (A.texto = [])).push({ ts: A.ts, caixa: cB }); (B.texto || (B.texto = [])).push({ ts: B.ts, caixa: cA });
  e.vCamada = (e.vCamada || 0) + 1; M.log(e, A.n, 'troca a caixa de texto com', B.n);
};

// improvisar (702.126) da própria mágica ou dado à próxima por efeito temporário ("the next spell you cast this turn has
// improvise", Archway of Innovation): o efeito ainda sem mágica (t.mag) vale para a que está sendo conjurada
const daImprov = (e: Estado, o: Obj, s: Estatica, j: number, este: number) => s.modo === 'continuo' && !!s.afeta && typeof s.afeta === 'object'
  && s.afeta.zona === 'pilha' && (s.kw || []).some((k: PalavraChave) => k.k === 'improvisar')
  && M.bate(e, o, { ...s.afeta, zona: undefined }, { voce: j, este });
// Inspiring Statuary; j = quem conjura (a mágica pode ainda não ter ctrl)
M.improvisa = (e: Estado, j: number, o: Obj) => M.temKw(e, o, 'improvisar') || (!o.hab && e.campo.some(id => { const F = e.objs[id];
  return F.ctrl === j && (M.dadoDe(e, F).est || []).some((s: Estatica) => daImprov(e, o, s, F.ctrl, F.id)); }))
  || M.kwDaProxima(e, j, o, 'improvisar');
// a mágica conjurada é "a próxima" deste efeito? o filtro vem do est (lampejo/continuo: a próxima DO TIPO, Progenitor's Icon)
// e do quem da subst anulada ("the next instant or sorcery spell you cast this turn can't be countered", Overmaster):
// mágica de outro tipo conjurada antes não gasta o efeito (gatilhos.ts: M.evento prende t.mag)
M.proximaBate = (e: Estado, t: any, o: Obj) => { const cx = { voce: t.ctrl, este: t.este ? t.este.id : -1 };
  return t.est.every((s: Estatica) => { const f = s.modo === 'continuo' ? s.afeta : s.modo === 'conjurarComLampejo' && s.f;
    return !f || M.bate(e, o, f, cx); })
    && (t.subst || []).every((sb: any) => sb.ev !== 'anulada' || M.bate(e, o, { ...sb.quem, zona: 'pilha' }, cx)); };
// "the next spell you cast this turn has <kw>" (efeito temporário proximaMagica ainda sem mágica): improvisar (Archway), convocar (Wand of the Worldsoul)
M.kwDaProxima = (e: Estado, j: number, o: Obj, kw: string) => !o.hab && (e.efTemp || []).some((t: any) => t.proxMag && !t.mag
  && t.ctrl === j && t.est.some((s: Estatica) => s.modo === 'continuo' && (s.kw || []).some((k: PalavraChave) => k.k === kw)
    && M.bate(e, o, { ...s.afeta, zona: undefined }, { voce: t.ctrl, este: -1 })));

// "As Pramikon enters, choose left or right. Each player may attack only the nearest opponent in the last chosen direction
// and planeswalkers controlled by that opponent." A ordem do turno anda para a esquerda (101.4): esquerda = o próximo vivo
// na ordem, direita = o anterior. Vale a direção da permanente com est direcaoAtaque de timestamp maior ("last chosen");
// efeito temporário (Teyo, Geometric Tactician −2, até o seu próximo turno) entra na mesma disputa de timestamp.
M.vizinhoAtacavel = (e: Estado, a: number): number | undefined => {
  let dir: string | undefined, ts = -1;
  for (const id of e.campo) { const o = e.objs[id], v = o.escolha && o.escolha.direcao;
    if (v && o.ts > ts && (M.dadoDe(e, o).est || []).some((s: Estatica) => s.modo === 'direcaoAtaque')) { dir = v; ts = o.ts; } }
  for (const t of e.efTemp || []) for (const s of t.est || []) if (s.modo === 'direcaoAtaque' && s.dir && t.ts > ts) { dir = s.dir; ts = t.ts; }   // Teyo −2
  if (!dir) return undefined;
  const n = e.jogs.length, passo = dir === 'esquerda' ? 1 : n - 1;
  for (let k = 1, j = (a + passo) % n; k < n; k++, j = (j + passo) % n) if (!e.jogs[j].saiu && j !== a) return j;
  return undefined;
};
M.soVizinho = (e: Estado, a: number, r: any[]) => { const viz = M.vizinhoAtacavel(e, a);
  return viz === undefined ? r : r.filter(t => t.jog === viz || (t.o !== undefined && e.objs[t.o].ctrl === viz)); };
// quem pode ser escolhido no "an opponent" / "choose a player" (efeitos.ts jogsDe): umOutroJogador tira os já escolhidos nesta
// resolução; entre 'maisVida' ("choose a player with the most life or tied for most life", The Black Gate) deixa só os vivos
// com a maior vida (como o dethrone, 702.105a)
M.entreOk = (f: Efeito) => f.entre === undefined || (f.entre === 'maisVida' && (f.cada === 'umJogador' || f.cada === 'oponente'));
M.jogsEscolhiveis = (e: Estado, f: Efeito, vivos: number[], voce: number, antes: { jog: number }[]) => {
  const max = Math.max(...vivos.map(j => e.jogs[j].vida));
  return vivos.filter(j => (f.entre !== 'maisVida' || e.jogs[j].vida === max)
    && (f.quem === 'oponente' ? j !== voce : f.quem === 'umJogador' || antes.every(a => a.jog !== j)));
};

// "it becomes plotted" por efeito (702.170; Jace Reawakened, Aven Interrupter): fx exilar/mover com tramar. Lido em pilha/conjurar.ts porTrama
M.ficaTramada = (e: Estado, ids: number[]) => ids.forEach(id => { const o = e.objs[id]; if (o.zona === 'exilio') o.tramado = e.turno.n; });
// "only if a card left your graveyard this turn" (Essence Anchor): estado/zonas.ts M.mover guarda o turno em saiuCemT do dono
// "if you didn't activate a loyalty ability of a planeswalker this turn" (The Chain Veil): pilha.ts anota lealT no jogador
M.PALAVRA.ativouLealdade = (e: Estado, ctx: Ctx) => !!e.jogs[ctx.voce] && e.jogs[ctx.voce].lealT === e.turno.n;
M.PALAVRA.saiuCemiterio = (e: Estado, ctx: Ctx) => !!e.jogs[ctx.voce] && e.jogs[ctx.voce].saiuCemT === e.turno.n;
// Revolt (Fatal Push: "if a permanent left the battlefield under your control this turn"): M.mover (estado/zonas.ts) guarda o turno
// em saiuCampoT de quem a controlava (fasear não é sair, 702.26d); saiuCemT: a carta que sai do cemitério do dono (Essence Anchor)
M.lembrarSaida = (e: Estado, o: Obj, zDe: string, zona: string) => {
  if (zDe === 'cemiterio' && zona !== 'cemiterio' && e.jogs[o.dono]) e.jogs[o.dono].saiuCemT = e.turno.n;
  if (zona === 'cemiterio') o.cemT = e.turno.n;   // "put there this turn" (filtro aoCemiterioNoTurno)
  if (zDe === 'campo' && zona !== 'campo' && zona !== 'faseado' && e.jogs[o.ctrl]) e.jogs[o.ctrl].saiuCampoT = e.turno.n;
  if (zDe === 'campo' && zona !== 'campo') M.guardarUltima(e, o);   // P/R como estava ao sair (608.2h: estado/ultima-info.ts)
};
M.PALAVRA.revolt = (e: Estado, ctx: Ctx) => !!e.jogs[ctx.voce] && e.jogs[ctx.voce].saiuCampoT === e.turno.n;
// danoCombateCom {sub, ctrl?}: "if a player was dealt combat damage by a Zombie this turn" (Lost Monarch of Ifnir): algum jogador
// levou dano de combate neste turno de uma criatura com um desses subtipos; ctrl 'voce': só as que você controlava (rondar, 702.76).
// Lê o danoCombT que combate.ts guarda no controlador de quem causou o dano (os subtipos de quem feriu um jogador no turno).
// f/quem (lembrancas.ts, anotarFerido): "if an opponent was dealt combat damage by a legendary creature this turn" (Blitzball):
// o filtro f vale sobre a fonte como estava ao causar o dano (LKI); quem 'oponente' = só o dano em oponente de quem controla a condição.
const DCC = new Set(['sub', 'ctrl', 'f', 'quem']);
M.danoCombateComOk = (c: any) => c === undefined || (!!c && typeof c === 'object' && Object.keys(c).every(k => DCC.has(k))
  && (c.sub === undefined || (Array.isArray(c.sub) && c.sub.length > 0 && c.sub.every((x: any) => typeof x === 'string')))
  && (c.sub !== undefined || c.f !== undefined) && (c.f === undefined || (!!c.f && typeof c.f === 'object' && M.filtroOk(c.f)))
  && (c.ctrl === undefined || c.ctrl === 'voce') && (c.quem === undefined || c.quem === 'oponente'));
M.danoCombateCom = (e: Estado, c: { sub?: string[], ctrl?: string, f?: any, quem?: string }, ctx: Ctx) => {
  if (c.f || c.quem) return e.jogs.some((_J: any, j: number) => (c.quem !== 'oponente' || j !== ctx.voce) && M.feridos(e, j).some((x: Obj) =>
    (c.ctrl !== 'voce' || x.ctrl === ctx.voce) && (!c.sub || (M.dadoDe(e, x).sub || []).some((s: string) => c.sub!.includes(s)))
    && (!c.f || M.bate(e, x, (({ zona, ...r }) => r)(c.f), ctx))));
  return e.jogs.some((J: any, j: number) => (c.ctrl !== 'voce' || j === ctx.voce)
    && !!J.danoCombT && J.danoCombT.t === e.turno.n && J.danoCombT.sub.some((x: string) => c.sub!.includes(x)));
};
// quem causou dano de combate a cada jogador neste turno (510.2): cópia rasa da fonte como estava (LKI), no jogador ferido
M.anotarFerido = (e: Estado, jog: number, fonte: Obj) => {
  const J = e.jogs[jog] as any; J.feridoCombT = { t: e.turno.n, l: [...M.feridos(e, jog), { ...fonte }] };
};
M.feridos = (e: Estado, jog: number): Obj[] => { const F = (e.jogs[jog] as any)?.feridoCombT; return F && F.t === e.turno.n ? F.l : []; };
// alvo feridoPor 'este': "target player who was dealt combat damage by [this] this turn" (Hope of Ghirapur); a fonte pelo id
M.feridoPorEste = (e: Estado, jog: number, ctx: Ctx) => M.feridos(e, jog).some((x: Obj) => x.id === ctx.este);
