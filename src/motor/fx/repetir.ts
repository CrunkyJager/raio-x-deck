// src/motor/fx/repetir.ts — op repetirTalvez (saiu do fx/extra.ts, teto de tamanho): "you may repeat this process"
// (Ad Nauseam), "if you do, repeat" (Cultivator Colossus) e "if you roll 15 or higher… you may roll again" (Delina, Wild Mage).
import { M, type Efeito, type Estado, type Ctx, type Pergunta } from '../nucleo';
import { H } from '../efeitos';
/** agente básico, 'talvez' do repetirTalvez (Ad Nauseam): repete com vida acima de 12 e grimório com carta */
M.querRepetir = (e: Estado, p: Pergunta) => p.ctx.op === 'copiarMagica'   // Chain of Smog: copia só se algum oponente tem mão (senão o laço não acaba)
  ? M.vivos(e).some(j => j !== p.j && e.jogs[j].zonas.mao.length > 0) : e.jogs[p.j].vida > 12 && e.jogs[p.j].zonas.grimorio.length > 0;
Object.assign(H, {
  // "You may repeat this process any number of times" (Ad Nauseam): faz o fx e pergunta se repete (fase no ctx, pilha.ts rodarProc)
  repetirTalvez: {
    // enquanto {pagou}: "If you do, … repeat this process" (Cultivator Colossus), sem pergunta
    campos: ['fx', 'enquanto', 'perguntaTambem', 'juntaCriadas'],
    // perguntaTambem: com enquanto, "if …, you may roll again" (Delina): vale a condição E pergunta
    // juntaCriadas: no fim, criadas = as fichas de todas as voltas
    ok: (f: Efeito) => Array.isArray(f.fx) && f.fx.length > 0 && M.fxSuportado(f.fx, { topo: false })
      && (f.enquanto === undefined || (!!f.enquanto && typeof f.enquanto === 'object' && M.seOk(f.enquanto)))
      && (f.perguntaTambem === undefined || (f.perguntaTambem === true && !!f.enquanto))
      && (f.juntaCriadas === undefined || f.juntaCriadas === true),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask: any) {
      const R = ctx.repT || (ctx.repT = { fase: 'fazer', n: 0, criadas: [] }), fonte = (e.objs[ctx.este] || {}).n;
      const pergunta = () => ask(ctx.voce, 'talvez', [{ a: 'sim' }, { a: 'nao' }], { op: 'repetir', fonte }).a !== 'sim';
      for (;;) {
        if (R.fase === 'fazer') {
          for (const g of f.fx) M.executar(e, g, ctx, ask);
          if (f.juntaCriadas) R.criadas.push(...(ctx.criadas || []));
          R.fase = 'perguntar'; R.n++; if (ask.etapa) ask.etapa();
        }
        const para = f.enquanto ? !M.condicao(e, f.enquanto, ctx) || (!!f.perguntaTambem && pergunta()) : pergunta();
        if (R.n > 500 || para) { if (f.juntaCriadas) ctx.criadas = R.criadas; ctx.repT = null; return; }
        R.fase = 'fazer'; if (ask.etapa) ask.etapa();
      }
    },
  },
});
