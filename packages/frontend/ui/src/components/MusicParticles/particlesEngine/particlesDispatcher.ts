import { ParticleEffectType, EngineContext } from '../types';
import { tickOrbit, tickFountain, tickAurora, tickExplode, tickMeteor } from '../effectsGroupA';
import { tickWave, tickFireflies, tickVortex, tickSnow, tickSpark } from '../effectsGroupB';
import { tickPlasmaHalo, tickHologramMatrix, tickSuperstringVibe, tickSolarFlare, tickQuantumTunnel } from '../effectsGroupC';
import { tickCrystalShatter, tickNebulaRibbon, tickCosmicDust, tickPulseSonar, tickPrismRainbow } from '../effectsGroupD';
import { tickHyperWarp, tickDeepseaJellyfish, tickGoldenAutumn, tickCherryBlossom, tickQuantumFusion } from '../effectsGroupE';
import { tickCrystalButterfly, tickSupernovaShock, tickMagicAstrolabe, tickLightningStorm, tickPhoenixFlame } from '../effectsGroupF';
import { tickLoveHeartbeat, tickDreamyBubbles } from '../effectsGroupRomance';
import { tickHexaOrbitGravity } from '../effectsHexaOrbit';
import { tickLyricSingularity } from '../lyricParticleEffect';

export function dispatchParticleEffect(
  activeType: ParticleEffectType,
  engineCtx: EngineContext,
  pulseFactor: number
) {
  switch (activeType) {
    case 'orbit': tickOrbit(engineCtx, pulseFactor); break;
    case 'fountain': tickFountain(engineCtx, pulseFactor); break;
    case 'aurora': tickAurora(engineCtx, pulseFactor); break;
    case 'explode': tickExplode(engineCtx, pulseFactor); break;
    case 'meteor': tickMeteor(engineCtx, pulseFactor); break;
    case 'wave': tickWave(engineCtx, pulseFactor); break;
    case 'fireflies': tickFireflies(engineCtx, pulseFactor); break;
    case 'vortex': tickVortex(engineCtx, pulseFactor); break;
    case 'snow': tickSnow(engineCtx, pulseFactor); break;
    case 'spark': tickSpark(engineCtx, pulseFactor); break;
    case 'plasma_halo': tickPlasmaHalo(engineCtx, pulseFactor); break;
    case 'hologram_matrix': tickHologramMatrix(engineCtx, pulseFactor); break;
    case 'superstring_vibe': tickSuperstringVibe(engineCtx, pulseFactor); break;
    case 'solar_flare': tickSolarFlare(engineCtx, pulseFactor); break;
    case 'quantum_tunnel': tickQuantumTunnel(engineCtx, pulseFactor); break;
    case 'crystal_shatter': tickCrystalShatter(engineCtx, pulseFactor); break;
    case 'nebula_ribbon': tickNebulaRibbon(engineCtx, pulseFactor); break;
    case 'cosmic_dust': tickCosmicDust(engineCtx, pulseFactor); break;
    case 'pulse_sonar': tickPulseSonar(engineCtx, pulseFactor); break;
    case 'prism_rainbow': tickPrismRainbow(engineCtx, pulseFactor); break;
    case 'hyper_warp': tickHyperWarp(engineCtx, pulseFactor); break;
    case 'deepsea_jellyfish': tickDeepseaJellyfish(engineCtx, pulseFactor); break;
    case 'golden_autumn': tickGoldenAutumn(engineCtx, pulseFactor); break;
    case 'cherry_blossom': tickCherryBlossom(engineCtx, pulseFactor); break;
    case 'quantum_fusion': tickQuantumFusion(engineCtx, pulseFactor); break;
    case 'crystal_butterfly': tickCrystalButterfly(engineCtx, pulseFactor); break;
    case 'supernova_shock': tickSupernovaShock(engineCtx, pulseFactor); break;
    case 'magic_astrolabe': tickMagicAstrolabe(engineCtx, pulseFactor); break;
    case 'lightning_storm': tickLightningStorm(engineCtx, pulseFactor); break;
    case 'phoenix_flame': tickPhoenixFlame(engineCtx, pulseFactor); break;
    case 'love_heartbeat': tickLoveHeartbeat(engineCtx, pulseFactor); break;
    case 'dreamy_bubbles': tickDreamyBubbles(engineCtx, pulseFactor); break;
    case 'hexa_orbit_gravity': tickHexaOrbitGravity(engineCtx, pulseFactor); break;
    case 'lyric_singularity': tickLyricSingularity(engineCtx, pulseFactor); break;
    default: tickOrbit(engineCtx, pulseFactor); break;
  }
}
