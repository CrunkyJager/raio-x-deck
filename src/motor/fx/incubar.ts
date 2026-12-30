// src/motor/fx/incubar.ts — incubar N (CR 701.53) e a ficha de dupla face (Incubator // Phyrexian, 111.10i).
import { M, type Ctx, type Efeito, type Estado, type Manipulador, type Obj } from '../nucleo';
import { H, qtdDe } from '../efeitos';

Object.assign(H, {
  // cria uma ficha Incubator com N marcadores +1/+1 e "{2}: Transform this token"; com N = 0 a ficha vem sem marcador
  incubar: {
    ok: f => (f.quem === undefined || f.quem === 'voce') && f.em === undefined && f.qtd !== undefined,
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      const q = qtdDe(e, f.qtd, ctx);
      for (const o of M.criarFichas(e, ctx.voce, { nome: 'Incubator' }, 1) as Obj[]) if (o.ficha.verso) M.porMarcadores(e, o, '+1/+1', q);
      M.log(e, e.jogs[ctx.voce].nome, 'incuba', q);
    },
  },
} satisfies Record<string, Manipulador>);

// a ficha de dupla face (111.10i): a frente tem "{2}: Transform this token"; a de trás é um Phyrexian 0/0
M.FICHAS.Incubator = {
  tipos: ['Artifact'], sub: ['Incubator'], cores: '', vm: 0, atv: [{ custo: { mana: { g: 2 } }, fx: [{ op: 'transformar', em: 'este' }] }],
  verso: { n: 'Phyrexian Token', tipos: ['Artifact', 'Creature'], sub: ['Phyrexian'], pt: [0, 0], cores: '', vm: 0 },
};

// CR 701.27c: a ficha vira para a outra face e continua o mesmo objeto (ts, marcadores, dano e virada ficam)
M.viraFicha = (e: Estado, o: Obj) => {
  const { verso, ...frente } = o.ficha, antes = o.n;
  o.ficha = { ...verso, verso: frente }; o.n = verso.n; o.transf = (o.transf || 0) + 1; e.vCamada = (e.vCamada || 0) + 1;
  M.log(e, antes, 'transforma em', o.n); M.evento(e, { ev: 'transforma', id: o.id, ts: o.ts });
};
