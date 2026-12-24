// Stua i 3D. Alt er bygget av enkle former, ingen bilder eller modeller lastes inn.
import * as T from "./three/three.module.js";

const rolig = matchMedia("(prefers-reduced-motion: reduce)").matches;
const mat = (color, ekstra = {}) => new T.MeshStandardMaterial({ color, roughness: .85, ...ekstra });
const lys = (color, styrke = 1.6) => new T.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: styrke, roughness: .5 });

export function lagStue(canvas, skjermEl) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  const scene = new T.Scene();
  scene.background = new T.Color(0x1b2c35);
  const kamera = new T.PerspectiveCamera(42, 1, .05, 60);

  // ---- Hjelpere ----
  const legg = (geo, m, x = 0, y = 0, z = 0, forelder = scene, skygge = true) => {
    const o = new T.Mesh(geo, m); o.position.set(x, y, z);
    o.castShadow = skygge; o.receiveShadow = true; forelder.add(o); return o;
  };
  const boks = (b, h, d) => new T.BoxGeometry(b, h, d);
  function rundForm(b, h, r) {
    const s = new T.Shape(), x = -b / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + b - r, y); s.quadraticCurveTo(x + b, y, x + b, y + r);
    s.lineTo(x + b, y + h - r); s.quadraticCurveTo(x + b, y + h, x + b - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
  }
  function rund(b, h, d, r = .06, k = .025) {
    const g = new T.ExtrudeGeometry(rundForm(b - 2 * k, h - 2 * k, r), { depth: d - 2 * k, bevelSize: k, bevelThickness: k, bevelSegments: 3, curveSegments: 6 });
    g.center(); return g;
  }
  function lerret(b, h, tegn) {
    const c = document.createElement("canvas"); c.width = b; c.height = h;
    const x = c.getContext("2d"); tegn(x, b, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    return { t, x, b, h };
  }

  // ---- Rommet ----
  const vegg = mat(0x4b7a8c);
  legg(new T.PlaneGeometry(16, 9), vegg, 0, 4.5, 0, scene, false);
  const golvTex = lerret(1024, 1024, (x, b, h) => {
    const toner = ["#a8744b", "#9d6b44", "#b07c52", "#a26f48"];
    for (let i = 0; i < 8; i++) {
      x.fillStyle = toner[(i * 3) % 4]; x.fillRect(i * 128, 0, 128, h);
      x.fillStyle = "#6f4729"; x.fillRect(i * 128, 0, 3, h); x.fillRect(i * 128, (i * 397) % 1024, 128, 3);
      x.strokeStyle = "rgba(90,55,30,.16)"; x.lineWidth = 2;
      for (let j = 0; j < 4; j++) { x.beginPath(); x.moveTo(i * 128 + 20 + j * 26, 0); x.bezierCurveTo(i * 128 + 30 + j * 24, 340, i * 128 + 8 + j * 28, 700, i * 128 + 20 + j * 26, 1024); x.stroke(); }
    }
  }).t;
  golvTex.wrapS = golvTex.wrapT = T.RepeatWrapping; golvTex.repeat.set(6, 4);
  const golv = legg(new T.PlaneGeometry(16, 12), new T.MeshStandardMaterial({ map: golvTex, roughness: .7 }), 0, 0, 6, scene, false);
  golv.rotation.x = -Math.PI / 2;
  legg(boks(16, .16, .05), mat(0xf2e7d4), 0, .08, .025);

  // teppe
  [[1.55, 0xb23a35], [1.36, 0xf0dcb8], [1.24, 0xb23a35], [.7, 0x2f5a66], [.56, 0xf0dcb8]].forEach(([r, c], i) => {
    const o = legg(new T.CylinderGeometry(r, r, .012, 64), mat(c, { roughness: 1 }), 0, .008 + i * .004, 2.05, scene, false); o.scale.z = .72;
  });

  // ---- TV og benk ----
  const S = { b: 1.6, h: .9, y: 1.33, z: .82 };
  const tre = mat(0x8a5532, { roughness: .55 }), morkt = mat(0x54301b), kremhvit = mat(0xf0dcb8);
  legg(rund(2.7, .1, .72, .03), mat(0xd9ae7c), 0, .56, .5);
  legg(rund(2.5, .32, .6, .03), mat(0xc99b68), 0, .37, .47);
  [-1.15, 1.15].forEach(x => legg(new T.CylinderGeometry(.035, .022, .24, 12), morkt, x, .12, .65));
  [-.62, 0, .62].forEach((x, i) => { legg(boks(.76, .24, .02), mat(0xdcb384), x * 1.28, .37, .775); legg(new T.SphereGeometry(.022, 12, 8), morkt, x * 1.28, .37, .8); });
  legg(rund(1.92, 1.3, .58, .1, .04), tre, 0, 1.27, .5);
  legg(rund(1.7, 1.0, .05, .07, .015), mat(0x1a1310, { roughness: .4 }), 0, S.y, S.z - .035);
  legg(new T.CylinderGeometry(.05, .05, .05, 20), kremhvit, -.7, .73, .8).rotation.x = Math.PI / 2;
  legg(new T.CylinderGeometry(.05, .05, .05, 20), kremhvit, -.55, .73, .8).rotation.x = Math.PI / 2;
  for (let i = 0; i < 22; i++) legg(boks(.014, .1, .01), morkt, -.38 + i * .052, .73, .793, scene, false);
  const lampe = legg(new T.SphereGeometry(.018, 12, 8), lys(0x55201a, .4), .82, .73, .8, scene, false);

  const tvTex = lerret(1024, 576, (x, b, h) => { x.fillStyle = "#11171a"; x.fillRect(0, 0, b, h); });
  const skjermGeo = new T.ShapeGeometry(rundForm(S.b, S.h, .04), 6);
  { const p = skjermGeo.attributes.position, uv = skjermGeo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / S.b + .5, p.getY(i) / S.h + .5); }
  legg(skjermGeo, new T.MeshBasicMaterial({ map: tvTex.t, toneMapped: false }), 0, S.y, S.z, scene, false);

  // to julestrømper, en stor og en liten
  function strompe(farge, x, st) {
    const g = new T.Group(); g.position.set(x, .52, .87); g.scale.setScalar(st); scene.add(g);
    const s = new T.Shape(); s.moveTo(-.07, 0); s.lineTo(.07, 0); s.lineTo(.07, -.22); s.quadraticCurveTo(.09, -.25, .16, -.26); s.quadraticCurveTo(.24, -.3, .18, -.37); s.lineTo(0, -.37); s.quadraticCurveTo(-.07, -.36, -.07, -.26);
    legg(new T.ExtrudeGeometry(s, { depth: .04, bevelSize: .015, bevelThickness: .015, bevelSegments: 3 }), mat(farge, { roughness: 1 }), 0, 0, -.02, g);
    legg(rund(.19, .09, .1, .03, .015), mat(0xfff6e6, { roughness: 1 }), 0, .01, 0, g);
  }
  strompe(0xc4372e, -1.02, 1); strompe(0x3f7f55, -.72, .72);

  // ---- Vindu med snø ----
  const vindu = new T.Group(); scene.add(vindu);
  const natt = lerret(512, 440, (x, b, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#0d1b2c"); g.addColorStop(1, "#2b4760"); x.fillStyle = g; x.fillRect(0, 0, b, h);
    x.fillStyle = "#ffe9c4"; x.beginPath(); x.arc(390, 90, 34, 0, 7); x.fill();
    x.fillStyle = "#b9cbd8"; x.beginPath(); x.moveTo(0, 330); x.bezierCurveTo(130, 250, 300, 330, 512, 270); x.lineTo(512, 440); x.lineTo(0, 440); x.fill();
    x.fillStyle = "#8f2b26"; x.fillRect(110, 236, 92, 74); x.fillStyle = "#e9f1f5"; x.beginPath(); x.moveTo(94, 242); x.lineTo(156, 184); x.lineTo(218, 242); x.fill();
    x.fillStyle = "#ffcf70"; x.fillRect(140, 258, 32, 28);
    x.fillStyle = "#e4edf2"; x.beginPath(); x.moveTo(0, 370); x.bezierCurveTo(160, 300, 330, 390, 512, 330); x.lineTo(512, 440); x.lineTo(0, 440); x.fill();
  });
  legg(new T.PlaneGeometry(1.16, 1), new T.MeshBasicMaterial({ map: natt.t }), 0, 0, .02, vindu, false);
  const hvit = mat(0xf6eddc);
  [[0, .53, 1.3, .08], [0, -.53, 1.3, .08], [0, 0, 1.18, .035]].forEach(([x, y, b, h]) => legg(boks(b, h, .09), hvit, x, y, .045, vindu));
  [[-.61, .08], [.61, .08], [0, .035]].forEach(([x, b]) => legg(boks(b, 1.1, .09), hvit, x, 0, .045, vindu));
  legg(boks(1.46, .05, .22), hvit, 0, -.59, .1, vindu);
  const flak = new Float32Array(90 * 3).map((_, i) => [Math.random() * 1.12 - .56, Math.random() - .5, .032][i % 3]);
  const snoGeo = new T.BufferGeometry(); snoGeo.setAttribute("position", new T.BufferAttribute(flak, 3));
  const sno = new T.Points(snoGeo, new T.PointsMaterial({ color: 0xffffff, size: .018 })); vindu.add(sno);

  // ---- Barnetegning av mamma og de to barna ----
  const ramme = new T.Group(); scene.add(ramme);
  const tegning = lerret(400, 320, (x, b, h) => {
    x.fillStyle = "#fffdf6"; x.fillRect(0, 0, b, h); x.lineWidth = 9; x.lineCap = "round";
    const fig = (c, px, py, s) => {
      x.strokeStyle = c; x.beginPath(); x.arc(px, py, 26 * s, 0, 6.4); x.moveTo(px, py + 26 * s); x.lineTo(px + 2, py + 98 * s); x.lineTo(px - 22 * s, py + 146 * s); x.moveTo(px + 2, py + 98 * s); x.lineTo(px + 24 * s, py + 144 * s); x.moveTo(px - 46 * s, py + 72 * s); x.lineTo(px, py + 52 * s); x.lineTo(px + 46 * s, py + 74 * s); x.stroke();
      x.fillStyle = c; [-9, 9].forEach(d => { x.beginPath(); x.arc(px + d * s, py - 4 * s, 3.5, 0, 7); x.fill(); }); x.lineWidth = 5; x.beginPath(); x.arc(px, py + 3 * s, 12 * s, .4, 2.7); x.stroke(); x.lineWidth = 9;
    };
    fig("#cf3b30", 200, 76, 1.15); fig("#2d6ea3", 92, 136, .9); fig("#3c7a4e", 310, 156, .76);
    x.strokeStyle = "#f0b429"; x.beginPath(); x.arc(28, 22, 34, 0, 1.7); x.stroke();
  });
  legg(rund(.66, .54, .05, .02, .012), mat(0xd79a3c, { roughness: .45 }), 0, 0, .03, ramme);
  legg(new T.PlaneGeometry(.54, .43), new T.MeshStandardMaterial({ map: tegning.t, roughness: 1 }), 0, 0, .06, ramme, false);

  // ---- Juletre ----
  const juletre = new T.Group(); scene.add(juletre);
  legg(new T.CylinderGeometry(.09, .11, .4, 12), morkt, 0, .2, 0, juletre);
  const gronn = mat(0x3f8258, { flatShading: true, roughness: 1 });
  const kuler = [0xcf3b30, 0xffcf70, 0xf0dcb8], trelys = [];
  [[.8, .85, .72], [.65, .75, 1.17], [.49, .65, 1.6], [.32, .52, 1.99]].forEach(([r, h, y], n) => {
    const k = legg(new T.ConeGeometry(r, h, 11), gronn, 0, y, 0, juletre); k.rotation.y = n * .5;
    const ant = 9 - n * 2;
    for (let i = 0; i < ant; i++) {
      const v = i / ant * Math.PI * 2 + n * .7, f = .84, yy = y - h / 2 + h * (1 - f) + .02;
      if (i % 2) legg(new T.SphereGeometry(.055, 16, 12), mat(kuler[(i + n) % 3], { roughness: .25, metalness: .2 }), Math.cos(v) * r * f, yy, Math.sin(v) * r * f, juletre);
      else trelys.push(legg(new T.SphereGeometry(.026, 10, 8), lys(0xffb040, 2.4), Math.cos(v) * r * f, yy + .03, Math.sin(v) * r * f, juletre, false));
    }
  });
  { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .07 : .17, v = i * Math.PI / 5 + Math.PI / 2; s[i ? "lineTo" : "moveTo"](Math.cos(v) * r, Math.sin(v) * r); }
    legg(new T.ExtrudeGeometry(s, { depth: .04, bevelSize: .01, bevelThickness: .01 }), lys(0xffb83d, .45), 0, 2.36, -.02, juletre); }

  // ---- Stålampe ----
  const stalampe = new T.Group(); scene.add(stalampe);
  legg(new T.CylinderGeometry(.18, .2, .04, 28), morkt, 0, .02, 0, stalampe);
  legg(new T.CylinderGeometry(.018, .018, 1.6, 10), morkt, 0, .82, 0, stalampe);
  const skjermMat = new T.MeshStandardMaterial({ color: 0xffdfa8, emissive: 0xffb95e, emissiveIntensity: .9, side: T.DoubleSide, roughness: 1 });
  legg(new T.CylinderGeometry(.17, .29, .36, 32, 1, true), skjermMat, 0, 1.72, 0, stalampe, false);

  // ---- Lyslenke ----
  const lenke = new T.Group(); scene.add(lenke); const parer = [];
  { const pkt = []; for (let i = 0; i <= 80; i++) { const x = -5 + i / 8; pkt.push(new T.Vector3(x, -.24 * Math.abs(Math.sin(x * 1.5 + .7)), .09)); }
    const kurve = new T.CatmullRomCurve3(pkt);
    legg(new T.TubeGeometry(kurve, 240, .008, 5), mat(0x20343d), 0, 0, 0, lenke, false);
    for (let i = 0; i < 46; i++) { const p = kurve.getPoint((i + .5) / 46); parer.push(legg(new T.SphereGeometry(.033, 12, 8), lys(0xffa52e, 1.8), p.x, p.y - .035, p.z, lenke, false)); } }

  // ---- Pakken ----
  const pakke = new T.Group(); pakke.position.set(0, .03, 2.05); pakke.rotation.y = .32; scene.add(pakke);
  const papir = mat(0xcf3b30, { roughness: .5 }), band = mat(0xffe3b0, { roughness: .4 });
  legg(boks(.5, .4, .5), papir, 0, .2, 0, pakke);
  legg(boks(.09, .405, .51), band, 0, .2, 0, pakke); legg(boks(.51, .405, .09), band, 0, .2, 0, pakke);
  legg(boks(.45, .01, .45), lys(0xffa726, .12), 0, .402, 0, pakke, false);   // gyllent lys inni
  const lokk = new T.Group(); lokk.position.y = .43; pakke.add(lokk);
  legg(boks(.55, .1, .55), mat(0xdf4a3e, { roughness: .5 }), 0, 0, 0, lokk);
  legg(boks(.09, .105, .56), band, 0, 0, 0, lokk); legg(boks(.56, .105, .09), band, 0, 0, 0, lokk);
  [-1, 1].forEach(s => { const o = legg(new T.TorusGeometry(.085, .024, 10, 24), band, s * .09, .11, 0, lokk); o.rotation.set(.35, s * .5, s * .55); o.scale.y = .75; });
  legg(new T.SphereGeometry(.04, 14, 10), band, 0, .085, 0, lokk);
  const glans = new T.PointLight(0xffc860, 0, 4); glans.position.set(0, .7, 2.05); scene.add(glans);
  const gnistPos = new Float32Array(70 * 3), gnistFart = [];
  const gnistGeo = new T.BufferGeometry(); gnistGeo.setAttribute("position", new T.BufferAttribute(gnistPos, 3));
  const gnister = new T.Points(gnistGeo, new T.PointsMaterial({ color: 0xffd98a, size: .035, transparent: true })); gnister.visible = false; gnister.frustumCulled = false; scene.add(gnister);

  // ---- Lys ----
  const himmel = new T.HemisphereLight(0xfff0da, 0x6b4a36, 1); scene.add(himmel);
  const sol = new T.SpotLight(0xffe0b0, 60, 0, .75, .7, 2); sol.position.set(-2.4, 5, 5.2); sol.target.position.set(.2, .7, .8);
  sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); sol.shadow.bias = -.0006; sol.shadow.normalBias = .03; sol.shadow.radius = 5; sol.shadow.camera.near = 1; sol.shadow.camera.far = 12; scene.add(sol, sol.target);
  const lampelys = new T.PointLight(0xffb865, 5, 7); scene.add(lampelys);
  const treglod = new T.PointLight(0xffc36b, 2.4, 4); scene.add(treglod);
  const tvlys = new T.PointLight(0xa9d4ff, 0, 7); tvlys.position.set(0, 1.3, 1.7); scene.add(tvlys);
  const alarm = new T.PointLight(0xff2a1c, 0, 14); alarm.position.set(0, 2.6, 2.6); scene.add(alarm);

  // ---- Kamera ----
  const utsnitt = { navn: "rom" }, na = { p: new T.Vector3(), m: new T.Vector3() }, mal = { p: new T.Vector3(), m: new T.Vector3() };
  let staaende = false;
  const avstand = (b, h) => { const t = Math.tan(kamera.fov * Math.PI / 360); return Math.max(h / 2 / t, b / 2 / t / kamera.aspect); };
  function regnUt(navn, ut) {
    if (navn === "tv") { const d = avstand(staaende ? 1.98 : 2.0, 1.42); ut.m.set(0, S.y - (staaende ? .02 : .04), S.z); ut.p.set(0, ut.m.y, S.z + d); }
    else if (navn === "pakke") { const d = avstand(1.25, 1.5); ut.m.set(0, .42, 2.05); ut.p.set(.1, .42 + d * .42, 2.05 + d * .92); }
    else { const d = avstand(staaende ? 2.75 : 4.9, 3.3); ut.m.set(0, staaende ? 1.35 : 1.16, .6); ut.p.set(staaende ? .25 : .4, 1.7, .6 + d); }
  }
  let fra = null, tid0 = 0, varighet = 1.6;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
  function flytt(navn, sek = 1.8) {
    utsnitt.navn = navn; regnUt(navn, mal);
    fra = { p: na.p.clone(), m: na.m.clone() }; tid0 = performance.now(); varighet = rolig ? .001 : sek;
    return new Promise(r => setTimeout(r, varighet * 1000));
  }
  function plasser() {
    staaende = innerWidth / innerHeight < .9;
    kamera.aspect = innerWidth / innerHeight; kamera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight, false);
    vindu.position.set(staaende ? -.52 : -2.0, staaende ? 2.92 : 1.95, 0); vindu.scale.setScalar(staaende ? .95 : .92);
    ramme.position.set(staaende ? .62 : 0, staaende ? 2.62 : 2.32, 0); ramme.scale.setScalar(staaende ? 1 : .82);
    juletre.position.set(staaende ? 1.32 : 1.95, 0, staaende ? .45 : .7);
    stalampe.position.set(staaende ? -1.42 : -1.78, 0, staaende ? .6 : 1.0);
    lampelys.position.set(stalampe.position.x, 1.75, stalampe.position.z + .1);
    treglod.position.set(juletre.position.x - .5, 1.2, juletre.position.z + 1);
    lenke.position.y = staaende ? 3.95 : 2.85;
    renderer.shadowMap.needsUpdate = true;
    regnUt(utsnitt.navn, mal); if (!fra) { na.p.copy(mal.p); na.m.copy(mal.m); }
  }
  addEventListener("resize", plasser); plasser();

  // ---- Fest HTML-skjermen til TV-en (perspektivtransform fra fire hjørner) ----
  const hjorner = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([x, y]) => new T.Vector3(x * S.b / 2, S.y + y * S.h / 2, S.z));
  const v = new T.Vector3();
  function festSkjerm() {
    if (skjermEl.hidden) return;
    const [a, b, c, d] = hjorner.map(h => { v.copy(h).project(kamera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; });
    const dx1 = b[0] - c[0], dx2 = d[0] - c[0], dx3 = a[0] - b[0] + c[0] - d[0], dy1 = b[1] - c[1], dy2 = d[1] - c[1], dy3 = a[1] - b[1] + c[1] - d[1];
    const n = dx1 * dy2 - dx2 * dy1, g = (dx3 * dy2 - dx2 * dy3) / n, h = (dx1 * dy3 - dx3 * dy1) / n, B = 640, H = 360;
    const m = [(b[0] - a[0] + g * b[0]) / B, (b[1] - a[1] + g * b[1]) / B, 0, g / B, (d[0] - a[0] + h * d[0]) / H, (d[1] - a[1] + h * d[1]) / H, 0, h / H, 0, 0, 1, 0, a[0], a[1], 0, 1];
    skjermEl.style.transform = `matrix3d(${m.map(t => t.toFixed(7)).join()})`;
  }

  // ---- TV-bildet når viruset har tatt over ----
  let tvModus = "av", tvData = {}, tvNy = false, tvSist = 0;
  const linjer = (x, tekst, maks) => { const ut = []; let l = ""; for (const o of tekst.split(" ")) { const t = l ? l + " " + o : o; if (x.measureText(t).width > maks && l) { ut.push(l); l = o; } else l = t; } ut.push(l); return ut; };
  function tegnTv(t) {
    const { x, b, h } = tvTex;
    if (tvModus === "av" || (tvModus === "god" && !tvNy) || (!tvNy && t - tvSist < .05)) return;
    tvNy = false; tvSist = t;
    if (tvModus === "stoy") {
      for (let y = 0; y < h; y += 12) for (let i = 0; i < b; i += 16) { const g = Math.random() * 190 | 0; x.fillStyle = `rgb(${g},${g},${g + 12})`; x.fillRect(i, y, 16, 12); }
    } else {
      const ond = tvModus === "virus";
      x.fillStyle = ond ? "#a80f1e" : "#24434f"; x.fillRect(0, 0, b, h);
      x.textAlign = "center"; x.fillStyle = "#fff";
      x.font = "800 86px Avenir Next, Segoe UI, sans-serif"; const tit = linjer(x, tvData.tittel, 900);
      x.font = "500 48px Avenir Next, Segoe UI, sans-serif"; const tek = linjer(x, tvData.tekst, 880);
      let y = h / 2 - (tit.length * 88 + tek.length * 58 + (tvData.pst != null ? 84 : 0)) / 2 + 70;
      x.font = "800 86px Avenir Next, Segoe UI, sans-serif"; tit.forEach(l => { x.fillText(l, b / 2, y); y += 88; });
      x.font = "500 48px Avenir Next, Segoe UI, sans-serif"; y -= 14; tek.forEach(l => { x.fillText(l, b / 2, y); y += 58; });
      if (tvData.pst != null) { x.strokeStyle = "#fff"; x.lineWidth = 5; x.strokeRect(162, y - 18, 700, 50); x.fillRect(170, y - 10, 684 * tvData.pst / 100, 34); }
      if (ond && !rolig) { x.fillStyle = "rgba(0,0,0,.16)"; for (let i = 0; i < h; i += 8) x.fillRect(0, i, b, 3); const by = (t * 190) % (h + 90) - 90; x.fillStyle = "rgba(255,255,255,.09)"; x.fillRect(0, by, b, 80); }
    }
    tvTex.t.needsUpdate = true;
  }

  // ---- Popupene som flyr ut av TV-en ----
  const popuper = [];
  function lagPopup({ tittel, tekst, knapper }) {
    const tx = lerret(720, 400, (x, b, h) => {
      x.fillStyle = "#d6d3cb"; x.fillRect(0, 0, b, h);
      x.fillStyle = "#fff"; x.fillRect(0, 0, b, 6); x.fillRect(0, 0, 6, h); x.fillStyle = "#55524c"; x.fillRect(0, h - 6, b, 6); x.fillRect(b - 6, 0, 6, h);
      x.fillStyle = "#a80f1e"; x.fillRect(10, 10, b - 20, 66); x.fillStyle = "#fff"; x.font = "700 36px Tahoma, Verdana, sans-serif"; x.fillText(tittel, 28, 56);
      x.fillStyle = "#d6d3cb"; x.fillRect(b - 72, 18, 52, 50); x.fillStyle = "#111"; x.font = "700 34px Tahoma, sans-serif"; x.fillText("X", b - 58, 55);
      x.fillStyle = "#ffd21f"; x.strokeStyle = "#111"; x.lineWidth = 6; x.lineJoin = "round"; x.beginPath(); x.moveTo(90, 126); x.lineTo(146, 226); x.lineTo(34, 226); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = "#111"; x.fillRect(85, 156, 10, 36); x.fillRect(85, 200, 10, 10);
      x.font = "42px Tahoma, Verdana, sans-serif"; linjer(x, tekst, 500).forEach((l, i) => x.fillText(l, 180, 150 + i * 52));
      x.font = "36px Tahoma, Verdana, sans-serif"; x.textAlign = "center";
      const bb = 250, st = b / 2 - (knapper.length * (bb + 24) - 24) / 2;
      knapper.forEach((k, i) => { const kx = st + i * (bb + 24); x.fillStyle = "#e4e1da"; x.fillRect(kx, 306, bb, 64); x.strokeStyle = "#55524c"; x.lineWidth = 4; x.strokeRect(kx, 306, bb, 64); x.fillStyle = "#111"; x.fillText(k, kx + bb / 2, 350); });
    });
    const o = new T.Mesh(new T.PlaneGeometry(1, 400 / 720), new T.MeshBasicMaterial({ map: tx.t, toneMapped: false, side: T.DoubleSide }));
    scene.add(o); return o;
  }
  function virusUt(tekster) {
    const kam = kamera.clone(), sn = { p: new T.Vector3(), m: new T.Vector3() };
    regnUt("rom", sn); kam.position.copy(sn.p); kam.lookAt(sn.m); kam.updateMatrixWorld(true);
    const hele = sn.p.distanceTo(sn.m);
    const plass = staaende
      ? [[-.36, .74], [.4, .5], [-.42, .3], [.34, .04], [-.3, -.2], [.4, -.44], [-.38, -.64], [.24, -.84]]
      : [[-.68, .6], [.62, .66], [-.34, .12], [.7, .06], [-.74, -.2], [.3, -.42], [-.36, -.66], [.74, -.66]];
    tekster.forEach((t, i) => setTimeout(() => {
      const o = lagPopup(t), d = hele * (.5 + (i * 37 % 10) / 55), [nx, ny] = plass[i % plass.length];
      const vh = 2 * d * Math.tan(kamera.fov * Math.PI / 360), vb = vh * kamera.aspect;
      const maal = new T.Vector3(nx * vb / 2, ny * vh / 2, -d).applyMatrix4(kam.matrixWorld);
      popuper.push({ o, start: performance.now(), fra: new T.Vector3(0, S.y, S.z + .05), maal, st: vb * (staaende ? .56 : .25), vri: ((i * 53) % 7 - 3) * .045, fase: i, kam: sn.p.clone() });
    }, i * 330));
  }
  const fjernPopup = () => { const p = popuper.find(p => !p.faller); if (p) { p.faller = performance.now(); p.y0 = p.o.position.clone(); } };

  // ---- Stemning og animasjon ----
  const stemninger = {
    kos:   { himmel: 1.0, sol: 60, lampe: 5, tre: 2.4, tv: 0,   alarm: 0,  par: 1.8 },
    film:  { himmel: .42, sol: 16, lampe: 3.6, tre: 2.2, tv: 5, alarm: 0,  par: 1.5 },
    virus: { himmel: .22, sol: 5,  lampe: 0, tre: .2, tv: 2,    alarm: 26, par: .15 },
    gave:  { himmel: .9,  sol: 52, lampe: 6, tre: 3, tv: .5,    alarm: 0,  par: 2.2 }
  };
  let stem = "kos"; const niva = { ...stemninger.kos };
  let risting = 0, aapnet = 0, sist = performance.now();
  let opplosning = Math.min(devicePixelRatio, 2), treg = 0, bilder = 0;
  const klar = new Promise(ferdig => {
    let forste = true;
    renderer.setAnimationLoop(naa => {
      const ekte = naa - sist, dt = Math.min(.05, ekte / 1000); sist = naa;
      if (ekte < 400 && ++bilder > 20) { treg = treg * .95 + ekte * .05; if (treg > 26 && opplosning > 1) { opplosning = Math.max(1, opplosning - .35); renderer.setPixelRatio(opplosning); treg = 0; bilder = -20; } } const t = naa / 1000;
      for (const k in niva) niva[k] += (stemninger[stem][k] - niva[k]) * (1 - Math.exp(-dt * 3.2));
      const puls = stem === "virus" && !rolig ? .62 + .38 * Math.sin(t * 5) : 1;
      himmel.intensity = niva.himmel; sol.intensity = niva.sol; lampelys.intensity = niva.lampe; treglod.intensity = niva.tre; alarm.intensity = niva.alarm * puls;
      tvlys.intensity = niva.tv * (stem === "film" && !rolig ? .8 + .2 * Math.sin(t * 2.3) * Math.sin(t * 3.7) : 1); tvlys.color.setHex(stem === "virus" ? 0xff3b2a : 0xa9d4ff);
      skjermMat.emissiveIntensity = niva.lampe * .18;
      parer.forEach((p, i) => p.material.emissiveIntensity = niva.par * .6 * (rolig ? 1 : .82 + .18 * Math.sin(t * 1.7 + i * 1.9)));
      trelys.forEach((p, i) => p.material.emissiveIntensity = niva.tre * .45 * (rolig ? 1 : .8 + .3 * Math.sin(t * 1.4 + i * 2.3)));

      for (let i = 0; i < flak.length; i += 3) { flak[i + 1] -= dt * (.07 + (i % 7) * .012); flak[i] += Math.sin(t + i) * dt * .012; if (flak[i + 1] < -.5) flak[i + 1] = .5; }
      snoGeo.attributes.position.needsUpdate = true;

      if (fra) { const e = ease(Math.min(1, (naa - tid0) / 1000 / varighet)); na.p.lerpVectors(fra.p, mal.p, e); na.m.lerpVectors(fra.m, mal.m, e); if (e >= 1 && naa - tid0 > varighet * 1000) na.p.copy(mal.p), na.m.copy(mal.m); }
      kamera.position.copy(na.p);
      if (!rolig && utsnitt.navn !== "tv") { kamera.position.x += Math.sin(t * .35) * .07; kamera.position.y += Math.sin(t * .27) * .03; }
      kamera.lookAt(na.m); kamera.updateMatrixWorld();

      for (let i = popuper.length - 1; i >= 0; i--) {
        const p = popuper[i], o = p.o;
        if (p.faller) {
          const s = (naa - p.faller) / 1000; o.position.set(p.y0.x, p.y0.y + .5 * s - 4.2 * s * s, p.y0.z); o.rotation.z += dt * (p.fase % 2 ? 2.4 : -2.4); 
          if (s > 1.3) { scene.remove(o); o.material.map.dispose(); o.material.dispose(); o.geometry.dispose(); popuper.splice(i, 1); }
        } else {
          const s = rolig ? 1 : Math.min(1, (naa - p.start) / 900), e = 1 - (1 - s) ** 3;
          o.position.lerpVectors(p.fra, p.maal, e); if (!rolig) o.position.y += Math.sin(t * 1.3 + p.fase) * .025;
          o.scale.setScalar(Math.max(.02, p.st * e)); o.lookAt(p.kam); o.rotateZ(p.vri + (1 - e) * 2);
        }
      }

      const r = risting && !rolig ? Math.max(0, Math.sin(t * 3)) : 0;
      pakke.rotation.z = Math.sin(t * 26) * .07 * r; pakke.position.y = .03 + Math.abs(Math.sin(t * 13)) * .05 * r;
      if (risting || (aapnet && naa - aapnet < 1200)) renderer.shadowMap.needsUpdate = true;
      if (aapnet) {
        const s = (naa - aapnet) / 1000, e = Math.min(1, s / .9);
        lokk.position.set(.75 * e, .43 + Math.sin(e * Math.PI * .8) * .85, -.1 * e); lokk.rotation.z = -2.2 * e;
        glans.intensity = Math.min(3.2, s * 6); gnister.visible = s < 4; gnister.material.opacity = Math.max(0, 1 - s / 4);
        for (let i = 0; i < 70; i++) { gnistPos[i * 3] += gnistFart[i][0] * dt; gnistPos[i * 3 + 1] += gnistFart[i][1] * dt; gnistPos[i * 3 + 2] += gnistFart[i][2] * dt; gnistFart[i][1] -= dt * .9; }
        gnistGeo.attributes.position.needsUpdate = true;
      }
      tegnTv(t); renderer.render(scene, kamera); festSkjerm();
      if (forste) { forste = false; ferdig(); }
    });
  });

  // trykk rett på pakken
  const straale = new T.Raycaster(); let vedPakke = null;
  canvas.addEventListener("click", e => {
    if (!vedPakke) return;
    straale.setFromCamera(new T.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), kamera);
    if (straale.intersectObject(pakke, true).length) vedPakke();
  });

  return {
    klar, flytt, virusUt, fjernPopup,
    stemning: s => { stem = s; },
    lampe: paa => { lampe.material.emissive.setHex(paa ? 0xff5a3c : 0x55201a); lampe.material.emissiveIntensity = paa ? 2.5 : .4; },
    stoy: () => { tvModus = "stoy"; },
    tv: (tittel, tekst, pst, ond) => { tvModus = ond ? "virus" : "god"; tvData = { tittel, tekst, pst }; tvNy = true; },
    rist: f => { risting = f ? 1 : 0; vedPakke = f || null; canvas.style.cursor = f ? "pointer" : ""; },
    aapne: () => {
      risting = 0; vedPakke = null; aapnet = performance.now(); canvas.style.cursor = "";
      for (let i = 0; i < 70; i++) { gnistPos.set([Math.random() * .3 - .15, .45, 2.05 + Math.random() * .3 - .15], i * 3); gnistFart.push([Math.random() * .9 - .45, .7 + Math.random() * 1.2, Math.random() * .9 - .45]); }
    }
  };
}
