import { T, maker, place } from './kit.js'
export const looks = [
  // complexion, hair, shirt, trousers, accessories
  ['#b56840', '#2b2031', '#ffb31d', '#334869', '#43405d'],
  ['#99502f', '#321e2b', '#e94437', '#427e9e', '#ffe18e'],
  ['#ad603a', '#291c27', '#447cbd', '#283a5d', '#ff6243'],
  ['#cf7f51', '#613775', '#437769', '#343247', '#ffd673'],
  ['#783821', '#231c2a', '#36a781', '#e5bd8d', '#28305c'],
  ['#c37746', '#291c27', '#34b4ab', '#267c88', '#ffffff'],
  ['#ba6942', '#352536', '#66c8a0', '#f99356', '#ffe664'],
  ['#934627', '#301b22', '#b16cce', '#3a486a', '#fff4dd'],
  ['#a65638', '#281d31', '#db5443', '#3b3e62', '#ffc247'],
  ['#d58958', '#9d4834', '#e58bb0', '#502d6b', '#e54e55'],
  ['#854329', '#332b36', '#ffc65a', '#435780', '#ffab13'],
  ['#ac694b', '#29243e', '#3e51b1', '#23203d', '#41dfdb'],
  ['#9e5739', '#3b2224', '#ee774f', '#44546d', '#e8c488'],
  ['#d48d54', '#45202e', '#fff2d9', '#0a8875', '#de404b'],
  ['#85472a', '#301e2b', '#7155b9', '#383255', '#ffb433'],
  ['#aa5736', '#182536', '#298f98', '#ffd481', '#ff67ae'],
]
export function character(i) {
  const [skin, hair, shirt, pants, a] = looks[i],
    dark = '#261929',
    milk = '#fff4dd',
    gold = '#ffc849'
  const root = new T.Group(),
    body = new T.Group(),
    limbs = []
  root.add(body)
  const { soft, smooth, disc, ball, box, ring, assemble } = maker()
  // A little jacket with a separate collar, waistband and fabric seams.
  soft(0, 1.18, 0, 0.87, 0.89, 0.49, shirt)
  soft(0, 0.805, 0, 0.79, 0.27, 0.45, pants)
  disc(0, 1.65, 0, 0.33, 0.35, 0.33, skin)
  soft(0, 1.58, 0.01, 0.47, 0.11, 0.49, i === 5 ? a : milk)
  const jacket = [0, 2, 8, 10, 12, 14].includes(i)
  if (jacket) {
    box(0, 1.215, 0.251, 0.31, 0.73, 0.02, milk)
    for (const k of [-1, 1]) {
      soft(0.185 * k, 1.46, 0.263, 0.103, 0.36, 0.044, shirt, 0, 0, -k * 0.23)
      box(k * 0.29, 1.18, 0.251, 0.17, 0.118, 0.026, shirt)
      box(k * 0.29, 1.23, 0.267, 0.17, 0.025, 0.02, milk)
    }
  }
  if (i === 4)
    for (let j = 0; j < 4; j++) {
      box(0, 0.93 + j * 0.18, 0.25, 0.82, 0.042, 0.01, '#237665')
      box(-0.3 + j * 0.2, 1.18, 0.251, 0.044, 0.78, 0.01, '#276655')
    }
  if (i === 7 || i === 10) {
    soft(0, 1.02, 0.26, 0.64, 0.69, 0.05, i === 7 ? a : pants)
    for (const k of [-1, 1]) box(k * 0.22, 1.46, 0.25, 0.084, 0.31, 0.03, i === 7 ? a : pants)
  }
  if (i === 5) {
    for (const k of [-1, 1]) box(k * 0.14, 1.39, 0.27, 0.032, 0.42, 0.03, dark, 0, 0, -k * 0.25)
    ball(0.1, 1.15, 0.28, 0.15, 0.15, 0.05, milk)
  }
  if (i === 6 || i === 13 || i === 15)
    for (let j = 0; j < 6; j++)
      box(((j % 3) - 1) * 0.25, 1.1 + (j % 2) * 0.26, 0.25, 0.06, 0.12, 0.02, a, 0, 0, 0.59)
  if ([1, 3, 8, 9, 11, 12, 14, 15].includes(i)) {
    soft(0, 1.2, 0.259, 0.096, 1.06, 0.05, dark, 0, 0, 0.77)
    soft(0.23, 0.95, 0.31, 0.44, 0.32, 0.17, i === 1 ? dark : a)
    if (i === 1) {
      disc(0.23, 0.95, 0.414, 0.245, 0.11, 0.245, '#9b9aab', Math.PI / 2)
      disc(0.23, 0.95, 0.48, 0.18, 0.04, 0.18, dark, Math.PI / 2)
    } else box(0.23, 1, 0.403, 0.35, 0.024, 0.02, milk)
  }
  if (i === 0) {
    for (const k of [-1, 1]) {
      soft(k * 0.316, 1.42, 0.24, 0.245, 0.31, 0.26, dark)
      disc(k * 0.318, 1.42, 0.393, 0.166, 0.034, 0.166, a, Math.PI / 2)
    }
  }
  if (i === 12) {
    soft(0, 1.18, -0.4, 0.9, 1, 0.52, '#576f56')
    soft(0, 1.52, -0.46, 0.91, 0.18, 0.57, a)
  }
  // Faces, brows, eyes, ears, and a different silhouette for each hairstyle.
  const y = 2.2
  smooth(0, y, 0, 1.28, 1.13, 1.055, skin)
  for (const k of [-1, 1]) {
    ball(k * 0.632, y - 0.097, 0, 0.208, 0.305, 0.22, skin)
    soft(k * 0.254, y - 0.025, 0.525, 0.108, 0.162, 0.051, dark)
    ball(k * 0.254 - 0.015, y + 0.018, 0.553, 0.039, 0.04, 0.019, milk)
    soft(0.258 * k, y + 0.15, 0.524, 0.21, 0.053, 0.049, hair, 0, 0, k * 0.07)
    ball(k * 0.39, y - 0.165, 0.49, 0.16, 0.067, 0.044, '#cc6955')
    if ([1, 3, 5, 7, 9, 11, 13, 15].includes(i)) ring(k * 0.662, y - 0.265, 0.17, 0.136, 0.18, 0.13, gold)
  }
  soft(0, y - 0.233, 0.532, 0.174, 0.031, 0.026, dark)
  for (const k of [-1, 1]) box(0.102 * k, y - 0.213, 0.531, 0.04, 0.032, 0.023, dark)
  if ([2, 8, 12].includes(i)) {
    smooth(0, y - 0.35, 0.13, 1.19, 0.51, 0.9, hair)
    smooth(0, y - 0.316, 0.562, 0.4, 0.1, 0.04, '#ffc28c')
  }
  if ([4, 6, 12].includes(i))
    for (const k of [-1, 1]) soft(k * 0.096, y - 0.167, 0.559, 0.214, 0.073, 0.07, hair, 0, 0, k * -0.15)
  if ([4, 9, 14].includes(i)) {
    for (const k of [-1, 1]) ring(k * 0.252, y - 0.028, 0.575, 0.411, 0.393, 0.35, dark)
    box(0, y - 0.023, 0.574, 0.16, 0.042, 0.044, dark)
  }
  if (i === 5) ball(0, y + 0.192, 0.533, 0.064, 0.064, 0.043, '#ae251b')
  const long = [1, 3, 6, 9, 11, 13, 15].includes(i)
  smooth(0, y + 0.164, -0.235, 1.37, 1.14, 0.91, hair)
  smooth(0, y + 0.462, -0.033, 1.404, 0.552, 1.121, hair)
  for (const k of [-1, 1]) {
    smooth(k * 0.59, y + 0.221, -0.012, 0.227, 0.53, 0.85, hair)
    if (long) {
      smooth(k * 0.565, y - 0.27, -0.281, 0.38, i === 3 ? 0.65 : 1.63, 0.78, hair)
      if (i !== 3) soft(k * 0.545, y - 0.44, 0.195, 0.16, 0.862, 0.224, hair, 0, 0, k * 0.16)
    }
  }
  if ([0, 1, 7, 8, 15].includes(i)) {
    for (let j = 0; j < 17; j++) {
      const t = j * 2.4
      ball(
        0.568 * Math.sin(t),
        y + 0.47 + 0.142 * Math.sin(j * 7),
        0.36 * Math.cos(t),
        0.433,
        0.43,
        0.456,
        hair,
      )
    }
  }
  if (![2, 4, 10, 14].includes(i))
    for (let j = 0; j < 4; j++) {
      const side = i % 2 ? -1 : 1
      smooth(
        (j * 0.26 - 0.375) * side,
        y + 0.408 + (j % 3) * 0.066,
        0.418,
        0.394,
        0.365,
        0.32,
        hair,
        0.1,
        0.13,
        0.558 * side,
      )
    }
  if (i === 2) {
    for (let k = 0; k < 3; k++)
      smooth(
        0,
        y + 0.437 + k * 0.128,
        0.012,
        1.5 - k * 0.06,
        0.43,
        1.245,
        k === 1 ? '#e64831' : a,
        0,
        0,
        k % 2 ? 0.16 : -0.13,
      )
    ball(0, y + 0.46, 0.611, 0.105, 0.145, 0.035, gold)
  }
  if ([5, 7, 11, 13].includes(i)) {
    if (i === 11) for (const k of [-1, 1]) ball(k * 0.54, y + 0.67, -0.09, 0.57, 0.57, 0.55, hair)
    else ball(0.172, y + 0.72, -0.32, 0.66, 0.62, 0.71, hair)
  }
  if ([6, 7, 8, 13].includes(i)) {
    soft(0, y + 0.367, 0.024, 1.452, 0.154, 1.177, a)
    if (i === 7 || i === 13)
      for (const k of [-1, 1]) soft(0.54 + k * 0.119, y + 0.64, 0.143, 0.201, 0.414, 0.2, a, 0, 0, -k * 0.84)
  }
  if ([9, 12, 14].includes(i)) {
    smooth(0, y + 0.655, -0.02, 1.48, 0.569, 1.269, a)
    soft(0, y + 0.49, 0.058, 1.518, 0.236, 1.35, a)
    if (i === 9) ball(0, y + 0.964, 0, 0.316, 0.316, 0.316, milk)
    if (i === 14) soft(0, y + 0.47, 0.671, 1.168, 0.093, 0.579, a)
  }
  if (i === 10) {
    smooth(0, y + 0.56, 0, 1.48, 0.806, 1.25, a)
    soft(0, y + 0.388, 0.07, 1.61, 0.16, 1.45, gold)
    soft(0, y + 0.766, 0, 0.22, 0.45, 1.25, gold)
  }
  if (i === 11 || i === 0) {
    for (const k of [-1, 1]) {
      soft(k * 0.705, y - 0.029, 0, 0.26, 0.462, 0.454, dark)
      disc(k * 0.84, y - 0.025, 0, 0.29, 0.062, 0.29, i === 0 ? gold : a, 0, 0, Math.PI / 2)
    }
  }
  if (i === 3)
    for (let j = 0; j < 2; j++)
      soft(0.474, y + 0.352 + j * 0.085, 0.548, 0.247, 0.049, 0.048, j ? gold : '#ffa5bd', 0, 0, -0.3)
  body.add(assemble())
  for (const k of [-1, 1]) {
    const arm = maker(),
      leg = maker()
    arm.soft(0, -0.225, 0, 0.259, 0.54, 0.434, shirt)
    arm.smooth(0, -0.544, 0, 0.241, 0.321, 0.319, skin)
    leg.soft(0, -0.311, 0, 0.329, 0.66, 0.392, pants)
    leg.soft(0, -0.614, 0.061, 0.369, 0.212, 0.577, i % 3 ? milk : shirt)
    leg.soft(0, -0.698, 0.066, 0.377, 0.084, 0.581, '#e4dcd2')
    const A = place(arm.assemble(), k * 0.517, 1.526, 0),
      L = place(leg.assemble(), k * 0.206, 0.74, 0)
    A.rotation.z = k * 0.12
    body.add(A, L)
    limbs.push([A, L, k])
  }
  root.pose = (t, walk) => {
    body.position.y = Math.sin(t * 2.7) * 0.021 + Math.abs(Math.sin(t * 10)) * 0.096 * walk
    for (const [arm, leg, k] of limbs) {
      leg.rotation.x = k * walk * 0.74 * Math.sin(t * 10)
      arm.rotation.x = -leg.rotation.x * 0.98 - 0.13 + Math.sin(t * 2.7) * 0.06
    }
  }
  return root
}
