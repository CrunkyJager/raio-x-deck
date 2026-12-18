// src/mesa/worker.ts — T22 (beta): Worker do motor novo para a Mesa ao vivo. Fala a mesma mensagem do
// motor/worker.js (motor/mesa.js): {id, tipo, Dv, Ops, seed, T, vida, nomes[, esc, desde]} → {id, r} ou {id, erro}.
// 'partida' = uma partida inteira; 'jogar' = você joga: devolve {perg} (a próxima decisão) ou {fim} (a partida).
// A sessão do 'jogar' fica viva aqui: a resposta nova continua de onde parou; desfazer (lista menor ou diferente)
// refaz do zero com a mesma semente. T49 passo 4: também a Mesa simulada (torneio, estudo, trocas, variantes; src/mesa/simulada.ts),
// com mensagens de progresso {id, prog: {fase, p}} como no motor/mesa.js.
// T09 pedaço 4: 'analisar' = a análise da partida (src/mesa/analise-partida.ts), mesma mensagem do 'jogar' + {N, H, maxOps};
// T64: a primeira mensagem é {tipo: 'banco', db} (o banco de cartas não vai no bundle do Worker; ver vite.config.ts).
// progresso ('refazer', 0) e ('analise', 0..1), com {decisao} quando uma fica pronta. Pesada (segundos por decisão): parar = terminar o Worker.
import { rodarArena, novaSessao } from './arena';
import { torneio, resumoArena, estudo, testaTrocas, variantes } from './simulada';
import { analisarParaTela } from './analise-partida';
import { definirBanco } from '../dados/cartas';
import { preverCombate } from './previa-combate';

let SESS: { chave: string; s: ReturnType<typeof novaSessao> } | null = null;
const cfgDe = (d: any) => ({ log: true, T: d.T || 20, vida: d.vida, nomes: d.nomes, ...(d.agentes ? { agentes: d.agentes } : {}) });

function jogar(d: any) {
  const chave = JSON.stringify([d.seed, d.T, d.vida, d.nomes, d.ks || null, d.agentes || null, d.Dv.base, d.Dv.M.map((m: any) => m.nome), d.Ops.map((o: any) => [o.base, o.M.map((m: any) => m.nome)])]);
  if (!SESS || SESS.chave !== chave || !SESS.s.continua(d.esc || [], d.desde || 0))
    SESS = { chave, s: novaSessao([d.Dv, ...d.Ops], d.seed, { ...cfgDe(d), humano: { k: 0, ...(d.ks ? { ks: d.ks } : {}), esc: d.esc || [], desde: d.desde || 0, pagaAMao: !!d.pagaAMao, espera: !!d.espera } }) };
  try { const fim = SESS.s.rodar(); SESS = null; return { fim }; }
  catch (x: any) { if (!x.raioxPergunta) { SESS = null; throw x; } return { perg: x.raioxPergunta }; }
}

self.onmessage = (ev: MessageEvent) => {
  const d = ev.data, id = d.id;
  if (d.tipo === 'banco') { definirBanco(d.db); return; }   // T64: a página manda o banco logo depois de criar o Worker
  const pg = (fase: string, p: number, decisao?: any) => (self as any).postMessage({ id, prog: decisao ? { fase, p, decisao } : { fase, p } });
  try {
    let r;
    if (d.tipo === 'torneio') r = resumoArena(d.Dv, d.Ops, torneio(d.Dv, d.Ops, d.N, d.seed, pg, d.nOp));
    else if (d.tipo === 'estudo') r = estudo(d.Dv, d.Ops, d.mesas, d.N, d.seed, pg, d.nOp, d.cfg);
    else if (d.tipo === 'trocas') r = testaTrocas(d.Dv, d.Ops, d.pares, d.N, d.seed, pg, d.nOp, undefined, !!d.soTodas);
    else if (d.tipo === 'variantes') r = variantes(d.Dv, d.Ops, d.bases, d.N, d.seed, pg, d.nOp);
    else if (d.tipo === 'partida') r = rodarArena([d.Dv, ...d.Ops], d.seed, cfgDe(d));
    else if (d.tipo === 'jogar') r = jogar(d);
    else if (d.tipo === 'previa') { const e: any = SESS ? SESS.s.estado() : null; r = e && e.perg && e.perg.tipo === 'atacar' ? preverCombate(e, { plano: { alvo: d.alvo, at: d.at || [] } }) : null; }   // prévia do ataque: cópia do estado da pergunta que está na tela
    else if (d.tipo === 'analisar') r = analisarParaTela(d, pg);
    else throw new Error('motor: pedido desconhecido (' + d.tipo + ')');
    (self as any).postMessage({ id, r });
  } catch (x: any) { (self as any).postMessage({ id, erro: String(x) + ' ' + (x && x.stack || '') }); }
};
