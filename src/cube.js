// Western (Rubik's brand) color scheme.
// Opposites: white/yellow, red/orange, blue/green.
// Reference hold: white on top, green in front, red on the right.

export const COLORS = ['white', 'yellow', 'red', 'orange', 'blue', 'green']

export const OPPOSITE = {
  white: 'yellow',
  yellow: 'white',
  red: 'orange',
  orange: 'red',
  blue: 'green',
  green: 'blue',
}

export const HEX = {
  white: '#ffffff',
  yellow: '#ffd500',
  red: '#c41e3a',
  orange: '#ff5800',
  blue: '#0051ba',
  green: '#009e60',
}

export const INK = {
  white: '#1b1712',
  yellow: '#1b1712',
  orange: '#1b1712',
  red: '#fff8f4',
  blue: '#f3f7ff',
  green: '#f3fff7',
}

// namesBottom: the preset label states the bottom color, so that face is not quizzed.
export const PRESETS = [
  { id: 'white-top', top: 'white', front: 'green', namesBottom: false },
  { id: 'white-bottom', top: 'yellow', front: 'green', namesBottom: true },
  { id: 'blue-top', top: 'blue', front: 'white', namesBottom: false },
  { id: 'blue-bottom', top: 'green', front: 'white', namesBottom: true },
]

const VECTOR = {
  white: [0, 1, 0],
  yellow: [0, -1, 0],
  green: [0, 0, 1],
  blue: [0, 0, -1],
  red: [1, 0, 0],
  orange: [-1, 0, 0],
}

function cross(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ]
}

function dot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

export function validFronts(top) {
  return COLORS.filter((color) => color !== top && color !== OPPOSITE[top])
}

export function preferredFront(top, current) {
  const options = validFronts(top)
  if (options.includes(current)) return current
  const preference = ['green', 'white', 'red', 'blue', 'yellow', 'orange']
  return preference.find((color) => options.includes(color)) ?? options[0]
}

export function layout(top, front) {
  const up = VECTOR[top]
  const forward = VECTOR[front]
  const right = cross(up, forward)
  const faces = { U: null, D: null, F: null, B: null, R: null, L: null }

  for (const color of COLORS) {
    const vector = VECTOR[color]
    const upAmount = dot(vector, up)
    const forwardAmount = dot(vector, forward)
    const rightAmount = dot(vector, right)
    if (upAmount === 1) faces.U = color
    else if (upAmount === -1) faces.D = color
    else if (forwardAmount === 1) faces.F = color
    else if (forwardAmount === -1) faces.B = color
    else if (rightAmount === 1) faces.R = color
    else if (rightAmount === -1) faces.L = color
  }

  return faces
}

export function namesBottom(top, front) {
  return PRESETS.some((item) => item.namesBottom && item.top === top && item.front === front)
}

export function quizFaces(top, front, hideBottom = false) {
  const faces = ['L', 'R', 'B']
  if (!hideBottom) faces.push('D')
  return faces
}

function pick(list, random) {
  return list[Math.floor(random() * list.length)]
}

export function rollOrientation({ randomTop, randomFront, top, front }, random = Math.random) {
  if (!randomTop && !randomFront) return { top, front }

  if (randomTop && randomFront) {
    const options = []
    for (const nextTop of COLORS) {
      for (const nextFront of validFronts(nextTop)) {
        if (nextTop === top && nextFront === front) continue
        options.push({ top: nextTop, front: nextFront })
      }
    }
    return pick(options, random)
  }

  if (randomFront) {
    const options = validFronts(top).filter((color) => color !== front)
    return { top, front: pick(options.length ? options : validFronts(top), random) }
  }

  const options = validFronts(front).filter((color) => color !== top)
  return { top: pick(options.length ? options : validFronts(front), random), front }
}
