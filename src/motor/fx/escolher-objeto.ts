// src/motor/fx/escolher-objeto.ts — "choose a [permanent]" sem mirar (115.10a): escolherObjeto. Saiu de fx/extra.ts (teto de linhas,
// WRAITHSEER nuvem 23/12). em 'anterior' + qtd {ate}: escolhe até N entre os objetos do efeito anterior ("tapped this way");
// f + qtd {ate}: até N (ou "any number") das que batem, sem mirar; o seguinte usa em 'anterior' (Abdel Adrian).
import { M, type Ctx, type Efeito, type Estado, type Manipulador, type Obj, type Perguntar } from '../nucleo';
import { H, objsDe, qtdDe, escolherN, ateOk, jogsDe } from '../efeitos';

Object.assign(H, {
  // "choose a creature an opponent controls" (Zenos): escolher não mira (115.10a); fica na fonte (o.escolha.obj, some ao mudar de zona: 607.2)
  // acumula (Druid of Purification: "each player may choose …; destroy each permanent chosen this way"): dentro do repetirCada quem
  // escolhe é quem cadaAtual; as escolhas se somam em 'anterior' e o efeito seguinte, fora do repetir, pega todas juntas;
  // o "may" é o talvez de sempre (quem decide: cadaAtual)
  escolherObjeto: {
    // em 'anterior' + qtd {ate}: "choose up to N of the creatures tapped this way" (Suppression Ray): escolhe até N entre as do efeito anterior
    campos: ['f', 'acumula', 'outras'], qtd: (q: any) => q === undefined || ateOk(q),
    ok: (f: Efeito) => f.outras
      ? f.outras === true && f.em === 'anterior' && f.quem === 'oponente' && f.qtd === undefined && !f.acumula && M.filtroOk(f.f || {})
      : (f.em === 'anterior' ? f.f === undefined && f.qtd !== undefined && !f.acumula && !f.quem
      : f.em === undefined && (f.qtd === undefined || (!f.acumula && !f.quem)) && M.filtroOk(f.f))
      && (f.acumula === undefined || f.acumula === true) && [undefined, 'cadaAtual'].includes(f.quem) && (f.quem === undefined || f.acumula),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask?: Perguntar) {
      // outras: "an opponent chooses a nonland card exiled this way … cast spells from among the other cards" (Plargg and Nassari):
      // o oponente escolhe UMA das anteriores que batem em f (a IA tira a de maior VM); 'anterior' passa a ser as outras
      if (f.outras) {
        const ant = objsDe(e, { em: 'anterior' } as Efeito, ctx), l = ant.filter(o => M.bate(e, o, f.f || {}, ctx));
        const op = jogsDe(e, { op: 'cavar', quem: 'oponente' }, ctx)[0];
        if (!l.length || op === undefined) return; l.sort((a, b) => (M.dadoDe(e, b).vm || 0) - (M.dadoDe(e, a).vm || 0));
        const ops = l.map(x => ({ a: 'objeto', id: x.id }));
        const o = l.length < 2 || !ask ? l[0] : e.objs[ask(op, 'escolha', ops, { o: 'objeto', fonte: e.objs[ctx.este]?.n }).id] || l[0];
        ctx.movidos = ant.filter(x => x.id !== o.id).map(x => ({ id: x.id, ts: x.ts })); M.log(e, e.jogs[op].nome, 'escolhe', o.n); return;
      }
      if (f.em === 'anterior') {
        const l = objsDe(e, f, ctx).filter(o => o.zona === 'campo'), n = Math.min(l.length, qtdDe(e, f.qtd, ctx));
        const ids = ask ? escolherN(ask, ctx.voce, 'escolha', l.map(o => o.id), n) : l.slice(0, n).map(o => o.id);   // pagou N: escolhe N
        ctx.movidos = ids.map((id: number) => ({ id, ts: e.objs[id].ts })); return; }
      if (f.qtd !== undefined) {   // f + qtd {ate}: "exile any number of other nonland permanents you control" (Abdel Adrian): até N, pode nenhuma
        const l = M.objetosQue(e, f.f, ctx), n = Math.min(l.length, qtdDe(e, f.qtd, ctx));
        const ids = ask && n ? escolherN(ask, ctx.voce, 'escolha', l.map((o: Obj) => o.id), n, { podeMenos: true }) : [];
        // resultado: quantas escolheu ("reveal any number of Dragon cards from your hand … X is 2 plus the number revealed", Invasion of Tarkir)
        ctx.movidos = ids.map((id: number) => ({ id, ts: e.objs[id].ts })); ctx.resultado = ids.length;
        M.log(e, e.jogs[ctx.voce].nome, 'escolhe', ids.length); return; }
      const j = f.quem === 'cadaAtual' ? ctx.cadaAtual : ctx.voce, F = e.objs[ctx.este];
      if (f.acumula && !ctx.juntou) { ctx.movidos = []; ctx.juntou = true; }   // a 1ª escolha do lote zera o 'anterior'
      // a IA (1ª opção): o melhor que não é seu; dos seus, o pior (Riches: o oponente entrega uma das dele)
      const vm = (x: Obj) => x.ctrl === j ? -100 - (M.dadoDe(e, x).vm || 0) : M.dadoDe(e, x).vm || 0;
      const l = M.objetosQue(e, f.f, ctx).sort((a: Obj, b: Obj) => f.acumula ? vm(b) - vm(a) : 0); if (!l.length) return;
      const ops: any[] = l.map((x: Obj) => ({ a: 'objeto', id: x.id }));
      const o = l.length < 2 || !ask ? l[0] : e.objs[ask(j, 'escolha', ops, { o: 'objeto', fonte: F && F.n }).id];
      if (f.acumula) { ctx.movidos.push({ id: o.id, ts: o.ts }); M.log(e, e.jogs[j].nome, 'escolhe', o.n); return; }
      if (F && F.zona === 'campo') F.escolha = { ...(F.escolha || {}), obj: { id: o.id, ts: o.ts } };
      ctx.movidos = [{ id: o.id, ts: o.ts }]; M.log(e, e.jogs[ctx.voce].nome, 'escolhe', o.n);
    },
  },
} satisfies Record<string, Manipulador>);
