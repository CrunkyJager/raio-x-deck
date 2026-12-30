// src/motor/estado.ts (T43: migrado de motor2/estado.js) — estado do jogo (serializável e clonável), zonas, objetos, filtros e condições do formato RX.
// Motor próprio do Raio-X (T14). Roda no node, na página e no Worker: tudo pendura no objeto M (src/motor/nucleo.ts).
// Regras citadas pelo número da CR (comando `regra <número>`).
import './estado/dados';
import './estado/zonas';
import './estado/jogo';
import './estado/dano-combate';
import './estado/poder-tripular';
import './estado/compras';
import './estado/habilidades';
import './estado/filtros';
import './estado/tipo-filtro';   // 'tipo' do filtro só com tipo de carta (subtipo vai em 'sub')
import './estado/base';
import './estado/virada-dita';   // virada para baixo com características ditas (Yedora, 708.2b)
import './estado/auras';
import './estado/marcadores-conta';   // marcador +X/+Y no P/R, marcadores de todo tipo, seJogar
import './estado/leituras';
import './estado/mundo';
import './estado/nome';   // "is named X" (201.2)
import './estado/barra-kw';   // "can't have or gain" (estática barraKw)
