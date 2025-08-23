export interface Tables {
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
