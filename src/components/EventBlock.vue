<script setup lang="ts">
import { computed, type CSSProperties } from 'vue'
import { Icon } from '@iconify/vue'
import type { Event } from '@/interfaces/Event'

const props = defineProps<{
  event: Event
  minHour: number
  rowHeight: number
  minutesPerRow: number
}>()

const eventStyle = computed<CSSProperties>(() => {
  const startOffset = (props.event.startHour - props.minHour) * 60 + props.event.startMinute
  const top = (startOffset / props.minutesPerRow) * props.rowHeight
  const height = (props.event.duration / props.minutesPerRow) * props.rowHeight

  return {
    top: `${top}px`,
    height: `${height}px`,
    width: '100%',
    left: '0px',
    zIndex: Number(props.event.overlapIndex ?? 0) + 10,
    position: 'absolute',
    backgroundColor: `rgba(${props.event.color.join(',')},0.16)`,
    borderColor: `rgb(${props.event.color.join(',')})`,
  }
})

const timeRange = computed(() => {
  const pad = (n: number) => String(n).padStart(2, '0')
  const { startHour, startMinute, duration } = props.event
  const totalEnd = startHour * 60 + startMinute + duration
  return `${pad(startHour)}:${pad(startMinute)}–${pad(Math.floor(totalEnd / 60))}:${pad(totalEnd % 60)}`
})
</script>

<template>
  <div
    class="absolute w-full p-1 px-2 text-white rounded border-l-2 shadow-md overflow-hidden text-xs"
    :style="eventStyle"
  >
    <div v-if="props.event.source === 'order'">
      <div class="font-semibold">{{ props.event.title }}</div>
      <span
        class="text-[0.5rem] p-0.5 rounded-sm font-semibold"
        :class="props.event.status === 'Новый' ? 'bg-white/12' : 'bg-[#4AC99B52]'"
      >
        {{ props.event.status }}
      </span>
      <div>{{ timeRange }}</div>
    </div>
    <div v-else>
      <p class="text-[0.5rem]">№{{ props.event.tableNumber }}</p>
      <p class="font-semibold">{{ props.event.name }}</p>
      <p>
        <span class="font-semibold">{{ props.event.capacity }}</span> чел
      </p>
      <span
        class="text-[0.5rem] p-0.5 rounded-sm font-semibold pb-px"
        :class="props.event.status === 'Новый' ? 'bg-white/12' : 'bg-[#4AC99B52]'"
      >
        {{ props.event.status }}
      </span>
      <div class="flex items-center gap-1 my-1 flex-nowrap">
        <Icon icon="mdi:phone" class="w-3 h-3" /><span>{{ props.event.phone_number }}</span>
      </div>
      <p>{{ timeRange }}</p>
    </div>
  </div>
</template>
