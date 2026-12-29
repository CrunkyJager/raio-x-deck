// src/motor/talvez.ts — quem responde o "pode" (talvez) de um efeito (CR 608.2d: quem a frase diz que pode).
// Saiu de efeitos.ts em 10/12/2026 (Path to Exile/Erode: "its controller may search").
import { M, type Ctx, type Efeito, type Estado } from './nucleo';
import { jogsDe, objsDe } from './efeitos';

// "pode" (talvez): quem decide é o jogador do quem quando ele é um só ("its controller may search", Path to Exile; "target
// opponent may draw", Phelddagrif); decide 'voce': "you may have target opponent lose 1 life" (Disciple of the Vault)
const QUEM_DECIDE = new Set(['controlador', 'alvoJogador', 'dono', 'controladorDoAlvo', 'doEvento']);   // doEvento: Curse of Chaos
M.quemDecide = (e: Estado, f: Efeito, ctx: Ctx): number => {
  if (f.quem === 'cadaAtual') return ctx.cadaAtual;
  if (f.decide === 'ativo') return e.turno.ativo;   // "the player whose turn it is may" (Obeka)
  if (f.decide === 'alvoJogador') {   // "target opponent may have you draw three cards" (Combustible Gearhulk): o alvo decide
    const js = jogsDe(e, { ...f, quem: 'alvoJogador' }, ctx);
    return js.length === 1 ? js[0] : ctx.voce;
  }
  if (f.decide === 'controladorDoAlvo') {   // "that creature's controller may have this artifact deal 1 damage to it" (Requiem Monolith)
    const os = objsDe(e, { op: f.op, em: { alvo: 0 } } as Efeito, ctx); return os.length ? os[0].ctrl : ctx.voce;
  }
  // quem {alvo: N} = o jogador alvo N ("that player may search", Settle the Wreckage): decide como o alvoJogador (608.2d)
  const ehJogAlvo = !!f.quem && typeof f.quem === 'object' && typeof f.quem.alvo === 'number' && Object.keys(f.quem).length === 1;
  if (f.decide === 'voce' || !(ehJogAlvo || QUEM_DECIDE.has(f.quem))) return ctx.voce;
  const js = jogsDe(e, f, ctx); return js.length === 1 ? js[0] : ctx.voce;
}
