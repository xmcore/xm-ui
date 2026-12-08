/** 本机系统音色（Windows SAPI5 / Web Speech）中文名映射与选项构建，全生态共用。 */

export interface SystemVoiceMeta {
  name: string
  gender: 'female' | 'male' | 'unknown'
  zh: boolean
}

export interface SystemVoiceOption {
  value: string
  label: string
  name: string
  gender: SystemVoiceMeta['gender']
  zh: boolean
  icon: string
}

const KNOWN_VOICES: { match: string; name: string; gender: 'female' | 'male'; zh: boolean }[] = [
  { match: 'huihui', name: '慧慧', gender: 'female', zh: true },
  { match: 'kangkang', name: '康康', gender: 'male', zh: true },
  { match: 'yaoyao', name: '瑶瑶', gender: 'female', zh: true },
  { match: 'xiaoxiao', name: '晓晓', gender: 'female', zh: true },
  { match: 'xiaoyi', name: '晓伊', gender: 'female', zh: true },
  { match: 'yunxi', name: '云希', gender: 'male', zh: true },
  { match: 'yunyang', name: '云扬', gender: 'male', zh: true },
  { match: 'yunjian', name: '云健', gender: 'male', zh: true },
  { match: 'zira', name: '齐拉', gender: 'female', zh: false },
  { match: 'david', name: '大卫', gender: 'male', zh: false },
  { match: 'mark', name: '马克', gender: 'male', zh: false },
  { match: 'hazel', name: '海泽尔', gender: 'female', zh: false },
  { match: 'susan', name: '苏珊', gender: 'female', zh: false },
  { match: 'george', name: '乔治', gender: 'male', zh: false },
  { match: 'ravi', name: '拉维', gender: 'male', zh: false },
  { match: 'heera', name: '希拉', gender: 'female', zh: false },
  { match: 'catherine', name: '凯瑟琳', gender: 'female', zh: false },
  { match: 'linda', name: '琳达', gender: 'female', zh: false },
  { match: 'richard', name: '理查德', gender: 'male', zh: false },
]

/** 去掉「Microsoft 」前缀与「 - Chinese (Simplified…)」语言后缀，得到干净音色名 */
export function cleanSystemVoiceName(rawName: string): string {
  return rawName.replace(/^Microsoft\s+/i, '').replace(/\s*-\s*.*$/, '').trim() || rawName
}

export function resolveSystemVoiceMeta(rawName: string, lang = ''): SystemVoiceMeta {
  const lower = rawName.toLowerCase()
  const known = KNOWN_VOICES.find((v) => lower.includes(v.match))
  if (known) return { name: known.name, gender: known.gender, zh: known.zh }
  return {
    name: cleanSystemVoiceName(rawName),
    gender: 'unknown',
    zh: /^zh/i.test(lang) || /chinese|中文/i.test(rawName),
  }
}

export function systemVoiceLabel(meta: SystemVoiceMeta): string {
  const genderText = meta.gender === 'female' ? '女声' : meta.gender === 'male' ? '男声' : '音色'
  return `${meta.name}（${genderText}·${meta.zh ? '中文' : '外文'}）`
}

export function systemVoiceIcon(meta: SystemVoiceMeta): string {
  if (meta.gender === 'female') return 'i-carbon-gender-female'
  if (meta.gender === 'male') return 'i-carbon-gender-male'
  return 'i-carbon-microphone'
}

/** 枚举本机音色：中文在前、去重、带中文名与性别图标。无 Web Speech 环境返回 [] */
export function listSystemVoiceOptions(): SystemVoiceOption[] {
  if (typeof window === 'undefined' || !window.speechSynthesis) return []
  const seen = new Set<string>()
  const options: SystemVoiceOption[] = []
  for (const v of window.speechSynthesis.getVoices()) {
    if (!v.voiceURI || seen.has(v.voiceURI)) continue
    seen.add(v.voiceURI)
    const meta = resolveSystemVoiceMeta(v.name, v.lang)
    options.push({
      value: v.voiceURI,
      label: systemVoiceLabel(meta),
      name: meta.name,
      gender: meta.gender,
      zh: meta.zh,
      icon: systemVoiceIcon(meta),
    })
  }
  return options.sort((a, b) => Number(b.zh) - Number(a.zh) || a.name.localeCompare(b.name, 'zh'))
}