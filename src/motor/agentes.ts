// src/motor/agentes.ts (T43: migrado de motor2/agentes.js) — agentes simples que respondem às perguntas do núcleo (a IA de verdade é a T21).
import { M, type Dado, type Efeito, type Estado, type Obj, type Pergunta, type Ativada, type Gatilho, type Alvo, type Estatica, type Custo } from './nucleo';
// tripular (702.122a): quanto custa virar esta para tripular — a que não pode atacar (enjoo, 302.6) quase nada; as outras, o poder
const custoTripular = (e: Estado, x: Obj) => (x.doente && !M.temKw(e, x, 'pressa') ? 0 : 10 + M.poder(e, x)) + M.resistencia(e, x) / 100;
// vale tripular? só se o Veículo ainda não é criatura, pode atacar (atacar) e o poder dele passa o das que virariam (as baratas primeiro)
const valeTripular = (e: Estado, j: number, V: Obj, a: Ativada, para: string) => {
  if (M.temTipo(e, V, 'Creature') || e.pilha.some(h => e.objs[h].hab && e.objs[h].hab.fonte === V.id)) return false;
  if (para === 'atacar' && V.doente && !M.temKw(e, V, 'pressa')) return false;
  const n = a.custo.virarOutros.poder, cs = e.campo.map(id => e.objs[id]).filter(x => x.ctrl === j && x.id !== V.id && !x.virada && M.temTipo(e, x, 'Creature') && M.poderTripular(e, x) > 0)
    .sort((x, y) => custoTripular(e, x) - custoTripular(e, y));
  let soma = 0, perde = 0;
  for (const x of cs) { if (soma >= n) break; soma += M.poderTripular(e, x); if (para === 'bloquear' || !x.doente || M.temKw(e, x, 'pressa')) perde += para === 'bloquear' ? M.resistencia(e, x) : M.poder(e, x); }
  return soma >= n && (para === 'atacar' ? M.poder(e, V) > perde : M.resistencia(e, V) > perde);
};
// aleatório (fuzz): sorteia com a semente do próprio estado
// dragar (702.52a): troca a compra quando a carta de volta vale mais que uma compra às cegas e o grimório aguenta
// (sobram 10+ depois de moer). Vale mais: ela devolve terrenos do cemitério e há 2+ lá (Life from the Loam); você tem
// gatilho de moer/cemitério no campo; ou é mágica cara (vm 3+). Senão compra.
const escolheDragar = (e: Estado, p: Pergunta) => {
  const J = e.jogs[p.j], o = (id: number) => e.objs[id];
  const terrasCem = J.zonas.cemiterio.filter(id => M.temTipo(e, o(id), 'Land')).length;
  const plano = e.campo.some(id => o(id).ctrl === p.j && (M.dadoDe(e, o(id)).gat || []).some((g: Gatilho) => g.ev === 'moe' || g.ev === 'moeGrupo'));
  const devolveTerra = (d: Dado) => (d.fx || []).some((f: Efeito) => f.op === 'mover' && f.para === 'mao' && f.de === 'cemiterio')
    && (d.alvos || []).some((a: Alvo) => a.f && a.f.zona === 'cemiterio' && (a.f.tipo || []).includes('Land'));
  let b = 0, bv = 0;
  const terraMao = J.zonas.mao.filter(id => M.temTipo(e, o(id), 'Land')).length;
  const terraCampo = e.campo.filter(id => o(id).ctrl === p.j && M.temTipo(e, o(id), 'Land')).length;
  p.ops.forEach((op, k) => {
    if (op.a === 'emVez') {                                         // Abundance: terreno com 0 na mão e < 7 no campo; senão não-terreno
      const f = ((M.dadoDe(e, o(op.id)).subst || []).find((x: any) => x.opcoes)?.opcoes[op.k] || [])[0] || {}, alvo = (f.ateAchar && f.ateAchar.f) || {};
      const terra = (alvo.tipo || []).includes('Land'), v = terra ? (!terraMao && terraCampo < 7 ? 2.5 : 0) : (terraMao || terraCampo >= 7 ? 1 : 0);
      if (v > bv) { bv = v; b = k; } return;
    }
    if (op.a !== 'dragar' || J.zonas.grimorio.length - op.n < 10) return;
    const d = M.dadoDe(e, o(op.id));
    const v = (devolveTerra(d) && terrasCem >= 2 ? 3 : 0) + (plano ? 2 : 0) + ((d.vm || 0) >= 3 ? 1.5 : 0);
    if (v > bv) { bv = v; b = k; }
  });
  return b;
};
M.agenteAleatorio = () => (e: Estado, p: Pergunta) => Math.floor(M.aleat(e) * p.ops.length);
// básico: mantém mão com 2–5 terrenos, joga terreno (desvirado primeiro), não gasta mana à toa,
// descarta/põe no fundo a carta de maior valor de mana, comandante sempre volta ao comando
const basico = (e: Estado, p: Pergunta) => {
  const J = e.jogs[p.j], o = (id: number) => e.objs[id];
  const terra = (id: number) => M.temTipo(e, o(id), 'Land');
  switch (p.tipo) {
    case 'mulligan': {
      const t = J.zonas.mao.filter(terra).length;
      return J.mulls < 2 && (t < 2 || t > 5) ? 1 : 0;
    }
    case 'vigiar': {                  // vigiar: terreno com 5+ no campo vai ao cemitério; o resto fica
      const id = p.ops[0].id, nT = e.campo.filter(x => o(x).ctrl === p.j && terra(x)).length;
      return terra(id) && nT >= 5 ? 1 : 0;
    }
    case 'descartar': {               // filtrar: loucura e terreno sobrando primeiro; descarte opcional só com ganho
      const k = escolheDescarte(e, p);
      if (k >= 0) return k;
      let b = 0, bv = -1;
      p.ops.forEach((op, k2) => { if (op.a !== 'descartar') return; const v = terra(op.id) ? 0.5 : (M.dadoDe(e, o(op.id)).vm || 0); if (v > bv) { bv = v; b = k2; } });
      return b;
    }
    case 'pilha': return M.pilhaAgente(p);   // fx/extra.ts (Liliana of the Veil, Fact or Fiction)
    case 'dragar': return escolheDragar(e, p);
    case 'talvez': {                  // "pode descartar": sim quando há o que filtrar ou gatilho de descarte
      // 104.4b: gatilho opcional que já disparou centenas de vezes no turno (laço que só eu mantenho): paro, senão vira empate
      if (p.ctx && p.ctx.op === 'gatilho' && Object.entries((e.turno && e.turno.disp) || {}).some(([ch, n]) => ch.startsWith(p.ctx.id + ':') && (n as number) > 400)) return 1;
      if (p.ctx && (p.ctx.op === 'entraVirada' || ((p.ctx.op === 'repetir' || p.ctx.op === 'copiarMagica') && !M.querRepetir(e, p)))) return 1;
      if (p.ctx && p.ctx.op === 'trocaFicha') return M.valeTrocarFicha(p.ctx.de, p.ctx.por) ? 0 : 1;   // Jinnie Fay: criatura maior, sim; Tesouro/Pista fica   // "you may have this enter tapped": desvirada (o "se fizer" é o preço, Mariposa)
      if (p.ctx?.op === 'descartar' || p.ctx?.op === 'perderVida') return (p.ctx.op === 'descartar' ? querDescartar(e, p.j) : J.vida > 12) ? 0 : 1;
      if (p.ctx && p.ctx.op === 'subst' && p.ctx.para === 'grimorio') return terra(p.ctx.id) || !!M.loucuraDe(e, o(p.ctx.id)) ? 1 : 0;   // Leng: carta boa volta ao topo; terreno/loucura não
      return 0;
    }
    case 'fundo': case 'exilarMao': {   // exilarMao: Gemstone Caverns (a mais cara; terreno vale meio)
      let b = 0, bv = -1;
      p.ops.forEach((op, k) => { const v = terra(op.id) ? 0.5 : (M.dadoDe(e, o(op.id)).vm || 0); if (v > bv) { bv = v; b = k; } });
      return b;
    }
    case 'acao': {                    // terreno (desvirado primeiro) → a mágica mais cara → habilidade de {T}/lealdade → passa
      const dOp = (op: any) => op.face === undefined ? M.dadoDe(e, o(op.id)) : M.dadoFace(M.carta(o(op.id).n), op.face);   // a face da opção
      const k = p.ops.findIndex(op => op.a === 'terreno' && !(dOp(op).subst || []).length);
      if (k >= 0) return k;
      const k2 = p.ops.findIndex(op => op.a === 'terreno');
      if (k2 >= 0) return k2;
      const meu = e.turno.ativo === p.j;
      let b = -1, bv = -1;
      p.ops.forEach((op, i) => {
        if (op.a !== 'conjurar') return;
        if (op.baixo) { if (meu && !p.ops.some(x => x.a === 'conjurar' && x.id === op.id && !x.baixo) && 3 > bv) { bv = 3; b = i; } return; }   // 702.37c: virada por {3} só quando não dá para conjurar normal
        const d = dOp(op), inst = (d.tipos || []).includes('Instant');
        if (!meu && !inst) return;
        const vida = op.semVida ? 0 : M.vidaConj(e, p.j, o(op.id), op.face);   // 118.9/119.4: pagar vida no lugar da mana só se sobrar mais de 10
        if (vida && e.jogs[p.j].vida - vida <= 10) return;
        if (op.normal && p.ops.some(x => x.a === 'conjurar' && x.id === op.id && x.face === op.face && !x.normal)) return;   // 118.9: o alternativo mais barato
        if (op.semVida && e.jogs[p.j].vida - M.vidaConj(e, p.j, o(op.id), op.face) > 10 && p.ops.some(x => x.a === 'conjurar' && x.id === op.id && x.face === op.face && !x.semVida)) return;   // com vida sobrando, paga a vida e guarda a mana
        if ((inst && !d.alvos && !meu) || M.morreComX0(e, p.j, o(op.id), d)) return;   // instantânea sem alvo: no próprio turno; 0/0 com X = 0
        if ((d.vm || 0) > bv) { bv = d.vm || 0; b = i; }
      });
      if (b >= 0) return b;
      // suspender (702.62a): com a mana que sobrou das mágicas, a carta que não dá para conjurar agora (sem custo de mana ou cara demais)
      const kss = p.ops.findIndex(op => op.a === 'suspender' && !p.ops.some(x => x.a === 'conjurar' && x.id === op.id));
      if (kss >= 0) return kss;
      if (meu) {   // equipar (702.6): Equipamento solto; se virou criatura sem reconfigurar não se prende (301.5c, Greaves animada); freio 30/turno
        const ke = p.ops.findIndex(op => op.a === 'ativar' && M.atvDe(e, o(op.id))[op.k]._equipar && !M.anexadoA(e, o(op.id))
          && (!M.temTipo(e, o(op.id), 'Creature') || (M.atvDe(e, o(op.id))[op.k].fx || []).some((f: any) => f.reconf)) && ((e.turno.atvs || {})[p.j + ':' + o(op.id).n] || 0) < 30 && !e.pilha.some(h => e.objs[h].hab && e.objs[h].hab.fonte === op.id));   // já na pilha: espera resolver
        if (ke >= 0) return ke;
        // selar (702.171a): antes do combate, se ainda não está selada
        const ks = e.turno.passo === 'principal1' ? p.ops.findIndex(op => op.a === 'ativar' && M.atvDe(e, o(op.id))[op.k]._selar && !M.selada(e, o(op.id))) : -1;
        if (ks >= 0) return ks;
        // tripular (702.122a): antes do combate, se o Veículo vai atacar e vale mais que as que viram
        const kt = e.turno.passo === 'principal1' ? p.ops.findIndex(op => op.a === 'ativar' && M.atvDe(e, o(op.id))[op.k]._tripular && valeTripular(e, p.j, o(op.id), M.atvDe(e, o(op.id))[op.k], 'atacar')) : -1;
        if (kt >= 0) return kt;
        // Classe (716.2a): sobe de nível com a mana que sobrou depois das mágicas (o nível só soma habilidade)
        const kn = p.ops.findIndex(op => op.a === 'ativar' && M.atvDe(e, o(op.id))[op.k]._nivel
          && !e.pilha.some(h => e.objs[h].hab && e.objs[h].hab.fonte === op.id));
        if (kn >= 0) return kn;
        // estação (702.184a): depois do combate (principal 2) vira a de mais poder; na principal 1 só se nenhuma desvirada pode atacar
        const kst = p.ops.findIndex(op => op.a === 'ativar' && M.atvDe(e, o(op.id))[op.k]._estacao && !e.pilha.some(h => e.objs[h].hab && e.objs[h].hab.fonte === op.id)
          && (e.turno.passo === 'principal2' || !e.campo.some(id => { const x = o(id); return x.ctrl === p.j && x.id !== op.id && !x.virada && M.temTipo(e, x, 'Creature') && !x.doente; })));
        if (kst >= 0) return kst;
        // Room (709.5e): destranca a outra porta com a mana que sobrou das mágicas
        const kd = p.ops.findIndex(op => op.a === 'destrancar');
        if (kd >= 0) return kd;
        // desvirar (116.2b): com a mana que sobrou das mágicas
        const kv = p.ops.findIndex(op => op.a === 'virarParaCima');
        if (kv >= 0) return kv;
      }
      // tripular para bloquear (702.122a): no turno do outro, atacado, se o Veículo segura mais que as que viram
      if (!meu && e.turno.passo === 'atacantes' && e.turno.combate && e.turno.combate.atk.some((r: any) => r.def === p.j)) {
        const kb = p.ops.findIndex(op => op.a === 'ativar' && M.atvDe(e, o(op.id))[op.k]._tripular && valeTripular(e, p.j, o(op.id), M.atvDe(e, o(op.id))[op.k], 'bloquear'));
        if (kb >= 0) return kb;
      }
      if (meu) {
        const k3 = p.ops.findIndex(op => op.a === 'ativar' && ((e.turno.atvs || {})[p.j + ':' + o(op.id).n] || 0) < 30 && (() => { const a = M.atvDe(e, o(op.id))[op.k]; return a.lealdade !== undefined || (a.custo.virar && !(o(op.id).ficha && a.custo.sacrificar === 'este')); })());   // 732.2a: laço opcional (Snoop + Kiki-Jiki): para depois de 30 ativações da mesma carta no turno
        if (k3 >= 0) return k3;
        // ficha de sacrificar (Clue, Food, Blood, Shard, Lander): com a mana que sobrou; Blood só descartando terreno de sobra
        const k4 = p.ops.findIndex(op => op.a === 'ativar' && o(op.id).ficha && (() => { const c = M.atvDe(e, o(op.id))[op.k].custo; return c.sacrificar === 'este' && (!c.descartar || querDescartar(e, p.j)); })());
        if (k4 >= 0) return k4;
        // ciclar (702.29) com a mana que sobrou: com gatilho de descarte, ou a carta que não dá para conjurar agora
        const k5 = p.ops.findIndex(op => op.a === 'ativar' && M.atvDe(e, o(op.id))[op.k]._ciclar
          && (gatilhoDescarte(e, p.j) || !p.ops.some(x => x.a === 'conjurar' && x.id === op.id)));
        if (k5 >= 0) return k5;
      }
      return 0;
    }
    case 'alvo': {                    // jogador: o oponente com menos vida; objeto: o mais caro de um oponente
      if (p.ctx && p.ctx.de < 0) { const k = alvoSala(e, p); if (k >= 0) return k; }   // sala de masmorra (fonte = a masmorra)
      if (p.ctx && p.ctx.dano) { const k = alvoDano(e, p); if (k >= 0) return k; }   // dano: a do oponente que morre e vale mais
      let b = 0, bv = -Infinity;
      p.ops.forEach((op, i) => {
        let v;
        if (op.a === 'pronto') v = -1; else if (p.ctx && p.ctx.dobra && op.o !== undefined) v = M.valorDobrar(e, p.j, o(op.o));
        else if (op.jog !== undefined) v = p.ctx && p.ctx.paraSi ? (op.jog === p.j ? 1000 : 0) : op.jog === p.j ? -5 : 100 - e.jogs[op.jog].vida;   // paraSi: virar monarca (Éomer)
        else if (p.ctx && p.ctx.traz) { const x = o(op.o); v = (p.ctx.traz === 'voce' || x.dono === p.j ? 10 + (M.dadoDe(e, x).vm || 0) : -100); }   // traz de volta: a minha (ou qualquer, se fica comigo), a mais cara
        else { const x = o(op.o); v = (x.ctrl === p.j ? -10 : 10) + (M.dadoDe(e, x).vm || 0); }
        if (v > bv) { bv = v; b = i; }
      });
      return b;
    }
    // concessão (702.103): vira Aura só se já tenho criatura boa (poder ≥ 2) e a carta dá bônus à encantada; senão conjura normal
    case 'opcao': {
      const k = p.ops.findIndex(op => op.v && op.v.concessao); if (k < 0) return 0;
      const F = p.ctx && o(p.ctx.id), da = !!F && (M.dadoDe(e, F).est || []).some((s: Estatica) => s.afeta === 'equipada');
      const boa = e.campo.some(id => { const x = o(id); return x.ctrl === p.j && x.id !== p.ctx.id && M.temTipo(e, x, 'Creature') && M.poder(e, x) >= 2; });
      return da && boa ? k : k === 0 ? 1 : 0;
    }
    case 'encantar': return M.escolherAura(e, p);   // Aura que mira objeto (estado/auras.ts)
    case 'concessao': return melhorOp(p.ops, op => { const x = o(op.o); return (x.ctrl === p.j ? 100 : -100) + M.poder(e, x) + M.resistencia(e, x); });   // a minha maior
    // "choose a player"/"an opponent" sem alvo (Gluntch, Baleful Mastery): o que é bom fica comigo; entre oponentes, o de menos vida
    case 'jogador': { if (p.ctx && p.ctx.encantar && p.ops.some(op => op.jog !== p.j)) return melhorOp(p.ops, op => op.jog === p.j ? -Infinity : -e.jogs[op.jog].vida);   // Curse (303.4a): no oponente
      const k = p.ops.findIndex(op => op.jog === p.j); return k >= 0 ? k : melhorOp(p.ops, op => -e.jogs[op.jog].vida); }
    case 'modo': if (p.ctx && p.ctx.pontos) return melhorOp(p.ops, op => op.a === 'modo' ? p.ctx.pontos[op.m] ?? 1 : 0); return 0;   // {P}: o modo mais caro que ainda cabe (pronto quando não cabe nada)
    case 'parear': return melhorOp(p.ops, op => op.a !== 'parear' ? -1 : 100 + M.poder(e, o(op.id)));   // 702.95a: parear sempre (o par só dá), com a mais forte
    case 'cifrar': return melhorOp(p.ops, op => op.a !== 'cifrar' ? -1 : 100 + (M.temKw(e, o(op.id), 'voar') ? 10 : 0) + M.poder(e, o(op.id)));   // 702.99a: codifica na que mais passa (voa) e bate
    case 'um': return melhorOp(p.ops, op => M.valorUm(e, p, o(op.id)));   // fx/extra.ts   // "a creature you control" sem alvo: a de mais poder
    case 'buscar': case 'cavar': case 'destino': if (p.ctx && p.ctx.paraOutro) { const v = p.ops.map((o: any) => o.id === undefined ? Infinity : M.dadoDe(e, e.objs[o.id]).vm || 0); return v.indexOf(Math.min(...v)); }   // escolhe o que o oponente leva: a mais barata (Karn, Scion of Urza)
      return p.tipo === 'buscar' ? M.escolherBusca(e, p) : p.ops.length > 1 && p.ops[0].a === 'nenhum' ? 1 : 0;
    case 'manter': {                  // a que fica: a de mais valor (não ficha, maior valor de mana)
      let b = 0, bv = -Infinity;
      p.ops.forEach((op, i) => { const v = op.id ? (o(op.id).ficha ? -1 : (M.dadoDe(e, o(op.id)).vm || 0)) : -9; if (v > bv) { bv = v; b = i; } });
      return b;
    }
    case 'sacrificar': if (p.ctx && p.ctx.entra) { const k = p.ops.findIndex(op => op.a === 'sacrificar'); return k >= 0 ? k : 0; }   // Feasting Hobbit: todas as Comidas
    // falls through
    case 'custo': {
      if (p.ctx && p.ctx.tripular) return melhorOp(p.ops, op => -custoTripular(e, o(op.id)));   // a que menos faz falta (a que não ataca primeiro)
      if (p.ctx && p.ctx.porPoder) return melhorOp(p.ops, op => M.poder(e, o(op.id)));   // estação (702.184a): a de mais poder dá mais marcadores
      let b = 0, bv = Infinity;
      p.ops.forEach((op, i) => { const v = op.id ? (o(op.id).ficha ? -1 : op.a === 'descartar' && terra(op.id) ? -2 : (M.dadoDe(e, o(op.id)).vm || 0)) : 0; if (v < bv) { bv = v; b = i; } });
      return b;
    }
    case 'virar': {                   // "vire até N" (Myr Battlesphere): todas as que der
      const k = p.ops.findIndex(op => op.a === p.tipo); return k >= 0 ? k : 0;
    }
    case 'escolherCarta': {           // marcadores numa criatura escolhida (Finality): a de maior resistência
      if (p.ctx?.op !== 'marcador') return p.ctx?.op === 'mover' && (p.ctx.para === 'campo' || p.ctx.contra) ? M.maiorVm(e, p.ops) : 0;   // a maior
      if (p.ctx.cor) return 0;          // cadaCor (Call the Spirit Dragons): a 1ª é o emparelhamento máximo (cinco Dragões distintos = vence)
      return melhorOp(p.ops, op => op.id === undefined ? -99 : M.resistencia(e, o(op.id)));
    }
    case 'desvirar': {                // "desvire até N": as suas primeiro (o núcleo já põe as suas na frente)
      const k = p.ops.findIndex(op => op.id !== undefined && o(op.id).ctrl === p.j);
      return k >= 0 ? k : 0;
    }
    case 'tumulto': {                 // 702.136a: pressa se ainda dá para atacar neste turno; senão o marcador (fica para sempre)
      const atacaJa = e.turno.ativo === p.j && ['principal1', 'inicioCombate'].includes(e.turno.passo);
      return p.ops.findIndex(op => op.a === (atacaJa ? 'pressa' : 'marcador'));
    }
    case 'x': {                       // X de vida (Toxic Deluge): o menor que mata a maior criatura do oponente, sem morrer
      if (!(p.ctx && p.ctx.vida)) return p.ctx && p.ctx.leal ? M.xLealIA(e, p) : p.ctx && p.ctx.sacX ? M.xSacrificio(e, p.j, p.ops, p.ctx.id) : 0;
      const r = Math.max(0, ...e.campo.map(o).filter(x => x.ctrl !== p.j && M.temTipo(e, x, 'Creature')).map(x => M.resistencia(e, x)));
      const v = Math.min(r, J.vida - 1);
      return Math.max(0, p.ops.findIndex(op => op.v === v));
    }
    case 'custoOu': {                 // custo adicional com "ou": a opção que perde menos (ficha < descartar o que sobra < o resto)
      const perda = (c: Custo) => {
        let v = 0;
        if (c.sacrificar && c.sacrificar !== 'este') {
          const l = e.campo.map(o).filter(x => x.ctrl === p.j && x.id !== p.ctx.id && M.bate(e, x, { ...(c.sacrificar.f || {}), zona: 'campo' }, { voce: p.j }));
          v += Math.min(...l.map(x => x.ficha ? -1 : (M.dadoDe(e, x).vm || 0) + 1));
        }
        if (c.descartar) v += Math.min(...J.zonas.mao.filter(id => id !== p.ctx.id).map(id => valorDescarte(e, p.j, id))) + 0.5;
        if (c.vida) v += c.vida / 3;
        if (c.mana) v += (c.mana.g || 0) + (c.mana.p || []).length;   // "ou pague {1}": revelar sai de graça
        return v;
      };
      return melhorOp(p.ops, op => -perda(op.v));
    }
    case 'aMenosQue': return p.ops.length > 1 && J.vida > 10 ? 1 : 0;
    case 'aMenosQuePagar': {          // pagar para impedir: anular a minha mágica, sempre; mana no turno dos outros (sobraria);
      const k = p.ops.findIndex(op => op.a === 'pagar'); if (k < 0) return 0;   // vida com folga; sacrifício só quando o efeito é contra mim
      const c = p.ctx.custo, meu = p.ctx.de === p.j;
      if (p.ctx.op === 'anular' || p.ctx.op === 'resguardo') return k;   // a minha mágica/habilidade seria anulada
      if (p.ctx.op === 'pagando') return c.vida ? (e.jogs[p.j].vida > c.vida + 10 ? k : 0) : c.mana || c.exilarDe ? k : 0;   // com vida (mesmo junto de mana): com folga; mana e exilar do cemitério sim
      if (p.ctx.op === 'efeitoTemporario' && c.mana && e.turno.ativo === p.j)   // "pague {X} ou não ataca você" (Champions of Minas Tirith): paga se tem quem atacar
        return (c.mana.g || 0) + (p.ctx.x || 0) <= 4 && e.campo.some(id => { const x = o(id); return x.ctrl === p.j && !x.virada && M.temTipo(e, x, 'Creature'); }) ? k : 0;
      if (c.mana) return e.turno.ativo !== p.j || (c.mana.g || 0) + (p.ctx.x || 0) <= 1 ? k : 0;
      if (c.vida || c.dano) return J.vida - (c.vida || c.dano) > 10 ? k : 0;   // dano: Dwarven Scorcher
      if (c.sacrificar === 'este' && p.ctx.op === 'perderVida') return J.vida <= 3 ? k : 0;   // Withercrown: 1 de vida vale menos que a criatura
      return meu ? k : 0;
    }
    // custo para atacar/bloquear (Ghostly Prison, Archangel of Tithes): já escolheu atacar/bloquear, paga. Só não paga
    // o de atacar quando a mana é a de uma mágica da mão que ainda cabe na principal 2 e deixaria de caber (ataque
    // letal paga sempre). Bloquear: é no turno do outro, a mana sobraria.
    case 'custoCombate': {
      const pg = p.ops.findIndex(op => op.a === 'pagar'), np = p.ops.findIndex(op => op.a === 'naoPagar');
      if (pg < 0 || np < 0 || !p.ctx || p.ctx.tipo !== 'atacar') return Math.max(0, pg);
      const dano = (p.ctx.ids || []).reduce((s: number, id: number) => s + Math.max(0, e.objs[id] ? M.poder(e, o(id)) : 0), 0);
      if (M.vivos(e).some(x => x !== p.j && e.jogs[x].vida <= dano)) return pg;
      const mata = J.zonas.mao.some(id => { const d = M.dadoDe(e, o(id)); return !terra(id) && d.custo && M.planoMana(e, p.j, d.custo) && !M.planoMana(e, p.j, M.somaCusto(d.custo, p.ctx.custo)); });
      return mata ? np : pg;
    }
    case 'atacar': return atacarBasico(e, p);
    case 'bloquear': return bloquearBasico(e, p);
    case 'ordemDano': {               // o mais caro leva o letal primeiro
      let b = 0, bv = -1;
      p.ops.forEach((op, i) => { const v = M.dadoDe(e, o(op.id)).vm || 0; if (v > bv) { bv = v; b = i; } });
      return b;
    }
    case 'cmdZona': return 0; case 'voto': return M.escolherVoto(e, p);
    case 'masmorra': return melhorOp(p.ops, op => taxaCaminho(e, p.j, op.nome, 0));             // 701.49a
    case 'sala': return melhorOp(p.ops, op => taxaCaminho(e, p.j, p.ctx.nome, op.i));           // 701.49b
    case 'evitarPerda': return evitarPerda(e, p);
    case 'proliferar': {              // o que é meu e não tem −1/−1; do oponente, veneno ou −1/−1
      const k = p.ops.findIndex(op => op.a === 'proliferar' && (op.jog !== undefined ? op.jog !== p.j
        : (o(op.id).ctrl === p.j) === !((o(op.id).marc['-1/-1'] || 0) > 0))); return k >= 0 ? k : 0;
    }
    case 'escolha': { if (p.ctx && p.ctx.o === 'trocaTexto') return 0;   // 612: as opções vêm do tipo mais citado no texto dele (o que mais muda)
      if (p.ops.some(op => op.a === 'tipoTerreno')) return melhorOp(p.ops, op => M.pesarTipoTerreno(e, p.j, op.v));   // ia/terreno-basico.ts
      if (p.ops.some(op => op.a === 'tipoCarta')) {   // "choose a card type": redução (Cloud Key) → o tipo mais comum nas suas mágicas; proteção (Serra's Emissary) → o mais comum nos oponentes
        const F = p.ctx && o(p.ctx.id), red = !!F && (M.dadoDe(e, F).est || []).some((s: Estatica) => s.modo === 'reduzCusto');
        return melhorOp(p.ops, op => Object.values<any>(e.objs).reduce((s, x) => s + (!x.hab && (red ? x.dono === p.j && x.zona !== 'campo' : x.dono !== p.j) && M.temTipo(e, x, op.v) ? (x.zona === 'campo' ? 2 : 1) : 0), 0));
      }
      if (p.ctx?.o === 'nome') return melhorOp(p.ops, op => Object.values<any>(e.objs).reduce((s, x) => s + (x.n !== op.v ? 0 : x.cmd ? 9 : 1), 0));
      if (p.ops[0].a === 'numero') { const q = Math.max(0, ...M.objetosQue(e, { tipo: ['Creature'], ctrl: 'voce' }, { voce: p.j }).map(x => M.poder(e, x) + 1));
        return melhorOp(p.ops, op => -Math.abs(op.v - q)); }   // Expel: um acima do maior poder seu; índice do número mais perto (Talion: 1–10)
      if (p.ops.some(op => op.a === 'tipo')) return melhorOp(p.ops, op => Object.values<any>(e.objs).reduce((s, x) => s + (x.dono === p.j && !x.hab && M.temTipo(e, x, 'Creature') && (M.dadoDe(e, x).sub || []).includes(op.v) ? (x.zona === 'campo' ? 2 : 1) : 0), 0));
      const k = p.ops.findIndex(op => op.a === 'cor' && J.ci.includes(op.v)); return k >= 0 ? k : p.ops[0].a === 'jogador' ? M.oponenteFraco(e, p) : 0;
    }
    default: return 0;
  }
};
// a decisão só lê o estado: lê em lote (contagens das estáticas valem para a pergunta inteira)
M.agenteBasico = () => (e: Estado, p: Pergunta) => M.lote(() => basico(e, p));
// ---- descarte (filtrar a mão) ----
// valor de descartar a carta (menor = melhor descartar): loucura que dá para pagar depois (−3), terreno que sobra (−2),
// o resto pelo valor de mana. Terreno sobra quando a mão já tem o da jogada deste turno e o campo tem 5 ou mais.
function valorDescarte(e: Estado, j: number, id: number) {
  const o = e.objs[id], d = M.dadoDe(e, o);
  if (M.loucuraDe(e, o)) return -3;
  if (M.temTipo(e, o, 'Land')) {
    const J = e.jogs[j], naMao = J.zonas.mao.filter(x => M.temTipo(e, e.objs[x], 'Land')).length;
    const noCampo = e.campo.filter(x => e.objs[x].ctrl === j && M.temTipo(e, e.objs[x], 'Land')).length;
    const precisa = J.terrenos < M.terrenosPorTurno(e, j) ? 1 : 0;
    return naMao > precisa && noCampo >= 5 ? -2 : naMao > precisa + 1 ? -1 : naMao > precisa ? 1 : 3;   // 3: é a jogada do turno
  }
  return d.vm || 0;
}
// tem permanente com gatilho de descarte seu (Ivora, Glint-Horn, Brallin, Marauding Mako…)?
function gatilhoDescarte(e: Estado, j: number) {
  return e.campo.some(id => e.objs[id].ctrl === j && M.gatDe(e, e.objs[id]).some((g: Gatilho) => g.ev === 'descarta' && g.jog !== 'oponente' && M.gatOk(g)));
}
function querDescartar(e: Estado, j: number) {
  const mao = e.jogs[j].zonas.mao; if (!mao.length) return false;
  const melhor = Math.min(...mao.map(id => valorDescarte(e, j, id)));
  return melhor < 0 || (gatilhoDescarte(e, j) && melhor <= 1);
}
// índice da opção de descarte; −1 = deixa para a regra antiga (descarte obrigatório sem carta boa de descartar)
function escolheDescarte(e: Estado, p: Pergunta) {
  const ops = p.ops.map((op, i) => [op, i]).filter(([op]) => op.a === 'descartar');
  const nenhum = p.ops.findIndex(op => op.a === 'nenhum');
  if (!ops.length) return Math.max(0, nenhum);
  let b = -1, bv = Infinity;
  for (const [op, i] of ops) { const v = valorDescarte(e, p.j, op.id); if (v < bv) { bv = v; b = i; } }
  if (nenhum >= 0) return bv < 0 || (gatilhoDescarte(e, p.j) && bv <= 1) ? b : nenhum;   // "quantas quiser": só as que ganham
  return bv < 0 ? b : -1;
}

// ataque: no oponente com menos vida, com quem não morre de graça num bloqueio (sem troca) e tem poder > 0
function atacarBasico(e: Estado, p: Pergunta) {
  const a = p.j, vit = M.vivos(e).filter(j => j !== a && p.ops.some(op => op.jog === j)).sort((x, y) => e.jogs[x].vida - e.jogs[y].vida)[0];
  const pronto = p.ops.findIndex(op => op.a === 'pronto');
  if (vit === undefined) return Math.max(0, pronto);
  const bloqs = e.campo.map(id => e.objs[id]).filter(b => M.podeBloquear(e, b, vit));
  const seguro = (id: number) => {
    const at = e.objs[id], pa = M.poder(e, at), ra = M.resistencia(e, at);
    if (pa <= 0) return false;
    return !bloqs.some(b => M.bloqueiaEste(e, b, at) && M.poder(e, b) >= ra && !(pa >= M.resistencia(e, b) || M.temKw(e, at, 'toqueMortifero')));
  };
  const meus = p.ops.filter(op => op.a === 'atacar' && op.jog === vit);
  const bons = M.lote(() => meus.filter(op => seguro(op.id)));
  const todos = p.ops.findIndex(op => op.a === 'todos' && op.jog === vit);
  if (todos >= 0 && bons.length && bons.length === meus.length) return todos;
  // ataque em massa: cada bloqueador para um atacante (o mais forte); se o que passa mata, vão todos. Sem isso, mesa
  // empatada em P/R (Coat of Arms dos dois lados) travava e o Krenko dobrava as fichas até a partida não acabar
  // (fuzz semente 1022: 67 mil Goblins no turno 48).
  if (todos >= 0 && meus.length > bloqs.length) {
    const pw = meus.map(op => Math.max(0, M.poder(e, e.objs[op.id]))).sort((x, y) => x - y);
    let passa = 0; for (let i = 0; i < pw.length - bloqs.length; i++) passa += pw[i];
    if (passa >= e.jogs[vit].vida) return todos;
  }
  if (bons.length) return p.ops.indexOf(bons[0]);
  if (pronto >= 0) return pronto;
  return Math.max(0, p.ops.findIndex(op => op.a === 'atacar'));                  // tem que atacar (508.1d)
}
// bloqueio: bloqueia quando o bloqueador sobrevive ou troca por algo que vale mais; bloqueia "de sacrifício" quando o dano que passa mata
function bloquearBasico(e: Estado, p: Pergunta) {
  const d = p.ctx.def ?? p.j, o = (id: number) => e.objs[id], vm = (x: Obj) => M.dadoDe(e, x).vm || 0;
  const ja = new Set(p.ctx.bl.map((x: number[]) => x[1]));
  const pronto = p.ops.findIndex(op => op.a === 'pronto');
  if (d !== p.j) {                                                                // quem escolhe é o atacante (Brutal Hordechief): o pior bloqueio para o defensor
    if (pronto >= 0) return pronto;
    let k = -1, kv = -Infinity;
    p.ops.forEach((op, i) => {
      if (op.a !== 'bloquear') return;
      const b = o(op.id), at = o(op.atk), pa = M.poder(e, at), pb = M.poder(e, b);
      const mata = pa >= M.resistencia(e, b) || (M.temKw(e, at, 'toqueMortifero') && pa > 0), troca = pb >= M.resistencia(e, at) || (M.temKw(e, b, 'toqueMortifero') && pb > 0);
      const v = (mata ? 3 + vm(b) / 10 : 0) - (troca ? 4 + vm(at) / 10 : 0) - (p.ctx.devem.includes(op.id) ? 0 : 10);
      if (v > kv) { kv = v; k = i; }
    });
    return k >= 0 ? k : Math.max(0, p.ops.findIndex(op => op.a === 'desfazer'));
  }
  if (pronto < 0 && (p.ctx.devem || []).length) {                                // bloqueio obrigatório (509.1c)
    const k = p.ops.findIndex(op => op.a === 'bloquear' && p.ctx.devem.includes(op.id));
    if (k >= 0) return k;
  } if (pronto < 0 && (p.ctx.devemSer || []).length) return M.bloqueioDevido(e, p);   // deve ser bloqueado (combate-atrai.ts)
  if (pronto < 0) {   // ameaça com um só: põe outro ou desfaz
    const k = p.ops.findIndex(op => op.a === 'bloquear' && p.ctx.bl.some((x: number[]) => x[1] === op.atk));
    return k >= 0 ? k : Math.max(0, p.ops.findIndex(op => op.a === 'desfazer'));
  }
  let melhor = -1, mv = 0;
  p.ops.forEach((op, i) => {
    if (op.a !== 'bloquear' || ja.has(op.atk)) return;
    const b = o(op.id), at = o(op.atk);
    if (M.minBloq(e, at) > 1 || M.demaisParaBloquear(e, b, at, p.ctx.bl)) return;
    const pa = M.poder(e, at), mata = pa >= M.resistencia(e, b) || (M.temKw(e, at, 'toqueMortifero') && pa > 0);
    const troca = M.poder(e, b) >= M.resistencia(e, at) || (M.temKw(e, b, 'toqueMortifero') && M.poder(e, b) > 0);
    const v = !mata ? 3 + (troca ? 2 : 0) : troca && vm(at) >= vm(b) ? 1 + (vm(at) - vm(b)) / 10 : 0;
    if (v > mv) { mv = v; melhor = i; }
  });
  if (melhor >= 0) return melhor;
  const passa = p.ctx.atacantes.filter((id: number) => !ja.has(id)).reduce((s: number, id: number) => s + Math.max(0, M.poder(e, o(id))), 0);
  if (passa >= e.jogs[d].vida) {                                                  // vai morrer: para o maior
    let k = -1, kv = -1;
    p.ops.forEach((op, i) => { if (op.a === 'bloquear' && !ja.has(op.atk) && M.minBloq(e, o(op.atk)) < 2 && M.poder(e, o(op.atk)) > kv) { kv = M.poder(e, o(op.atk)); k = i; } });
    if (k >= 0) return k;
  }
  return pronto;
}

// ---- masmorras (CR 309, 701.49): qual masmorra e qual seta ----
// Critério: valor por aventura. Cada sala vale o que o efeito dela rende agora para quem aventura (compra 1,5 por carta;
// ficha de criatura (P+R)/2 e Tesouro 1; vidência 0,25 por carta; perda de vida dos oponentes 0,35 por ponto e por
// oponente; a própria, 0,2 por ponto, 1 se a vida está baixa; +1/+1 só vale com criatura sua no campo; −4/−0,
// "não ataca" e incitar só com criatura de oponente; descarte −0,7; sacrifício −0,3 de ficha, −1,5 do resto). Um
// caminho = da sala até a última; a taxa dele = (soma das salas + bônus de completar) ÷ número de salas, porque cada
// sala custa uma aventura. A sala escolhida é a que começa o caminho de maior taxa; a masmorra, a de maior taxa desde
// a 1ª sala. Bônus de completar: 2 + 1 por carta sua (qualquer zona) que lê completouMasmorra/completaMasmorra (até 6),
// +3 para a masmorra que uma delas nomeia (Acererak: Tomb of Annihilation). Sem bônus a Dungeon of the Mad Mage ganha
// (mais compra); com bônus o caminho curto da Tomb (Oubliette) sobe — ela completa em 3 aventuras.
const melhorOp = (ops: any[], avaliar: (op: any) => number) => { let b = 0, bv = -Infinity; ops.forEach((op, i) => { const x = avaliar(op); if (x > bv) { bv = x; b = i; } }); return b; };
const temCriatura = (e: Estado, j: number, dele: boolean) => e.campo.some(id => { const o = e.objs[id]; return (dele ? o.ctrl === j : o.ctrl !== j) && M.temTipo(e, o, 'Creature') && (dele || M.poder(e, o) > 0); });
function valorFx(e: Estado, j: number, f: Efeito) {
  const J = e.jogs[j], q = typeof f.qtd === 'number' ? f.qtd : 1, nOp = M.vivos(e).filter(x => x !== j).length;
  const meuPonto = J.vida <= 10 ? 1 : 0.2;
  switch (f.op) {
    case 'comprar': return 1.5 * q;
    case '_comprarLembra': return 1.5 * q + 2;                       // e conjura uma de graça
    case 'ficha': { const t = f.token || {}; return q * (t.nome === 'Treasure' ? 1 : t.pt ? (t.pt[0] + t.pt[1]) / 2 + 0.5 * (t.kw || []).length : 0.5); }
    case 'videncia': return 0.25 * q;
    case 'vigiar': return 0.25 * q;
    case 'explorar': case 'dobrarMarcadores': return 0.7;
    case 'bis': return 1.5 * Math.max(1, nOp);
    case 'ganharVida': return (J.vida <= 15 ? 0.3 : 0.15) * q;
    case 'perderVida': return f.quem === 'cadaOponente' ? 0.35 * q * nOp : f.quem === 'cadaJogador' ? 0.35 * q * nOp - meuPonto * q : 0.5 * q;
    case 'marcador': return f.em && f.em.alvo !== undefined ? (temCriatura(e, j, true) ? 0.8 * q : 0) : 0;
    case '_ateSeuTurno': return (f.p || 0) < 0 ? (temCriatura(e, j, false) ? 0.7 : 0) : 0;
    case 'efeitoTemporario': return temCriatura(e, j, false) ? 0.6 : 0;
    case 'buscar': return 0.8; case 'pularTurno': return (f.quem === 'voce' ? -6 : 6) * q;   // pular o próprio turno custa caro (Chronatog Totem)
    case 'cavar': return f.para === 'campo' ? 4 : 0.8 * (f.olha || 1);
    case 'descartar': return J.zonas.mao.length ? -0.7 : 0;
    case 'sacrificar': { const l = e.campo.map(id => e.objs[id]).filter(o => o.ctrl === j && M.bate(e, o, { ...(f.f || {}), zona: 'campo' }, { voce: j })); return !l.length ? 0 : l.some(o => o.ficha) ? -0.3 : -1.5; }
    case '_perdeAMenosQue': return 0.4 * nOp - 0.5;
    case '_sacUmDeCada': return f.tipos.reduce((s: number, t: string) => s + valorFx(e, j, { op: 'sacrificar', f: { tipo: [t] } }), 0);
  }
  return 0;
}
const valorSala = (e: Estado, j: number, nome: string, i: number) => M.MASMORRAS[nome].salas[i].fx.reduce((s: number, f: Efeito) => s + valorFx(e, j, f), 0);
// bônus de completar: cartas de j (qualquer zona) que leem completouMasmorra/completaMasmorra; o nome que elas citam
const PAGA = new Map<string, { sim: boolean; nomes: string[] }>();
function pagaCompletar(e: Estado, j: number) {
  let n = 0; const nomes = new Set<string>();
  for (const id in e.objs) {
    const o = e.objs[id]; if (o.dono !== j || o.hab || o.ficha) continue;
    let p = PAGA.get(o.n);
    if (!p) { const t = JSON.stringify(M.carta(o.n)); p = { sim: /completouMasmorra|completaMasmorra/.test(t), nomes: [...t.matchAll(/"completouMasmorra":\{"nome":"([^"]+)"/g)].map(m => m[1]) }; PAGA.set(o.n, p); }
    if (p.sim) { n++; p.nomes.forEach(x => nomes.add(x)); }
  }
  return { geral: n ? Math.min(6, 2 + n) : 0, nomes };
}
function taxaCaminho(e: Estado, j: number, nome: string, i: number) {
  const P = pagaCompletar(e, j), bonus = P.geral + (P.nomes.has(nome) ? 3 : 0), S = M.MASMORRAS[nome].salas;
  let melhor = -Infinity;
  const anda = (k: number, soma: number, n: number) => { const s = soma + valorSala(e, j, nome, k); if (!S[k].vai.length) { melhor = Math.max(melhor, (s + bonus) / (n + 1)); return; } for (const x of S[k].vai) anda(x, s, n + 1); };
  anda(i, 0, 0);
  return melhor;
}
// alvo de dano (ctx.dano = quanto): a criatura ou planeswalker de um oponente que o dano destrói (704.5g/h, 704.5i) e
// vale mais (valor de mana, depois poder); se nenhuma morre, -1 (cai no geral: o oponente com menos vida)
function alvoDano(e: Estado, p: Pergunta) {
  const n = p.ctx.dano, F = e.objs[p.ctx.de], mortal = !!F && M.temKw(e, F, 'toqueMortifero');
  let b = -1, bv = -Infinity;
  p.ops.forEach((op, i) => {
    if (op.o === undefined) return; const x = e.objs[op.o]; if (!x || x.ctrl === p.j) return;
    let morre = false;
    if (M.temTipo(e, x, 'Creature') && !M.temKw(e, x, 'indestrutivel')) morre = mortal || M.resistencia(e, x) - (x.dano || 0) <= n;
    if (!morre && M.temTipo(e, x, 'Planeswalker')) morre = (x.marc.loyalty || 0) <= n;
    if (!morre) return;
    const v = (M.dadoDe(e, x).vm || 0) * 10 + Math.max(0, M.poder(e, x) || 0);
    if (v > bv) { bv = v; b = i; }
  });
  return b;
}
// alvo de sala: +1/+1 na sua criatura de maior poder; −4/−0, "não ataca" e incitar na do oponente de maior poder
function alvoSala(e: Estado, p: Pergunta) {
  const A = e.jogs[p.j].masm; if (!A) return -1;
  const fx = M.MASMORRAS[A.nome].salas[A.sala].fx, bom = fx.some((f: Efeito) => f.op === 'marcador');
  let b = -1, bv = -Infinity;
  p.ops.forEach((op, i) => {
    if (op.o === undefined) return;
    const o = e.objs[op.o], meu = o.ctrl === p.j, v = (bom === meu ? 100 : 0) + M.poder(e, o);
    if (v > bv) { bv = v; b = i; }
  });
  return b;
}
// "perde N a menos que descarte/sacrifique" (Veils of Fear, Sandfall Cell): paga com o que sobra (terreno de sobra,
// ficha); com a vida baixa paga com o mais barato; senão perde a vida
function evitarPerda(e: Estado, p: Pergunta) {
  const J = e.jogs[p.j], baixa = J.vida - p.ctx.q <= 6;
  let b = 0, bv = baixa ? Infinity : 0.5;
  p.ops.forEach((op, i) => {
    if (op.a === 'perder') return;
    const o = e.objs[op.id];
    const v = op.a === 'descartar' ? valorDescarte(e, p.j, op.id) : o.ficha ? 0 : M.temTipo(e, o, 'Land') ? 2 : 3 + (M.dadoDe(e, o).vm || 0);
    if (v < bv) { bv = v; b = i; }
  });
  return b;
}

// lista no formato Moxfield/Arena: "Commander\n1 X\n\nDeck\n1 Y..."
M.lerLista = (texto: string) => {
  const d = { comandante: [] as string[], cartas: [] as string[] };
  let sec: keyof typeof d = 'cartas';
  for (const l of texto.split('\n').map(s => s.trim())) {
    if (!l) continue;
    if (/^commander$/i.test(l)) { sec = 'comandante'; continue; }
    if (/^(deck|mainboard|sideboard)$/i.test(l)) { sec = 'cartas'; continue; }
    const m = l.match(/^(\d+)x?\s+(.+?)(\s+\([A-Z0-9]+\).*)?$/);
    if (!m) continue;
    for (let i = 0; i < +m[1]; i++) d[sec].push(m[2]);
  }
  return d;
};
