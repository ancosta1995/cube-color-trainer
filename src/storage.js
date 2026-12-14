import { COLORS, preferredFront, validFronts } from './cube.js'

const KEY = 'cube-color-trainer-v1'
const COLOR_SET = new Set(COLORS)

export function emptyStat() {
  return { streak: 0, best: 0, correct: 0, attempts: 0 }
}

export function defaultState() {
  return {
    lang: 'pt',
    showColors: true,
    top: 'white',
    front: 'green',
    randomTop: false,
    randomFront: false,
    showOpposites: true,
    stats: {},
  }
}

function whole(value) {
  return Number.isFinite(value) && value >= 0 ? Math.floor(value) : 0
}

function isStatKey(top, front) {
  const topOk = top === 'random' || COLOR_SET.has(top)
  const frontOk = front === 'random' || COLOR_SET.has(front)
  if (!topOk || !frontOk) return false
  if (top === 'random' || front === 'random') return true
  return validFronts(top).includes(front)
}

export function normalize(raw) {
  const state = defaultState()
  if (!raw || typeof raw !== 'object') return state

  if (raw.lang === 'pt' || raw.lang === 'en') state.lang = raw.lang
  if (typeof raw.showColors === 'boolean') state.showColors = raw.showColors
  if (COLOR_SET.has(raw.top)) state.top = raw.top
  state.randomTop = raw.randomTop === true
  state.randomFront = raw.randomFront === true
  if (typeof raw.showOpposites === 'boolean') state.showOpposites = raw.showOpposites

  const fronts = validFronts(state.top)
  state.front = fronts.includes(raw.front) ? raw.front : preferredFront(state.top)

  if (raw.stats && typeof raw.stats === 'object') {
    for (const [key, value] of Object.entries(raw.stats)) {
      const [top, front] = key.split('|')
      if (!isStatKey(top, front)) continue
      if (!value || typeof value !== 'object') continue
      const stat = {
        streak: whole(value.streak),
        best: whole(value.best),
        correct: whole(value.correct),
        attempts: whole(value.attempts),
      }
      if (stat.best < stat.streak) stat.best = stat.streak
      if (stat.correct > stat.attempts) stat.correct = stat.attempts
      state.stats[key] = stat
    }
  }

  return state
}

export function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || 'null')
  } catch {
    return null
  }
}

export function save(state) {
  localStorage.setItem(KEY, JSON.stringify(state))
}
