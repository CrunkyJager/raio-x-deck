// src/motor/fx/numero.ts — "Each player secretly chooses a number 0 or greater, then all players reveal those numbers
// simultaneously and determine the highest and lowest numbers revealed this way" (Wheel of Misfortune; CR 608.2d: escolhas
// na resolução, começando pelo controlador e seguindo a ordem de turno; em segredo = ninguém vê a do outro antes de todos
// escolherem, por isso as respostas só entram no ctx no fim). O número vai de 0 a NUM_MAX (o Oracle não tem teto; acima de
// 40 ninguém ganha nada). Depois: quem 'numMaior' (os que escolheram o maior), 'numNaoMenor' (os que não escolheram o
// menor) e a conta {de:'escolhido', o:'maior'} (o maior número revelado).
import { M, type Ctx, type Efeito, type Estado, type Manipulador } from '../nucleo';
import { H } from '../efeitos';

const NUM_MAX = 40;
Object.assign(H, {
  numeroSecreto: {
    campos: [],
    qtd: (q: unknown) => q === undefined,
    ok: (f: Efeito) => Object.keys(f).every(k => k === 'op'),
    fx(e: Estado, _f: Efeito, ctx: Ctx, ask?: any) {
      const n = e.jogs.length, nums: Record<number, number> = {};
      for (let d = 0; d < n; d++) {
        const j = (ctx.voce + d) % n; if (e.jogs[j].saiu) continue;
        const ops = Array.from({ length: NUM_MAX + 1 }, (_, v) => ({ a: 'numero', v }));
        nums[j] = ask ? ask(j, 'numero', ops, { o: 'numeroSecreto', fonte: (e.objs[ctx.este] || {}).n }).v ?? 0 : 0;
      }
      ctx.escolha = { ...(ctx.escolha || {}), numeros: nums };
      for (const j in nums) M.log(e, e.jogs[+j].nome, 'revela', nums[j]);
      if (ask && ask.etapa) ask.etapa();
    },
  },
} satisfies Record<string, Manipulador>);
const valores = (ctx: Ctx) => Object.values<number>(ctx.escolha?.numeros || {});
// {de:'escolhido'}: o número do escolher 'numero' (Expel the Interlopers); com o 'maior', o maior revelado aqui
// sem número nesta resolução: o escolhido ao entrar, guardado na fonte (614.12, subst entra emVez escolher numero: Talion)
M.escolhidoN = (ctx: Ctx, o?: string, e?: Estado) => {
  const guardado = e && ctx.este !== undefined ? e.objs[ctx.este]?.escolha?.n : undefined;
  if (o !== 'maior') return ctx.escolha?.n ?? guardado ?? 0; const v = valores(ctx); return v.length ? Math.max(...v) : 0;
};
M.jogsDoNumero = (ctx: Ctx, quem: string, vivos: number[]) => {
  const ns = ctx.escolha?.numeros || {}, v = valores(ctx); if (!v.length) return [];
  const alvo = quem === 'numMaior' ? Math.max(...v) : Math.min(...v);
  return vivos.filter(j => ns[j] !== undefined && (quem === 'numMaior' ? ns[j] === alvo : ns[j] !== alvo));
};
// opções do escolher 'numero': de xDe (padrão 0) a xAte (padrão 10); "choose a number between 1 and 10" (Talion)
M.faixaNumero = (e: Estado, f: any, ctx: Ctx) => {
  const de = f.xDe === undefined ? 0 : M.qtd(e, f.xDe, ctx), ate = f.xAte === undefined ? 10 : M.qtd(e, f.xAte, ctx);
  return Array.from({ length: Math.max(0, ate - de + 1) }, (_, k) => ({ a: 'numero', v: de + k }));
};
