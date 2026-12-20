const path = require('node:path');
const { _android } = require('@playwright/test');

const APP = 'app.snakeremake.prova';
const ATTIVITA = `${APP}/app.snakeremake.MainActivity`;
const APK = path.join(__dirname, '../../android/app/build/outputs/apk/debug/app-debug.apk');

// Di norma si usa solo l'emulatore. Un telefono vero si usa soltanto se richiesto con
// SNAKE_TELEFONO_VERO=1: i test azzerano i dati dell'app di prova e non toccano altro.
const TELEFONO_VERO = process.env.SNAKE_TELEFONO_VERO === '1';

async function trovaDispositivo() {
  const dispositivi = await _android.devices();
  const scelto = dispositivi.find((d) => d.serial().startsWith('emulator-') !== TELEFONO_VERO);
  if (!scelto) throw new Error(TELEFONO_VERO ? 'Collega il telefono' : 'Avvia prima un emulatore Android');
  return scelto;
}

const comando = async (dispositivo, testo) => (await dispositivo.shell(testo)).toString().trim();

// Evita di toccare altre app, per esempio se arriva una chiamata durante i test.
async function controllaInPrimoPiano(dispositivo) {
  const finestra = await comando(dispositivo, 'dumpsys window | grep mCurrentFocus');
  if (!finestra.includes(`${APP}/`)) throw new Error('Il gioco non è in primo piano: prova interrotta');
}

async function apriApp(dispositivo) {
  await comando(dispositivo, `am start -W -n ${ATTIVITA}`);
  const vista = await dispositivo.webView({ pkg: APP });
  const pagina = await vista.page();
  await pagina.waitForFunction(() => Boolean(globalThis.Snake && globalThis.Snake.app));
  return pagina;
}

const chiudiApp = (dispositivo) => comando(dispositivo, `am force-stop ${APP}`);
const leggi = (pagina) => pagina.evaluate(() => globalThis.Snake.app.leggiPartita());

module.exports = {
  APP, APK, TELEFONO_VERO, trovaDispositivo, comando, controllaInPrimoPiano, apriApp, chiudiApp, leggi,
};
