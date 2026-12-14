// src/motor/fx/marcadores.ts — biblioteca de efeitos: marcadores: pôr, mover, proliferar, monstruosidade, nível, radiação (CR 122).
// Cada chave é um `op` do formato RX; M.executar (efeitos.ts) chama H[op].fx. Ver src/motor/MAPA.md.
import { M, type Ctx, type Efeito, type Estado, type Estatica, type Manipulador, type Obj, type Ref } from '../nucleo';
import { H, ateOk, qtdOk, emOk, objsDe, jogsDe, qtdDe, escolherN, CORES_WUBRG, emparelhaCores } from '../efeitos';

Object.assign(H, {
  // CR 716.2a: a Classe sobe para o nível n (a habilidade de nível resolveu). O dado passa a ter as habilidades do
  // nível (estado.ts comNivel); vCamada refaz os índices de gatilho/estática; ev 'nivel' = "quando vira nível N".
  subirNivel: {
    campos: ['n'],
    ok: f => Number.isInteger(f.n) && f.n >= 2 && f.em === undefined,
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      const E = e.objs[ctx.este]; if (!E || E.zona !== 'campo' || (E.nivel || 1) >= f.n) return;
      E.nivel = f.n; e.vCamada = (e.vCamada || 0) + 1;
      M.log(e, E.n, 'sobe para o nível', f.n);
      M.evento(e, { ev: 'nivel', id: E.id, ts: E.ts, n: f.n });
    },
  },
  // CR 701.37: monstruosidade N — se não é monstruosa, põe N marcadores +1/+1 e fica monstruosa (o.monstro = ts do objeto:
  // mudou de zona, é objeto novo e não é mais, 400.7). Ativar de novo não faz nada; "quando fica monstruosa" (701.37b).
  monstruosidade: {
    qtd: q => typeof q === 'number' || qtdOk(q),
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      for (const o of objsDe(e, f.em === undefined ? { em: 'este' } : f, ctx)) {
        if (o.zona !== 'campo' || o.monstro === o.ts) continue;
        M.porMarcadores(e, o, '+1/+1', qtdDe(e, f.qtd, ctx)); o.monstro = o.ts;
        M.log(e, o.n, 'fica monstruosa'); M.evento(e, { ev: 'ficaMonstruosa', id: o.id, ts: o.ts });
      }
    },
  },
  // CR 122.5: mover marcadores = tirar de um e pôr no outro (o pôr passa pelas substituições, 614.1). De quem já saiu do
  // campo (Zack Fair sacrificado) não tira nada: põe o que ele tinha (LKI, qtd). Sem tipoMarc (Nesting Grounds): o tipo
  // que houver (o primeiro). paraObj 'escolhida' (Forgotten Ancient): um a um, em outras criaturas, até o jogador parar.
  moverMarcador: {
    campos: ['paraObj', 'tipoMarc'],
    qtd: q => qtdOk(q) || ateOk(q) || q === 'tudo',                 // "any number of" = {ate: 'qualquer'}; 'tudo' sem tipoMarc = todos os de cada tipo (do LKI)
    ok: f => f.em !== undefined && (f.qtd !== 'tudo' || ((f.em === 'este' || f.em === 'doEvento') && !f.tipoMarc && f.paraObj !== 'escolhida')) && (f.paraObj === 'escolhida' ? f.tipoMarc !== undefined : f.paraObj !== undefined && f.paraObj !== 'escolhida' && emOk(f.paraObj)),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) {
      const de = objsDe(e, f, ctx)[0];
      let q = f.qtd === 'tudo' ? 0 : qtdDe(e, f.qtd, ctx);
      if (f.paraObj === 'escolhida') {
        if (!de || de.zona !== 'campo') return;
        const t = f.tipoMarc;
        for (let n = 0; n < q && (de.marc[t] || 0) > 0; n++) {
          const ops = [{ a: 'pronto' }, ...e.campo.filter(id => id !== de.id && M.temTipo(e, e.objs[id], 'Creature')).map(id => ({ a: 'objeto', id }))];
          const x = ask!(ctx.voce, 'moverMarcador', ops, { o: t }); if (x.a === 'pronto') break;
          de.marc[t]--; M.porMarcadores(e, e.objs[x.id], t, 1); }
        return;
      }
      const para = objsDe(e, { em: f.paraObj }, ctx).find(o => o.zona === 'campo'); if (!para) return;
      if (de && de.zona === 'campo' && de.id !== para.id) {
        const t = f.tipoMarc || Object.keys(de.marc).find(k => de.marc[k] > 0); if (!t) return;
        q = Math.min(q, de.marc[t] || 0); if (q <= 0) return;
        de.marc[t] -= q; M.porMarcadores(e, para, t, q);   // porta-ok: mover marcadores: tira de um, põe pela porta
      } else if (f.tipoMarc && (!de || de.zona !== 'campo') && q > 0) M.porMarcadores(e, para, f.tipoMarc, q);   // "move its counters" de quem saiu: os do LKI
      else if (!f.tipoMarc && f.qtd === 'tudo' && (!de || de.zona !== 'campo'))   // "put [its] counters on" (Zack Fair; The Ozolith): cada tipo do LKI
        for (const [t, n] of Object.entries<any>((f.em === 'este' ? ctx.lki?.este?.marc : ctx.ev?.marcLki) || {})) if (n > 0) M.porMarcadores(e, para, t, n);
    },
  },
  // f (sem em): "ponha N marcadores numa criatura que você controla" — escolhida na resolução, sem alvo (Finality), como o sacrificar
  marcador: {                                                       // CR 122
    campos: ['tipoMarc', 'tirar', 'f', 'cadaCor', 'aoEntrar'],
    ok: f => (f.cadaCor === undefined || (f.cadaCor === true && !!f.f && !f.tirar)) && (f.f === undefined || (f.em === undefined && f.quem === undefined && M.filtroOk(f.f))),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) {
      const q = qtdDe(e, f.qtd, ctx);
      if (f.cadaCor) {   // "for each color, put a +1/+1 counter on a Dragon you control of that color" (Call the Spirit Dragons; 105.1): uma escolha por cor
        const cand = M.objetosQue(e, { ...f.f, zona: f.f.zona || 'campo' }, ctx);
        const deCor = (c: string) => cand.filter(o => M.bate(e, o, { cor: c }, ctx)).map(o => o.id);
        const sug = emparelhaCores(CORES_WUBRG.map(deCor)), esc: number[] = [];   // a 1ª opção de cada cor = um emparelhamento máximo (o "cinco Dragões" quando dá)
        CORES_WUBRG.forEach((c, i) => {   // todas as escolhas antes de pôr (a pergunta repete o passo: nada muda até a última resposta)
          const l = deCor(c); if (!l.length) return;
          const ord = sug[i] !== undefined ? [sug[i], ...l.filter(id => id !== sug[i])] : l;
          const [id] = escolherN(ask || ((_j, _t, ops) => ops[0]), ctx.voce, 'escolherCarta', ord, 1, { ctx: { op: 'marcador', cor: c } });
          if (id !== undefined) esc.push(id);
        });
        for (const id of esc) M.porMarcadores(e, e.objs[id], f.tipoMarc, q);
        const rec = new Set(esc);
        ctx.resultado = rec.size;                                        // "if you put +1/+1 counters on five Dragons this way": quantos receberam
        return;
      }
      if (f.f) {
        const cand = M.objetosQue(e, { ...f.f, zona: f.f.zona || 'campo' }, ctx).map(o => o.id);
        const [id] = escolherN(ask || ((_j, _t, ops) => ops[0]), ctx.voce, 'escolherCarta', cand, Math.min(1, cand.length), { ctx: { op: 'marcador' } });
        if (id !== undefined) { if (f.tirar) e.objs[id].marc[f.tipoMarc] = Math.max(0, (e.objs[id].marc[f.tipoMarc] || 0) - q); else M.porMarcadores(e, e.objs[id], f.tipoMarc, q); }   // porta-ok: tirar marcador
        return;
      }
      if (f.aoEntrar) { for (const o of objsDe(e, { em: f.em, de: 'pilha' }, ctx)) if (o.zona === 'pilha' && o.pil) { const m = o.pil.marcEntra || (o.pil.marcEntra = {}); m[f.tipoMarc] = (m[f.tipoMarc] || 0) + q; } return; }   if (f.em === undefined && f.quem !== undefined) { for (const j of jogsDe(e, f, ctx)) M.marcadorJogador(e, j, f.tipoMarc, q, !!f.tirar); return; }   // "it enters with N additional counters" (Opal Palace): a mágica leva para a entrada (614.1c)   // no jogador (122.1: poison, rad, experience)
      let tirou = 0;
      const os = objsDe(e, f, ctx), al = !f.tirar && f.em && typeof f.em.alvo === 'number' ? ctx.alvos[f.em.alvo] || [] : []; for (const a of al) { const o = e.objs[a.o]; if (o && o.zona === 'campo' && !os.includes(o) && (ctx.movidos || []).some((m: Ref) => m.id === o.id && m.ts === o.ts)) os.push(o); } for (const o of os) { const pd = M.parteDividida(ctx, f, o), q1 = pd === null ? q : pd; const t = f.tipoMarc; if (!f.tirar) { M.porMarcadores(e, o, t, q1); continue; } const antes = o.marc[t] || 0; o.marc[t] = Math.max(0, antes - q1); tirou += antes - o.marc[t]; }   // porta-ok: tirar marcador; pôr vai pela porta; al: + o alvo que o efeito anterior acabou de pôr no campo (From the Rubble, 400.7: objeto novo, achado por ctx.movidos)
      if (f.tirar) ctx.resultado = tirou;                            // "for each counter removed this way" (Bloatfly Swarm)
    },
  },
  // radiação (CR 729.1): gatilho inerente (masmorras.ts). Moe tantas quantos rad tem; por carta não terreno moída perde 1 de
  // vida e tira 1 rad. "if that player has one or more rad counters" é 603.4: sem rad na resolução, não faz nada.
  radiacao: {
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      const j = ctx.voce, J = e.jogs[j], n = (J.marc || {}).rad || 0;
      if (!n || J.saiu) return;
      H.moer.fx(e, { op: 'moer', quem: 'voce', qtd: n }, ctx);
      const k = (ctx.movidos || []).filter((x: Ref) => !M.temTipo(e, e.objs[x.id], 'Land')).length;
      M.log(e, J.nome, 'radiação: moe', n, '—', k, 'não terreno');
      // "you gain life rather than lose life from radiation" (Strong, the Brutish Thespian): estática radiacaoGanhaVida
      const ganha = k && M.indiceCampo(e).est.some((id: number) => { const F = e.objs[id]; return F.ctrl === j && (M.dadoDe(e, F).est || []).some((s: Estatica) => s.modo === 'radiacaoGanhaVida'); });
      if (k) { if (ganha) M.ganharVida(e, j, k); else M.perderVida(e, j, k); M.marcadorJogador(e, j, 'rad', k, true); }
    },
  },
  proliferar: {                                                     // CR 701.34: escolhe quantos quiser (permanentes e
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) {                                            // jogadores com marcador); +1 de cada tipo que já tem
      for (const j of jogsDe(e, f, ctx).flatMap((jj: number) => Array(M.vezesProliferar(e, jj)).fill(jj))) {   // Tekuthal: duas vezes
        const temMarc = (o: Obj) => Object.values<any>(o.marc).some(n => n > 0);
        const cand: any[] = e.campo.filter(id => temMarc(e.objs[id])).map(id => ({ a: 'proliferar', id }));
        for (const J of e.jogs) if (!J.saiu && (J.veneno > 0 || Object.values<any>(J.marc || {}).some(n => n > 0))) cand.push({ a: 'proliferar', jog: J.i });   // jogador com qualquer marcador (veneno, rad, experiência: 701.34a)
        const esc: any[] = [];
        while (cand.length) {
          const x = ask!(j, 'proliferar', [{ a: 'pronto' }, ...cand], {});
          if (x.a === 'pronto') break;
          esc.push(x); cand.splice(cand.indexOf(x), 1);
        }
        for (const x of esc) {
          if (x.jog !== undefined) { const ag = e.agente, J = e.jogs[x.jog]; e.agente = j; if (J.veneno > 0) M.marcadorJogador(e, x.jog, 'poison', 1, false); for (const t of Object.keys(J.marc || {})) if (J.marc[t] > 0) M.marcadorJogador(e, x.jog, t, 1, false); e.agente = ag; continue; }
          const o = e.objs[x.id];
          for (const t of Object.keys(o.marc)) if (o.marc[t] > 0) M.porMarcadores(e, o, t, 1);   // 701.34a: põe (as substituições valem, 614.1)
        }
        if (esc.length) M.log(e, e.jogs[j].nome, 'prolifera', esc.length);
        M.evento(e, { ev: 'prolifera', j });                          // "quando você proliferar" (mesmo sem escolher nada, 701.34a)
      }
    },
  },
} satisfies Record<string, Manipulador>);
