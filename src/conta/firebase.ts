// 09/12 (segurança): app do Firebase ÚNICO do site + App Check. A conta (nuvem.svelte.ts) e as filas abertas
// (faltas/ em src/mesa/faltas.ts, reportes/ em src/reportar.ts) usam este app, para o App Check valer nas três.
// App Check: prova ao Firestore que o pedido vem do site (reCAPTCHA v3), e não de um script com a apiKey copiada.
// Fica DESLIGADO enquanto SITE_KEY estiver vazia. Para ligar: (1) Felipe cria a chave reCAPTCHA v3 do domínio
// crunkyjager.github.io e registra o app web em Firebase > App Check; (2) colar a chave pública em SITE_KEY;
// (3) publicar e, depois de uns dias de métricas "verificadas" no console, clicar em "Aplicar" no Firestore.
export const CFG = {
  apiKey: 'AIzaSyACRqJt9UWt3bWJG7AXCV3n1X27_aVgenE',
  authDomain: 'raiox-do-deck.firebaseapp.com',
  projectId: 'raiox-do-deck',
  storageBucket: 'raiox-do-deck.firebasestorage.app',
  messagingSenderId: '308620900555',
  appId: '1:308620900555:web:1566e66c3b7fe52a18c34e',
};
export const SITE_KEY = '';   // chave PÚBLICA do reCAPTCHA v3 (vazia = App Check desligado)

let app: Promise<any> | null = null;
let ac: Promise<any> | null = null;

/** o app do Firebase (carrega o SDK só na primeira vez); liga o App Check junto se houver SITE_KEY */
export function appFirebase(): Promise<any> {
  return app ??= (async () => {
    const { initializeApp } = await import('firebase/app');
    const a = initializeApp(CFG);
    if (SITE_KEY) {
      ac = import('firebase/app-check').then(C => ({ C, ac: C.initializeAppCheck(a, { provider: new C.ReCaptchaV3Provider(SITE_KEY), isTokenAutoRefreshEnabled: true }) }));
      await ac;
    }
    return a;
  })();
}

/** cabeçalhos para a API REST do Firestore: com App Check ligado, leva o token; desligado (ou falhou), só o JSON */
export async function cabecalhos(): Promise<Record<string, string>> {
  const h: Record<string, string> = { 'Content-Type': 'application/json' };
  if (!SITE_KEY) return h;
  try {
    await appFirebase();
    const { C, ac: inst } = await ac!;
    const t = await C.getToken(inst, false);
    if (t?.token) h['X-Firebase-AppCheck'] = t.token;
  } catch (_) { /* sem token: o pedido segue; com o App Check aplicado o Firestore recusa */ }
  return h;
}
