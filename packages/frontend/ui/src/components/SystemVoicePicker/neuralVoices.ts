/** 离线神经音色（sherpa-onnx Kokoro 中文包）元数据。value 统一 `kokoro:<id>` 前缀，Rust 侧按 id 映射 sid。 */

export const NEURAL_VOICE_PREFIX = 'kokoro:'

export interface NeuralVoiceMeta {
  id: string
  name: string
  gender: 'female' | 'male'
  desc: string
}

export const KOKORO_ZH_VOICES: NeuralVoiceMeta[] = [
  { id: 'zf_xiaoxiao', name: '晓晓', gender: 'female', desc: '甜美全能，适合各类播报' },
  { id: 'zf_xiaoyi', name: '晓伊', gender: 'female', desc: '活泼可爱，亲和力强' },
  { id: 'zf_xiaobei', name: '晓北', gender: 'female', desc: '爽朗利落，北方口音' },
  { id: 'zf_xiaoni', name: '晓妮', gender: 'female', desc: '温婉亲切，柔和耐听' },
  { id: 'zm_yunxi', name: '云希', gender: 'male', desc: '阳光朝气，青年男声' },
  { id: 'zm_yunyang', name: '云扬', gender: 'male', desc: '专业知性，新闻播报' },
  { id: 'zm_yunjian', name: '云健', gender: 'male', desc: '稳重磁性，解说旁白' },
  { id: 'zm_yunxia', name: '云夏', gender: 'male', desc: '清朗温和，日常对话' },
]

export function isNeuralVoiceValue(value?: string): boolean {
  return !!value && value.startsWith(NEURAL_VOICE_PREFIX)
}

export function neuralVoiceId(value: string): string {
  return value.slice(NEURAL_VOICE_PREFIX.length)
}

export function neuralVoiceLabel(meta: NeuralVoiceMeta): string {
  return `${meta.name}（${meta.gender === 'female' ? '女声' : '男声'}·神经）`
}

export function neuralVoiceIcon(meta: NeuralVoiceMeta): string {
  return meta.gender === 'female' ? 'i-carbon-gender-female' : 'i-carbon-gender-male'
}