import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../../hooks/useInteractions';

const VERTEX_SHADER = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform vec3 u_accent;
uniform float u_scroll;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = rot * p * 2.0 + vec2(3.1);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  uv.y += u_scroll * 0.35;
  vec2 m = (u_mouse - 0.5) * vec2(u_res.x / u_res.y, 1.0);
  float t = u_time * 0.05;

  vec2 q = vec2(fbm(uv * 1.5 + t), fbm(uv * 1.5 - t * 0.7));
  vec2 r = vec2(
    fbm(uv * 2.1 + q * 1.9 + vec2(1.7, 9.2) + t * 0.5),
    fbm(uv * 2.1 + q * 1.9 + vec2(8.3, 2.8) - t * 0.4)
  );
  float f = fbm(uv * 1.9 + r * 1.7);
  float glow = smoothstep(0.34, 0.96, f);

  float mouseGlow = exp(-3.2 * length(uv - m)) * 0.3;
  float horizon = exp(-pow((uv.y + 0.42) * 2.6, 2.0)) * 0.16;
  float sparks = pow(noise(uv * 9.0 + vec2(t * 2.0, -t)), 9.0) * 0.9;

  vec3 base = mix(vec3(0.018, 0.018, 0.021), vec3(0.042, 0.040, 0.048), uv.y + 0.5);
  vec3 col = base;
  col += u_accent * 0.32 * pow(glow, 2.1) * 0.85;
  col += u_accent * pow(glow, 5.0) * 0.95;
  col += u_accent * mouseGlow * (0.4 + 0.6 * glow);
  col += u_accent * horizon;
  col += vec3(1.0, 0.45, 0.35) * sparks;

  float bands = smoothstep(0.48, 0.5, abs(fract(f * 5.0 - t * 1.6) - 0.5));
  col += u_accent * (1.0 - bands) * 0.025;

  float vig = smoothstep(1.35, 0.3, length(uv * vec2(0.85, 1.0)));
  col *= vig;
  gl_FragColor = vec4(col, 1.0);
}
`;

function hexToVec3(hex: string): [number, number, number] {
  const value = hex.replace('#', '');
  return [
    parseInt(value.slice(0, 2), 16) / 255,
    parseInt(value.slice(2, 4), 16) / 255,
    parseInt(value.slice(4, 6), 16) / 255,
  ];
}

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

interface WebGLBackgroundProps {
  accent: string;
  className?: string;
}

/** Живой фон всей страницы: DPR-aware, пауза вне вкладки, graceful fallback. */
export function WebGLBackground({ accent, className }: WebGLBackgroundProps): JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', {
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
    });
    if (!gl) {
      setFailed(true);
      return;
    }
    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    const program = gl.createProgram();
    if (!vs || !fs || !program) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      if (program) gl.deleteProgram(program);
      setFailed(true);
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      setFailed(true);
      return;
    }
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, 'a_pos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, 'u_res');
    const uTime = gl.getUniformLocation(program, 'u_time');
    const uMouse = gl.getUniformLocation(program, 'u_mouse');
    const uAccent = gl.getUniformLocation(program, 'u_accent');
    const uScroll = gl.getUniformLocation(program, 'u_scroll');
    const [ar, ag, ab] = hexToVec3(accent);
    gl.uniform3f(uAccent, ar, ag, ab);

    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    const startedAt = performance.now();
    let raf = 0;
    let running = false;
    let pageVisible = document.visibilityState === 'visible';

    const render = (time: number): void => {
      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;
      const scroll = Math.min(2, window.scrollY / Math.max(1, window.innerHeight));
      gl.uniform1f(uTime, time);
      gl.uniform1f(uScroll, scroll);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const resize = (): void => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      if (reduced) render(8);
    };

    const loop = (): void => {
      if (!running) return;
      render((performance.now() - startedAt) / 1000);
      raf = requestAnimationFrame(loop);
    };

    const updateRunning = (): void => {
      const shouldRun = pageVisible && !reduced;
      if (shouldRun && !running) {
        running = true;
        raf = requestAnimationFrame(loop);
      } else if (!shouldRun && running) {
        running = false;
        cancelAnimationFrame(raf);
      }
    };

    const onPointerMove = (event: PointerEvent): void => {
      mouse.tx = event.clientX / Math.max(1, window.innerWidth);
      mouse.ty = 1 - event.clientY / Math.max(1, window.innerHeight);
    };
    const onVisibility = (): void => {
      pageVisible = document.visibilityState === 'visible';
      updateRunning();
    };

    const ro = new ResizeObserver(() => resize());
    ro.observe(canvas);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    resize();
    render(8);
    updateRunning();

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', onVisibility);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [accent, reduced]);

  if (failed) {
    return (
      <div
        className={className}
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(60% 80% at 70% 20%, rgb(var(--accent-deep) / 0.5), transparent 70%), radial-gradient(50% 60% at 20% 80%, rgb(var(--accent-primary) / 0.15), transparent 70%), rgb(var(--bg-primary))',
        }}
      />
    );
  }

  return (
    <canvas
      key={`${accent}-${String(reduced)}`}
      ref={canvasRef}
      className={className}
      aria-hidden="true"
    />
  );
}