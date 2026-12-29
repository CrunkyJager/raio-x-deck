// src/motor/fx/descobrir.ts — descobrir N (CR 701.57), cascata (702.85) e "exila do topo até achar uma que bate" (soFiltro,
// Possibility Storm). Saiu de fx/conjurar.ts (teto de tamanho, 29/12). Ver src/motor/MAPA.md.
import { M, type Ctx, type Efeito, type Estado, type Manipulador, type Ref, type Responder } from '../nucleo';
import { H, jogsDe, qtdDe } from '../efeitos';

Object.assign(H, {
  // CR 701.57a descobrir N: exila do topo até uma não-terreno com valor de mana ≤ N; conjura de graça ou põe na mão
  // (701.57b: se não conjurar); as outras exiladas vão para o fundo em ordem aleatória. qtd: número ou conta.
  // cascata: exila até uma não-terreno de valor MENOR (qtd = vm − 1); a não conjurada vai ao fundo com as outras (702.85a)
  // soFiltro (com cascata e f): para na 1ª que bate em f, terreno ou não, sem teto de vm; fundoCom 'anterior': o que o efeito anterior
  // moveu (ctx.movidos, ainda no exílio) vai ao fundo junto ("then they put all cards exiled with this enchantment…", Possibility Storm)
  descobrir: {
    // f: só para numa carta que também bate ("legendary nonland card", Jodah, the Unifier)
    campos: ['cascata', 'f', 'trapaca', 'ateNaoTerreno', 'soFiltro', 'fundoCom'],
    ok: f => [undefined, true].includes(f.cascata) && [undefined, true].includes(f.ateNaoTerreno) && (f.f === undefined || M.filtroOk(f.f))
      && (f.soFiltro === undefined || (f.soFiltro === true && f.cascata === true && !!f.f))
      && (f.fundoCom === undefined || (f.fundoCom === 'anterior' && f.cascata === true)),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask: Responder) {
      const j = f.quem ? jogsDe(e, f, ctx)[0] : ctx.voce, J = e.jogs[j]; if (!J) return;   // quem: o dono do alvo descobre (Zoyowa's Justice)
      // o exílio mexe no estado antes da pergunta: guarda o achado em ctx para a pergunta repetida não exilar de novo
      const feitos = ctx.desc || (ctx.desc = new Map()), aoFundo = f.cascata || f.trapaca, fica = f.ateNaoTerreno;   // fica: o resto fica no exílio
      if (!feitos.has(f)) {
        const nome = f.trapaca ? M.trapacaMoer(e, f, ctx, ask) : undefined, n = f.trapaca ? Infinity : qtdDe(e, f.qtd, ctx), ex: number[] = [];
        let ach: any = null;
        while (J.zonas.grimorio.length) {
          const id = J.zonas.grimorio[J.zonas.grimorio.length - 1], o = e.objs[id];
          M.mover(e, id, 'exilio');
          const serve = f.soFiltro ? M.serveAchar(e, o, f, ctx)
            : !M.temTipo(e, o, 'Land') && (f.ateNaoTerreno || (M.dadoDe(e, o).vm || 0) <= n) && M.serveAchar(e, o, f, ctx, nome);
          if (serve) { ach = o; break; }
          ex.push(id);
        }
        if (f.fundoCom) ex.unshift(...(ctx.movidos || []).filter((r: Ref) => e.objs[r.id] && e.objs[r.id].ts === r.ts).map((r: Ref) => r.id));
        if (!aoFundo && !fica) { M.embaralhar(e, ex); for (const id of ex) if (e.objs[id].zona === 'exilio') M.mover(e, id, 'grimorio', { topo: false }); }
        else (ctx.cascEx || (ctx.cascEx = new Map())).set(f, ex);
        M.log(e, J.nome, f.cascata ? 'cascata' : 'descobre', n, ach ? '→ ' + ach.n : '(nada)', ex.length ? `(${ex.length} para o fundo)` : '');
        feitos.set(f, ach ? { id: ach.id, ts: ach.ts } : null); ctx.resultado = ach ? M.dadoDe(e, ach).vm || 0 : n;   // vm achado (Hit the Mother Lode)
      }
      const F0 = feitos.get(f), achou = F0 && e.objs[F0.id];
      const fundo = (ids: number[]) => { const r = ids.filter(id => e.objs[id] && e.objs[id].zona === 'exilio');
        M.embaralhar(e, r); for (const id of r) M.mover(e, id, 'grimorio', { topo: false }); };
      if (!achou || achou.ts !== F0.ts || achou.zona !== 'exilio') { if (aoFundo) fundo((ctx.cascEx && ctx.cascEx.get(f)) || []); return; }
      const pode = !(f.soFiltro && M.temTipo(e, achou, 'Land')) && (!fica || M.dadoDe(e, achou).vm! <= qtdDe(e, f.qtd, ctx))
        && M.podeConjurar(e, j, achou, undefined, { agora: true, gratis: true });
      const nao = aoFundo ? 'fundo' : 'mao';
      const r = pode ? ask(j, 'jogar', [{ a: 'jogar', id: achou.id }, { a: nao, id: achou.id }], { gratis: true }) : { a: nao };
      // 702.85a: o resto (e a não conjurada) ao fundo, ordem aleatória
      if (aoFundo) fundo([...((ctx.cascEx && ctx.cascEx.get(f)) || []), ...(r.a === 'jogar' ? [] : [achou.id])]);
      if (r.a === 'jogar') { const P0 = e.proc; M.PROC.conjurar(e, { j, id: achou.id, agora: true, gratis: true, resp: [] }, ask); e.proc = P0; ask.etapa(); }
      else if (!aoFundo) M.mover(e, achou.id, 'mao');
    },
    talvezDentro: true,
  },
} satisfies Record<string, Manipulador>);
