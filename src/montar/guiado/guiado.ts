/* Montar guiado (construção guiada): 1 cores e comandante → 2 a ideia → 3 montar junto → 4 ajuste fino.
   T63: era o bloco G do montar.ts (um IIFE de ~400 linhas); agora um módulo por passo, e este junta o objeto G que a
   tela (src/telas/montar) lê pelo contexto 'mt'. O que vem do montar.ts chega pelo base.ts (o montar.ts liga). */
import { base, raioX } from './base';
import { ORDEM, ordena, nomeCores, pipsHTML, temaNome } from './cores';
import { perfil } from './perfil';
import { P1, listaCmds, acoesPasso1 } from './passo1';
import { CONC, BR_TX, triboDeck, temasIdeia, salvaConceito, acoesPasso2 } from './passo2';
import { P3, estado, sugestoes, porque, junto, acoesPasso3 } from './passo3';

// ---------- trilho dos passos ----------
const PASSOS = <[number, string, string][]>[[1, 'Cores e comandante', 'palette'], [2, 'A ideia', 'lightbulb'], [3, 'Montar junto', 'handshake'], [4, 'Ajuste fino', 'tune']];

// ---------- imagens (fila do analise.js; a mesma carta não espera de novo) ----------
const JA = new Map();
function imagens(root: ParentNode) {
  base.$$('[data-img]', root).forEach(el => {
    const n = el.dataset.img;
    const pinta = (src: string | null) => { if (el.dataset.img === n) el.innerHTML = src ? `<img src="${src}" alt="${base.esc(n)}" loading="lazy">` : '<span class="note">sem imagem</span>'; };
    if (JA.has(n)) { pinta(JA.get(n)); return; }
    raioX.imgFor(n!).then(src => { JA.set(n, src); pinta(src); });
  });
}

// ações dos passos 1 a 3 (antes: liga()); cada passo traz as suas
const acoes = {
  passo(n: number) { const d = base.deck(); if (n > 1 && !d.cmds.length) return; if (d.passo === 2) salvaConceito(); d.passo = n; P3.slot = ''; P3.pag = 6; base.toque(); base.desenha(); base.rolaPara('.g-passos', 80); },
  ...acoesPasso1, ...acoesPasso2, ...acoesPasso3,
};
const P = () => ({ P1, P3 });
export const guiado = { acoes, P, listaCmds, perfil, temaNome, nomeCores, pipsHTML, ordena, ORDEM, temasIdeia, triboDeck, CONC, BR_TX, junto, PASSOS, imagens, estado, sugestoes, porque, salvaConceito };
