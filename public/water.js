// Moving water: drifting ripples, a pale shallow edge and foam that rolls in towards the shore.
import { T, clock } from './kit.js'

const area = [-44, 44, -36, 28]
const low = -1,
  range = 7
// The shader needs to know how far each point is from land. Bake that into a small texture.
function depthMap(depth) {
  const [x0, x1, z0, z1] = area,
    w = 352,
    h = 256,
    canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const p = canvas.getContext('2d'),
    data = p.createImageData(w, h)
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const d = depth(x0 + ((i + 0.5) / w) * (x1 - x0), z0 + ((j + 0.5) / h) * (z1 - z0)),
        v = Math.max(0, Math.min(255, ((d - low) / range) * 255)),
        k = (j * w + i) * 4
      data.data[k] = data.data[k + 1] = data.data[k + 2] = v
      data.data[k + 3] = 255
    }
  p.putImageData(data, 0, 0)
  return new T.CanvasTexture(canvas)
}
const vec = (hex) => {
  const { r, g, b } = new T.Color(hex)
  return new T.Vector3(r, g, b)
}
// depth(x, z) is the distance offshore. flow moves the ripples along, for rivers.
export function water(
  depth,
  { color, shallow = color, light, dark, foam = '#ffffff', flow = [0.12, 0.05], edge = 1.25 },
) {
  const material = new T.MeshLambertMaterial({ color: '#ffffff', map: depthMap(depth) })
  const uniforms = {
    uT: clock,
    uDeep: { value: vec(color) },
    uShallow: { value: vec(shallow) },
    uLight: { value: vec(light) },
    uDark: { value: vec(dark) },
    uFoam: { value: vec(foam) },
    uFlow: { value: new T.Vector3(flow[0], flow[1], edge) },
  }
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vPlace;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPlace = position.xz;')
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec2 vPlace;
        uniform float uT;
        uniform vec3 uDeep, uShallow, uLight, uDark, uFoam, uFlow;
        vec2 spot(vec2 p) {
          return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453);
        }
        // Bright lines where two drifting cells meet, like light on a pool
        float net(vec2 p) {
          vec2 cell = floor(p), f = p - cell;
          float a = 8.0, b = 8.0;
          for (int j = -1; j <= 1; j++)
            for (int i = -1; i <= 1; i++) {
              vec2 g = vec2(float(i), float(j)), o = spot(cell + g);
              o = 0.5 + 0.42 * sin(uT * 0.85 + 6.2831 * o);
              vec2 r = g + o - f;
              float d = dot(r, r);
              if (d < a) { b = a; a = d; } else if (d < b) b = d;
            }
          return sqrt(b) - sqrt(a);
        }`,
      )
      .replace(
        '#include <map_fragment>',
        `{
          vec2 p = vPlace;
          float inside = step(abs(p.x), 43.8) * step(abs(p.y + 4.0), 31.8);
          float d = mix(6.0, texture2D(map, vec2((p.x + 44.0) / 88.0, (28.0 - p.y) / 64.0)).r * ${range}.0 - ${-low}.0, inside);
          float wob = 0.5 + 0.5 * sin(p.x * 1.3 + sin(p.y * 1.7) * 1.2 + uT * 0.35);
          vec2 q = p - uFlow.xy * uT * 2.4;
          q += 0.22 * vec2(sin(p.y * 1.3 + uT * 0.6), cos(p.x * 1.1 - uT * 0.5));
          float swell = sin(q.x * 0.42 + q.y * 0.3 + uT * 0.45) * sin(q.y * 0.62 - uT * 0.32 + q.x * 0.13);
          vec3 tone = mix(uDeep, uDark, smoothstep(0.05, 0.9, swell) * 0.4);
          tone = mix(tone, uLight, smoothstep(0.15, 0.95, -swell) * 0.22);
          float near = 1.0 - smoothstep(uFlow.z - 0.06, uFlow.z + 0.06, d - wob * 0.55);
          tone = mix(tone, uShallow, near);
          float lines = 1.0 - smoothstep(0.02, 0.075, net(q * vec2(0.82, 1.45)));
          float patchy = smoothstep(0.0, 1.3, sin(p.x * 0.43 + uT * 0.12) + cos(p.y * 0.61 - uT * 0.09 + p.x * 0.25));
          tone = mix(tone, uLight, lines * 0.62 * patchy);
          // Waves break in two sets, fading out as they form
          for (int k = 0; k < 2; k++) {
            float s = fract(uT * 0.11 + float(k) * 0.5);
            float at = (1.0 - s) * (uFlow.z + 0.5) + 0.1 * sin(p.x * 2.1 + p.y * 1.6 + float(k) * 2.0);
            float crest = 1.0 - smoothstep(0.03, 0.09, abs(d - at));
            crest *= smoothstep(-0.7, 0.2, sin(p.x * 1.1 - p.y * 0.9 + float(k) * 4.0 + uT * 0.2));
            tone = mix(tone, uFoam, crest * smoothstep(0.0, 0.45, s) * 0.8);
          }
          tone = mix(tone, uFoam, (1.0 - smoothstep(0.1, 0.17, d - 0.07 * sin(uT * 1.2 + p.x * 2.3 + p.y))) * 0.85);
          diffuseColor.rgb = tone;
        }`,
      )
  }
  return material
}
