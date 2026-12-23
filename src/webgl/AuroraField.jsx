import { useEffect, useRef } from 'react';
import { FRAG, VERT } from './auroraShaders';

/* Reads the aurora colour stops off CSS custom properties, so the palette has
   one home (signal.css) and a theme could restyle the field without touching
   the shader. */
function readStops() {
  const cs = getComputedStyle(document.documentElement);
  const triple = (name, fallback) => {
    const raw = cs.getPropertyValue(name).trim();
    const parts = raw.split(/\s+/).map(Number);
    return parts.length === 3 && parts.every((n) => Number.isFinite(n)) ? parts : fallback;
  };
  return [
    triple('--aurora-1', [0.102, 0.075, 0.247]),
    triple('--aurora-2', [0.353, 0.247, 0.69]),
    triple('--aurora-3', [0.765, 0.396, 0.255]),
    triple('--aurora-4', [0.043, 0.039, 0.071]),
  ];
}

function compile(gl, type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(sh);
    gl.deleteShader(sh);
    throw new Error(log || 'shader compile failed');
  }
  return sh;
}

/* Where along the lower-left to upper-right diagonal (0 to 1) the shader's
   brightness ceiling starts and finishes lifting. It is read off the
   `--aurora-open` custom property because how much of a tile its copy leaves
   free depends on the layout, and the breakpoints live in the stylesheet. */
const CLOSED = [2, 3];
function readOpen(el) {
  const parts = getComputedStyle(el).getPropertyValue('--aurora-open').trim().split(/\s+/).map(Number);
  return parts.length === 2 && parts.every((n) => Number.isFinite(n)) ? parts : CLOSED;
}

/* The field fills whatever positioned box it is put in; the hero tiles give it
   one. */
export default function AuroraField() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const reduce =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const gl = canvas.getContext('webgl2', {
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    });

    // No WebGL2, or a context the GPU dropped? The CSS gradient underneath
    // the canvas is the fallback.
    if (!gl || gl.isContextLost()) {
      canvas.style.display = 'none';
      return undefined;
    }
    canvas.style.display = '';

    let program;
    try {
      const vs = compile(gl, gl.VERTEX_SHADER, VERT);
      const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
      program = gl.createProgram();
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(program) || 'link failed');
      }
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    } catch (err) {
      if (import.meta.env.DEV) console.warn('[aurora]', err);
      canvas.style.display = 'none';
      return undefined;
    }

    gl.useProgram(program);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const aPos = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const u = {};
    ['uRes', 'uTime', 'uColor1', 'uColor2', 'uColor3', 'uColor4', 'uOpen'].forEach((n) => {
      u[n] = gl.getUniformLocation(program, n);
    });

    let stops = readStops();
    let open = CLOSED;
    let raf = 0;
    let visible = !document.hidden;
    let onScreen = true;
    let width = 0;
    let height = 0;

    const dpr = () => Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.25 : 1.6);

    /* Under reduced motion the loop stops after one frame, and it also stops
       while the tab is hidden or the tile is scrolled away, so anything that
       changes what should be on screen has to ask for a repaint. A no-op
       while the loop is already running. */
    const requestFrame = () => {
      if (!raf && visible && onScreen) raf = requestAnimationFrame(frame);
    };

    const resize = () => {
      /* The stylesheet moves the open range at a breakpoint, and the tile can
         cross one without its backing store changing size, so a new range
         asks for a repaint itself. */
      const next = readOpen(canvas);
      if (next[0] !== open[0] || next[1] !== open[1]) {
        open = next;
        requestFrame();
      }
      const r = dpr();
      const w = Math.round(canvas.clientWidth * r);
      const h = Math.round(canvas.clientHeight * r);
      if (w === width && h === height) return;
      width = w;
      height = h;
      // resizing the backing store clears it, so it must be redrawn
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      requestFrame();
    };

    const onVisibility = () => {
      visible = !document.hidden;
      requestFrame();
    };

    // a theme flip may rewrite the CSS custom properties; re-read them, then
    // ask for a repaint so a stopped reduced-motion loop picks up the palette
    const themeObserver = new MutationObserver(() => {
      stops = readStops();
      requestFrame();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    /* ResizeObserver catches layout-driven size changes the window event
       misses, but constructing it unguarded throws where it is unavailable
       and takes the whole field down. */
    let ro = null;
    if (typeof ResizeObserver === 'function') {
      ro = new ResizeObserver(resize);
      ro.observe(canvas);
    } else {
      window.addEventListener('resize', resize);
    }

    /* The field is one tile, not the page, so there is nothing to draw once it
       has scrolled away. Without IntersectionObserver it simply keeps drawing. */
    let io = null;
    if (typeof IntersectionObserver === 'function') {
      io = new IntersectionObserver(([entry]) => {
        onScreen = entry.isIntersecting;
        requestFrame();
      });
      io.observe(canvas);
    }

    document.addEventListener('visibilitychange', onVisibility);

    resize();

    const start = performance.now();

    function frame(now) {
      raf = 0;
      if (!visible || !onScreen) return;

      /* Time zero is the frame the design was drawn with, so it is where the
         loop starts and the one frame a reduced-motion visitor gets. */
      const t = reduce ? 0 : (now - start) / 1000;

      gl.uniform2f(u.uRes, width, height);
      gl.uniform1f(u.uTime, t);
      gl.uniform3fv(u.uColor1, stops[0]);
      gl.uniform3fv(u.uColor2, stops[1]);
      gl.uniform3fv(u.uColor3, stops[2]);
      gl.uniform3fv(u.uColor4, stops[3]);
      gl.uniform2f(u.uOpen, open[0], open[1]);

      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // reduced motion: draw once, then idle until something wakes us
      if (reduce) return;
      raf = requestAnimationFrame(frame);
    }

    /* Start through requestFrame, not a bare requestAnimationFrame: the
       resize() call above may already have queued one, and overwriting `raf`
       here would orphan it. An orphan survives cleanup and then runs against
       the *next* mount's program, which WebGL rejects as "location is not
       from the associated program". */
    requestFrame();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
      else window.removeEventListener('resize', resize);
      if (io) io.disconnect();
      themeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      gl.deleteProgram(program);
      gl.deleteBuffer(buf);
      // Deliberately no loseContext() here: getContext() on the same canvas
      // returns the *same* context object, so losing it on unmount leaves a
      // dead context for the next mount (React StrictMode remounts in dev).
    };
  }, []);

  return (
    <div className="aurora" aria-hidden="true">
      <canvas ref={canvasRef} className="aurora__canvas" />
    </div>
  );
}
