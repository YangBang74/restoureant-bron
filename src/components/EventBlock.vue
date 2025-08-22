<script setup lang="ts">
import { computed } from 'vue'

interface Event {
  startHour: number
  startMinute: number
  duration: number
  overlapCount?: number
  overlapIndex?: number
  color: string
  title: string
  tableNumber: string
  capacity: number
}

const props = defineProps<{
  event: Event
  minHour: number
  rowHeight: number
  minutesPerRow: number
}>()

const eventStyle = computed(() => {
  // смещение в минутах от минимального часа
  const startOffsetInMinutes =
    (props.event.startHour - props.minHour) * 60 + props.event.startMinute

  const top = (startOffsetInMinutes / props.minutesPerRow) * props.rowHeight
  const height = (props.event.duration / props.minutesPerRow) * props.rowHeight
  const overlapCount = props.event.overlapCount || 1
  const overlapIndex = props.event.overlapIndex || 0

  console.log('Event style:', {
    startHour: props.event.startHour,
    startMinute: props.event.startMinute,
    duration: props.event.duration,
    startOffsetInMinutes,
    top,
    height,
    overlapCount,
    overlapIndex,
  })

  return {
    top: `${top}px`,
    height: `${height}px`,
    width: `${100 / overlapCount}%`,
    left: `${(overlapIndex * 100) / overlapCount}%`,
    zIndex: 10 + overlapIndex,
    position: 'absolute',
  }
})
</script>

<template>
  <div
    class="absolute w-full p-1 text-white rounded shadow-md overflow-hidden text-xs"
    :style="{ backgroundColor: props.event.color, ...eventStyle }"
  >
    <div class="font-medium text-sm">{{ props.event.title }}</div>
    <div class="opacity-90">{{ props.event.tableNumber }} ({{ props.event.capacity }} чел)</div>
  </div>
</template>
