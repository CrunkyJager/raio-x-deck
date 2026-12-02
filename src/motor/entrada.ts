// src/motor/entrada.ts — entrar no campo (CR 110.2, 614.1c, 614.12): M.decidirEntrada pergunta tudo antes de mexer e
// M.aplicarEntrada mexe. Saiu de efeitos.ts em 01/12/2026 (ver MAPA.md); M.entrarPermanente (efeitos.ts) junta as duas.
import { M, type Dado, type Estado, type Obj, type Perguntar } from './nucleo';
import { TIPOS_DE_CARTA, entraComMarcadores, escolherN, sacEntraOk, viradaPorOutras } from './efeitos';

M.decidirEntrada = (e: Estado, id: number, ctrl: number, { virada = false, face = undefined }: any = {}, ask: Perguntar) => {
  const o = e.objs[id], d = face === undefined ? M.dadoDe(e, o) : M.dadoFace(M.carta(o.n), face), ctx = { voce: ctrl, este: id };
  let vir = virada, pagaVida = 0;
  // as de outras permanentes (614.12: vê como vai entrar, sob ctrl). Desvirada e virada juntas: quem controla a que entra
  // escolhe a ordem (616.1), aplica a desvirada por último → entra desvirada. A própria: a 1ª cuja condição vale (Starting Town).
  const vo = viradaPorOutras(e, { ...o, ctrl }), desv = vo === false;
  if (vo === true) vir = true;
  const s = desv ? null : (d.subst || []).find(x => x.ev === 'entra' && x.muda && x.muda.virada && x.quem && x.quem.este && M.condicao(e, x.se, ctx));
  if (desv) vir = false;
  if (s) {
    if (s.aMenosQue && ask) {
      const ops: any[] = [{ a: 'naoPagar' }], c = s.aMenosQue.custo;
      if (c.vida && e.jogs[ctrl].vida >= c.vida && !M.vidaFixa(e, ctrl)) ops.push({ a: 'pagar' });   // CR 119.4, 119.8
      if (c.revelar) for (const r of M.objetosQue(e, { ...c.revelar.f, dono: 'voce', zona: 'mao' }, ctx)) if (r.id !== id) ops.push({ a: 'revelar', rid: r.id });
      const r = ask(ctrl, 'aMenosQue', ops, { id, vida: c.vida || 0 });
      if (r.a === 'naoPagar') vir = true; else if (r.a === 'pagar') pagaVida = c.vida;
    } else if (s.talvez) { if (ask && ask(ctrl, 'talvez', [{ a: 'sim' }, { a: 'nao' }], { op: 'entraVirada', id }).a === 'sim') vir = true; }   // "you may have this land enter tapped" (Mariposa Military Base)
    else vir = true;
  }
  let escolha: any = null, clone: any = null;
  const cp = ask && (d.subst || []).find(x => x.ev === 'entra' && x.emVez && x.emVez[0] && x.emVez[0].op === 'copiarPermanente');
  if (cp) {                                                          // clone (707.5): escolhe ao entrar; a cópia são os valores copiáveis (707.2)
    const fz = cp.emVez[0], cand = M.objetosQue(e, { ...(fz.f || {}), zona: 'campo' }, ctx).filter(x => x.id !== id);
    if (cand.length) {
      const r = ask(ctrl, 'escolherCarta', [...cand.map(x => ({ a: 'escolherCarta', id: x.id })), { a: 'nenhum' }], { id, op: 'copiarPermanente' });
      if (r.a !== 'nenhum' && e.objs[r.id]) {
        const S = e.objs[r.id], { faces, forma, ...base } = M.dadoBase(e, S);
        clone = { ...base, n: base.n || S.n, ...(fz.tipos ? { tipos: [...new Set([...(base.tipos || []), ...fz.tipos])] } : {}) };
      }
    }
  }
  if (ask) {
    for (const sb of d.subst || []) {
      if (sb.ev !== 'entra' || !sb.emVez || escolha) continue;
      for (const fz of sb.emVez) {
        if (fz.op !== 'escolher') continue;
        let ops;
        if (fz.o === 'cor') ops = (fz.cores || 'WUBRG').split('').map(c => ({ a: 'cor', v: c }));
        else if (fz.o === 'tipoCriatura') {      // opções = tipos das criaturas do próprio deck (lista finita e útil)
          const t = new Set<any>();
          for (const x of Object.values<any>(e.objs)) if (x.dono === o.dono && !x.hab && M.temTipo(e, x, 'Creature')) (M.dadoDe(e, x).sub || []).forEach(s2 => t.add(s2));
          ops = [...t].sort().map(v => ({ a: 'tipo', v }));
          if (!ops.length) continue;
        } else if (fz.o === 'tipoCarta') {        // "choose a card type" (Cloud Key: artifact, creature, enchantment, instant ou sorcery)
          ops = (fz.tipos || ['Artifact', 'Creature', 'Enchantment', 'Instant', 'Sorcery']).map(v => ({ a: 'tipoCarta', v }));
        } else if (fz.o === 'modo') {             // "As this enters, choose X or Y" (Mirrodin Besieged, Sieges): os modos são os nomes que as habilidades leem
          ops = M.modosDe(d).map(v => ({ a: 'modo', v }));
          if (!ops.length) continue;
        } else if (fz.o === 'tipo') ops = (fz.tipos || TIPOS_DE_CARTA).map(v => ({ a: 'tipoCarta', v }));   // "choose a card type" (205.2a); Cloud Key dá a lista
        else continue;
        const r = ask(ctrl, 'escolha', ops, { id, o: fz.o });
        escolha = fz.o === 'cor' ? { cor: r.v } : fz.o === 'modo' ? { modo: r.v } : fz.o === 'tipo' ? { tipoCarta: r.v } : { tipo: r.v };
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
  return { id, ctrl, vir, pagaVida, escolha, face, clone, tumulto, ...(sacEntra ? { sacEntra } : {}) };
};
function temTumulto(e: Estado, o: Obj, d: Dado, ctrl: number) {
  if (!(d.tipos || []).includes('Creature')) return false;
  if ((d.kw || []).some(x => x.k === 'tumulto')) return true;
  for (const id of e.campo) {
    const F = e.objs[id]; if (F.ctrl !== ctrl) continue;
    for (const s of M.dadoDe(e, F).est || []) if (s.modo === 'continuo' && (s.kw || []).some(x => x.k === 'tumulto') && s.afeta && typeof s.afeta === 'object'
      && M.bate(e, { ...o, ctrl }, { ...s.afeta, zona: o.zona }, { voce: F.ctrl, este: F.id })) return true;
  }
  return false;
}
M.aplicarEntrada = (e: Estado, { id, ctrl, vir, pagaVida, escolha, face, conj = null, conjDe = null, anim = null, x = 0, marc = null, clone = null, sacEntra = null, tumulto = null, conjurada = false, conc = null, baixo = null }: any) => {
  if (pagaVida) M.perderVida(e, ctrl, pagaVida, { pago: true });
  if (sacEntra) for (const sid of sacEntra.ids) if (e.objs[sid] && e.objs[sid].zona === 'campo') M.mover(e, sid, 'cemiterio', { sac: true });   // 701.21, antes de entrar
  const o = M.mover(e, id, 'campo', { virada: vir, face, conj, conjDe, anim, clone, conjurada, conc, baixo });   // conjurada: marcada ANTES do evento (603.4: "if you cast it" é visto ao disparar)   // conc: entra já anexada como Aura (702.103b)
  o.ctrl = ctrl; o.escolha = escolha; e.vCamada = (e.vCamada || 0) + 1;   // camadas: refaz as fontes (estado.ts) · porta-ok: controle ao entrar (M.mover, 110.2)
  entraComMarcadores(e, o, x);                                       // 614.1c: já entra com eles (antes das ABE)
  if (marc) for (const t in marc) M.porMarcadores(e, o, t, marc[t]);   // "volta com um marcador -1/-1" (persistir)
  if (sacEntra && sacEntra.q > 0) M.porMarcadores(e, o, sacEntra.t, sacEntra.q);
  if (tumulto === 'marcador') M.porMarcadores(e, o, '+1/+1', 1);
  else if (tumulto === 'pressa') (o.anim || (o.anim = [])).push({ ts: o.ts, kw: [{ k: 'pressa' }], fim: null });   // 702.136a: pressa enquanto estiver no campo
  M.log(e, e.jogs[ctrl].nome, 'põe no campo', baixo ? 'uma criatura virada para baixo' : o.n, vir ? '(virado)' : '', conc && e.objs[conc.o] ? '(Aura em ' + e.objs[conc.o].n + ')' : '');
  return o;
};
