/**
 * 星际轨道零件 5: 极客着色器代码浮层投影零件 (CodeOverlayPart)
 * Canvas 高效字面量滚屏渲染，再现 Python/GLSL 星际轨道矩阵构建过程
 * 遵循规范：单文件 <= 300 行死锁红线、零 Emoji、零斜杠透明度
 */
import { CodeOverlayConfig } from '../../engines/cosmicOrbitTypes'

const SHADER_SOURCE_LINES = [
  '#version 450 core',
  'layout(location=0) in vec3 inPosition;',
  'layout(location=1) in vec4 inColor;',
  'layout(location=4) in vec4 m0;',
  'layout(location=5) in vec4 m1;',
  'uniform mat4 u_Projection;',
  'uniform mat4 u_View;',
  'out vec3 v_Normal;',
  '',
  'void main() {',
  '    mat4 M = mat4(m0, m1, vec4(0,0,1,0), vec4(0,0,0,1));',
  '    vec3 wp = (M * vec4(inPosition, 1.0)).xyz;',
  '    v_Normal = normalize(mat3(M) * inPosition);',
  '    gl_Position = u_Projection * u_View * vec4(wp, 1.0);',
  '}',
  '// --- FS Fragment Shader ---',
  '#version 330',
  'in vec3 v_Normal;',
  'uniform vec3 u_LightDir;',
  'uniform vec4 u_OrbitColor;',
  'out vec4 fragColor;',
  '',
  'void main() {',
  '    vec3 n = normalize(v_Normal);',
  '    float d = abs(dot(n, u_LightDir));',
  '    float h = 0.5 + 0.5 * n.y;',
  '    vec3 amb = mix(vec3(0.15, 0.18, 0.28), vec3(0.55, 0.60, 0.78), h);',
  '    fragColor = vec4(u_OrbitColor.rgb * (amb + 0.5 * vec3(1.0, 0.95, 0.8) * d), 0.92);',
  '}',
  'def compute_orbital_resonance(t, radius, pitch):',
  '    yaw = np.sin(t * 0.12) * np.pi * 0.25',
  '    return rotate_euler(radius, pitch, yaw)',
]

export class CodeOverlayPart {
  private scrollOffset = 0

  constructor(private config: CodeOverlayConfig) {}

  public setConfig(config: CodeOverlayConfig) {
    this.config = config
  }

  public update(dt: number) {
    if (!this.config.enabled) return
    this.scrollOffset += dt * this.config.scrollSpeed * 18
    const totalHeight = SHADER_SOURCE_LINES.length * (this.config.fontSize + 6)
    if (this.scrollOffset > totalHeight) {
      this.scrollOffset = 0
    }
  }

  public render(ctx: CanvasRenderingContext2D, width: number, height: number) {
    if (!this.config.enabled || width < 500) return
    ctx.save()

    const lineHeight = this.config.fontSize + 7
    const startX = 32
    const startY = 48 - (this.scrollOffset % (SHADER_SOURCE_LINES.length * lineHeight))
    const totalLines = SHADER_SOURCE_LINES.length

    ctx.font = `${this.config.fontSize}px 'JetBrains Mono', 'Fira Code', 'Consolas', monospace`
    ctx.textBaseline = 'top'

    // 双重循环保证上下无缝循环滚屏
    for (let loop = 0; loop < 2; loop++) {
      const baseY = startY + loop * (totalLines * lineHeight)
      for (let i = 0; i < totalLines; i++) {
        const y = baseY + i * lineHeight
        if (y < -30 || y > height + 30) continue

        // 视口边缘上下平滑渐变消隐
        let lineAlpha = this.config.opacity
        if (y < 120) lineAlpha *= Math.max(0, (y - 30) / 90)
        if (y > height - 120) lineAlpha *= Math.max(0, (height - y) / 120)

        // 1. 渲染代码行号
        const lineNo = (i + 1).toString().padStart(2, ' ')
        ctx.fillStyle = 'rgba(148, 163, 184, 0.35)'
        ctx.globalAlpha = lineAlpha * 0.6
        ctx.fillText(lineNo, startX, y)

        // 2. 渲染代码文本
        const text = SHADER_SOURCE_LINES[i]
        const isComment = text.startsWith('//')
        const isKeyword = text.startsWith('#') || text.startsWith('void') || text.startsWith('def') || text.startsWith('return')
        const isLayout = text.startsWith('layout') || text.startsWith('uniform')

        let textColor = this.config.color
        if (isComment) textColor = '#94a3b8'
        else if (isKeyword) textColor = '#c084fc'
        else if (isLayout) textColor = '#38bdf8'

        ctx.fillStyle = textColor
        ctx.globalAlpha = lineAlpha * (isComment ? 0.5 : 0.85)
        ctx.fillText(text, startX + 32, y)
      }
    }

    ctx.restore()
  }
}
