// src/motor/entrada.ts — entrar no campo (CR 110.2, 614.1c, 614.12): M.decidirEntrada pergunta tudo antes de mexer e
// M.aplicarEntrada mexe. Saiu de efeitos.ts em 01/12/2026 (ver MAPA.md); M.entrarPermanente (efeitos.ts) junta as duas.
import { M, type Dado, type Estado, type Obj, type Perguntar } from './nucleo';
import type { PalavraChave, Subst } from './nucleo';
import { SUBST, TIPOS_DE_CARTA, entraComMarcadores, escolherN, sacEntraOk, viradaPorOutras } from './efeitos';
import { opcoesDeNome } from './nomear';

M.decidirEntrada = (e: Estado, id: number, ctrl0: number, { virada = false, face = undefined }: any = {}, ask: Perguntar) => {
  const o = e.objs[id], d = face === undefined ? M.dadoDe(e, o) : M.dadoFace(M.carta(o.n), face);
  const ctrl = M.ctrlNaEntrada(e, id, ctrl0, d, ask), ctx = { voce: ctrl, este: id };   // "enters under the control of an opponent of your choice" (614.12)
  let vir = virada, pagaVida = 0;
  // as de outras permanentes (614.12: vê como vai entrar, sob ctrl). Desvirada e virada juntas: quem controla a que entra
  // escolhe a ordem (616.1), aplica a desvirada por último → entra desvirada. A própria: a 1ª cuja condição vale (Starting Town).
  const vo = viradaPorOutras(e, { ...o, ctrl }), desv = vo === false;
  if (vo === true) vir = true;
  const s = desv ? null : (d.subst || []).find((x: Subst) => x.ev === 'entra' && x.muda && x.muda.virada && x.quem && x.quem.este && M.condicao(e, x.se, ctx));
  if (desv) vir = false;
  if (s) {
    if (s.aMenosQue && ask) {
      const ops: any[] = [{ a: 'naoPagar' }], c = s.aMenosQue.custo;
      if (c.vida && e.jogs[ctrl].vida >= c.vida && !M.vidaFixa(e, ctrl)) ops.push({ a: 'pagar' });   // CR 119.4, 119.8
      const rev = c.revelar ? M.objetosQue(e, { ...c.revelar.f, dono: 'voce', zona: 'mao' }, ctx).filter(r => r.id !== id) : [];
      for (const r of rev) ops.push({ a: 'revelar', rid: r.id });
      if (c.revelar && c.revelar.ouControla) {   // contemplar (behold): ou uma sua no campo (Theorist's Sanctum)
        for (const r of M.objetosQue(e, { ...c.revelar.f, ctrl: 'voce', zona: 'campo' }, ctx)) ops.push({ a: 'revelar', rid: r.id });
      }
      const r = ask(ctrl, 'aMenosQue', ops, { id, vida: c.vida || 0 });
      if (r.a === 'naoPagar') vir = true; else if (r.a === 'pagar') pagaVida = c.vida;
    } else if (s.talvez) {   // "you may have this land enter tapped" (Mariposa Military Base)
      if (ask && ask(ctrl, 'talvez', [{ a: 'sim' }, { a: 'nao' }], { op: 'entraVirada', id }).a === 'sim') vir = true;
    }
    else vir = true;
  }
  let escolha: any = null, clone: any = null, cloneFim = false, marcE: any = null;
  const cp = ask && (d.subst || []).find((x: Subst) => x.ev === 'entra' && x.emVez && x.emVez[0] && x.emVez[0].op === 'copiarPermanente');
  if (cp) {                                                          // clone (707.5): escolhe ao entrar; a cópia são os valores copiáveis (707.2)
    const fz = cp.emVez[0], cand = M.objetosQue(e, { ...(fz.f || {}), zona: (fz.f && fz.f.zona) || 'campo' }, ctx).filter(x => x.id !== id);
    if (cand.length) {
      const r = ask(ctrl, 'escolherCarta', [...cand.map(x => ({ a: 'escolherCarta', id: x.id })), { a: 'nenhum' }], { id, op: 'copiarPermanente' });
      if (r.a !== 'nenhum' && e.objs[r.id]) {
        const S = e.objs[r.id], { faces, forma, ...base } = M.dadoBase(e, S);
        // 707.9b: as exceções ("except it's a Bird … and it has flying") fazem parte dos valores copiáveis (fx/copia.ts)
        clone = M.comExceto({ ...base, n: base.n || S.n }, { ...fz, maisTipos: fz.tipos, maisSub: fz.sub, maisSuper: fz.super }, d);
        if (fz.virada) vir = true;                                     // "enter tapped as a copy" (Vesuva)
        if (fz.dura === 'fimDoTurno') cloneFim = true;                  // "… until end of turn" (Cursed Mirror)
        const tc = clone.tipos || [];                                   // Spark Double: um marcador a mais
        if (fz.marcExtra) marcE = tc.includes('Planeswalker') ? { loyalty: 1 } : tc.includes('Creature') ? { '+1/+1': 1 } : null;
      }
    }
  }
  let troca: number | null = null;   // "As this enters, you may exchange its text box and another creature's" (Deadpool; lembrancas.ts)
  const tcx = ask && (d.subst || []).find((x: Subst) => x.ev === 'entra' && x.emVez && x.emVez[0] && x.emVez[0].op === 'trocarCaixa');
  if (tcx) {
    const cand = M.objetosQue(e, { ...(tcx.emVez[0].f || {}), zona: 'campo' }, ctx).filter(x => x.id !== id);
    const ops = [...cand.map(x => ({ a: 'escolherCarta', id: x.id })), { a: 'nenhum' }];
    const r = cand.length ? ask(ctrl, 'escolherCarta', ops, { id, op: 'trocarCaixa' }) : null;
    if (r && r.a !== 'nenhum' && e.objs[r.id]) troca = r.id;
  }
  if (ask) {
    for (const sb of d.subst || []) {
      if (sb.ev !== 'entra' || !sb.emVez || escolha) continue;
      for (const fz of sb.emVez) {
        if (fz.op !== 'escolher') continue;
        let ops;
        if (fz.o === 'cor') ops = (fz.cores || 'WUBRG').split('').map((c: string) => ({ a: 'cor', v: c }));
        else if (fz.o === 'tipoCriatura') {      // opções = tipos das criaturas do próprio deck (lista finita e útil)
          const t = new Set<any>();
          const doDeck = Object.values<any>(e.objs).filter(x => x.dono === o.dono && !x.hab && M.temTipo(e, x, 'Creature'));
          for (const x of doDeck) (M.dadoDe(e, x).sub || []).forEach((s2: string) => t.add(s2));
          const doDeckOk = fz.tipos && fz.tipos.filter((v: string) => t.has(v));   // 'tipos': só um destes (Eclipsed Realms)
          const lista = fz.tipos ? (doDeckOk.length ? doDeckOk : fz.tipos) : [...t].sort();
          ops = lista.map((v: string) => ({ a: 'tipo', v }));
          if (!ops.length) continue;
        } else if (fz.o === 'tipoCarta') {        // "choose a card type" (Cloud Key: artifact, creature, enchantment, instant ou sorcery)
          ops = (fz.tipos || ['Artifact', 'Creature', 'Enchantment', 'Instant', 'Sorcery']).map((v: string) => ({ a: 'tipoCarta', v }));
        } else if (fz.o === 'tipoTerreno') {      // "choose a basic land type" (205.3i; Multiversal Passage): lido no sub 'escolhido' (o.escolha.tipo)
          ops = (fz.tipos || ['Plains', 'Island', 'Swamp', 'Mountain', 'Forest']).map((v: string) => ({ a: 'tipoTerreno', v }));
        } else if (fz.o === 'modo') {             // "As this enters, choose X or Y" (Mirrodin Besieged, Sieges): os modos são os nomes que as habilidades leem
          ops = M.modosDe(d).map((v: string) => ({ a: 'modo', v }));
          if (!ops.length) continue;
        } else if (fz.o === 'nome') {   // "choose a card name" para mágica (Curse of Silence): os nomes das não-terreno dos oponentes (lista finita e útil)
          const nomes = Object.values<any>(e.objs).filter(x => x.dono !== ctrl && !x.hab && x.zona !== 'fora' && !M.temTipo(e, x, 'Land')).map(x => x.n);
          ops = [...new Set(nomes)].sort().map(v => ({ a: 'nome', v }));
          if (!ops.length) continue;
        } else if (fz.o === 'carta') ops = opcoesDeNome(e, ctrl);   // "choose a card name" (Pithing Needle)
        else if (fz.o === 'tipo') ops = (fz.tipos || TIPOS_DE_CARTA).map((v: string) => ({ a: 'tipoCarta', v }));   // "choose a card type" (205.2a)
        else if (fz.o === 'jogador' || fz.o === 'oponente')   // "As this enters, choose a player / an opponent" (Stuffy Doll): o.escolha.jog
          ops = M.vivos(e).filter((j: number) => fz.o === 'jogador' || j !== ctrl).map((j: number) => ({ a: 'jogador', v: j }));
        else if (fz.o === 'numero') ops = M.faixaNumero(e, fz, { voce: ctrl, este: id });   // "choose a number [between A and B]" (Talion)
        else if (fz.o === 'direcao') ops = ['esquerda', 'direita'].map(v => ({ a: 'direcao', v }));   // Pramikon (lembrancas.ts)
        else if (fz.o === 'jogador') ops = M.vivos(e).map((v: number) => ({ a: 'jogador', v }));   // "choose a player" (Stuffy Doll)
        else continue;
        const r = ask(ctrl, 'escolha', ops, { id, o: fz.o });
        const chave = ({ carta: 'nome', nome: 'nome', cor: 'cor', modo: 'modo', tipo: 'tipoCarta', direcao: 'direcao',
          jogador: 'jog', oponente: 'jog', numero: 'n' } as any)[fz.o] || 'tipo';
        escolha = { [chave]: r.v };
        if (fz.n === 2 && fz.o === 'jogador') {   // "choose two players" (Sower of Discord): o segundo entre os que sobraram; os dois em escolha.jogs
          const resto = ops.filter((x: any) => x.v !== r.v);
          if (resto.length) { const r2 = ask(ctrl, 'escolha', resto, { id, o: fz.o }); escolha.jogs = [r.v, r2.v]; }
        }
        break;
      }
    }
  }
  let sacEntra: any = null;                                          // Feasting Hobbit: as Comidas escolhidas e os marcadores
  if (ask) for (const sb of d.subst || []) if (sb.ev === 'entra' && sacEntraOk(sb)) {
    const [a, b] = sb.emVez, cand = M.objetosQue(e, { ...a.f, ctrl: 'voce', zona: 'campo' }, { voce: ctrl, este: id }).filter(x => x.id !== id).map(x => x.id);
    const ids = cand.length ? escolherN(ask, ctrl, 'sacrificar', cand, cand.length, { podeMenos: true, ctx: { id, entra: true } }) : [];
    if (ids.length) sacEntra = { ids, t: b.tipoMarc, q: ids.length * (b.qtd.mult || 1) };
  }
  // tumulto (702.136a): entra com um marcador +1/+1 a mais OU ganha pressa. Vale a dela e a dada por permanente sua (Rhythm
  // of the Wild: "criaturas não-ficha que você controla têm tumulto"), olhando-a como vai estar no campo (614.12)
  const tumulto = ask && temTumulto(e, o, d, ctrl) ? ask(ctrl, 'tumulto', [{ a: 'marcador' }, { a: 'pressa' }], { id }).a : null;
  // "se esta fosse entrar, você pode descartar [f] em vez disso; se não, ela vai para [zona]" (614.1c, Mox Diamond): sem pagar, não entra
  const sp = (d.subst || []).find((x: Subst) => x.ev === 'entra' && x.muda && x.muda.para && x.quem && x.quem.este);
  let desvio = null, descarta = null, sacrifica = null;
  if (sp) {
    const C = sp.aMenosQue && sp.aMenosQue.custo, fd = C && C.descartarF, fs = C && C.sacrificar && C.sacrificar.e[0];   // fs: Lake of the Dead
    const cand = fd ? M.objetosQue(e, { ...fd, dono: 'voce', zona: 'mao' }, ctx).filter(x => x.id !== id)
      : fs ? M.objetosQue(e, { ...fs, ctrl: 'voce', zona: 'campo' }, ctx).filter(x => x.id !== id) : [];
    const a = fs ? 'sacrificar' : 'descartar';
    const r = ask && cand.length ? ask(ctrl, 'aMenosQue', [{ a: 'naoPagar' }, ...cand.map(x => ({ a, rid: x.id }))], { id }) : { a: 'naoPagar' };
    if (r.a === 'descartar') descarta = r.rid; else if (r.a === 'sacrificar') sacrifica = r.rid; else desvio = sp.muda.para;
  }
  const protetor = M.escolherProtetor(e, id, ctrl, d, ask);   // 310.11a (cerco.ts)
  return { id, ctrl, vir, pagaVida, escolha, face, clone, tumulto, protetor, ...(sacEntra ? { sacEntra } : {}), ...(sp ? { desvio, descarta, sacrifica } : {}),
    ...(cloneFim ? { cloneFim } : {}), ...(marcE ? { marc: marcE } : {}), ...(troca !== null ? { troca } : {}) };
};
// a substituição de entrar com outro destino que o motor sabe aplicar: "a menos que descarte 1 [f]" (Mox Diamond) ou sacrifique um [f] (Lake of the Dead)
const sacUm = (c: any) => Object.keys(c).length === 1 && !!c.sacrificar && Object.keys(c.sacrificar).length === 1
  && (c.sacrificar.e || []).length === 1 && M.filtroOk(c.sacrificar.e[0]);
const descUm = (c: any) => c.descartar === 1 && Object.keys(c).every(k => k === 'descartar' || k === 'descartarF') && M.filtroOk(c.descartarF || {});
M.desvioEntraOk = (s: Subst) => typeof s.muda.para === 'string'
  && (!s.aMenosQue || (s.aMenosQue.quem === 'voce' && (sacUm(s.aMenosQue.custo) || descUm(s.aMenosQue.custo))));
// "[this] enters under the control of an opponent of your choice" (614.12, 110.2a): substituição — quem a poria escolhe o oponente
// antes de ela entrar, e ela já entra sob o controle dele (gatilhos de "entra sob o seu controle" veem o novo controlador).
// subst {ev:'entra', quem:{este:true}, muda:{ctrl:'oponenteEscolhido'}} (Xantcha, Sleeper Agent).
M.ctrlNaEntrada = (e: Estado, id: number, ctrl: number, d: Dado, ask: Perguntar | null) => {
  if (!(d.subst || []).some((x: Subst) => x.ev === 'entra' && x.muda && x.muda.ctrl === 'oponenteEscolhido' && x.quem && x.quem.este)) return ctrl;
  const l = M.vivos(e).filter((j: number) => j !== ctrl); if (!l.length) return ctrl;
  const j = l.length < 2 || !ask ? l[0] : ask(ctrl, 'escolha', l.map((x: number) => ({ a: 'jogador', jog: x })), { o: 'jogador', fonte: e.objs[id].n, id }).jog;
  M.log(e, e.jogs[ctrl].nome, 'escolhe', e.jogs[j].nome, 'para controlar', e.objs[id].n); return j;
};
const entraAntes = SUBST.entra;   // a subst que o motor sabe aplicar (cobertura): + muda.ctrl
SUBST.entra = (s: Subst) => entraAntes(s)
  || (!!s.muda && Object.keys(s.muda).length === 1 && s.muda.ctrl === 'oponenteEscolhido' && !!s.quem && s.quem.este);
function temTumulto(e: Estado, o: Obj, d: Dado, ctrl: number) {
  if (!(d.tipos || []).includes('Creature')) return false;
  if ((d.kw || []).some((x: PalavraChave) => x.k === 'tumulto')) return true;
  for (const id of e.campo) {
    const F = e.objs[id]; if (F.ctrl !== ctrl) continue;
    for (const s of M.dadoDe(e, F).est || []) if (s.modo === 'continuo' && (s.kw || []).some((x: PalavraChave) => x.k === 'tumulto')
      && s.afeta && typeof s.afeta === 'object'
      && M.bate(e, { ...o, ctrl }, { ...s.afeta, zona: o.zona }, { voce: F.ctrl, este: F.id })) return true;
  }
  return false;
}
// "Creature cards in graveyards and libraries can't enter the battlefield" (Grafdigger's Cage): estática naoPodeEntrar com f (o filtro
// da carta, com a zona de onde viria); a carta fica onde está (a ação de pôr no campo não acontece, 614 não se aplica: é proibição 101.2)
const naoPodeEntrar = (e: Estado, o: Obj) => !!o && o.zona !== 'campo' && e.campo.some(id => { const F = e.objs[id];
  return (M.dadoDe(e, F).est || []).some((s: any) => s.modo === 'naoPodeEntrar' && s.f && M.bate(e, o, s.f, { voce: F.ctrl, este: F.id })); });
M.aplicarEntrada = (e: Estado, { id, ctrl, vir, pagaVida, escolha, face, conj = null, conjDe = null, anim = null, x = 0, marc = null, clone = null,
  cloneFim = false, sacEntra = null, desvio = null, descarta = null, sacrifica = null, tumulto = null,
  conjurada = false, conc = null, anexo = null, baixo = null, protetor = undefined, troca = null, atacando = null }: any) => {
  if (descarta !== null) M.descartar(e, ctrl, [descarta]);
  if (sacrifica !== null) M.mover(e, sacrifica, 'cemiterio', { sac: true });   // Lake of the Dead (701.21)
  if (desvio) { M.mover(e, id, desvio); M.log(e, e.objs[id].n, 'não entra: vai para', desvio); return null; }   // 614.1c (Mox Diamond)
  if (naoPodeEntrar(e, e.objs[id])) { M.log(e, e.objs[id].n, 'não pode entrar no campo: fica em', e.objs[id].zona); return null; }   // Grafdigger's Cage
  if (pagaVida) M.perderVida(e, ctrl, pagaVida, { pago: true });
  const sacs = sacEntra ? sacEntra.ids.filter((sid: number) => e.objs[sid] && e.objs[sid].zona === 'campo') : [];
  for (const sid of sacs) M.mover(e, sid, 'cemiterio', { sac: true });   // 701.21, antes de entrar
  // conjurada: marcada ANTES do evento (603.4: "if you cast it" é visto ao disparar); conc: entra já anexada como Aura (702.103b)
  // anexo: Aura presa ao alvo (608.3a); ctrl: já entra sob o controle de quem a pôs (110.2a), e o gatilho "sob o seu controle" vê certo
  const o = M.mover(e, id, 'campo', { virada: vir, face, conj, conjDe, anim, clone, conjurada, conc, anexo, baixo, ctrl, atacando });
  o.escolha = escolha; if (protetor !== undefined) o.protetor = protetor; if (cloneFim) o.cloneFim = 'turno';   // a limpeza volta ao que era (o.clone0 = nada)
  e.vCamada = (e.vCamada || 0) + 1;   // camadas: refaz as fontes (estado.ts)
  if (troca !== null && e.objs[troca] && e.objs[troca].zona === 'campo') M.trocarCaixa(e, o, e.objs[troca]);   // Deadpool (612.1)
  entraComMarcadores(e, o, x);                                       // 614.1c: já entra com eles (antes das ABE)
  if (marc) for (const t in marc) M.porMarcadores(e, o, t, marc[t]);   // "volta com um marcador -1/-1" (persistir)
  if (sacEntra && sacEntra.q > 0) M.porMarcadores(e, o, sacEntra.t, sacEntra.q);
  if (tumulto === 'marcador') M.porMarcadores(e, o, '+1/+1', 1);
  else if (tumulto === 'pressa') (o.anim || (o.anim = [])).push({ ts: o.ts, kw: [{ k: 'pressa' }], fim: null });   // 702.136a: pressa enquanto estiver no campo
  const pres = conc || anexo, aura = pres && e.objs[pres.o] ? '(Aura em ' + e.objs[pres.o].n + ')' : '';
  M.log(e, e.jogs[ctrl].nome, 'põe no campo', baixo ? 'uma criatura virada para baixo' : o.n, vir ? '(virado)' : '', aura);
  return o;
};
