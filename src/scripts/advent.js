// Ablauf des Adventskalenders auf der Startseite (Komponente src/components/Adventskalender.astro).
// Alles bleibt im Arbeitsspeicher der Seite: nichts wird im Browser abgelegt, keine Anfrage nach außen (Test in tests/advent.test.mjs).
// Wer neu lädt, findet das heutige Türchen wieder geschlossen vor. Der Stand gilt ab dem Laden der Seite (über Mitternacht offen: alter Stand).
import { GRUESSE, HERKUNFT } from '../data/advent.js';
import { adventStand, testDatum } from '../lib/advent.js';

const root = document.querySelector('[data-advent]');

if (root) {
  const datum = testDatum(new URLSearchParams(location.search).get('advent')) || new Date();
  const stand = adventStand(datum);

  if (stand.sichtbar) {
    root.hidden = false;
    const ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const raster = root.querySelector('.advent-raster');
    const tueren = [...root.querySelectorAll('[data-tuer]')];
    const zettel = root.querySelector('[data-zettel]');
    const kopf = root.querySelector('[data-kopf]');
    const hinweis = root.querySelector('[data-hinweis]');
    const grussBereich = root.querySelector('[data-gruss-bereich]');
    const gruss = root.querySelector('[data-gruss]');
    const tagHinweis = root.querySelector('[data-tag-hinweis]');
    const herkunft = root.querySelector('[data-herkunft]');
    const herkunftAn = root.querySelector('[data-herkunft-an]');
    const status = root.querySelector('[data-status]');
    const ansage = root.querySelector('[data-ansage]');
    const formKnoepfe = [...root.querySelectorAll('[data-form]')];
    const kopieren = root.querySelector('[data-kopieren]');
    const teilen = root.querySelector('[data-teilen]');
    let form = 'du';
    let gewaehlt = null;
    let statusUhr = 0;

    function art(n) {
      if (n === stand.heute) return 'heute';
      return n <= stand.offenBis ? 'offen' : 'spaeter';
    }

    function beschrifte(t) {
      const n = Number(t.dataset.tuer);
      const label = t.querySelector('[data-label]');
      if (t.classList.contains('spaeter')) label.textContent = `Türchen ${n}, geht am ${n}. Dezember auf`;
      else if (t.classList.contains('heute')) label.textContent = `Türchen ${n}, heute, ${t.classList.contains('zu') ? 'noch zu' : 'offen'}`;
      else label.textContent = `Türchen ${n}, offen`;
    }

    tueren.forEach((t) => {
      const a = art(Number(t.dataset.tuer));
      if (a === 'offen') t.classList.replace('zu', 'offen');
      if (a === 'heute') t.classList.add('heute');
      if (a === 'spaeter') t.classList.add('spaeter');
      beschrifte(t);
    });
    // Beim Laden stehen die alten Türchen sofort offen, den Übergang gibt es erst danach (beim Klick)
    requestAnimationFrame(() => requestAnimationFrame(() => raster.classList.add('bereit')));

    function warte(titel, text) {
      zettel.className = 'zettel wartet';
      kopf.textContent = titel;
      hinweis.textContent = text;
      grussBereich.hidden = true;
    }

    function zeigeText() {
      gruss.textContent = GRUESSE[gewaehlt - 1][form];
      // Was kopiert oder geteilt wird, steht genau so auf dem Zettel: Gruß und, wenn angehakt, die Herkunftszeile
      herkunft.textContent = herkunftAn.checked ? HERKUNFT : '';
      formKnoepfe.forEach((k) => k.setAttribute('aria-pressed', String(k.dataset.form === form)));
      status.textContent = '';
    }

    function waehle(n) {
      gewaehlt = n;
      tueren.forEach((t) => t.classList.toggle('gewaehlt', Number(t.dataset.tuer) === n));
      zettel.className = 'zettel';
      kopf.textContent = n === stand.heute ? `Türchen ${n} · heute` : `Türchen ${n}`;
      hinweis.textContent = '';
      grussBereich.hidden = false;
      // Grüße mit festem Tag (Nikolaus, Heiligabend …) an anderen Tagen kennzeichnen
      const anderTag = GRUESSE[n - 1].datum && n !== stand.heute;
      tagHinweis.hidden = !anderTag;
      tagHinweis.textContent = anderTag ? `Dieser Gruß passt am ${n}. Dezember.` : '';
      zeigeText();
      ansage.textContent = `Türchen ${n}: ${gruss.textContent}`;
      // Am Handy steht der Zettel unter dem Raster: einmal hinscrollen, wenn er nicht zu sehen ist
      const r = zettel.getBoundingClientRect();
      if (r.top > window.innerHeight - 80 || r.bottom < 0) zettel.scrollIntoView({ behavior: ruhig ? 'auto' : 'smooth', block: 'nearest' });
    }

    tueren.forEach((t) => t.addEventListener('click', () => {
      const n = Number(t.dataset.tuer);
      if (t.classList.contains('spaeter')) {
        tueren.forEach((x) => x.classList.remove('gewaehlt'));
        gewaehlt = null;
        const text = `Geduld! Dieses Türchen geht erst am ${n}. Dezember auf.`;
        warte(`Türchen ${n}`, text);
        ansage.textContent = text;
        return;
      }
      if (t.classList.contains('zu')) {
        t.classList.replace('zu', 'offen');
        beschrifte(t);
      }
      waehle(n);
    }));

    // Text zum Weiterschicken: Gruß, darunter mit Leerzeile die Herkunftszeile (ohne Adresse, also keine Link-Vorschau im Messenger)
    function versandText() {
      return herkunftAn.checked ? gruss.textContent + '\n\n' + HERKUNFT : gruss.textContent;
    }

    herkunftAn.addEventListener('change', () => { if (gewaehlt) zeigeText(); });

    formKnoepfe.forEach((k) => k.addEventListener('click', () => {
      form = k.dataset.form;
      if (gewaehlt) zeigeText();
    }));

    function melde(text) {
      status.textContent = text;
      clearTimeout(statusUhr);
      statusUhr = setTimeout(() => { status.textContent = ''; }, 5000);
    }

    function kopiereAlt(text) {
      const vorher = document.activeElement;
      const feld = document.createElement('textarea');
      feld.value = text;
      feld.setAttribute('readonly', '');
      feld.style.position = 'fixed';
      feld.style.opacity = '0';
      document.body.appendChild(feld);
      feld.select();
      feld.setSelectionRange(0, text.length);
      let ok = false;
      try { ok = document.execCommand('copy'); } catch { ok = false; }
      feld.remove();
      if (vorher && typeof vorher.focus === 'function') vorher.focus();
      return ok;
    }

    kopieren.addEventListener('click', () => {
      if (!gewaehlt) return;
      const text = versandText();
      const fertig = (ok) => melde(ok ? 'Kopiert! Jetzt im Messenger einfügen.' : 'Kopieren ging nicht. Markiere den Text und kopiere ihn von Hand.');
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(() => fertig(true), () => fertig(kopiereAlt(text)));
      else fertig(kopiereAlt(text));
    });

    // Teilen öffnet das Teilen-Menü des Geräts (z. B. WhatsApp, Signal). Nur anzeigen, wo es das gibt, meist am Handy.
    if (typeof navigator.share === 'function') {
      teilen.hidden = false;
      teilen.addEventListener('click', () => {
        if (!gewaehlt) return;
        navigator.share({ text: versandText() }).catch((e) => {
          if (e && e.name !== 'AbortError') melde('Teilen ging nicht. Nimm einfach Kopieren.');
        });
      });
    }

    if (stand.heute) warte(`Türchen ${stand.heute} · heute`, 'Das heutige Türchen ist noch zu. Klick drauf und schau, was dahintersteckt.');
    else warte('Alle Türchen sind offen', 'Such dir einen Gruß aus und schick ihn weiter.');
  }
}
