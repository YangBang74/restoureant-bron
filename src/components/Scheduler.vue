<script setup lang="ts">
import EventBlock from './EventBlock.vue'
import { computed } from 'vue'
import { parseISO, differenceInMinutes } from 'date-fns'

interface Tables {
  id: string
  capacity: number
  number: string
  zone: string
  orders: {
    id: string
    status: 'New' | 'Bill' | 'Closed' | 'Banquet'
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

interface Event {
  id: string | number
  dayId: number
  startHour: number
  startMinute: number
  duration: number
  title: string
  tableNumber: string
  capacity: number
  status: string
  color: string
  overlapCount?: number
  overlapIndex?: number
}

const props = defineProps<{ tables: Tables[] }>()

const hours = [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22]
const rowHeight = 40
const timelineHeight = hours.length * rowHeight

const getColorForStatus = (status: string) => {
  switch (status) {
    case 'New':
    case 'Новая':
      return '#7FD7CC'
    case 'Bill':
    case 'Заявка':
      return '#2196F3'
    case 'Closed':
    case 'Закрыт':
      return '#F44336'
    case 'Banquet':
      return '#B348F7'
    case 'Живая очередь':
      return '#0097FD'
    default:
      return '#7FD7CC'
  }
}

function getOriginalTime(isoString: string) {
  const match = isoString.match(/T(\d{2}):(\d{2})/)
  return {
    hour: Number(match?.[1] ?? 0),
    minute: Number(match?.[2] ?? 0),
  }
}

const getEventsForTable = (table: Tables) => {
  const events: Event[] = []

  table.orders.forEach((order) => {
    const { hour: startHour, minute: startMinute } = getOriginalTime(order.start_time)
    const { hour: endHour, minute: endMinute } = getOriginalTime(order.end_time)

    const duration = endHour * 60 + endMinute - (startHour * 60 + startMinute)

    const event: Event = {
      id: order.id,
      dayId: 1,
      startHour,
      startMinute,
      duration,
      title: `Заказ`,
      tableNumber: table.number,
      capacity: table.capacity,
      status: order.status,
      color: getColorForStatus(order.status),
    }
    console.log('Order event:', event) // Отладка
    events.push(event)
  })

  table.reservations.forEach((reservation) => {
    const { hour: startHour, minute: startMinute } = getOriginalTime(reservation.seating_time)
    const { hour: endHour, minute: endMinute } = getOriginalTime(reservation.end_time)

    const duration = endHour * 60 + endMinute - (startHour * 60 + startMinute)

    const event: Event = {
      id: reservation.id,
      dayId: 1,
      startHour,
      startMinute,
      duration,
      title: reservation.name_for_reservation,
      tableNumber: table.number,
      capacity: table.capacity,
      status: reservation.status,
      color: getColorForStatus(reservation.status),
    }
    console.log('Reservation event:', event) // Отладка
    events.push(event)
  })

  // Обработка перекрытий
  events.forEach((event, index) => {
    let overlapCount = 1
    let overlapIndex = 0
    events.forEach((otherEvent, otherIndex) => {
      if (index !== otherIndex) {
        const start1 = event.startHour + event.startMinute / 60
        const end1 = start1 + event.duration / 60
        const start2 = otherEvent.startHour + otherEvent.startMinute / 60
        const end2 = start2 + otherEvent.duration / 60
        if (start1 < end2 && start2 < end1) {
          overlapCount = Math.max(overlapCount, 2)
          if (otherIndex < index) overlapIndex++
        }
      }
    })
    event.overlapCount = overlapCount
    event.overlapIndex = overlapIndex
  })

  return events
}
</script>

<template>
  <div class="flex px-5 text-[0.6875rem]">
    <!-- Временная шкала -->
    <div class="w-10 mt-7 flex flex-col">
      <div
        v-for="hour in hours"
        :key="hour"
        class="h-10 flex items-center justify-center pr-2 text-white/48"
      >
        {{ hour }}:00
      </div>
    </div>

    <!-- Таблицы и события -->
    <div class="w-full flex overflow-x-auto">
      <div v-for="table in props.tables" :key="table.id" class="w-36 min-w-[140px] relative mr-4">
        <!-- Заголовок таблицы -->
        <div class="text-white/64 text-center mb-2 sticky top-0 bg-gray-900 z-10">
          <p>#{{ table.number }} ({{ table.capacity }} чел.)</p>
          <p>{{ table.zone }}</p>
        </div>

        <!-- Контейнер для сетки и событий -->
        <div class="relative" :style="{ height: `${timelineHeight}px` }">
          <!-- Сетка -->
          <div
            v-for="hour in hours"
            :key="hour"
            class="absolute w-full border-t border-white/10"
            :style="{ top: `${(hour - hours[0]) * rowHeight}px`, height: `${rowHeight}px` }"
          ></div>

          <!-- События -->
          <EventBlock
            v-for="event in getEventsForTable(table)"
            :key="event.id"
            :event="event"
            :min-hour="hours[0]"
            :minutes-per-row="60"
            :rowHeight="40"
          />
        </div>
      </div>
    </div>
  </div>
</template>
