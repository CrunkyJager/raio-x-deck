// src/mesa/arena.ts — T22 (Mesa ao vivo, beta): uma partida jogada pelo motor novo (src/motor) com as cartas do
// banco próprio (banco/cartas), devolvida no MESMO formato da arena() do motor velho (motor/mesa.js): {venc, fim,
// turno, ordem, P, log, quadros}. Assim a tela da Mesa ao vivo (src/telas/mesa/Replay.svelte) desenha as duas sem mudar.
// O que muda é o registro: cada efeito que resolve, cada gatilho que dispara e cada P/R que as camadas mexem vira
// um lance (tp 'efeito', 'gatilho', 'camada', 'habil'), lido do próprio estado (antes × depois), não do texto da carta.
// Carta fora do banco próprio entra pela reserva (só o corpo: tipo, custo, P/R; terreno dá mana das cores) e leva o
// selo ⓘ; carta do banco que o motor não joga inteira leva o selo com os motivos (cobertura.json, gerado
// por `node ferramentas/motor-cobertura.mjs --por-carta src/mesa/cobertura.json`).
// Você joga (cfg.humano): mesma conversa do motor velho (pergunta → resposta → continua); a sessão fica viva no
// Worker e continua de onde parou; desfazer ou outra partida refaz do zero com a mesma semente (dá o mesmo jogo).
import { M } from '../motor/index';
import { criarNarrador, indiceDe, nomeDoJogador, type Sessao } from './narrador';
import { criarPerguntas } from './perguntas';
import { contarRodada, vencedorDe, jogarAteOFim } from './rodada';
import { comoSaiu } from './fim';
import { AJUSTOU } from './ajuste';
import { bancoProprio } from '../dados/cartas';
import COB from './cobertura.json';

const COBERTURA = COB as Record<string, string[]>;
const LAC_RESERVA = 'fora do banco próprio: o motor novo só joga o corpo (tipo, custo, P/R, palavras-chave simples; terreno dá mana)';

// ---------- cartas: banco próprio + reserva montada do modelo da página ----------
const TIPOS = ['Artifact', 'Creature', 'Enchantment', 'Land', 'Planeswalker', 'Instant', 'Sorcery', 'Battle', 'Kindred', 'Tribal'];
/** Mesa simulada: campo grande demais = partida decidida. Ficha que se copia a cada terreno (Scute Swarm com Omnath)
 *  dobra a cada landfall: com 6 mil objetos cada gatilho relê o campo todo e a partida não acabava (o banco de 30
 *  estourava 50 min em Omnath, Urza, Vivi, Pantlaza…). Passou disto, acaba e vence quem controla mais do campo */
const CAMPO_MAX = 1000;
/** na Mesa ao vivo cada objeto vira lance narrado: 1000 levava ~4 min de espera; 500 ainda é campo decidido */
const CAMPO_MAX_VIVO = 500;
/** quem controla mais objetos no campo, entre os vivos (fim por campo cheio) */
function donoDoCampo(e: any) { const q = e.jogs.map((J: any, j: number) => J.saiu ? -1 : e.campo.filter((id: number) => e.objs[id].ctrl === j).length); return q.indexOf(Math.max(...q)); }
const SUPER = ['Legendary', 'Basic', 'Snow', 'World'];
function custoDe(txt: string) {
  const c: any = { g: 0, p: [] as string[] };
  for (const m of String(txt || '').split(' // ')[0].matchAll(/\{([^}]+)\}/g)) {
    const s = m[1];
    if (/^\d+$/.test(s)) c.g += +s; else if (s === 'X') c.x = (c.x || 0) + 1; else c.p.push(s);
  }
  if (!c.p.length) delete c.p;
  return c;
}
// palavras-chave simples (sem número nem custo) que a reserva lê do Oracle: só linha que é inteira uma lista delas
// ("Haste", "Flying, vigilance"), sem o lembrete entre parênteses. Habilidade com texto fica de fora (o corpo só).
const KW_ORACLE: Record<string, string> = {
  flying: 'voar', reach: 'alcance', haste: 'pressa', trample: 'atropelar', vigilance: 'vigilancia', lifelink: 'vinculoVida',
  deathtouch: 'toqueMortifero', 'double strike': 'golpeDuplo', 'first strike': 'primeiroAtaque', menace: 'ameaca', hexproof: 'antimagia',
  shroud: 'manto', indestructible: 'indestrutivel', defender: 'defensor', flash: 'lampejo',
};
export function kwDoOracle(txt: string): { k: string }[] {
  const ks: string[] = [];
  for (const linha of String(txt || '').split(' // ')[0].split('\n')) {
    const itens = linha.replace(/\([^)]*\)/g, '').trim().toLowerCase().split(/\s*,\s*/).filter(Boolean);
    if (!itens.length || !itens.every(x => KW_ORACLE[x])) continue;
    for (const x of itens) if (!ks.includes(KW_ORACLE[x])) ks.push(KW_ORACLE[x]);
  }
  return ks.map(k => ({ k }));
}
export function reservaDe(m: any) {
  const tl = String(m.tl || '').split(' // ')[0], [esq, dir] = tl.split(/\s+—\s+/);
  const pal = (esq || '').split(/\s+/);
  const tipos = pal.filter(w => TIPOS.includes(w)), sup = pal.filter(w => SUPER.includes(w)), sub = (dir || '').split(/\s+/).filter(Boolean);
  const n = m.frente || m.nome, ci = m.ci || '';
  const c: any = { n, tipos: tipos.length ? tipos : ['Artifact'], ci, vm: m.cmc || 0, _reserva: true };
  if (sup.length) c.super = sup;
  if (sub.length) c.sub = sub;
  if (m.land) {
    const cor = String(m.cor || ''), prod = cor === 'WUBRG' ? 'qualquer' : cor ? cor.split('') : ['C'];
    c.atv = [{ custo: { virar: true }, deMana: true, fx: [{ op: 'mana', prod, qtd: 1 }] }];
    c.cores = '';
    return c;
  }
  c.custo = custoDe(m.custoTxt);
  c.cores = ['W', 'U', 'B', 'R', 'G'].filter(k => JSON.stringify(c.custo.p || []).includes(k)).join('');
  if (tipos.includes('Creature')) c.pt = [m.p || 0, m.t || 1];
  const kw = kwDoOracle(m.txt);
  if (kw.length) c.kw = kw;
  return c;
}

// ---------- a partida ----------
export function rodarArena(Ds: any[], seed: number, cfg: any = {}) {
  const S = novaSessao(Ds, seed, cfg);
  return S.rodar();
}

/** sessão: a partida e o registro; rodar() joga até o fim ou até a próxima pergunta do humano (throw raioxPergunta) */
export function novaSessao(Ds: any[], seed: number, cfg: any = {}) {
  const TMAX = cfg.T || 20, VIDA = cfg.vida || 40, nomes: string[] = cfg.nomes || Ds.map((_, k) => (k ? 'Oponente ' + k : 'Você'));
  const hu = cfg.humano || null, humanos: number[] = hu ? (hu.ks || [hu.k]) : [];   // T47: X1 com amigo = dois humanos, uma lista de escolhas só (a ordem das perguntas é a mesma nos dois PCs)
  const banco: any = bancoProprio();
  // nome no motor de cada carta do modelo (frente para dupla face/split) e o índice de volta (para a tela)
  const db: any = { ...banco };
  const chave = (m: any) => (banco[m.nome] ? m.nome : banco[m.frente] ? m.frente : (m.frente || m.nome));
  const idx: Map<string, number>[] = [];
  const lacs: (string[] | null)[][] = Ds.map((D, k) => {
    const mp = new Map<string, number>(); idx[k] = mp;
    return D.M.map((m: any, i: number) => {
      const nm = chave(m);
      if (!mp.has(nm)) mp.set(nm, i);
      if (!db[nm]) db[nm] = reservaDe(m);
      if (db[nm]._reserva) return [LAC_RESERVA];
      return COBERTURA[nm] ? COBERTURA[nm].map(x => 'motor novo não lê: ' + x) : null;
    });
  });
  M.usarCartas(db);
  const decks = Ds.map((D, k) => {
    const cis = [D.cmd, D.cmd2].filter(Boolean).map((c: any) => c.i);   // os dois comandantes (parceiro/antecedente) começam na zona de comando
    return { nome: nomes[k], comandante: cis.map((i: number) => chave(D.M[i])), cartas: D.base.filter((i: number) => !cis.includes(i)).map((i: number) => chave(D.M[i])) };
  });
  const n = Ds.length;
  const e: any = M.novoJogo(decks, { semente: seed >>> 0, maxTurnos: TMAX * n + n, log: true });
  for (const J of e.jogs) J.vida = VIDA;
  if (hu && hu.pagaAMao) for (const j of humanos) e.jogs[j].pagaAMao = true;   // Felipe 03/12: o humano escolhe as fontes de mana (partida salva antes disso segue no automático)
  if (hu && hu.espera) for (const j of humanos) e.jogs[j].espera = true;   // Felipe 10/12: nunca passar sozinho (entrega se tem resposta na mão)
  const s: Sessao = { e, n, nomes, idx, lacs, humanos, daVez: humanos.length ? humanos[0] : -1, log: [], quadros: [], piDe: new Map(),
    rodada: 0, ultAtivo: -1, ultTurno: -1, resolvendo: 0 };
  const narrador = criarNarrador(s), perguntas = criarPerguntas(s, hu, narrador.foto);
  // T21: cfg.agentes[j] = 'basico' | 'ia' por lugar (padrão: básico, o mesmo de antes; a base dos 4 decks não muda)
  const agentes = Ds.map((_, j) => M.agenteDe((cfg.agentes || [])[j]));
  let venc = -1, fimTipo = 'mesa';

  // ---------- laço ----------
  let comecou = false;
  // T49 passo 4: modo leve (Mesa simulada: centenas de partidas) — sem fotos nem lances, só as estatísticas que o
  // resumo da Mesa usa, no formato do motor velho: st.viu (cartas que passaram pela mão), st.lanc (conjuradas),
  // st.cmdT (rodada em que o comandante saiu da zona de comando), st.terrT3/terrT5 (terrenos no fim da rodada 3/5),
  // st.mao (mão no fim), mortoT e quem (quem tirou a última vida: o controlador do objeto que está resolvendo no topo da
  // pilha; sem pilha, o jogador da vez: dano de combate e gatilhos sem pilha caem no atacante).
  function rodarLeve() {
    const st = e.jogs.map(() => ({ viu: new Set<number>(), lanc: {} as Record<number, number>, cmdT: 0, terrT3: 0, terrT5: 0, mortoT: 0 }));
    const terr = (j: number) => { let c = 0; for (const id of e.campo) { const o = e.objs[id]; if (o.ctrl === j && M.temTipo(e, o, 'Land')) c++; } return c; };
    const nota = () => {
      contarRodada(s, e, n, () => { if (s.rodada === 3 || s.rodada === 5) for (let j = 0; j < n; j++) st[j][s.rodada === 3 ? 'terrT3' : 'terrT5'] = terr(j); });
      for (let j = 0; j < n; j++) {
        const J = e.jogs[j], est = st[j];
        for (const id of J.zonas.mao) { const i = indiceDe(s, e.objs[id]); if (i >= 0) est.viu.add(i); }
        if (!est.cmdT && J.cmd.some((id: number) => e.objs[id] && e.objs[id].zona !== 'comando')) est.cmdT = s.rodada;
        if (J.saiu && !est.mortoT) est.mortoT = s.rodada;
      }
    };
    const quem: number[] = e.jogs.map(() => 0); let campoCheio = false;
    M.ouvir(e, {
      aoPerderVida: (j, q) => {
        if (q > 0) {
          const topo = e.pilha.length ? e.objs[e.pilha[e.pilha.length - 1]] : null;
          const k = topo && topo.ctrl != null ? topo.ctrl : e.turno.ativo;
          quem[j] = k !== j ? k + 1 : 0;   // 1-based como no motor velho (0 = ele mesmo / ninguém)
        }
      },
      aoLogar: p => {
        if (p[1] !== 'conjura') return;
        const j = narrador.idxJog(String(p[0])), i = j >= 0 ? narrador.nomeObj(String(p[2]), j) : -1;
        if (i >= 0) st[j].lanc[i] = (st[j].lanc[i] || 0) + 1;
      },
    });
    try {
      M.avancar(e); nota();
      while (e.perg && !e.fim) {
        if (s.rodada > TMAX) break;
        if (e.campo.length > CAMPO_MAX) { campoCheio = true; break; }
        M.responder(e, M.responderCom(e, agentes, e.perg)); nota();
      }
    } finally { M.ouvir(e, null); }
    if (s.rodada === 3 || s.rodada === 5) for (let j = 0; j < n; j++) st[j][s.rodada === 3 ? 'terrT3' : 'terrT5'] = terr(j);
    if (campoCheio) { venc = donoDoCampo(e); fimTipo = 'campo'; }
    else { const v = vencedorDe(e); venc = v.venc; if (v.tempo) fimTipo = 'tempo'; }
    const ordem: number[] = []; for (let i = 0; i < n; i++) ordem.push((e.turno.primeiro + i) % n);
    return { venc, fim: fimTipo, turno: s.rodada, ordem, motor: 'novo',
      P: e.jogs.map((J: any, j: number) => ({ vivo: !J.saiu, causa: J.saiu || null, vida: J.vida, mortoT: st[j].mortoT || undefined, quem: J.saiu && quem[j] && (J.vida <= 0 || J.zonas.grimorio.length) ? quem[j] : undefined,   // grimório vazio com vida: ninguém derrubou
        st: { ...st[j], viu: [...st[j].viu], mao: J.zonas.mao.map((id: number) => indiceDe(s, e.objs[id])).filter((i: number) => i >= 0) } })) };
  }
  const saiuT: (number | undefined)[] = e.jogs.map(() => undefined);
  const notaSaidas = () => { for (const J of e.jogs) if (J.saiu && saiuT[J.i] === undefined) saiuT[J.i] = s.rodada; };
  function rodar() {
    if (cfg.leve) return rodarLeve();
    let cheioVivo = false;
    M.ouvir(e, narrador.ouvinte);
    try {
      if (!comecou) { comecou = true; narrador.foto(-1); M.avancar(e); narrador.despeja(); }
      while (e.perg && !e.fim) {
        narrador.despeja(); notaSaidas();
        if (s.rodada > TMAX) break;
        // 16/12 ("quando perco a partida some sem tela"): você saiu e a mesa seguia lance a lance entre as IAs, sem nada
        // para você decidir (minutos de espera). Agora o resto corre sem narrar, só para saber quem vence (rodada.ts)
        if (humanos.length && humanos.every(j => e.jogs[j].saiu)) {
          M.ouvir(e, null); jogarAteOFim(e, (ee: any, p: any) => M.responderCom(ee, agentes, p), TMAX, s); notaSaidas(); M.ouvir(e, narrador.ouvinte); break;
        }
        if (e.campo.length > CAMPO_MAX_VIVO) { cheioVivo = true; break; }
        const p = e.perg;
        let k: number;
        const dec = M.decisor(e, p.j);   // 722: no turno controlado (Emrakul) quem responde é o controlador
        if (humanos.includes(dec)) {
          s.daVez = dec;
          const antes = perguntas.usadas();
          k = perguntas.humano(p);
          if (k === AJUSTOU) continue;   // ✎ ajuste manual: o motor já aplicou e devolveu a prioridade (ajuste.ts)
          // T09: a análise da partida clona o estado aqui (antes da resposta); n = a resposta da tela que decidiu (-1 = automática)
          if (cfg.aoHumano) cfg.aoHumano(e, p, k, perguntas.usadas() > antes ? antes : -1, { rodada: s.rodada, ultAtivo: s.ultAtivo, ultTurno: s.ultTurno });
        } else k = M.responderCom(e, agentes, p);
        M.responder(e, k);
      }
      narrador.despeja();
    } finally { M.ouvir(e, null); }
    if (cheioVivo) { venc = donoDoCampo(e); fimTipo = 'campo'; }
    else { const v = vencedorDe(e); venc = v.venc; if (v.tempo) fimTipo = 'tempo'; }
    narrador.diz(venc, 'fim', fimTipo === 'campo' ? `Campo cheio (mais de ${CAMPO_MAX_VIVO} objetos): ${nomeDoJogador(s, venc)} controla a mesa e vence` : fimTipo === 'tempo' ? `Acabou o tempo (${TMAX} rodadas): ${nomeDoJogador(s, venc)} na frente` : `${nomeDoJogador(s, venc)} vence a mesa na rodada ${s.rodada}`);
    const ordem: number[] = []; for (let i = 0; i < n; i++) ordem.push((e.turno.primeiro + i) % n);
    notaSaidas();
    const nomeCmd = (id: string) => (e.objs[+id] ? e.objs[+id].n : null);
    return { venc, fim: fimTipo, turno: s.rodada, ordem, P: e.jogs.map((J: any) => ({ vivo: !J.saiu, causa: J.saiu || null, vida: J.vida, st: {}, ...(J.saiu ? { como: comoSaiu(J, nomeCmd), saiuT: saiuT[J.i] } : {}) })), log: s.log, quadros: s.quadros, lacs, motor: 'novo', ...(hu ? { decisoes: perguntas.registro } : {}) };
  }
  return { rodar, continua: perguntas.continua, estado: () => e };   // estado: a prévia do combate (worker.ts) joga numa cópia dele
}
