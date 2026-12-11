// Geometria, luz e controles comuns às duas salas 3D (sala3d/ver.html e trilha/5atos/sala.html + modos.html).
// Dona: sessão SEM PRATOS (11/12, PHARMA). Mudou aqui, muda nas duas: não copie estes valores para dentro das páginas.
// Blender (x, y, z) -> three (x, z, -y). Medidas em metros; fonte: sala3d/sala.py (Kit Maison / pixel map R02).
import * as THREE from 'three';

export const p = (x, y, z) => new THREE.Vector3(x, z, -y);
export const MESA = {x0: 1.395, x1: 5.995, y0: 1.1, l: 1.0, h: 0.75};
export const CAD_FORA = 0.03;          // 11/12: a cadeira fica 3 cm para fora do tampo (antes entrava 9 cm e parecia cortada pela mesa)
export const LUZ_SALA = 1.1;           // 11/12: luz de apoio da sala (era 0,5); a projeção é luz emitida e não muda com ela

// Cadeiras e pratos nos 14 lugares do Kit Maison (mesa_pratos_r02.json: laterais a cada 0,70 m)
export async function assentos(S, url = '/mesa_pratos_r02.json') {
  const P = (await fetch(url).then(r => r.json())).pratos, K = 4.6 / 9868;
  P.forEach(([x, y], i) => {
    const X = MESA.x1 - x * K, Y = MESA.y0 + y / 2160, q = String(i + 1).padStart(2, '0');
    const d = i == 0 ? [-1, 0] : i == 7 ? [1, 0] : i < 7 ? [0, 1] : [0, -1], k = .18 + .571 / 2 + CAD_FORA;
    const pr = S.getObjectByName('Prato_' + q), c = S.getObjectByName('Cadeira_' + q);
    if (pr) pr.position.copy(p(X, Y, .747));
    if (c) { c.position.copy(p(X - d[0] * k, Y - d[1] * k, 0)); c.rotation.set(0, Math.atan2(-d[0], d[1]), 0); }
  });
}

// Luz de apoio (as telas não dependem dela)
export function luzSala(S, g = 1) {
  const h = new THREE.HemisphereLight(0xfff0e0, 0x222222, LUZ_SALA * g); S.add(h); return h;
}

// Controles suaves (os da trilha, 11/12): giro, zoom no cursor e arrasto, com amortecimento.
// maxDistance 14 e minPolarAngle 0 para caberem as vistas Corte e De cima; a trilha ainda limita a câmera à caixa da sala
export function controles(ctl) {
  Object.assign(ctl, {enableZoom: true, enablePan: true, enableDamping: true, dampingFactor: .07, rotateSpeed: .55, zoomSpeed: .7,
    panSpeed: .7, screenSpacePanning: true, zoomToCursor: true, minDistance: .4, maxDistance: 14, minPolarAngle: 0, maxPolarAngle: 1.95});
  ctl.touches = {ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN};
  ctl.update(); return ctl;
}

// Caixa por dentro da sala (a da trilha, 11/12): câmera e alvo não atravessam paredes, teto nem piso. Use nas páginas de passeio;
// a sala3d/ver.html não usa, porque as vistas Corte e De cima ficam fora da sala.
export const SALA = {x: 7.94, y: 3.2, teto: 2.80, tela: 2.10};   // teto 2,80 m é suposto (sala.py); telas de 2,10 m do Kit
export const CAIXA = new THREE.Box3(new THREE.Vector3(.12, .2, -3.08), new THREE.Vector3(7.82, 2.85, -.12));
export function prendeNaCaixa(ctl, cam) {
  ctl.addEventListener('change', () => { CAIXA.clampPoint(cam.position, cam.position); CAIXA.clampPoint(ctl.target, ctl.target); });
}
export const VISTA0 = {cam: p(7.3, 2.75, 1.75), alvo: p(1.6, 1.0, 1.0)};   // vista inicial da trilha
