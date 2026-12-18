// src/mesa/atalhos.ts — atalhos de teclado da Mesa (ajuda 5 do planejamento/mesa-amigos.md; como no Arena).
// A tecla só CLICA num botão que já está na tela: trava, pergunta velha e confirmação de desistir continuam valendo.
// Segurar a tecla não repete: a Mesa nunca passa a prioridade sozinha.

export type Botao = 'confirma' | 'desfaz' | 'todas' | 'fecha' | 'volta' | 'anterior' | 'proxima';
export type Tecla = Pick<KeyboardEvent, 'key' | 'repeat' | 'ctrlKey' | 'altKey' | 'metaKey' | 'shiftKey'>;
export type Onde = {
  digitando: boolean;      // foco num campo de texto ou lista
  foco: boolean;           // andando com Tab, foco num botão: Espaço/Enter são dele
  idade: number;           // ms desde que esta tela nasceu
  janela: boolean;         // janela de escolha ou de zona aberta por cima da mesa
  grade: boolean;          // janela de escolha com cartas (as setas andam nela)
};
/** tela recém-nascida: a 2ª batida de um toque duplo não pode responder a pergunta seguinte (reporte ULPY, 16/12) */
export const ESPERA = 250;

export function atalho(e: Tecla, o: Onde): Botao | null {
  if (o.digitando || e.ctrlKey || e.altKey || e.metaKey) return null;
  if (o.grade && e.key === 'ArrowLeft') return 'anterior';
  if (o.grade && e.key === 'ArrowRight') return 'proxima';
  if (e.repeat || o.idade < ESPERA) return null;
  if (e.key === ' ' || e.key === 'Enter') return o.foco ? null : 'confirma';
  if (e.key === 'Escape') return o.janela ? 'fecha' : 'volta';
  if (o.janela || e.shiftKey) return null;
  const k = e.key.toLowerCase();
  return k === 'z' ? 'desfaz' : k === 'a' ? 'todas' : null;
}

const ALVO: Record<Exclude<Botao, 'anterior' | 'proxima'>, string> = {
  confirma: '.btn.primary:not([data-alvo])', desfaz: '[data-b="desf"]', todas: '[data-b="todos"]', fecha: '.ja-x', volta: '[data-volta]',
};

/** acha o botão dentro da mesa; com dois ou mais "principais" na tela (ex.: escolha de modo) não adivinha: null */
export function botaoDo(raiz: HTMLElement, b: Botao): HTMLElement | null {
  const js = raiz.querySelectorAll<HTMLElement>('.ja-esc-fundo'), janela = js[js.length - 1];
  if (b === 'anterior' || b === 'proxima') {
    const cs = [...(janela || raiz).querySelectorAll<HTMLElement>('.ja-trilho .jgo.esc:not(:disabled)')];
    const i = cs.findIndex(x => x.classList.contains('on'));
    return cs[i < 0 ? 0 : Math.min(cs.length - 1, Math.max(0, i + (b === 'proxima' ? 1 : -1)))] || null;
  }
  const onde = janela || raiz.querySelector<HTMLElement>('.ja-centro');
  const l = onde ? [...onde.querySelectorAll<HTMLElement>(ALVO[b])].filter(x => !x.matches(':disabled') && !x.hidden) : [];
  return l.length === 1 ? l[0] : null;
}
