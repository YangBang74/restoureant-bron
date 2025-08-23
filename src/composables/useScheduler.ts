import { ref, computed } from 'vue'
import type { Ref } from 'vue'
import type { Tables } from '@/interfaces/Tables'
import { parseISO, format, differenceInCalendarDays } from 'date-fns'

export function useScheduler(tables: Ref<Tables[]>) {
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
  const weekdays = [
    'воскресенье',
    'понедельник',
    'вторник',
    'среда',
    'четверг',
    'пятница',
    'суббота',
  ]

  const selectDate = ref<string>('')
  const selectZone = ref<string[]>(['1 этаж'])

  const transformedDates = computed(() => {
    const datesSet = new Set<string>()
    tables.value.forEach((table) => {
      const allEvents = [...table.orders, ...table.reservations]
      allEvents.forEach((event) => {
        const timeStr = 'start_time' in event ? event.start_time : event.seating_time
        if (!timeStr) return
        const dateObj = new Date(timeStr)
        const iso = dateObj.toISOString().split('T')[0] // yyyy-MM-dd
        datesSet.add(iso)
      })
    })

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    return Array.from(datesSet)
      .sort()
      .map((dateStr) => {
        const dateObj = new Date(dateStr)
        const diffDays = Math.floor((dateObj.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
        let label = ''
        if (diffDays === 0) label = 'Сегодня'
        else if (diffDays === 1) label = 'Завтра'
        else label = weekdays[dateObj.getDay()]

        const display = `${dateObj.getDate()} ${months[dateObj.getMonth()]}`

        return { date: dateStr, label, display }
      })
  })

  const filteredTables = computed(() => {
    if (!selectDate.value) return []

    return tables.value
      .filter((table) => selectZone.value.includes(table.zone))
      .map((table) => {
        const filteredOrders = table.orders.filter((o) =>
          o.start_time?.startsWith(selectDate.value),
        )
        const filteredReservations = table.reservations.filter((r) =>
          r.seating_time?.startsWith(selectDate.value),
        )
        return { ...table, orders: filteredOrders, reservations: filteredReservations }
      })
      .filter((table) => table.orders.length || table.reservations.length)
  })

  const toggleZone = (zone: string) => {
    if (selectZone.value.includes(zone))
      selectZone.value = selectZone.value.filter((z) => z !== zone)
    else selectZone.value.push(zone)
  }

  return { selectDate, selectZone, transformedDates, filteredTables, toggleZone }
}
