export interface Event {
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
  overlapIndex?: number | string
}
