/**
 * particlesEngine.ts — 2D 粒子主引擎 (收束转发入口)
 * 核心逻辑已按照 page-modular.md 规范解耦收束至 particlesEngine/ 目录
 */
export * from './particlesEngine/index';
export { initParticlesEngine, hexToRgb, ALL_2D_PARTICLE_TYPES } from './particlesEngine/index';
