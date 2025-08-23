<script setup lang="ts">
import Scheduler from '@/components/Scheduler.vue'
import Header from '@/layout/Header.vue'
import { ref, computed, onMounted } from 'vue'

interface DateItem {
  date: string
  label: string
}

interface Tables {
  id: string
  capacity: number
  number: string
  zone: string
  orders: {
    id: string
    status: 'Новый' | 'Пречек' | 'Закрытый' | 'Банкет'
    start_time: string
    end_time: string
  }[]
  reservations: {
    id: string | number
    name_for_reservation: string
    num_people: number
    phone_number: string
    status: 'Новая' | 'Живая очередь' | 'Заявка' | 'Открыт' | 'Закрыт'
    seating_time: string
    end_time: string
  }[]
}

const data = {
  zone: ['1 этаж', '2 этаж', 'Банкетный зал'],
}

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

const selectZone = ref<string[]>([data.zone[0]])
const selectDate = ref<string>('')

const tables = ref<Tables[]>([])
const transformedDates = ref<DateItem[]>([])

function toggleZone(zone: string) {
  if (selectZone.value.includes(zone)) {
    selectZone.value = selectZone.value.filter((z) => z !== zone)
  } else {
    selectZone.value.push(zone)
  }
}

// Формируем список дат на основе заказов и резерваций
// Формируем список дат на основе заказов и резерваций
const getAvailableDates = (tables: Tables[]): DateItem[] => {
  const datesSet = new Set<string>()

  // 1. Собираем уникальные даты в формате 'YYYY-MM-DD' для корректной сортировки
  tables.forEach((table) => {
    const allEvents = [...table.orders, ...table.reservations]
    allEvents.forEach((event) => {
      const timeStr = 'start_time' in event ? event.start_time : event.seating_time
      if (timeStr) {
        const d = new Date(timeStr)
        // Приводим к формату YYYY-MM-DD, чтобы стандартная сортировка строк работала правильно
        const year = d.getFullYear()
        const month = String(d.getMonth() + 1).padStart(2, '0')
        const day = String(d.getDate()).padStart(2, '0')
        datesSet.add(`${year}-${month}-${day}`)
      }
    })
  })

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  // 2. Сортируем массив дат. Стандартная сортировка строк для формата 'YYYY-MM-DD' работает идеально.
  return Array.from(datesSet)
    .sort()
    .map((dateString) => {
      // 3. После сортировки форматируем каждую дату для отображения
      const dateObj = new Date(dateString + 'T00:00:00') // Добавляем время, чтобы избежать проблем с часовыми поясами

      const dateLabel = `${dateObj.getDate()} ${months[dateObj.getMonth()]}`
      let dayLabel = ''

      const diffDays = Math.floor((dateObj.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))

      if (diffDays === 0) {
        dayLabel = 'Сегодня'
      } else if (diffDays === 1) {
        dayLabel = 'Завтра'
      } else {
        dayLabel = weekdays[dateObj.getDay()]
      }

      return { date: dateLabel, label: dayLabel }
    })
}

// Фильтрация и сортировка таблиц по выбранной дате и зоне
const filteredTables = computed(() => {
  if (!selectDate.value) return []

  const [day, monthName] = selectDate.value.split(' ')
  const monthIndex = months.indexOf(monthName)
  const selectedDate = new Date(2025, monthIndex, parseInt(day))
  selectedDate.setHours(0, 0, 0, 0)

  return (
    tables.value
      .filter((table) => selectZone.value.includes(table.zone))
      .map((table) => {
        // Фильтруем orders по выбранной дате
        const filteredOrders = table.orders.filter((order) => {
          if (!order.start_time) return false
          const d = new Date(order.start_time)
          return (
            d.getFullYear() === selectedDate.getFullYear() &&
            d.getMonth() === selectedDate.getMonth() &&
            d.getDate() === selectedDate.getDate()
          )
        })

        // Фильтруем reservations по выбранной дате
        const filteredReservations = table.reservations.filter((res) => {
          if (!res.seating_time) return false
          const d = new Date(res.seating_time)
          return (
            d.getFullYear() === selectedDate.getFullYear() &&
            d.getMonth() === selectedDate.getMonth() &&
            d.getDate() === selectedDate.getDate()
          )
        })

        return {
          ...table,
          orders: filteredOrders.sort(
            (a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime(),
          ),
          reservations: filteredReservations.sort(
            (a, b) => new Date(a.seating_time).getTime() - new Date(b.seating_time).getTime(),
          ),
        }
      })
      // Оставляем только те таблицы, у которых есть события на выбранную дату
      .filter((table) => table.orders.length > 0 || table.reservations.length > 0)
  )
})

// Загрузка таблиц с сервера
const getTables = async () => {
  try {
    const response = await fetch('https://c8771ba3b2dc4d20.mokky.dev/item')
    if (!response.ok) throw new Error('Network response was not ok')
    const json = await response.json()
    tables.value = json

    // После загрузки формируем даты и выбираем первую
    transformedDates.value = getAvailableDates(tables.value)
    selectDate.value = transformedDates.value[0]?.date || ''
  } catch (error) {
    console.error('Error fetching tables:', error)
  }
}

onMounted(() => {
  getTables()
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
