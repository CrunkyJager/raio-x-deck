// src/motor/fx/animar.ts — op animar (CR 613.1d/613.4b): o objeto vira um P/R com tipos (camadas 4 e 7b), "além dos
// outros tipos". Saiu de fx/permanentes.ts na T18 (02/12/2026). Preso ao objeto (o.anim, mesmo ts), lido no M.dadoDe
// (estado/dados.ts, misto em estado/base.ts). Os números são lidos na resolução (611.2c); com ptVivo a conta é a da
// habilidade dada "this creature's P/T are each equal to …" (613.4b): o.anim guarda ptQ e o M.poder relê (jogo.ts baseDe). Prazo: fimDoTurno sai na
// limpeza (514.2); proximoTurnoSeu no começo do seu turno (M.fimProxTurno, fx/temporario.ts); enquantoNoCampo com src.
import { M, type Ctx, type Efeito, type Estado, type Estatica, type Gatilho, type PalavraChave, type Quantidade } from '../nucleo';
import { H, dadoOk, qtdOk, objsDe, qtdDe, EST_REGRA } from '../efeitos';

// habil: gatilhos (Den of the Bugbear: "e ganha 'sempre que ataca, …'", o.ganhos.gat, a limpeza zera) e "can't be blocked"
// (Creeping Tar Pit: est no o.anim, lida pelo misto). O gat (o.ganhos) só até o fim do turno; a est vai junto do o.anim e vale
// pelo prazo dele ("becomes a 9/9 … and can't be blocked" para sempre: Vronos −7)
// atv: "becomes a … creature with '{X}: This creature gets +X/+0'" (Lavaclaw Reaches): a ativada vai no o.anim e vale pelo
// prazo dele (613.1f, camada 6; some com a limpeza ou ao perder a animação), lida pelo misto (estado/base.ts)
const animHabilOk = (h: any) => !!h && Object.keys(h).length > 0 && Object.keys(h).every(k => k === 'gat' || k === 'est' || k === 'atv')
  && (h.gat || []).every((g: Gatilho) => M.gatOk(g)) && (h.atv === undefined || (Array.isArray(h.atv) && h.atv.length > 0
    && h.atv.every((a: any) => !!a && M.custoSuportado(a.custo || {}) && M.fxSuportado(a.fx, { topo: false }))))
  && (h.est || []).every((s: Estatica) => s.afeta === 'este' && Object.keys(s).length === 2 && EST_REGRA.includes(s.modo));
// enquantoMarcador: "for as long as it has a shadow counter" (Minas Morgul); a atv/est dada vai no o.anim e cai junto (Ultima: "has '{T}: Add {C}'")
const duraOk = (f: Efeito) => ['fimDoTurno', 'sempre', 'proximoTurnoSeu'].includes(f.dura) || (f.dura === 'enquantoNoCampo' && !f.habil)
  || (f.dura === 'enquantoMarcador' && typeof f.tipoMarc === 'string' && (!f.habil || !f.habil.gat));
const fimDe = (f: Efeito, ctx: Ctx) => f.dura === 'fimDoTurno' ? 'turno' : f.dura === 'proximoTurnoSeu' ? ctx.voce : null;
const listaStr = (l: unknown) => l === undefined || (Array.isArray(l) && l.every(t => typeof t === 'string'));

Object.assign(H, {
  animar: {
    // super: "becomes a legendary …" (Cacophony Unleashed); tiraTipo/trocaSub/tiraTudo: "becomes a green Elk creature with
    // base 3/3 and loses all abilities" (Oko +1: camadas 4, 5, 6 e 7b)
    // barraKw: as de tiraKw nem voltam enquanto durar ("lose hexproof and shroud and can't have or gain hexproof and shroud",
    // Arcane Lighthouse; lido no M.kwDe, estado/habilidades.ts)
    campos: ['p', 'r', 'tipos', 'sub', 'kw', 'cores', 'dura', 'todosTipos', 'tiraKw', 'habil', 'soSub', 'super', 'tiraTipo', 'trocaSub', 'tiraTudo',
      'tipoMarc', 'barraKw', 'ptVivo'],
    qtd: (q: unknown) => q === undefined,
    ok: (f: Efeito) => f.em !== undefined && (f.soSub === undefined || (f.soSub === true && (f.sub || []).length > 0))
      && (f.habil === undefined || ((f.dura === 'fimDoTurno' || !f.habil.gat) && animHabilOk(f.habil)))
      && duraOk(f) && (f.p === undefined) === (f.r === undefined)
      && [f.p, f.r].every(q => q === undefined || (qtdOk(q) && !dadoOk(q))) && M.kwListaOk(f.kw) && M.kwListaOk(f.tiraKw)
      && (f.todosTipos === undefined || f.todosTipos === true) && (f.tiraTudo === undefined || (f.tiraTudo === true && f.dura !== 'enquantoNoCampo'))
      && (f.trocaSub === undefined || f.trocaSub === true) && listaStr(f.tiraTipo)
      && (f.barraKw === undefined || (f.barraKw === true && (f.tiraKw || []).length > 0))
      && (f.ptVivo === undefined || (f.ptVivo === true && f.p !== undefined))
      && (f.p !== undefined || (f.tipos || []).length > 0 || (f.sub || []).length > 0 || (f.kw || []).length > 0 || (f.tiraKw || []).length > 0
        || !!f.tiraTudo || !!f.habil),   // só perder tudo (Primordial Plasm) ou só ganhar a habilidade (Sorin −8)
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      const os = objsDe(e, f, ctx).filter(o => o.zona === 'campo'); if (!os.length) return;
      const F0 = e.objs[ctx.este] && e.objs[ctx.este].zona === 'campo' ? e.objs[ctx.este] : null;
      if (f.dura === 'enquantoNoCampo' && !F0) return;                  // a fonte já saiu: a duração acabou antes de começar (611.2b)
      const n = (q: Quantidade) => typeof q === 'number' ? q : qtdDe(e, q, ctx);
      const pt = f.p !== undefined ? [n(f.p), n(f.r)] : undefined, fim = fimDe(f, ctx);
      // src: "for as long as you control [fonte]" (Welcome to . . . I)
      const src = f.dura === 'enquantoNoCampo' && F0 ? { src: { id: F0.id, ts: F0.ts, ctrl: ctx.voce } } : {};
      const mais = { ...(f.super ? { super: f.super } : {}), ...(f.tiraTipo ? { tiraTipo: f.tiraTipo } : {}), ...(f.trocaSub ? { trocaSub: true } : {}),
        ...(f.tiraKw ? { tiraKw: f.tiraKw.map(M.kwTira) } : {}), ...(f.habil && f.habil.est ? { est: f.habil.est } : {}), ...src,
        ...(f.habil && f.habil.atv ? { atvAnim: f.habil.atv } : {}),
        ...(f.barraKw ? { barraKw: true } : {}), ...(f.ptVivo && pt ? { ptQ: [f.p, f.r] } : {}) };
      for (const o of os) {
        // todosTipos (Mirror Entity, 205.3m): "ganha todos os tipos de criatura" = metamorfo dado (lido em tiposCriatura)
        const kw = f.todosTipos ? [...(f.kw || []), { k: 'metamorfo' }] : f.kw;
        // 613.1f: perde as habilidades antes do que o mesmo efeito dá (tE maior volta): a kw e a habilidade da ficha do subtipo
        // o perder tudo também acaba sem o marcador (611.2b)
        const doMarc = f.dura === 'enquantoMarcador' ? { src: { id: o.id, ts: o.ts, marc: f.tipoMarc } } : {};
        // ("becomes a Treasure artifact with…", 111.10)
        if (f.tiraTudo) (o.anim || (o.anim = [])).push({ ts: o.ts, semHab: true, tE: ++e.ts, fim, ...doMarc });
        (o.anim || (o.anim = [])).push({ ts: o.ts, tipos: f.tipos, sub: f.sub, soSub: !!f.soSub, pt, kw, cores: f.cores, fim, tE: ++e.ts, ...mais,
          ...doMarc, ...(f.tiraTudo ? M.atvFichaDe(f.sub) : {}) });
        if (f.habil && f.habil.gat) o.ganhos = { ...(o.ganhos || {}), gat: [...((o.ganhos && o.ganhos.gat) || []), ...f.habil.gat] };   // 613.1f
        M.log(e, o.n, 'vira', [pt ? pt.join('/') : '', ...(f.sub || []), ...(f.tipos || [])].filter(Boolean).join(' '));
      }
      e.vCamada = (e.vCamada || 0) + 1;
    },
  },
  // 613.4d: "switch [em]'s power and toughness until end of turn" (camada 7d, lida no M.poder: M.trocaPR em estado/leituras.ts)
  trocarPR: {
    campos: ['dura'], qtd: (q: unknown) => q === undefined, ok: (f: Efeito) => f.em !== undefined && f.dura === 'fimDoTurno',
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      const ids = objsDe(e, f, ctx).filter(o => o.zona === 'campo' && M.temTipo(e, o, 'Creature')).map(o => ({ id: o.id, ts: o.ts }));
      if (ids.length) (e.efTemp || (e.efTemp = [])).push({ ctrl: ctx.voce, est: [], este: null, ids, trocaPR: true, fim: 'turno', ts: ++e.ts });
      e.vCamada = (e.vCamada || 0) + 1;
    },
  },
});
