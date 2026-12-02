/* Montar guiado, passo 1: cores e comandante. */
import { base, type Campo } from './base';
import { ordena } from './cores';
import { perfil, comandantes } from './perfil';

// ---------- passo 1: cores e comandante ----------
export let P1: { cores: string | null; modo: string; tema: string; txt: string; ord: string; pag: number } = { cores: null, modo: 'exato', tema: '', txt: '', ord: 'pop', pag: 24 };
export function listaCmds() {
  const q = base.norm(P1.txt);
  let l = comandantes();
  if (q) l = l.filter(x => x.k.includes(q) || (x.pt && x.pt.includes(q)));
  else if (P1.cores !== null) {
    const alvo: string = P1.cores;
    if (P1.modo === 'exato') l = l.filter(x => x.ci === alvo);
    else l = l.filter(x => x.ci.split('').every(c => alvo.includes(c)));
  }
  if (P1.tema) l = l.filter(x => { const p = perfil(x.n); return P1.tema === 'tribo' ? !!p.tribo : p.temas.includes(P1.tema); });
  l = l.slice().sort(P1.ord === 'preco' ? (a, b) => a.usd - b.usd || a.r - b.r : (a, b) => a.r - b.r);
  return l;
}

// ações do passo 1 (antes: liga())
export const acoesPasso1 = {
  c1(x: string) { if (x === 'C') { P1.cores = ''; P1.modo = 'exato'; } else { const b0 = P1.cores || ''; P1.cores = ordena(b0.includes(x) ? b0.replace(x, '') : b0 + x) || null; } P1.txt = ''; P1.pag = 24; base.desenha(); },
  modo(v: string) { P1.modo = v; P1.pag = 24; base.desenha(); },
  tema(v: string) { P1.tema = v; P1.pag = 24; base.desenha(); },
  ord(v: string) { P1.ord = v; base.desenha(); },
  q1(v: string) { P1.txt = v; P1.pag = 24; base.adiar(() => { base.desenha(); const e = base.$<Campo>('#g-q1'); if (e) { e.focus(); e.setSelectionRange(e.value.length, e.value.length); } }, 220); },
  mais1() { P1.pag += 24; base.atualiza(); },
};
