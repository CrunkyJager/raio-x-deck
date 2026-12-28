// src/motor/fx/dado.ts — rolar dado (CR 706) como ação com evento: "whenever you roll a 4 or higher" (Mr. House,
// President and CEO). O {dado:N} das quantidades (efeitos.ts) só sorteia um número; aqui cada dado rolado vira o evento
// rolaDado {j, v, lados}. maisPorTesouro: "plus an additional d6 for each mana from Treasures spent to activate this ability".
import { M, type Ctx, type Efeito, type Estado, type Manipulador, type Obj } from '../nucleo';
import { H, qtdDe } from '../efeitos';

const TETO_MOEDAS = 200;   // atePerder: chance 2^-200 de passar; trava contra laço
Object.assign(H, {
  rolarDado: {
    campos: ['lados', 'maisPorTesouro', 'moeda', 'escolheUm', 'atePerder', 'podeParar'],
    ok: (f: Efeito) => Number.isInteger(f.lados) && f.lados >= 2 && f.em === undefined && (f.quem === undefined || f.quem === 'voce')
      && (f.moeda === undefined || (f.moeda === true && f.lados === 2))
      && (f.atePerder === undefined || (f.atePerder === true && f.moeda === true && f.qtd === undefined))
      && (f.podeParar === undefined || (f.podeParar === true && f.atePerder === true))
      && (f.maisPorTesouro === undefined || f.maisPorTesouro === true)
      && (f.escolheUm === undefined || (f.escolheUm === true && !f.moeda && Number.isInteger(f.qtd) && f.qtd >= 2)),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask?: any) {
      const item = e.objs[ctx.item], n = (f.qtd === undefined ? 1 : qtdDe(e, f.qtd, ctx)) + (f.maisPorTesouro && item && item.pil ? item.pil.tesouros || 0 : 0);
      if (f.moeda) ctx.resultado = 0;
      // escolheUm (706.3 "choose one result", Reckless Endeavor): PERGUNTAR ANTES DE MEXER NO ESTADO (pilha.ts) — sorteia da semente, volta
      // a semente e pergunta; a resposta gravada repete a mesma sorte no processo de novo. dado = o escolhido; dadoOutro = a soma dos outros
      let k = -1;
      if (f.escolheUm && n > 1) {
        const r0 = e.rng, vs = Array.from({ length: n }, () => 1 + Math.floor(M.aleat(e) * f.lados)); e.rng = r0;
        const ops = vs.map((v, i) => ({ a: 'escolha', v, i })).sort((a, b) => b.v - a.v);
        const r = ask ? ask(ctx.voce, 'escolha', ops, { op: 'rolarDado', id: ctx.este }) : ops[0]; k = (r && r.i !== undefined ? r : ops[0]).i;
      }
      // podeParar (Fiery Gambit): "until you lose a flip or choose to stop flipping. If you lose a flip, ~ has no effect".
      // Parar depois de k vitórias é a única decisão (perdeu = acabou), então pergunta k antes de jogar (nada mexido ainda);
      // perdeu uma → resultado 0 (o "no effect"); as vitórias antes da perda já foram eventos (Okaun as vê, 705)
      let teto = TETO_MOEDAS;
      if (f.podeParar) { const ops = [3, 2, 1].map(v => ({ a: 'escolha', v }));
        const r = ask ? ask(ctx.voce, 'escolha', ops, { op: 'rolarDado', id: ctx.este }) : ops[0]; teto = (r && r.v) || ops[0].v; }
      const saiu: number[] = [];
      for (let i = 0; (f.atePerder ? i < teto : i < n) && !e.fim; i++) {
        const v = f.moeda ? (M.ganhaMoeda(e, ctx.voce) ? 2 : 1) : 1 + Math.floor(M.aleat(e) * f.lados);   // moeda: Krark's Thumb (substeventos.ts)
        // moeda (705.1): não é dado, não vira evento rolaDado; ctx.resultado = quantas ganhou (Invert Polarity: 1 ou 0; Ral Zarek: de cinco)
        // ganhaMoeda {j}: "whenever a player wins a coin flip" (Okaun, Zndrsplt); atePerder: "flip a coin until you lose a flip" (705)
        if (f.moeda) { ctx.resultado! += v - 1; M.log(e, e.jogs[ctx.voce].nome, v === 2 ? 'ganha no cara ou coroa' : 'perde no cara ou coroa');
          M.evento(e, { ev: v === 2 ? 'ganhaMoeda' : 'perdeMoeda', j: ctx.voce });
          if (v === 1 && f.atePerder) { if (f.podeParar) ctx.resultado = 0; break; }
          continue; }
        M.log(e, e.jogs[ctx.voce].nome, 'rola d' + f.lados + ':', v);
        ctx.dado = v; saiu.push(v);   // conta {de:'dado'}: o último que saiu ("1—9 | X is one", Wand of Wonder); o ctx.resultado o próximo efeito troca
        M.evento(e, { ev: 'rolaDado', j: ctx.voce, v, lados: f.lados });
      }
      if (f.moeda) ctx.moedas = ctx.resultado;   // {conta:{de:'moedas'}}: o dano/compra seguinte troca o resultado, este fica (Fiery Gambit)
      if (k >= 0 && saiu.length === n) { (ctx as any).dado = saiu[k]; (ctx as any).dadoOutro = saiu.reduce((s, v, i) => i === k ? s : s + v, 0); }
    },
  },
} satisfies Record<string, Manipulador>);
// o que o reflexo leva ao gatilho (pend.mem → ctx): x, sac (LKI, Minsc & Boo), movidos (Narset −2) e o dado
// que saiu ("roll a d20. When you do, put X +1/+1 counters on each of up to two target creatures": um dado só para todos os alvos, Ancient Bronze Dragon)
M.memReflexo = (ctx: Ctx) => {
  const m: any = {}; for (const k of ['x', 'sac', 'dado', 'dadoOutro', 'resultado', 'moedas', 'movidos']) if ((ctx as any)[k]) m[k] = (ctx as any)[k];
  return Object.keys(m).length ? m : null;
};
