/**
 * WebGL2 GPU 粒子渲染着色器源码
 * Transform Feedback 实现 GPU 侧物理力场运算，零 CPU 开销
 */

/** 物理更新顶点着色器（Transform Feedback 输出新位置与速度） */
export const PHYSICS_VS = `#version 300 es
precision highp float;
in vec2 a_pos;
in vec2 a_vel;
in vec2 a_origin;
out vec2 v_pos;
out vec2 v_vel;
uniform vec2 u_mouse;
uniform float u_down;
uniform float u_radius;
uniform float u_spring;
uniform float u_friction;
uniform float u_speed;
uniform float u_mode;
uniform float u_boost;

void main() {
  vec2 p = a_pos, v = a_vel;
  float mr = u_radius * (u_down > 0.5 ? 1.8 : 1.0);
  float mr2 = mr * mr;
  vec2 dm = u_mouse - p;
  float d2 = dot(dm, dm);
  if (d2 < mr2 && d2 > 0.0) {
    float d = sqrt(d2);
    float f = 1.0 - d / mr;
    vec2 dir = dm / d;
    if (u_mode < 0.5) {
      if (u_down > 0.5) {
        v += dir * f * 3.5 + vec2(-dir.y, dir.x) * f * 2.0;
      } else {
        v -= dir * f * 4.0;
      }
    } else if (u_mode < 1.5) {
      v += dir * f * 2.0;
    } else if (u_mode < 2.5) {
      v -= dir * f * 5.0;
    } else {
      float rx = fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
      float ry = fract(sin(dot(p, vec2(45.123, 23.456))) * 28374.2837);
      v += vec2(rx - 0.5, ry - 0.5) * 12.0 * f;
    }
  }
  vec2 home = a_origin - p;
  v += home * u_spring * u_boost;
  v *= u_friction;
  p += v * u_speed;
  v_pos = p;
  v_vel = v;
}
`

/** 渲染顶点着色器（点精灵） */
export const RENDER_VS = `#version 300 es
precision highp float;
in vec2 a_pos;
in vec4 a_color;
in float a_size;
uniform vec2 u_res;
out vec4 v_color;
void main() {
  vec2 ndc = (a_pos / u_res) * 2.0 - 1.0;
  ndc.y = -ndc.y;
  gl_Position = vec4(ndc, 0.0, 1.0);
  gl_PointSize = max(a_size, 1.0);
  v_color = a_color;
}
`

/** 渲染片段着色器（柔和圆形粒子 + alpha 衰减） */
export const RENDER_FS = `#version 300 es
precision highp float;
in vec4 v_color;
out vec4 fragColor;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = dot(c, c);
  if (d > 0.25) discard;
  float a = 1.0 - smoothstep(0.12, 0.25, d);
  fragColor = vec4(v_color.rgb, v_color.a * a);
}
`

/** 编译着色器工具函数 */
export function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const s = gl.createShader(type)
  if (!s) return null
  gl.shaderSource(s, src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.error('[WebGL] shader compile:', gl.getShaderInfoLog(s))
    gl.deleteShader(s)
    return null
  }
  return s
}

/** 创建着色器程序 */
export function createProgram(
  gl: WebGL2RenderingContext, vs: string, fs: string, tfVaryings?: string[]
): WebGLProgram | null {
  const vsh = compileShader(gl, gl.VERTEX_SHADER, vs)
  const fsh = compileShader(gl, gl.FRAGMENT_SHADER, fs)
  if (!vsh || !fsh) return null
  const prog = gl.createProgram()!
  gl.attachShader(prog, vsh)
  gl.attachShader(prog, fsh)
  if (tfVaryings) {
    gl.transformFeedbackVaryings(prog, tfVaryings, gl.SEPARATE_ATTRIBS)
  }
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.error('[WebGL] link:', gl.getProgramInfoLog(prog))
    gl.deleteProgram(prog)
    return null
  }
  gl.deleteShader(vsh)
  gl.deleteShader(fsh)
  return prog
}
