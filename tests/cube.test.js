import assert from 'node:assert/strict'
import test from 'node:test'
import { COLORS, OPPOSITE, layout, quizFaces, rollOrientation, validFronts } from '../src/cube.js'
import { normalize } from '../src/storage.js'

test('reference hold is white top, green front, red right', () => {
  assert.deepEqual(layout('white', 'green'), {
    U: 'white',
    D: 'yellow',
    F: 'green',
    B: 'blue',
    R: 'red',
    L: 'orange',
  })
})

test('white on the bottom keeps green in front and moves orange to the right', () => {
  assert.deepEqual(layout('yellow', 'green'), {
    U: 'yellow',
    D: 'white',
    F: 'green',
    B: 'blue',
    R: 'orange',
    L: 'red',
  })
})

test('blue on top with white in front puts red on the right', () => {
  const faces = layout('blue', 'white')
  assert.equal(faces.U, 'blue')
  assert.equal(faces.D, 'green')
  assert.equal(faces.F, 'white')
  assert.equal(faces.R, 'red')
})

test('blue on the bottom with white in front puts orange on the right', () => {
  const faces = layout('green', 'white')
  assert.equal(faces.D, 'blue')
  assert.equal(faces.F, 'white')
  assert.equal(faces.R, 'orange')
})

test('every legal hold uses each color once and keeps opposite pairs', () => {
  for (const top of COLORS) {
    const fronts = validFronts(top)
    assert.equal(fronts.length, 4)
    assert.equal(fronts.includes(top), false)
    assert.equal(fronts.includes(OPPOSITE[top]), false)

    for (const front of fronts) {
      const faces = layout(top, front)
      const values = Object.values(faces)
      assert.equal(new Set(values).size, 6)
      assert.equal(faces.U, top)
      assert.equal(faces.F, front)
      assert.equal(faces.D, OPPOSITE[top])
      assert.equal(faces.B, OPPOSITE[front])
      assert.equal(faces.L, OPPOSITE[faces.R])
    }
  }
})

test('the quiz never asks the two faces the holder already chose', () => {
  for (const top of COLORS) {
    for (const front of validFronts(top)) {
      const asked = quizFaces(top, front)
      assert.equal(asked.includes('U'), false)
      assert.equal(asked.includes('F'), false)
      assert.equal(asked.includes('L'), true)
      assert.equal(asked.includes('R'), true)
      assert.equal(asked.includes('B'), true)
    }
  }
})

test('the bottom face is skipped only when that preset is the active hold', () => {
  assert.equal(quizFaces('yellow', 'green', true).includes('D'), false)
  assert.equal(quizFaces('green', 'white', true).includes('D'), false)
  assert.equal(quizFaces('yellow', 'green').includes('D'), true)
  assert.equal(quizFaces('white', 'green').includes('D'), true)
  assert.equal(quizFaces('red', 'white').includes('D'), true)
})

test('a random front keeps the chosen top and stays a legal neighbor', () => {
  const next = rollOrientation(
    { randomTop: false, randomFront: true, top: 'white', front: 'green' },
    () => 0,
  )
  assert.equal(next.top, 'white')
  assert.equal(validFronts('white').includes(next.front), true)
  assert.notEqual(next.front, 'green')
})

test('a random top keeps the chosen front', () => {
  const next = rollOrientation(
    { randomTop: true, randomFront: false, top: 'white', front: 'green' },
    () => 0,
  )
  assert.equal(next.front, 'green')
  assert.equal(validFronts(next.top).includes('green'), true)
  assert.notEqual(next.top, 'white')
})

test('random top and front land on a different legal hold', () => {
  const next = rollOrientation(
    { randomTop: true, randomFront: true, top: 'white', front: 'green' },
    () => 0,
  )
  assert.equal(validFronts(next.top).includes(next.front), true)
  assert.equal(next.top === 'white' && next.front === 'green', false)
})

test('saved state drops impossible fronts and broken stats', () => {
  const state = normalize({
    lang: 'en',
    showColors: false,
    top: 'white',
    front: 'yellow',
    randomFront: true,
    stats: {
      'white|green': { streak: 3, best: 1, correct: 4, attempts: 2 },
      'white|random': { streak: 4, best: 4, correct: 4, attempts: 4 },
      'random|random': { streak: 2, best: 2, correct: 2, attempts: 2 },
      'nope|green': { streak: 9, best: 9, correct: 9, attempts: 9 },
    },
  })

  assert.equal(state.lang, 'en')
  assert.equal(state.showColors, false)
  assert.equal(state.top, 'white')
  assert.equal(state.front, 'green')
  assert.equal(state.randomTop, false)
  assert.equal(state.randomFront, true)
  assert.equal(state.stats['white|green'].best, 3)
  assert.equal(state.stats['white|green'].correct, 2)
  assert.equal(state.stats['white|random'].streak, 4)
  assert.equal(state.stats['random|random'].streak, 2)
  assert.equal(state.stats['nope|green'], undefined)
})
