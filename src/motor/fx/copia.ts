// src/motor/fx/copia.ts — cópia de permanente (CR 707, camada 1): as exceções de 707.9b/c ("except …") e o op
// copiarPermanente (saiu de fx/permanentes.ts na T18, 02/12/2026). As exceções valem nos três caminhos de cópia:
// entrar como cópia (entrada.ts, subst entra emVez copiarPermanente), virar cópia (op copiarPermanente) e ficha cópia
// (efeitos.ts copiaDe, token.copiaDe). Elas fazem parte dos valores copiáveis (707.9b): quem copiar a cópia as leva.
import { M, type Ctx, type Dado, type Efeito, type Estado, type Obj } from '../nucleo';
import { H, emOk, objsDe } from '../efeitos';

// as exceções que o motor sabe aplicar (os campos que o banco escreve no copiarPermanente / na ficha cópia):
//   maisTipos, maisSub  "in addition to its other types" (Molten Duplication, Saheeli −2)
//   maisCores           "in addition to its other colors" (Ratadrabik of Urborg: a ficha também é preta)
//   soTipos             "it's a [tipo] and loses all other card types" (Imposter Mech, Machine God's Effigy)
//   kw, atv, gat        palavras-chave / habilidades a mais (Cursed Mirror "has haste", Effigy "{T}: Add {U}")
//   kwSeFalta           palavra-chave a mais só se a original não tem a mesma (k): "has vanishing 3 if that creature doesn't have vanishing" (Flesh Duplicate)
//   naoLendaria         "it isn't legendary" (Spark Double, Helm of the Host)
//   maisSuper           "it's legendary in addition to its other types" (Sakashima the Impostor; op e entrada: campo super)
//   mantemNome          "except its name is [o próprio]" (Chameleon, Master of Disguise)
//   mantemHabil         true = "has [this]'s other abilities" (Sakashima); 'esta' = "has this ability" (Thespian's Stage)
//   ptMetade            "power and toughness are half that creature's, rounded up" (Saw in Half)
const EXCETO = ['maisTipos', 'maisSub', 'maisSuper', 'maisCores', 'soTipos', 'kw', 'atv', 'gat', 'naoLendaria', 'mantemNome', 'mantemHabil', 'ptMetade',
  'ptCopia', 'soCores', 'kwSeFalta'];
const un = (a: unknown[] | undefined, b: unknown[] | undefined) => b && b.length ? [...new Set([...(a || []), ...b])] : a;
const soma = (a: unknown[] | undefined, b: unknown[] | undefined) => b && b.length ? [...(a || []), ...b] : a;
const ehCopia = (a: any) => (a.fx || []).some((f: Efeito) => f.op === 'copiarPermanente');

/** os valores copiáveis de base (707.2) com as exceções de x (707.9b); meu = o dado impresso de quem vira a cópia */
M.comExceto = (base: Dado, x: any, meu?: Dado) => {
  const r: any = { ...base };
  if (x.soTipos) r.tipos = x.soTipos;   // o P/R impresso continua copiável (707.2) e vale se ela virar criatura (Imposter Mech tripulado)
  r.tipos = un(r.tipos, x.maisTipos); r.sub = un(r.sub, x.maisSub); r.super = un(r.super, x.maisSuper);
  if (x.maisCores) r.cores = 'WUBRG'.split('').filter(c => (r.cores || '').includes(c) || x.maisCores.includes(c)).join('');
  r.kw = soma(r.kw, x.kw);
  const temK = (k: string) => (base.kw || []).some((b: any) => b.k === k);   // kwSeFalta olha a original (707.2), não as outras exceções
  if (x.kwSeFalta) r.kw = soma(r.kw, x.kwSeFalta.filter((k: any) => !temK(k.k)));
  r.atv = soma(r.atv, x.atv); r.gat = soma(r.gat, x.gat);
  if (x.naoLendaria) r.super = (r.super || []).filter((s: string) => s !== 'Legendary');
  if (x.ptMetade && Array.isArray(r.pt)) r.pt = r.pt.map((n: number) => Math.ceil(n / 2));
  if (x.ptCopia) r.pt = [...x.ptCopia]; if (x.soCores !== undefined) r.cores = x.soCores;   // "except it's a 4/4 black Zombie" (Lazotep Convert)
  if (meu && x.mantemNome) r.n = meu.n;
  if (meu && x.mantemHabil === true) for (const k of ['kw', 'est', 'atv', 'gat']) r[k] = soma(r[k], meu[k]);
  if (meu && x.mantemHabil === 'esta') {   // "it has this ability": a ativada (Thespian's Stage) ou o gatilho (Court of Vantress) que copia
    r.atv = soma(r.atv, (meu.atv || []).filter(ehCopia)); r.gat = soma(r.gat, (meu.gat || []).filter(ehCopia)); }
  for (const k of ['tipos', 'sub', 'super', 'kw', 'atv', 'gat', 'pt']) if (r[k] === undefined) delete r[k];
  return r;
};
const excetoOk = (f: any) => (f.mantemHabil === undefined || f.mantemHabil === true || f.mantemHabil === 'esta')
  && [f.maisCores, f.soCores].every(c => c === undefined || /^W?U?B?R?G?$/.test(c))
  && (f.ptCopia === undefined || (Array.isArray(f.ptCopia) && f.ptCopia.length === 2 && f.ptCopia.every(Number.isInteger)))
  && ['maisTipos', 'maisSub', 'maisSuper', 'soTipos'].every(k => f[k] === undefined
    || (Array.isArray(f[k]) && f[k].every((t: unknown) => typeof t === 'string')))
  && M.kwListaOk(f.kw) && M.kwListaOk(f.kwSeFalta) && (f.gat || []).every((g: any) => M.gatOk(g));
M.excetoOk = excetoOk;
// copiaDe 'doEvento': o objeto do evento; no dano (sem id) é quem CAUSOU o dano, ev.fonte ("copy of it": Impostor Syndrome)
M.copiaDoEvento = (e: Estado, ctx: Ctx) => ctx.ev && e.objs[ctx.ev.ev === 'dano' ? ctx.ev.fonte : ctx.ev.id];
// subst "você pode fazer esta entrar como cópia de [f] no campo, exceto …" (CR 707.5, 707.9b, 614.1c; entrada.ts):
// tipos/sub/kw aqui SOMAM (são "além dos outros"); virada (Vesuva), dura (Cursed Mirror), marcExtra (Spark Double)
// gat: Estrid's Invocation; ptCopia/soCores: Lazotep Convert
const ENTRA_K = ['op', 'f', 'super', 'virada', 'marcExtra', 'naoLendaria', 'mantemNome', 'mantemHabil', 'soTipos', 'atv', 'gat', 'ptCopia',
  'soCores', 'kwSeFalta'];
M.entraCopiaOk = (s: any) => !!s.emVez && s.emVez.length === 1 && s.emVez[0].op === 'copiarPermanente' && !!s.quem && s.quem.este
  && M.filtroOk(s.emVez[0].f || {}) && M.excetoOk(s.emVez[0]) && Object.entries(s.emVez[0]).every(([k, v]) => ENTRA_K.includes(k)
    || (['tipos', 'sub', 'kw'].includes(k) && Array.isArray(v))
    || (k === 'super' && Array.isArray(v) && v.every(x => typeof x === 'string')) || (k === 'dura' && v === 'fimDoTurno'));

Object.assign(H, {
  // "you may have this become a copy of [fonte] (until end of turn), except …" e "target artifact becomes a copy of another
  // target … until end of turn" (Saheeli −2): o objeto passa a ter os valores copiáveis da fonte (camada 1, o.clone);
  // dura fimDoTurno volta ao que era (o.clone0) na limpeza (turno.ts). A fonte pode ser carta no cemitério
  // ("becomes a copy of target permanent card in your graveyard", Shifting Woodland). mantemGat: Sunfrill Imitator.
  copiarPermanente: {
    campos: ['fonte', 'mantemNome', 'mantemGat', 'super', 'dura', ...EXCETO],
    // em {todos}: "each other token you control becomes a copy of that token" (Brudiclad): a fonte não vira cópia de si
    ok: (f: Efeito) => (f.em === 'este' || (!!f.em && (typeof f.em.alvo === 'number' || (!!f.em.todos && emOk(f.em)))))
      && f.fonte !== undefined && emOk(f.fonte)
      && (f.dura === undefined || f.dura === 'fimDoTurno') && excetoOk(f)
      && (f.super === undefined || (Array.isArray(f.super) && f.super.every((x: unknown) => typeof x === 'string'))),
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      const S0 = f.em.todos ? objsDe(e, { op: 'copiarPermanente', em: f.fonte }, ctx)[0] : null;   // fonte {um}: escolhida antes
      const Os: Obj[] = f.em === 'este' ? [e.objs[ctx.este]]
        : f.em.todos ? objsDe(e, f, ctx).filter(o => !S0 || o.id !== S0.id) : objsDe(e, f, ctx).slice(0, 1);
      for (const O of Os) {
      if (!O || O.zona !== 'campo' || (f.em === 'este' && ctx.lki && ctx.lki.este && O.ts !== ctx.lki.este.ts)) continue;
      const S = S0 || objsDe(e, { em: f.fonte }, ctx).find(x => (x.zona === 'campo' || x.zona === 'cemiterio') && x.id !== O.id)
        // "becomes a copy of that spell" (The Everflowing Well): sem o objeto no campo/cemitério, a mágica do evento na pilha
        || (f.fonte === 'doEvento' ? objsDe(e, { em: 'doEvento', de: 'pilha' }, ctx).find(x => x.zona === 'pilha' && !x.hab) : undefined);
      if (!S) return;
      const { faces, forma, ...base } = M.dadoBase(e, S), meu = O.ficha || M.carta(O.n);
      const clone = M.comExceto({ ...base, n: f.mantemNome ? O.n : base.n || S.n,
        ...(f.mantemGat ? { gat: [...(base.gat || []), ...(meu.gat || [])] } : {}) }, { ...f, maisSuper: f.super }, meu);   // super: legendary in addition
      if (f.dura !== 'fimDoTurno') { O.clone0 = null; O.cloneFim = null; }
      else { if (O.cloneFim !== 'turno') O.clone0 = O.clone || null; O.cloneFim = 'turno'; }
      O.clone = clone; e.vCamada = (e.vCamada || 0) + 1;
      M.log(e, e.jogs[O.ctrl].nome, O.n, 'vira cópia de', S.n, f.dura === 'fimDoTurno' ? '(até o fim do turno)' : '');
      }
    },
  },
});
