// src/mesa/modelo.ts — T49 passo 4: o que a Mesa usava dos globais do motor/engine.js (norm, parseLista, modelo,
// monta), em TS. O modelo agora é só o CORPO da carta (nome, tipo, custo, P/R, cores) — quem joga é o motor novo,
// que lê o comportamento no banco próprio pelo nome. As funções (ramp, compra, remoção, limpa-mesa, contramágica)
// que o estudo de trocas usa para agrupar candidatas vêm do perfil do banco (src/analise/banco.ts), não do texto.
// Linha de carta (achar): [nome, custo, vm, tipo, P, R, texto, identidade, usd, …].
import { perfilBanco } from '../analise/banco';

export function norm(s: string): string {
  return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’`]/g, "'").replace(/\s+/g, ' ').trim();
}

export interface ItemLista { q: number; nome: string; set: string; num: string; cmd: boolean; rec?: any[] }
export function parseLista(txt: string): ItemLista[] {
  const out: ItemLista[] = []; let sec = 'main';
  for (const raw of String(txt).split(/\r?\n/)) {
    let l = raw.trim(); if (!l) continue;
    const h = l.replace(/^(\/\/|#)\s*/, '').replace(/:$/, '').replace(/\s*\(\d+\)$/, '').trim().toLowerCase();
    if (/^(commanders?|comandantes?|cmdr)$/.test(h)) { sec = 'cmd'; continue; }
    if (/^(deck|main|mainboard|lista|creatures?|criaturas?|lands?|terrenos?|artifacts?|artefatos?|enchantments?|encantamentos?|instants?|instant[aâ]neas?|sorcer(y|ies)|feiti[cç]os?|planeswalkers?|other|outros)$/.test(h)) { sec = 'main'; continue; }
    if (/^(sideboard|maybeboard|maybe|considering|side|tokens?)\b/.test(h)) { sec = 'fora'; continue; }
    if (/^(\/\/|#)/.test(l) || sec === 'fora') continue;
    let cmd = sec === 'cmd'; if (/\*cmdr\*/i.test(l)) cmd = true;
    l = l.replace(/\*[A-Za-z]+\*/g, '').replace(/\s+#.*$/, '').trim();
    const m = l.match(/^(?:(\d+)\s*x?\s+)?(.+?)(?:\s+\[([A-Za-z0-9]{2,6})(?::([\w★-]+))?\]|\s+\(([A-Za-z0-9]{2,6})\)(?:\s+([\w★-]+))?)?(?:\s+[fF])?$/);
    if (!m) continue;
    out.push({ q: +(m[1] || 1), nome: m[2].replace(/\s\/\s.*$/, '').trim(), set: (m[3] || m[5] || '').toLowerCase(), num: m[4] || m[6] || '', cmd });
  }
  return out;
}

/** corpo da carta no formato que a Mesa e a reserva do motor novo (arena-nova reservaDe) leem */
export function modelo(r: any[]): any {
  const nome = String(r[0]), tl = String(r[3] || ''), txt = String(r[6] || '');
  const m: any = { nome, frente: nome.split(' // ')[0], tl, txt, cmc: r[2] || 0, usd: r[8], custoTxt: r[1], ci: r[7] || '' };
  m.land = /\bLand\b/.test(tl.split(' // ')[0]);
  if (m.land) { m.cor = /any color/i.test(txt) ? 'WUBRG' : m.ci; return m; }   // só a reserva usa (carta fora do banco)
  m.cri = /\bCreature\b/.test(tl);
  m.p = m.cri ? (parseInt(r[4], 10) || 0) : 0;
  m.t = m.cri ? (parseInt(r[5], 10) || 1) : 0;
  const pb = perfilBanco(nome);
  if (pb) {
    if (pb.f.has('ramp')) m.ramp = 1;
    if (pb.f.has('draw')) m.dr = 1;
    if (pb.f.has('removal')) m.rem = 1;
    if (pb.f.has('wipe')) m.wip = 1;
    if (pb.f.has('counter')) m.pr = { ctr: 1 };
  }
  return m;
}

/** candidatas de troca de sempre (as que entram se couberem na identidade de cor) */
export const STAPLES = ['Sol Ring', 'Arcane Signet', 'Fellwar Stone', 'Mind Stone', 'Thought Vessel',
  'Talisman of Conviction', 'Talisman of Impulse', 'Talisman of Unity', 'Talisman of Progress', 'Talisman of Dominance', 'Talisman of Indulgence', 'Talisman of Creativity', 'Talisman of Curiosity', 'Talisman of Hierarchy', 'Talisman of Resilience',
  'Boros Signet', 'Gruul Signet', 'Selesnya Signet', 'Orzhov Signet', 'Azorius Signet', 'Dimir Signet', 'Golgari Signet', 'Izzet Signet', 'Rakdos Signet', 'Simic Signet',
  'Cultivate', "Kodama's Reach", 'Farseek', "Nature's Lore", 'Three Visits', 'Rampant Growth', 'Birds of Paradise', 'Llanowar Elves', 'Chromatic Lantern', 'Smothering Tithe',
  'Swords to Plowshares', 'Path to Exile', 'Generous Gift', 'Beast Within', 'Chaos Warp', 'Anguished Unmaking', 'Despark', "Assassin's Trophy", 'Pongify', 'Rapid Hybridization', 'Infernal Grasp', 'Go for the Throat', 'Feed the Swarm', 'Abrade', "Nature's Claim", 'Vindicate', 'Putrefy', 'Mortify',
  'Counterspell', 'Arcane Denial', 'Swan Song', 'Negate', "An Offer You Can't Refuse", 'Fierce Guardianship', 'Deflecting Swat',
  'Blasphemous Act', 'Farewell', 'Austere Command', 'Vanquish the Horde', 'Toxic Deluge', 'Damnation', 'Wrath of God', 'Hour of Revelation', 'Organic Extinction',
  "Teferi's Protection", 'Heroic Intervention', 'Flawless Maneuver', 'Boros Charm', 'Lightning Greaves', 'Swiftfoot Boots', 'Unbreakable Formation', "Faith's Reward", "Akroma's Will", "Tamiyo's Safekeeping", 'Darksteel Forge',
  'Skullclamp', 'Harmonize', 'Rhystic Study', 'Mystic Remora', 'Phyrexian Arena', 'Esper Sentinel', 'Guardian Project', 'Beast Whisperer', 'Return of the Wildspeaker', "Night's Whisper", 'Fact or Fiction', 'Mazemind Tome',
  'Demonic Tutor', 'Vampiric Tutor', 'Enlightened Tutor', 'Worldly Tutor', 'Fabricate', 'Whir of Invention', 'Idyllic Tutor', 'Gamble', "Eladamri's Call",
  'Unwinding Clock', 'Leonin Abunas', 'Cryptothrall', 'Wake the Past', 'Brilliant Restoration', 'Hangarback Walker', 'Platinum Angel', 'Dispatch', 'Knockout Maneuver', "Esika's Chariot"];

/** monta o deck no formato da Mesa: {M, base, cmd, falta, lin, leg, vazio, cand} (mesmo do motor/engine.js) */
export function monta(itens: ItemLista[], achar: (n: string) => any[] | null, cmdEsc?: string | null) {
  const M: any[] = [], idx = new Map<string, number>(), base: number[] = [], falta: ItemLista[] = [], lin: any[] = []; let cmd: { i: number } | null = null, cmd2: { i: number } | null = null;   // cmd2: parceiro/antecedente (marcado como comandante na lista)
  const add = (rec: any[]) => { if (idx.has(rec[0])) return idx.get(rec[0])!; M.push(modelo(rec)); idx.set(rec[0], M.length - 1); return M.length - 1; };
  const leg: string[] = [];
  for (const it of itens) {
    const rec = achar(it.nome); if (!rec) { falta.push(it); continue; }
    if (/\bLegendary\b/.test(rec[3] || '') && /\bCreature\b/.test(rec[3] || '')) leg.push(rec[0]);
    it.rec = rec;
  }
  let alvo = cmdEsc || null;
  if (!alvo) { const c = itens.find(i => i.cmd && i.rec); if (c) alvo = c.rec![0]; }
  if (!alvo && leg.length) {
    /* sem marcação: a lendária cuja identidade de cor cobre mais cartas da lista */
    const cs = itens.filter(i => i.rec).map(i => i.rec![7] || ''); let melhor = -1;
    for (const n of new Set(leg)) {
      const r = itens.find(i => i.rec && i.rec[0] === n)!.rec!, ci = r[7] || '';
      const ok = cs.filter((x: string) => [...x].every(l => ci.includes(l))).length + ci.length * .01;
      if (ok > melhor) { melhor = ok; alvo = n; }
    }
  }
  for (const it of itens) {
    if (!it.rec) continue;
    let q = it.q;
    if (!cmd && it.rec[0] === alvo) { const i = add(it.rec); cmd = { i }; lin.push({ i, q: 1, cmd: true }); q--; if (q <= 0) continue; }
    else if (!cmd2 && it.cmd && it.rec[0] !== alvo) { const i = add(it.rec); cmd2 = { i }; lin.push({ i, q: 1, cmd: true }); q--; if (q <= 0) continue; }
    const i = add(it.rec); lin.push({ i, q });
    for (let j = 0; j < q; j++) base.push(i);
  }
  if (!cmd && alvo) { const rec = achar(alvo); if (rec) { const i = add(rec); cmd = { i }; lin.unshift({ i, q: 1, cmd: true }); } }
  for (const f of falta) for (let j = 0; j < f.q; j++) { const i = add([f.nome + ' (não achada)', '', 0, 'Instant', '', '', '', '', null, false]); base.push(i); }
  /* carta vazia (para medir quanto cada carta vale) e candidatas de troca */
  const vazio = add(['(carta vazia)', '', 0, 'Instant', '', '', '', '', null, false]);
  const ci = cmd ? (M[cmd.i].ci || '') + (cmd2 ? M[cmd2.i].ci || '' : '') : 'WUBRG', naLista = new Set(base.map(i => M[i].nome));
  const cand: number[] = [];
  for (const n of STAPLES) {
    if (naLista.has(n)) continue; const rec = achar(n); if (!rec || naLista.has(rec[0])) continue;
    if (![...(rec[7] || '')].every(l => ci.includes(l))) continue; cand.push(add(rec));
  }
  return { M, base, cmd, cmd2, falta, lin, leg: [...new Set(leg)], vazio, cand } as any;
}
