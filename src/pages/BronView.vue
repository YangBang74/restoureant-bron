<script setup lang="ts">
import Scheduler from '@/components/Scheduler.vue'
import Header from '@/layout/Header.vue'
import { ref, computed } from 'vue'

interface DateItem {
  date: string
  label: string
}

const data = {
  date: ['4 апреля', '5 апреля', '6 апреля', '7 апреля'],
  zone: ['1 этаж', '2 этаж', 'Банкетный зал'],
}

const selectZone = ref<string[]>([data.zone[0]])

const months = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
]

const weekdays = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота']

const transformDates = (dates: string[]): DateItem[] => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  return dates.map((d) => {
    const [day, monthName] = d.split(' ')
    const monthIndex = months.indexOf(monthName)
    const year = today.getFullYear()

    const dateObj = new Date(year, monthIndex, parseInt(day))
    dateObj.setHours(0, 0, 0, 0)

    const diffDays = Math.floor((dateObj.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))

    let label: string
    if (diffDays === 0) {
      label = 'Сегодня'
    } else if (diffDays === 1) {
      label = 'Завтра'
    } else {
      label = weekdays[dateObj.getDay()]
    }

    return { date: d, label }
  })
}

const transformedDates = transformDates(data.date)
const selectDate = ref<string>(transformedDates[0].date)

function toggleZone(zone: string) {
  if (selectZone.value.includes(zone)) {
    selectZone.value = selectZone.value.filter((z) => z !== zone)
  } else {
    selectZone.value.push(zone)
  }
}

const tables = [
  {
    id: 1,
    capacity: 4,
    number: '51',
    zone: '1 этаж',
    orders: [
      {
        id: '8ed4dfd6-ed9b-4230-9399-e271d2ba00d0',
        status: 'New',
        start_time: '2025-04-04T12:00:47.885000+10:00',
        end_time: '2025-04-04T20:01:41.598000+10:00',
      },
    ],
    reservations: [
      {
        id: 1789,
        name_for_reservation: 'Алина',
        num_people: 4,
        phone_number: '+79999999999',
        status: 'Новая',
        seating_time: '2025-04-04T12:32:47.885000+10:00',
        end_time: '2025-04-04T19:01:41.598000+10:00',
      },
    ],
  },
]

// Фильтрация таблиц по зоне и дате
const filteredTables = computed(() => {
  const [day, monthName] = selectDate.value.split(' ')
  const monthIndex = months.indexOf(monthName)
  const selectedDate = new Date(2025, monthIndex, parseInt(day))
  selectedDate.setHours(0, 0, 0, 0)

  return tables.filter((table) => {
    // Фильтр по зоне
    if (!selectZone.value.includes(table.zone)) return false

    // Фильтр по дате
    const hasMatchingEvent = [...table.orders, ...table.reservations].some((event) => {
      const eventDate = new Date(event.start_time || event.seating_time)
      eventDate.setHours(0, 0, 0, 0)
      return eventDate.getTime() === selectedDate.getTime()
    })

    return hasMatchingEvent
  })
})
</script>

<template>
  <Header />
  <main>
    <div class="md:px-5 px-2.5 my-8 space-y-4">
      <h1 class="text-xl font-bold">Бронирования</h1>

      <!-- Даты -->
      <div>
        <span class="text-sm text-white/64">Дата</span>
        <ul class="space-y-1 flex items-center gap-2 mt-1">
          <button
            type="button"
            v-for="(item, i) in transformedDates"
            @click="selectDate = item.date"
            :key="i"
            class="rounded-lg text-left py-1 px-2 text-[12px]"
            :class="selectDate === item.date ? 'bg-[#007AFF]' : 'bg-white/4'"
          >
            <p class="font-semibold">{{ item.date }}</p>
            <span>{{ item.label }}</span>
          </button>
        </ul>
      </div>

      <!-- Зоны -->
      <div>
        <span class="text-sm text-white/64">Отображаемые зоны</span>
        <ul class="space-y-1 flex items-center gap-2 mt-1">
          <button
            type="button"
            v-for="(item, i) in data.zone"
            @click="toggleZone(item)"
            :key="i"
            class="rounded-lg text-left py-1 px-2 text-[12px]"
            :class="selectZone.includes(item) ? 'bg-[#007AFF]' : 'bg-white/4'"
          >
            <p class="font-semibold">{{ item }}</p>
          </button>
        </ul>
      </div>
    </div>
    <Scheduler :tables="filteredTables" />
  </main>
</template>
