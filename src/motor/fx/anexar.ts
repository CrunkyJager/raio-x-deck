// src/motor/fx/anexar.ts — op anexar (CR 301.5 Equipamento, 303.4 Aura, 701.3): prende objetos a uma hospedeira.
// Saiu de fx/permanentes.ts (WRAITHSEER 21/12, teto de linhas) quando ganhou f e a {um} (Armored Skyhunter).
import { M, type Ctx, type Efeito, type Estado, type Manipulador, type PalavraChave } from '../nucleo';
import { H, ateOk, emOk, objsDe, qtdDe } from '../efeitos';

Object.assign(H, {
  anexar: {   // qtd {ate}: quem controla escolhe quais ("attach an Equipment you control to it", Nahiri +2; Ardenn)
    campos: ['a', 'reconf', 'virarAura', 'f'], qtd: (q: any) => q === undefined || ateOk(q),
    // criadas: arma viva (702.92a); doEvento: a criatura que entrou/voltou (Hero's Blade, Nim Deathmantle)
    ok: f => f.em !== undefined && emOk(f.a) && f.a !== undefined && (f.virarAura === undefined || (f.virarAura === true && f.em === 'este'))
      && (f.a === 'este' || f.a === 'criadas' || f.a === 'doEvento' || f.a === 'anterior' || typeof f.a.alvo === 'number'
        || (!!f.a.um && M.filtroOk(f.a.um))) && (f.f === undefined || M.filtroOk(f.f)),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) {
      // f: só as que batem; a {um}: a hospedeira escolhida ao resolver (Armored Skyhunter), depois de ler o em (o um reescreve movidos)
      const os = objsDe(e, f, ctx).filter(o => !f.f || M.bate(e, o, f.f, ctx)); if (f.a.um && !os.length) return;
      const t = objsDe(e, { op: 'anexar', em: f.a }, ctx).find(o => o.zona === 'campo'), n = f.qtd && qtdDe(e, f.qtd, ctx); if (!t) return;
      const ids = os.filter(o => o.id !== t.id).map(o => o.id), pode = { podeMenos: true };
      const esc = !n ? ids : ask ? M.escolherN(ask, ctx.voce, 'anexar', ids, n, pode) : ids.slice(0, n);
      for (const o of esc.map((id: number) => e.objs[id])) {
        if (o.zona !== 'campo' || o.id === t.id) continue;
        const d = M.dadoDe(e, o), sub = d.sub || [];
        if (f.a === 'anterior') o.trouxe = { id: t.id, ts: t.ts };   // "that creature" (Animate Dead): a que este efeito trouxe, presa ou não
        // 702.16c-d: proteção, não pode ser encantada/equipada pelo que tem a qualidade
        if ((sub.includes('Aura') || sub.includes('Equipment') || sub.includes('Fortification')) && M.protegeDe(e, t, d, o)) continue;
        // reconfigurar: anexa mesmo sendo criatura (702.151a)
        if (sub.includes('Equipment')) { if (!M.temTipo(e, t, 'Creature') || (M.temTipo(e, o, 'Creature') && !f.reconf)) continue; }
        else if (sub.includes('Aura')) { const k = (d.kw || []).find((x: PalavraChave) => x.k === 'encantar');
          if (!k || !k.f || !M.bate(e, t, { ...k.f, zona: 'campo' }, ctx)) continue; }
        else if (!M.viraAuraOk(e, f, o, t)) continue;   // virarAura: Necromancy (estado/auras.ts)
        if (o.anexo && o.anexo.id === t.id && o.anexo.ts === t.ts) continue;
        if (o.anexo) M.soltarAnexo(e, o);   // estava em outra: solta dela (701.3b)
        o.anexo = { id: t.id, ts: t.ts }; e.vCamada = (e.vCamada || 0) + 1; M.log(e, o.n, 'anexado a', t.n);
      }
    },
  },
} satisfies Record<string, Manipulador>);
