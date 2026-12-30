// src/motor/substdano.ts — substituição e prevenção de dano (CR 614.1a, 615, 616.1). Saiu de efeitos.ts na T19 (02/12/2026).
import { M, type EfTemp, type Estado, type Estatica, type Filtro, type FonteSubst, type Obj, type Quantidade, type Ref } from './nucleo';
import { qtdOk, substQuem, substSe, substsDe } from './efeitos';
import { indice } from './estado/dados';

// dano "mais N" (Torbran) ou "mais o número de marcadores…" (Fated Firepower): número ou quantidade contada (CR 614.1a)
M.somaDanoOk = (q: Quantidade) => Number.isInteger(q) || (!!q && typeof q === 'object' && qtdOk(q));

// dano (CR 615, 614.1a): dobrar (mult), prevenir metade (arredondada para cima), prevenir, "todo menos N" (teto). jog = o jogador
// que recebe (relativo a quem tem a substituição); quem = a permanente que recebe; por = a fonte. Prevenir antes de dobrar.
/** o objeto lembrado (id+ts) ainda é o mesmo e está no campo (400.7): efeitoTemporario com substituição em "este" (Gideon) */
M.refNoCampo = (e: Estado, x?: Ref | null) => !!x && !!e.objs[x.id] && e.objs[x.id].ts === x.ts && e.objs[x.id].zona === 'campo';
// "damage can't be prevented this turn" (Stomp: efeitoTemporario) ou estática no campo (Frenzied Baloth: "combat damage can't be
// prevented", soCombate). combate = o dano em questão é de combate (510.2); sem saber, só o que vale para todo dano
const naoPrev = (e: Estado, s: Estatica, combate: boolean, ctrl: number, fonte?: Obj, este?: number) => s.modo === 'danoNaoPrevenivel'
  && (!s.soCombate || combate) && (!s.por || (!!fonte && M.bate(e, fonte, s.por, { voce: ctrl, este })));
/** fonte: quem causa o dano (est com por: "dealt by creatures you control", Questing Beast) */
M.danoNaoPrevenivel = (e: Estado, combate = false, fonte?: Obj) =>
  !!e.efTemp?.some((t: EfTemp) => t.est.some((s: Estatica) => naoPrev(e, s, combate, t.ctrl, fonte)))
  || indice(e).est.some(id => (M.dadoDe(e, e.objs[id]).est || [])
    .some((s: Estatica) => naoPrev(e, s, combate, e.objs[id].ctrl, fonte, id)));
// "all damage that would be dealt to you is dealt to enchanted creature instead" (Pariah, 614.9): a fonte causa o dano à
// criatura (com as substituições dela, o evento e o vínculo com a vida); ao jogador, nada
function redirecionar(e: Estado, q: number, fonte: Obj | undefined, combate: boolean, o: Obj) {
  const v = M.substDano(e, q, { fonte, combate, o }); if (!(v > 0)) return 0;
  const exc = M.danoEm(e, o, v, fonte ? { ...M.dadoDe(e, fonte), kw: M.kwDe(e, fonte), o: fonte } : { kw: [] }) > 0;
  M.evento(e, { ev: 'dano', fonte: fonte ? fonte.id : -1, combate, q: v, o: o.id, exc });
  if (fonte && M.temKw(e, fonte, 'vinculoVida')) M.ganharVida(e, fonte.ctrl, v);   // 702.15b
  return 0;
}
// marcador de escudo (CR 122.1c): "se seria destruída por um efeito, ou levaria dano, em vez disso tire um marcador de
// escudo dela" (o dano é prevenido). Dano de combate de várias fontes na mesma etapa: tudo prevenido, sai um escudo só.
M.escudo = (e: Estado, o: Obj, combate = false) => {
  const C: any = combate && e.turno.combate, ch = o.id + ':' + o.ts + ':' + (C ? C.etapa : '');
  if (C && C.escudos && C.escudos[ch]) return true;
  if (!o.marc || !(o.marc.shield > 0)) return false;
  o.marc.shield--; if (C) (C.escudos || (C.escudos = {}))[ch] = true;   // porta-ok: 122.1c tira o marcador no lugar do evento
  M.log(e, o.n, 'perde um marcador de escudo');
  return true;
};
// por lembrada: a fonte é um dos objetos presos ao efeitoTemporario que deu a substituição (em alvo, 611.2c) — "until your next
// turn, prevent all damage target permanent would deal" (Gideon of the Trials +1); o resto do filtro vale como sempre
function porBate(e: Estado, F: FonteSubst, por: Filtro, fonte: Obj) {
  const { lembrada, ...resto } = por as Filtro & { lembrada?: boolean };
  if (lembrada && !(F.temp && M.tempTem(F.temp, fonte))) return false;
  return !Object.keys(resto).length || M.bate(e, fonte, resto, { voce: F.ctrl, este: F.id });
}
// depois da prevenção (615.5): efeitos sem escolha e sem dano novo (Vigor, Bloatfly Swarm: marcador; The Mindskinner: moer)
// reflexo: "when damage is prevented this way, [fonte] deals that much damage to any other target" (Phyrexian Vindicator, 603.2):
// o gatilho vai à pilha com alvo próprio e leva o dano prevenido em {conta:{de:'resultado'}} (memReflexo)
const DEPOIS_OK = new Set(['marcador', 'moer', 'perderVida', 'ganharVida', 'comprar', 'ficha', 'reflexo', 'dano']);   // dano sem alvo: Comeuppance
const semAlvo = (f: any) => !(f.op === 'dano' && f.em?.alvo !== undefined);   // dano com alvo: só pelo reflexo (pilha)
M.depoisOk = (fxs: any[]) => fxs.every((f: any) => f && DEPOIS_OK.has(f.op) && semAlvo(f)) && M.fxSuportado(fxs);
M.substDano = (e, q, { fonte, combate = false, jog, o }: any) => {
  if (!(q > 0)) return 0;
  // "prevent all combat damage that would be dealt to and dealt by that creature this turn" (Maze of Ith, 615): semDanoCombate recebido
  const SR = combate && o && e.turno.combate && e.turno.combate.semDanoRec;
  if (SR && SR[o.id] === o.ts && !M.danoNaoPrevenivel(e, combate, fonte)) return 0;
  if (o && !M.danoNaoPrevenivel(e, combate, fonte) && M.escudo(e, o, combate)) return 0;
  const lista = substsDe(e, 'dano').filter(({ F, s }) => {
    if (s.combate !== undefined && !!s.combate !== !!combate) return false;
    if (s._j !== undefined) {                                          // "esse jogador ou permanente que ele controla" (Lightning, Army of One)
      if (jog !== undefined ? jog !== s._j : !(o && o.ctrl === s._j)) return false;
    } else if (s.jog === 'doEvento') return false;                     // sem o jogador do evento fixado: não vale
    else if (s.jog !== undefined || s.quem !== undefined) {
      // encantado: o jogador que esta Aura encanta (Curse of Bloodletting, 303.4a)
      const alvoJ = s.jog === 'voce' ? jog === F.ctrl : s.jog === 'encantado' ? jog === M.encantadoDe(e, { voce: F.ctrl, este: F.id }) : jog !== F.ctrl;
      const okJ = s.jog !== undefined && jog !== undefined && alvoJ;
      const okO = s.quem !== undefined && o !== undefined && substQuem(e, F, s, o);
      if (!okJ && !okO) return false;
    }
    if (s.por && !(fonte && porBate(e, F, s.por, fonte))) return false;
    if (!M.ehFonteEscolhida(s, fonte)) return false;   // "a source of your choice" (Deflecting Palm): fx/desviar-dano.ts
    return substSe(e, F, s);
  });
  const rd = jog !== undefined && lista.find(r => r.s.muda.redirecionar === 'encantada' && M.anexadoA(e, r.F)?.zona === 'campo');
  if (rd) return redirecionar(e, q, fonte, combate, M.anexadoA(e, rd.F));
  if (lista.some(r => r.s.muda.prevenir) && !M.danoNaoPrevenivel(e, combate, fonte)) {   // Bonecrusher Giant: prevenir não vale (615.12)
    // "whenever damage that would be dealt to you is prevented" (Selfless Squire)
    if (jog !== undefined && M.evento) M.evento(e, { ev: 'danoPrevenido', jog, q, combate });
    // "for each 1 damage prevented this way, create…" (Inkshield): um escudo só leva o crédito
    const r = lista.find(r => r.s.muda.prevenir && r.s.muda.fichaPorDano);
    if (r) M.criarFichas(e, r.F.ctrl, r.s.muda.fichaPorDano, q);
    const uma = lista.find(r => r.s._uma); if (uma) M.gastarEscudoFonte(e, uma.s, q, fonte);   // "the next time" (615.7): fx/desviar-dano.ts
    // "prevent that damage, remove that many +1/+1 counters…, then give each player a rad counter for each removed" (Bloatfly
    // Swarm, 615.5): depois = efeitos da própria substituição; resultado = o dano prevenido (e depois, quantos tirou)
    for (const { F, s } of lista) {
      if (!s.muda.prevenir || !s.depois) continue;
      const ctx: any = { voce: F.ctrl, este: F.id, resultado: q, alvos: [], ilegal: {}, lki: {},
        movidos: o ? [{ id: o.id, ts: o.ts }] : [],   // em 'anterior': "that creature" (Vigor)
        // o evento do dano prevenido: em 'doEvento' = a fonte, quem 'controladorDoEvento' = quem a controla ("that source's controller", Comeuppance)
        ev: { ev: 'dano', fonte: fonte ? fonte.id : -1, ts: fonte?.ts, fctrl: fonte?.ctrl, jog, o: o?.id, q, combate } };
      for (const f of s.depois) M.executar(e, f, ctx, (_j, _t, ops) => ops[0]);
    }
    return 0;
  }
  // "prevent the next 2 damage" (Eiganjo Castle, 615.7), antes de dobrar (a ordem que dá menos dano, 616.1): fx/desviar-dano.ts
  if (o && e.efTemp?.length && !M.danoNaoPrevenivel(e, combate, fonte) && !(q = M.gastarEscudoPontos(e, q, o))) return 0;
  for (const r of lista) if (r.s.muda.teto !== undefined) q = Math.min(q, r.s.muda.teto);
  // "the next time… double" (Desperate Gambit): _uma gasta o escudo
  for (const r of lista) if (r.s.muda.mult) { q *= r.s.muda.mult; if (r.s._uma) M.gastarEscudoFonte(e, r.s, 0); }
  // "deals that much damage plus N instead" (Torbran, 614.1a). Com dobrar junto, quem recebe escolhe a ordem (616.1):
  // dobrar antes de somar dá menos dano, então é a ordem que ele pega. A soma vem antes da metade pelo mesmo motivo.
  for (const { F, s } of lista) if (s.muda.soma !== undefined) q += M.qtd(e, s.muda.soma, { voce: F.ctrl, este: F.id }) || 0;
  // "deals damage equal to [power] instead" se menor (Ojer Axonil): depois da soma e antes da metade, a ordem que dá menos (616.1)
  for (const { F, s } of lista) if (s.muda.piso !== undefined) q = Math.max(q, M.qtd(e, s.muda.piso, { voce: F.ctrl, este: F.id }) || 0);
  // "prevent half that damage, rounded up" (Gisela): passa a metade arredondada para baixo
  if (!M.danoNaoPrevenivel(e, combate, fonte)) for (const r of lista) if (r.s.muda.metade) q = Math.floor(q / 2);
  // "damage that would reduce your life total to less than 1 reduces it to 1 instead" (Serra the Benevolent, Worship)
  if (jog !== undefined && lista.some(r => r.s.muda.vidaMin === 1)) q = Math.max(0, Math.min(q, e.jogs[jog].vida - 1));
  return q;
};

