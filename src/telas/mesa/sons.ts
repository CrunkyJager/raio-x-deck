// src/telas/mesa/sons.ts — sons curtos da Mesa (Felipe 10/12 17h40), gerados por código com a Web Audio API:
// nenhum arquivo de terceiros (licença). Volume baixo; o mudo fica salvo no navegador; o som só começa depois do
// 1º clique na página (regra dos navegadores: áudio só depois de um gesto do usuário).

export type Som = 'conjurar' | 'resolver' | 'dano' | 'vida' | 'compra' | 'ataque' | 'vez' | 'masmorra' | 'vitoria' | 'derrota' | 'morte' | 'terreno';

const CHAVE_MUDO = 'raiox-mesa-mudo';
const VOLUME = 0.07;

let contexto: AudioContext | null = null;
let liberado = false;
let mudo = lerMudo();

function lerMudo() { try { return localStorage.getItem(CHAVE_MUDO) === '1'; } catch { return false; } }
export function estaMudo() { return mudo; }
export function trocarMudo() { mudo = !mudo; try { localStorage.setItem(CHAVE_MUDO, mudo ? '1' : '0'); } catch { /* sem armazenamento */ } return mudo; }

// o 1º gesto do usuário libera o áudio (pointerdown/keydown em qualquer lugar da página)
if (typeof window !== 'undefined') {
  const libera = () => { liberado = true; window.removeEventListener('pointerdown', libera, true); window.removeEventListener('keydown', libera, true); };
  window.addEventListener('pointerdown', libera, true); window.addEventListener('keydown', libera, true);
}

function ctx(): AudioContext | null {
  if (!liberado || mudo || typeof window === 'undefined') return null;
  const Ctor = (window as any).AudioContext || (window as any).webkitAudioContext; if (!Ctor) return null;
  if (!contexto) contexto = new Ctor();
  if (contexto!.state === 'suspended') contexto!.resume().catch(() => {});
  return contexto;
}

/** uma nota: frequência (Hz), começo e duração (s), forma da onda, volume relativo e deslize de altura */
function nota(c: AudioContext, f: number, ini: number, dur: number, tipo: OscillatorType = 'sine', vol = 1, ate?: number) {
  const o = c.createOscillator(), g = c.createGain(), t0 = c.currentTime + ini;
  o.type = tipo; o.frequency.setValueAtTime(f, t0); if (ate) o.frequency.exponentialRampToValueAtTime(ate, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(VOLUME * vol, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.02);
}

/** chiado curto (golpe, ataque): ruído branco filtrado */
function ruido(c: AudioContext, ini: number, dur: number, freq: number, vol = 1) {
  const n = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t0 = c.currentTime + ini;
  f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1.2; g.gain.value = VOLUME * vol * 1.6;
  s.buffer = buf; s.connect(f).connect(g).connect(c.destination); s.start(t0);
}

const DESENHO: Record<Som, (c: AudioContext) => void> = {
  conjurar: c => { nota(c, 520, 0, 0.12, 'triangle'); nota(c, 780, 0.06, 0.16, 'triangle', 0.8); },
  resolver: c => { nota(c, 660, 0, 0.1, 'sine', 0.7); nota(c, 990, 0.05, 0.14, 'sine', 0.5); },
  dano: c => { nota(c, 180, 0, 0.18, 'square', 0.5, 90); ruido(c, 0, 0.1, 900, 0.6); },
  vida: c => { nota(c, 523, 0, 0.12, 'sine', 0.7); nota(c, 659, 0.08, 0.12, 'sine', 0.7); nota(c, 784, 0.16, 0.18, 'sine', 0.7); },
  compra: c => { ruido(c, 0, 0.07, 3200, 0.5); nota(c, 880, 0.02, 0.06, 'sine', 0.4); },
  ataque: c => { ruido(c, 0, 0.16, 1400, 0.8); nota(c, 220, 0, 0.16, 'sawtooth', 0.35, 330); },
  vez: c => { nota(c, 740, 0, 0.12, 'sine', 0.8); nota(c, 988, 0.11, 0.2, 'sine', 0.8); },
  masmorra: c => { nota(c, 196, 0, 0.35, 'triangle', 0.8); nota(c, 247, 0.12, 0.35, 'triangle', 0.7); nota(c, 294, 0.24, 0.45, 'triangle', 0.7); },
  vitoria: c => { [523, 659, 784, 1047].forEach((f, i) => nota(c, f, i * 0.11, 0.3, 'triangle', 0.9)); },
  derrota: c => { [392, 330, 262].forEach((f, i) => nota(c, f, i * 0.16, 0.34, 'triangle', 0.8)); },
  morte: c => { nota(c, 300, 0, 0.3, 'sine', 0.7, 120); },
  terreno: c => { nota(c, 140, 0, 0.12, 'sine', 0.9, 110); },
};

/** toca o som do evento (nada se estiver no mudo ou antes do 1º clique) */
export function tocar(som: Som) {
  const c = ctx(); if (!c) return;
  try { DESENHO[som](c); } catch { /* som é enfeite: nunca atrapalha o jogo */ }
}

/** o som do lance do centro da Mesa (tp do registro: magia, dano, compra...) */
export function somDoLance(ev: { tp?: string; txt?: string } | null | undefined, eu?: number, k?: number): Som | null {
  if (!ev || !ev.tp) return null;
  const txt = ev.txt || '';
  switch (ev.tp) {
    case 'magia': case 'resp': return 'conjurar';
    case 'efeito': case 'habil': return /ganha \d+ de vida/.test(txt) ? 'vida' : 'resolver';
    case 'remo': case 'wipe': return 'resolver';
    case 'dano': return /ganha \d+ de vida/.test(txt) ? 'vida' : 'dano';
    case 'compra': case 'tutor': return 'compra';
    case 'ataque': return 'ataque';
    case 'morte': return 'morte';
    case 'terreno': return 'terreno';
    case 'masm': return 'masmorra';
    case 'fim': return k != null && eu != null ? (k === eu ? 'vitoria' : 'derrota') : /Você (vence|venceu|ganha|ganhou)/.test(txt) ? 'vitoria' : 'derrota';
    default: return null;
  }
}
