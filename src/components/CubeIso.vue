<script setup>
import { computed } from 'vue'
import { HEX } from '../cube.js'

const props = defineProps({
  top: { type: String, required: true },
  front: { type: String, required: true },
  right: { type: String, required: true },
  hideTop: { type: Boolean, default: false },
  hideFront: { type: Boolean, default: false },
  hideRight: { type: Boolean, default: false },
  markRight: { type: Boolean, default: false },
})

const COS = Math.cos(Math.PI / 6)
const BLANK = '#31423e'

function project(x, y, z) {
  const sx = (x - y) * COS
  const sy = (x + y) * 0.5 - z
  return `${sx.toFixed(2)},${sy.toFixed(2)}`
}

function shrink(points, amount) {
  const center = [0, 0, 0]
  for (const point of points) {
    center[0] += point[0]
    center[1] += point[1]
    center[2] += point[2]
  }
  center[0] /= points.length
  center[1] /= points.length
  center[2] /= points.length
  return points.map((point) => point.map((value, index) => value + (center[index] - value) * amount))
}

function poly(points) {
  return points.map((point) => project(point[0], point[1], point[2])).join(' ')
}

function cells(face) {
  const stickers = []
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      let corners
      if (face === 'top') {
        corners = [
          [col, row, 3],
          [col + 1, row, 3],
          [col + 1, row + 1, 3],
          [col, row + 1, 3],
        ]
      } else if (face === 'front') {
        const z = 3 - row
        corners = [
          [col, 3, z],
          [col + 1, 3, z],
          [col + 1, 3, z - 1],
          [col, 3, z - 1],
        ]
      } else {
        const y = 3 - col
        const z = 3 - row
        corners = [
          [3, y, z],
          [3, y - 1, z],
          [3, y - 1, z - 1],
          [3, y, z - 1],
        ]
      }
      stickers.push(poly(shrink(corners, 0.18)))
    }
  }
  return stickers
}

const topFace = poly([
  [0, 0, 3],
  [3, 0, 3],
  [3, 3, 3],
  [0, 3, 3],
])
const frontFace = poly([
  [0, 3, 3],
  [3, 3, 3],
  [3, 3, 0],
  [0, 3, 0],
])
const rightFace = poly([
  [3, 3, 3],
  [3, 0, 3],
  [3, 0, 0],
  [3, 3, 0],
])

const topStickers = cells('top')
const frontStickers = cells('front')
const rightStickers = cells('right')

const topFill = computed(() => (props.hideTop ? BLANK : HEX[props.top]))
const frontFill = computed(() => (props.hideFront ? BLANK : HEX[props.front]))
const rightFill = computed(() => (props.hideRight ? BLANK : HEX[props.right]))
</script>

<template>
  <svg class="cube" viewBox="-3.5 -3.65 7 7.85" role="presentation" aria-hidden="true">
    <defs>
      <filter id="cubeShadow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="0.16" />
      </filter>
      <linearGradient id="plastic" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#24302c" />
        <stop offset="100%" stop-color="#0c100e" />
      </linearGradient>
    </defs>
    <ellipse cx="0" cy="3.22" rx="2.45" ry="0.38" fill="rgba(0,0,0,0.4)" filter="url(#cubeShadow)" />
    <polygon :points="topFace" fill="url(#plastic)" stroke="rgba(255,255,255,0.16)" stroke-width="0.035" stroke-linejoin="round" />
    <polygon :points="frontFace" fill="url(#plastic)" stroke="rgba(255,255,255,0.12)" stroke-width="0.035" stroke-linejoin="round" />
    <polygon :points="rightFace" fill="url(#plastic)" stroke="rgba(255,255,255,0.1)" stroke-width="0.035" stroke-linejoin="round" />
    <polygon
      v-for="(points, index) in topStickers"
      :key="`u${index}`"
      :points="points"
      :fill="topFill"
      :stroke="topFill"
      stroke-width="0.05"
      stroke-linejoin="round"
    />
    <polygon
      v-for="(points, index) in frontStickers"
      :key="`f${index}`"
      :points="points"
      :fill="frontFill"
      :stroke="frontFill"
      stroke-width="0.05"
      stroke-linejoin="round"
    />
    <polygon
      v-for="(points, index) in rightStickers"
      :key="`r${index}`"
      :points="points"
      :fill="rightFill"
      :stroke="rightFill"
      stroke-width="0.05"
      stroke-linejoin="round"
    />
    <polygon
      v-if="markRight"
      class="mark"
      :points="rightFace"
      fill="none"
      stroke="#f3efe4"
      stroke-width="0.075"
      stroke-linejoin="round"
    />
  </svg>
</template>
