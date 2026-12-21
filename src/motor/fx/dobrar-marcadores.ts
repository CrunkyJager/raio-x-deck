// src/motor/fx/dobrar-marcadores.ts — "double the number of each kind of counter" (CR 701.10e): para cada tipo, põe a
// quantidade que já está lá (as substituições valem, 614.1). em = permanentes (Deepglow Skate); quem = jogador (Aetheric
// Amplifier: veneno em J.veneno, energia/experiência/rad em J.marc). dobra/valorDobrar: qual alvo a IA prefere.
import { M, type Ctx, type Efeito, type Estado, type Manipulador, type Obj } from '../nucleo';
import { H, jogsDe, objsDe } from '../efeitos';

Object.assign(H, {
  dobrarMarcadores: {
    ok: f => (f.em === undefined) !== (f.quem === undefined),
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      if (f.em !== undefined) {
        for (const o of objsDe(e, f, ctx)) {
          if (o.zona !== 'campo') continue;
          const tem = Object.entries<any>(o.marc).filter(([, n]) => n > 0);   // lido antes: cada tipo dobra uma vez só
          for (const [t, n] of tem) M.porMarcadores(e, o, t, n);
          if (tem.length) M.log(e, o.n, 'dobra os marcadores');
        }
        return;
      }
      for (const j of jogsDe(e, f, ctx)) {
        const J = e.jogs[j], tem = Object.entries<any>(J.marc || {}).filter(([, n]) => n > 0);
        if (J.veneno > 0) M.marcadorJogador(e, j, 'poison', J.veneno, false);
        for (const [t, n] of tem) M.marcadorJogador(e, j, t, n, false);
        if (tem.length || J.veneno > 0) M.log(e, J.nome, 'dobra os próprios marcadores');
      }
    },
  },
} satisfies Record<string, Manipulador>);

M.dobraAlvo = (fx: Efeito[], i: number) =>
  (fx || []).some(f => f && f.op === 'dobrarMarcadores' && !!f.em && f.em.alvo === i);
// a minha com marcador bom, ou a do oponente com −1/−1; nenhuma serve → −2 (abaixo do 'pronto', que vale −1)
M.valorDobrar = (e: Estado, j: number, o: Obj) => {
  const ruim = o.marc['-1/-1'] || 0, bom = Object.values<any>(o.marc).reduce((s, n) => s + n, 0) - ruim;
  const v = o.ctrl === j ? bom - ruim : ruim - bom;
  return v > 0 ? v : -2;
};

// tipoMarc 'escolhido' (op marcador): um tipo de marcador que o objeto já tem, à escolha de quem controla o efeito ("choose a
// counter on target permanent. Put an additional counter of that kind on that permanent", Ichormoon Gauntlet); sem nenhum: nada
M.tipoMarcDe = (e: Estado, f: Efeito, o: Obj, ctx: Ctx, ask?: (j: number, t: string, ops: any[], c?: any) => any) => {
  if (f.tipoMarc !== 'escolhido') return f.tipoMarc;
  const ks = Object.keys(o.marc || {}).filter(k => o.marc[k] > 0);
  return ks.length < 2 || !ask ? ks[0] : ask(ctx.voce, 'escolha', ks.map(v => ({ a: 'marcador', v })), { o: 'marcador', id: o.id }).v;
};
