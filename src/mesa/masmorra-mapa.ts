// src/mesa/masmorra-mapa.ts — Felipe 10/12: a masmorra aparece grande na Mesa, com a ficha de cada jogador na sala
// em que está e as setas/salas possíveis para clicar. Aqui ficam a imagem de cada masmorra (Scryfall, 672×936) e,
// medidos na imagem, o retângulo de cada sala e a porta (o triângulo) entre duas salas ligadas. A ordem das salas é a
// do motor (src/motor/masmorras.ts); o caminho da animação vai do meio da sala à porta e da porta ao meio da outra,
// então nunca atravessa uma parede desenhada.
export const LARG = 672, ALT = 936;
type Ret = [number, number, number, number];
interface Mapa { img: string; salas: Ret[]; portas: Record<string, [number, number]> }

export const MAPAS: Record<string, Mapa> = {
  'Lost Mine of Phandelver': {
    img: 'https://cards.scryfall.io/large/front/5/9/59b11ff8-f118-4978-87dd-509dc0c8c932.jpg',
    salas: [[60, 135, 615, 270], [60, 285, 330, 450], [345, 285, 615, 450], [60, 465, 225, 670], [240, 465, 440, 670], [455, 465, 615, 670], [60, 685, 615, 820]],
    portas: { '0-1': [195, 278], '0-2': [482, 278], '1-3': [140, 458], '1-4': [283, 458], '2-4': [390, 458], '2-5': [533, 458], '3-6': [140, 678], '4-6': [336, 678], '5-6': [533, 678] },
  },
  'Dungeon of the Mad Mage': {
    img: 'https://cards.scryfall.io/large/front/6/f/6f509dbe-6ec7-4438-ab36-e20be46c9922.jpg',
    salas: [[60, 140, 612, 200], [60, 212, 612, 270], [60, 282, 322, 415], [340, 282, 612, 415], [60, 430, 612, 490], [60, 505, 325, 632], [340, 505, 612, 632], [60, 645, 612, 705], [60, 718, 612, 815]],
    portas: { '0-1': [337, 205], '1-2': [155, 275], '1-3': [480, 275], '2-4': [265, 422], '3-4': [480, 422], '4-5': [157, 497], '4-6': [515, 497], '5-7': [265, 638], '6-7': [445, 638], '7-8': [337, 711] },
  },
  'Tomb of Annihilation': {
    img: 'https://cards.scryfall.io/large/front/7/0/70b284bd-7a8f-4b60-8238-f746bdc5b236.jpg',
    salas: [[60, 138, 612, 270], [60, 288, 325, 450], [60, 465, 325, 632], [340, 288, 612, 632], [60, 650, 612, 815]],
    portas: { '0-1': [193, 278], '0-3': [480, 278], '1-2': [195, 458], '2-4': [195, 641], '3-4': [480, 641] },
  },
  'Undercity': {
    img: 'https://cards.scryfall.io/large/front/2/c/2c65185b-6cf0-451d-985e-56aa45d9a57d.jpg',
    salas: [[60, 185, 612, 282], [60, 298, 330, 385], [345, 298, 612, 385], [60, 405, 262, 535], [280, 400, 395, 535], [415, 405, 612, 535], [60, 550, 330, 672], [345, 550, 612, 672], [60, 690, 612, 840]],
    portas: { '0-1': [196, 290], '0-2': [482, 290], '1-3': [158, 395], '1-4': [297, 395], '2-4': [382, 395], '2-5': [517, 395], '3-6': [158, 540], '4-6': [297, 540], '4-7': [382, 540], '5-7': [517, 540], '6-8': [196, 682], '7-8': [482, 682] },
  },
};

/** cores das fichas: quem entrou primeiro numa masmorra é azul, o 2º vermelho, depois amarelo e verde (Felipe 10/12) */
export const CORES = ['#3d8bff', '#ff4d4d', '#ffd23d', '#3dd47a'];
export const pct = (x: number, y: number) => ({ x: (x / LARG) * 100, y: (y / ALT) * 100 });
/** onde fica a ficha na sala (em % da imagem): embaixo, no meio; várias fichas lado a lado */
export function lugarFicha(nome: string, sala: number, k = 0, de = 1) {
  const r = MAPAS[nome]?.salas[sala]; if (!r) return null;
  const [x0, , x1, y1] = r, h = r[3] - r[1];
  return pct((x0 + x1) / 2 + (k - (de - 1) / 2) * 40, y1 - Math.min(26, h * 0.22));
}
/** o meio da sala (em %), para o quadrado translúcido de "pode ir aqui" */
export function retSala(nome: string, sala: number) {
  const r = MAPAS[nome]?.salas[sala]; if (!r) return null;
  return { x: (r[0] / LARG) * 100, y: (r[1] / ALT) * 100, w: ((r[2] - r[0]) / LARG) * 100, h: ((r[3] - r[1]) / ALT) * 100 };
}
/** caminho da ficha de uma sala à seguinte, passando pela porta (pontos em %) */
export function caminho(nome: string, de: number, para: number) {
  const m = MAPAS[nome]; if (!m) return [];
  const a = lugarFicha(nome, de), b = lugarFicha(nome, para), p = m.portas[de + '-' + para];
  return [a, p ? pct(p[0], p[1]) : null, b].filter(Boolean) as { x: number; y: number }[];
}
