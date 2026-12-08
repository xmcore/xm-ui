import { NODES, SEG, WAVE_SPEED, STIFFNESS, FORCE_GAIN, type ClothOptions } from "./ClothShaders";

export function foreshortenCloth(
  strideA: number, strideB: number, step: number, anchor: number, axis: number,
  zField: Float32Array, offsetData: Float32Array,
) {
  for (let b = 0; b < NODES; b++) {
    const base = b * strideB;
    offsetData[(base + anchor * strideA) * 2 + axis] = 0;
    let sum = 0;
    for (let a = anchor + 1; a < NODES; a++) {
      const i = base + a * strideA, dz = zField[i] - zField[i - strideA];
      sum += step - Math.sqrt(Math.max(step * step - dz * dz, 0));
      offsetData[i * 2 + axis] = -sum;
    }
    sum = 0;
    for (let a = anchor - 1; a >= 0; a--) {
      const i = base + a * strideA, dz = zField[i] - zField[i + strideA];
      sum += step - Math.sqrt(Math.max(step * step - dz * dz, 0));
      offsetData[i * 2 + axis] = sum;
    }
  }
}

export function applyClothTouchImprint(
  delta: number, width: number, height: number,
  config: Required<ClothOptions>, touch: { x: number; y: number; s: number },
  hCur: Float32Array, hPrev: Float32Array,
) {
    if (config.brush <= 0 || touch.s < 0.01) return;
    const cellW = width / SEG;
    const cellH = height / SEG;
    const radius = Math.max(config.brushSize, 12);
    const rx = radius / cellW;
    const ry = radius / cellH;
    const gx = touch.x / cellW;
    const gy = touch.y / cellH;
    const bx0 = Math.max(Math.ceil(gx - 2.5 * rx), 0);
    const bx1 = Math.min(Math.floor(gx + 2.5 * rx), SEG);
    const by0 = Math.max(Math.ceil(gy - 2.5 * ry), 0);
    const by1 = Math.min(Math.floor(gy + 2.5 * ry), SEG);
    const lift = 1.1 * Math.min(config.brush, 3) * touch.s;
    const rate = Math.min(delta * 4, 1);
    for (let y = by0; y <= by1; y++) {
      const oy = (y - gy) / ry;
      const row = y * NODES;
      for (let x = bx0; x <= bx1; x++) {
        const ox = (x - gx) / rx;
        const g = Math.exp(-(ox * ox + oy * oy));
        if (g < 0.02) continue;
        const i = row + x;
        const pull = rate * g;
        const goal = lift * g;
        hCur[i] += (goal - hCur[i]) * pull;
        hPrev[i] += (goal - hPrev[i]) * pull;
      }
    }
}

export function composeClothVertices(
  width: number, height: number, gust: number,
  config: Required<ClothOptions>,
  hCur: Float32Array, zField: Float32Array, hangCurve: Float32Array,
  vertexData: Float32Array, offsetData: Float32Array,
  axisFor: (x: number, y: number) => [number, number],
): number {
  let fieldEnergy = 0;
    const amp = Math.max(config.amplitude, 0);
    const drape = config.drape * (0.3 + 0.7 * gust);
    const cellW = width / SEG;
    const cellH = height / SEG;
    let energy = 0;
    for (let y = 0; y < NODES; y++) {
      const row = y * NODES;
      for (let x = 0; x < NODES; x++) {
        const i = row + x;
        const h = hCur[i];
        energy = Math.max(energy, Math.abs(h));
        const [a] = axisFor(x, y);
        zField[i] = amp * Math.tanh(h) + drape * hangCurve[a];
      }
    }
    fieldEnergy = energy;
    for (let y = 0; y < NODES; y++) {
      const up = Math.max(y - 1, 0) * NODES;
      const down = Math.min(y + 1, SEG) * NODES;
      const row = y * NODES;
      for (let x = 0; x < NODES; x++) {
        const i = row + x;
        const l = row + Math.max(x - 1, 0);
        const r = row + Math.min(x + 1, SEG);
        const dzdx = (zField[r] - zField[l]) / (2 * cellW);
        const dzdy = (zField[down + x] - zField[up + x]) / (2 * cellH);
        const inv = 1 / Math.hypot(dzdx, dzdy, 1);
        const curve =
          zField[l] +
          zField[r] +
          zField[up + x] +
          zField[down + x] -
          4 * zField[i];
        let fold = 1 - curve * 0.01;
        if (fold < 0.86) fold = 0.86;
        else if (fold > 1.06) fold = 1.06;
        const o = i * 4;
        vertexData[o] = zField[i];
        vertexData[o + 1] = -dzdx * inv;
        vertexData[o + 2] = -dzdy * inv;
        vertexData[o + 3] = fold;
      }
    }
  const cellW2 = width / SEG, cellH2 = height / SEG, mid = SEG >> 1;
  if (config.pin === "top" || config.pin === "bottom") {
    foreshortenCloth(NODES, 1, cellH2, config.pin === "top" ? 0 : SEG, 1, zField, offsetData);
    foreshortenCloth(1, NODES, cellW2, mid, 0, zField, offsetData);
  } else {
    foreshortenCloth(1, NODES, cellW2, config.pin === "left" ? 0 : SEG, 0, zField, offsetData);
    foreshortenCloth(NODES, 1, cellH2, mid, 1, zField, offsetData);
  }
  return fieldEnergy;
}

export function stepClothSim(
  dt: number, simTimeIn: number, gust: number, config: Required<ClothOptions>,
  hCur: Float32Array, hPrev: Float32Array, hNext: Float32Array,
  rowForce: Float32Array, colForce: Float32Array, hangCurve: Float32Array,
  axisFor: (x: number, y: number) => [number, number],
): { simTime: number; hCur: Float32Array; hPrev: Float32Array; hNext: Float32Array } {
  let simTime = simTimeIn;
    const speed = Math.max(config.speed, 0);
    simTime += dt * speed;
    const t = simTime;
    const windAmp = FORCE_GAIN * Math.max(config.wind, 0) * gust;
    const kb1 = (Math.PI * 2) / (SEG / 1.5);
    const kb2 = (Math.PI * 2) / (SEG / 3.8);
    const ka = (Math.PI * 2) / (SEG / 2.2);
    const w1 = WAVE_SPEED * kb1;
    const w2 = WAVE_SPEED * kb2;
    const drift = 1.8 * Math.sin(0.23 * t);
    for (let b = 0; b < NODES; b++) {
      rowForce[b] =
        Math.sin(kb1 * b - w1 * t + drift) +
        0.45 * Math.sin(kb2 * b + w2 * t * 0.8 + 3.0);
    }
    for (let a = 0; a < NODES; a++) {
      colForce[a] = (0.7 + 0.3 * Math.sin(ka * a - 1.7 * t)) * hangCurve[a];
    }
    const c2 = WAVE_SPEED * WAVE_SPEED;
    const dt2 = dt * dt;
    const decay = Math.exp(-Math.min(Math.max(config.damping, 0.05), 8) * dt);
    for (let y = 0; y < NODES; y++) {
      const up = Math.max(y - 1, 0) * NODES;
      const down = Math.min(y + 1, SEG) * NODES;
      const row = y * NODES;
      for (let x = 0; x < NODES; x++) {
        const i = row + x;
        const l = row + Math.max(x - 1, 0);
        const r = row + Math.min(x + 1, SEG);
        const h = hCur[i];
        const lap = hCur[l] + hCur[r] + hCur[up + x] + hCur[down + x] - 4 * h;
        const [a, b] = axisFor(x, y);
        const force = windAmp * rowForce[b] * colForce[a];
        const acc = c2 * lap - STIFFNESS * h + force;
        const next = 2 * h - hPrev[i] + dt2 * acc;
        let value = h + (next - h) * decay;
        if (value > 3.5) value = 3.5;
        else if (value < -3.5) value = -3.5;
        hNext[i] = value;
      }
    }
    for (let b = 0; b < NODES; b++) {
      let x = b;
      let y = 0;
      if (config.pin === "bottom") y = SEG;
      else if (config.pin === "left") {
        x = 0;
        y = b;
      } else if (config.pin === "right") {
        x = SEG;
        y = b;
      }
      hNext[y * NODES + x] = 0;
    }
    const spent = hPrev;
    hPrev = hCur;
    hCur = hNext;
    hNext = spent;
  return { simTime, hCur, hPrev, hNext };
}
