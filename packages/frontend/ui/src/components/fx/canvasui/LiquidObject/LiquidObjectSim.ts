import * as THREE from "three";
import {
  QUAD_VERT, SPLAT_FRAG, CURL_FRAG, VORTICITY_FRAG,
  DIVERGENCE_FRAG, PRESSURE_FRAG, GRADIENT_FRAG, ADVECT_FRAG,
  FADE_FRAG, COMPOSITE_FRAG,
} from "./LiquidObjectShaders";
import { SIM_RES, FIELD_RES, PRESSURE_STEPS, SIM_STEP } from "./LiquidObjectTypes";

function makePass(fragmentShader: string, uniforms: THREE.ShaderMaterialParameters["uniforms"]) {
  return new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, vertexShader: QUAD_VERT, fragmentShader, uniforms,
    depthTest: false, depthWrite: false, blending: THREE.NoBlending,
  });
}

function makeSimTarget(size: number, format: THREE.PixelFormat) {
  const target = new THREE.WebGLRenderTarget(size, size, {
    format, type: THREE.HalfFloatType,
    minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
    wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping,
    depthBuffer: false, stencilBuffer: false,
  });
  target.texture.colorSpace = THREE.NoColorSpace;
  target.texture.generateMipmaps = false;
  return target;
}

export function createLiquidSim(renderer: THREE.WebGLRenderer, sceneTarget: THREE.WebGLRenderTarget) {
  const quad = new THREE.BufferGeometry();
  quad.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const passScene = new THREE.Scene();
  const passCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const blankPass = new THREE.ShaderMaterial();
  const passMesh = new THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>(quad, blankPass);
  passMesh.frustumCulled = false;
  passScene.add(passMesh);

  const velocity = [makeSimTarget(SIM_RES, THREE.RGBAFormat), makeSimTarget(SIM_RES, THREE.RGBAFormat)];
  const pressure = [makeSimTarget(SIM_RES, THREE.RGBAFormat), makeSimTarget(SIM_RES, THREE.RGBAFormat)];
  const field = [makeSimTarget(FIELD_RES, THREE.RGBAFormat), makeSimTarget(FIELD_RES, THREE.RGBAFormat)];
  const divergence = makeSimTarget(SIM_RES, THREE.RGBAFormat);
  const curl = makeSimTarget(SIM_RES, THREE.RGBAFormat);
  const simTexel = new THREE.Vector2(1 / SIM_RES, 1 / SIM_RES);
  const fieldTexel = new THREE.Vector2(1 / FIELD_RES, 1 / FIELD_RES);

  const splatPass = makePass(SPLAT_FRAG, {
    tTarget: { value: null }, uPoint: { value: new THREE.Vector2(0.5, 0.5) },
    uValue: { value: new THREE.Vector3() }, uRadius: { value: 0.02 }, uAspect: { value: 1 },
  });
  const curlPass = makePass(CURL_FRAG, { tVelocity: { value: null }, uTexel: { value: simTexel } });
  const vorticityPass = makePass(VORTICITY_FRAG, {
    tVelocity: { value: null }, tCurl: { value: curl.texture },
    uTexel: { value: simTexel }, uCurl: { value: 1 }, uDt: { value: SIM_STEP },
  });
  const divergencePass = makePass(DIVERGENCE_FRAG, { tVelocity: { value: null }, uTexel: { value: simTexel } });
  const pressurePass = makePass(PRESSURE_FRAG, {
    tPressure: { value: null }, tDivergence: { value: divergence.texture }, uTexel: { value: simTexel },
  });
  const gradientPass = makePass(GRADIENT_FRAG, {
    tPressure: { value: null }, tVelocity: { value: null }, uTexel: { value: simTexel },
  });
  const advectPass = makePass(ADVECT_FRAG, {
    tVelocity: { value: null }, tSource: { value: null },
    uTexel: { value: simTexel }, uDt: { value: SIM_STEP }, uDissipation: { value: 0.98 },
  });
  const fadePass = makePass(FADE_FRAG, { tSource: { value: null }, uFade: { value: 0.8 } });
  const compositePass = makePass(COMPOSITE_FRAG, {
    tScene: { value: sceneTarget.texture }, tField: { value: field[0].texture },
    uFieldTexel: { value: fieldTexel }, uDistortion: { value: 1 }, uAberration: { value: 0.4 },
    uGrain: { value: 0.25 }, uCursor: { value: new THREE.Vector2(0.5, 0.5) }, uLensRadius: { value: 0.3 },
    uGlow: { value: 0 }, uAspect: { value: 1 }, uSheen: { value: 0.5 }, uIridescence: { value: 1 },
    uAmbient: { value: 0.5 }, uTime: { value: 0 }, uBackground: { value: new THREE.Vector3() },
    uHasBackground: { value: 0 }, uExposure: { value: 1 }, uBrightness: { value: 1 }, uSaturation: { value: 1 },
  });

  function runPass(material: THREE.ShaderMaterial, target: THREE.WebGLRenderTarget | null) {
    passMesh.material = material;
    renderer.setRenderTarget(target);
    renderer.render(passScene, passCamera);
  }
  function wipe(target: THREE.WebGLRenderTarget) {
    renderer.setRenderTarget(target);
    renderer.setClearColor(0x000000, 0);
    renderer.clear(true, false, false);
  }
  function clearSimulation() {
    for (const target of [...velocity, ...pressure, ...field, divergence, curl]) wipe(target);
    renderer.setRenderTarget(null);
  }

  const pointer = new THREE.Vector2(0.5, 0.5);
  const splatValue = new THREE.Vector3();
  const queued: [number, number, number, number, number][] = [];
  let simEnergy = 0;
  let aspect = 1;

  function splat(target: THREE.WebGLRenderTarget[], value: THREE.Vector3, radius: number) {
    splatPass.uniforms.tTarget.value = target[0].texture;
    (splatPass.uniforms.uPoint.value as THREE.Vector2).copy(pointer);
    (splatPass.uniforms.uValue.value as THREE.Vector3).copy(value);
    splatPass.uniforms.uRadius.value = radius;
    splatPass.uniforms.uAspect.value = aspect;
    runPass(splatPass, target[1]);
    target.reverse();
  }

  function step(delta: number, cursorSize: number, swirl: number, persistence: number) {
    if (delta <= 0 || (queued.length === 0 && simEnergy <= 0.002)) return;
    const dt = Math.min(delta, SIM_STEP * 2);
    if (queued.length > 0) {
      const radius = Math.max(cursorSize, 0.02) * 0.01;
      for (const [x, y, dx, dy, r] of queued) {
        pointer.set(x, y); splatValue.set(dx, dy, 0);
        splat(velocity, splatValue, radius * r);
        splat(field, splatValue, radius * r);
      }
      queued.length = 0;
      simEnergy = 1;
    }
    curlPass.uniforms.tVelocity.value = velocity[0].texture; runPass(curlPass, curl);
    vorticityPass.uniforms.tVelocity.value = velocity[0].texture;
    vorticityPass.uniforms.uCurl.value = Math.max(swirl, 0) * 4;
    vorticityPass.uniforms.uDt.value = dt;
    runPass(vorticityPass, velocity[1]); velocity.reverse();
    divergencePass.uniforms.tVelocity.value = velocity[0].texture; runPass(divergencePass, divergence);
    fadePass.uniforms.tSource.value = pressure[0].texture;
    fadePass.uniforms.uFade.value = Math.pow(0.8, dt * 60);
    runPass(fadePass, pressure[1]); pressure.reverse();
    for (let i = 0; i < PRESSURE_STEPS; i++) {
      pressurePass.uniforms.tPressure.value = pressure[0].texture;
      runPass(pressurePass, pressure[1]); pressure.reverse();
    }
    gradientPass.uniforms.tPressure.value = pressure[0].texture;
    gradientPass.uniforms.tVelocity.value = velocity[0].texture;
    runPass(gradientPass, velocity[1]); velocity.reverse();
    const settle = Math.min(Math.max(persistence, 0), 1);
    const frames = dt * 60;
    const flowDecay = Math.pow(0.985 + settle * 0.015, frames);
    const fieldDecay = Math.pow(0.9 + settle * 0.099, frames);
    advectPass.uniforms.tVelocity.value = velocity[0].texture;
    advectPass.uniforms.tSource.value = velocity[0].texture;
    advectPass.uniforms.uDt.value = dt; advectPass.uniforms.uTexel.value = simTexel;
    advectPass.uniforms.uDissipation.value = flowDecay;
    runPass(advectPass, velocity[1]); velocity.reverse();
    advectPass.uniforms.tVelocity.value = velocity[0].texture;
    advectPass.uniforms.tSource.value = field[0].texture;
    advectPass.uniforms.uTexel.value = fieldTexel;
    advectPass.uniforms.uDissipation.value = fieldDecay;
    runPass(advectPass, field[1]); field.reverse();
    simEnergy *= fieldDecay;
    renderer.setRenderTarget(null);
  }

  return {
    compositePass,
    setAspect(next: number) { aspect = next; splatPass.uniforms.uAspect.value = next; },
    queueSplat(x: number, y: number, dx: number, dy: number, r: number) {
      if (queued.length < 64) queued.push([x, y, dx, dy, r]);
    },
    clearSimulation,
    step,
    renderComposite(time: number, glow: number, cursorUv: THREE.Vector2, exposure: number) {
      compositePass.uniforms.tField.value = field[0].texture;
      compositePass.uniforms.uTime.value = time * 0.001;
      compositePass.uniforms.uGlow.value = glow;
      (compositePass.uniforms.uCursor.value as THREE.Vector2).copy(cursorUv);
      compositePass.uniforms.uAspect.value = aspect;
      compositePass.uniforms.uExposure.value = exposure;
      runPass(compositePass, null);
    },
    dispose() {
      quad.dispose(); blankPass.dispose();
      for (const m of [splatPass, curlPass, vorticityPass, divergencePass, pressurePass, gradientPass, advectPass, fadePass, compositePass]) m.dispose();
      for (const t of [...velocity, ...pressure, ...field, divergence, curl]) t.dispose();
    },
  };
}
