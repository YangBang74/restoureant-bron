<script setup lang="ts">
import Header from '@/layout/Header.vue'
import Scheduler from '@/components/Scheduler.vue'
import DateSelector from '@/components/DateSelector.vue'
import ZoneSelector from '@/components/ZoneSelector.vue'
import { ref, onMounted } from 'vue'
import type { Tables } from '@/interfaces/Tables'
import { useScheduler } from '@/composables/useScheduler'

const tables = ref<Tables[]>([])
const { selectDate, selectZone, transformedDates, filteredTables, toggleZone } =
  useScheduler(tables)

const zones = ['1 этаж', '2 этаж', 'Банкетный зал']

const getTables = async () => {
  try {
    const res = await fetch('https://c8771ba3b2dc4d20.mokky.dev/item')
    if (!res.ok) throw new Error('Network error')
    tables.value = await res.json()
    selectDate.value = transformedDates.value[0]?.date || ''
  } catch (e) {
    console.error(e)
  }
}

onMounted(getTables)
</script>

<template>
  <Header />
  <main class="md:px-5 px-2.5 my-8 space-y-4">
    <h1 class="text-xl font-bold">Бронирования</h1>

    <DateSelector :dates="transformedDates" v-model="selectDate" />
    <ZoneSelector :zones="zones" v-model="selectZone" @toggle="toggleZone" />
    <Scheduler :tables="filteredTables" />
  </main>
</template>
