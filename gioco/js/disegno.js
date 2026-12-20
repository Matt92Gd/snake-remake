// Disegna il campo nei due temi. Riceve la partita e non cambia mai le regole.
(() => {
  'use strict';

  const Snake = globalThis.Snake || (globalThis.Snake = {});
  const COLORI = {
    sfondo: '#101a2e',
    scacchi: '#13203a',
    corpo: '#3ddc97',
    testa: '#7cf5c0',
    occhi: '#0b1220',
    cibo: '#ff5d6c',
    foglia: '#8be04e',
    animaletto: '#ffc93c',
    zampe: '#d98e1f',
    muro: '#56699a',
    bordoMuro: '#93a7d8',
  };
  const CLASSICO = { chiaro: '#a9c04b', scuro: '#1f2a14' };
  const DURATA_EFFETTO = 450; // millisecondi

  // Forme del tema classico, in quadratini.
  const SAGOME = {
    cibo: ['.#..', '#.#.', '.#..', '....'],
    animaletto: ['#..#', '.##.', '####', '#..#'],
    muro: ['#.#.', '.#.#', '#.#.', '.#.#'],
  };

  const muri = (partita) => Snake.campi.trova(partita.campoId).muri;

  // Passo da una casella alla vicina, anche quando si attraversa il bordo.
  function passo(da, a) {
    const { lato } = Snake.campi;
    const corto = (d) => (d > 1 ? d - lato : d < -1 ? d + lato : d);
    return { x: corto(a.x - da.x), y: corto(a.y - da.y) };
  }

  function crea(tela) {
    const penna = tela.getContext('2d');
    const { lato } = Snake.campi;
    let scintille = [];
    let ultimoPasto = null;

    function adatta() {
      const punti = Math.round(tela.clientWidth * (globalThis.devicePixelRatio || 1));
      if (punti > 0 && tela.width !== punti) {
        tela.width = punti;
        tela.height = punti;
      }
    }

    function sfondo(c) {
      penna.fillStyle = COLORI.sfondo;
      penna.fillRect(0, 0, tela.width, tela.height);
      penna.fillStyle = COLORI.scacchi;
      for (let y = 0; y < lato; y += 1) {
        for (let x = y % 2; x < lato; x += 2) penna.fillRect(x * c, y * c, c, c);
      }
    }

    // Pezzo di corpo tra due caselle vicine, dalla frazione "inizio" alla frazione "fine".
    function pezzo(c, da, a, inizio, fine) {
      const d = passo(da, a);
      const arrivo = { x: da.x + d.x, y: da.y + d.y };
      const attraversa = arrivo.x !== a.x || arrivo.y !== a.y;
      // Se attraversa il bordo si disegna anche dal lato opposto.
      const copie = attraversa ? [{ x: 0, y: 0 }, { x: a.x - arrivo.x, y: a.y - arrivo.y }] : [{ x: 0, y: 0 }];
      for (const s of copie) {
        penna.beginPath();
        penna.moveTo((da.x + s.x + d.x * inizio + 0.5) * c, (da.y + s.y + d.y * inizio + 0.5) * c);
        penna.lineTo((da.x + s.x + d.x * fine + 0.5) * c, (da.y + s.y + d.y * fine + 0.5) * c);
        penna.stroke();
      }
    }

    function serpente(c, partita, codaPrecedente, t) {
      const corpo = partita.serpente;
      penna.strokeStyle = COLORI.corpo;
      penna.lineWidth = c * 0.74;
      penna.lineCap = 'round';
      for (let i = 1; i < corpo.length - 1; i += 1) pezzo(c, corpo[i + 1], corpo[i], 0, 1);
      if (codaPrecedente) pezzo(c, codaPrecedente, corpo[corpo.length - 1], t, 1);
      pezzo(c, corpo[1], corpo[0], 0, t);

      const d = passo(corpo[1], corpo[0]);
      const testa = { x: corpo[1].x + d.x * t, y: corpo[1].y + d.y * t };
      for (const sx of [0, -lato * d.x]) {
        for (const sy of [0, -lato * d.y]) occhiETesta(c, testa.x + sx, testa.y + sy, d);
      }
    }

    function tondo(x, y, raggio, colore) {
      penna.fillStyle = colore;
      penna.beginPath();
      penna.arc(x, y, raggio, 0, Math.PI * 2);
      penna.fill();
    }

    function occhiETesta(c, x, y, d) {
      const cx = (x + 0.5) * c;
      const cy = (y + 0.5) * c;
      tondo(cx, cy, c * 0.45, COLORI.testa);
      for (const l of [-1, 1]) {
        tondo(cx + (d.x * 0.14 - d.y * 0.18 * l) * c, cy + (d.y * 0.14 + d.x * 0.18 * l) * c, c * 0.08, COLORI.occhi);
      }
    }

    function cibo(c, casella) {
      const cx = (casella.x + 0.5) * c;
      const cy = (casella.y + 0.55) * c;
      tondo(cx, cy, c * 0.36, COLORI.cibo);
      penna.fillStyle = COLORI.foglia;
      penna.beginPath();
      penna.ellipse(cx + c * 0.12, cy - c * 0.4, c * 0.16, c * 0.08, -0.6, 0, Math.PI * 2);
      penna.fill();
    }

    // Insetto visto dall'alto: corpo ovale, testa e sei zampe.
    function animaletto(c, casella) {
      const cx = (casella.x + 0.5) * c;
      const cy = (casella.y + 0.5) * c;
      penna.strokeStyle = COLORI.zampe;
      penna.lineWidth = c * 0.09;
      penna.beginPath();
      for (const dy of [-0.2, 0.06, 0.32]) {
        penna.moveTo(cx - c * 0.45, cy + (dy + 0.06) * c);
        penna.lineTo(cx, cy + dy * c);
        penna.lineTo(cx + c * 0.45, cy + (dy + 0.06) * c);
      }
      penna.stroke();
      penna.fillStyle = COLORI.animaletto;
      penna.beginPath();
      penna.ellipse(cx, cy + c * 0.08, c * 0.23, c * 0.34, 0, 0, Math.PI * 2);
      penna.fill();
      tondo(cx, cy - c * 0.3, c * 0.15, COLORI.zampe);
    }

    function muro(c, casella) {
      const riga = Math.max(1, c * 0.1);
      penna.fillStyle = COLORI.muro;
      penna.fillRect(casella.x * c, casella.y * c, c, c);
      penna.strokeStyle = COLORI.bordoMuro;
      penna.lineWidth = riga;
      penna.strokeRect(casella.x * c + riga, casella.y * c + riga, c - riga * 2, c - riga * 2);
    }

    const pietanza = (c, { tipo, ...casella }) => (tipo === 'bonus' ? animaletto(c, casella) : cibo(c, casella));

    // Scintille quando la testa arriva sul cibo. Sono solo un effetto: il caso vero resta nel motore.
    function scoppia(casella, istante) {
      for (let i = 0; i < 10; i += 1) {
        const angolo = (i / 10) * Math.PI * 2;
        scintille.push({
          x: casella.x + 0.5,
          y: casella.y + 0.5,
          angolo,
          nascita: istante,
          colore: casella.tipo === 'bonus' ? COLORI.animaletto : COLORI.cibo,
        });
      }
    }

    function disegnaScintille(c, istante) {
      scintille = scintille.filter((s) => istante - s.nascita < DURATA_EFFETTO);
      for (const s of scintille) {
        const eta = (istante - s.nascita) / DURATA_EFFETTO;
        const distanza = 0.4 + eta * 1.1;
        tondo((s.x + Math.cos(s.angolo) * distanza) * c, (s.y + Math.sin(s.angolo) * distanza) * c,
          c * 0.13 * (1 - eta), s.colore);
      }
    }

    function moderno(c, { partita, codaPrecedente, t, pasto, istante, menoAnimazioni }) {
      sfondo(c);
      for (const m of muri(partita)) muro(c, m);
      if (partita.cibo) cibo(c, partita.cibo);
      if (partita.bonus) animaletto(c, partita.bonus);
      if (pasto && t < 0.5) {
        pietanza(c, pasto); // resta visibile finché la testa non ci arriva
      } else if (pasto && pasto !== ultimoPasto) {
        ultimoPasto = pasto;
        if (!menoAnimazioni) scoppia(pasto, istante);
      }
      serpente(c, partita, codaPrecedente, t);
      disegnaScintille(c, istante);
    }

    // --- Tema classico: ogni casella è fatta di 4 x 4 quadratini, accesi o spenti ---

    function quadratino(c, casella, colonna, riga) {
      const u = c / 4;
      const x = Math.round(casella.x * c + colonna * u);
      const y = Math.round(casella.y * c + riga * u);
      const largo = Math.round(casella.x * c + (colonna + 1) * u) - x;
      const alto = Math.round(casella.y * c + (riga + 1) * u) - y;
      const fuga = largo > 5 ? 1 : 0;
      penna.fillRect(x, y, largo - fuga, alto - fuga);
    }

    function sagoma(c, casella, righe) {
      righe.forEach((riga, y) => [...riga].forEach((q, x) => {
        if (q === '#') quadratino(c, casella, x, y);
      }));
    }

    function classico(c, { partita }) {
      scintille = [];
      penna.fillStyle = CLASSICO.chiaro;
      penna.fillRect(0, 0, tela.width, tela.height);
      penna.fillStyle = CLASSICO.scuro;

      partita.serpente.forEach((casella, i) => {
        for (let q = 0; q < 9; q += 1) {
          const occhio = i === 0 && q === 4;
          if (!occhio) quadratino(c, casella, q % 3, Math.floor(q / 3));
        }
        // La quarta fila unisce due caselle vicine: così le curve strette restano leggibili.
        const dopo = partita.serpente[i + 1];
        if (!dopo) return;
        const d = passo(dopo, casella);
        const prima = d.x + d.y > 0 ? dopo : casella;
        for (let q = 0; q < 3; q += 1) quadratino(c, prima, d.x ? 3 : q, d.x ? q : 3);
      });

      for (const m of muri(partita)) sagoma(c, m, SAGOME.muro);
      if (partita.cibo) sagoma(c, partita.cibo, SAGOME.cibo);
      if (partita.bonus) sagoma(c, partita.bonus, SAGOME.animaletto);
    }

    // scena.t va da 0 (mossa appena fatta) a 1 (mossa completata).
    function disegna(scena) {
      adatta();
      const c = tela.width / lato;
      if (scena.tema === 'classico') classico(c, scena);
      else moderno(c, scena);
    }

    return { disegna, contaEffetti: () => scintille.length };
  }

  // Il campo in piccolo, con il serpente alla partenza.
  function anteprima(tela, campo, tema) {
    const { x, y } = campo.partenza;
    const serpente = [0, 1, 2].map((i) => ({ x: x - i, y }));
    const partita = { campoId: campo.id, serpente, cibo: null, bonus: null };
    crea(tela).disegna({ partita, codaPrecedente: null, pasto: null, istante: 0, t: 1, tema, menoAnimazioni: true });
  }

  Snake.disegno = { crea, anteprima };
})();
