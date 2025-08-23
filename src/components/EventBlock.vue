<script setup lang="ts">
import { computed } from 'vue'
import { Icon } from '@iconify/vue'

interface Event {
  id: string | number
  dayId: number
  startHour: number
  startMinute: number
  duration: number
  name?: string
  title: string
  tableNumber: string
  capacity: number
  phone_number: string
  status: string
  source: 'order' | 'reservation'
  color: number[]
  overlapCount?: number
  overlapIndex?: number
}
const props = defineProps<{
  event: Event
  minHour: number
  rowHeight: number
  minutesPerRow: number
}>()

const eventStyle = computed(() => {
  const startOffsetInMinutes =
    (props.event.startHour - props.minHour) * 60 + props.event.startMinute

  const top = (startOffsetInMinutes / props.minutesPerRow) * props.rowHeight
  const height = (props.event.duration / props.minutesPerRow) * props.rowHeight

  // Для наложения ширина всегда 100%, смещение по left 0
  return {
    top: `${top}px`,
    height: `${height}px`,
    width: `100%`,
    left: `0px`,
    zIndex: 10 + (props.event.overlapIndex || 0), // можно использовать для стэка
    position: 'absolute',
  }
})

const timeRange = computed(() => {
  const pad = (n: number) => String(n).padStart(2, '0')

  const startH = props.event.startHour
  const startM = props.event.startMinute

  const totalEndMinutes = startH * 60 + startM + props.event.duration
  const endH = Math.floor(totalEndMinutes / 60)
  const endM = totalEndMinutes % 60

  return `${pad(startH)}:${pad(startM)}–${pad(endH)}:${pad(endM)}`
})
</script>

<template>
  <div
    class="absolute w-full p-1 px-2 text-white rounded border-l-2 shadow-md overflow-hidden text-xs"
    :style="{
      backgroundColor: `rgba(${props.event.color}, 0.16)`,
      ...eventStyle,
      borderColor: `rgb(${props.event.color}`,
    }"
  >
    <div v-if="props.event.source === 'order'">
      <div v-if="props.event.status === 'Банкет'">
        <div class="font-semibold">{{ props.event.status }}</div>
        <p>{{ timeRange }}</p>
      </div>
      <div v-else>
        <div class="font-semibold">{{ props.event.title }}</div>
        <span
          class="text-[0.5rem] p-0.5 rounded-sm font-semibold"
          :class="props.event.status === 'Новый' ? 'bg-white/12' : 'bg-[#4AC99B52]'"
        >
          {{ props.event.status }}
        </span>
        <div>{{ timeRange }}</div>
      </div>
    </div>
    <div v-else>
      <div class="opacity-90">
        <p class="text-[0.5rem]">№{{ props.event.tableNumber }}</p>
        <p class="font-semibold">{{ props.event.name }}</p>
        <p>
          <span class="font-semibold">{{ props.event.capacity }}</span
          >чел
        </p>
        <span
          class="text-[0.5rem] p-0.5 rounded-sm font-semibold pb-px"
          :class="props.event.status === 'Новый' ? 'bg-white/12' : 'bg-[#4AC99B52]'"
        >
          {{ props.event.status }}
        </span>
        <div class="flex items-center gap-1 my-1 flex-nowrap">
          <Icon icon="mdi:phone" class="w-3 h-3" />
          <span>{{ props.event.phone_number }}</span>
        </div>
        <p>{{ timeRange }}</p>
      </div>
    </div>
  </div>
</template>
