// ---------- Ting dere kan endre ----------
const VIDEO = "RV-bU6Vuw_g";
const START_VED = 5;               // hvor i videoen den starter, i sekunder
const SEKUNDER_FOR_VIRUS = 15;     // hvor lenge videoen spiller før viruset kommer
const FRA = "dine sønner";
const POPUPER = [
  { tittel: "ADVARSEL", tekst: "1 stiv nakke funnet", knapper: ["Fjern nakken", "Behold"] },
  { tittel: "Nakke.exe", tekst: "Nakken din er utdatert", knapper: ["Oppdater"] },
  { tittel: "Rask undersøkelse", tekst: "Har du vondt i nakken?", knapper: ["Ja", "Også ja"] },
  { tittel: "Systemfeil", tekst: "For lite massasje", knapper: ["OK"] },
  { tittel: "ADVARSEL", tekst: "Skuldrene er også smittet", knapper: ["Å nei"] },
  { tittel: "Lav energi", tekst: "Mamma har 4 % igjen", knapper: ["Lad opp"] },
  { tittel: "Nakke.exe", tekst: "Nakken svarer ikke", knapper: ["Vent", "Vent mer"] },
  { tittel: "ADVARSEL", tekst: "Viruset har sett juletreet", knapper: ["OK"] }
];
// Det viruset smitter, i rekkefølge, og det TV-en sier da.
const SMITTE = [
  ["tre", "Juletreet er smittet"],
  ["lampe", "Lampa er smittet"],
  ["tegning", "Tegningen også"],
  ["bilde", "Familiebildet er smittet"],
  ["rom", "Nå er hele stua skjev"]
];
// Det viruset sier mens det blir massert, fra start til slutt.
const MASSASJE = ["Au! Ikke rør! Eller jo.", "Litt til venstre.", "Det andre venstre.", "Åååh, der ja.", "Dette skulle du også hatt."];
const TAKK = "Takk, mamma. Jeg var bare stiv i nakken.";
// -----------------------------------------

const $ = id => document.getElementById(id);
const pause = s => new Promise(r => setTimeout(r, s * 1000));
const YT = "https://www.youtube-nocookie.com";
const ventetid = new URLSearchParams(location.search).has("rask") ? 2 : SEKUNDER_FOR_VIRUS;
let frame, timer, reserve, lytt, kontakt = false, startet = false, nakke = 5, lyd, musikk;

$("fra").textContent = FRA + ".";

// Hvis 3D ikke virker på maskinen, vises det samme uten rommet rundt.
let stue = null;
try {
  const { lagStue } = await import("./stue.js?v=3");
  stue = lagStue($("stue"), $("skjerm"), $("boble"));
} catch (e) { console.warn("Ingen 3D:", e); document.body.classList.add("flat"); }
if (stue) await stue.klar;

function tv(tittel, tekst, pst, ond) {
  $("melding").textContent = `${tittel}. ${tekst}`;
  if (stue) return stue.tv(tittel, tekst, pst, ond);
  $("skjerm").hidden = false; $("flattekst").hidden = false; $("flattekst").textContent = `${tittel} ${tekst}`;
}

function si(tekst) { $("boble").hidden = !tekst; $("boble").textContent = tekst || ""; }

// ---- Videoen ----
const tilVideo = msg => frame && frame.contentWindow && frame.contentWindow.postMessage(JSON.stringify(msg), YT);

$("spill").onclick = () => {
  try { lyd = new (window.AudioContext || window.webkitAudioContext)(); lyd.resume(); } catch {}
  $("start").hidden = true;
  if (stue) { stue.lampe(true); stue.stemning("film"); stue.flytt("tv", 2.4); }
  frame = document.createElement("iframe");
  frame.allow = "autoplay; encrypted-media";
  frame.referrerPolicy = "strict-origin-when-cross-origin";
  frame.title = "Video av hodemassasje";
  frame.src = `${YT}/embed/${VIDEO}?autoplay=1&start=${START_VED}&playsinline=1&controls=0&rel=0&fs=0&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;
  frame.onload = () => { lytt = setInterval(() => tilVideo({ event: "listening", id: 1 }), 300); };
  $("skjerm").append(frame);
  reserve = setTimeout(virus, (ventetid + 20) * 1000);   // hvis videoen aldri starter
};

// Ventetiden starter først når selve videoen spiller, ikke under reklamen.
addEventListener("message", e => {
  if (!frame || e.origin !== YT || e.source !== frame.contentWindow) return;
  clearInterval(lytt);
  if (!kontakt) { kontakt = true; clearTimeout(reserve); reserve = setTimeout(virus, (ventetid + 75) * 1000); }
  let d; try { d = JSON.parse(e.data); } catch { return; }
  const status = d.event === "onStateChange" ? d.info : d.info && d.info.playerState;
  if (status === 1 && !timer) { clearTimeout(reserve); timer = setTimeout(virus, ventetid * 1000); }
});

// ---- Viruset ----
async function virus() {
  if (startet) return; startet = true;
  clearTimeout(reserve); clearTimeout(timer); clearInterval(lytt);
  frame && frame.remove(); frame = null;
  if (stue) { $("skjerm").hidden = true; stue.stoy(); stue.stemning("virus"); }
  stoylyd();
  await pause(1.1);
  tv("ADVARSEL!", "Stua di er smittet av STIV_NAKKE.EXE", null, true);
  tone([[392, 0], [262, .22], [185, .44]], "square", .05, .2);
  await pause(1.4);
  if (stue) {
    stue.flytt("rom", 1.8);
    await pause(1.3);
    sprett(); await stue.virusInn(); knekk();
    si("Au, nakken."); await pause(1.7); si();
    for (const [i, [del, tekst]] of SMITTE.entries()) {
      tv(tekst, "STIV_NAKKE.EXE sprer seg", Math.round((i + 1) / SMITTE.length * 100), true); stue.stivn(del); knekk();
      await pause(1.15);
    }
    await pause(.5);
    stue.virusUt(POPUPER);
    POPUPER.forEach((_, i) => setTimeout(() => tone([[620 + i * 45, 0]], "square", .035, .09), i * 330));
    await pause(POPUPER.length * .33 + 1.5);
  }
  $("viruslag").hidden = false;
  tone([[880, 0], [660, .14]], "square", .045, .13);
  $("virustittel").focus({ preventScroll: true });
}

const lukkSvar = ["Nei", "Nei!", "Mamma, da"];
let forsok = 0;
$("lukk").onclick = () => { const t = lukkSvar[Math.min(forsok++, 2)]; $("lukk").textContent = t; $("lukk").style.width = "auto"; $("lukk").setAttribute("aria-label", t); tone([[220, 0]], "square", .04, .12); };
$("nakke").oninput = e => { $("nakketall").textContent = e.target.value; };
document.querySelectorAll("[name=barn]").forEach(r => r.onchange = () => {
  $("svar").textContent = { a: "Notert. Den yngste får beskjed.", b: "Notert. Den eldste får beskjed.", c: "Det er det alle sier." }[r.value];
});
// «Behold viruset» ombestemmer seg.
$("behold").onclick = e => {
  if (e.target.type === "submit") return;
  e.preventDefault(); e.target.textContent = "Ok da, fjern det";
  setTimeout(() => { e.target.type = "submit"; });
};

$("skjema").onsubmit = async e => {
  e.preventDefault();
  nakke = Number($("nakke").value);
  const sko = $("sko").value.trim();
  const steg = ["Kontrollerer skostørrelsen", `Størrelse ${sko}? Imponerende`, "Spør favorittbarnet om lov", "Leter etter knuter", "Fant 14 knuter og et kakesmuldr"];
  $("viruslag").hidden = true; $("skjema").reset();
  const antall = POPUPER.length;
  tv("Fjerner viruset …", steg[0], 5, true);
  await pause(1.2);
  for (let i = 1; i <= antall; i++) {
    stue && stue.fjernPopup();
    tone([[700 - i * 40, 0]], "triangle", .09, .1);
    tv("Fjerner viruset …", steg[Math.min(steg.length - 1, Math.floor(i / antall * steg.length))], Math.round(i / antall * 99), true);
    await pause(.75);
  }
  await pause(1);
  tv("Stopp!", "Viruset har stiv nakke og må masseres", 99, true);
  tone([[262, 0], [196, .25]], "square", .045, .22);
  await pause(2.8);
  await masser();
  stue && stue.tilPakken().then(knekk);
  if (stue) { sprett(); stue.flytt("rom", 1.6); }
  tv("Du vant trekningen!", "Pakken på gulvet er din", null, false);
  tone([[523, 0], [659, .13], [784, .26], [1047, .39]], "triangle", .12, .3);
  await pause(2.8);
  if (stue) { stue.flytt("pakke", 2); stue.rist(aapne); await pause(1.6); }
  if (!aapnet) { $("aapne").hidden = false; $("aapne").focus({ preventScroll: true }); }
};

// ---- Massasjen: gni med finger eller mus, eller trykk på knappen ----
async function masser() {
  let andel = 0, trinn = -1, sistTid = performance.now(), px = null, py = null, note = 0, ferdig;
  const slutt = new Promise(r => { ferdig = r; });
  const oek = d => {
    andel = Math.min(1, andel + d);
    $("gnipst").textContent = `${(99 + andel).toFixed(1).replace(".", ",")} % fjernet`;
    stue && stue.masser(andel);
    const n = Math.min(MASSASJE.length - 1, Math.floor(andel * MASSASJE.length)); if (n !== trinn) { trinn = n; si(MASSASJE[n]); }
    while (andel * 20 > note) { tone([[196 * 2 ** ([0, 2, 4, 7, 9][note % 5] / 12 + Math.floor(note / 5) * .5), 0]], "sine", .09, .5); note++; }
    if (andel >= 1) ferdig();
  };
  const flytter = e => {
    const naa = performance.now();
    if (px !== null) {
      const dx = e.clientX - px, dy = e.clientY - py;
      stue && stue.gni(dx, dy);
      oek(Math.min(Math.hypot(dx, dy) / 4200, Math.min(.1, (naa - sistTid) / 1000) * .13));   // tar minst åtte sekunder
    }
    px = e.clientX; py = e.clientY; sistTid = naa;
  };
  const slipp = () => { px = null; };
  if (stue) await stue.flytt("virus", 1.8);
  if (matchMedia("(pointer: fine)").matches) $("gni").firstChild.textContent = "Gni på viruset med musa";
  $("gni").hidden = false; oek(0); $("gni").focus({ preventScroll: true });
  $("gni").onclick = () => { stue && stue.gni(andel * 20 % 2 < 1 ? 40 : -40, 20); oek(.08); };
  addEventListener("pointermove", flytter); addEventListener("pointerup", slipp); addEventListener("pointercancel", slipp);
  // Ingen skal bli sittende fast her: etter en stund går det sakte av seg selv.
  const hjelp = setTimeout(() => { hjelper = setInterval(() => oek(.01), 250); }, 20000); let hjelper;
  await slutt;
  clearTimeout(hjelp); clearInterval(hjelper);
  removeEventListener("pointermove", flytter); removeEventListener("pointerup", slipp); removeEventListener("pointercancel", slipp);
  $("gni").hidden = true;
  if (stue) { stue.stemning("gave"); stue.lue(); }
  si(TAKK); tone([[523, 0], [659, .13], [784, .26]], "triangle", .1, .35);
  await pause(3.4); si();
}

// ---- Gaven ----
let aapnet = false;
$("aapne").onclick = aapne;
async function aapne() {
  if (aapnet) return; aapnet = true;
  $("aapne").hidden = true;
  $("nakkesvar").textContent = `Du ga nakken din ${nakke} av 10 på stivhet. ` + (nakke >= 7 ? "Dette var på tide." : nakke >= 4 ? "Det skal de få gjort noe med." : "Du får massasje likevel.");
  stue && stue.aapne();
  spilledaase();
  await pause(stue ? 1.5 : .1);
  $("kortlag").hidden = false; $("korttittel").focus({ preventScroll: true });
}

// ---- Lyd ----
function tone(noter, form, styrke, lengde) {
  if (!lyd) return;
  for (const [hz, nar] of noter) {
    const o = lyd.createOscillator(), g = lyd.createGain(), t = lyd.currentTime + nar + .01;
    o.type = form; o.frequency.value = hz;
    g.gain.setValueAtTime(styrke, t); g.gain.exponentialRampToValueAtTime(.0001, t + lengde);
    o.connect(g).connect(lyd.destination); o.start(t); o.stop(t + lengde + .02);
  }
}
const sprett = () => tone([[330, 0], [440, .07], [587, .14], [784, .21]], "sine", .12, .12);
const knekk = () => tone([[98, 0], [147, .03], [82, .07]], "square", .07, .06);
function stoylyd() {
  if (!lyd) return;
  const b = lyd.createBuffer(1, lyd.sampleRate * 1.1, lyd.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const k = lyd.createBufferSource(), g = lyd.createGain(); k.buffer = b; g.gain.value = .035; k.connect(g).connect(lyd.destination); k.start();
}
// Glade jul på spilledåse.
function spilledaase() {
  if (!lyd) { $("musikk").hidden = true; return; }
  musikk = lyd.createGain(); musikk.connect(lyd.destination);
  const C = 0, D = 2, E = 4, F = 5, G = 7, A = 9, H = 11, c = 12, d = 14, e = 16, f = 17;
  const noter = [[G,1.5],[A,.5],[G,1],[E,3],[G,1.5],[A,.5],[G,1],[E,3],[d,2],[d,1],[H,3],[c,2],[c,1],[G,3],
    [A,2],[A,1],[c,1.5],[H,.5],[A,1],[G,1.5],[A,.5],[G,1],[E,3],[A,2],[A,1],[c,1.5],[H,.5],[A,1],[G,1.5],[A,.5],[G,1],[E,3],
    [d,2],[d,1],[f,1.5],[d,.5],[H,1],[c,3],[e,3],[c,1.5],[G,.5],[E,1],[G,1.5],[F,.5],[D,1],[C,5]];
  let t = lyd.currentTime + .5;
  for (const [n, slag] of noter) {
    for (const [mult, styrke] of [[1, .09], [3, .018]]) {
      const o = lyd.createOscillator(), g = lyd.createGain();
      o.type = "sine"; o.frequency.value = 523.25 * 2 ** (n / 12) * mult;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(styrke, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + 1.7);
      o.connect(g).connect(musikk); o.start(t); o.stop(t + 1.8);
    }
    t += slag * .5;
  }
  setTimeout(() => { $("musikk").hidden = true; }, (t - lyd.currentTime) * 1000);
}
$("musikk").onclick = () => { musikk && musikk.disconnect(); $("musikk").hidden = true; $("igjen").focus(); };
$("igjen").onclick = () => location.reload();

// Alt er klart: først nå vises TV-bildet med knappen.
$("skjerm").hidden = false;
$("laster").remove();
