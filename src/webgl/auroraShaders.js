/* Fullscreen-triangle aurora field, drawn inside a hero tile.

   The fragment shader is the design's own: three octaves of summed sines,
   domain-warped twice into a flow field, read through a four-stop cyclic
   palette, with a highlight where the warp is strongest and a static grain.
   Its tuning values (speed, flow direction, turbulence, detail, grain) are the
   design's defaults, written as constants because nothing here changes them.

   Two things differ from the shader as it was handed over, both because white
   copy sits on this field:

   - The palette is read at `gradient * 0.3 + flow`, without the bare `+ t` the
     source adds. With it the whole tile walks through all four stops every
     five seconds, the hot stop included, so the copy would spend a second of
     each cycle on solid orange. Time still drives the flow and the drift, so
     the field moves; it just keeps the arrangement the design was drawn in.
   - The last step is a brightness ceiling. Under the copy no pixel is allowed
     past CEILING in relative luminance, which is what holds the smallest text
     on the tile at AA contrast on every frame rather than on most of them. The
     ceiling lifts along the flow diagonal between `uOpen.x` and `uOpen.y`, so
     the corner the copy never reaches keeps its full highlights. A hot ribbon
     that crosses the copy is dimmed, never clipped to a flat colour. */

export const VERT = `#version 300 es
in vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

export const FRAG = `#version 300 es
precision highp float;

uniform vec2  uRes;
uniform float uTime;
uniform vec3  uColor1;
uniform vec3  uColor2;
uniform vec3  uColor3;
uniform vec3  uColor4;
uniform vec2  uOpen;   // diagonal positions where the ceiling starts and ends lifting

out vec4 fragColor;

const float SPEED = 0.2;
const float ANGLE = 45.0;
const float TURBULENCE = 0.6;
const float DETAIL = 0.55;
const float GRAIN_AMOUNT = 0.04;
const float CEILING = 0.1;
const vec3  LUMA = vec3(0.2126, 0.7152, 0.0722);

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

float octave(vec2 p, float t) {
  float v = sin(p.x * 3.0 + t);
  v += sin(p.y * 3.7 - t * 0.8);
  v += sin((p.x + p.y) * 2.3 + t * 0.6);
  v += sin(length(p - 0.5) * 6.0 - t);
  return v * 0.25;
}

float fbm(vec2 p, float t) {
  float v = 0.0;
  float amp = 0.65;
  for (int i = 0; i < 3; i++) {
    v += octave(p, t) * amp;
    p *= 2.0;
    t *= 1.2;
    amp *= 0.5;
  }
  return v;
}

float flowField(vec2 p, float t, out float warp) {
  vec2 q = vec2(fbm(p, t), fbm(p + vec2(5.2, 1.3), t));
  vec2 r = vec2(
    fbm(p + 1.8 * q + vec2(1.7, 9.2), t * 0.6),
    fbm(p + 1.8 * q + vec2(8.3, 2.8), t * 0.6)
  );
  warp = length(r);
  return fbm(p + 2.0 * r, t);
}

float ease(float x) {
  return x * x * x * (x * (x * 6.0 - 15.0) + 10.0);
}

vec3 paletteColor(float t) {
  float seg = fract(t) * 4.0;
  float f = ease(fract(seg));
  if (seg < 1.0) return mix(uColor1, uColor2, f);
  if (seg < 2.0) return mix(uColor2, uColor3, f);
  if (seg < 3.0) return mix(uColor3, uColor4, f);
  return mix(uColor4, uColor1, f);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;

  float angle = radians(ANGLE);
  vec2 dir = vec2(cos(angle), sin(angle));
  float gradient = dot(uv - 0.5, dir) + 0.5;

  float t = uTime * SPEED;
  vec2 drift = dir * 0.5 * t;
  float warp;
  float flow = flowField(uv * DETAIL + drift + ANGLE, t, warp) * TURBULENCE;

  vec3 color = paletteColor(gradient * 0.3 + flow);
  color += smoothstep(0.5, 1.4, warp) * 0.18 * vec3(0.9, 0.95, 1.0);
  color *= 0.78 + 0.22 * smoothstep(1.3, 0.0, warp);
  color += (hash(gl_FragCoord.xy) - 0.5) * GRAIN_AMOUNT;
  color = clamp(color, 0.0, 1.0);

  // Brightness ceiling, applied after the grain so it is a hard bound. The
  // scale is worked out in linear light and applied to all three channels, so
  // a capped pixel keeps its hue.
  float lum = dot(pow(color, vec3(2.2)), LUMA);
  float cap = mix(CEILING, 1.0, smoothstep(uOpen.x, uOpen.y, gradient));
  color *= pow(min(1.0, cap / max(lum, 0.0001)), 1.0 / 2.2);

  fragColor = vec4(color, 1.0);
}`;
