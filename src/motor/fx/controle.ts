// src/motor/fx/controle.ts — op ganharControle (CR 613.1b, camada 2; M.recalcCtrl). Saiu de permanentes.ts no lote 93.
// Sem dura = sempre (611.2a); enquantoNoCampo: sem a fonte, nada (611.2b).
// quem: '' / 'voce' (você), 'dono', 'oponente' ("an opponent gains control of this", Wishclaw Talisman),
//   'alvoJogador' (o jogador alvo: Bazaar Trader, Zedruu, Humble Defector).
// trocaCom: "exchange control of A and B" (701.12b; ctx.resultado 1 se trocou, 0 se não: Gilded Drake sacrifica).
// aleatorio: um jogador ao acaso para cada permanente (Scrambleverse).
// Mágica na pilha ("gain control of target spell", Chef's Kiss): muda o controlador dela já (o.ctrl e o.pil.ctrl).
// rodar: esquerda ou direita; cada jogador fica com os do próximo jogador nessa direção (Aminatou −6).
import { M, type Ctx, type Efeito, type Estado, type Manipulador, type Obj } from '../nucleo';
import { H, objsDe, jogsDe } from '../efeitos';

const DURAS = [undefined, 'sempre', 'fimDoTurno', 'enquantoNoCampo', 'fimProximoTurnoSeu'];   // último: Treasure Nabber
// em 'anterior': "you gain control of those creatures" — as escolhidas pelo efeito anterior (Rags // Riches: escolherObjeto acumula)
const emOk = (f: Efeito) => !!f.em && (typeof f.em.alvo === 'number' || f.em === 'este' || f.em === 'doEvento' || f.em === 'anterior'
  || [f.em.todos, f.em.um].some(q => !!q && M.filtroOk(q)));
const umSo = (x: any) => x === 'este' || typeof (x || {}).alvo === 'number';
const trocaOk = (f: Efeito) => f.trocaCom === undefined
  || (!f.quem && !f.aleatorio && f.dura !== 'enquantoNoCampo' && umSo(f.trocaCom) && umSo(f.em));
// atacante: quem ataca (Coveted Jewel na main); controladorDoEvento: quem controla o atacante (Coveted Jewel no prova)
const quemOk = (f: Efeito) => (f.quem === 'oponente' ? !f.dura : /^(voce|dono|alvoJogador|doEvento|atacante|controladorDoEvento)?$/.test(f.quem || ''));

Object.assign(H, {
  ganharControle: {
    campos: ['dura', 'trocaCom', 'aleatorio', 'rodar'],
    qtd: q => q === undefined,
    ok: f => quemOk(f) && DURAS.includes(f.dura) && emOk(f) && trocaOk(f) && (f.aleatorio === undefined || (f.aleatorio === true && !f.quem))
      && (f.rodar === undefined || (f.rodar === true && !f.quem && !f.dura && !f.aleatorio && !f.trocaCom && !!f.em.todos)),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask?) {
      const alvo = objsDe(e, f, ctx);   // uma vez só: {um} pergunta
      const mag = f.dura || f.quem ? [] : alvo.filter(o => o.zona === 'pilha' && !o.hab && o.pil);
      for (const o of mag) { o.ctrl = o.pil.ctrl = ctx.voce; M.log(e, e.jogs[ctx.voce].nome, 'passa a controlar', o.n); }   // mágica: Chef's Kiss
      const os = alvo.filter(o => o.zona === 'campo'), F = e.objs[ctx.este];
      const fonte = F && F.zona === 'campo' && F.ctrl === ctx.voce ? { id: F.id, ts: F.ts, j: ctx.voce } : null;
      const fim = f.dura === 'fimDoTurno' ? 'turno' : f.dura === 'enquantoNoCampo' ? fonte : f.dura === 'fimProximoTurnoSeu' ? M.fimDe(e, ctx.voce) : 'nunca';
      const dar = (o: Obj, j: number) => { if (o.ctrl0 === undefined) o.ctrl0 = o.ctrl; (e.ctrlEf || (e.ctrlEf = [])).push({ id: o.id, ts: o.ts, j, fim }); };
      if (f.trocaCom !== undefined) {   // 701.12b: só troca se os dois estão no campo com controladores diferentes; senão nada
        const A = os[0], B = objsDe(e, { em: f.trocaCom }, ctx).filter(o => o.zona === 'campo')[0];
        ctx.resultado = 0;
        if (!A || !B || A.ctrl === B.ctrl) return;
        const ja = A.ctrl, jb = B.ctrl;
        dar(A, jb); dar(B, ja); M.recalcCtrl(e); ctx.resultado = 1; return;
      }
      if (f.aleatorio) {   // Scrambleverse: um sorteio por permanente
        const vivos = M.vivos(e); if (!vivos.length) return;
        for (const o of os) dar(o, vivos[Math.floor(M.aleat(e) * vivos.length)]);
        M.recalcCtrl(e); return;
      }
      if (f.rodar) {   // Aminatou −6: o jogador Q perde os dele para quem tem Q como "próximo" na direção
        const vivos = M.vivos(e), n = vivos.length; if (n < 2) return;
        const ops = [{ a: 'direcao', v: 1 }, { a: 'direcao', v: -1 }], dir = ask ? ask(ctx.voce, 'escolha', ops, { o: 'direcao' }).v : 1;
        const de = os.map(o => [o, vivos.indexOf(o.ctrl)] as const);
        for (const [o, i] of de) if (i >= 0) dar(o, vivos[(i - dir + n) % n]);
        M.recalcCtrl(e); return;
      }
      const semFonte = f.dura === 'enquantoNoCampo' && !fonte;
      const j = !os.length || semFonte ? undefined
        : f.quem === 'oponente' ? M.escolherOponente(e, ctx, ask)
        : ['alvoJogador', 'doEvento', 'atacante', 'controladorDoEvento'].includes(f.quem) ? jogsDe(e, f, ctx)[0] : ctx.voce;
      if (j === undefined) return;
      for (const o of os) dar(o, f.quem === 'dono' ? o.dono : j);
      M.recalcCtrl(e);
    },
  },
} satisfies Record<string, Manipulador>);
// na limpeza (514.2): acaba o controle "até o fim do turno" e o "até o fim do seu próximo turno"
M.venceCtrl = (e: Estado) => {
  const sai = (c: any) => c.fim === 'turno' || M.acabouFimProx(e, c.fim);
  if (e.ctrlEf && e.ctrlEf.some(sai)) { e.ctrlEf = e.ctrlEf.filter((c: any) => !sai(c)); M.recalcCtrl(e); }
};
