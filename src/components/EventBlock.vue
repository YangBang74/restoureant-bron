<template>
  <div
    class="absolute w-full p-1 text-white rounded shadow-md overflow-hidden"
    :style="{ backgroundColor: props.event.color, ...eventStyle }"
  >
    <div class="font-medium text-sm">{{ props.event.title }}</div>
    <div class="text-xs opacity-90">{{ props.event.tableNumber }} ({{ props.event.capacity }} чел)</div>
    <div class="text-xs opacity-90">{{ props.event.status }}</div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface Event {
  id: string | number;
  dayId: number;
  startHour: number;
  startMinute: number;
  duration: number;
  title: string;
  status: string;
  tableNumber: string;
  capacity: number;
  color: string;
}

const props = defineProps<{
  event: Event;
  minHour: number;
}>();

const rowHeight = 80;

const eventStyle = computed(() => {
  const startOffsetInHours = (props.event.startHour - props.minHour) + props.event.startMinute / 60;
  const heightInHours = props.event.duration / 60;
  return {
    top: `${startOffsetInHours * rowHeight}px`,
    height: `${heightInHours * rowHeight}px`,
  };
});
</script>