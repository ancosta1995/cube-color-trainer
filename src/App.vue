<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import CubeIso from './components/CubeIso.vue'
import {
  COLORS,
  HEX,
  INK,
  PRESETS,
  layout,
  namesBottom,
  preferredFront,
  quizFaces,
  rollOrientation,
  validFronts,
} from './cube.js'
import { copy } from './i18n.js'
import { emptyStat, load, normalize, save } from './storage.js'

const store = reactive(normalize(load()))
const questionFace = ref('R')
const phase = ref('ask')
const picked = ref(null)
const confirmingReset = ref(false)
const confirmButton = ref(null)

let timer = 0
let round = 0

const t = computed(() => copy[store.lang])
const faces = computed(() => layout(store.top, store.front))
const randomHold = computed(() => store.randomTop || store.randomFront)
const orientationKey = computed(() => {
  const top = store.randomTop ? 'random' : store.top
  const front = store.randomFront ? 'random' : store.front
  return `${top}|${front}`
})
const stat = computed(() => store.stats[orientationKey.value] ?? emptyStat())
const fronts = computed(() => validFronts(store.top))
const activePreset = computed(() => {
  if (store.randomTop || store.randomFront) return null
  return PRESETS.find((preset) => preset.top === store.top && preset.front === store.front) ?? null
})
const holdLine = computed(() => {
  if (store.randomTop && store.randomFront) return t.value.summaryBoth
  if (store.randomTop) return t.value.summaryTop(t.value.colors[store.front])
  if (store.randomFront) return t.value.summaryFront(t.value.colors[store.top])
  return t.value.frontLine(t.value.colors[store.front])
})
const hint = computed(() => {
  if (randomHold.value) return t.value.randomHint
  return store.showColors ? t.value.cubeHint : t.value.hiddenHint
})
const correctColor = computed(() => faces.value[questionFace.value])
const reviewingWrong = computed(() => phase.value === 'bad')

const hideTop = computed(() => !store.showColors && !randomHold.value && !reviewingWrong.value)
const hideFront = computed(() => !store.showColors && !randomHold.value && !reviewingWrong.value)
const hideRight = computed(() => {
  if (reviewingWrong.value) return false
  if (!store.showColors) return true
  return phase.value === 'ask' && questionFace.value === 'R'
})
const markRight = computed(() => questionFace.value === 'R' && phase.value !== 'ok')

const feedback = computed(() => {
  if (phase.value === 'ok') return t.value.correct
  if (phase.value === 'bad') return t.value.wrong(t.value.colors[correctColor.value])
  return ''
})

watch(
  store,
  () => {
    save(store)
  },
  { deep: true },
)

watch(
  () => store.lang,
  (lang) => {
    document.documentElement.lang = lang
    document.title = copy[lang].title
  },
  { immediate: true },
)

watch(confirmingReset, async (open) => {
  if (!open) return
  await nextTick()
  confirmButton.value?.focus()
})

function ensureStat() {
  if (!store.stats[orientationKey.value]) {
    store.stats[orientationKey.value] = emptyStat()
  }
  return store.stats[orientationKey.value]
}

function nextQuestion(roll = true) {
  round += 1
  clearTimeout(timer)
  if (roll && (store.randomTop || store.randomFront)) {
    const next = rollOrientation(store)
    store.top = next.top
    store.front = next.front
  }
  const hideBottom = !store.randomTop && !store.randomFront && namesBottom(store.top, store.front)
  const pool = quizFaces(store.top, store.front, hideBottom)
  let face = pool[Math.floor(Math.random() * pool.length)]
  if (pool.length > 1) {
    while (face === questionFace.value) {
      face = pool[Math.floor(Math.random() * pool.length)]
    }
  }
  questionFace.value = face
  phase.value = 'ask'
  picked.value = null
  confirmingReset.value = false
}

function schedule(ms) {
  const mine = round
  clearTimeout(timer)
  timer = setTimeout(() => {
    if (mine !== round) return
    nextQuestion()
  }, ms)
}

function buzz(pattern) {
  try {
    navigator.vibrate?.(pattern)
  } catch {
    // Some browsers block vibration without a user gesture policy.
  }
}

function answer(color) {
  if (phase.value !== 'ask') {
    nextQuestion()
    return
  }

  const expected = faces.value[questionFace.value]
  const current = ensureStat()
  current.attempts += 1
  picked.value = color

  if (color === expected) {
    current.correct += 1
    current.streak += 1
    if (current.streak > current.best) current.best = current.streak
    phase.value = 'ok'
    buzz(12)
    schedule(560)
    return
  }

  current.streak = 0
  phase.value = 'bad'
  buzz([16, 36, 16])
  schedule(1400)
}

function setTop(color) {
  if (color === store.top && !store.randomTop) return
  store.randomTop = false
  store.top = color
  if (store.randomFront) {
    const next = rollOrientation({ ...store, randomTop: false, randomFront: true })
    store.front = next.front
  } else {
    store.front = preferredFront(color, store.front)
  }
  nextQuestion(false)
}

function setFront(color) {
  if (color === store.front && !store.randomFront) return
  store.randomFront = false
  store.front = color
  if (store.randomTop && !validFronts(store.top).includes(color)) {
    const next = rollOrientation({ ...store, randomTop: true, randomFront: false })
    store.top = next.top
  }
  nextQuestion(false)
}

function setRandomTop() {
  if (store.randomTop) return
  store.randomTop = true
  const next = rollOrientation(store)
  store.top = next.top
  store.front = next.front
  nextQuestion(false)
}

function setRandomFront() {
  if (store.randomFront) return
  store.randomFront = true
  const next = rollOrientation(store)
  store.top = next.top
  store.front = next.front
  nextQuestion(false)
}

function applyPreset(preset) {
  if (
    !store.randomTop &&
    !store.randomFront &&
    store.top === preset.top &&
    store.front === preset.front
  ) {
    return
  }
  store.randomTop = false
  store.randomFront = false
  store.top = preset.top
  store.front = preset.front
  nextQuestion(false)
}

function resetScore() {
  store.stats[orientationKey.value] = emptyStat()
  confirmingReset.value = false
}

function onKey(event) {
  if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return
  if (event.key === 'Escape' && confirmingReset.value) {
    confirmingReset.value = false
    return
  }
  const index = '123456'.indexOf(event.key)
  if (index === -1) return
  event.preventDefault()
  answer(COLORS[index])
}

nextQuestion()

onMounted(() => {
  window.addEventListener('keydown', onKey)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  clearTimeout(timer)
})
</script>

<template>
  <main class="app">
    <header class="top">
      <h1>{{ t.title }}</h1>
      <div class="langs" role="group" :aria-label="t.language">
        <button type="button" :aria-pressed="store.lang === 'pt'" @click="store.lang = 'pt'">
          Português
        </button>
        <button type="button" :aria-pressed="store.lang === 'en'" @click="store.lang = 'en'">
          English
        </button>
      </div>
    </header>

    <section class="hold" :aria-label="t.hold">
      <div class="presets" role="group" :aria-label="t.hold">
        <button
          v-for="preset in PRESETS"
          :key="preset.id"
          type="button"
          class="preset"
          :aria-pressed="activePreset?.id === preset.id"
          @click="applyPreset(preset)"
        >
          {{ t.presets[preset.id] }}
        </button>
      </div>
      <p class="hold-line">{{ holdLine }}</p>
      <p v-if="activePreset && t.notes[activePreset.id]" class="note">
        {{ t.notes[activePreset.id] }}
      </p>

      <fieldset>
        <legend>{{ t.onTop }}</legend>
        <div class="swatches">
          <button
            v-for="color in COLORS"
            :key="color"
            type="button"
            class="swatch"
            :class="{ rolled: store.randomTop && store.top === color }"
            :style="{ background: HEX[color] }"
            :aria-label="t.pickTop(t.colors[color])"
            :aria-pressed="!store.randomTop && store.top === color"
            @click="setTop(color)"
          />
          <button
            type="button"
            class="random-chip"
            :aria-pressed="store.randomTop"
            :aria-label="t.randomTopLabel"
            @click="setRandomTop"
          >
            {{ t.random }}
          </button>
        </div>
      </fieldset>

      <fieldset>
        <legend>{{ t.inFront }}</legend>
        <div class="swatches">
          <button
            v-for="color in fronts"
            :key="color"
            type="button"
            class="swatch"
            :class="{ rolled: store.randomFront && store.front === color }"
            :style="{ background: HEX[color] }"
            :aria-label="t.pickFront(t.colors[color])"
            :aria-pressed="!store.randomFront && store.front === color"
            @click="setFront(color)"
          />
          <button
            type="button"
            class="random-chip"
            :aria-pressed="store.randomFront"
            :aria-label="t.randomFrontLabel"
            @click="setRandomFront"
          >
            {{ t.random }}
          </button>
        </div>
      </fieldset>
    </section>

    <div class="play">
      <section class="stage">
        <div class="cube-wrap">
          <span class="tag tag-top">{{ t.faces.U }}</span>
          <CubeIso
            :top="faces.U"
            :front="faces.F"
            :right="faces.R"
            :hide-top="hideTop"
            :hide-front="hideFront"
            :hide-right="hideRight"
            :mark-right="markRight"
          />
          <span class="tag tag-front">{{ t.faces.F }}</span>
          <span class="tag tag-right">{{ t.faces.R }}</span>
        </div>

        <div class="stage-tools">
          <p class="hint">{{ hint }}</p>
          <button
            type="button"
            class="visibility"
            role="switch"
            :aria-checked="store.showColors"
            @click="store.showColors = !store.showColors"
          >
            <span>{{ t.showColors }}</span>
            <span class="switch" :class="{ on: store.showColors }" aria-hidden="true" />
          </button>
        </div>
      </section>

      <section class="quiz">
        <p class="score">
          <span data-testid="streak"><strong>{{ stat.streak }}</strong> {{ t.streak }}</span>
          <span data-testid="best"><strong>{{ stat.best }}</strong> {{ t.best }}</span>
          <span v-if="stat.attempts" class="hits">{{ t.hits(stat.correct, stat.attempts) }}</span>
        </p>

        <div class="prompt" aria-live="polite">
          <p class="question" data-testid="question" :data-face="questionFace">
            <span class="q-lead">{{ t.qLead }}</span>
            <span class="q-face">{{ t.qFace[questionFace] }}</span>
          </p>
          <p class="feedback">{{ feedback }}</p>
        </div>

        <div class="answers">
          <button
            v-for="(color, index) in COLORS"
            :key="color"
            type="button"
            class="answer"
            :class="{
              reveal: phase !== 'ask' && color === correctColor,
              miss: phase === 'bad' && picked === color && color !== correctColor,
            }"
            :style="{ background: HEX[color], color: INK[color] }"
            :aria-label="t.pickAnswer(t.colors[color])"
            @click="answer(color)"
          >
            <span class="key">{{ index + 1 }}</span>
            <span class="cname">{{ t.colors[color] }}</span>
          </button>
        </div>
        <p class="keyhint">{{ t.keys }}</p>

        <div class="reset-row">
          <button type="button" class="reset" @click="confirmingReset = !confirmingReset">
            {{ t.reset }}
          </button>
          <div v-if="confirmingReset" class="confirm">
            <p>{{ t.resetHelp }}</p>
            <div class="confirm-actions">
              <button ref="confirmButton" type="button" class="reset yes" @click="resetScore">
                {{ t.resetYes }}
              </button>
              <button type="button" class="reset" @click="confirmingReset = false">
                {{ t.resetNo }}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  </main>
</template>
