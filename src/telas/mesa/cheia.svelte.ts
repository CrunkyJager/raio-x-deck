// T53: Mesa ao vivo em tela cheia (Felipe 01/12: "os botões ficam se movendo… no momento que a partida começa ele entra
// em tela cheia e trava na posição a tela"). TC.on liga a camada fixa que cobre o site (Jogar.svelte, classe .cheia);
// entra() também pede a tela cheia do navegador (só funciona dentro de um clique). Sair volta a mesa para dentro da página.
export const TC = $state({ on: true, reg: false });
export function entra() {
  TC.on = true;
  try { const d = document.documentElement; if (!document.fullscreenElement && d.requestFullscreen) d.requestFullscreen().catch(() => {}); } catch (_) { /* navegador sem tela cheia: a camada fixa basta */ }
}
export function sai() {
  TC.on = false;
  try { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } catch (_) { /* nada */ }
}
