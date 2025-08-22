<template>
  <div>
    <!-- Day headers -->
    <div class="flex border-b border-gray-700">
      <div class="w-16 flex-shrink-0"></div>
      <div
        v-for="day in props.days"
        :key="day.id"
        class="flex-1 text-center p-2 text-sm font-medium"
      >
        {{ day.date }}<br>{{ day.day }}
      </div>
    </div>

    <!-- Scheduler body -->
    <div class="flex">
      <!-- Time labels -->
      <div class="w-16 flex-shrink-0 flex flex-col">
        <div
          v-for="hour in hours"
          :key="hour"
          class="h-20 flex items-center justify-end pr-2 text-sm border-b border-gray-700"
        >
          {{ hour }}:00
        </div>
      </div>

      <!-- Day columns -->
      <div
        v-for="day in props.days"
        :key="day.id"
        class="flex-1 flex flex-col relative border-l border-gray-700 overflow-hidden"
      >
        <!-- Hour slots for grid lines -->
        <div
          v-for="hour in hours"
          :key="hour"
          class="h-20 border-b border-gray-700"
        ></div>

        <!-- Events overlay -->
        <div class="absolute inset-0">
          <EventBlock
            v-for="event in getEventsForDay(day.id)"
            :key="event.id"
            :event="event"
            :min-hour="minHour"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import EventBlock from './EventBlock.vue';

interface Day {
  id: number;
  date: string;
  day: string;
}

interface Event {
  id: number;
  dayId: number;
  startHour: number;
  startMinute: number;
  duration: number;
  title: string;
  details?: string;
  colorClass: string;
}

const props = defineProps<{
  days: Day[];
  events: Event[];
}>();

const hours = [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22]; // From screenshot
const minHour = Math.min(...hours);
const rowHeight = 80; // px per hour

const getEventsForDay = computed(() => (dayId: number) =>
  props.events.filter((e) => e.dayId === dayId)
);
</script>